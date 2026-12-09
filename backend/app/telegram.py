"""Telegram reminders: link a chat to an address, then remind owners to check in.

The bot token is part of every Telegram API URL, so nothing here logs a URL or the text of an httpx error.
"""
import asyncio
import logging
import re
import secrets
import time
from collections import defaultdict, deque
from datetime import datetime, timezone

import httpx

from .chain import ChainError
from .pulse import fetch_checkin
from .stats import deployer_of

log = logging.getLogger("pulseloop.telegram")
# httpx logs every request URL at INFO, and the bot token is inside the URL.
logging.getLogger("httpx").setLevel(logging.WARNING)
logging.getLogger("httpcore").setLevel(logging.WARNING)

API = "https://api.telegram.org"
ADDRESS_RE = re.compile(r"^g1[a-z0-9]{38}$")
DAY = 24 * 60 * 60
TOKEN_SECONDS = 15 * 60
MAX_PENDING_PER_ADDRESS = 3
MAX_PENDING_TOTAL = 500
MAX_CHATS_PER_ADDRESS = 5
MAX_ADDRESSES_PER_CHAT = 5
MAX_TITLES = 10
HELP = ("PulseLoop reminders. To start, open the PulseLoop site, connect your wallet and press "
        "Remind me on Telegram. Send /stop to stop all reminders.")


class TelegramError(Exception):
    """Talking to Telegram failed. `kind` is safe to log; the message never holds the token."""

    def __init__(self, kind: str, detail: str = ""):
        super().__init__(kind + (": " + detail if detail else ""))
        self.kind = kind


class TelegramBlocked(TelegramError):
    """The chat is gone: the person blocked the bot, or the chat does not exist."""


class LinkLimit(Exception):
    """Too many links are waiting to be opened."""


class TelegramClient:
    def __init__(self, token: str, client: httpx.AsyncClient, base: str = API):
        self._url = f"{base}/bot{token}/"
        self.client = client

    async def _call(self, method: str, payload: dict, timeout: float = 10.0):
        try:
            resp = await self.client.post(self._url + method, json=payload, timeout=timeout)
        except httpx.HTTPError as exc:
            raise TelegramError("unreachable", type(exc).__name__) from None
        try:
            body = resp.json()
        except ValueError:
            body = {}
        if not isinstance(body, dict):
            body = {}
        if resp.status_code == 200 and body.get("ok"):
            return body.get("result")
        description = str(body.get("description", ""))[:120]
        if resp.status_code == 403 or (resp.status_code == 400 and "chat not found" in description.lower()):
            raise TelegramBlocked("blocked", description)
        kinds = {401: "unauthorized", 409: "conflict", 429: "rate_limited"}
        raise TelegramError(kinds.get(resp.status_code, f"http_{resp.status_code}"), description)

    async def get_updates(self, offset: int | None, timeout: int = 25) -> list[dict]:
        payload: dict = {"timeout": timeout, "allowed_updates": ["message"]}
        if offset is not None:
            payload["offset"] = offset
        result = await self._call("getUpdates", payload, timeout=timeout + 10)
        return [u for u in result if isinstance(u, dict)] if isinstance(result, list) else []

    async def send_message(self, chat_id: int, text: str) -> None:
        # Plain text, no parse_mode: realm titles are written by members and must not be read as markup.
        await self._call("sendMessage", {"chat_id": chat_id, "text": text,
                                         "link_preview_options": {"is_disabled": True}})

    async def delete_webhook(self) -> None:
        """Polling and a webhook cannot both be on; we poll."""
        await self._call("deleteWebhook", {})


class RateLimiter:
    """At most `limit` hits per `seconds` for each key. In memory, which is fine for one worker."""

    def __init__(self, limit: int, seconds: float):
        self.limit, self.seconds = limit, seconds
        self.hits: dict[str, deque] = defaultdict(deque)

    def allow(self, key: str, now: float | None = None) -> bool:
        now = time.monotonic() if now is None else now
        if len(self.hits) > 5000:
            self.hits = defaultdict(deque, {k: v for k, v in self.hits.items() if v and now - v[-1] < self.seconds})
        hits = self.hits[key]
        while hits and now - hits[0] >= self.seconds:
            hits.popleft()
        if len(hits) >= self.limit:
            return False
        hits.append(now)
        return True


def valid_address(address) -> bool:
    return isinstance(address, str) and ADDRESS_RE.match(address) is not None


def create_link(store, bot: str, address: str, now: float) -> str:
    """Makes a one-time token for `address` and returns the Telegram link that carries it."""
    store.tg_purge_tokens(now)
    if store.tg_pending_total(now) >= MAX_PENDING_TOTAL or store.tg_pending(address, now) >= MAX_PENDING_PER_ADDRESS:
        raise LinkLimit()
    token = secrets.token_urlsafe(16)
    store.tg_add_token(token, address, int(now) + TOKEN_SECONDS)
    return f"https://t.me/{bot}?start={token}"


def is_due(last: int | None, now: float) -> bool:
    """Same rule as pulse/v2: one check-in per UTC calendar day."""
    return last is None or int(last) // DAY < int(now) // DAY


def short(address: str) -> str:
    return address[:7] + "..." + address[-4:]


def reminder_text(titles: list[str], site_url: str) -> str:
    names = [" ".join(t.split())[:40] or "(untitled)" for t in titles]
    shown = names[:MAX_TITLES]
    lines = ["PulseLoop: time to check in.", "", "Waiting for a check-in today (UTC):"] + [f"- {n}" for n in shown]
    if len(names) > len(shown):
        lines.append(f"- and {len(names) - len(shown)} more")
    lines += ["", f"Open {site_url}/members in a desktop browser with the Adena wallet and press Check in now.", "Send /stop to stop these reminders."]
    return "\n".join(lines)


async def handle_update(update: dict, *, store, tg: TelegramClient, hour: int, now: float) -> None:
    message = update.get("message")
    if not isinstance(message, dict):
        return
    chat = message.get("chat") or {}
    chat_id = chat.get("id")
    if chat.get("type") != "private" or not isinstance(chat_id, int):
        return
    text = str(message.get("text") or "").strip()
    command, _, argument = text.partition(" ")
    command, argument = command.split("@")[0].lower(), argument.strip()
    if command == "/start" and argument:
        await link_chat(chat_id, argument, store=store, tg=tg, hour=hour, now=now)
    elif command == "/stop":
        removed = store.tg_remove_chat(chat_id)
        await tg.send_message(chat_id, "Reminders stopped." if removed else "You had no reminders set.")
    else:
        await tg.send_message(chat_id, HELP)


async def link_chat(chat_id: int, token: str, *, store, tg: TelegramClient, hour: int, now: float) -> None:
    address = store.tg_take_token(token[:64], now)
    if address is None:
        await tg.send_message(chat_id, "This link has expired or was already used. Open the PulseLoop site "
                                       "and press Remind me on Telegram again.")
    elif store.tg_has_link(chat_id, address):
        await tg.send_message(chat_id, f"This chat is already linked to {short(address)}.")
    elif store.tg_chat_links(chat_id) >= MAX_ADDRESSES_PER_CHAT or store.tg_address_chats(address) >= MAX_CHATS_PER_ADDRESS:
        await tg.send_message(chat_id, "Too many reminders are linked here or to that address. "
                                       "Send /stop to clear this chat first.")
    else:
        store.tg_add_link(chat_id, address)
        await tg.send_message(chat_id, f"Linked to {short(address)}. Around {hour:02d}:00 UTC, on days when a realm "
                                       "of yours has not checked in yet, I will send a reminder. Send /stop to stop.")


async def send_due_reminders(*, settings, store, chain, get_members, tg: TelegramClient, now: datetime) -> int:
    """One round. Returns how many reminders were sent. A link is looked at once per UTC day."""
    if now.hour < settings.reminder_hour_utc:
        return 0
    today = now.date().isoformat()
    pending = [link for link in store.tg_links() if link[2] != today]
    if not pending:
        return 0
    members = await get_members()
    sent = 0
    for chat_id, address, _ in pending:
        titles = []
        try:
            for m in (m for m in members if deployer_of(m.path) == address):
                checkin = await fetch_checkin(chain, settings.pulse_path, m.path)
                if is_due(checkin[0] if checkin else None, now.timestamp()):
                    titles.append(m.title)
        except ChainError:
            log.warning("could not read check-ins, will try again")
            return sent
        if titles:
            try:
                await tg.send_message(chat_id, reminder_text(titles, settings.site_url))
            except TelegramBlocked:
                store.tg_remove_chat(chat_id)
                continue
            except TelegramError as exc:
                log.warning("could not send a reminder: %s", exc.kind)
                return sent
            sent += 1
        store.tg_mark_checked(chat_id, address, today)
    return sent


async def poll_loop(tg: TelegramClient, store, hour: int) -> None:
    try:
        await tg.delete_webhook()
    except TelegramError as exc:
        log.warning("could not clear the webhook: %s", exc.kind)
    offset = store.tg_get_offset()
    while True:
        try:
            store.tg_purge_tokens(time.time())
            for update in await tg.get_updates(offset):
                try:
                    await handle_update(update, store=store, tg=tg, hour=hour, now=time.time())
                except TelegramError as exc:
                    log.warning("could not answer an update: %s", exc.kind)
                except Exception:
                    log.exception("could not handle an update")
                if isinstance(update.get("update_id"), int):
                    offset = update["update_id"] + 1
                    store.tg_set_offset(offset)
        except asyncio.CancelledError:
            raise
        except TelegramError as exc:
            log.warning("telegram poll failed: %s", exc.kind)
            await asyncio.sleep(300 if exc.kind == "unauthorized" else 10)
        except Exception:
            log.exception("telegram poll crashed")
            await asyncio.sleep(10)


async def reminder_loop(settings, store, chain, get_members, tg: TelegramClient, seconds: float = 60) -> None:
    while True:
        try:
            await send_due_reminders(settings=settings, store=store, chain=chain, get_members=get_members,
                                     tg=tg, now=datetime.now(timezone.utc))
        except asyncio.CancelledError:
            raise
        except ChainError:
            log.warning("reminders waiting for the chain")
        except Exception:
            log.exception("reminder round crashed")
        await asyncio.sleep(seconds)
