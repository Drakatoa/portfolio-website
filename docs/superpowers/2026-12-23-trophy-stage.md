# Trophy stage and shelf

Replaces the trophy grid on the homepage. One big trophy sits on a stage with its write-up beside it. The rest wait on a small scrolling shelf underneath.

## Decisions
- Sonare, Pawkour, Appeara, Aegis, Preface come first, in that order. Everything else keeps its order from `lib/projects.ts`.
- Picking a shelf trophy swaps it with the one on stage. The old one takes the empty slot.
- Phones show trophy, shelf, then text, so a tap never swaps something off screen.
- Project pages are gone: their text, links, hackathon and screenshots are in the gallery, and old links redirect. Case studies and `?filter=` links do not change.
- Shelf trophies are still pictures in the shelf, so they scroll with their names.

## Steps
1. Slot logic in `lib/trophies/slots.ts`, with unit tests.
2. Renderer: exhibits can change element. A swap flies the trophy from its old slot to its new one in about half a second. Only the stage trophy spins and turns.
3. Layout, blade wipe for the text, previous/next buttons, arrow keys. Reduced motion cuts straight to the result. No WebGL means posters.
4. Lighting: tried soft, studio and ink. Rajit picked a mix of soft and studio (`lib/trophies/lighting.ts`).
5. Better models for the five.

## Checks
`node --test scripts/tests/*.test.mjs`, `scripts/verify-projects.mjs`, `scripts/verify-spin.mjs`, screenshots at 1440, 1024 and 390.
