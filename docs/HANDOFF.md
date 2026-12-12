# Handoff

Update at the end of every session. Newest state at the top.

## START HERE: state at 2026-12-12, midday (written when the previous chat ran too long)

Read this section first, then the 2026-12-09 section below for the realm, API and site details, which are still true.

**New rule from the organisers (Discord, 11-12 Dec): mainnet deployment is now REQUIRED**
- Builds must be deployed on Gno.land mainnet to be judged or win a prize. RPC https://rpc.gno.land/ , chain ID `gnoland-1`.
- Deadline is unchanged: Fri 18 Dec 2026 01:00 UTC (02:00 Lagos). Winners 21 Dec.
- First GNOT batch was sent to the address that deployed each build on testnet (one payment per address). Receiving GNOT means the build passed initial screening and is in core team review. It is NOT yet known whether our deployer address received any. Check the balance on mainnet first.
- Second and final batch: sent by Wed 16 Dec 13:00 UTC, only to builds that pass GPAS and initial screening by Wed 16 Dec 01:00 UTC. Nothing after that.
- Deploy from the SAME key used on testnet. Then on DoraHacks: My BUIDLs, Gnome Tavern build, Edit, Details, and add these two lines at the top (save before the deadline):
  `Mainnet deployment link: [gnoweb URL]`
  `Mainnet realm or package path: [gno.land/r/yourname/project]`
- The Builder Retention Prize looks at real usage after the hackathon, so use the mainnet deployment and share it.
- Consequences to plan (nothing below is built yet):
  - Mainnet realms cannot be redone like testnet ones. Freeze ring/v1 and pulse/v2 first, then deploy. Decide whether pulse/v1 and guestbook/v1 go to mainnet or stay testnet only.
  - Backend needs mainnet RPC_URL and a mainnet indexer URL (not confirmed; find the official mainnet indexer endpoint) and the new realm paths in RING_PATH, PULSE_PATH and PROJECT_REALMS.
  - Frontend wallet code must offer the mainnet chain (chain ID gnoland-1) and use the mainnet realm paths. Decide whether the site serves testnet or mainnet, or has a switch.
  - The old plan said last contract deploy 14 Dec, demo video by 15 Dec, submit 17 Dec. The 16 Dec 01:00 UTC GPAS gate now sits in front of that, so mainnet deploy should happen before then.

**Speed work (done, measured)**
- Cause: the caches only filled when a visitor asked and PULSE_CACHE_SECONDS=10 made almost every visit cold. Cold /v1/members took about 31 s, a cold /v1/member about 31 s.
- Fix: background refresh, expired answers served while one refresh runs, shared chain queries. Applied with install_speed.py, tests in backend/tests/test_cache.py (import must be `from tests.test_backend import ...`, the first version used `from test_backend import ...` and failed to collect). 112 backend tests pass.
- Live timings after deploy: members 0.38 s, member 0.38 s, network 0.37 s; after waiting 70 s: members 1.06 s, member 0.60 s. Earlier healthz was about 0.75-0.9 s, which is the network trip from Nigeria to the London VM and cannot be fixed in the backend.
- Verify with `git log --oneline -3` that the speed commit is pushed. The VM is Oracle in London.

**Connect wallet slowness**
- `console.time` around `window.adena.GetAccount()` gave about 666 ms. Our code is not the cause; connect is several Adena extension steps that each talk to the public RPC. Nothing to fix on our side unless we cut steps. Low priority.

**John's loading screen (frontend/src/components/LoadingScreen.tsx, commit ff9028c, merged as PR #12): known problem, not fixed yet**
- It is not lazy loading. In frontend/src/App.tsx a `useState(true)` plus `setTimeout(..., 2000)` returns `<LoadingScreen />` before the router renders. So every page load, every refresh and every deep link (for example /member?path=...) shows a 2 second splash that waits for nothing, and the real data fetches only start after it. That adds 2 s on top of the real load time and is a likely part of "the pages feel slow".
- It also never shows real progress (the text says "Connecting to PulseLoop" but connects to nothing), and its exit animation does not run because App has no AnimatePresence.
- The only real lazy loading in the code is `loading="lazy"` on the two screenshots in components/HowItWorks.tsx. There is no route code splitting (no React.lazy).
- Proposed fix for the next session: show the splash at most once per browser session (sessionStorage), never on deep links, only for the time it is actually needed (for example until the first API call answers, with a maximum of about 1 s), render the routes underneath at once, and use AnimatePresence for the fade. If John wants real lazy loading, use React.lazy on the pages with a small Suspense fallback. Ask John what he saw as "not correct" before changing his design.

**Still to do (carried over)**
- Mainnet deploy and DoraHacks edit (above). Remove the test1 realm. TESTING.md checks and a check-in on a later UTC day. Back up the gnokey keybase and pulseloop.db. Outreach to outside members (Assay is the first listed member; its builder Mubaraak wanted vouches received by one realm and the trustreader example realm covers that). Record the demo video. Submit by 17 Dec.

**How to work (unchanged)**
- Run a full dump first (the user has a script that writes pulseloop-dump.txt), then read this section and the Dec 9 section before writing code.
- Deliver fixes as complete corrected files, syntax- and import-checked, with a table of filename to destination repo path. File writes with special characters use python3 heredocs, never bash heredocs. Give terminal commands one at a time with checkpoints between big steps.

## Earlier state (superseded by the section above): 2026-12-09, evening (written at the end of the Dec 9 session)

Deadlines: submissions close 18 Dec 01:00 UTC (02:00 Lagos); aim to submit on 17 Dec. Last contract deploy 14 Dec. Record the demo video by about 15 Dec. Winners 21 Dec.

**Live now (Onyx testnet)**
- Realms: `ring/v1`, `pulse/v2` (current), `pulse/v1` (kept, still counted), `guestbook/v1`, demos Alpha, Beta, Gamma. Paths are in DEPLOYMENT.md. Ring members: Alpha, Beta, Gamma, Guestbook, `test1` (faucet wallet test listing, still to be removed) and Assay (first outside member, listed by its owner).
- Site https://pulseloop-lit.vercel.app. Backend https://pulseloop.duckdns.org (Oracle VM, Caddy, systemd, one worker). Everything is pushed to `main`; last commit `e471413` (ring dots coloured by level, new badge; backend restarted on the VM, site on Vercel).
- Server `.env`: `PULSE_PATH` is `pulse/v2`; `PROJECT_REALMS` is `guestbook/v1,pulse/v1`; `TEAM_ADDRESSES` holds our two test wallets; `PULSE_CACHE_SECONDS=10`; `TELEGRAM_BOT_TOKEN` is set (the first token was pasted into a chat by mistake, revoked in BotFather, and replaced). Copies on the VM: `~/.env.backup-2026-12-08` and `~/pulseloop.db.bak-before-telegram`.
- Telegram reminders: bot @pulseloop_tgbot, `POST /v1/telegram/link` (api.md section 5), and a "Remind me on Telegram" block in the owner panel on `/members`. The reminder text says checking in needs the Adena wallet in a desktop browser.
- Commit trail: `4b3d270` owner panel, `53ece4a` pulse/v2, `807f367` site on v2, `5ff5bf4` docs pass, `e9fd21c` Telegram backend, `d3bae51` Telegram button, `8a69b84` START HERE handoff, `1857053` trustreader example realm, `809526b` reminder text line, `2a3435a` retention card and labels (the retention card was replaced by levels), `6b59e9d` Pulse levels and embeddable badge.

**Pulse levels and the badge** (code in `backend/app/level.py`, tests in `backend/tests/test_level.py`, card in `frontend/src/components/MemberLevel.tsx`)
- Decision 9 Dec: Builder Retention is for hackathon participants only, so it stays on the Dashboard only (removed from the Members page on 10 Dec) and is NOT shown per member. Members get a general, gamified level instead.
- Score 0 to 9 from three axes of 0 to 3. Usage: different wallets that called the realm in 30 days (deployer and team excluded): 1, 5, 20. Trust: vouches: 1; 3 with 1 from another member; 10 with 3 from members (any wallet can vouch, so the higher steps need members). Alive: checked in within 30 days, then 7 and 30 check-ins; a lapsed realm scores 0.
- Names: Listed (0), Spark (1 to 2), Pulse (3 to 5), Beacon (6 to 7), Nova (8 to 9). `/v1/member` carries `level` (`known` is false until the realm has been scanned and the pulse realm could not be read). The site shows "Level not ready" if the backend has no `level` yet.
- `/v1/badge.svg?path=` returns the level as a plain SVG image: small one-line style by default, `&style=card` for the 240 by 84 card with the three axes. The member page gives HTML and Markdown snippets, each linking back to the member page, so it works on any website and in a README. A snippet never points at localhost.
- The 30-day trend chart already existed as "Daily activity" on the member page. It was never missing.

**How the Telegram bot works** (code in `backend/app/telegram.py`, 29 tests in `backend/tests/test_telegram.py`)
- The site asks for a one-time link for an address. The person opens it in Telegram and presses Start. The bot polls Telegram (no webhook; it clears any webhook at start) and links that chat to the address. A link works once and expires after 15 minutes.
- Once per UTC day, from `REMINDER_HOUR_UTC` (default 8, which is 09:00 in Lagos), each link is looked at: ring realms under that address whose last check-in is not from today (UTC) are named in one plain text message. A link made after that hour gets a message within a minute if a realm is due. `/stop` removes every link of that chat. A blocked chat is dropped.
- Limits: 3 waiting links per address, 500 in all, 10 link requests an hour per client address, 5 chats per address, 5 addresses per chat. The bot loops run only where `COLLECT=1`.
- The token is only in the server `.env`. The Telegram client never logs a URL or an httpx error text, and `Settings` hides the token from its repr.
- State is in SQLite tables `tg_tokens`, `tg_links`, `tg_state`. Count links without printing chat ids: `ssh -i ~/.ssh/pulseloop_oracle ubuntu@pulseloop.duckdns.org "cd ~/pulseloop/backend && .venv/bin/python -c \"import sqlite3; d=sqlite3.connect('pulseloop.db'); print(d.execute('select count(*) from tg_links').fetchone()[0])\""`.

**Checked**

| What | Evidence |
|---|---|
| pulse/v2 live; one real Adena check-in on v2 (2026-12-08 13:32 UTC) | chain query and API agree |
| Telegram button on the live Vercel site; link works once; already-linked chat is told so | screencast, 9 Dec |
| First scheduled reminder arrived at 09:00 Lagos on 9 Dec with the Adena line | Angel confirmed |
| Backend tests: 73 passed before levels on this PC (Python 3.14) and on the VM (3.12); 85 with levels in a scratch copy | pytest |
| `trustreader` example realm reads pulse/v2 from another realm | `gno test` passed on this PC |
| Levels and badge installed, deployed, site and badge working | Angel confirmed on 9 Dec |
| Frontend: tsc clean, build clean, lint clean (the 3 old errors were fixed in Batch 5, 10 Dec) | scratch copy |

**Not checked yet**
- A check-in on v2 after 00:00 UTC on a later day is accepted on chain with the count going up (only unit tests so far).
- `/stop` on the live bot, then removing `test1` with the ring admin `Remove` call.
- The level card and badge against real data for Assay and for a realm with real outside callers; dark mode on a real device.
- The member page and badge on a phone. Adena is desktop only.
- Frontend component tests are not in the repo.
- The speed fix (11 Dec): re-run the timing check (`/healthz`, `/v1/members`, `/v1/member`, then again after 70 s). Before it, a cold `/v1/members` took about 31 s; `/healthz` takes 0.7 to 0.9 s from Lagos, which is the network and not the backend.
- The new favicon on a real light and a real dark browser tab. (The share image was checked in a browser and in Telegram on 9 Dec.)

**Open, in order (batches agreed on 9 Dec, John can refine the frontend later)**
1. Batch 2 DONE (9 Dec): the ring map is drawn in "The loop" section of the home page by `frontend/src/components/RingMap.tsx`, from `/v1/members` in ring order. Filled dot = checked in within 30 days, hollow = not yet, dashed ring = listed by owner. Dots open the member page (mouse, touch, keyboard); hover or focus shows the member in the centre; names show beside the dots up to 8 members; at most 60 dots are drawn, then a "See all" link to `/members`. Coloured by level since `e471413` (see Queued next, item 1). It could also be shown on `/members`.
2. Batch 3 DONE (9 Dec): `LICENSE` (MIT, copyright PulseLoop); share image `frontend/public/og.png` and favicon `frontend/public/favicon.png`, with Open Graph and Twitter card tags in `frontend/index.html`; helper realm marked dropped in SCOPE.md (also AUDIT.md and DECISIONS.md); statuses updated in IMPLEMENTATION_PLAN.md; the README has a "Not built" list and a Licence section.
3. Batch 4, PART DONE (10 Dec): `docs/SUBMISSION.md` rewritten against the Gnome Tavern criteria (form text, short description, criteria evidence, demo video script, pre-submit checklist). Guestbook lines on the site are done (10 Dec): `GET /v1/guestbook` reads the realm's Render output, and the guestbook member page shows the latest lines. Still to do: record the video by about 15 Dec and add its link. On the server, `git pull` and restart `pulseloop` so the endpoint exists; `GUESTBOOK_PATH` is optional.
4. Outreach for real members. `/v1/network` shows 0 outside users and 0 outside transactions apart from Assay. One Month 3 criterion needs another project to use PulseLoop; Assay's builder (Mubaraak) reading vouch counts is the best evidence, so send him the example (`realm/example/v1/trustreader`) if not done. We never fund wallets.
5. Run the TESTING.md checks before submitting: join steps from a fresh address, every README link logged out, displayed numbers against the chain for one member.
6. Done 10 Dec (Batch 5): Remove from the loop in the owner panel, the Members page explorer (level chips, kind, level and alive filters, a sort), the 3 lint errors, the Telegram block wording. Not built on purpose: unlinking Telegram from the site (nothing proves who owns an address; `/stop` in the chat works) and rejoining a code-joined realm from the site (needs its own code).
7. Ops: SQLite backups are not automated (two manual copies exist on the VM). Check the Memory Utilization chart weekly (memhold, DEPLOYMENT.md). Back up `~/.config/gno/data` (the gnokey keybase) to a USB or private cloud folder, never in the repo.
8. After 21 Dec: mainnet (MAINNET.md): new key, path rewrite script, retention targets.

**Queued next (decided at the end of 9 Dec, after the ring map)**

0. First make sure the last deliveries are in: `git log --oneline -6` should show the HANDOFF START HERE commit and a commit like "Home: real ring map in The loop section". If the ring map is missing, apply `install_ringmap.py` (it needs `install_handoff2.py` applied first). `frontend/public` did not exist on 9 Dec; Batch 3 added it with `og.png` (the share image, 1200 by 630, built from the hero: real logo, `floating.png`, Plus Jakarta Sans) and `favicon.png` (the P mark cropped from `dark.png`; `light.png` is a wide logo with white text and was a poor favicon). `frontend/index.html` links `/favicon.png` and has `og:image` and Twitter card tags.
1. **DONE 9 Dec (`e471413`, live): colour each ring dot by its Pulse level** (Angel's request). Built: `/v1/members` now carries `level: {name, points, max, known}` per member, worked out from the same pulse detail and cache as the member page (it replaced the old small summary query, so list and page always agree); light pages use the deeper shade of each hue because the bright ones fail contrast on the cream page, dark pages use the bright ones; a glow marks "checked in lately"; the old filled/hollow look returns if the backend sends no `level`; backend tests 90. Original plan: Today `/v1/members` has no level, only `pulse: {vouches, alive}` and `activity`. Plan: add a compact `level: {name, points, known}` to each member in `/v1/members` using `compute_level` in `backend/app/level.py` (the monthly callers come from `stats_for`, the pulse data is already read per member and cached about 10 seconds), with tests and an `api.md` update. In `RingMap.tsx` fill each dot with its level colour (Listed `#9ca3af`, Spark `#f59e0b`, Pulse `#3b82f6`, Beacon `#a78bfa`, Nova `#2dd4bf`, the same as `MemberLevel.tsx` and the card badge), keep the dashed ring for "listed by owner", make the key show the five levels, check dark mode contrast, and fall back to today's look if the backend has no `level` yet (site deployed before backend). Deploy the backend first.
2. **DONE 9 Dec (`e471413`, live): better badge** (Angel's request). Built: an emblem per level (ring, spark, heartbeat, beacon, burst), a nine-segment points ring on the card, gloss and a points bar on the flat badge, "not scored yet" for unscanned realms; same URL, same `style` parameter, plain SVG. Original brief: Redesign `badge_svg` in `backend/app/level.py`, both styles (`flat` and `card`). Ideas: a small emblem per level, an accent or gradient, a points bar or ring, a cleaner shape. Constraints: plain SVG only (no scripts, no `href`, no external fonts or images), readable on light and dark pages, same URL and `style` parameter, existing tests in `backend/tests/test_level.py` keep passing (well formed XML, no script, card width 240, level name present). Screenshot all five levels on a light and a dark page before delivering, and show it to Angel.
3. **DONE 9 Dec: Batch 3** (see Open, item 2).
4. Batch 4 part 2: record the demo video from the script in SUBMISSION.md.
5. Outreach for real members, and send the example realm to Assay's builder if not done.

**Notes for working in the scratch sandbox** (learned on 9 Dec)
- Rebuild the frontend from the dump in a scratch folder: split the dump on `=== path` lines, create empty placeholder files for every `../images/...` import, `npm install`, then `npx tsc -b`, `npx eslint .` (clean), `npx vite build`.
- Screenshot checks with Playwright: `vite preview` stops when a tool call ends, so start the server and run the script in the same command. Mock the API with `page.route('**/v1/members', ...)` instead of a mock server. Wait about 1.7 seconds after scrolling to a section, because the page animates it in. To click a dot, use the bounding box of its circle, not of the whole group (the group box includes the label).
- The home page sections animate on scroll, so a screenshot taken too early looks faded.

**How to work in the next session**
- Share this file, CLAUDE.md, AGENT.md and a fresh dump (`bash ~/pulseloop-dump.sh`). The five lines its secret scan flags are known false positives: prose in docs that mentions recovery phrases or keys.
- Deliver files, not zips. Changes to existing files go through a small Python installer with asserted anchors that writes nothing unless every edit matches; give it as one file, run it from `~/Downloads`. State the destination path of every file. One command at a time with a checkpoint. Diagnose before fixing.
- Never use placeholders such as `<vm-ip>` or `<key-name>` in a command (bash reads the angle brackets). Use real values: the VM is `ubuntu@pulseloop.duckdns.org` with `-i ~/.ssh/pulseloop_oracle`; the deployer key is named `pulseloop`.
- Secrets: never ask for, echo or paste a mnemonic, key or token, and never put one inside a command, not even in a grep pattern. Use `read -rs` on the VM.
- The assistant has no Go or gno in its sandbox, so Angel runs `gno test`. It can rebuild the backend or frontend from the dump in a scratch folder and run pytest, tsc, eslint and a build there (the frontend needs empty placeholder images for the imports). Say what was and was not run.
- Local dev: run the backend with `python3 -m uvicorn app.main:app --reload --port 8000` and set `CORS_ORIGINS=http://localhost:5173` in `backend/.env` (the example file says 3000, which blocks the Vite dev server). Without a local backend the site shows "Failed to fetch".
- Frontend rules: `erasableSyntaxOnly` (no constructor parameter properties) and `verbatimModuleSyntax` (use `import type`). A file that exports a component must not also export helpers (react-refresh lint). Python on this PC is 3.14, in the sandbox 3.12.
- Update this file at the end of every session, and keep `docs/api.md` true when the API changes.

## Earlier state (2026-12-07, superseded by START HERE above)

**Live on Onyx**
- Realms: `ring/v1`, `pulse/v1`, `guestbook/v1` (a real member) and demos Alpha, Beta, Gamma. Paths are in DEPLOYMENT.md.
- Backend: https://pulseloop.duckdns.org (Oracle VM, Caddy, systemd). Frontend: https://pulseloop-lit.vercel.app.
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
