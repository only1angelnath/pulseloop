import base64
import json

import httpx
import pytest
from fastapi.testclient import TestClient

from app.chain import ChainError, parse_bool, parse_int, parse_string
from app.config import Settings
from app.main import create_app
from app.ring import first_paragraph, neighbours, parse_list, valid_path, Member

RING = "gno.land/r/test/ring"
A, B, C = "gno.land/r/test/a", "gno.land/r/test/b", "gno.land/r/test/c"


def go_string(text: str) -> str:
    return f'({json.dumps(text)} string)'


class FakeChain:
    """Pretends to be the RPC. `lines` is what ring.List would return."""

    def __init__(self, lines):
        self.lines, self.down, self.calls = lines, False, 0

    def __call__(self, request: httpx.Request) -> httpx.Response:
        self.calls += 1
        if self.down:
            return httpx.Response(503)
        path = request.url.params["path"].strip('"')
        data = bytes.fromhex(request.url.params["data"][2:]).decode()
        if path == "vm/qeval" and ".List(" in data:
            offset = int(data.split("(")[1].split(",")[0])
            text = "".join(self.lines[offset:offset + 50])
            value = go_string(text)
        elif path == "vm/qeval" and ".Has(" in data:
            value = "(" + ("true" if any(data.split('"')[1] in l for l in self.lines) else "false") + " bool)"
        elif path == "vm/qrender":
            value = "# A\n\nWhat A does.\n\n---\n\n**PulseLoop**"
        elif path == "vm/qpkgmeta_json":
            known = {A: "live", B: "inert"}
            value = json.dumps({"path": data, "status": known.get(data, "absent")})
        else:
            return httpx.Response(400)
        body = {"result": {"response": {"ResponseBase": {"Error": None, "Data": base64.b64encode(value.encode()).decode()}}}}
        return httpx.Response(200, json=body)


def make(lines):
    fake = FakeChain(lines)
    settings = Settings("http://rpc", "https://web.test", RING, ["*"], 0.0, "http://idx", ":memory:", 300, False, "2026-12-01T00:00:00Z", "onyx-1")
    client = TestClient(create_app(settings, httpx.MockTransport(fake)))
    client.__enter__()  # runs the app's startup, which creates the chain client
    return fake, client


LINES = [f"{A}\tAlpha\tcode\n", f"{B}\tBeta\tlisted\n", f"{C}\tGamma\tcode\n"]


def test_members_in_ring_order():
    _, client = make(LINES)
    body = client.get("/v1/members").json()
    assert body["count"] == 3
    assert [m["title"] for m in body["members"]] == ["Alpha", "Beta", "Gamma"]
    assert body["members"][1]["kind"] == "listed"
    assert body["members"][0]["url"] == "https://web.test/r/test/a"
    assert body["members"][0]["activity"] is None


def test_members_carry_their_description():
    _, client = make(LINES)
    found = client.get("/v1/members").json()["members"]
    assert found[0]["description"] == "What A does."
    assert found[1]["description"] is None


def test_members_over_one_page():
    lines = [f"gno.land/r/test/m{i}\tM{i}\tcode\n" for i in range(120)]
    _, client = make(lines)
    assert client.get("/v1/members").json()["count"] == 120


def test_empty_ring():
    _, client = make([])
    assert client.get("/v1/members").json() == {**client.get("/v1/members").json(), "count": 0, "members": []}


def test_member_page():
    _, client = make(LINES)
    body = client.get("/v1/member", params={"path": A}).json()
    assert body["description"] == "What A does."
    assert body["neighbours"]["previous"]["path"] == C
    assert body["neighbours"]["next"]["path"] == B
    assert body["activity"] is None and body["retention"] is None


def test_listed_member_has_no_description():
    _, client = make(LINES)
    assert client.get("/v1/member", params={"path": B}).json()["description"] is None


def test_single_member_has_no_neighbours():
    _, client = make(LINES[:1])
    assert client.get("/v1/member", params={"path": A}).json()["neighbours"] == {"previous": None, "next": None}


def test_not_member_and_bad_paths():
    _, client = make(LINES)
    r = client.get("/v1/member", params={"path": "gno.land/r/test/zzz"})
    assert r.status_code == 404 and r.json()["error"]["code"] == "not_member"
    for bad in [None, "", "x", 'gno.land/r/a"b/c', "gno.land/r/a/b)(", "gno.land/p/a/b", "gno.land/r/a/" + "b" * 200]:
        params = {} if bad is None else {"path": bad}
        for url in ("/v1/member", "/v1/status"):
            r = client.get(url, params=params)
            assert r.status_code == 400 and r.json()["error"]["code"] == "invalid_path", (url, bad)


def test_status():
    _, client = make(LINES)
    assert client.get("/v1/status", params={"path": A}).json() == {"path": A, "deploy": "live", "joined": True}
    assert client.get("/v1/status", params={"path": B}).json()["deploy"] == "inert"
    assert client.get("/v1/status", params={"path": B}).json()["joined"] is False
    assert client.get("/v1/status", params={"path": "gno.land/r/test/new"}).json()["deploy"] == "absent"


def test_chain_down_without_cache_is_502():
    fake, client = make(LINES)
    fake.down = True
    r = client.get("/v1/members")
    assert r.status_code == 502 and r.json()["error"]["code"] == "chain_unavailable"
    assert client.get("/v1/status", params={"path": A}).status_code == 502


def test_chain_down_serves_last_good_list():
    fake, client = make(LINES)
    assert client.get("/v1/members").json()["count"] == 3
    fake.down = True
    assert client.get("/v1/members").json()["count"] == 3


def test_cache_avoids_repeat_queries():
    fake = FakeChain(LINES)
    settings = Settings("http://rpc", "https://web.test", RING, ["*"], 60.0, "http://idx", ":memory:", 300, False, "2026-12-01T00:00:00Z", "onyx-1")
    client = TestClient(create_app(settings, httpx.MockTransport(fake)))
    client.__enter__()
    client.get("/v1/members")
    calls = fake.calls
    client.get("/v1/members")
    assert fake.calls == calls


def test_parsers():
    assert parse_string('("a\\tb\\n\\"q\\" é" string)') == 'a\tb\n"q" é'
    assert parse_bool("(true bool)") is True and parse_int("(3 int)") == 3
    for bad, fn in [("(1 int)", parse_string), ("x", parse_bool), ("(a int)", parse_int)]:
        with pytest.raises(ChainError):
            fn(bad)
    with pytest.raises(ChainError):
        parse_list("only-one-field\n")
    with pytest.raises(ChainError):
        parse_list("a\tb\tweird\n")


def test_titles_with_markdown_stay_text():
    members = parse_list("gno.land/r/test/a\t[x](javascript:1)<b>\tcode\n")
    assert members[0].title == "[x](javascript:1)<b>"


def test_first_paragraph():
    assert first_paragraph("# T\n\nHello\nworld.\n\nSecond") == "Hello world."
    assert first_paragraph("# T\n\n---\n\nfooter") is None
    assert first_paragraph("") is None
    assert len(first_paragraph("x" * 1000)) == 280


def test_valid_path():
    assert valid_path("gno.land/r/g1abc/app/v1")
    assert not valid_path("gno.land/r/Upper/app") and not valid_path("gno.land/r/onlyone")


def test_neighbours_two_members():
    m = [Member(A, "A", "code"), Member(B, "B", "code")]
    n = neighbours(m, A)
    assert n["previous"]["path"] == B and n["next"]["path"] == B
    assert neighbours(m, C) is None
