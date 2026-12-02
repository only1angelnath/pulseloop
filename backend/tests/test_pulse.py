import base64
import json
import time

import httpx
import pytest
from fastapi.testclient import TestClient

from app.chain import ChainError
from app.config import Settings
from app.main import create_app
from app.pulse import Cache, is_alive, parse_checkin, parse_vouches
from tests.test_backend import FakeChain, go_string

RING = "gno.land/r/g1ring/ring"
PULSE = "gno.land/r/g1ring/pulse"
OWN = "gno.land/r/g1own/app"
OTHER = "gno.land/r/g1someone/app"
NOW = int(time.time())
LINES = [f"{OWN}\tOwn\tcode\n", f"{OTHER}\tOther\tcode\n"]


class PulseChain(FakeChain):
    """The ring answers come from FakeChain; the pulse realm is answered here."""

    def __init__(self, vouches, checkins):
        super().__init__(LINES)
        self.vouch_lines, self.checkin_answers, self.pulse_down = vouches, checkins, False

    def __call__(self, request: httpx.Request) -> httpx.Response:
        data = bytes.fromhex(request.url.params["data"][2:]).decode()
        if not data.startswith(PULSE + "."):
            return super().__call__(request)
        if self.pulse_down:
            return httpx.Response(503)
        path = data.split('"')[1]
        if ".VouchCount(" in data:
            value = f"({len(self.vouch_lines.get(path, []))} int)"
        elif ".VouchList(" in data:
            offset, limit = map(int, data.rstrip(")").rsplit(",", 2)[1:])
            lines = self.vouch_lines.get(path, [])[offset:offset + limit]
            value = go_string("".join(lines))
        elif ".LastCheckIn(" in data:
            value = go_string(self.checkin_answers.get(path, ""))
        else:
            return httpx.Response(400)
        body = {"result": {"response": {"ResponseBase": {"Error": None, "Data": base64.b64encode(value.encode()).decode()}}}}
        return httpx.Response(200, json=body)


def api(vouches=None, checkins=None, pulse_path=PULSE):
    fake = PulseChain(vouches or {}, checkins or {})
    settings = Settings("http://rpc", "https://web.test", RING, ["*"], 0.0, "http://idx", ":memory:", 300, False,
                        "2020-01-01T00:00:00Z", "onyx-1", pulse_path=pulse_path)
    client = TestClient(create_app(settings, httpx.MockTransport(fake)))
    client.__enter__()
    return fake, client


def test_parse_vouches_and_checkins():
    got = parse_vouches("g1a\tnice\t100\ng1b\t\t200\n")
    assert [(v.voter, v.note, v.at) for v in got] == [("g1a", "nice", 100), ("g1b", "", 200)]
    assert parse_vouches("") == []
    with pytest.raises(ChainError):
        parse_vouches("g1a\tmissing time\n")
    assert parse_checkin("") is None and parse_checkin("100\t3") == (100, 3)
    with pytest.raises(ChainError):
        parse_checkin("soon")


def test_alive_window():
    assert is_alive((NOW - 3600, 1), NOW) and not is_alive((NOW - 31 * 86400, 1), NOW) and not is_alive(None, NOW)


def test_member_page_shows_vouches_and_check_in():
    vouches = {OWN: [f"g1other\tnice one\t{NOW - 600}\n", f"g1someone\tfrom a member\t{NOW - 60}\n"]}
    _, client = api(vouches, {OWN: f"{NOW - 120}\t4"})
    body = client.get("/v1/member", params={"path": OWN}).json()["pulse"]
    assert body["vouches"]["count"] == 2 and body["vouches"]["fromMembers"] == 1
    assert [v["voter"] for v in body["vouches"]["recent"]] == ["g1someone", "g1other"]  # newest first
    assert body["vouches"]["recent"][0]["fromMember"] is True and body["vouches"]["recent"][1]["fromMember"] is False
    assert body["vouches"]["recent"][0]["note"] == "from a member"
    assert body["checkIn"]["count"] == 4 and body["checkIn"]["alive"] is True and body["checkIn"]["last"].endswith("Z")


def test_member_without_activity_has_zero_vouches_and_no_check_in():
    _, client = api()
    body = client.get("/v1/member", params={"path": OTHER}).json()["pulse"]
    assert body["vouches"] == {"count": 0, "fromMembers": 0, "recent": []} and body["checkIn"] is None


def test_ring_map_gets_small_numbers():
    _, client = api({OWN: [f"g1x\t\t{NOW}\n"]}, {OWN: f"{NOW}\t1"})
    members = {m["path"]: m for m in client.get("/v1/members").json()["members"]}
    assert members[OWN]["pulse"] == {"vouches": 1, "alive": True}
    assert members[OTHER]["pulse"] == {"vouches": 0, "alive": False}


def test_pulse_is_null_when_switched_off_or_unreadable():
    _, off = api(pulse_path="")
    assert off.get("/v1/member", params={"path": OWN}).json()["pulse"] is None
    assert all(m["pulse"] is None for m in off.get("/v1/members").json()["members"])

    fake, down = api({OWN: [f"g1x\t\t{NOW}\n"]})
    fake.pulse_down = True
    page = down.get("/v1/member", params={"path": OWN})
    assert page.status_code == 200 and page.json()["pulse"] is None  # the member page still works
    assert all(m["pulse"] is None for m in down.get("/v1/members").json()["members"])


def test_answers_are_cached():
    fake, client = api({OWN: [f"g1x\t\t{NOW}\n"]})
    # the default cache lasts a minute, so a second request must not ask the chain again
    client.get("/v1/member", params={"path": OWN})
    first = fake.calls
    client.get("/v1/member", params={"path": OWN})
    assert fake.calls - first <= 3  # only the ring lookups, not the pulse realm


def test_cache_expires():
    import asyncio
    cache, hits = Cache(0.0), []

    async def load():
        hits.append(1)
        return len(hits)

    assert asyncio.run(cache.get("k", load)) == 1 and asyncio.run(cache.get("k", load)) == 2


def test_pulse_realm_is_collected_as_one_of_ours():
    settings = Settings("http://rpc", "w", RING, [], 0.0, "http://idx", ":memory:", 300, False, "2020-01-01T00:00:00Z",
                        "onyx-1", pulse_path=PULSE, project_realms=(PULSE, "gno.land/r/g1ring/extra"))
    assert settings.project_paths() == [RING, PULSE, "gno.land/r/g1ring/extra"]
