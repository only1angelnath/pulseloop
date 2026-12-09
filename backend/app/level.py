"""Pulse levels: a general score for a member realm, shown on the site and in its badge.

Three things are scored from 0 to 3, so a realm has 0 to 9 points:
  usage:  different wallets (not the deployer, not our team) that called it in the last 30 days
  trust:  vouches, and how many of them come from other ring members
  alive:  checking in on the pulse realm, and how many times
Vouches are a community signal, not proof: any wallet can give one.
"""
import math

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


def _n(value: float) -> str:
    return f"{value:.1f}".rstrip("0").rstrip(".")


def _emblem(name: str, cx: float, cy: float, r: float, colour: str, width: float) -> str:
    """A small mark for each level, drawn around (cx, cy) in a box of about 2r. Plain paths, no fonts."""
    c = f'stroke="{colour}" stroke-width="{_n(width)}" stroke-linecap="round" stroke-linejoin="round"'
    if name == "Listed":  # an open ring: listed, nothing earned yet
        return f'<circle cx="{_n(cx)}" cy="{_n(cy)}" r="{_n(r * 0.7)}" fill="none" {c}/>'
    if name == "Spark":  # a four point spark
        k = 0.3
        pts = [(0, -1), (k, -k), (1, 0), (k, k), (0, 1), (-k, k), (-1, 0), (-k, -k)]
        return f'<polygon points="{" ".join(f"{_n(cx + x * r)},{_n(cy + y * r)}" for x, y in pts)}" fill="{colour}"/>'
    if name == "Pulse":  # a heartbeat line
        pts = [(-1, 0), (-0.45, 0), (-0.2, -0.9), (0.25, 0.9), (0.5, 0), (1, 0)]
        return f'<polyline points="{" ".join(f"{_n(cx + x * r)},{_n(cy + y * r)}" for x, y in pts)}" fill="none" {c}/>'
    if name == "Beacon":  # a lamp sending out waves
        def arc(side: int, radius: float) -> str:
            dx, dy = side * radius * 0.77, radius * 0.64
            return (f'<path d="M{_n(cx + dx)} {_n(cy - dy)}A{_n(radius)} {_n(radius)} 0 0 {1 if side > 0 else 0} '
                    f'{_n(cx + dx)} {_n(cy + dy)}" fill="none" {c}/>')
        return (f'<circle cx="{_n(cx)}" cy="{_n(cy)}" r="{_n(r * 0.28)}" fill="{colour}"/>'
                + "".join(arc(side, r * k) for side in (-1, 1) for k in (0.62, 1.0)))
    # Nova: an eight point burst
    pts = []
    for i in range(16):
        a = math.pi * i / 8 - math.pi / 2
        rad = r if i % 2 == 0 else r * 0.45
        pts.append(f"{_n(cx + rad * math.cos(a))},{_n(cy + rad * math.sin(a))}")
    return f'<polygon points="{" ".join(pts)}" fill="{colour}"/>'


def _segments(cx: float, cy: float, r: float, filled: int, total: int, colour: str, off: str, width: float) -> str:
    """A ring cut into `total` arcs, the first `filled` in `colour`."""
    step, gap = 360 / total, 9
    out = []
    for i in range(total):
        a1, a2 = math.radians(-90 + i * step + gap / 2), math.radians(-90 + (i + 1) * step - gap / 2)
        x1, y1, x2, y2 = cx + r * math.cos(a1), cy + r * math.sin(a1), cx + r * math.cos(a2), cy + r * math.sin(a2)
        out.append(f'<path d="M{_n(x1)} {_n(y1)}A{_n(r)} {_n(r)} 0 0 1 {_n(x2)} {_n(y2)}" fill="none" '
                   f'stroke="{colour if i < filled else off}" stroke-width="{_n(width)}" stroke-linecap="round"/>')
    return "".join(out)


FONT = "Verdana,DejaVu Sans,sans-serif"


def badge_svg(level: dict, style: str = "flat") -> str:
    """An SVG for a README or any web page. `style` is "flat" (one line) or "card".

    Plain shapes only: no script, no link, no image, no web font. The card has its own dark background
    and a light edge, so it reads on a white page and on a dark one.
    """
    name, points, top, known = level["name"], level["points"], level["max"], level["known"]
    if style == "card":
        colour = CARD_COLOURS[name]
        label = f"PulseLoop level {name}, {points} of {top} points" if known else "PulseLoop member, level not scored yet"
        rows = []
        for i, axis in enumerate(level["axes"]):
            y = 28 + i * 18
            pips = "".join(
                f'<rect x="{202 + j * 11}" y="{y - 8}" width="8" height="8" rx="2.5" '
                f'fill="{colour if j < axis["level"] else "#374151"}"/>'
                for j in range(axis["max"])
            )
            rows.append(f'<text x="167" y="{y}" fill="#9ca3af">{_esc(axis["label"])}</text>{pips}')
        sub = f"{points} of {top} points" if known else "not scored yet"
        return (
            f'<svg xmlns="http://www.w3.org/2000/svg" width="240" height="84" viewBox="0 0 240 84" role="img" aria-label="{_esc(label)}">'
            f'<title>{_esc(label)}</title>'
            f'<defs><linearGradient id="pl-bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#1f2937"/>'
            f'<stop offset="1" stop-color="#0b1220"/></linearGradient></defs>'
            f'<rect x=".5" y=".5" width="239" height="83" rx="12" fill="url(#pl-bg)" stroke="#ffffff" stroke-opacity=".16"/>'
            f'{_segments(40, 42, 26, points if known else 0, top, colour, "#374151", 5)}'
            f'{_emblem(name, 40, 42, 11, colour, 2.4)}'
            f'<g font-family="{FONT}" font-size="9">'
            f'<text x="80" y="24" fill="#9ca3af" letter-spacing="1.6">PULSELOOP</text>'
            f'<text x="80" y="48" font-size="18" font-weight="bold" fill="{colour}">{_esc(name)}</text>'
            f'<text x="80" y="64" font-size="10" fill="#9ca3af">{sub}</text>'
            f'{"".join(rows)}</g></svg>'
        )
    left = "PulseLoop"
    right = f"{name} {points}/{top}" if known else "member"
    colour = COLOURS[name] if known else COLOURS["Listed"]
    lw, rw = 96, 40 + 7 * len(right)
    width = lw + rw
    label = f"{left}: {right}"
    bar = (f'<rect x="{lw}" y="19.5" width="{_n(rw * points / top)}" height="2.5" fill="#fff" fill-opacity=".6"/>'
           if known and points else "")
    return (
        f'<svg xmlns="http://www.w3.org/2000/svg" width="{width}" height="22" viewBox="0 0 {width} 22" role="img" aria-label="{_esc(label)}">'
        f'<title>{_esc(label)}</title>'
        f'<defs><linearGradient id="pl-gloss" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".22"/>'
        f'<stop offset="1" stop-color="#000" stop-opacity=".18"/></linearGradient>'
        f'<clipPath id="pl-clip"><rect width="{width}" height="22" rx="5"/></clipPath></defs>'
        f'<g clip-path="url(#pl-clip)"><rect width="{lw}" height="22" fill="#1f2937"/>'
        f'<rect x="{lw}" width="{rw}" height="22" fill="{colour}"/>'
        f'<rect width="{width}" height="22" fill="url(#pl-gloss)"/>{bar}</g>'
        f'{_emblem("Pulse", 14, 11, 6, "#ffffff", 1.6)}'
        f'{_emblem(name if known else "Listed", lw + 14, 10.5, 5, "#ffffff", 1.5)}'
        f'<g fill="#fff" font-family="{FONT}" font-size="11">'
        f'<text x="27" y="15">{_esc(left)}</text><text x="{lw + 26}" y="15">{_esc(right)}</text></g></svg>'
    )
