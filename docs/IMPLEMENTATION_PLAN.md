# Implementation plan

Deadline: **18 Dec 2026, 02:00 Lagos** (01:00 UTC). Aim to submit on 17 Dec.

| By | Goal | Owner | Status |
|---|---|---|---|
| 2 Dec | One realm shows links from another | Nathaniel | Done 1 Dec |
| 8 Dec | Ring with tests on Onyx | Nathaniel | Done 1 Dec; changes still open below |
| 8 Dec | Final ring version frozen | Both | Done 1 Dec: ring/v1 |
| 11 Dec | Join flow and ring map; start recruiting | John, backend support | Join flow, members page and drawn ring map done; recruiting open (Assay is the first outside member) |
| 14 Dec | Member stats and retention tracker; **last contract deploy** | Nathaniel | Stats and tracker done; `pulse/v2` deployed 8 Dec; the helper realm for address vouch reads was dropped on 9 Dec (see SCOPE.md) |
| 17 Dec | README, video, submit | Both | README, LICENSE and share image in the repo (9 Dec); DoraHacks text, video and submit to do |

## Ring decisions (made 1 Dec, in ring/v1)
- Moderation: one admin can remove and restore members.
- Member list: `List(offset, limit)` and paged `Render`.
- Limit: 200 members.
- Rotating neighbours: not in this version.
- Existing realms: `Add` and `Drop` list a realm under the caller's own address, up to 3 per address.
  Named namespaces are not supported.

## Backend steps
1. Done: data source (the Onyx indexer).
2. Done: `/v1/members`, `/v1/member`, `/v1/status`.
3. Done: collect activity, retention numbers, badge.
4. Open: check the numbers against the chain by hand (TESTING.md, before submitting).
5. Done: deployed to the VPS with HTTPS.
6. Stretch: vouching and check-ins are live in the pulse realm; on-chain snapshots are not built.

## Frontend steps
1. Done: ring map, drawn from the live member list.
2. Done: member page (activity, vouches, check-ins and the Pulse level; the per member retention card was replaced by levels on 9 Dec).
3. Done: the site uses the live API.
4. Done: join screen.
5. Done: the explorer on the Members page (the level on every card, filters for kind, level and alive, a sort) and a Remove from the loop button in the owner panel (10 Dec).
