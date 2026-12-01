"""Keeps the call store up to date from the indexer."""
import asyncio
import logging

from .chain import ChainClient, ChainError
from .indexer import IndexerClient, IndexerError
from .store import Store

log = logging.getLogger("pulseloop.collector")


async def collect_path(indexer: IndexerClient, store: Store, path: str, latest: int) -> int:
    """Fetches calls since the last scan. Returns how many new calls were stored."""
    after = store.scanned_height(path) or 0
    if after >= latest:
        return 0
    calls = await indexer.fetch_calls(path, after, latest)
    times = await indexer.block_times(store.heights_without_time({c.height for c in calls}))
    store.save(path, calls, times, latest)
    return len(calls)


async def collect_all(chain: ChainClient, indexer: IndexerClient, store: Store, paths: list[str]) -> None:
    latest = await chain.latest_height()
    for path in paths:
        try:
            added = await collect_path(indexer, store, path, latest)
            if added:
                log.info("stored %d new calls for %s", added, path)
        except IndexerError as exc:
            log.warning("could not collect %s: %s", path, exc)


async def collect_loop(chain, indexer, store, get_paths, seconds: float) -> None:
    while True:
        try:
            await collect_all(chain, indexer, store, await get_paths())
        except (ChainError, IndexerError) as exc:
            log.warning("collection round failed: %s", exc)
        except asyncio.CancelledError:
            raise
        except Exception:
            log.exception("collection round crashed")
        await asyncio.sleep(seconds)
