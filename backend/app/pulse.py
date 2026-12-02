"""Reads the PulseLoop pulse realm: vouches and check-ins."""
import time
from dataclasses import dataclass
from datetime import datetime, timezone

from .chain import ChainClient, ChainError, parse_int, parse_string

PAGE = 50
MAX_VOUCHES = 400  # the realm holds at most 300 per member; this only stops a runaway loop
ALIVE_SECONDS = 30 * 24 * 60 * 60  # same window as the realm's Alive
RECENT = 10


@dataclass(frozen=True)
class Vouch:
    voter: str
    note: str
    at: int  # unix seconds


def parse_vouches(text: str) -> list[Vouch]:
    """Lines are: address, tab, note, tab, unix time. Notes cannot contain tabs."""
    found = []
    for line in text.splitlines():
        parts = line.split("\t")
        if len(parts) != 3 or not parts[2].isdigit():
            raise ChainError(f"unexpected vouch line: {line[:80]!r}")
        found.append(Vouch(voter=parts[0], note=parts[1], at=int(parts[2])))
    return found


def parse_checkin(text: str) -> tuple[int, int] | None:
    """(last unix time, number of check-ins), or None if there never was one."""
    if not text:
        return None
    parts = text.split("\t")
    if len(parts) != 2 or not parts[0].isdigit() or not parts[1].isdigit():
        raise ChainError(f"unexpected check-in answer: {text[:80]!r}")
    return int(parts[0]), int(parts[1])


def iso(unix: int) -> str:
    return datetime.fromtimestamp(unix, timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")


def is_alive(checkin: tuple[int, int] | None, now: float) -> bool:
    return checkin is not None and now - checkin[0] <= ALIVE_SECONDS


async def fetch_vouches(chain: ChainClient, pulse_path: str, path: str) -> list[Vouch]:
    """`path` must already be validated."""
    found: list[Vouch] = []
    offset = 0
    while offset < MAX_VOUCHES:
        page = parse_vouches(parse_string(await chain.qeval(f'{pulse_path}.VouchList("{path}",{offset},{PAGE})')))
        found.extend(page)
        if len(page) < PAGE:
            break
        offset += PAGE
    return found


async def fetch_checkin(chain: ChainClient, pulse_path: str, path: str) -> tuple[int, int] | None:
    return parse_checkin(parse_string(await chain.qeval(f'{pulse_path}.LastCheckIn("{path}")')))


async def summary(chain: ChainClient, pulse_path: str, path: str) -> dict:
    """Small numbers for the ring map: how many vouches, and whether the member is alive."""
    count = parse_int(await chain.qeval(f'{pulse_path}.VouchCount("{path}")'))
    return {"vouches": count, "alive": is_alive(await fetch_checkin(chain, pulse_path, path), time.time())}


async def detail(chain: ChainClient, pulse_path: str, path: str, owners: set[str]) -> dict:
    """Everything the member page shows. `owners` are the addresses that own a member realm."""
    vouches = await fetch_vouches(chain, pulse_path, path)
    checkin = await fetch_checkin(chain, pulse_path, path)
    newest = sorted(vouches, key=lambda v: v.at, reverse=True)[:RECENT]
    return {
        "vouches": {
            "count": len(vouches),
            "fromMembers": sum(1 for v in vouches if v.voter in owners),
            "recent": [
                {"voter": v.voter, "note": v.note, "at": iso(v.at), "fromMember": v.voter in owners}
                for v in newest
            ],
        },
        "checkIn": None if checkin is None else {
            "last": iso(checkin[0]), "count": checkin[1], "alive": is_alive(checkin, time.time()),
        },
    }


class Cache:
    """Keeps answers for a while, so a busy page does not turn into many chain queries."""

    def __init__(self, ttl: float):
        self.ttl = ttl
        self.items: dict = {}

    async def get(self, key, load):
        now = time.monotonic()
        hit = self.items.get(key)
        if hit is not None and now - hit[0] < self.ttl:
            return hit[1]
        value = await load()
        self.items[key] = (now, value)
        return value
