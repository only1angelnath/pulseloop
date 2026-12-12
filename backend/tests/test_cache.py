import asyncio
import gc
import logging
import time

import httpx
import pytest
from fastapi.testclient import TestClient

from app.chain import ChainError
from app.config import Settings, load_settings
from app.main import MembersCache, create_app
from app.pulse import Cache
from app.ring import Member
from tests.test_backend import LINES, RING, FakeChain


def run(coro):
    return asyncio.run(coro)


def test_two_requests_for_the_same_answer_share_one_load():
    calls = []

    async def load():
        calls.append(1)
        await asyncio.sleep(0.05)
        return "v"

    async def go():
        cache = Cache(60)
        return await asyncio.gather(*(cache.get("k", load) for _ in range(5)))

    assert run(go()) == ["v"] * 5 and len(calls) == 1


def test_expired_answer_is_served_at_once_while_it_refreshes():
    async def go():
        n = [0]

        async def load():
            n[0] += 1
            if n[0] > 1:
                await asyncio.sleep(0.05)  # the refresh is slow, the visitor must not wait for it
            return n[0]

        cache = Cache(0.01, stale=60)
        first = await cache.get("k", load)
        await asyncio.sleep(0.02)  # expired
        started = time.monotonic()
        second = await cache.get("k", load)
        waited = time.monotonic() - started
        await asyncio.sleep(0.1)  # the refresh has finished
        third = await cache.get("k", load)
        return first, second, third, waited

    first, second, third, waited = run(go())
    assert (first, second, third) == (1, 1, 2)
    assert waited < 0.04


def test_without_stale_time_an_expired_answer_waits_for_a_fresh_one():
    async def go():
        n = [0]

        async def load():
            n[0] += 1
            return n[0]

        cache = Cache(0.0)
        return [await cache.get("k", load), await cache.get("k", load)]

    assert run(go()) == [1, 2]


def test_a_per_call_ttl_overrides_the_default():
    async def go():
        n = [0]

        async def load():
            n[0] += 1
            return n[0]

        cache = Cache(0.0)  # everything expires at once, except what asks for longer
        return [await cache.get("k", load, ttl=60), await cache.get("k", load, ttl=60)]

    assert run(go()) == [1, 1]


def test_a_failed_refresh_keeps_the_old_answer_and_stays_quiet(caplog):
    async def go():
        n = [0]

        async def load():
            n[0] += 1
            if n[0] > 1:
                raise ChainError("down")
            return "old"

        cache = Cache(0.0, stale=60)
        got = [await cache.get("k", load)]
        got.append(await cache.get("k", load))  # starts a refresh that fails
        await asyncio.sleep(0.05)
        got.append(await cache.get("k", load))  # still the old answer
        gc.collect()
        return got

    with caplog.at_level(logging.ERROR, logger="asyncio"):
        assert run(go()) == ["old", "old", "old"]
    assert "never retrieved" not in caplog.text


def test_a_first_load_that_fails_raises_and_is_not_kept():
    async def go():
        n = [0]

        async def load():
            n[0] += 1
            if n[0] == 1:
                raise ChainError("down")
            return "ok"

        cache = Cache(60, stale=60)
        with pytest.raises(ChainError):
            await cache.get("k", load)
        return await cache.get("k", load)

    assert run(go()) == "ok"


def test_a_visitor_who_leaves_does_not_cancel_the_load_others_wait_for():
    calls = []

    async def load():
        calls.append(1)
        await asyncio.sleep(0.1)
        return "v"

    async def go():
        cache = Cache(60)
        gone = asyncio.create_task(cache.get("k", load))
        stays = asyncio.create_task(cache.get("k", load))
        await asyncio.sleep(0.01)
        gone.cancel()
        return await stays

    assert run(go()) == "v" and len(calls) == 1


def members(*titles):
    return [Member(f"gno.land/r/t/{t}", t, "code") for t in titles]


def test_members_cache_serves_the_old_list_while_it_refreshes(monkeypatch):
    lists = [members("a"), members("a", "b")]

    async def fake_fetch(chain, ring_path):
        found = lists.pop(0) if len(lists) > 1 else lists[0]
        await asyncio.sleep(0.05 if found is lists[0] and len(found) > 1 else 0)
        return found

    monkeypatch.setattr("app.main.fetch_members", fake_fetch)

    async def go():
        cache = MembersCache(0.01, stale=60)
        first = await cache.get(None, RING)
        await asyncio.sleep(0.02)
        started = time.monotonic()
        second = await cache.get(None, RING)
        waited = time.monotonic() - started
        await asyncio.sleep(0.1)
        third = await cache.get(None, RING)
        return len(first), len(second), len(third), waited

    one, two, three, waited = run(go())
    assert (one, two, three) == (1, 1, 2) and waited < 0.04


def test_members_cache_keeps_the_last_list_when_the_chain_fails(monkeypatch):
    state = {"down": False}

    async def fake_fetch(chain, ring_path):
        if state["down"]:
            raise ChainError("down")
        return members("a")

    monkeypatch.setattr("app.main.fetch_members", fake_fetch)

    async def go():
        cache = MembersCache(0.0)
        first = await cache.get(None, RING)
        state["down"] = True
        return first, await cache.get(None, RING)

    first, second = run(go())
    assert [m.title for m in first] == [m.title for m in second] == ["a"]


def test_members_cache_first_failure_raises(monkeypatch):
    async def fake_fetch(chain, ring_path):
        raise ChainError("down")

    monkeypatch.setattr("app.main.fetch_members", fake_fetch)
    with pytest.raises(ChainError):
        run(MembersCache(60, stale=60).get(None, RING))


def test_the_background_task_fills_the_caches_before_anyone_asks():
    fake = FakeChain(LINES)
    settings = Settings("http://rpc", "https://web.test", RING, ["*"], 30.0, "http://idx", ":memory:", 300, False,
                        "2026-12-01T00:00:00Z", "onyx-1", warm_seconds=0.05, stale_seconds=60.0)
    with TestClient(create_app(settings, httpx.MockTransport(fake))) as client:
        for _ in range(60):  # up to 3 s for the first round
            if len([k for k in client.app.state.pulse_cache.items if k[0] == "description"]) == 2:
                break
            time.sleep(0.05)
        asked = fake.calls
        body = client.get("/v1/members").json()
        assert body["count"] == 3 and body["members"][0]["description"] == "What A does."
        assert fake.calls == asked  # the request was answered from what the background task had stored


def test_the_server_defaults_keep_the_caches_warm(monkeypatch):
    monkeypatch.delenv("STALE_SECONDS", raising=False)
    monkeypatch.delenv("WARM_SECONDS", raising=False)
    found = load_settings()
    assert found.stale_seconds == 600 and found.warm_seconds == 10
    monkeypatch.setenv("WARM_SECONDS", "0")
    assert load_settings().warm_seconds == 0
