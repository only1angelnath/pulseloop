import base64
import json

import httpx
from fastapi.testclient import TestClient

from app.chain import ChainError
from app.config import Settings
from app.guestbook import parse_book, unescape
from app.main import create_app

RING = "gno.land/r/test/pulseloop/ring/v1"
BOOK = "gno.land/r/test/pulseloop/guestbook/v1"

PAGE = (
    "# PulseLoop Guestbook\n\n"
    "A public wall for visitors to the loop. Anyone with a wallet can leave a short line.\n\n"
    "Leave a line with [Sign](/r/test/pulseloop/guestbook/v1$help&func=Sign) from your own account. "
    "Each address keeps its latest 5 lines.\n\n"
    "3 in the book:\n\n"
    "- **g1abc12...xyz99**: hello \\*world\\*\n"
    "- **g1def34...uvw88**: second line\n"
    "- **g1abc12...xyz99**: first\\. line\n"
    "\n---\n\n**PulseLoop** previous: [A](/r/test/a)\n"
)
EMPTY = "# PulseLoop Guestbook\n\nA public wall.\n\nNo lines yet. Be the first.\n\n---\n\n**PulseLoop**\n"


def test_unescape_undoes_inline_escapes():
    assert unescape(r"a\*b \_c\_ \[d\] \(e\) \~ \> \- \+ \. \! \` \# \< \& \\") == "a*b _c_ [d] (e) ~ > - + . ! ` # < & \\"
    assert unescape("plain text, no escapes") == "plain text, no escapes"
    assert unescape(r"a\qb") == r"a\qb"  # only the escaped set is undone


def test_parse_book_lines_newest_first():
    count, lines = parse_book(PAGE)
    assert count == 3
    assert lines == [
        {"by": "g1abc12...xyz99", "text": "hello *world*"},
        {"by": "g1def34...uvw88", "text": "second line"},
        {"by": "g1abc12...xyz99", "text": "first. line"},
    ]


def test_parse_empty_book():
    assert parse_book(EMPTY) == (0, [])


def test_parse_ignores_footer_bullets_and_caps_lines():
    many = "".join(f"- **g1aaaaaa...bbbbb**: line {i}\n" for i in range(40))
    page = f"# Book\n\n40 in the book:\n\n{many}\n---\n\n- **g1zzzzzz...zzzzz**: not a line\n"
    count, lines = parse_book(page)
    assert count == 40 and len(lines) == 30 and lines[0]["text"] == "line 0"


def test_parse_rejects_an_unexpected_page():
    try:
        parse_book("# Something else\n\nnothing here\n")
    except ChainError:
        return
    raise AssertionError("expected ChainError")


def make(render: str | None, down: bool = False, guestbook_path: str = BOOK):
    seen = []

    def handler(request: httpx.Request) -> httpx.Response:
        seen.append(bytes.fromhex(request.url.params["data"][2:]).decode())
        if down:
            return httpx.Response(503)
        body = {"result": {"response": {"ResponseBase": {"Error": None, "Data": base64.b64encode((render or "").encode()).decode()}}}}
        return httpx.Response(200, json=body)

    settings = Settings("http://rpc", "https://web.test", RING, ["*"], 0.0, "http://idx", ":memory:", 300, False,
                        "2026-12-01T00:00:00Z", "onyx-1", guestbook_path=guestbook_path)
    client = TestClient(create_app(settings, httpx.MockTransport(handler)))
    client.__enter__()
    return seen, client


def test_endpoint_returns_the_lines():
    seen, client = make(PAGE)
    body = client.get("/v1/guestbook").json()
    assert body["path"] == BOOK and body["count"] == 3
    assert body["lines"][0] == {"by": "g1abc12...xyz99", "text": "hello *world*"}
    assert seen == [f"{BOOK}:"]  # one render query, for our own guestbook path only


def test_endpoint_empty_book():
    _, client = make(EMPTY)
    assert client.get("/v1/guestbook").json() == {"path": BOOK, "count": 0, "lines": []}


def test_endpoint_chain_down_is_502():
    _, client = make(None, down=True)
    r = client.get("/v1/guestbook")
    assert r.status_code == 502 and r.json()["error"]["code"] == "chain_unavailable"


def test_endpoint_without_a_guestbook_path():
    _, client = make(PAGE, guestbook_path="")
    r = client.get("/v1/guestbook")
    assert r.status_code == 404 and r.json()["error"]["code"] == "guestbook_unavailable"


def test_default_guestbook_path_follows_the_ring_path(monkeypatch):
    from app.config import load_settings
    monkeypatch.delenv("GUESTBOOK_PATH", raising=False)
    monkeypatch.setenv("RING_PATH", RING)
    assert load_settings().guestbook_path == BOOK
    monkeypatch.setenv("RING_PATH", "gno.land/r/test/other")
    assert load_settings().guestbook_path == ""
    monkeypatch.setenv("GUESTBOOK_PATH", "gno.land/r/x/book")
    assert load_settings().guestbook_path == "gno.land/r/x/book"
