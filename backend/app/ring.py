"""Reads the PulseLoop ring realm."""
import re
from dataclasses import dataclass

from .chain import ChainClient, ChainError, parse_bool, parse_string

PAGE = 50
MAX_MEMBERS = 500  # the ring caps at 200; this only stops a runaway loop

# A realm path as the ring accepts it (lowercase letters, digits, underscore).
PATH_RE = re.compile(r"^gno\.land/r/[a-z0-9_]+(/[a-z0-9_]+)+$")
MAX_PATH = 128


def valid_path(path: str | None) -> bool:
    return bool(path) and len(path) <= MAX_PATH and PATH_RE.match(path) is not None


@dataclass(frozen=True)
class Member:
    path: str
    title: str
    kind: str  # "code" or "listed"


def parse_list(text: str) -> list[Member]:
    members = []
    for line in text.splitlines():
        parts = line.split("\t")
        if len(parts) != 3 or parts[2] not in ("code", "listed"):
            raise ChainError(f"unexpected ring line: {line[:80]!r}")
        members.append(Member(path=parts[0], title=parts[1], kind=parts[2]))
    return members


async def fetch_members(chain: ChainClient, ring_path: str) -> list[Member]:
    members: list[Member] = []
    offset = 0
    while offset < MAX_MEMBERS:
        page = parse_list(parse_string(await chain.qeval(f"{ring_path}.List({offset},{PAGE})")))
        members.extend(page)
        if len(page) < PAGE:
            break
        offset += PAGE
    return members


async def is_member(chain: ChainClient, ring_path: str, path: str) -> bool:
    """`path` must already be validated."""
    return parse_bool(await chain.qeval(f'{ring_path}.Has("{path}")'))


def neighbours(members: list[Member], path: str) -> dict | None:
    """Previous and next member in ring order, or None for a ring of one."""
    for i, member in enumerate(members):
        if member.path == path:
            if len(members) < 2:
                return {"previous": None, "next": None}
            prev, nxt = members[i - 1], members[(i + 1) % len(members)]
            return {
                "previous": {"path": prev.path, "title": prev.title},
                "next": {"path": nxt.path, "title": nxt.title},
            }
    return None


def first_paragraph(markdown: str, limit: int = 280) -> str | None:
    """Plain text of the first paragraph that is not a heading, before any rule."""
    for block in re.split(r"\n\s*\n", markdown.strip()):
        block = block.strip()
        if block.startswith("---"):
            return None
        if not block or block.startswith("#"):
            continue
        text = " ".join(block.split())
        return text[:limit]
    return None
