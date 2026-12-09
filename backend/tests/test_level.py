import time
import xml.dom.minidom

from app.level import badge_svg, compute_level, level_name
from tests.test_activity import api_with_data
from tests.test_pulse import NOW, OWN, api


def pulse(vouches=0, from_members=0, checkins=None, alive=True):
    return {
        "vouches": {"count": vouches, "fromMembers": from_members, "recent": []},
        "checkIn": None if checkins is None else {"last": "2026-12-09T00:00:00Z", "count": checkins, "alive": alive},
    }


def axes(level):
    return {a["key"]: a["level"] for a in level["axes"]}


def test_nothing_known_is_listed_and_unknown():
    level = compute_level(None, None)
    assert level["known"] is False and level["points"] == 0 and level["name"] == "Listed"
    assert "member" in badge_svg(level)


def test_scanned_but_quiet_is_known_and_listed():
    level = compute_level(0, pulse())
    assert level["known"] is True and level["points"] == 0 and level["name"] == "Listed"


def test_usage_steps():
    assert [axes(compute_level(n, None))["usage"] for n in (0, 1, 4, 5, 19, 20, 500)] == [0, 1, 1, 2, 2, 3, 3]


def test_trust_needs_member_vouches_for_the_higher_steps():
    assert axes(compute_level(0, pulse(vouches=1)))["trust"] == 1
    assert axes(compute_level(0, pulse(vouches=40)))["trust"] == 1  # many vouches, none from members
    assert axes(compute_level(0, pulse(vouches=3, from_members=1)))["trust"] == 2
    assert axes(compute_level(0, pulse(vouches=10, from_members=2)))["trust"] == 2
    assert axes(compute_level(0, pulse(vouches=10, from_members=3)))["trust"] == 3


def test_alive_needs_a_recent_check_in():
    assert axes(compute_level(0, pulse(checkins=1)))["alive"] == 1
    assert axes(compute_level(0, pulse(checkins=7)))["alive"] == 2
    assert axes(compute_level(0, pulse(checkins=30)))["alive"] == 3
    assert axes(compute_level(0, pulse(checkins=30, alive=False)))["alive"] == 0  # a lapsed realm scores nothing
    assert axes(compute_level(0, pulse()))["alive"] == 0


def test_names_and_the_top_score():
    assert [level_name(p) for p in (0, 1, 2, 3, 5, 6, 7, 8, 9)] == [
        "Listed", "Spark", "Spark", "Pulse", "Pulse", "Beacon", "Beacon", "Nova", "Nova"]
    best = compute_level(20, pulse(vouches=10, from_members=3, checkins=30))
    assert best["points"] == 9 == best["max"] and best["name"] == "Nova"
    assert all(a["next"] is None for a in best["axes"])


def test_next_steps_say_what_to_do():
    level = compute_level(1, pulse(vouches=1, checkins=1))
    nxt = {a["key"]: a["next"] for a in level["axes"]}
    assert nxt["usage"] == "5 callers in 30 days"
    assert nxt["trust"] == "3 vouches, 1 from other members"
    assert nxt["alive"] == "7 check-ins"
    assert compute_level(0, None).get("axes")[2]["next"] == "check in on the pulse realm"


def test_both_badge_styles_are_plain_svg():
    level = compute_level(5, pulse(vouches=3, from_members=1, checkins=7))
    for style, width in (("flat", None), ("card", "240")):
        svg = badge_svg(level, style)
        root = xml.dom.minidom.parseString(svg).documentElement  # well formed
        assert root.tagName == "svg" and "<script" not in svg and "href" not in svg
        assert width is None or root.getAttribute("width") == width
        assert "Nova" not in svg and level["name"] in svg


def test_member_api_carries_the_level():
    client = api_with_data(True)
    body = client.get("/v1/member", params={"path": "gno.land/r/test/a"}).json()
    assert body["level"]["known"] is True and body["level"]["points"] == 1 and body["level"]["name"] == "Spark"
    assert axes(body["level"])["usage"] == 1


def test_member_api_level_is_unknown_before_the_first_scan():
    client = api_with_data(False)
    body = client.get("/v1/member", params={"path": "gno.land/r/test/a"}).json()
    assert body["level"]["known"] is False and body["level"]["name"] == "Listed"


def test_member_api_scores_pulse_data():
    checkin = f"{NOW}\t7"
    vouch = "g1friend\tnice\t" + str(NOW) + "\n"
    _, client = api(vouches={OWN: [vouch]}, checkins={OWN: checkin})
    level = client.get("/v1/member", params={"path": OWN}).json()["level"]
    assert axes(level)["trust"] == 1 and axes(level)["alive"] == 2 and level["points"] == 3
    assert level["name"] == "Pulse"


def test_badge_route_styles():
    client = api_with_data(True)
    path = {"path": "gno.land/r/test/a"}
    flat = client.get("/v1/badge.svg", params=path)
    card = client.get("/v1/badge.svg", params={**path, "style": "card"})
    other = client.get("/v1/badge.svg", params={**path, "style": "<script>"})
    assert flat.headers["content-type"].startswith("image/svg+xml") and 'height="22"' in flat.text
    assert 'width="240"' in card.text and "Spark" in card.text
    assert other.text == flat.text  # an unknown style falls back to the flat badge
    assert "cache-control" in card.headers


def test_badge_route_shows_pulse_level():
    checkin = f"{int(time.time())}\t30"
    _, client = api(checkins={OWN: checkin})
    svg = client.get("/v1/badge.svg", params={"path": OWN}).text
    assert "Pulse 3/9" in svg
