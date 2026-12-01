# Audit notes

A first self-review of `ring.gno` on 2026-12-01. Not an independent security audit.

## What holds
- The member path comes from the chain (`cur.Previous().PkgPath()`), not from an argument.
- User accounts are rejected: the caller must be under `gno.land/r/`.
- Titles are limited to 40 bytes and sanitised when rendered.

## Findings
| # | Finding | Severity | Status |
|---|---|---|---|
| 1 | Anyone can add realms; no moderation or removal by others | Medium | Open |
| 2 | Member count is unbounded; `Render`, `Join` and `Footer` scan the whole list, so gas grows with size | Medium | Open, measure |
| 3 | A title can imitate another project | Low | Open |
| 4 | A member that exposes no leave call can never leave (true of Alpha and Beta) | Medium | README code and Gamma have one; Alpha and Beta cannot change |
| 5 | The ring cannot be upgraded; members import it by path | Design risk | Decide before recruiting |
| 6 | A neighbour link can lead to a harmful page | Medium | Open, tied to #1 |

## To review
- Gno's current guidance on guarding crossing functions (for example `cur.IsCurrent()`).
- Whether storage refunds on `Leave` go where members expect.

## Backend and frontend checklist (when built)
- Titles and descriptions are escaped everywhere, including inside the SVG badge.
- `path` parameters are validated.
- Rate limiting, and CORS limited to our site.
- No secrets in the repo. The backend holds no wallet key.
- Retention numbers can be inflated with extra wallets. Show them as estimates, never as eligibility.
