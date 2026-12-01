# Implementation plan

Deadline: **18 Dec 2026, 02:00 Lagos** (01:00 UTC). Aim to submit on 17 Dec.

| By | Goal | Owner | Status |
|---|---|---|---|
| 2 Dec | One realm shows links from another | Nathaniel | Done 1 Dec |
| 8 Dec | Ring with tests on Onyx | Nathaniel | Done 1 Dec; changes still open below |
| 8 Dec | Final ring version frozen | Both | Done 1 Dec: ring/v1 |
| 11 Dec | Join flow and ring map; start recruiting | John, backend support | To do |
| 14 Dec | Member stats and retention tracker; **last contract deploy** | Nathaniel | To do |
| 17 Dec | README, video, submit | Both | To do |

## Ring decisions (made 1 Dec, in ring/v1)
- Moderation: one admin can remove and restore members.
- Member list: `List(offset, limit)` and paged `Render`.
- Limit: 200 members.
- Rotating neighbours: not in this version.
- Existing realms: `Add` and `Drop` list a realm under the caller's own address, up to 3 per address.
  Named namespaces are not supported.

## Backend steps
1. Confirm a data source for Onyx.
2. `GET /v1/members` from the ring.
3. `GET /v1/member` and `GET /v1/status`.
4. Deploy to the VPS with HTTPS.
5. Collect activity (keep full history, the tracker needs it).
6. Retention numbers, then the badge.
7. Stretch items, if everything else works.

## Frontend steps
1. Ring map on mock data from `api.md`.
2. Member page, including retention progress.
3. Switch to the live API.
4. Join screen.
