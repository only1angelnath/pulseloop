# Handoff

Update at the end of every session. Newest state at the top.

## Current state (2026-12-07)

**Live on Onyx**
- Realms: `ring/v1`, `pulse/v1`, `guestbook/v1` (a real member) and demos Alpha, Beta, Gamma. Paths are in DEPLOYMENT.md.
- Backend: https://pulseloop.duckdns.org (Oracle VM, Caddy, systemd). Frontend: https://pulseloop-gno.vercel.app.
- The site acts through the Adena wallet: vouch, take back a vouch, check in, sign the guestbook, and list an already deployed realm. No redirect to gnoweb. Tested with real Adena on Dec 7. Adena is desktop only for now.
- Member cards are clickable, the home page uses real screenshots, and the member page reloads quietly after an action.
- Backend: 44 tests pass (Python 3.14). Last commit before this doc pass: c9a778d.

**Decided, not built**
- `pulse/v2`: check in once per UTC day (v1 uses a 20 hour gap and cannot change). Must be deployed by Dec 14, the last contract deploy date. Keep `pulse/v1` in `PROJECT_REALMS` so its calls still count.
- Telegram reminders only, bot @pulseloop_tgbot. One message a day at 09:00 Lagos while a check-in is due, stopped by checking in or `/stop`. The token goes only in the server `.env`. Needs a small write table and a POST endpoint in the backend, and a note in AUDIT.md.
- Owner panel on the site: your realms, a countdown, one click check-in, a `?checkin=` link, and check in several realms in one approval (untested with real Adena).

**Open**
1. Add the Dec 7 test wallet (a faucet funded wallet we control, address held by Nathaniel) to `TEAM_ADDRESSES` on the server `.env`, then restart `pulseloop`. Not done yet: the command was run on the laptop by mistake.
2. The SSH key for the VM was on the old PC. Restore it or add a new public key before any server work.
3. Install check: `gno` and `gnokey` were installed on the new PC with `go install ...@v1.8.0` (`gno version` prints `develop`). Run `cd realm/pulse && gno test .` to confirm.
4. Not shown on the member page yet: per member retention progress (estimate, testnet preview) and the badge snippet. Labels "estimate" and "preview" are missing on /members.
5. Show guestbook lines on the site (the backend does not read them). Leave, rejoin and unlist from the site. Deploy from the Join page with Adena (untested). A drawn ring map. `npm run lint` still has known errors.
6. Licence for the public repo, favicon and share image, DoraHacks short description, demo video (record by about Dec 15), real outside members (outreach), mainnet path rewrite script (after Dec 21).

**Working on a new PC**
`git clone`, `npm install` in `frontend`, `python3 -m venv .venv` at the repo root, `pip install -r backend/requirements.txt`, then a local `backend/.env` from `.env.example` with `COLLECT=0`. Run the dump script from CLAUDE.md and share it with HANDOFF.md at the start of a session.

## 2026-12-01

**Working**
- Ring v1 live on Onyx (`ring/v1`, frozen for recruiting), 14 tests.
- Demo members `demo/v1/{alpha,beta,gamma}` live, joining in `init`: members only deploy.
- v0 ring and demos are deployed but unused.
- Code on GitHub: https://github.com/only1angelnath/pulseloop
- Backend: `/v1/members`, `/v1/member`, `/v1/status`, `/v1/badge.svg`, calls collected from the Onyx indexer into SQLite, retention numbers.
- Onyx data source: `indexer.onyx.testnets.gno.land/graphql/query`, confirmed official by the organisers (Dec 2).

**Not started**
- Frontend, backend deployment, demo video.

**Next**
1. Run `python3 -m app.collect` against Onyx and check the numbers by hand.
2. Design and build the check-in and vouching realm (direct calls to our realms are what count).
3. Deploy the backend (Oracle VPS, HTTPS).
4. John: ring map and member page on mock data.

**Open questions**
- Licence for the public repo.
- Admin key: keep the `pulseloop` recovery phrase offline; it cannot be replaced.
- Is John added as a collaborator? Has he accepted?
- Answered Dec 2: only direct calls count; ring v1 alone will not reach the targets. Design the check-in and vouching realm (decision in DECISIONS.md).
- Is there an activation step for new packages on mainnet, and a mainnet indexer endpoint? (asked in Discord)

**Learned the hard way**
- Stuck approval ("inert") was caused by an old import path. `gnomod.toml` files still had the
  placeholder namespace, so local tests passed while the chain could not find the import.
  `gnokey -pkgpath` did not catch it. See the pre-deploy check in DEPLOYMENT.md.

- 2026-12-02: backend live at https://pulseloop.duckdns.org (Oracle VM + Caddy, survives reboot). Next: frontend against live API, CORS for the frontend origin, self-hosted indexer, Discord questions to organisers.
- 2026-12-02: pulse/v1 live on Onyx (vouch, unvouch, check-in), tested with the tester wallet; backend serves `pulse` in /v1/members and /v1/member. Next: frontend shows vouches and check-in, README, demo video, more real members, mainnet plan.
- 2026-12-04: guestbook/v1 live on Onyx (4 ring members); added to PROJECT_REALMS on the server. Landing copy, dashboard and descriptions fixed. Next: README/docs for the guestbook, real outside members, demo video, mainnet.
- 2026-12-07: Site now acts through the Adena wallet, with no gnoweb redirects. Member pages have a Take part card (Vouch, Check in, Sign the guestbook, Take back my vouch). Join page has List it from your wallet (ring.Add). Whole member cards are clickable. Home How it works uses real screenshots. Tested with real Adena: vouch and guestbook Sign both work. Fixed a reload bug: after an action the member page no longer blanks and keeps its message.
- 2026-12-07 setup on a new PC: git clone, `npm install` in frontend, `python3 -m venv .venv` at repo root, `pip install -r backend/requirements.txt`, 44 backend tests pass on Python 3.14. Local backend/.env uses COLLECT=0 and the live Onyx realms (the real .env is on the Oracle VM). gno and gnokey are not installed on this PC; they are only needed to test or deploy realms.
- Next: DoraHacks short description, demo video script (record by about Dec 15), outreach to real members, licence for the repo, favicon and share preview image, show guestbook lines on the site (backend does not read them yet), mainnet plan after Dec 21.

## 2026-12-08, evening (supersedes the Dec 8 list above where it conflicts)

**Done**
- `pulse/v2` (`realm/pulse_v2`): check in once per UTC day, otherwise identical to v1, with two new tests. `gno test` passes. Deployed on Onyx (height 1712509, 20,781,252 gas of the 25M set) and live within minutes. Committed as 53ece4a.
- Server: `PULSE_PATH` is `pulse/v2`, `PROJECT_REALMS` is `guestbook/v1,pulse/v1` so v1 still counts. The earlier `.env` is backed up on the VM as `~/.env.backup-2026-12-08`. Backend restarted at 13:20 UTC and `systemctl daemon-reload` run (the unit file was unchanged; only the copy loaded in systemd was old). `/v1/network` lists four realms.
- Site: `realm.ts` points at v2 and `nextCheckInAt()` replaces `CHECKIN_GAP_HOURS`; the owner panel counts down to the next 00:00 UTC; texts in `ActionPanel` and `JoinPage` updated. Build and lint on touched files pass. The live bundle contains only `pulse/v2`.
- Tested with real Adena (faucet wallet, in `TEAM_ADDRESSES`): listed `test1` with `ring.Add` and checked in once on v2 at 2026-12-08T13:32:02Z. The panel showed "Next check-in in 10h 28m"; the chain and the API agree (count 1, alive).
- First outside member: Assay, listed by its owner (8 calls, 2 callers). Its builder asked on Discord for vouch reads by address. Replied on Discord with the reads that exist (keyed by realm path) and a question about which read they need.
- Docs pass: README, ARCHITECTURE, AUDIT, DECISIONS, DEPLOYMENT, SCOPE and IMPLEMENTATION_PLAN updated for v2; README has a new section on reading PulseLoop from another realm.

**Open, in order**
1. After 00:00 UTC on Dec 9 (01:00 Lagos): the `test1` card should show "Due now" and a second check-in on v2 should succeed (count 2). Then remove `test1` with the ring admin `Remove` call from the `pulseloop` key. Export `NS` first; an empty `NS` gives "invalid package path".
2. Wait for the Assay builder to say which vouch read they need. A helper realm only if it blocks them, before Dec 14, and written in SCOPE.md first (it is listed there as possible).
3. The README says the pulse reads are untested from another realm. Test it (a small realm importing `pulse/v2`) and update the README.
4. Telegram bot @pulseloop_tgbot: token only in the server `.env`; daily reminder at 09:00 Lagos while a check-in is due; `/stop` removes the link. Needs a small write table, a POST endpoint, an AUDIT note, rate limiting and CORS.
5. Then: retention progress and badge snippet on the member page, estimate and preview labels, guestbook lines on the site, leave, rejoin and unlist from the site, a drawn ring map, lint errors, licence, favicon and share image, DoraHacks description, demo video (record by Dec 15), more outside members, mainnet script after Dec 21.
