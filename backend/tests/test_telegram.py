import asyncio
import json
import logging
from datetime import datetime, timezone

import httpx
import pytest
from fastapi.testclient import TestClient

from app.chain import ChainError
from app.config import Settings
from app.main import create_app
from app.ring import Member
from app.store import Store
from app.telegram import (RateLimiter, TelegramBlocked, TelegramClient, TelegramError, handle_update, is_due,
                          poll_loop, reminder_text, send_due_reminders, valid_address)
from tests.test_backend import FakeChain, go_string

TOKEN = "123456:SECRET-TOKEN-VALUE"
RING = "gno.land/r/g1ring/ring"
PULSE = "gno.land/r/g1ring/pulse"
ME = "g1" + "q" * 38
OTHER = "g1" + "w" * 38
CHAT = 4242
NOW = datetime(2026, 12, 9, 9, 0, tzinfo=timezone.utc)
LAST_YESTERDAY = int(datetime(2026, 12, 8, 23, 59, 59, tzinfo=timezone.utc).timestamp())
LAST_TODAY = int(datetime(2026, 12, 9, 0, 0, 1, tzinfo=timezone.utc).timestamp())


def settings(**extra) -> Settings:
    values = dict(pulse_path=PULSE, telegram_token=TOKEN, site_url="https://site.test", reminder_hour_utc=8)
    values.update(extra)
    return Settings("http://rpc", "w", RING, ["https://site.test"], 0.0, "http://idx", ":memory:", 300, False,
                    "2020-01-01T00:00:00Z", "onyx-1", **values)


class Say:
    """A stand-in for the Telegram client that remembers what it was asked to send."""

    def __init__(self, fail=None):
        self.sent, self.fail = [], fail

    async def send_message(self, chat_id, text):
        if self.fail:
            raise self.fail
        self.sent.append((chat_id, text))


class PulseChain:
    """Answers LastCheckIn(path) from a dict: path -> unix time of the last check-in."""

    def __init__(self, last, down=False):
        self.last, self.down = last, down

    async def qeval(self, expression):
        if self.down:
            raise ChainError("down")
        path = expression.split('"')[1]
        return go_string(f"{self.last[path]}\t1" if path in self.last else "")


def member(address, name, title=None):
    return Member(path=f"gno.land/r/{address}/{name}", title=title or name, kind="code")


def run(coro):
    return asyncio.run(coro)


def reminders(store, members, last, tg, now=NOW, down=False, **extra):
    async def get_members():
        return members

    return run(send_due_reminders(settings=settings(**extra), store=store, chain=PulseChain(last, down),
                                  get_members=get_members, tg=tg, now=now))


def update(text, chat_id=CHAT, kind="private", update_id=1):
    return {"update_id": update_id, "message": {"chat": {"id": chat_id, "type": kind}, "text": text}}


def linked_store(address=ME):
    store = Store(":memory:")
    store.tg_add_link(CHAT, address)
    return store


# ---------- the day rule (same as pulse/v2)

def test_due_rule_follows_utc_calendar_days():
    now = NOW.timestamp()
    assert is_due(None, now)
    assert is_due(LAST_YESTERDAY, now)
    assert not is_due(LAST_TODAY, now)
    midnight = datetime(2026, 12, 9, 0, 0, 0, tzinfo=timezone.utc).timestamp()
    assert not is_due(int(midnight), now)
    assert is_due(int(midnight) - 1, now)


def test_addresses_and_rate_limit():
    assert valid_address(ME) and not valid_address("g1short") and not valid_address(None) and not valid_address(5)
    limit = RateLimiter(2, 10)
    assert limit.allow("a", 0) and limit.allow("a", 1) and not limit.allow("a", 2)
    assert limit.allow("b", 2) and limit.allow("a", 11)


# ---------- the Telegram client never leaks the token

def client_for(handler):
    return TelegramClient(TOKEN, httpx.AsyncClient(transport=httpx.MockTransport(handler)), base="https://tg.test")


def test_client_calls_the_right_methods():
    seen = []

    def handler(request):
        seen.append((request.url.path, json.loads(request.content)))
        return httpx.Response(200, json={"ok": True, "result": [{"update_id": 7}] if "getUpdates" in request.url.path else True})

    tg = client_for(handler)
    assert run(tg.get_updates(5)) == [{"update_id": 7}]
    run(tg.send_message(9, "hi"))
    assert seen[0][0].endswith("/getUpdates") and seen[0][1]["offset"] == 5
    assert seen[1][1]["chat_id"] == 9 and "parse_mode" not in seen[1][1]


@pytest.mark.parametrize("status, text, kind, blocked", [
    (403, "Forbidden: bot was blocked by the user", "blocked", True),
    (400, "Bad Request: chat not found", "blocked", True),
    (401, "Unauthorized", "unauthorized", False),
    (409, "Conflict: a webhook is active", "conflict", False),
    (429, "Too Many Requests", "rate_limited", False),
    (502, "", "http_502", False),
])
def test_client_errors_are_typed_and_clean(status, text, kind, blocked):
    tg = client_for(lambda r: httpx.Response(status, json={"ok": False, "description": text}))
    with pytest.raises(TelegramError) as caught:
        run(tg.send_message(1, "x"))
    assert caught.value.kind == kind and isinstance(caught.value, TelegramBlocked) == blocked
    assert TOKEN not in str(caught.value)


def test_network_errors_do_not_carry_the_url():
    def handler(request):
        raise httpx.ConnectError(f"failed to reach {request.url}")

    with pytest.raises(TelegramError) as caught:
        run(client_for(handler).send_message(1, "x"))
    assert caught.value.kind == "unreachable" and TOKEN not in str(caught.value)
    assert TOKEN not in repr(caught.value) and caught.value.__cause__ is None


def test_logs_never_hold_the_token(caplog):
    caplog.set_level(logging.DEBUG)
    run(client_for(lambda r: httpx.Response(200, json={"ok": True, "result": True})).send_message(1, "x"))
    assert TOKEN not in caplog.text


# ---------- the store

def test_token_works_once_and_expires():
    store = Store(":memory:")
    store.tg_add_token("t1", ME, 1000)
    assert store.tg_pending(ME, 999) == 1 and store.tg_pending_total(999) == 1
    assert store.tg_take_token("t1", 999) == ME
    assert store.tg_take_token("t1", 999) is None
    store.tg_add_token("t2", ME, 1000)
    assert store.tg_take_token("t2", 1000) is None  # expired exactly now
    store.tg_add_token("t3", ME, 1000)
    store.tg_purge_tokens(1001)
    assert store.tg_pending_total(0) == 0


def test_links_marks_and_offset():
    store = Store(":memory:")
    store.tg_add_link(1, ME)
    store.tg_add_link(1, ME)  # twice is one link
    store.tg_add_link(2, OTHER)
    assert store.tg_links() == [(1, ME, None), (2, OTHER, None)]
    store.tg_mark_checked(1, ME, "2026-12-09")
    assert store.tg_links()[0] == (1, ME, "2026-12-09")
    assert store.tg_remove_chat(1) == 1 and store.tg_remove_chat(1) == 0
    assert store.tg_get_offset() is None
    store.tg_set_offset(41)
    store.tg_set_offset(42)
    assert store.tg_get_offset() == 42


# ---------- linking and /stop

def handle(store, say, text, **kw):
    run(handle_update(update(text, **kw), store=store, tg=say, hour=8, now=500))


def test_start_with_a_live_token_links_the_chat():
    store, say = Store(":memory:"), Say()
    store.tg_add_token("abc", ME, 9999)
    handle(store, say, "/start abc")
    assert store.tg_links() == [(CHAT, ME, None)]
    assert "Linked to g1qqqqq...qqqq" in say.sent[0][1] and "08:00 UTC" in say.sent[0][1]
    handle(store, say, "/start abc")  # the same link again
    assert "expired or was already used" in say.sent[1][1] and len(store.tg_links()) == 1


def test_start_works_with_the_bot_name_and_in_private_chats_only():
    store, say = Store(":memory:"), Say()
    store.tg_add_token("abc", ME, 9999)
    handle(store, say, "/start abc", kind="group")
    assert say.sent == [] and store.tg_links() == []
    handle(store, say, "/start@pulseloop_tgbot abc")
    assert store.tg_links() == [(CHAT, ME, None)]


def test_stop_and_help():
    store, say = linked_store(), Say()
    handle(store, say, "/stop")
    assert store.tg_links() == [] and say.sent[-1][1] == "Reminders stopped."
    handle(store, say, "/stop")
    assert say.sent[-1][1] == "You had no reminders set."
    handle(store, say, "hello")
    handle(store, say, "/start")
    assert all("Remind me on Telegram" in text for _, text in say.sent[-2:])


def test_limits_on_links():
    store, say = Store(":memory:"), Say()
    for i in range(5):
        store.tg_add_link(CHAT, "g1" + str(i) * 38)
    store.tg_add_token("abc", ME, 9999)
    handle(store, say, "/start abc")
    assert "Too many reminders" in say.sent[0][1] and store.tg_chat_links(CHAT) == 5
    for chat in range(100, 105):
        store.tg_add_link(chat, OTHER)
    store.tg_add_token("def", OTHER, 9999)
    handle(store, say, "/start def", chat_id=999)
    assert "Too many reminders" in say.sent[1][1] and not store.tg_has_link(999, OTHER)


# ---------- the daily reminder

def test_due_owner_gets_one_message_a_day():
    store, say = linked_store(), Say()
    found = [member(ME, "app", "My App"), member(OTHER, "theirs")]
    assert reminders(store, found, {}, say) == 1
    text = say.sent[0][1]
    assert "- My App" in text and "theirs" not in text and "https://site.test/members" in text
    assert reminders(store, found, {}, say) == 0 and len(say.sent) == 1  # same day, no second message
    assert reminders(store, found, {}, say, now=datetime(2026, 12, 10, 9, 0, tzinfo=timezone.utc)) == 1


def test_no_message_before_the_hour_or_when_checked_in_today():
    store, say = linked_store(), Say()
    found = [member(ME, "app")]
    assert reminders(store, found, {}, say, now=datetime(2026, 12, 9, 7, 59, tzinfo=timezone.utc)) == 0
    assert store.tg_links()[0][2] is None  # nothing looked at yet
    assert reminders(store, found, {found[0].path: LAST_TODAY}, say) == 0
    assert say.sent == [] and store.tg_links()[0][2] == "2026-12-09"


def test_check_in_from_yesterday_is_due_and_only_due_realms_are_named():
    store, say = linked_store(), Say()
    found = [member(ME, "old"), member(ME, "fresh")]
    reminders(store, found, {found[0].path: LAST_YESTERDAY, found[1].path: LAST_TODAY}, say)
    assert "- old" in say.sent[0][1] and "fresh" not in say.sent[0][1]


def test_blocked_chat_is_forgotten_and_other_failures_retry_later():
    store = linked_store()
    found = [member(ME, "app")]
    assert reminders(store, found, {}, Say(fail=TelegramBlocked("blocked"))) == 0
    assert store.tg_links() == []
    store = linked_store()
    assert reminders(store, found, {}, Say(fail=TelegramError("http_502"))) == 0
    assert store.tg_links()[0][2] is None  # not marked, so the next round tries again


def test_chain_down_marks_nothing():
    store, say = linked_store(), Say()
    assert reminders(store, [member(ME, "app")], {}, say, down=True) == 0
    assert say.sent == [] and store.tg_links()[0][2] is None


def test_reminder_text_is_plain_and_bounded():
    text = reminder_text(["a\nb  c"] + [f"r{i}" for i in range(12)], "https://site.test")
    assert "- a b c" in text and "and 3 more" in text and text.count("\n- ") == 11


def test_reminder_says_checking_in_needs_adena_on_desktop():
    text = reminder_text(["app"], "https://site.test")
    assert "https://site.test/members" in text and "desktop browser" in text and "Adena" in text


# ---------- the loop that listens to Telegram

def test_poll_loop_links_a_chat_and_remembers_where_it_stopped():
    store = Store(":memory:")
    store.tg_add_token("abc", ME, 4102444800)  # far in the future
    sent, calls = [], {"updates": 0}

    async def handler(request):
        method = request.url.path.rsplit("/", 1)[1]
        body = json.loads(request.content)
        if method == "sendMessage":
            sent.append(body["text"])
        if method == "getUpdates":
            calls["updates"] += 1
            if calls["updates"] > 1:
                await asyncio.sleep(3600)  # a long poll with nothing new
            return httpx.Response(200, json={"ok": True, "result": [update("/start abc", update_id=77)]})
        return httpx.Response(200, json={"ok": True, "result": True})

    async def scenario():
        tg = client_for(handler)
        task = asyncio.create_task(poll_loop(tg, store, 8))
        for _ in range(200):
            if sent and store.tg_get_offset():
                break
            await asyncio.sleep(0.01)
        task.cancel()
        with pytest.raises(asyncio.CancelledError):
            await task

    run(scenario())
    assert store.tg_links() == [(CHAT, ME, None)] and store.tg_get_offset() == 78 and "Linked to" in sent[0]


# ---------- the API endpoint

def api(**extra):
    client = TestClient(create_app(settings(**extra), httpx.MockTransport(FakeChain([])),
                                   tg_transport=httpx.MockTransport(lambda r: httpx.Response(200, json={"ok": True, "result": True}))))
    client.__enter__()
    return client


def test_link_endpoint_returns_a_one_time_telegram_link():
    client = api()
    body = client.post("/v1/telegram/link", json={"address": ME}).json()
    assert body["url"].startswith("https://t.me/pulseloop_tgbot?start=") and body["expiresInSeconds"] == 900
    token = body["url"].split("start=")[1]
    assert len(token) <= 64 and client.app.state.store.tg_take_token(token, 0) == ME


def test_link_endpoint_checks_its_input():
    client = api()
    for bad in ({"address": "nope"}, {"address": 5}, {}, [1], None):
        resp = client.post("/v1/telegram/link", json=bad)
        assert resp.status_code == 400 and resp.json()["error"]["code"] == "invalid_address"
    assert client.post("/v1/telegram/link", content=b"not json").status_code == 400


def test_link_endpoint_off_without_a_token_and_limited_otherwise():
    assert api(telegram_token="").post("/v1/telegram/link", json={"address": ME}).status_code == 503
    client = api()
    codes = [client.post("/v1/telegram/link", json={"address": ME}).status_code for _ in range(4)]
    assert codes == [200, 200, 200, 429]  # three waiting links for one address
    client = api()
    codes = [client.post("/v1/telegram/link", json={"address": "g1" + f"{i:038d}"}).status_code for i in range(11)]
    assert codes[:10] == [200] * 10 and codes[10] == 429  # ten requests an hour from one client


def test_cors_allows_the_site_to_post():
    client = api()
    resp = client.options("/v1/telegram/link", headers={
        "Origin": "https://site.test", "Access-Control-Request-Method": "POST",
        "Access-Control-Request-Headers": "content-type"})
    assert resp.status_code == 200 and resp.headers["access-control-allow-origin"] == "https://site.test"
    assert "POST" in resp.headers["access-control-allow-methods"]
    assert client.get("/v1/telegram/link").status_code == 405
