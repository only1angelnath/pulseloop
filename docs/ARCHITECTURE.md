# Architecture

```
Member realms --Join--> Ring realm (Onyx)
      ^                      |
      +---- Footer() --------+
                             |
   Indexer / RPC ------> Backend (FastAPI + SQLite) ------> Frontend (Next.js)
                             |
                             +--> badge.svg
```

## On chain (built)
- `realm/ring`: ordered list of members `{path, title}` kept in the realm's state.
  - `Join(title)`: adds the calling realm, or updates its title.
  - `Leave()`: removes the calling realm.
  - `Footer(path)`: markdown with the two neighbours.
  - `Size()`, `Render()`.
- `realm/demo/gamma`: the reference member (joins in `init`). `alpha` and `beta` join by a call.

The chain is the source of truth for membership. The backend only caches it.

**gnoweb cannot read our backend.** Anything shown inside a realm page must come from chain state.

**Deployed code cannot be changed.** Members import `ring/v0` by path. A new ring is a new path, and
every member would have to redeploy to move to it. Settle the ring before recruiting.

## Off chain (to build)
- **Backend:** reads the member list, collects call data for members only, serves `api.md`.
  - The ring has no list function, so the member list is parsed from `Render` output.
  - Descriptions come from the first paragraph of each member's page.
- **Retention tracker:** computed from the same call data. It needs full history from
  `countedSince`, not only the last 30 days, and excludes the realm's deployer.
- **Store:** SQLite.
- **Frontend:** Next.js. Reads only the API.

## Hosting (planned, free tiers)
| Part | Where | Watch out for |
|---|---|---|
| Frontend | Vercel Hobby | Non-commercial use only |
| Backend + DB | Oracle VPS (Arm) | Idle instances can be reclaimed |
| Backups (later) | Cloudflare R2 | May require a payment method |

The backend needs HTTPS, so a domain is decided when it is deployed.

## Biggest unknown
We have not confirmed an indexer that serves Onyx. Check this before building member stats.
If there is none, options are reading blocks over RPC from our own start point, or cutting stats.

## Layout
`realm/` contracts, `backend/`, `frontend/`, `docs/` project docs. `private/` is ignored by git.
