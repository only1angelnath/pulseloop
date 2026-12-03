import asyncio
import json
import re
from datetime import datetime, timedelta, timezone

import httpx
import pytest
from fastapi.testclient import TestClient

from app.collector import collect_all, collect_path
from app.config import Settings
from app.indexer import SPLIT_AT, Call, IndexerClient, IndexerError, parse_time
from app.main import create_app
from app.stats import activity, badge_svg, deployer_of, retention
from app.store import Store
from tests.test_backend import LINES, RING, FakeChain

DEPLOYER = "g1deployer"
PATH = f"gno.land/r/{DEPLOYER}/app"
T0 = datetime(2026, 12, 1, 12, 0, tzinfo=timezone.utc)


def run(coro):
    return asyncio.run(coro)


class FakeIndexer:
    """Holds transactions and answers like the indexer, including its quirks:
    it returns messages of other types, and cuts big answers off at `cap`."""

    def __init__(self, txs, cap=1000):
        self.txs, self.cap, self.queries, self.fail = txs, cap, [], False

    def __call__(self, request: httpx.Request) -> httpx.Response:
        if self.fail:
            return httpx.Response(503)
        query = json.loads(request.content)["query"]
        self.queries.append(query)
        if "getBlocks" in query:
            data = {}
            for alias, h in re.findall(r"(b\d+): getBlocks\(where:\{height:\{eq:(\d+)\}\}\)", query):
                t = T0 + timedelta(seconds=3 * (int(h) - 1000))
                data[alias] = [{"height": int(h), "time": t.strftime("%Y-%m-%dT%H:%M:%S.%f") + "123Z"}]
            return httpx.Response(200, json={"data": data})
        lo, hi = map(int, re.search(r"gt:(\d+),lt:(\d+)", query).groups())
        rows = [t for t in self.txs if lo < t["block_height"] < hi]
        return httpx.Response(200, json={"data": {"getTransactions": rows[: self.cap]}})


def tx(height, caller="g1user", path=PATH, success=True, kind="MsgCall", n=0):
    value = {"__typename": kind}
    if kind == "MsgCall":
        value.update(caller=caller, pkg_path=path, func="Do")
    return {"hash": f"h{height}-{n}", "block_height": height, "success": success, "messages": [{"value": value}]}


def indexer_for(txs, cap=1000):
    fake = FakeIndexer(txs, cap)
    return fake, IndexerClient("http://idx", httpx.AsyncClient(transport=httpx.MockTransport(fake)))


def test_only_real_successful_calls_to_the_realm_are_kept():
    txs = [tx(1100), tx(1101, success=False), tx(1102, kind="UnexpectedMessage"), tx(1103, path="gno.land/r/other/x")]
    _, idx = indexer_for(txs)
    calls = run(idx.fetch_calls(PATH, 1000, 2000))
    assert [c.height for c in calls] == [1100]


def test_big_answers_are_split_so_nothing_is_lost():
    txs = [tx(1001 + i // 2, caller=f"g1u{i}", n=i % 2) for i in range(3000)]
    fake, idx = indexer_for(txs, cap=SPLIT_AT)
    calls = run(idx.fetch_calls(PATH, 1000, 3000))
    assert len(calls) == 3000 and len(fake.queries) > 1


def test_bounds_are_exclusive_of_after_and_inclusive_of_upto():
    _, idx = indexer_for([tx(1000), tx(1001), tx(2000), tx(2001)])
    assert [c.height for c in run(idx.fetch_calls(PATH, 1000, 2000))] == [1001, 2000]


def test_rejects_unsafe_paths_before_querying():
    fake, idx = indexer_for([])
    with pytest.raises(ValueError):
        run(idx.fetch_calls('gno.land/r/a/b"){x', 0, 10))
    assert fake.queries == []


def test_indexer_errors():
    fake, idx = indexer_for([])
    fake.fail = True
    with pytest.raises(IndexerError):
        run(idx.fetch_calls(PATH, 0, 10))


def test_block_time_nanoseconds():
    assert parse_time("2026-12-01T12:02:34.768879094Z") == datetime(2026, 12, 1, 12, 2, 34, 768879, tzinfo=timezone.utc)
    assert parse_time("2026-12-01T12:02:34Z").second == 34


def test_collect_is_incremental():
    fake, idx = indexer_for([tx(1100, caller="g1a"), tx(1200, caller="g1b")])
    store = Store(":memory:")
    assert run(collect_path(idx, store, PATH, 1150)) == 1
    assert store.scanned_height(PATH) == 1150
    first = len(fake.queries)
    assert run(collect_path(idx, store, PATH, 1150)) == 0 and len(fake.queries) == first
    assert run(collect_path(idx, store, PATH, 1300)) == 1
    assert sorted(c for c, _ in store.calls(PATH)) == ["g1a", "g1b"]
    run(collect_path(idx, store, PATH, 1400))
    assert len(store.calls(PATH)) == 2  # no duplicates


def test_a_failed_scan_saves_nothing():
    fake, idx = indexer_for([tx(1100)])
    store = Store(":memory:")
    fake.fail = True
    with pytest.raises(IndexerError):
        run(collect_path(idx, store, PATH, 1150))
    assert store.scanned_height(PATH) is None and store.calls(PATH) == []


def test_one_failing_realm_does_not_stop_the_others():
    class Chain:
        async def latest_height(self):
            return 1150

    fake, idx = indexer_for([tx(1100)])
    store = Store(":memory:")
    bad = "gno.land/r/g1x/\"bad"  # rejected before any query
    real_fetch = idx.fetch_calls

    async def fetch(path, a, b):
        if path == "gno.land/r/g1x/bad":
            raise IndexerError("boom")
        return await real_fetch(path, a, b)

    idx.fetch_calls = fetch
    run(collect_all(Chain(), idx, store, ["gno.land/r/g1x/bad", PATH]))
    assert store.scanned_height("gno.land/r/g1x/bad") is None and store.scanned_height(PATH) == 1150


NOW = datetime(2026, 12, 20, 12, 0, tzinfo=timezone.utc)


def test_activity_counts_window_callers_and_days():
    calls = [("g1a", NOW - timedelta(hours=1)), ("g1a", NOW - timedelta(hours=2)), ("g1b", NOW - timedelta(days=5)),
             ("g1c", NOW - timedelta(days=30, minutes=1)), ("g1d", NOW - timedelta(days=60))]
    a = activity(calls, NOW)
    assert (a["calls30d"], a["callers30d"]) == (3, 2)
    assert len(a["daily"]) == 30 and a["daily"][-1]["date"] == "2026-12-20" and a["daily"][-1]["calls"] == 2
    assert a["daily"][-1]["callers"] == 1 and a["lastCallAt"] == "2026-12-20T11:00:00Z"
    assert activity([], NOW)["lastCallAt"] is None


def test_retention_excludes_deployer_and_counts_users_once():
    since = datetime(2026, 10, 1, tzinfo=timezone.utc)
    calls = [(DEPLOYER, NOW), ("g1a", NOW), ("g1a", NOW - timedelta(days=1)), ("g1b", NOW - timedelta(days=40)),
             ("g1old", since - timedelta(days=1))]
    r = retention(PATH, calls, NOW, since, "onyx-1")
    assert r["users"] == {"count": 2, "month3": 50, "month6": 100}
    assert r["transactions"]["count"] == 3 and r["monthlyActive"]["count"] == 1
    assert r["network"] == "onyx-1" and r["countedSince"] == "2026-10-01T00:00:00Z"
    assert deployer_of(PATH) == DEPLOYER and deployer_of("gno.land/r/gnoland/x") is None


def test_badge():
    assert "member" in badge_svg(None) and "3 callers / 30d" in badge_svg(3)
    assert "<script" not in badge_svg(1)


def api_with_data(scanned):
    fake = FakeChain(LINES)
    settings = Settings("http://rpc", "https://web.test", RING, ["*"], 0.0, "http://idx", ":memory:", 300, False,
                        "2020-01-01T00:00:00Z", "onyx-1")
    client = TestClient(create_app(settings, httpx.MockTransport(fake)))
    client.__enter__()
    if scanned:
        now = datetime.now(timezone.utc)
        a = "gno.land/r/test/a"
        calls = [Call("h1", 0, 5, "g1x", "F"), Call("h2", 0, 6, "g1y", "F")]
        client.app.state.store.save(a, calls, {5: now - timedelta(hours=2), 6: now - timedelta(hours=1)}, 10)
    return client


def test_api_shows_stats_after_scan():
    client = api_with_data(True)
    body = client.get("/v1/member", params={"path": "gno.land/r/test/a"}).json()
    assert body["activity"]["calls30d"] == 2 and body["activity"]["callers30d"] == 2
    assert body["retention"]["users"]["count"] == 2
    listed = client.get("/v1/members").json()["members"]
    assert listed[0]["activity"] == {"calls30d": 2, "callers30d": 2} and listed[1]["activity"] is None
    svg = client.get("/v1/badge.svg", params={"path": "gno.land/r/test/a"})
    assert svg.status_code == 200 and svg.headers["content-type"].startswith("image/svg+xml") and "2 callers" in svg.text


def test_api_stats_are_null_before_scan_and_badge_errors():
    client = api_with_data(False)
    body = client.get("/v1/member", params={"path": "gno.land/r/test/a"}).json()
    assert body["activity"] is None and body["retention"] is None
    assert "member" in client.get("/v1/badge.svg", params={"path": "gno.land/r/test/a"}).text
    r = client.get("/v1/badge.svg", params={"path": "gno.land/r/test/zzz"})
    assert r.status_code == 404 and r.json()["error"]["code"] == "not_member"
    assert client.get("/v1/badge.svg").status_code == 400


def test_retention_excludes_team_addresses():
    since = datetime(2026, 10, 1, tzinfo=timezone.utc)
    calls = [(DEPLOYER, NOW), ("g1team", NOW), ("g1team", NOW), ("g1a", NOW)]
    r = retention(PATH, calls, NOW, since, "onyx-1", frozenset({"g1team"}))
    assert r["users"]["count"] == 1 and r["transactions"]["count"] == 1 and r["monthlyActive"]["count"] == 1


def test_settings_read_team_and_project_realms(monkeypatch):
    from app.config import load_settings
    monkeypatch.setenv("RING_PATH", "gno.land/r/g1x/ring")
    monkeypatch.setenv("TEAM_ADDRESSES", " g1a , g1b ,")
    monkeypatch.setenv("PROJECT_REALMS", "gno.land/r/g1x/pulse, gno.land/r/g1x/ring")
    monkeypatch.setenv("PULSE_PATH", "")
    s = load_settings()
    assert s.team_addresses == frozenset({"g1a", "g1b"})
    assert s.project_paths() == ["gno.land/r/g1x/ring", "gno.land/r/g1x/pulse"]
    monkeypatch.setenv("PROJECT_REALMS", "")
    monkeypatch.setenv("TEAM_ADDRESSES", "")
    s = load_settings()
    assert s.team_addresses == frozenset() and s.project_paths() == ["gno.land/r/g1x/ring"]


def network_client(scan_pulse):
    fake = FakeChain(LINES)
    pulse = "gno.land/r/test/pulse"
    settings = Settings("http://rpc", "https://web.test", RING, ["*"], 0.0, "http://idx", ":memory:", 300, False,
                        "2020-01-01T00:00:00Z", "onyx-1", frozenset({"g1team"}), (pulse,))
    client = TestClient(create_app(settings, httpx.MockTransport(fake)))
    client.__enter__()
    now = datetime.now(timezone.utc)
    store = client.app.state.store
    store.save(RING, [Call("h1", 0, 5, "g1a", "Add"), Call("h2", 0, 6, "g1team", "Add"), Call("h3", 0, 7, "g1test", "Add")],
               {5: now - timedelta(hours=3), 6: now - timedelta(hours=2), 7: now - timedelta(hours=1)}, 10)
    if scan_pulse:
        store.save(pulse, [Call("h4", 0, 8, "g1a", "Vouch"), Call("h5", 0, 9, "g1b", "Vouch")],
                   {8: now - timedelta(hours=1), 9: now - timedelta(minutes=30)}, 10)
    return client, pulse


def test_network_numbers_cover_all_our_realms_without_team_or_deployer():
    client, pulse = network_client(True)
    body = client.get("/v1/network").json()
    assert body["realms"] == [RING, pulse]
    r = body["retention"]
    # g1team is excluded; the test realms are not under a g1 address, so there is no deployer to skip
    assert r["transactions"]["count"] == 4 and r["users"]["count"] == 3 and r["monthlyActive"]["count"] == 3
    assert r["users"]["month3"] == 50 and r["transactions"]["month6"] == 1500


def test_network_is_null_until_every_realm_is_scanned():
    client, _ = network_client(False)
    body = client.get("/v1/network").json()
    assert body["retention"] is None and len(body["realms"]) == 2
