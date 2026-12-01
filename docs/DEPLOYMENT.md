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
| Ring | `gno.land/r/g18utprklrkcj0ayw4f7jhnrpq6a5j5fncf9ld2t/pulseloop/ring/v0` |
| Alpha | `gno.land/r/g18utprklrkcj0ayw4f7jhnrpq6a5j5fncf9ld2t/pulseloop/demo/alpha` |
| Beta | `gno.land/r/g18utprklrkcj0ayw4f7jhnrpq6a5j5fncf9ld2t/pulseloop/demo/beta` |
| Gamma | `gno.land/r/g18utprklrkcj0ayw4f7jhnrpq6a5j5fncf9ld2t/pulseloop/demo/gamma` |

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

## Call a function
```bash
gnokey maketx call -pkgpath $NS/demo/alpha -func Join -gas-fee 20000ugnot -gas-wanted 20000000 -max-deposit 5000000ugnot -chainid onyx-1 -remote https://rpc.onyx.testnets.gno.land:443 pulseloop
```

## Stuck on `inert`
1. Run the pre-deploy check. A refused package shows the same "waiting" message.
2. Check that every import is itself `live`.
3. Fix and send again to the same path (allowed while inert, not once live).
4. Still stuck: ask in the hackathon channel on https://discord.gg/gnoland

## Cost seen
A `Join` call cost 0.08 to 0.11 GNOT (gas fee plus storage deposit).

## Backend and frontend
Not deployed yet. Add steps here when they are.
