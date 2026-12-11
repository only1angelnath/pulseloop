# PulseLoop

Join the loop, share visitors, show you're alive.

PulseLoop is a webring for [Gno.land](https://gno.land) realms. A realm joins the loop and its page
links to the member before it and the member after it. Anyone can vouch for a member, and a member's
owner can check in to show it is still alive. A web app and a public API show the state of every
member and its progress towards the Gnome Tavern Builder Retention targets.

Built for the Gnome Tavern hackathon. Everything below is live on the Onyx testnet.

## See it live

| What | Where |
|---|---|
| Ring realm | [`ring/v1`](https://onyx.testnets.gno.land/r/g18utprklrkcj0ayw4f7jhnrpq6a5j5fncf9ld2t/pulseloop/ring/v1) |
| Pulse realm (vouches, check-ins) | [`pulse/v2`](https://onyx.testnets.gno.land/r/g18utprklrkcj0ayw4f7jhnrpq6a5j5fncf9ld2t/pulseloop/pulse/v2) |
| Guestbook (a real member anyone can sign) | [`guestbook/v1`](https://onyx.testnets.gno.land/r/g18utprklrkcj0ayw4f7jhnrpq6a5j5fncf9ld2t/pulseloop/guestbook/v1) |
| Demo members | [Alpha](https://onyx.testnets.gno.land/r/g18utprklrkcj0ayw4f7jhnrpq6a5j5fncf9ld2t/pulseloop/demo/v1/alpha), [Beta](https://onyx.testnets.gno.land/r/g18utprklrkcj0ayw4f7jhnrpq6a5j5fncf9ld2t/pulseloop/demo/v1/beta), [Gamma](https://onyx.testnets.gno.land/r/g18utprklrkcj0ayw4f7jhnrpq6a5j5fncf9ld2t/pulseloop/demo/v1/gamma) |
| Web app | https://pulseloop-lit.vercel.app |
| API | https://pulseloop.duckdns.org/v1/members |

```bash
curl -s https://pulseloop.duckdns.org/v1/members
```

## How it works

```
Member realms --Join--> Ring realm (chain)  <--reads-- Pulse realm (chain)
                              |                              |
                              +---- Backend (reads chain and indexer) ----> Web app
                                          |
                                          +--> badge.svg and the public API
```

- **Ring** (`realm/ring`): an ordered list of realms. A realm joins in its own `init`, and its page
  shows links to its two neighbours.
- **Pulse** (`realm/pulse_v2`, live; `realm/pulse` is the earlier v1): a second realm that reads the ring.
  - `Vouch(path, note)`: any wallet can vouch for a member, with an optional note of up to 80 bytes.
    You cannot vouch for your own realm. Vouching again replaces your note. `Unvouch(path)` takes it back.
  - `CheckIn(path)`: the owner of a member realm says it is alive. Once per UTC day. A realm that
    checked in during the last 30 days is "alive".
- **Guestbook** (`realm/guestbook`): a public wall and a member of the ring. `Sign(message)` leaves a
  line of up to 120 bytes from any account. Each address keeps its latest 5 lines and the book keeps the
  latest 100. Only the owner can delete a line, to deal with spam. A signature costs about 0.105 GNOT on
  Onyx, most of it a refundable storage deposit.
- **Backend** (`backend/`): reads the chain and the Onyx indexer, counts calls to each realm, and
  serves the API.
- **Web app** (`frontend/`): the ring map, a page per member, and the join steps.

The chain is the source of truth. The backend only reads and caches it.

## Add your realm

Replace `YOUR_ADDRESS`, `myapp` and `My App`. Titles are 1 to 40 bytes.

```go
package myapp

import "gno.land/r/g18utprklrkcj0ayw4f7jhnrpq6a5j5fncf9ld2t/pulseloop/ring/v1"

const (
	selfPath = "gno.land/r/YOUR_ADDRESS/myapp"
	owner    = address("YOUR_ADDRESS")
)

// init runs once, when the realm is approved: it adds the realm to PulseLoop.
func init(cur realm) {
	ring.Join(cross(cur), "My App")
}

// JoinLoop joins again after LeaveLoop. Only the owner can call it.
func JoinLoop(cur realm) {
	assertOwner(cur)
	ring.Join(cross(cur), "My App")
}

// LeaveLoop removes this realm from PulseLoop. Only the owner can call it.
func LeaveLoop(cur realm) {
	assertOwner(cur)
	ring.Leave(cross(cur))
}

func assertOwner(cur realm) {
	if cur.Previous().Address() != owner {
		panic("only the owner can do this")
	}
}

func Render(_ string) string {
	return "# My App\n\nWhat my app does." + ring.Footer(selfPath)
}
```

Deploy your realm and wait until it is approved. It joins by itself; there is nothing to call.

- Check the state of a realm: `https://pulseloop.duckdns.org/v1/status?path=gno.land/r/YOUR_ADDRESS/myapp` returns `absent`, `inert` (waiting for approval) or `live`, and whether it has joined.
- An already deployed realm cannot be changed, so to join, deploy a new version with this code.
- To rejoin after `LeaveLoop`, call `JoinLoop`.
- Already deployed and cannot change it? Call `Add` on the ring from your account to be listed (at most 3 realms per address). Listed realms appear in the ring and in their neighbours' links, but show no links of their own.
- If approval takes more than a few minutes, check that every import path exists on chain.

## Vouch and check in

On the web app, connect the Adena wallet (desktop browser) on any member page, then vouch, check in or sign the guestbook there. Adena is not on mobile yet. The command line below does the same thing.

```bash
export NS=gno.land/r/g18utprklrkcj0ayw4f7jhnrpq6a5j5fncf9ld2t/pulseloop
export REMOTE=https://rpc.onyx.testnets.gno.land:443

# vouch for a member (any account)
gnokey maketx call -pkgpath "$NS/pulse/v2" -func Vouch -args "$NS/demo/v1/alpha" -args "a short note" \
  -gas-fee 10000ugnot -gas-wanted 10000000 -max-deposit 1000000ugnot -broadcast -chainid onyx-1 -remote $REMOTE YOUR_KEY

# check in a realm you own
gnokey maketx call -pkgpath "$NS/pulse/v2" -func CheckIn -args "gno.land/r/YOUR_ADDRESS/myapp" \
  -gas-fee 10000ugnot -gas-wanted 10000000 -max-deposit 1000000ugnot -broadcast -chainid onyx-1 -remote $REMOTE YOUR_KEY

# read a member's vouch count
gnokey query vm/qeval -data "$NS/pulse/v2.VouchCount(\"$NS/demo/v1/alpha\")" -remote $REMOTE
```

On Onyx, a first vouch cost about 0.147 GNOT in total (most of it a refundable storage deposit) and a
check-in about 0.072 GNOT.

## Read PulseLoop from your realm

Another realm can import the pulse realm and read it. In
`gno.land/r/g18utprklrkcj0ayw4f7jhnrpq6a5j5fncf9ld2t/pulseloop/pulse/v2`, `path` is the full realm path of a ring member:

| Function | Returns |
|---|---|
| `VouchCount(path string) int` | Vouches the member has received |
| `VouchList(path string, offset, limit int) string` | One line per vouch, tab separated: voter address, note, unix time. Up to 50 per page |
| `Alive(path string) bool` | Checked in during the last 30 days |
| `LastCheckIn(path string) string` | `unixtime<TAB>count`, or empty if it never checked in |

Vouches are stored per member realm path. There is no call for "did this address vouch" and none for the vouches an address has given, so page `VouchList` for the realm, and list the member paths with `ring.List(offset, limit)` in the ring package. A realm holds at most 300 vouches and any wallet can vouch (25 per address), so treat vouches as a community signal, not proof. A working example that imports `pulse/v2` and parses these reads is in `realm/example/v1/trustreader` (tested with `gno test`, not deployed).

## API

Read-only, JSON, no login. Details and examples: [`docs/api.md`](docs/api.md).

| Endpoint | Returns |
|---|---|
| `GET /v1/members` | The ring in order, with 30-day activity and the vouch count of each member |
| `GET /v1/member?path=` | One member: neighbours, daily activity, retention progress, vouches, check-ins |
| `GET /v1/status?path=` | Whether a realm path is deployed, waiting for approval, and joined |
| `GET /v1/network` | PulseLoop's own progress towards the retention targets |
| `GET /v1/badge.svg?path=` | A level badge for your own website or README (`&style=card` for the larger one) |
| `GET /v1/guestbook` | The latest lines in the PulseLoop guestbook |

```markdown
![PulseLoop](https://pulseloop.duckdns.org/v1/badge.svg?path=gno.land/r/YOUR_ADDRESS/myapp)
```

On a website, use an image:

```html
<a href="https://pulseloop-lit.vercel.app/member?path=gno.land/r/YOUR_ADDRESS/myapp"><img src="https://pulseloop.duckdns.org/v1/badge.svg?path=gno.land/r/YOUR_ADDRESS/myapp&amp;style=card" alt="PulseLoop level"></a>
```

The badge shows the realm's Pulse level (Listed, Spark, Pulse, Beacon or Nova), earned from real use, vouches and check-ins. The member page on the site shows how to reach the next level.

## What the numbers mean

- **Activity** counts transactions that call a member realm directly, and the distinct addresses that
  made them. It never counts page visits, because a visit is not a transaction. We call these
  calls and callers, not visitors.
- **Retention progress** compares those calls with the Builder Retention targets: unique addresses,
  transactions that call the realm, and monthly active addresses. The realm's deployer and our own team
  wallets are never counted. We cannot see whether another wallet was funded by a team, so the
  numbers are estimates, and on a testnet they are a preview.
- Only direct calls count, as confirmed by the organisers. A call made through another realm does not.
- Vouches from any wallet count as a community signal, not as proof of trust. Anyone can create
  wallets, so the member page also shows how many vouches come from owners of other members.

## Develop

Requires Gno v1.8.0, Python 3.12 and Node 22.

```bash
git clone https://github.com/only1angelnath/pulseloop.git
cd pulseloop/realm
(cd ring && gno test .)
(cd pulse && gno test .)
(cd pulse_v2 && gno test .)
(cd guestbook && gno test .)
(cd demo/v1/gamma && gno test .)
(cd example/v1/trustreader && gno test .)

cd ../backend
python3 -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
python3 -m pytest -q
cp .env.example .env      # then uvicorn app.main:app --port 8000

cd ../frontend
npm ci && npm run dev     # set VITE_API_BASE_URL to use the live API
```

## Layout

| Folder | Contents |
|---|---|
| `realm/` | Ring realm, pulse realm and demo members |
| `backend/` | API (FastAPI and SQLite) |
| `frontend/` | Web app (React and Vite) |
| `docs/` | [Project docs](docs/README.md), including [deployment](docs/DEPLOYMENT.md) and the [API](docs/api.md) |

## Known limits

- The ring holds at most 200 members.
- One admin (the PulseLoop deployer) can remove a member and block its path. This is a trust assumption, and the admin cannot be changed.
- Deployed code cannot be changed, so a new version of the ring or the pulse realm is a new path.
- The ring does not check that a listed realm exists.
- Each address can give at most 25 vouches, and each member can hold at most 300.
- The backend uses the Onyx indexer, which the organisers confirmed as the supported endpoint. It follows one chain at a time.

## Not built

Known gaps in this version:

- Rotating neighbours. A member's previous and next are fixed by its place in the ring order.
- A way to change or share the admin role. It is fixed to one address.
- Moderation beyond admin removal. The admin can remove and restore members, and that is all.
- Rejoining a realm that joined with its own code from the web app. Call `Join` from its code again. Listed realms can be listed again on the Join page.
- Unlinking Telegram from the web app. Send `/stop` to the bot instead.
- On-chain snapshots of metrics.
- A mobile wallet. Adena is desktop only.
- Mainnet. Everything runs on the Onyx testnet.

## Licence

[MIT](LICENSE). Copyright (c) 2026 PulseLoop.
