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
| Pulse v1 (vouches, check-ins; no longer used by the site, still counted) | `gno.land/r/g18utprklrkcj0ayw4f7jhnrpq6a5j5fncf9ld2t/pulseloop/pulse/v1` (deployed 2026-12-02, 18.9M gas) |
| Pulse v2 (vouches, check-ins once per UTC day; current) | `gno.land/r/g18utprklrkcj0ayw4f7jhnrpq6a5j5fncf9ld2t/pulseloop/pulse/v2` (deployed 2026-12-08, 20.8M gas, live within minutes) |
| Guestbook (member, public Sign) | `gno.land/r/g18utprklrkcj0ayw4f7jhnrpq6a5j5fncf9ld2t/pulseloop/guestbook/v1` (deployed 2026-12-04) |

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

## If gnokey says `invalid package path`
`NS` is empty, because a new terminal tab loses it. Run `echo "NS=[$NS]"` and set it again with the export line above.

## Stuck on `inert`
1. Run the pre-deploy check. A refused package shows the same "waiting" message.
2. Check that every import is itself `live`.
3. Fix and send again to the same path (allowed while inert, not once live).
4. Still stuck: ask in the hackathon channel on https://discord.gg/gnoland

## Cost seen
A call that adds a member cost about 0.11 GNOT (gas fee plus storage deposit). The ring v1 deploy used 19M gas and the pulse/v2 deploy 20.8M, so use `-gas-wanted 25000000` with `-gas-fee 25000ugnot` for packages that size. The v0 ring and demos are deployed but unused.

## Backend and frontend
Both are deployed (below). To run locally, see `backend/README.md`. The backend needs a writable folder for
`pulseloop.db` and keeps running a background collection loop.


## Live backend (Onyx testnet)

- Public API: https://pulseloop.duckdns.org (DuckDNS name, so the address survives a change of server)
- Host: Oracle Cloud Always Free Arm VM (Ubuntu 24.04, London), 1 OCPU, 6 GB
- Processes: `pulseloop` (uvicorn on 127.0.0.1:8000, one worker, runs the collector) behind Caddy (HTTPS, certificate renews by itself)
- Both are systemd services and start on boot; verified by a reboot test on 2026-12-02
- Firewall: Oracle security list allows 22, 80 and 443; the VM's own iptables rules for 80 and 443 were added and saved with netfilter-persistent
- Config: `backend/.env` on the VM (not in git); template is `backend/.env.example`

### Update the live backend

    ssh -i ~/.ssh/pulseloop_oracle ubuntu@pulseloop.duckdns.org
    cd ~/pulseloop && git pull
    cd backend && source .venv/bin/activate && pip install -r requirements.txt
    sudo systemctl restart pulseloop

### Check it

    systemctl is-active pulseloop caddy
    journalctl -u pulseloop -n 30 --no-pager
    curl -s https://pulseloop.duckdns.org/v1/members

### Known risks

- Free VMs can be reclaimed when idle; consider Pay As You Go (stays at 0 within free limits)
- The Onyx indexer is confirmed official by the organisers; a self-hosted tx-indexer is now optional. The mainnet indexer endpoint is still to be confirmed
- CORS_ORIGINS must include the frontend origin once it is deployed


### Keeping the VM from being reclaimed

Oracle may reclaim an Always Free VM that is idle for 7 days (CPU 95th percentile under 20%, network under 20%, and on A1 shapes memory under 20%; all must hold). A `memhold` systemd service holds about 1.8 GB so memory use stays near 39% of 6 GB, above the line. Verified on the instance Monitoring tab on 2026-12-02. Re-check the Memory Utilization chart weekly. Source: Oracle Always Free Resources page.

## Pulse realm and our own wallets

- Settings on the server (`backend/.env`): `PULSE_PATH` (the pulse realm), `PROJECT_REALMS` (extra realms of ours, optional), `TEAM_ADDRESSES` (never counted). Since 2026-12-08, `PULSE_PATH` is `pulse/v2` and `PROJECT_REALMS` is `guestbook/v1,pulse/v1`, so v1 still counts. The earlier `.env` is backed up on the VM as `~/.env.backup-2026-12-08`. A change to `.env` needs `sudo systemctl restart pulseloop`.
- A second Onyx wallet, `tester`, exists to try the realm as an ordinary user. It is funded from the main wallet and listed in `TEAM_ADDRESSES`. Add any new test or team wallet there BEFORE it calls our realms.
- Seen cost on Onyx: first vouch 0.147 GNOT in total (0.137 storage deposit), check-in 0.072 GNOT.
- Try it:

      gnokey maketx call -pkgpath "$NS/pulse/v2" -func Vouch -args "$NS/demo/v1/alpha" -args "a note" -gas-fee 10000ugnot -gas-wanted 10000000 -max-deposit 1000000ugnot -broadcast -chainid onyx-1 -remote https://rpc.onyx.testnets.gno.land:443 tester
      gnokey query vm/qeval -data "$NS/pulse/v2.VouchCount(\"$NS/demo/v1/alpha\")" -remote https://rpc.onyx.testnets.gno.land:443

## Frontend and local setup

- Frontend: Vercel, https://pulseloop-lit.vercel.app. Set `VITE_API_BASE_URL=https://pulseloop.duckdns.org` in the Vercel project. `frontend/vercel.json` rewrites every path to the app.
- New machine: `git clone`, `npm install` in `frontend`, `python3 -m venv .venv`, `pip install -r backend/requirements.txt`, then a local `backend/.env` with `COLLECT=0` and the live Onyx realm paths. `gno` and `gnokey` install with `go install github.com/gnolang/gno/gnovm/cmd/gno@v1.8.0` (and `.../gno.land/cmd/gnokey@v1.8.0`); they are only needed to test or deploy realms.
- Server access needs the VM SSH key. If it is lost, add a new public key to `~/.ssh/authorized_keys` on the VM from a machine that still has access.
- `PULSE_CACHE_SECONDS=10` is recommended on the server so a new vouch shows quickly.
- `WARM_SECONDS=10` (the default) refreshes the member list, vouches, check-ins and descriptions in the background, and `STALE_SECONDS=600` lets an expired answer be served while it refreshes, so pages do not wait for the chain. After a restart the first request still waits for the first load. Set `WARM_SECONDS=0` to switch the background refresh off.
- Telegram reminders: `TELEGRAM_BOT_TOKEN` lives only in the server `.env`, never in git or in a chat. Add it on the VM without it showing on screen or in the shell history: `read -rs -p "Bot token: " T && printf 'TELEGRAM_BOT_TOKEN=%s\n' "$T" >> ~/pulseloop/backend/.env; unset T`, then `sudo systemctl restart pulseloop`. Other settings: `TELEGRAM_BOT_NAME` (default `pulseloop_tgbot`), `SITE_URL`, `REMINDER_HOUR_UTC` (default 8, which is 09:00 in Lagos). The bot loops run only where `COLLECT=1`, so a laptop never competes with the server for the bot.
