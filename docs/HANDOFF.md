# Handoff

Update at the end of every session. Newest state at the top.

## 2026-12-01

**Working**
- Ring contract live on Onyx, 5 tests.
- Demo members Alpha and Beta live and joined; each links to the other.
- Code on GitHub: https://github.com/only1angelnath/pulseloop
- API drafted in `docs/api.md` (nothing implemented).

**Not started**
- Backend, frontend, member stats, retention tracker, badge, demo video.

**Next**
1. Test whether a member can join inside `init` on Onyx.
2. Decide what goes into the ring before others join (see IMPLEMENTATION_PLAN.md).
3. Confirm there is an indexer we can use for Onyx.
4. John: ring map and member page on mock data.

**Open questions**
- Licence for the public repo.
- Is John added as a collaborator? Has he accepted?
- Do calls that reach the ring through a member realm count towards our own retention targets?

**Learned the hard way**
- Stuck approval ("inert") was caused by an old import path. `gnomod.toml` files still had the
  placeholder namespace, so local tests passed while the chain could not find the import.
  `gnokey -pkgpath` did not catch it. See the pre-deploy check in DEPLOYMENT.md.
