# Implementation plan

Deadline: **18 Dec 2026, 02:00 Lagos** (01:00 UTC). Aim to submit on 17 Dec.

| By | Goal | Owner | Status |
|---|---|---|---|
| 2 Dec | One realm shows links from another | Nathaniel | Done 1 Dec |
| 8 Dec | Ring with tests on Onyx | Nathaniel | Done 1 Dec; changes still open below |
| 8 Dec | Final ring version frozen | Both | Done 1 Dec: ring/v1 |
| 11 Dec | Join flow and ring map; start recruiting | John, backend support | Join flow and members page done; drawn ring map and recruiting open |
| 14 Dec | Member stats and retention tracker; **last contract deploy** | Nathaniel | Stats and tracker done; `pulse/v2` deployed 8 Dec (a helper realm for address vouch reads is possible, not decided) |
| 17 Dec | README, video, submit | Both | To do |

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
4. Check the numbers against the chain by hand.
5. Deploy to the VPS with HTTPS.
6. Stretch items, if everything else works.

## Frontend steps
1. Ring map on mock data from `api.md`.
2. Member page, including retention progress.
3. Switch to the live API.
4. Join screen.
