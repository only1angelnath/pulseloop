# Design (proposal, John owns the final call)

## Screens
1. **Ring map (home):** members in ring order, each opening its member page. Stats sit inside
   the map, not on a separate dashboard. One main button: **Join the loop**.
2. **Member page:** title, description, link to the realm, previous and next, activity, retention progress,
   badge snippet. Retention shows each count against its target, marked "estimate" (and "preview"
   on testnet).
3. **Join:** code to copy, paste a realm path, progress (not deployed, waiting for approval,
   ready to join, joined). Exact steps depend on the `init` test.

## States every screen needs
- Loading
- Empty ring, and a ring with one member (no neighbours)
- Two members (previous and next are the same realm)
- Stats unavailable
- Chain or API unreachable
- Not a member

## Rules
- One product: one navigation, one visual language, no "webring" and "dashboard" sections.
- Moving along the loop (previous and next) works from every member page.
- Titles and descriptions are untrusted text. Never render them as HTML.
- Works on a phone. Do not rely on colour alone.
