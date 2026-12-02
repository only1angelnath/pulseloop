"""Activity and retention numbers from stored calls."""
import re
from datetime import datetime, timedelta, timezone

MONTH3 = {"users": 50, "transactions": 500, "monthlyActive": 20}
MONTH6 = {"users": 100, "transactions": 1500, "monthlyActive": 50}


def deployer_of(path: str) -> str | None:
    match = re.match(r"gno\.land/r/(g1[a-z0-9]+)/", path)
    return match.group(1) if match else None


def activity(calls: list[tuple[str, datetime]], now: datetime) -> dict:
    """Calls and unique callers over the last 30 days, deployer included."""
    today = now.date()
    days = [today - timedelta(days=i) for i in range(29, -1, -1)]
    daily = {d: [0, set()] for d in days}
    since = now - timedelta(days=30)
    recent, callers, last = 0, set(), None
    for caller, when in calls:
        if last is None or when > last:
            last = when
        if when >= since:
            recent += 1
            callers.add(caller)
        if when.date() in daily:
            daily[when.date()][0] += 1
            daily[when.date()][1].add(caller)
    return {
        "calls30d": recent,
        "callers30d": len(callers),
        "lastCallAt": last.strftime("%Y-%m-%dT%H:%M:%SZ") if last else None,
        "daily": [{"date": d.isoformat(), "calls": daily[d][0], "callers": len(daily[d][1])} for d in days],
    }


def retention(path: str, calls: list[tuple[str, datetime]], now: datetime, counted_since: datetime, network: str,
              excluded: frozenset[str] = frozenset()) -> dict:
    """Progress towards the retention targets.

    The realm's deployer and any `excluded` addresses (our team) are not counted: the rules
    exclude team-funded wallets.
    """
    skip = set(excluded) | {deployer_of(path)}
    counted = [(c, t) for c, t in calls if c not in skip and t >= counted_since]
    month = now - timedelta(days=30)
    users = {c for c, _ in counted}
    monthly = {c for c, t in counted if t >= month}
    return {
        "network": network,
        "countedSince": counted_since.strftime("%Y-%m-%dT%H:%M:%SZ"),
        "users": {"count": len(users), "month3": MONTH3["users"], "month6": MONTH6["users"]},
        "transactions": {"count": len(counted), "month3": MONTH3["transactions"], "month6": MONTH6["transactions"]},
        "monthlyActive": {"count": len(monthly), "month3": MONTH3["monthlyActive"], "month6": MONTH6["monthlyActive"]},
    }


def parse_utc(text: str) -> datetime:
    return datetime.fromisoformat(text.replace("Z", "+00:00")).astimezone(timezone.utc)


def badge_svg(callers30d: int | None) -> str:
    right = "member" if callers30d is None else f"{callers30d} callers / 30d"
    left = "PulseLoop"
    lw, rw = 78, 14 + 7 * len(right)
    esc = lambda s: s.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")
    return (
        f'<svg xmlns="http://www.w3.org/2000/svg" width="{lw + rw}" height="22" role="img" aria-label="{esc(left)}: {esc(right)}">'
        f'<rect width="{lw}" height="22" fill="#1f2937"/><rect x="{lw}" width="{rw}" height="22" fill="#0f766e"/>'
        f'<g fill="#fff" font-family="Verdana,sans-serif" font-size="11" text-anchor="middle">'
        f'<text x="{lw / 2}" y="15">{esc(left)}</text><text x="{lw + rw / 2}" y="15">{esc(right)}</text></g></svg>'
    )
