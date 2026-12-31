# Harbour Lights

A 3D co-op sailing game for one to four friends, in the browser. Take short jobs on a small salvage boat and bring the
lighthouses back to life. The full design is in [`PRD.md`](PRD.md).

**Status: milestone M4 (first region).** Alone or with up to three friends: take jobs, collect lamp oil, relight four lighthouses and rebuild the harbour.

- **Jobs:** a post round to three places, three dark buoys to mend, a wreck to salvage, a big wreck from the second rank on, and relighting a lighthouse from Bosun on.
- **Relighting:** needs three cans of lamp oil, one from every other job. Take the parts to the tower, climb it, turn three mirrors
  to the light and light the lamp. The fog there goes for good and opens an island, buoys and wrecks. Everyone aboard keeps the light.
- **Career:** coins, XP and four ranks up to Skipper (`src/career.ts` holds every number). A skill point comes every 500 XP; points can be
  moved at any time, and in a crew the best hand in each trade counts for all. Coins rebuild five parts of the harbour, for looks only.
- **Finds:** 20 paints, flags, hats, horns and pets, for looks only. The odds are shown in the logbook; a rare one comes by the tenth job.
- **Saving:** the career and the trip under way are kept in this browser (`harbour-lights.career`, `harbour-lights.trip`). There is
  no copy anywhere else until cloud saves (M5), so clearing the browser's data loses them.
- `?job=3` in the address repeats one wreck, `?job=3&kind=courier` (or `repair`, `bigwreck`, `relight`) another kind of job. Such trips are not saved, pay is.

- **Wheel** steers. **Crane** (behind the wheelhouse) lifts. **Engine** (right side of the wheelhouse): stoke for up to a
  quarter more speed, but too much coal blows off steam. **Searchlight** (at the bow) finds bottles worth 20 coins each.
- **Break bell:** suggests a break after 90 minutes of play. Change it to 60 or 120 minutes, or switch it off, in the settings.
- Tap the sea to point at something. The smile button (or keys 1 to 4) sends a feeling.
- One device is the host and decides what happens; if it leaves or its screen locks, another takes over and the trip goes on.
- Devices talk directly (WebRTC). Public Nostr relays only introduce them. There is no paid relay, so a very strict network may
  not connect.

## Controls
| | Phone (portrait or landscape) | Laptop |
| --- | --- | --- |
| Sail (joystick) | Thumb stick: up is ahead, down is astern | WASD or arrow keys |
| Sail (ship's wheel) | Turn the wheel, slide the gas/brake lever; both stay where you leave them. Double-tap either one to bring it back to the middle | Drag them, or WASD / arrow keys |
| Change steering | Settings button, top right | Same |
| Leave the wheel, take the crane, lower / raise the hook | Red button (it changes with where you are) | E (Space also works the hook) |
| Walk, swing the crane | Thumb stick | WASD or arrow keys |
| Horn; leave the crane | Small button | Q (Space also sounds the horn) |
| Look around / zoom | Drag the sea / pinch | Drag / mouse wheel |

## Development
```
npm install
npm run dev      # local server
npm test         # rules, career, crew link and healthy limits
npm run build    # type check and build into dist/
npm run e2e      # plays the build in Chromium as a phone and a laptop (needs Playwright); ONLY=14,15 plays just some
```
`src/net` holds the crew link (`session.ts` is the host/guest logic, tested on a simulated slow link). `src/sim` holds the rules (no graphics; `game.ts` is the whole game state and its one step), `src/render` the 3D view, `src/ui` the screen layout, `src/audio.ts` the sound.

## Deployment
A push runs `.github/workflows/deploy.yml`: it tests, builds and publishes `dist` to the `gh-pages` branch.
Switch it on once under Settings → Pages → Deploy from a branch → `gh-pages` / `(root)`.
Raise `version` in `package.json` with each release: open pages then offer a refresh.
