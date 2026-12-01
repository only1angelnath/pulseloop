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
