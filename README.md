# Harbour Lights

A 3D co-op sailing game for one to four friends, in the browser. Take short jobs on a small salvage boat and bring the
lighthouses back to life. The full design is in [`PRD.md`](PRD.md).

**Status: milestone M6 (full sea) is built; its four-week playtest has not been run. Cloud saves wait for a Firebase project.** Alone or with up to three friends: take jobs, relight 24 lighthouses, buy better boats and rebuild the harbour.

- **Jobs:** a post round to three places, three dark buoys to mend, a wreck to salvage, a big wreck from the second rank on, and relighting a lighthouse from Bosun on.
  Later ranks add rescues (tow a stranded boat home), deep wrecks, storm runs (someone has to pump) and two jobs in one trip.
- **The sea:** home waters and five regions, each with four lighthouses, its own harbour and its own job board. The logbook has a chart.
  A Harbourmaster can also sail the uncharted waters: friends who enter the same word get the same islands.
- **Boats:** lugger, tugboat, cutter, icebreaker (`src/sim/hulls.ts`). The best boat in the crew is open to everyone.
- **Relighting:** needs three cans of lamp oil, one from every other job. Take the parts to the tower, climb it, turn three mirrors
  to the light and light the lamp. The fog there goes for good and opens an island, buoys and wrecks. Everyone aboard keeps the light.
- **Career:** coins, XP and eight ranks up to Harbourmaster (`src/career.ts` holds every number). A skill point comes every 500 XP; points can be
  moved at any time, and in a crew the best hand in each trade counts for all. Coins rebuild seven parts of the harbour, for looks only.
- **Finds:** 24 paints, flags, hats, horns and pets, for looks only. The odds are shown in the logbook; a rare one comes by the tenth job.
- **Saving:** the career and the trip under way are kept in this browser (`harbour-lights.career`, `harbour-lights.trip`). With
  an account (see Cloud saves) the career is kept online as well. The trip under way and the settings stay on the device.
- `?job=3` in the address repeats one wreck, `?job=3&kind=courier` (or `repair`, `bigwreck`, `relight`) another kind of job. Such trips are not saved, pay is.

- **Wheel** steers. **Crane** (behind the wheelhouse) lifts. **Engine** (right side of the wheelhouse): stoke for up to a
  quarter more speed, but too much coal blows off steam. **Searchlight** (at the bow) finds bottles worth 20 coins each.
- **Comfort:** text size, three volume sliders, less movement, clear colours and one-handed play, all in the settings.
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

## Cloud saves
A name and a password open the same career on every device; no email is asked for, so a lost password cannot be sent again.
`src/sync.ts` adds what each device earned to the cloud copy, so two devices can both be played offline. Without a project in
`src/net/cloud-config.ts` the account page stays hidden. To switch it on:
1. In the [Firebase console](https://console.firebase.google.com), create a project for this game alone (the free Spark plan is enough).
2. Build → Authentication → Get started → Email/Password → switch on the first option only.
3. Build → Firestore Database → Create database → production mode. Then open Rules, paste all of `firestore.rules` and publish.
4. Project settings → Your apps → Web app. Put its `apiKey` and `projectId` in `src/net/cloud-config.ts` and raise the version.

`npm test` plays against a stand-in for Firebase. With the emulators running (`npx firebase-tools@14 emulators:start --project demo-harbour`,
Auth on port 9099, Firestore on 8080), `EMULATOR=1 npx vitest run tests/cloud.test.ts` and `EMULATOR=1 npm run e2e` use Google's own, rules included.

## Deployment
A push runs `.github/workflows/deploy.yml`: it tests, builds and publishes `dist` to the `gh-pages` branch.
Switch it on once under Settings → Pages → Deploy from a branch → `gh-pages` / `(root)`.
Raise `version` in `package.json` with each release: open pages then offer a refresh.
