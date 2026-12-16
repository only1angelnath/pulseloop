# PulseLoop

<p align="center">
  <img src="docs/images/pulseloop-logo.png" alt="PulseLoop Logo" width="250" />
</p>

<p align="center">
  <strong>Join the loop. Share visitors. Show you're alive.</strong>
</p>

<p align="center">
  A community-powered webring built on Gno.land.
  <br />
  Connect realms, discover new projects, and build a network that stays active.
</p>

<p align="center">
  <a href="https://pulseloop-lit.vercel.app">Live App</a> ·
  <a href="https://pulseloop.duckdns.org/v1/members">API</a> ·
  <a href="docs/README.md">Documentation</a>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Mainnet-ring%20live%2C%20pulse%20in%20review-F59E0B" alt="Gno.land mainnet: ring live, pulse in review" />
  <img src="https://img.shields.io/badge/Network-Onyx%20Testnet-315BFF" alt="Onyx Testnet" />
  <img src="https://img.shields.io/badge/Frontend-React-61DAFB" alt="React" />
  <img src="https://img.shields.io/badge/Backend-FastAPI-009688" alt="FastAPI" />
  <img src="https://img.shields.io/badge/License-MIT-F0E3CE" alt="MIT License" />
</p>

---

<!-- HERO IMAGE: Add your main PulseLoop application screenshot here.
     Recommended: docs/images/pulseloop-hero.png
     Use a wide screenshot showing the actual application interface. -->

<p align="center">
  <img src="docs/images/pulseloop-hero.png" alt="PulseLoop application preview" width="100%" />
</p>

## What is PulseLoop?

PulseLoop is a decentralized webring for [Gno.land](https://gno.land) realms.

It gives independent projects a way to connect with one another through a shared network. When a realm joins PulseLoop, it becomes part of an ordered ring, linking it to the member before it and the member after it.

But PulseLoop goes beyond simple links.

Members can receive community vouches, check in to show that they are still active, and build a public reputation through real on-chain activity.

The network brings these signals together through a web application and public API, making it easier to discover projects, understand their activity, and see how the ecosystem is growing.

**The idea is simple: projects should not have to grow alone.**

## See it live

| Component                                                                                                    | Description                                                                                                                                                                                                                                                                                                                       |
| ------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [Web application](https://pulseloop-lit.vercel.app)                                                           | Explore the network and member pages                                                                                                                                                                                                                                                                                              |
| [Ring realm](https://onyx.testnets.gno.land/r/g18utprklrkcj0ayw4f7jhnrpq6a5j5fncf9ld2t/pulseloop/ring/v1)     | The ordered list of network members                                                                                                                                                                                                                                                                                               |
| [Pulse realm](https://onyx.testnets.gno.land/r/g18utprklrkcj0ayw4f7jhnrpq6a5j5fncf9ld2t/pulseloop/pulse/v2)   | Vouches and member check-ins                                                                                                                                                                                                                                                                                                      |
| [Guestbook](https://onyx.testnets.gno.land/r/g18utprklrkcj0ayw4f7jhnrpq6a5j5fncf9ld2t/pulseloop/guestbook/v1) | Public community messages                                                                                                                                                                                                                                                                                                         |
| Demo members                                                                                                 | [Alpha](https://onyx.testnets.gno.land/r/g18utprklrkcj0ayw4f7jhnrpq6a5j5fncf9ld2t/pulseloop/demo/v1/alpha) · [Beta](https://onyx.testnets.gno.land/r/g18utprklrkcj0ayw4f7jhnrpq6a5j5fncf9ld2t/pulseloop/demo/v1/beta) · [Gamma](https://onyx.testnets.gno.land/r/g18utprklrkcj0ayw4f7jhnrpq6a5j5fncf9ld2t/pulseloop/demo/v1/gamma) |
| [Public API](https://pulseloop.duckdns.org/v1/members)                                                        | Read network data programmatically                                                                                                                                                                                                                                                                                                |

The web app and API currently read the Onyx testnet, where everything above is live.

### Gno.land mainnet (gnoland-1)

The same realms are deployed on mainnet at the same paths, because the paths use the deployer's address. The ring and the two demo members are live. The pulse and guestbook realms are waiting for the organisers' package review (GPAS), and their pages open once they are approved.

| Package                                                                                        | Status                                                                                                                                                                                   |
| ---------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [Ring realm](https://gno.land/r/g18utprklrkcj0ayw4f7jhnrpq6a5j5fncf9ld2t/pulseloop/ring/v1)     | Live                                                                                                                                                                                     |
| [Pulse realm](https://gno.land/r/g18utprklrkcj0ayw4f7jhnrpq6a5j5fncf9ld2t/pulseloop/pulse/v2)   | Deployed, in review                                                                                                                                                                      |
| [Guestbook](https://gno.land/r/g18utprklrkcj0ayw4f7jhnrpq6a5j5fncf9ld2t/pulseloop/guestbook/v1) | Deployed, in review                                                                                                                                                                      |
| Demo members                                                                                   | [Alpha](https://gno.land/r/g18utprklrkcj0ayw4f7jhnrpq6a5j5fncf9ld2t/pulseloop/demo/v1/alpha) · [Beta](https://gno.land/r/g18utprklrkcj0ayw4f7jhnrpq6a5j5fncf9ld2t/pulseloop/demo/v1/beta) |

## The application

<!-- DASHBOARD IMAGE: Recommended: docs/images/pulseloop-dashboard.png
     Show the main application/dashboard with the network overview. -->

<p align="center">
  <img src="docs/images/pulseloop-dashboard.png" alt="PulseLoop dashboard" width="100%" />
</p>

PulseLoop brings network discovery and member activity into one place.

- **Discover members:** Explore projects connected to the network.
- **Explore member profiles:** View individual member information and activity.
- **Track community signals:** See vouches and check-in history.
- **Follow the network:** Navigate between connected members.
- **Join the loop:** Follow the steps to connect your own realm.

## How it works

PulseLoop is built around connected on-chain realms, a read-only backend, and a web application.

<!-- NETWORK DIAGRAM: Recommended: docs/images/pulseloop-network.png
     Create a clean diagram showing Member Realms -> Ring + Pulse -> Backend -> Web App/API. -->

<p align="center">
  <img src="docs/images/pulseloop-network.png" alt="PulseLoop network architecture overview" width="100%" />
</p>

### The core components

**1. Ring**

The ring is an ordered list of member realms. When a realm joins, it becomes part of the network and receives links to its two neighbours.

**2. Pulse**

The pulse realm tracks community activity through two main features:

- Vouches from other wallets.
- Daily check-ins from member owners.

**3. Guestbook**

A public message wall that is also a member of the ring. Anyone can leave a message.

**4. Backend**

The backend reads on-chain information and the Onyx indexer, processes network activity, and exposes a public API.

**5. Frontend**

The web application displays the network, member profiles, activity, and joining instructions.

The chain remains the source of truth. The backend only reads and caches on-chain data.

## Architecture

```text
                 MEMBER REALMS
                       |
                       v
                +-------------+
                |  RING REALM |
                +-------------+
                       |
                       v
                +-------------+
                | PULSE REALM |
                +-------------+
                       |
                       v
              +------------------+
              |     BACKEND      |
              |   FastAPI/API    |
              +------------------+
                       |
              +--------+--------+
              |                 |
              v                 v
        +-----------+     +-----------+
        |  WEB APP  |     | PUBLIC API|
        +-----------+     +-----------+
```

<!-- ARCHITECTURE IMAGE: Optional replacement for the text diagram above.
     Recommended: docs/images/pulseloop-architecture.png -->

### Technology

| Layer                 | Technology                                                                                  |
| --------------------- | ------------------------------------------------------------------------------------------- |
| On-chain logic        | Gno.land                                                                                    |
| Smart contract realms | Gno                                                                                         |
| Frontend              | React, Vite                                                                                 |
| Backend               | Python, FastAPI                                                                             |
| Database              | SQLite                                                                                      |
| Network               | Onyx testnet (web app and API); Gno.land mainnet (ring live, pulse and guestbook in review) |
| Wallet                | Adena                                                                                       |

## Add your realm

Any Gno.land realm can join PulseLoop by integrating the ring package.

Replace `YOUR_ADDRESS`, `myapp`, and `My App` with your own values. Titles are 1 to 40 bytes.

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

### Important notes

- Check the state of a realm using `https://pulseloop.duckdns.org/v1/status?path=gno.land/r/YOUR_ADDRESS/myapp`. It returns `absent`, `inert` (waiting for approval), or `live`, and whether the realm has joined.
- An already deployed realm cannot be changed, so to join, deploy a new version with this code.
- To rejoin after `LeaveLoop`, call `JoinLoop`.
- Already deployed and cannot change it? Call `Add` on the ring from your account to be listed (at most 3 realms per address). Listed realms appear in the ring and in their neighbours' links, but show no links of their own.
- If approval takes more than a few minutes, check that every import path exists on chain.

## Vouches and check-ins

PulseLoop uses community vouches and owner check-ins to give members visible activity signals.

### Vouching

Any wallet can vouch for a member and optionally leave a short note. Members cannot vouch for themselves.

### Check-ins

A member's owner can check in once per UTC day to confirm that the realm is still active.

A realm that checked in during the last 30 days is considered alive.

<!-- MEMBER PROFILE IMAGE: Recommended: docs/images/member-profile.png
     Show a member page with vouches, check-ins, and activity. -->

<p align="center">
  <img src="docs/images/member-profile.png" alt="PulseLoop member profile" width="100%" />
</p>

On the web app, connect the Adena wallet (desktop browser) on any member page, then vouch, check in, or sign the guestbook there. Adena is not on mobile yet.

The command line below does the same thing.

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

On Onyx, a first vouch cost about 0.147 GNOT in total (most of it a refundable storage deposit) and a check-in about 0.072 GNOT.

### On mainnet

Use `-chainid gnoland-1` and `REMOTE=https://rpc.gno.land:443` in the commands above. Mainnet has no faucet, so every action spends real GNOT: the gas fee plus a storage deposit. Mainnet and testnet activity are counted separately.

## Read PulseLoop from your realm

Another realm can import the pulse realm and read it. In `gno.land/r/g18utprklrkcj0ayw4f7jhnrpq6a5j5fncf9ld2t/pulseloop/pulse/v2`, `path` is the full realm path of a ring member.

| Function                                             | Returns                                                                              |
| ---------------------------------------------------- | ------------------------------------------------------------------------------------ |
| `VouchCount(path string) int`                      | Vouches the member has received                                                      |
| `VouchList(path string, offset, limit int) string` | One line per vouch, tab separated: voter address, note, unix time. Up to 50 per page |
| `Alive(path string) bool`                          | Checked in during the last 30 days                                                   |
| `LastCheckIn(path string) string`                  | `unixtime<TAB>count`, or empty if it never checked in                              |

Vouches are stored per member realm path. There is no call for "did this address vouch" and none for the vouches an address has given, so page `VouchList` for the realm, and list the member paths with `ring.List(offset, limit)` in the ring package.

A realm holds at most 300 vouches and any wallet can vouch (25 per address), so treat vouches as a community signal, not proof.

A working example that imports `pulse/v2` and parses these reads is in `realm/example/v1/trustreader` (tested with `gno test`, not deployed).

## Public API

PulseLoop exposes a read-only JSON API. No login is required.

Base URL:

```text
https://pulseloop.duckdns.org
```

| Endpoint                    | Returns                                                                           |
| --------------------------- | --------------------------------------------------------------------------------- |
| `GET /v1/members`         | The ring in order, with 30-day activity and the vouch count of each member        |
| `GET /v1/member?path=`    | One member: neighbours, daily activity, retention progress, vouches, check-ins    |
| `GET /v1/status?path=`    | Whether a realm path is deployed, waiting for approval, and joined                |
| `GET /v1/network`         | PulseLoop's own progress towards the retention targets                            |
| `GET /v1/badge.svg?path=` | A level badge for your own website or README (`&style=card` for the larger one) |
| `GET /v1/guestbook`       | The latest lines in the PulseLoop guestbook                                       |

Full endpoint documentation and examples: [`docs/api.md`](docs/api.md).

### Example: Read the members

```bash
curl -s https://pulseloop.duckdns.org/v1/members
```

### Add a PulseLoop badge to your README

```markdown
![PulseLoop](https://pulseloop.duckdns.org/v1/badge.svg?path=gno.land/r/YOUR_ADDRESS/myapp)
```

On a website, use an image:

```html
<a href="https://pulseloop-lit.vercel.app/member?path=gno.land/r/YOUR_ADDRESS/myapp">
  <img
    src="https://pulseloop.duckdns.org/v1/badge.svg?path=gno.land/r/YOUR_ADDRESS/myapp&style=card"
    alt="PulseLoop level"
  >
</a>
```

The badge shows the realm's Pulse level: Listed, Spark, Pulse, Beacon, or Nova. Levels are earned from real use, vouches, and check-ins.

<!-- GUESTBOOK IMAGE: Optional. Recommended: docs/images/pulseloop-guestbook.png -->

<p align="center">
  <img src="docs/images/pulseloop-guestbook.png" alt="PulseLoop guestbook" width="100%" />
</p>

## What the numbers mean

- **Activity** counts transactions that call a member realm directly, and the distinct addresses that made them. It never counts page visits, because a visit is not a transaction. We call these calls and callers, not visitors.
- **Retention progress** compares those calls with the Builder Retention targets: unique addresses, transactions that call the realm, and monthly active addresses. The realm's deployer and our own team wallets are never counted. We cannot see whether another wallet was funded by a team, so the numbers are estimates, and on a testnet they are a preview.
- Only direct calls count, as confirmed by the organisers. A call made through another realm does not.
- Vouches from any wallet count as a community signal, not as proof of trust. Anyone can create wallets, so the member page also shows how many vouches come from owners of other members.

## Development

### Requirements

- Gno v1.8.0
- Python 3.12
- Node 22

### Clone the repository

```bash
git clone https://github.com/only1angelnath/pulseloop.git
cd pulseloop
```

### Test the realms

```bash
cd realm

(cd ring && gno test .)
(cd pulse && gno test .)
(cd pulse_v2 && gno test .)
(cd guestbook && gno test .)
(cd demo/v1/gamma && gno test .)
(cd example/v1/trustreader && gno test .)
```

### Run the backend

```bash
cd ../backend

python3 -m venv .venv
source .venv/bin/activate

pip install -r requirements.txt
python3 -m pytest -q

cp .env.example .env
uvicorn app.main:app --port 8000
```

### Run the frontend

```bash
cd ../frontend

npm ci
npm run dev
```

Set `VITE_API_BASE_URL` to use the live API.

## Project structure

```text
pulseloop/
├── backend/       # FastAPI backend and SQLite
├── docs/          # Project documentation
├── frontend/      # React and Vite web application
├── realm/         # Gno realms and demo members
└── scripts/       # Project scripts
```

| Folder        | Contents                                                                                           |
| ------------- | -------------------------------------------------------------------------------------------------- |
| `realm/`    | Ring realm, pulse realm and demo members                                                           |
| `backend/`  | API (FastAPI and SQLite)                                                                           |
| `frontend/` | Web app (React and Vite)                                                                           |
| `docs/`     | [Project docs](docs/README.md), including [deployment](docs/DEPLOYMENT.md) and the [API](docs/api.md) |

## Known limitations

- The ring holds at most 200 members.
- One admin (the PulseLoop deployer) can remove a member and block its path. This is a trust assumption, and the admin cannot be changed.
- Deployed code cannot be changed, so a new version of the ring or the pulse realm is a new path.
- The ring does not check that a listed realm exists.
- Each address can give at most 25 vouches, and each member can hold at most 300.
- The backend uses the Onyx indexer, which the organisers confirmed as the supported endpoint. It follows one chain at a time.
- A separate backend is needed for mainnet and is not running yet. Until the mainnet packages are approved, the app reads the Onyx testnet.

## Not built yet

Known gaps in this version:

- Rotating neighbours. A member's previous and next are fixed by its place in the ring order.
- A way to change or share the admin role. It is fixed to one address.
- Moderation beyond admin removal. The admin can remove and restore members, and that is all.
- Rejoining a realm that joined with its own code from the web app. Call `Join` from its code again. Listed realms can be listed again on the Join page.
- Unlinking Telegram from the web app. Send `/stop` to the bot instead.
- On-chain snapshots of metrics.
- A mobile wallet. Adena is desktop only.
- Full mainnet go-live. The ring and two demo members are live on mainnet; the pulse and guestbook realms are waiting for package approval. The web app and API still read the Onyx testnet.

## Licence

[MIT](LICENSE). Copyright (c) 2026 PulseLoop.
