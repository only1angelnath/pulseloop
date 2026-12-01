# Deployment

## Network
- Chain id `onyx-1`
- RPC `https://rpc.onyx.testnets.gno.land:443`
- Web https://onyx.testnets.gno.land
- Faucet https://faucet.gno.land
- Gno v1.8.0

## Live
| Package | Path |
|---|---|
| Ring | `gno.land/r/g18utprklrkcj0ayw4f7jhnrpq6a5j5fncf9ld2t/pulseloop/ring/v1` |
| Alpha | `gno.land/r/g18utprklrkcj0ayw4f7jhnrpq6a5j5fncf9ld2t/pulseloop/demo/v1/alpha` |
| Beta | `gno.land/r/g18utprklrkcj0ayw4f7jhnrpq6a5j5fncf9ld2t/pulseloop/demo/v1/beta` |
| Gamma | `gno.land/r/g18utprklrkcj0ayw4f7jhnrpq6a5j5fncf9ld2t/pulseloop/demo/v1/gamma` |

## Pre-deploy check
```bash
cd ~/pulseloop/realm
grep -rn "gno.land/r/pulseloop/" . || echo "no old paths"
grep -rn "^module" --include=gnomod.toml .
```
Every module path and every import must be the real on-chain path.

## Deploy a package
```bash
export NS=gno.land/r/g18utprklrkcj0ayw4f7jhnrpq6a5j5fncf9ld2t/pulseloop
gnokey maketx addpkg -pkgpath $NS/PKG -pkgdir ./PKG -gas-fee 20000ugnot -gas-wanted 20000000 -max-deposit 5000000ugnot -chainid onyx-1 -remote https://rpc.onyx.testnets.gno.land:443 pulseloop
```

## Check approval
```bash
gnokey query vm/qpkgmeta_json -data "$NS/PKG" -remote https://rpc.onyx.testnets.gno.land:443
```
- `live`: usable.
- `inert`: waiting for the approver. Usually minutes.
- `absent`: the deploy did not land.

## Call a function (example: admin removes a member)
```bash
gnokey maketx call -pkgpath $NS/ring/v1 -func Remove -args THE_REALM_PATH -gas-fee 20000ugnot -gas-wanted 20000000 -max-deposit 5000000ugnot -chainid onyx-1 -remote https://rpc.onyx.testnets.gno.land:443 pulseloop
```

## Stuck on `inert`
1. Run the pre-deploy check. A refused package shows the same "waiting" message.
2. Check that every import is itself `live`.
3. Fix and send again to the same path (allowed while inert, not once live).
4. Still stuck: ask in the hackathon channel on https://discord.gg/gnoland

## Cost seen
A call that adds a member cost about 0.11 GNOT (gas fee plus storage deposit). The ring v1 deploy used 19M gas. The v0 ring and demos are deployed but unused.

## Backend and frontend
Not deployed yet. Run locally with `backend/README.md`. The backend needs a writable folder for
`pulseloop.db` and keeps running a background collection loop.
