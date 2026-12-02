"""Run one collection round and print what was found.

    python3 -m app.collect                 # every ring member and our own realms
    python3 -m app.collect --path gno.land/r/<address>/<name>
"""
import argparse
import asyncio
from datetime import datetime, timezone

import httpx

from .chain import ChainClient
from .collector import collect_all
from .config import load_settings
from .indexer import IndexerClient
from .ring import fetch_members, valid_path
from .stats import activity, parse_utc, retention
from .store import Store


async def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--path")
    args = parser.parse_args()
    settings = load_settings()
    store = Store(settings.db_path)
    async with httpx.AsyncClient(timeout=30) as client:
        chain = ChainClient(settings.rpc_url, client)
        indexer = IndexerClient(settings.indexer_url, client)
        if args.path:
            if not valid_path(args.path):
                raise SystemExit("not a valid realm path")
            paths = [args.path]
        else:
            paths = [m.path for m in await fetch_members(chain, settings.ring_path)]
            paths += [p for p in settings.project_paths() if p not in paths]
        print(f"latest block {await chain.latest_height()}; collecting {len(paths)} realm(s)")
        await collect_all(chain, indexer, store, paths)
    now = datetime.now(timezone.utc)
    since = parse_utc(settings.counted_since)
    for path in paths:
        calls = store.calls(path)
        a = activity(calls, now)
        r = retention(path, calls, now, since, settings.network, settings.team_addresses)
        print(f"\n{path}\n  stored calls: {len(calls)}  callers (all time): {len({c for c, _ in calls})}"
              f"\n  30 days: {a['calls30d']} calls, {a['callers30d']} callers, last {a['lastCallAt']}"
              f"\n  retention (deployer and team excluded): users {r['users']['count']}, "
              f"transactions {r['transactions']['count']}, monthly active {r['monthlyActive']['count']}")


if __name__ == "__main__":
    asyncio.run(main())
