"""Reads the PulseLoop pulse realm: vouches and check-ins."""
import asyncio
import time
from dataclasses import dataclass
from datetime import datetime, timezone

from .chain import ChainClient, ChainError, parse_string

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
    """Keeps answers for a while, so a busy page does not turn into many chain queries.

    Two requests for the same answer at the same time share one load. With `stale` set, an answer that has
    just expired is still served at once (up to `stale` seconds longer) while one refresh runs in the
    background, so a visitor does not wait for the chain after the first load. A refresh that fails keeps
    the old answer."""

    def __init__(self, ttl: float, stale: float = 0.0):
        self.ttl = ttl
        self.stale = stale
        self.items: dict = {}
        self.loading: dict = {}

    async def get(self, key, load, ttl: float | None = None):
        ttl = self.ttl if ttl is None else ttl
        hit = self.items.get(key)
        if hit is not None:
            age = time.monotonic() - hit[0]
            if age < ttl:
                return hit[1]
            if age < ttl + self.stale:
                self._load(key, load)  # refresh in the background; this request does not wait
                return hit[1]
        # shield: a visitor who goes away must not cancel the load that others are waiting for
        return await asyncio.shield(self._load(key, load))

    def _load(self, key, load) -> asyncio.Task:
        task = self.loading.get(key)
        if task is None or task.done():
            task = asyncio.ensure_future(self._fill(key, load))
            self.loading[key] = task
            task.add_done_callback(lambda done, key=key: self._finished(key, done))
        return task

    async def _fill(self, key, load):
        value = await load()
        self.items[key] = (time.monotonic(), value)
        return value

    def _finished(self, key, task) -> None:
        if self.loading.get(key) is task:
            del self.loading[key]
        if not task.cancelled():
            task.exception()  # marks it as seen; the requests waiting on it get the error themselves
