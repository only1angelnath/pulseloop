# Submission

Page: https://dorahacks.io/hackathon/gnome-tavern/detail
Rewritten 10 Dec against the criteria on that page. Re-read the page once more before submitting.

## Dates
- Submissions close 18 Dec 01:00 UTC (02:00 Lagos). Aim to submit on 17 Dec.
- Record the demo video by about 15 Dec. Last contract deploy 14 Dec.
- Judging 18 to 21 Dec, winners 21 Dec, KYC by 22 Dec, prizes paid 23 to 24 Dec in GNOT.

## Judging
Technical quality 40%, user appeal 20%, creativity 20%, docs and demo 20%.
Disqualified: no working deployment on the Gno.land testnet, no public repo, or no real use of Gno.
No "Gno" prefix in the project name. Mass generated entries are disqualified: understand what you
submit, and be ready to explain any line of it.

## Required
- [x] Live testnet deployment link
- [x] Public repo
- [x] Genuine Gno realm or package
- [x] README
- [ ] Demo video (script below)
- [x] Short description (below)

## What to paste into the DoraHacks form

**Project name:** PulseLoop

**Tagline:** Join the loop, share visitors, show you're alive.

**One sentence:** A webring for Gno realms: join the loop, link to your neighbours, get vouched for,
and show your realm is alive.

**Short description**

PulseLoop is a webring for Gno.land realms, with proof of life. A realm joins the loop in its own
`init`, and its page links to the member before it and the member after it. Anyone can vouch for a
member, and its owner can check in once a day to show it is still alive. From vouches, check-ins and
real calls on chain, every member earns a Pulse level (Listed, Spark, Pulse, Beacon, Nova) and can show
it with a badge on any website or README. A web app shows the ring map, a page for every member, and
PulseLoop's own progress towards the Builder Retention targets. A public API and a Telegram reminder
bot support it, and another realm can read vouches and check-ins directly (see the `trustreader`
example). Everything runs on the Onyx testnet.

**Links**
- Live site: https://pulseloop-lit.vercel.app
- Ring realm on Onyx: https://onyx.testnets.gno.land/r/g18utprklrkcj0ayw4f7jhnrpq6a5j5fncf9ld2t/pulseloop/ring/v1
- Pulse realm on Onyx: https://onyx.testnets.gno.land/r/g18utprklrkcj0ayw4f7jhnrpq6a5j5fncf9ld2t/pulseloop/pulse/v2
- Repo: https://github.com/only1angelnath/pulseloop
- API: https://pulseloop.duckdns.org/v1/members
- Demo video: add the public link after recording

Logo: `frontend/src/images/dark.png` on a light background, `light.png` on a dark one. Favicon crop:
`frontend/public/favicon.png`.

## How PulseLoop meets each criterion

| Criterion | Where to look |
|---|---|
| Technical quality (40%) | Three realms with tests (`ring`, `pulse_v2`, `guestbook`) plus a demo member and a read-only example realm. A backend that reads the chain and the Onyx indexer and counts only direct calls. 90 backend tests (`python3 -m pytest -q`). The chain is the source of truth; the backend only reads and caches |
| User appeal (20%) | Ring map on the home page, a page per member with its level and how to reach the next one, vouch and check-in from the Adena wallet, an embeddable badge, Telegram reminders for owners |
| Creativity (20%) | A webring brought on chain, with check-ins and vouches that make "is this realm alive?" answerable, and a level system that other sites can display |
| Docs and demo (20%) | README with the join code, API docs (`docs/api.md`), architecture, decisions and an honest "What the numbers mean" and "Not built" list. Demo video below |

Be ready to explain these choices:
- **Why a ring realm and a pulse realm?** Deployed code cannot change, so a new version of one is a new
  path. Keeping them apart let `pulse/v2` replace `pulse/v1` without moving the ring.
- **Why vouches are not proof.** Any wallet can vouch, so they are a community signal. The higher
  levels need vouches from owners of other members.
- **What the activity numbers are.** Direct calls to a member realm and the distinct addresses that
  made them. Page visits are never counted. The deployer and our own wallets are excluded, and on a
  testnet the numbers are a preview.
- **The admin.** One admin can remove and restore members. It is a documented trust assumption.
- **The Telegram token** lives only in the server `.env`. A reminder is sent once a day and `/stop`
  removes the link.

## Demo video script (about 3 minutes)

Before recording:
- Use a funded Adena wallet on Onyx (desktop browser, testnet faucet). Never fund other wallets.
- Deploy the join example realm in advance and wait for approval. Say in the video that you skipped the wait.
- Close tabs that show tokens or keys. Show the Onyx testnet label somewhere.
- Record 1080p, speak slowly, and keep the cursor still while you talk.

| Time | On screen | Say |
|---|---|---|
| 0:00 to 0:15 | Home page hero | "Gno.land has more and more realms, but no easy way to find them or to tell which are alive. PulseLoop is a webring for Gno realms: join the loop, link to your neighbours, show you're alive." |
| 0:15 to 0:45 | The loop section: hover the dots, then open a member's gnoweb page and click its neighbour link | "Every member links to the one before it and the one after it. The dot colours are Pulse levels. Click a link on a realm page and you walk the ring." |
| 0:45 to 1:20 | Join page, the code block, then the status check for the example realm | "To join, a realm calls the ring in its own init. After deploy, the status check goes from waiting to live. Already deployed? An owner can list the realm from the site with a wallet." |
| 1:20 to 2:00 | A member page: level card, daily activity, then Vouch and Check in with Adena | "The member page shows the level and what it takes to reach the next one. Anyone can vouch. The owner can check in once a day. Both are on chain." |
| 2:00 to 2:25 | The badge snippet pasted in a README, the owner panel with Remind me on Telegram, the guestbook | "Show the level on any site with a badge. Owners can get a Telegram reminder. The guestbook is a member anyone can sign." |
| 2:25 to 2:50 | Dashboard (progress towards the retention targets), a `curl` of `/v1/members`, the `trustreader` example | "The dashboard compares real calls with the Builder Retention targets, excluding our own wallets. The API is open, and another realm can read vouches and check-ins." |
| 2:50 to 3:00 | Home page, repo link | "PulseLoop is early, and Assay is our first outside member. Next: mainnet after the hackathon. Thank you." |

Say plainly that the numbers are testnet numbers. Do not claim users we do not have.

## Before you submit
- [ ] `gno test .` passes in `ring`, `pulse_v2`, `guestbook`, `demo/v1/gamma` and `example/v1/trustreader`
- [ ] `python3 -m pytest -q` passes in `backend`
- [ ] Follow the join steps from a fresh address (TESTING.md)
- [ ] Open every link in the README while logged out, and the site on a phone-sized screen
- [ ] Compare the numbers shown for one member with the chain
- [ ] Remove the `test1` listing from the ring (admin `Remove`)
- [ ] `/v1/network` and the site load with no console errors
- [ ] Repo is public, `LICENSE` is in the root, the README links the live site
- [ ] The demo video link opens when logged out
- [ ] `npm run lint` and `npx tsc -b` are clean in `frontend` (the 3 old lint errors were fixed on Dec 10)
- [ ] Re-read the DoraHacks page for changes

## Retention criteria (judged at month 3 and month 6)
| Criterion | Month 3 | Month 6 |
|---|---|---|
| Live on mainnet | yes | yes |
| Release or mainnet deployment | monthly | monthly |
| Update form (link, demo, usage numbers) | yes | yes |
| Unique addresses | 50 | 100 |
| Transactions calling the project's realms | 500 | 1,500 |
| Monthly active addresses | 20 | 50 |
| Another project imports or uses it | at least 1 | at least 1 |
| Followers or members (X, Telegram or Discord) | 200 | 500 |
| Public updates | 2 a month | 2 a month |

Team-funded wallets do not count (the organisers removed the newly created wallets rule on Dec 2).
Only direct calls to the project's realms count, not calls made through another realm. Manipulating
usage numbers disqualifies. We never fund wallets.

For "another project uses it": Assay is the first outside member, and sending its builder the
`trustreader` example is the best path to a project that reads PulseLoop from its own realm.
