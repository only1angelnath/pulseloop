# Implementation plan

Deadline: **18 Dec 2026, 02:00 Lagos** (01:00 UTC). Aim to submit on 17 Dec.

| By | Goal | Owner | Status |
|---|---|---|---|
| 2 Dec | One realm shows links from another | Nathaniel | Done 1 Dec |
| 8 Dec | Ring with tests on Onyx | Nathaniel | Done 1 Dec; changes still open below |
| 8 Dec | Final ring version frozen | Both | To do |
| 11 Dec | Join flow and ring map; start recruiting | John, backend support | To do |
| 14 Dec | Member stats and retention tracker; **last contract deploy** | Nathaniel | To do |
| 17 Dec | README, video, submit | Both | To do |

## Decide before recruiting (changing the ring later means members redeploy)
- Moderation: can anyone remove spam? Who?
- Member list function and paging, or keep parsing `Render`
- Limit on the number of members
- Rotating neighbours: now or never for this version
- Should an already deployed realm be listable without a new version? One option: the ring lets an
  address register realms under its own `gno.land/r/<address>/` path. Such a member would be
  listed but show no neighbour links. Named namespaces would need another check.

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
