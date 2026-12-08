# Scope

## In (hackathon)
- Join with deployer proof (the chain supplies the caller's realm path)
- Neighbour links inside member pages
- Ring map
- Member page: description, neighbours, activity, badge
- Per member: calls, unique callers, 30-day trend
- Retention tracker

## Stretch (only after everything above works)
- On-chain snapshots of metrics
- Vouching and reputation
- Explorer features

Build snapshots and vouching as **separate realms** that read or import the ring, so members do not
have to redeploy. Snapshots would need the backend to sign transactions, which it does not today.

## Not built, may be needed
- Rotating neighbours
- A way to change or share the admin role (it is fixed to one address)
- Spam moderation beyond admin removal
- Per address vouch reads for outside builders (asked on Dec 8): a small read-only helper realm next to `pulse/v2`, only if it blocks them and before the Dec 14 last deploy. Replaces nothing; ask first

## Cut order if we run late
1. All stretch items
2. Badge
3. 30-day trend chart
4. Member stats and retention tracker (ship the ring without them; last resort)

Never cut: ring on testnet, README, demo video, public repo, live link.

## Adding something
Write it here first and name what it replaces.
