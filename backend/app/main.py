"""PulseLoop API. See docs/api.md for the contract."""
import asyncio
import logging
import time
from contextlib import asynccontextmanager
from datetime import datetime, timezone
from types import SimpleNamespace

import httpx
from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse, Response

from .chain import ChainClient, ChainError
from .collector import collect_loop
from .config import Settings, load_settings
from .guestbook import fetch_book
from .indexer import IndexerClient
from .pulse import Cache, detail
from .ring import Member, fetch_members, first_paragraph, is_member, neighbours, valid_path
from .level import badge_svg, compute_level
from .stats import activity, deployer_of, parse_utc, retention
from .store import Store
from .telegram import (TOKEN_SECONDS, LinkLimit, RateLimiter, TelegramClient, create_link, poll_loop,
                       reminder_loop, valid_address)


log = logging.getLogger("pulseloop")

DESCRIPTION_SECONDS = 300.0  # a member's own page rarely changes, so it is read less often than vouches


class ApiError(Exception):
    def __init__(self, status: int, code: str, message: str):
        self.status, self.code, self.message = status, code, message


class MembersCache:
    """Keeps the last good member list; serves it if the chain is down.

    With `stale` set, a list that has just expired is still served at once while one refresh runs in the
    background."""

    def __init__(self, ttl: float, stale: float = 0.0):
        self.ttl = ttl
        self.stale = stale
        self.members: list[Member] | None = None
        self.fetched_at = 0.0
        self.refresh: asyncio.Task | None = None

    async def _fetch(self, chain: ChainClient, ring_path: str) -> None:
        try:
            self.members = await fetch_members(chain, ring_path)
            self.fetched_at = time.monotonic()
        except ChainError:
            if self.members is None:
                raise

    def _start(self, chain: ChainClient, ring_path: str) -> asyncio.Task:
        if self.refresh is None or self.refresh.done():
            self.refresh = asyncio.ensure_future(self._fetch(chain, ring_path))
            self.refresh.add_done_callback(lambda done: done.cancelled() or done.exception())
        return self.refresh

    async def get(self, chain: ChainClient, ring_path: str) -> list[Member]:
        if self.members is not None:
            age = time.monotonic() - self.fetched_at
            if age < self.ttl:
                return self.members
            if age < self.ttl + self.stale:
                self._start(chain, ring_path)
                return self.members
        await asyncio.shield(self._start(chain, ring_path))
        return self.members


def create_app(settings: Settings | None = None, transport: httpx.AsyncBaseTransport | None = None,
               tg_transport: httpx.AsyncBaseTransport | None = None) -> FastAPI:
    settings = settings or load_settings()

    @asynccontextmanager
    async def lifespan(app: FastAPI):
        client = httpx.AsyncClient(timeout=10, transport=transport)
        app.state.chain = ChainClient(settings.rpc_url, client)
        app.state.cache = MembersCache(settings.cache_seconds, settings.stale_seconds)
        app.state.store = Store(settings.db_path)
        app.state.pulse_cache = Cache(settings.pulse_cache_seconds, settings.stale_seconds)
        tg_http = httpx.AsyncClient(timeout=10, transport=tg_transport) if settings.telegram_token else None
        app.state.tg = TelegramClient(settings.telegram_token, tg_http) if tg_http else None
        async def warm_loop() -> None:
            """Keeps what the pages need in the caches, so a visitor does not wait for the chain."""
            shim = SimpleNamespace(app=app)  # the helpers below only read request.app.state
            while True:
                try:
                    found = await app.state.cache.get(app.state.chain, settings.ring_path)
                    await asyncio.gather(pulse_details(shim, found), descriptions(shim, found))
                except Exception:  # a failed round just waits for the next one
                    log.warning("cache warm-up failed", exc_info=True)
                await asyncio.sleep(settings.warm_seconds)

        warm = asyncio.create_task(warm_loop()) if settings.warm_seconds > 0 else None
        task, tg_tasks = None, []
        if settings.collect_enabled:
            async def paths() -> list[str]:
                found = await app.state.cache.get(app.state.chain, settings.ring_path)
                paths = [m.path for m in found]
                return paths + [p for p in settings.project_paths() if p not in paths]

            task = asyncio.create_task(collect_loop(
                app.state.chain, IndexerClient(settings.indexer_url, client), app.state.store,
                paths, settings.collect_seconds))
            if app.state.tg:
                # The bot loops run only where COLLECT=1, so a laptop never competes with the server for the bot.
                tg_tasks.append(asyncio.create_task(poll_loop(app.state.tg, app.state.store, settings.reminder_hour_utc)))
                if settings.pulse_path:
                    async def ring_members() -> list[Member]:
                        return await app.state.cache.get(app.state.chain, settings.ring_path)

                    tg_tasks.append(asyncio.create_task(reminder_loop(
                        settings, app.state.store, app.state.chain, ring_members, app.state.tg)))
        yield
        if warm:
            warm.cancel()
        if task:
            task.cancel()
        for t in tg_tasks:
            t.cancel()
        await client.aclose()
        if tg_http:
            await tg_http.aclose()

    app = FastAPI(title="PulseLoop API", lifespan=lifespan)
    app.add_middleware(CORSMiddleware, allow_origins=settings.cors_origins, allow_methods=["GET", "POST"])

    @app.exception_handler(ApiError)
    async def api_error(_: Request, exc: ApiError):
        return JSONResponse({"error": {"code": exc.code, "message": exc.message}}, status_code=exc.status)

    async def members_or_502(request: Request) -> list[Member]:
        try:
            return await request.app.state.cache.get(request.app.state.chain, settings.ring_path)
        except ChainError as exc:
            raise ApiError(502, "chain_unavailable", "The chain cannot be reached right now.") from exc

    def realm_url(path: str) -> str:
        return settings.web_url + path.removeprefix("gno.land")

    def checked(path: str | None) -> str:
        if not valid_path(path):
            raise ApiError(400, "invalid_path", "path must be a realm path such as gno.land/r/<address>/<name>.")
        return path

    def stats_for(request: Request, path: str) -> tuple[dict | None, dict | None, int | None]:
        """(activity, retention, callers30d); all None until the first scan of this realm."""
        store: Store = request.app.state.store
        if store.scanned_height(path) is None:
            return None, None, None
        calls, now = store.calls(path), datetime.now(timezone.utc)
        act = activity(calls, now)
        ret = retention(path, calls, now, parse_utc(settings.counted_since), settings.network, settings.team_addresses)
        return act, ret, act["callers30d"]

    async def pulse_details(request: Request, found: list[Member]) -> dict:
        """Vouches and check-in for each member, the same answers (and cache) as the member page;
        None for a member when the pulse realm is not set up or unreadable."""
        if not settings.pulse_path:
            return {m.path: None for m in found}
        owners = {o for o in (deployer_of(m.path) for m in found) if o}
        chain, cache, limit = request.app.state.chain, request.app.state.pulse_cache, asyncio.Semaphore(8)

        async def one(m: Member):
            async with limit:
                try:
                    return await cache.get(("detail", m.path), lambda: detail(chain, settings.pulse_path, m.path, owners))
                except ChainError:
                    return None

        return dict(zip((m.path for m in found), await asyncio.gather(*(one(m) for m in found))))

    async def pulse_detail(request: Request, found: list[Member], path: str) -> dict | None:
        if not settings.pulse_path:
            return None
        owners = {o for o in (deployer_of(m.path) for m in found) if o}
        chain, cache = request.app.state.chain, request.app.state.pulse_cache
        try:
            return await cache.get(("detail", path), lambda: detail(chain, settings.pulse_path, path, owners))
        except ChainError:
            return None

    async def describe(request: Request, m: Member) -> str | None:
        """First paragraph of a member's own page; None for listed realms or when unreadable."""
        if m.kind != "code":
            return None
        chain, cache = request.app.state.chain, request.app.state.pulse_cache

        async def load():
            try:
                return first_paragraph(await chain.qrender(m.path))
            except ChainError:
                return None

        return await cache.get(("description", m.path), load, ttl=DESCRIPTION_SECONDS)

    async def descriptions(request: Request, found: list[Member]) -> dict:
        limit = asyncio.Semaphore(8)

        async def one(m: Member):
            async with limit:
                return await describe(request, m)

        return dict(zip((m.path for m in found), await asyncio.gather(*(one(m) for m in found))))

    link_limiter = RateLimiter(10, 60 * 60)  # link requests per hour for each client address

    @app.post("/v1/telegram/link")
    async def telegram_link(request: Request):
        """Starts linking a Telegram chat to an address. Returns the link to open in Telegram."""
        if request.app.state.tg is None:
            raise ApiError(503, "telegram_unavailable", "Telegram reminders are not switched on.")
        if not link_limiter.allow(request.client.host if request.client else "unknown"):
            raise ApiError(429, "rate_limited", "Too many requests. Try again in a while.")
        try:
            body = await request.json()
        except ValueError:
            body = None
        address = body.get("address") if isinstance(body, dict) else None
        if not valid_address(address):
            raise ApiError(400, "invalid_address", "address must be a Gno address starting with g1.")
        try:
            url = create_link(request.app.state.store, settings.telegram_bot, address, time.time())
        except LinkLimit:
            raise ApiError(429, "rate_limited", "Too many links are waiting for this address. Try again in a few minutes.")
        return {"url": url, "expiresInSeconds": TOKEN_SECONDS}

    @app.get("/healthz")
    async def healthz():
        return {"ok": True}

    @app.get("/v1/network")
    async def network(request: Request):
        """Our own progress: direct calls to PulseLoop's realms, team and deployer excluded."""
        store: Store = request.app.state.store
        paths = settings.project_paths()
        body = {"network": settings.network, "realms": paths, "retention": None}
        if any(store.scanned_height(p) is None for p in paths):
            return body
        merged = [call for p in paths for call in store.calls(p)]
        excluded = settings.team_addresses | {deployer_of(p) for p in paths}
        body["retention"] = retention(paths[0], merged, datetime.now(timezone.utc),
                                      parse_utc(settings.counted_since), settings.network, excluded)
        return body

    @app.get("/v1/members")
    async def members(request: Request):
        found = await members_or_502(request)
        pulses, texts = await asyncio.gather(pulse_details(request, found), descriptions(request, found))

        def row(m: Member) -> dict:
            act, ret, _ = stats_for(request, m.path)
            pulse = pulses[m.path]
            level = compute_level(ret["monthlyActive"]["count"] if ret else None, pulse)
            return {
                "path": m.path, "title": m.title, "url": realm_url(m.path), "kind": m.kind,
                "description": texts[m.path],
                "activity": None if act is None else {"calls30d": act["calls30d"], "callers30d": act["callers30d"]},
                "pulse": None if pulse is None else {"vouches": pulse["vouches"]["count"],
                                                     "alive": bool(pulse["checkIn"] and pulse["checkIn"]["alive"])},
                "level": {"name": level["name"], "points": level["points"], "max": level["max"], "known": level["known"]},
            }

        return {
            "count": len(found),
            "updatedAt": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()),
            "members": [row(m) for m in found],
        }

    @app.get("/v1/member")
    async def member(request: Request, path: str | None = None):
        path = checked(path)
        found = await members_or_502(request)
        near = neighbours(found, path)
        if near is None:
            raise ApiError(404, "not_member", "This realm has not joined the loop.")
        entry = next(m for m in found if m.path == path)
        description = await describe(request, entry)
        act, ret, _ = stats_for(request, path)
        pulse = await pulse_detail(request, found, path)
        return {
            "path": path,
            "title": entry.title,
            "kind": entry.kind,
            "description": description,
            "url": realm_url(path),
            "neighbours": near,
            "activity": act,
            "retention": ret,
            "pulse": pulse,
            "level": compute_level(ret["monthlyActive"]["count"] if ret else None, pulse),
        }

    @app.get("/v1/guestbook")
    async def guestbook(request: Request):
        """The latest lines of the PulseLoop guestbook, newest first."""
        if not settings.guestbook_path:
            raise ApiError(404, "guestbook_unavailable", "No guestbook is set up on this server.")
        chain, cache = request.app.state.chain, request.app.state.pulse_cache
        try:
            return await cache.get(("guestbook", settings.guestbook_path),
                                   lambda: fetch_book(chain, settings.guestbook_path))
        except ChainError as exc:
            raise ApiError(502, "chain_unavailable", "The chain cannot be reached right now.") from exc

    @app.get("/v1/badge.svg")
    async def badge(request: Request, path: str | None = None, style: str | None = None):
        path = checked(path)
        found = await members_or_502(request)
        if neighbours(found, path) is None:
            raise ApiError(404, "not_member", "This realm has not joined the loop.")
        ret = stats_for(request, path)[1]
        level = compute_level(ret["monthlyActive"]["count"] if ret else None, await pulse_detail(request, found, path))
        svg = badge_svg(level, "card" if style == "card" else "flat")
        return Response(svg, media_type="image/svg+xml", headers={"Cache-Control": "public, max-age=300"})

    @app.get("/v1/status")
    async def status(request: Request, path: str | None = None):
        path = checked(path)
        chain: ChainClient = request.app.state.chain
        try:
            deploy = await chain.package_status(path)
            joined = deploy == "live" and await is_member(chain, settings.ring_path, path)
        except ChainError as exc:
            raise ApiError(502, "chain_unavailable", "The chain cannot be reached right now.") from exc
        return {"path": path, "deploy": deploy, "joined": joined}

    return app


app = create_app()
