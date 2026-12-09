"""Pulse levels: a general score for a member realm, shown on the site and in its badge.

Three things are scored from 0 to 3, so a realm has 0 to 9 points:
  usage:  different wallets (not the deployer, not our team) that called it in the last 30 days
  trust:  vouches, and how many of them come from other ring members
  alive:  checking in on the pulse realm, and how many times
Vouches are a community signal, not proof: any wallet can give one.
"""

USAGE_STEPS = (1, 5, 20)  # monthly callers for usage 1, 2, 3
ALIVE_STEPS = (1, 7, 30)  # check-ins for alive 1 (any, while alive), 2, 3
TRUST_STEPS = ((1, 0), (3, 1), (10, 3))  # (vouches, of them from members) for trust 1, 2, 3

MAX_POINTS = 9
NAMES = ((8, "Nova"), (6, "Beacon"), (3, "Pulse"), (1, "Spark"), (0, "Listed"))
COLOURS = {"Listed": "#6b7280", "Spark": "#b45309", "Pulse": "#2563eb", "Beacon": "#7c3aed", "Nova": "#0f766e"}  # white text on these
CARD_COLOURS = {"Listed": "#9ca3af", "Spark": "#f59e0b", "Pulse": "#3b82f6", "Beacon": "#a78bfa", "Nova": "#2dd4bf"}  # on the dark card


def level_name(points: int) -> str:
    return next(name for floor, name in NAMES if points >= floor)


def _next(level: int, steps, text) -> str | None:
    return None if level >= len(steps) else text(steps[level])


def compute_level(monthly_callers: int | None, pulse: dict | None) -> dict:
    """`monthly_callers` is None until the realm has been scanned; `pulse` is None when it cannot be read."""
    callers = monthly_callers or 0
    usage = sum(1 for s in USAGE_STEPS if callers >= s)

    vouches = (pulse or {}).get("vouches") or {}
    count, members = vouches.get("count", 0), vouches.get("fromMembers", 0)
    trust = sum(1 for v, m in TRUST_STEPS if count >= v and members >= m)

    checkin = (pulse or {}).get("checkIn")
    alive = 0
    if checkin and checkin.get("alive"):
        alive = 1 + sum(1 for s in ALIVE_STEPS[1:] if checkin.get("count", 0) >= s)

    def trust_next():
        if trust >= len(TRUST_STEPS):
            return None
        v, m = TRUST_STEPS[trust]
        return f"{v} vouch{'es' if v > 1 else ''}" + (f", {m} from other members" if m else "")

    axes = [
        {"key": "usage", "label": "Usage", "level": usage, "max": 3, "value": callers,
         "unit": "callers in 30 days", "next": _next(usage, USAGE_STEPS, lambda n: f"{n} callers in 30 days")},
        {"key": "trust", "label": "Trust", "level": trust, "max": 3, "value": count,
         "unit": "vouches", "next": trust_next()},
        {"key": "alive", "label": "Alive", "level": alive, "max": 3, "value": (checkin or {}).get("count", 0),
         "unit": "check-ins",
         "next": "check in on the pulse realm" if alive == 0 else _next(alive, ALIVE_STEPS, lambda n: f"{n} check-ins")},
    ]
    points = usage + trust + alive
    return {
        "known": monthly_callers is not None or pulse is not None,
        "points": points,
        "max": MAX_POINTS,
        "name": level_name(points),
        "axes": axes,
    }


def _esc(text: str) -> str:
    return text.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")


def badge_svg(level: dict, style: str = "flat") -> str:
    """An SVG for a README or any web page. `style` is "flat" (one line) or "card"."""
    name = level["name"]
    if style == "card":
        colour = CARD_COLOURS[name]
        rows = []
        for i, axis in enumerate(level["axes"]):
            y = 28 + i * 20
            dots = "".join(
                f'<circle cx="{192 + j * 14}" cy="{y - 4}" r="4.5" fill="{colour if j < axis["level"] else "#374151"}"/>'
                for j in range(axis["max"])
            )
            rows.append(f'<text x="124" y="{y}" fill="#d1d5db">{_esc(axis["label"])}</text>{dots}')
        label = f"PulseLoop level {name}, {level['points']} of {level['max']} points"
        return (
            f'<svg xmlns="http://www.w3.org/2000/svg" width="240" height="84" role="img" aria-label="{_esc(label)}">'
            f'<rect width="240" height="84" rx="10" fill="#111827"/>'
            f'<g font-family="Verdana,sans-serif" font-size="11">'
            f'<text x="16" y="26" fill="#9ca3af">PulseLoop</text>'
            f'<text x="16" y="56" font-size="22" font-weight="bold" fill="{colour}">{_esc(name)}</text>'
            f'<text x="16" y="74" font-size="10" fill="#9ca3af">{level["points"]} of {level["max"]} points</text>'
            f'{"".join(rows)}</g></svg>'
        )
    left = "PulseLoop"
    right = f"{name} {level['points']}/{level['max']}" if level["known"] else "member"
    colour = COLOURS[name] if level["known"] else "#6b7280"
    lw, rw = 78, 14 + 7 * len(right)
    return (
        f'<svg xmlns="http://www.w3.org/2000/svg" width="{lw + rw}" height="22" role="img" aria-label="{_esc(left)}: {_esc(right)}">'
        f'<rect width="{lw}" height="22" fill="#1f2937"/><rect x="{lw}" width="{rw}" height="22" fill="{colour}"/>'
        f'<g fill="#fff" font-family="Verdana,sans-serif" font-size="11" text-anchor="middle">'
        f'<text x="{lw / 2}" y="15">{_esc(left)}</text><text x="{lw + rw / 2}" y="15">{_esc(right)}</text></g></svg>'
    )
