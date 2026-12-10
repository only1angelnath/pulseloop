"""Reads the PulseLoop guestbook realm.

The guestbook is deployed and cannot change, and it only exposes Count and Render, so the latest
lines are read from Render. Its shape is a header, a line "N in the book:" (or "No lines yet."),
then one bullet per line, newest first, then the ring footer:

    - **g18utpr...fncf9**: the text

The text went through sanitize.InlineText, which backslash-escapes some punctuation. We undo that,
so the site shows what the person typed (and the site shows it as plain text, never as markup).
"""
import re

from .chain import ChainClient, ChainError

MAX_LINES = 30  # the realm shows its latest 30
MAX_BY = 40
MAX_TEXT = 400  # a line is at most 120 bytes; this only stops a runaway answer

_COUNT = re.compile(r"^(\d+) in the book:\s*$")
_LINE = re.compile(r"^- \*\*([^*\n]{1,%d})\*\*: (.*)$" % MAX_BY)
# The punctuation that sanitize.InlineText puts a backslash in front of.
_ESCAPED = re.compile(r"\\([\\*_\[\]()~>\-+.!`#<&])")


def unescape(text: str) -> str:
    return _ESCAPED.sub(r"\1", text)


def parse_book(markdown: str) -> tuple[int, list[dict]]:
    """(lines in the book, the lines shown, newest first)."""
    count: int | None = None
    lines: list[dict] = []
    for raw in markdown.splitlines():
        line = raw.rstrip()
        if line.startswith("---"):  # the ring footer starts here
            break
        if count is None:
            if line.startswith("No lines yet"):
                count = 0
                continue
            found = _COUNT.match(line)
            if found:
                count = int(found.group(1))
            continue
        match = _LINE.match(line)
        if match:
            lines.append({"by": match.group(1), "text": unescape(match.group(2))[:MAX_TEXT]})
    if count is None:
        raise ChainError("unexpected guestbook page")
    return count, lines[:MAX_LINES]


async def fetch_book(chain: ChainClient, path: str) -> dict:
    """`path` comes from our own settings, never from a request."""
    count, lines = parse_book(await chain.qrender(path))
    return {"path": path, "count": count, "lines": lines}
