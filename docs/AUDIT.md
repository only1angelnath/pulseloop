# Audit notes

A first self-review of `ring.gno` on 2026-12-01. Not an independent security audit.

## What holds
- The member path comes from the chain (`cur.Previous().PkgPath()`), not from an argument.
- User accounts are rejected: the caller must be under `gno.land/r/`.
- Titles are limited to 40 bytes and sanitised when rendered.

## Findings
| # | Finding | Severity | Status |
|---|---|---|---|
| 1 | Anyone can join, so spam is possible | Medium | Mitigated in v1: admin can remove. Admin is a single fixed address |
| 2 | `Join`, `Leave` and `Footer` scan the list, so gas grows with size | Medium | Capped at 200 members; measured locally |
| 3 | A title can imitate another project | Low | Open |
| 4 | A member that exposes no leave call can never leave (true of the v0 demos) | Medium | Fixed in v1: all demos and the README code have `LeaveLoop` |
| 5 | The ring cannot be upgraded; members import it by path | Design risk | v1 is frozen for recruiting |
| 6 | A neighbour link can lead to a harmful page | Medium | Open, tied to #1 |
| 7 | One address can list many realms with `Add` | Low | Limited to 3 per address; many addresses still possible |
| 8 | The admin is fixed to one address; losing its key means no more removals | Medium | Open. Keep the recovery phrase offline |
| 9 | `Add` does not check that the realm exists | Low | Open |
| 10 | A realm that only joins in `init` cannot rejoin after being removed | Low | README code has `JoinLoop` |

## To review
- Gno's current guidance on guarding crossing functions (for example `cur.IsCurrent()`).
- Whether storage refunds on `Leave` go where members expect.

## Backend and frontend checklist (when built)
- Titles and descriptions are escaped everywhere, including inside the SVG badge.
- `path` parameters are validated.
- Rate limiting, and CORS limited to our site.
- No secrets in the repo. The backend holds no wallet key.
- Retention numbers can be inflated with extra wallets. Show them as estimates, never as eligibility.

## Pulse realm, guestbook and wallet (added 2026-12-07)
- Vouching is open to any wallet, so it is a community signal, not proof. Limits: 25 given per address, 300 per member, notes 80 bytes.
- The guestbook has an owner-only `Delete`, and sanitises lines when rendering.
- The site calls realms from the visitor's own Adena wallet. It holds no keys and never funds wallets.
- Deployed realms cannot change. `pulse/v1` keeps its 20 hour check-in gap; `pulse/v2` (once per UTC day) is live and is the one the site uses. Both stay in `PROJECT_REALMS`.
- `pulse/v2` differs from v1 only in the check-in rule (checked with a diff on 2026-12-08). `gno test` passes, with two new tests for the UTC day boundary.
- Vouch reads are keyed by realm path, not by address. An outside builder asked for address reads on 2026-12-08; a helper realm was considered and dropped on 2026-12-09 (see SCOPE.md).
- Telegram reminders: the backend stores an address and a chat id for each link. Anyone can request a link for any address (nothing proves who they are), but the reminder goes only to the chat that opened the link; the site must say so. Links are one time and expire after 15 minutes, and are limited: 3 waiting per address, 500 in all, 10 requests an hour per client address, 5 chats per address, 5 addresses per chat. The bot token is only in the server `.env`; the Telegram client never logs a URL or an httpx error text, and `Settings` keeps the token out of its repr. Reminders are plain text, so a realm title cannot act as markup. The bot loops run only where `COLLECT=1`. Not done: removing a link from the site.
- Not done: rate limiting on the read endpoints (only the Telegram link endpoint is limited), SQLite backups.
