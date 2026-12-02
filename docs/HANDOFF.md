# Handoff

Update at the end of every session. Newest state at the top.

## 2026-12-01

**Working**
- Ring v1 live on Onyx (`ring/v1`, frozen for recruiting), 14 tests.
- Demo members `demo/v1/{alpha,beta,gamma}` live, joining in `init`: members only deploy.
- v0 ring and demos are deployed but unused.
- Code on GitHub: https://github.com/only1angelnath/pulseloop
- Backend: `/v1/members`, `/v1/member`, `/v1/status`, `/v1/badge.svg`, calls collected from the Onyx indexer into SQLite, retention numbers.
- Onyx data source found: `indexer.onyx.testnets.gno.land/graphql/query` (unofficial).

**Not started**
- Frontend, backend deployment, demo video.

**Next**
1. Run `python3 -m app.collect` against Onyx and check the numbers by hand.
2. Ask organisers whether calls through a member realm count (see PRD.md).
3. Deploy the backend (Oracle VPS, HTTPS).
4. John: ring map and member page on mock data.

**Open questions**
- Licence for the public repo.
- Admin key: keep the `pulseloop` recovery phrase offline; it cannot be replaced.
- Is John added as a collaborator? Has he accepted?
- Do calls that reach the ring through a member realm count towards our own retention targets?

**Learned the hard way**
- Stuck approval ("inert") was caused by an old import path. `gnomod.toml` files still had the
  placeholder namespace, so local tests passed while the chain could not find the import.
  `gnokey -pkgpath` did not catch it. See the pre-deploy check in DEPLOYMENT.md.

- 2026-12-02: backend live at https://pulseloop.duckdns.org (Oracle VM + Caddy, survives reboot). Next: frontend against live API, CORS for the frontend origin, self-hosted indexer, Discord questions to organisers.
