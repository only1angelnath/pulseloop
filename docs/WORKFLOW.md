# How we work together

## Ownership
| Area | Owner |
|---|---|
| `realm/`, `backend/`, deployment | Nathaniel |
| `frontend/`, design, branding | John |
| `docs/api.md` | Both: agree before changing |
| Other docs | Whoever changes the thing described |

## Git
```bash
git pull
git switch -c short-description
# work, then
git add -A
git commit -m "Say what changed"
git push -u origin short-description
```
Open a pull request; the other person looks at it. `main` must always pass tests.
Never commit keys, passwords, `.env` files or recovery phrases.

## Docs
Docs live in `docs/` and travel with the code. The repo is public, so write nothing in them you
would not want a judge to read. Personal notes go in `private/`, which git ignores.

## Rhythm
- Short daily message: done, next, blocked.
- Update HANDOFF.md at the end of a session.
- Record choices in DECISIONS.md.
