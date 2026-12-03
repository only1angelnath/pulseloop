# Frontend review and task list

Reviewed on 2026-12-03 against the live API (https://pulseloop.duckdns.org) at commit a18b3c8.
Screens checked at 1280 px and 390 px.

## What is good

- The look is strong: hero, logo, colours, dark mode, motion.
- `/members` and `/member` already read the real API and match `docs/api.md`.
- The member page shows activity, the 30-day chart and the retention targets with the right numbers.
- Empty and error states exist.

## P0: fix before anything is deployed

1. **The build fails.** `npm run build` stops with `'ChevronRight' is declared but never read` in `src/pages/JoinPage.tsx` (line 10). Vercel runs this build, so nothing deploys until it passes. `npm run lint` also reports `setActiveSection('')` called inside an effect in `Navbar.tsx` (line 71).
2. **Add `frontend/vercel.json`** (in this commit). Without it, opening `/members` or `/join` directly gives a 404 on Vercel, because the router lives in the browser.
3. **Point the app at the API.** Set `VITE_API_BASE_URL=https://pulseloop.duckdns.org` in Vercel (Project settings, Environment variables) and in `frontend/.env.local` for local work. The default is `http://localhost:8000`.
4. **Tell the backend your address.** The server only allows the origins in `CORS_ORIGINS`. Local Vite runs on port 5173 and the Vercel URL is new, so send both to Nathaniel to add.

## P1: the MVP must tell the truth

5. **Replace the Join page.** Today it is an application form (realm name, website, description, full name, email) that sends nothing anywhere, and it says realms are "reviewed". Joining is on chain and has no review. It also asks for personal details we do not store. Replace it with the real flow:
   - A: new realm: copy the member code from the README, deploy it, wait for approval. It joins itself, so there is no join call.
   - B: realm already deployed: call `Add` from the owner's account (the realm must be under that account's address).
   - A "check my realm" box that calls `GET /v1/status?path=...` and shows `absent`, `inert` (waiting for approval) or `live`, and whether it has joined.
6. **Replace the Dashboard page.** It shows "—" and "Awaiting account data", and there are no accounts. Remove it, or turn it into the status checker above.
7. **Show the pulse data** (see `docs/api.md`, field `pulse`):
   - Member cards on `/members`: vouch count and an "alive" badge. If `pulse` is `null`, show nothing.
   - Member page: vouch count with the "from members" number next to it, the recent vouches (notes are plain text), the last check-in and check-in count.
8. **Show our own progress.** Add a block on `/members` or the home page from `GET /v1/network`: users, transactions and monthly active against the 3-month and 6-month targets. Label it as a testnet preview and an estimate.
9. **Make the actions possible.** The site is read-only. A person cannot vouch or check in from it. Quick version: a "Vouch" and a "Check in" button that open the realm's function page on gnoweb (the `$help` page of `.../pulse/v1`, with the function and path filled in). Better version, if there is time: connect the Adena wallet and call `Vouch` and `CheckIn` directly. Show the cost beside the button: about 0.15 GNOT for a first vouch and 0.07 GNOT for a check-in (storage deposit included).

## P2: polish

10. **Copy.** Several texts describe a social network ("discover meaningful connections", "understand your network"). Say what it is: a webring for Gno realms, where members link to their neighbours and show that they are alive. Check the FAQ, Join and Dashboard texts and the title "Discover your network".
11. **Button text is hard to read.** On `/`, `/members` and the navbar, the "Join the loop" buttons show dark text on blue, and the banner button at the bottom of `/members` shows white on white (empty-looking).
12. **Filter chips show the raw value `code`.** Show "Joined itself" and "Listed by owner". The cards also all say "Explore this member and learn more about their realm.", because the list endpoint has no description. Drop that line, or show the neighbour or vouch info instead.
13. **Mobile:** `/members` scrolls sideways at 390 px (page width 540 px). The member cards stick out on the right.
14. **Say it is a testnet.** The member page shows `onyx-1`. Add "testnet preview" next to the retention numbers.

## P3: before submission

15. Favicon, page titles, and a preview image for sharing links.
16. A short tour of the screens for the demo video.
