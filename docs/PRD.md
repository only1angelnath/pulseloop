# Product requirements

## Product
**PulseLoop** is a webring for Gno realms with an activity page for each member. It is one product.

Tagline: "PulseLoop: join the loop, share visitors, show you're alive."

## Problem
A new Gno app is hard to discover, and a visitor cannot easily tell whether it is in use.
These are our working assumptions. We have not yet interviewed builders to confirm them.

## Users
- **Realm builders** who want visitors from other apps and a way to show activity.
- **Explorers** who want to find apps and see which are active.

## Core flow
1. A builder adds a few lines to their realm and deploys it.
2. When the deployment is approved, the realm joins the ring by itself.
3. Its page now links to two neighbours, and neighbours link to it.
4. PulseLoop shows the member's page: description, neighbours, activity, retention progress, badge.

## Requirements
| ID | Requirement | Status |
|---|---|---|
| R1 | Only a realm can add itself to the ring | Done |
| R2 | Members link to previous and next neighbour inside their own page | Done |
| R3 | A member can leave | Done: `Leave` in the ring, `LeaveLoop` in every demo and the README code |
| R4 | Ring map of all members | To do |
| R5 | Member page | To do |
| R6 | Join instructions and progress | To do |
| R7 | 30-day calls and unique callers per member | To do |
| R8 | SVG badge | To do |
| R9 | Retention tracker: users, transactions and monthly actives against the targets | To do |

## Rules
- The ring must work when stats are unavailable.
- Say "calls" and "callers", never "visitors", for numbers. Page views are not recorded on chain.
- Never claim the ring caused a member's activity.
- Never show invented numbers as real.

## Retention tracker
For builders chasing the Builder Retention Prize: how far each member is from the month 3 and
month 6 targets. It is an estimate, not an official figure. Fields and limits: `api.md`.

## Our own retention (open risk)
The targets count transactions calling a project's realms. Users cannot call the ring directly:
`Join` only accepts a realm. We do not know whether calls passed on by a member realm count.
Ask the organisers.

## Success
- Hackathon: about 10 real members before submission (target, not guaranteed).
- Later: the retention criteria in SUBMISSION.md. Team-funded wallets do not count.
