# Handoff

Update at the end of every session. Newest state at the top.

## START HERE: state at 2026-12-09 (written after the Dec 8 to 9 session)

Deadlines: submissions close 18 Dec 01:00 UTC (02:00 Lagos); aim to submit on 17 Dec. Last contract deploy 14 Dec. Record the demo video by about 15 Dec. Winners 21 Dec.

**Live now (Onyx testnet)**
- Realms: `ring/v1`, `pulse/v2` (current), `pulse/v1` (kept, still counted), `guestbook/v1`, demos Alpha, Beta, Gamma. Paths are in DEPLOYMENT.md. Ring members: Alpha, Beta, Gamma, Guestbook, `test1` (faucet wallet test listing, to be removed) and Assay (first outside member, listed by its owner).
- Site https://pulseloop-gno.vercel.app. Backend https://pulseloop.duckdns.org (Oracle VM, Caddy, systemd, one worker). Everything is pushed to `main`.
- Server `.env`: `PULSE_PATH` is `pulse/v2`; `PROJECT_REALMS` is `guestbook/v1,pulse/v1`; `TEAM_ADDRESSES` holds our two test wallets; `PULSE_CACHE_SECONDS=10`; `TELEGRAM_BOT_TOKEN` is set. The first token was pasted into a chat by mistake on 9 Dec; it was revoked in BotFather and the new one was put on the server. Copies on the VM: `~/.env.backup-2026-12-08` and `~/pulseloop.db.bak-before-telegram`.
- Telegram reminders: bot @pulseloop_tgbot, `POST /v1/telegram/link` (api.md section 5), and a "Remind me on Telegram" block in the owner panel on `/members`.
- Commit trail: `4b3d270` owner panel, `53ece4a` pulse/v2, `807f367` site on v2, `5ff5bf4` docs pass, `e9fd21c` Telegram backend and docs, `d3bae51` Telegram button.

**How the Telegram bot works** (code in `backend/app/telegram.py`, 28 tests in `backend/tests/test_telegram.py`)
- The site asks for a one-time link for an address. The person opens it in Telegram and presses Start. The bot polls Telegram (no webhook; it clears any webhook at start) and links that chat to the address. A link works once and expires after 15 minutes.
- Once per UTC day, from `REMINDER_HOUR_UTC` (default 8, which is 09:00 in Lagos), each link is looked at: ring realms under that address whose last check-in is not from today (UTC) are named in one plain text message. A link made after that hour gets a message within a minute if a realm is due. `/stop` removes every link of that chat. A blocked chat is dropped.
- Limits: 3 waiting links per address, 500 in all, 10 link requests an hour per client address, 5 chats per address, 5 addresses per chat. The bot loops run only where `COLLECT=1`.
- The token is only in the server `.env`. The Telegram client never logs a URL or an httpx error text, and `Settings` hides the token from its repr.
- State is in SQLite tables `tg_tokens`, `tg_links`, `tg_state`. Count links without printing chat ids: `ssh -i ~/.ssh/pulseloop_oracle ubuntu@pulseloop.duckdns.org "cd ~/pulseloop/backend && .venv/bin/python -c \"import sqlite3; d=sqlite3.connect('pulseloop.db'); print(d.execute('select count(*) from tg_links').fetchone()[0])\""`.

**Checked**

| What | Evidence |
|---|---|
| pulse/v2 live; one real Adena check-in on v2 (2026-12-08 13:32 UTC) | chain query and API agree |
| Server on v2; `/v1/network` lists four realms | curl |
| Link endpoint answers 200 on the server; client addresses in the log are real; no Telegram host in the logs | curl and journalctl |
| Linking with the real bot: link stored, "Linked" message arrived | database count and message received |
| Backend: 72 tests pass (44 old and 28 new) | scratch copy, Python 3.12 |
| Frontend: build and lint clean; 8 component tests passed | scratch copy only; the tests are not in the repo |

**Not checked yet**
- The first scheduled reminder (08:00 UTC on 9 Dec). This is the whole point of the bot.
- A check-in on v2 after 00:00 UTC is accepted on chain (only unit tests so far).
- `/stop` on the live bot.
- The Telegram button on the live Vercel site (pushed, not yet seen live), including the browser POST to the API.
- Backend tests on this PC (Python 3.14) and on the VM; results were not recorded.
- Importing the pulse reads from another realm (README says untested).

**Open, in order**
1. Live site: connect the faucet wallet on `/members`. Under `test1` the Telegram block should appear. Pressing the button and opening the link in the already linked chat should answer "already linked".
2. Reminder test: if `test1` has not checked in since 00:00 UTC, a message arrives at 09:00 Lagos. Then check in from the site (expect "Due now" to turn into a countdown to the next 00:00 UTC, and count 2). Then send `/stop` (expect "Reminders stopped."). Then remove `test1` with the ring admin `Remove` call from the `pulseloop` key: `export NS=gno.land/r/g18utprklrkcj0ayw4f7jhnrpq6a5j5fncf9ld2t/pulseloop` first, because an empty `NS` gives "invalid package path". If no message came: `journalctl -u pulseloop -n 80 --no-pager`, then check whether `test1` checked in after 00:00 UTC (that means no reminder, by design).
3. Add one line to the reminder message itself that checking in needs the Adena wallet in a desktop browser (`reminder_text` in `telegram.py`, with a test). The site block already says it.
4. Assay (first outside builder) asked on Discord for vouch reads by address. Our vouches are stored per realm path. A reply was sent with the reads that exist and a question about which one they need. On 9 Dec the builder answered: he needs vouches received by one realm, which `VouchCount(path)` and `VouchList(path, offset, limit)` already give, so no helper realm. The example realm `realm/example/v1/trustreader` imports `pulse/v2` and its tests pass; the README now says so. Still to do: send him the example.
5. Real usage: `/v1/network` shows 0 outside users and 0 outside transactions (all calls so far are team wallets). Outreach for real members is the main gap for the retention criteria. We never fund wallets.
6. Submission pack (17 Dec): DoraHacks short description, demo video (outline in SUBMISSION.md), licence for the public repo, favicon and share image, README pass. Run the checks in TESTING.md: follow the join steps from a fresh address, open every README link logged out, compare displayed numbers with the chain for one member.
7. Site gaps: retention progress and badge snippet on the member page, "estimate" and "preview" labels on `/members`, guestbook lines on the site, leave, rejoin and unlist from the site, a drawn ring map, the known `npm run lint` errors, unlinking Telegram from the site (today only `/stop` in the chat).
8. Ops: SQLite backups are not automated (two manual copies exist on the VM). Check the Memory Utilization chart weekly (memhold, DEPLOYMENT.md). Back up `~/.config/gno/data` (the gnokey keybase) to a USB or private cloud folder, never in the repo.
9. After 21 Dec: mainnet (MAINNET.md): new key, path rewrite script, retention targets.

**How to work in the next session**
- Share this file, CLAUDE.md, AGENT.md and a fresh dump (`bash ~/pulseloop-dump.sh`). The five lines its secret scan flags are known false positives: prose in docs that mentions recovery phrases or keys.
- Deliver files, not zips. Changes to existing files go through a small Python installer with asserted anchors that writes nothing unless every edit matches; give it as one file, run it from `~/Downloads`. State the destination path of every file. One command at a time with a checkpoint. Diagnose before fixing.
- Never use placeholders such as `<vm-ip>` or `<key-name>` in a command (bash reads the angle brackets). Use real values: the VM is `ubuntu@pulseloop.duckdns.org` with `-i ~/.ssh/pulseloop_oracle`; the deployer key is named `pulseloop`.
- Secrets: never ask for, echo or paste a mnemonic, key or token, and never put one inside a command, not even in a grep pattern. Use `read -rs` on the VM.
- The assistant has no Go or gno in its sandbox, so Angel runs `gno test`. It can rebuild the backend or frontend from the dump in a scratch folder and run pytest, tsc, eslint and a build there (the frontend needs empty placeholder images for the imports). Say what was and was not run.
- Frontend rules: `erasableSyntaxOnly` (no constructor parameter properties) and `verbatimModuleSyntax` (use `import type`). Python on this PC is 3.14, in the sandbox 3.12.
- Update this file at the end of every session, and keep `docs/api.md` true when the API changes.

## Earlier state (2026-12-07, superseded by START HERE above)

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
