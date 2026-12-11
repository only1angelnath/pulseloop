# Scope

## In (hackathon)
- Join with deployer proof (the chain supplies the caller's realm path)
- Neighbour links inside member pages
- Ring map
- Member page: description, neighbours, activity, badge
- Per member: calls, unique callers, 30-day trend
- Retention tracker

## Stretch
- Vouching and reputation: built (`pulse/v1`, `pulse/v2`, with levels and the badge on top)
- Explorer features: built (search, kind, level and alive filters, a sort, and the level on every card)
- On-chain snapshots of metrics: not built. Later, before the month 3 checkpoint

Snapshots are later, not dropped. A snapshot realm would keep a tamper evident history of the network numbers
for the month 3 and month 6 checkpoint forms. It needs a signing key, and calls from our own wallet do not count
towards retention, so it is not worth the risk or the days before the Dec 14 last deploy. If it is built, make it a
separate realm that reads the ring, signed from the admin's own machine and not by a key on the server.

## Not built (decided on Dec 10: they stay out of this version)
- Rotating neighbours: a member's neighbours follow the ring order
- A way to change or share the admin role. It is fixed to one address, and the admin can only remove and restore members
- Spam moderation beyond admin removal. An address can list only a few realms, titles are checked, and a join must come from the realm's own code or from the owner's own address

None is needed to run the loop, and each would need a new ring (deployed code cannot change), which would strand the current members. They stay listed as known limits in the README.

## Dropped
- Per address vouch reads for outside builders (asked on Dec 8): the small read-only helper realm next to `pulse/v2`. Dropped on Dec 9; nothing was deployed. `realm/example/v1/trustreader` shows how to read `pulse/v2` by realm path. It could only come back if an outside builder says it blocks them, and before the Dec 14 last deploy

## Cut order if we run late
1. All stretch items
2. Badge
3. 30-day trend chart
4. Member stats and retention tracker (ship the ring without them; last resort)

Never cut: ring on testnet, README, demo video, public repo, live link.

## Adding something
Write it here first and name what it replaces.
