# PulseLoop

Join the loop, share visitors, show you're alive.

PulseLoop is a webring for Gno realms. A realm joins the loop, and its page links to the member
before it and the member after it.

In development: a page for each member with its activity and its progress towards the Gnome Tavern
Builder Retention targets.

## Status

Early work, built for the Gnome Tavern hackathon.

| Part | State |
|---|---|
| Ring realm | Live on the Onyx testnet |
| Demo members | Live on the Onyx testnet |
| Web app, member activity and retention tracker | In development |

## See it live

- [Ring](https://onyx.testnets.gno.land/r/g18utprklrkcj0ayw4f7jhnrpq6a5j5fncf9ld2t/pulseloop/ring/v0)
- [Alpha](https://onyx.testnets.gno.land/r/g18utprklrkcj0ayw4f7jhnrpq6a5j5fncf9ld2t/pulseloop/demo/alpha)
- [Beta](https://onyx.testnets.gno.land/r/g18utprklrkcj0ayw4f7jhnrpq6a5j5fncf9ld2t/pulseloop/demo/beta)
- [Gamma](https://onyx.testnets.gno.land/r/g18utprklrkcj0ayw4f7jhnrpq6a5j5fncf9ld2t/pulseloop/demo/gamma)

## Add your realm

Replace `YOUR_ADDRESS`, `myapp` and `My App`. Titles are 1 to 40 bytes.

```go
package myapp

import "gno.land/r/g18utprklrkcj0ayw4f7jhnrpq6a5j5fncf9ld2t/pulseloop/ring/v0"

const (
	selfPath = "gno.land/r/YOUR_ADDRESS/myapp"
	owner    = address("YOUR_ADDRESS")
)

// init runs once, when the realm is approved: it adds the realm to PulseLoop.
func init(cur realm) {
	ring.Join(cross(cur), "My App")
}

// LeaveLoop removes this realm from PulseLoop. Only the owner can call it.
func LeaveLoop(cur realm) {
	if cur.Previous().Address() != owner {
		panic("only the owner can leave")
	}
	ring.Leave(cross(cur))
}

func Render(_ string) string {
	return "# My App\n\nWhat my app does." + ring.Footer(selfPath)
}
```

Deploy your realm and wait until it is approved. It joins by itself; there is nothing to call.

- An already deployed realm cannot be changed, so to join, deploy a new version with this code.
- After `LeaveLoop`, this deployment cannot rejoin.
- If approval takes more than a few minutes, check that every import path exists on chain.

## Develop

Requires Gno v1.8.0.

```bash
git clone https://github.com/only1angelnath/pulseloop.git
cd pulseloop/realm
(cd ring && gno test .)
(cd demo/alpha && gno test .)
```

## Layout

| Folder | Contents |
|---|---|
| `realm/` | Ring realm and demo members |
| `backend/` | API (in development) |
| `frontend/` | Web app (in development) |
| `docs/` | [Project docs](docs/README.md) and [API draft](docs/api.md) |

## Known limits

- Any realm can join; there is no moderation yet.
- Deployed code cannot be changed, so a new ring version would be a new path.
