import time
import xml.dom.minidom

from app.level import badge_svg, compute_level, level_name
from tests.test_activity import api_with_data
from tests.test_pulse import NOW, OTHER, OWN, api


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


def test_every_level_has_a_plain_svg_badge_in_both_styles():
    cases = [compute_level(0, pulse()), compute_level(1, None), compute_level(5, pulse(1, 0, 1)),
             compute_level(5, pulse(3, 1, 7)), compute_level(20, pulse(10, 3, 30)), compute_level(None, None)]
    assert [c["name"] for c in cases[:5]] == ["Listed", "Spark", "Pulse", "Beacon", "Nova"]
    for level in cases:
        for style, width in (("flat", None), ("card", "240")):
            svg = badge_svg(level, style)
            root = xml.dom.minidom.parseString(svg).documentElement
            assert root.tagName == "svg" and "<script" not in svg and "href" not in svg and "<image" not in svg
            assert "font-face" not in svg and "@import" not in svg
            assert "http://" not in svg.replace('xmlns="http://www.w3.org/2000/svg"', "")
            assert width is None or root.getAttribute("width") == width
            assert level["name"] in svg or not level["known"]  # a flat badge for an unscored realm says "member"
    assert "not scored yet" in badge_svg(cases[-1], "card") and "member" in badge_svg(cases[-1], "flat")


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


def test_members_list_carries_a_compact_level():
    checkin = f"{NOW}\t7"
    vouch = "g1friend\tnice\t" + str(NOW) + "\n"
    _, client = api(vouches={OWN: [vouch]}, checkins={OWN: checkin})
    members = {m["path"]: m for m in client.get("/v1/members").json()["members"]}
    assert members[OWN]["level"] == {"name": "Pulse", "points": 3, "max": 9, "known": True}
    assert members[OWN]["pulse"] == {"vouches": 1, "alive": True}
    assert members[OTHER]["level"]["name"] == "Listed" and members[OTHER]["level"]["points"] == 0


def test_members_list_and_member_page_agree_on_the_level():
    _, client = api(vouches={OWN: [f"g1a\t\t{NOW}\n", f"g1b\t\t{NOW}\n"]}, checkins={OWN: f"{NOW}\t30"})
    listed = {m["path"]: m["level"] for m in client.get("/v1/members").json()["members"]}
    for path, level in listed.items():
        page = client.get("/v1/member", params={"path": path}).json()["level"]
        assert level == {k: page[k] for k in ("name", "points", "max", "known")}


def test_members_list_level_is_unknown_before_the_first_scan():
    client = api_with_data(False)
    level = client.get("/v1/members").json()["members"][0]["level"]
    assert level["known"] is False and level["name"] == "Listed" and level["points"] == 0


def test_members_list_level_still_works_without_the_pulse_realm():
    _, client = api(pulse_path="")
    members = client.get("/v1/members").json()["members"]
    assert all(m["pulse"] is None and m["level"]["name"] == "Listed" for m in members)
