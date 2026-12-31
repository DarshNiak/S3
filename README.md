# Harbour Lights

A 3D co-op sailing game for one to four friends, in the browser. Take short jobs on a small salvage boat and bring the
lighthouses back to life. The full design is in [`PRD.md`](PRD.md).

**Status: milestone M1 (boat toy).** One full salvage job: sail to a wreck, walk to the crane, lift three odd things out of
the water, bring them home without losing them, and get paid. The place and the cargo change every time. `?job=3` in the
address repeats one job. Heavy cargo leans the boat, slides in hard turns and can go over the side.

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
npm test         # sea, boat and controls
npm run build    # type check and build into dist/
npm run e2e      # plays the build in Chromium as a phone and a laptop (needs Playwright)
```
`src/sim` holds the rules (no graphics; `game.ts` is the whole game state and its one step), `src/render` the 3D view, `src/ui` the screen layout, `src/audio.ts` the sound.

## Deployment
A push runs `.github/workflows/deploy.yml`: it tests, builds and publishes `dist` to the `gh-pages` branch.
Switch it on once under Settings → Pages → Deploy from a branch → `gh-pages` / `(root)`.
Raise `version` in `package.json` with each release: open pages then offer a refresh.
