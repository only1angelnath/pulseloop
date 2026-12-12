# Decisions

| Date | Decision | Why |
|---|---|---|
| Nov 30 | Build PulseLoop: webring plus member activity, as one product | Aimed at the judging criteria; no webring seen among listed builds |
| Nov 30 | One shared repo | Simple for two people |
| Nov 30 | Ring on chain, stats off chain | gnoweb shows chain state; stats are not needed for the ring to work |
| Nov 30 | FastAPI, Next.js, SQLite, free hosting tiers | Familiar and free |
| Dec 1 | Demo members join with an owner-only call after approval | Written while diagnosing stuck deploys. The real cause was an old import path, so joining in `init` still needs testing |
| Dec 1 | Activity means direct calls and unique callers | Page views are not on chain |
| Dec 1 | Members join inside `init`; replaces the owner-only join call | Tested on Onyx with Gamma. Members only deploy |
| Dec 1 | Ring v1: admin removal, `Add`/`Drop` listing, `List`, pages, cap of 200 | Changing the ring after recruiting would force every member to redeploy |
| Dec 1 | README member code also has `JoinLoop` | `init` runs once, so a member that left could not rejoin |
| Dec 1 | Activity comes from the Onyx indexer, stored in SQLite, re-checking every message | Onyx RPC has no transaction search; the indexer's filter is loose |
| Dec 1 | Only direct calls to a member count | Calls made through other realms are not visible in the indexer's call data |
| Dec 1 | Retention tracker is in scope; on-chain snapshots, vouching, reputation and explorer are stretch | Replaces the Nov 30 list that left all of these out |
| Dec 1 | Project docs live in `docs/` and are committed | Both of us need them |
| Dec 2 | Only direct calls to our realms count for our retention; ring v1 alone cannot reach the targets | Organisers confirmed it. Member realms join from `init` (a cross-realm call) and visitors only read |
| Dec 2 | Add a separate realm with check-in and vouching that imports the ring | Gives people direct, repeatable calls to our realms. Ring v1 cannot change |
| Dec 2 | Team wallets are excluded from our numbers (`TEAM_ADDRESSES`); we never fund users | Organisers exclude team-funded wallets; manipulating usage disqualifies |
| Dec 2 | The "newly created wallets" exclusion no longer applies | Removed by the organisers |
| Dec 2 | Keep a memory-holding service on the VM | Oracle may reclaim idle Always Free VMs; verified in the instance metrics |
| Dec 2 | Vouching is open to any wallet | Keeps it decentralised; limits and the from-members count reduce the effect of fake wallets |
| Dec 2 | Pulse realm `pulse/v1` deployed on Onyx; backend reads it by query and caches it | Realm is the source of truth; no extra storage on our side |
| Dec 2 | Mainnet package checks go through gpas (gpas.gno.land); mainnet indexer is https://indexer.gno.land/graphql/query | Told by the organisers; the indexer answer was tested |
| Dec 4 | Add `guestbook/v1`, a real member with an open `Sign`, and count it in `PROJECT_REALMS` | The ring held only identical demos, and a direct call to a realm of ours is what counts for retention |
| Dec 5 | Vouch, check in, sign and list from the site with the Adena wallet, with no redirect to gnoweb | An extra layer must solve a problem. Tested with real Adena on Dec 7 |
| Dec 5 | We never fund anyone's wallet; the site shows the faucet link when a balance is low | Team-funded wallets are excluded and manipulating usage disqualifies |
| Dec 7 | Every test wallet we control goes in `TEAM_ADDRESSES` before it calls our realms, even if faucet funded | The safe side |
| Dec 7 | Planned: `pulse/v2` with check-in once per UTC day instead of 20 hours | v1 cannot change; a calendar day is easier to explain and matches a daily reminder. Deadline Dec 14 |
| Dec 7 | Planned: Telegram only reminders (bot @pulseloop_tgbot), daily at 09:00 Lagos while due | Simplest channel that reaches people. Web push dropped |
| Dec 7 | Adena is desktop only; mobile is future work | Adena is not live on mobile |
| Dec 8 | `pulse/v2` deployed (check in once per UTC day); replaces the Dec 7 planned row. The site and the backend `PULSE_PATH` use v2, and `pulse/v1` stays in `PROJECT_REALMS` | v1 cannot change. Calls to v1 still count for retention. Vouches and check-ins in v1 do not carry over, so v2 starts empty |
| Dec 8 | No change to `pulse/v2` for address based vouch reads; a helper realm only if the outside builder says it blocks them, before Dec 14 | v2 went live the same day. A third version would strand the site, the backend and anyone who imported v2 |
| Dec 8 | The deployer key is not imported into Adena; deployer actions go through `gnokey` and Adena tests use a faucet wallet | The deployer is the ring admin and cannot be replaced |
| Dec 8 | Telegram bot built: it polls Telegram (no webhook), links are one time and expire in 15 minutes, each link is looked at once per UTC day from the reminder hour, and the bot loops run only where `COLLECT=1` | Nothing inbound to secure, a laptop with `COLLECT=0` cannot compete with the server for the bot, and a person gets at most one message a day for each link |
| Dec 9 | The helper realm for address based vouch reads is dropped. Nothing was deployed; `realm/example/v1/trustreader` shows how to read `pulse/v2` by realm path | Replaces the Dec 8 row that kept it open. Written in SCOPE.md. It could only return before the Dec 14 last deploy, and only if an outside builder says it blocks them |
| Dec 9 | The repo is licensed under MIT, copyright PulseLoop | Decided on Dec 9 for the public repo. The `LICENSE` file is in the repo root |
| Dec 9 | Add a share image (`frontend/public/og.png`) and Open Graph and Twitter card tags to `frontend/index.html` | Links to the site show a preview. The image holds no numbers or claims |
| Dec 9 | The share image is built from the hero (real logo, `floating.png`, Plus Jakarta Sans), and the favicon is a square crop of the P mark (`frontend/public/favicon.png`) | A first drawn share image was rejected. The wide `light.png` has white text, which shrinks to a strip in a tab and disappears on a light tab |
| Dec 10 | The site domain is `pulseloop-lit.vercel.app` (was `pulseloop-gno.vercel.app`) | Changed by Angel. The server `.env` needs `CORS_ORIGINS` and `SITE_URL` to match it, and the Vercel project needs `VITE_API_BASE_URL=https://pulseloop.duckdns.org`, otherwise the site shows "Failed to fetch" |
| Dec 10 | The latest guestbook lines are read from the realm's Render output through `GET /v1/guestbook`, and shown on the guestbook's member page | The deployed guestbook only has `Count` and `Render`, and deployed code cannot change. The backend undoes the escaping from `sanitize.InlineText`; the site shows each line as plain text |
| Dec 10 | The Builder Retention progress ("Network growth") is removed from the Members page. It stays on the Dashboard only | Builder Retention is for hackathon participants, so it does not belong on the page every visitor sees (Dec 9: it is not shown per member either). The `GET /v1/network` endpoint stays |
| Dec 10 | Rotating neighbours, a changeable admin and moderation beyond removal stay unbuilt in this version | None is needed to run the loop, and each would need a new ring (deployed code cannot change), which would strand current members. They stay listed as known limits in the README |
| Dec 10 | On-chain snapshots are not built now. They come later, before the month 3 checkpoint | They need a signing key, calls from our own wallet do not count towards retention, and a new realm would have to be deployed by Dec 14 |
| Dec 10 | The Members page is the explorer: the level on every card, filters for kind, level and alive, and a sort. Realm owners can remove their own listing from the site | Finishes the half built explorer stretch item. Removing uses the ring's `Drop`, which only works for realms under the caller's own address |
| Dec 11 | Answers are refreshed in the background (`WARM_SECONDS`), an expired answer is served while it refreshes (`STALE_SECONDS`), and two requests for the same answer share one chain query. Descriptions are kept 5 minutes | A cold `/v1/members` measured about 31 s, because the server only refreshed when a visitor asked and `PULSE_CACHE_SECONDS=10` made almost every visit cold. Data can now be up to about 20 s old instead of a visitor waiting |

Add: date, decision, reason. Do not delete old rows; add a new one that replaces them.
