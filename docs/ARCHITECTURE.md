# Architecture

```
Member realms --Join--> Ring realm (Onyx)
      ^                      |
      +---- Footer() --------+
                             |
   Indexer / RPC ------> Backend (FastAPI + SQLite) ------> Frontend (React + Vite)
                             |
                             +--> badge.svg
```

## On chain (built)
- `realm/ring` (v1): ordered list of members `{path, title, listed}` kept in the realm's state.
  - `Join(title)`: adds the calling realm, or updates its title. `Leave()`: removes it.
  - `Add(path, title)` and `Drop(path)`: an account lists or unlists a realm under its own address, without code in that realm. At most 3 per address.
  - `Remove(path)` and `Restore(path)`: admin only. A removed path cannot join until restored.
  - `Footer(path)`: markdown with the two neighbours.
  - `List(offset, limit)`: machine-readable lines `path<TAB>title<TAB>code|listed`, 50 at most. `Size()`, `Has(path)`.
  - `Render(page)`: members 50 per page.
  - Cap: 200 members. Locally, with 200 members a join used about 18M gas and a leave 23M.
- `realm/demo/v1/{alpha,beta,gamma}`: example members, all joining in `init`.
- `realm/guestbook` (v1): the first real member. It joins in `init`. `Sign(message)` is open to any user account, keeps the
  latest 5 lines per address and the latest 100 overall; `Delete(id)`, `JoinLoop` and `LeaveLoop` are owner only.
- `realm/pulse_v2` (v2, live; `realm/pulse` is v1, still deployed): a separate realm that imports the ring. Only direct calls from user accounts count towards our retention, so this is where people act.
  - `Vouch(path, note)`: any wallet, for a ring member that is not their own. Vouching again replaces the note. `Unvouch(path)` takes it back. Limits: 25 vouches per address, 300 per member, notes up to 80 bytes.
  - `CheckIn(path)`: the owner of a member realm, once per UTC calendar day (v1: once every 20 hours). A member that checked in during the last 30 days is "alive".
  - Reading: `VouchCount`, `VouchList(path, offset, limit)`, `LastCheckIn(path)`, `Alive(path)`, `Render`. Vouches are stored per member realm path; there are no reads keyed by address.
  - Open vouching can be farmed with many wallets, so it is a community signal. The backend also reports how many vouches come from owners of ring members.
- The first ring, `ring/v0`, and its demos are still deployed but unused.

The chain is the source of truth for membership. The backend only caches it.

**gnoweb cannot read our backend.** Anything shown inside a realm page must come from chain state.

**Deployed code cannot be changed.** Members import `ring/v1` by path. A new ring is a new path, and
every member would have to redeploy to move to it. The ring is frozen for recruiting.

## Off chain (to build)
- **Backend:** reads the member list, collects call data for members only, serves `api.md`.
  - The member list comes from `ring.List`, read through the chain's query interface.
  - Descriptions come from the first paragraph of each member's page.
- **Retention tracker:** computed from the same call data. It needs full history from
  `countedSince`, not only the last 30 days, and excludes the realm's deployer and our team's wallets.
- **Pulse reader:** reads vouches and check-ins from the pulse realm with the same query calls, kept fresh by a background refresh (about every ten seconds), so a page does not wait for the chain. If it fails, `pulse` is `null` and the rest still works.
- **Store:** SQLite.
- **Frontend:** React and Vite. Reads the API. People act on chain from the site through the Adena wallet (`services/wallet.ts`, `ActionPanel`): vouch, unvouch, check in, sign the guestbook, and `ring.Add` for an already deployed realm. Adena is desktop only for now.
- **Planned:** a Telegram reminder bot in the backend (see DECISIONS.md, Dec 7). The backend is read only today; the bot adds one small table and one POST endpoint. `pulse/v2` (check in once per UTC day) is built and live.

## Hosting (free tiers, live)
| Part | Where | Watch out for |
|---|---|---|
| Frontend | Vercel Hobby | Non-commercial use only |
| Backend + DB | Oracle VPS (Arm) | Idle instances can be reclaimed |
| Backups (later) | Cloudflare R2 | May require a payment method |

The backend needs HTTPS, so a domain is decided when it is deployed.

## Biggest unknown
Onyx's RPC cannot search transactions (`tx_search` returns 404). A public indexer does serve Onyx:
`https://indexer.onyx.testnets.gno.land/graphql/query`. It is not an official, documented service, so
it may change or go away. The backend keeps every call it has collected in SQLite, so history survives.
If the indexer disappears, we would have to run our own indexer against the RPC.

The indexer's filter is loose (it returns message types it cannot read), so the backend re-checks
every message. Calls made through another realm are not counted, only direct calls to a member.

## Layout
`realm/` contracts, `backend/`, `frontend/`, `docs/` project docs. `private/` is ignored by git.
