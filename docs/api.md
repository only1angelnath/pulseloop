# PulseLoop API (draft v1)

Status: **live on Onyx** at https://pulseloop.duckdns.org. Frontend and backend agree changes here first.

- Local base URL: `http://localhost:8000`. The production URL comes with deployment.
- All endpoints are read-only `GET`, no login, JSON unless noted, except `POST /v1/telegram/link` (section 5).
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
      "description": "A guestbook where visitors leave a line.",
      "activity": { "calls30d": 12, "callers30d": 4 },
      "pulse": { "vouches": 3, "alive": true },
      "level": { "name": "Pulse", "points": 4, "max": 9, "known": true }
    },
    {
      "path": "gno.land/r/g18utprklrkcj0ayw4f7jhnrpq6a5j5fncf9ld2t/pulseloop/demo/v1/beta",
      "title": "Beta",
      "url": "https://onyx.testnets.gno.land/r/g18utprklrkcj0ayw4f7jhnrpq6a5j5fncf9ld2t/pulseloop/demo/v1/beta",
      "kind": "listed",
      "description": null,
      "activity": null,
      "level": { "name": "Listed", "points": 0, "max": 9, "known": false }
    }
  ]
}
```

`kind` is `code` (the realm joined itself) or `listed` (its owner added it; it shows no neighbour links). Show listed members differently.

`description` is the first paragraph of the member's own page (up to 280 characters), read from the chain and kept for up to five minutes. It is `null` for listed members and when the page cannot be read. Show a neutral line then, never made-up text.

`activity` is `null` when stats are not available. The ring map must work without it.

`pulse` is the member's vouch count and whether it checked in during the last 30 days. It is `null` when the pulse realm is not set up or cannot be read right now. Show nothing, not zero, in that case.

`level` is the short form of the Pulse level (section 2 has the full one with the three axes). It is always present and is worked out the same way as on the member page, so the two always agree. `known` is `false` until the realm has been scanned and the pulse realm could not be read; the name is then `Listed`. A client that talks to an older backend may not get `level` at all and must cope with that.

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
  },
  "pulse": {
    "vouches": {
      "count": 3,
      "fromMembers": 1,
      "recent": [
        { "voter": "g1...", "note": "great demo", "at": "2026-12-02T21:36:00Z", "fromMember": true }
      ]
    },
    "checkIn": { "last": "2026-12-02T21:38:00Z", "count": 4, "alive": true }
  }
}
```

- `description`: first paragraph of the realm's page, or `null`.
- `activity` and `retention` are `null` until the first scan of that member finishes.
- `neighbours.previous` and `next`: `null` when there is only one member.
- `activity`: `null` when not available. `lastCallAt` is `null` if there were no calls.
- `daily`: one entry per day for the last 30 days, oldest first, zeros included (shortened above).
- `pulse` is `null` when the pulse realm is not set up or cannot be read. `checkIn` is `null` if the member never checked in.
- `pulse.vouches.recent`: the 10 newest, newest first. `note` is written by the voter: render it as plain text. `voter` is an address.
- `fromMembers`: vouches from addresses that own a ring member. Any wallet can vouch, so this is the stronger signal. Show both numbers.
- Vouches and check-ins are read from the pulse realm and refreshed in the background about every ten seconds, so a page does not wait for the chain.
- `level`: the Pulse level, a general score of 0 to 9 points from three axes of 0 to 3: `usage` (different wallets that called the realm in 30 days, deployer and team excluded: 1, 5, 20), `trust` (vouches: 1; 3 with 1 from a member; 10 with 3 from members) and `alive` (checked in within 30 days, then 7 and 30 check-ins). Names: Listed (0), Spark (1 to 2), Pulse (3 to 5), Beacon (6 to 7), Nova (8 to 9). `known` is false until the realm has been scanned and the pulse realm could not be read. Each axis has `level`, `max`, `value`, `unit` and `next` (what the next step needs, or `null` at the top). Vouches are a community signal, not proof.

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

Returns `image/svg+xml`: a plain image for a README or any web page, with the realm's Pulse level and points, or "member" when nothing can be read yet. `style=card` gives a larger card (240 by 84) with the three axes; any other value gives the small one-line badge. Cached for five minutes.

```html
<a href="https://pulseloop-lit.vercel.app/member?path=gno.land/r/YOUR_ADDRESS/myapp"><img src="https://pulseloop.duckdns.org/v1/badge.svg?path=gno.land/r/YOUR_ADDRESS/myapp" alt="PulseLoop level"></a>
```

## 5. Telegram reminders: `POST /v1/telegram/link`

Starts linking a Telegram chat to an address, so the owner of a realm gets a daily reminder to check in. It needs the bot token on the server; without it the endpoint answers 503.

Request, JSON: `{ "address": "g1..." }`

```json
{ "url": "https://t.me/pulseloop_tgbot?start=<one-time token>", "expiresInSeconds": 900 }
```

- The person opens `url` in Telegram and presses Start. The bot then links that chat to the address.
- A link works once and expires after 15 minutes. At most 3 links wait for one address and 500 in all; one client address can ask 10 times an hour.
- Anyone can ask for a link for any address, because nothing proves who they are. The reminder goes only to the chat that opened the link. Say this on the site.
- From about 08:00 UTC (09:00 in Lagos), once per UTC day, the bot looks at the ring realms under each linked address and sends one plain text message if any of them has not checked in that day. If a chat is linked after that hour and a realm is due, the message comes within a minute. `/stop` in the chat removes every link of that chat.

## 6. Guestbook: `GET /v1/guestbook`

The latest lines of the PulseLoop guestbook realm, newest first, for the guestbook's member page. The realm only exposes Count and Render, so the lines are read from its Render output; the escaping the realm adds to the text is undone. Cached for the same short time as the member pages. Show `text` as plain text, never as HTML or markdown.

```json
{ "path": "gno.land/r/.../pulseloop/guestbook/v1", "count": 12,
  "lines": [ { "by": "g18utpr...fncf9", "text": "hello from Lagos" } ] }
```

- `count` is how many lines are in the book. `lines` holds at most the latest 30.
- `by` is the signer's address in the short form the realm shows.

## Errors

```json
{ "error": { "code": "not_member", "message": "This realm has not joined the loop." } }
```

| HTTP | `code` | When |
|---|---|---|
| 400 | `invalid_path` | `path` is missing or not a realm path |
| 404 | `not_member` | `/v1/member` or the badge for a non-member |
| 502 | `chain_unavailable` | The chain cannot be reached and nothing is cached |
| 400 | `invalid_address` | `address` is missing or not a Gno address (`/v1/telegram/link`) |
| 429 | `rate_limited` | Too many link requests, or too many links waiting for this address |
| 503 | `telegram_unavailable` | Telegram reminders are not switched on on the server |
| 404 | `guestbook_unavailable` | No guestbook realm is set up on the server (`/v1/guestbook`) |

`/v1/status` never returns `not_member`.
