# Mainnet plan (gnoland-1)

Retention is judged on mainnet. This is the plan; update it as facts arrive.

## Facts (from docs.gno.land)

- Mainnet chain id `gnoland-1`, RPC https://rpc.gno.land:443, no faucet. Transfers started locked, so deploying needs unlocked GNOT (the hackathon prize is paid in GNOT).
- Each byte of code and state locks 100 ugnot (1 GNOT per 10 KB). Gas fees are never refunded; the deposit is separate. `-max-deposit` caps the deposit.
- Address namespace `gno.land/r/<g1-address>/...` needs no registration.
- A deployed package cannot be changed or deleted. A new version needs a new path.
- Onyx runs mainnet code and package set, so test everything there first.

## Key points for us

1. Use a NEW key for mainnet funds. The Onyx key was made for development and its mnemonic must not hold real funds.
2. Our paths contain the deployer address, so the mainnet deployment has a different path. The ring admin constant, the demo import paths and every selfPath constant change. Do this with a script, then re-run all tests.
3. Review the ring once more before deploying (AUDIT.md, IsCurrent guard) because it cannot be edited afterwards.
4. Backend: a second config with NETWORK=gnoland-1 and RPC_URL=https://rpc.gno.land:443. Indexer endpoint for mainnet: to confirm with the organisers.
5. Open questions for organisers: is there an activation or approval step on mainnet; what is the mainnet indexer; what counts as "newly created wallets" and "calling the project's realms".

## Order of work

1. Winners announced Dec 21, prizes paid Dec 23 to 24.
2. Create the mainnet key, receive the prize there, check balance and that it is unlocked.
3. Measure sizes (wc -c on each .gno file) and estimate the deposit.
4. Run the path-rewrite script, test on Onyx, then deploy ring, then demos, then check each with qpkgmeta.
5. Point a second backend instance at mainnet.
6. Recruit real members (target 10 or more) and keep a monthly release and two public updates a month.

## Checkpoints

Month 3 is about 21 Mar 2027 and month 6 about 21 Jun 2027 (from the Dec 21 announcement).
