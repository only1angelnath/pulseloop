"""Reads calls to a realm from a Gno tx-indexer (GraphQL)."""
import re
from dataclasses import dataclass
from datetime import datetime, timezone

import httpx

from .ring import valid_path

WINDOW = 200_000  # blocks per query
SPLIT_AT = 1000   # a window this full may have been cut off, so it is split
TIME_BATCH = 25


class IndexerError(Exception):
    """The indexer could not be reached or gave an answer we cannot use."""


@dataclass(frozen=True)
class Call:
    hash: str
    index: int
    height: int
    caller: str
    func: str


def parse_time(text: str) -> datetime:
    """Block times carry nanoseconds; Python keeps microseconds."""
    text = re.sub(r"(\.\d{6})\d*", r"\1", text.replace("Z", "+00:00"))
    return datetime.fromisoformat(text).astimezone(timezone.utc)


class IndexerClient:
    def __init__(self, url: str, client: httpx.AsyncClient):
        self.url, self.client = url, client

    async def _query(self, query: str) -> dict:
        try:
            resp = await self.client.post(self.url, json={"query": query})
            resp.raise_for_status()
            body = resp.json()
        except (httpx.HTTPError, ValueError) as exc:
            raise IndexerError(f"indexer unreachable: {exc}") from exc
        if body.get("errors") or not isinstance(body.get("data"), dict):
            raise IndexerError(f"indexer refused the query: {str(body.get('errors'))[:200]}")
        return body["data"]

    async def fetch_calls(self, path: str, after: int, upto: int) -> list[Call]:
        """Successful direct calls to `path` in blocks after+1 .. upto."""
        if not valid_path(path):
            raise ValueError("invalid realm path")
        found: dict[tuple[str, int], Call] = {}
        end = upto + 1
        lo = after
        while lo < end - 1:
            hi = min(lo + WINDOW, end)
            await self._window(path, lo, hi, found)
            lo = hi - 1
        return sorted(found.values(), key=lambda c: (c.height, c.hash, c.index))

    async def _window(self, path: str, lo: int, hi: int, found: dict) -> None:
        """Blocks lo+1 .. hi-1."""
        if hi - lo <= 1:
            return
        # The filter is only a hint: the indexer also returns messages it cannot
        # read, so every message is checked again below.
        data = await self._query(
            "{ getTransactions(where:{block_height:{gt:%d,lt:%d},messages:{value:{MsgCall:{pkg_path:{eq:\"%s\"}}}}})"
            "{ hash block_height success messages{ value{ __typename ... on MsgCall{ caller pkg_path func } } } } }"
            % (lo, hi, path)
        )
        txs = data.get("getTransactions") or []
        if len(txs) >= SPLIT_AT and hi - lo > 2:
            mid = (lo + hi) // 2
            await self._window(path, lo, mid + 1, found)
            await self._window(path, mid, hi, found)
            return
        for tx in txs:
            if not tx.get("success"):
                continue
            for i, msg in enumerate(tx.get("messages") or []):
                v = msg.get("value") or {}
                if v.get("__typename") == "MsgCall" and v.get("pkg_path") == path:
                    found[(tx["hash"], i)] = Call(tx["hash"], i, int(tx["block_height"]), v["caller"], v["func"])

    async def block_times(self, heights: list[int]) -> dict[int, datetime]:
        times: dict[int, datetime] = {}
        for start in range(0, len(heights), TIME_BATCH):
            batch = heights[start:start + TIME_BATCH]
            fields = " ".join(f"b{h}: getBlocks(where:{{height:{{eq:{int(h)}}}}}){{ height time }}" for h in batch)
            data = await self._query("{ " + fields + " }")
            for h in batch:
                rows = data.get(f"b{h}") or []
                if not rows:
                    raise IndexerError(f"no time for block {h}")
                times[h] = parse_time(rows[0]["time"])
        return times
