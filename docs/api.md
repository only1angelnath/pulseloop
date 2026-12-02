# PulseLoop API (draft v1)

Status: **draft, not built yet.** Frontend and backend agree changes here first.

- Local base URL: `http://localhost:8000`. The production URL comes with deployment.
- All endpoints are read-only `GET`, no login, JSON unless noted.
- Times are UTC, ISO 8601.
- A member is identified by its realm path, URL-encoded in `?path=`.
- `title` and `description` are written by members. Render them as plain text, never as HTML.

The numbers in these examples are **made up** for building the UI. Never show them as real.

## 1. Ring: `GET /v1/members`

Members are listed in ring order. Each links to the one before and after it, and the last wraps to the first. This powers the ring map.

```json
{
  "count": 2,
  "updatedAt": "2026-12-01T10:30:00Z",
  "members": [
    {
      "path": "gno.land/r/g18utprklrkcj0ayw4f7jhnrpq6a5j5fncf9ld2t/pulseloop/demo/v1/alpha",
      "title": "Alpha",
      "url": "https://onyx.testnets.gno.land/r/g18utprklrkcj0ayw4f7jhnrpq6a5j5fncf9ld2t/pulseloop/demo/v1/alpha",
      "kind": "code",
      "activity": { "calls30d": 12, "callers30d": 4 }
    },
    {
      "path": "gno.land/r/g18utprklrkcj0ayw4f7jhnrpq6a5j5fncf9ld2t/pulseloop/demo/v1/beta",
      "title": "Beta",
      "url": "https://onyx.testnets.gno.land/r/g18utprklrkcj0ayw4f7jhnrpq6a5j5fncf9ld2t/pulseloop/demo/v1/beta",
      "kind": "listed",
      "activity": null
    }
  ]
}
```

`kind` is `code` (the realm joined itself) or `listed` (its owner added it; it shows no neighbour links). Show listed members differently.

`activity` is `null` when stats are not available. The ring map must work without it.

## 2. Member page: `GET /v1/member?path=...`

```json
{
  "path": "gno.land/r/g18utprklrkcj0ayw4f7jhnrpq6a5j5fncf9ld2t/pulseloop/demo/v1/alpha",
  "title": "Alpha",
  "kind": "code",
  "description": "A demo realm.",
  "url": "https://onyx.testnets.gno.land/r/g18utprklrkcj0ayw4f7jhnrpq6a5j5fncf9ld2t/pulseloop/demo/v1/alpha",
  "neighbours": {
    "previous": { "path": "gno.land/r/g18utprklrkcj0ayw4f7jhnrpq6a5j5fncf9ld2t/pulseloop/demo/v1/beta", "title": "Beta" },
    "next": { "path": "gno.land/r/g18utprklrkcj0ayw4f7jhnrpq6a5j5fncf9ld2t/pulseloop/demo/v1/beta", "title": "Beta" }
  },
  "activity": {
    "calls30d": 12,
    "callers30d": 4,
    "lastCallAt": "2026-11-30T18:04:00Z",
    "daily": [
      { "date": "2026-11-29", "calls": 3, "callers": 2 },
      { "date": "2026-11-30", "calls": 9, "callers": 3 }
    ]
  },
  "retention": {
    "network": "onyx-1",
    "countedSince": "2026-12-01T00:00:00Z",
    "users": { "count": 6, "month3": 50, "month6": 100 },
    "transactions": { "count": 31, "month3": 500, "month6": 1500 },
    "monthlyActive": { "count": 3, "month3": 20, "month6": 50 }
  }
}
```

- `description`: first paragraph of the realm's page, or `null`.
- `activity` and `retention` are `null` until the first scan of that member finishes.
- `neighbours.previous` and `next`: `null` when there is only one member.
- `activity`: `null` when not available. `lastCallAt` is `null` if there were no calls.
- `daily`: one entry per day for the last 30 days, oldest first, zeros included (shortened above).

**What activity means:** transactions that call the realm directly. It does not include page views or link clicks, which are not recorded on chain. Label it "calls" and "callers", not "visitors".

### Retention tracker

Progress towards the Gnome Tavern Builder Retention targets. `retention` is `null` when not available.

| Field | Counts |
|---|---|
| `users` | Unique addresses that called the realm since `countedSince` |
| `transactions` | Successful direct calls since `countedSince` |
| `monthlyActive` | Unique addresses in the last 30 days |

- All three exclude the realm's deployer and our team's wallets (`TEAM_ADDRESSES`), so they can differ from `activity`.
- Only direct calls count. The organisers confirmed (Dec 2) that calls made through another realm do not. The "newly created wallets" rule was removed; only team-funded wallets are excluded.
- We cannot tell whether other wallets were funded by their team. Label this **an estimate**.
- The prize counts mainnet. While `network` is a testnet, label it **preview**.
- Releases, adoption by other projects and community targets are not tracked. Show them as such, never as zero.

### Our own numbers: `GET /v1/network`

PulseLoop's own progress towards the same targets: direct calls to the ring and our other realms (`PROJECT_REALMS`), with the deployer and team wallets excluded.

```json
{
  "network": "onyx-1",
  "realms": ["gno.land/r/<address>/pulseloop/ring/v1"],
  "retention": {
    "network": "onyx-1",
    "countedSince": "2026-12-01T00:00:00Z",
    "users": { "count": 0, "month3": 50, "month6": 100 },
    "transactions": { "count": 0, "month3": 500, "month6": 1500 },
    "monthlyActive": { "count": 0, "month3": 20, "month6": 50 }
  }
}
```

`retention` is `null` until every listed realm has been scanned once. Same labelling rules as above: an estimate, and a preview while `network` is a testnet.

## 3. Join progress: `GET /v1/status?path=...`

For the join screen, since approval on Onyx can take a while.

```json
{ "path": "gno.land/r/example/app", "deploy": "inert", "joined": false }
```

| `deploy` | Meaning | What to show |
|---|---|---|
| `absent` | Nothing deployed at this path | Deploy your realm |
| `inert` | Deployed, waiting for approval | Waiting. If it is slow, check your import paths |
| `live`, `joined: true` | Approved and in the loop | Done: open the member page |
| `live`, `joined: false` | Approved but not in the loop | It left or was removed, or has no join code. Try `JoinLoop`, or `Add` from your account |

## 4. Badge: `GET /v1/badge.svg?path=...`

Returns `image/svg+xml`. Shows "PulseLoop" and the 30-day caller count, or "member" when stats are not available.

## Errors

```json
{ "error": { "code": "not_member", "message": "This realm has not joined the loop." } }
```

| HTTP | `code` | When |
|---|---|---|
| 400 | `invalid_path` | `path` is missing or not a realm path |
| 404 | `not_member` | `/v1/member` or the badge for a non-member |
| 502 | `chain_unavailable` | The chain cannot be reached and nothing is cached |

`/v1/status` never returns `not_member`.
