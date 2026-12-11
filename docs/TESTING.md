# Testing

## Contracts
```bash
cd ~/pulseloop/realm
(cd ring && gno test .)
(cd pulse_v2 && gno test .)
(cd demo/v1/gamma && gno test .)
(cd example/v1/trustreader && gno test .)
```
Covered: join order and neighbours, re-join updates title, leave, a user account cannot join,
bad titles rejected, Add and Drop rules (own path only, valid characters, limit of 3), code join beats listing, admin Remove and Restore, only the admin can remove, paging, cap.

Missing:
- Title longer than 40 bytes
- Leave by a non-member
- One-member footer
- Title containing markdown characters
- Gas cost of Render and Footer with many members

Useful helpers: `testing.SetRealm(testing.NewCodeRealm(path))`, `testing.NewUserRealm(addr)`, `revive`.

**A passing local test does not prove the imports exist on chain.** Run the pre-deploy check.

## Backend
pytest (`cd backend && python3 -m pytest -q`, 100 tests, 29 of them for Telegram, 13 for levels and the badge, and 10 for the guestbook reader): member list parsing (including escaped titles), activity counting, error codes,
chain unreachable. Retention: deployer excluded, repeat callers counted once, failed transactions
ignored, 30-day boundary.

## Frontend (to do)
Every state listed in DESIGN.md, plus a phone-sized screen.

## Before submitting
- Follow the join instructions from a fresh address.
- Open every link in the README while logged out.
- Compare displayed numbers with the chain for one member.
