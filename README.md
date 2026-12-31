# Harbour Lights

A 3D co-op sailing game for one to four friends, in the browser. Take short jobs on a small salvage boat and bring the
lighthouses back to life. The full design is in [`PRD.md`](PRD.md).

**Status: milestone M0 (live page).** One boat to steer on an open sea, with buoys and a dark lighthouse to sail around.

## Controls
| | Phone (portrait or landscape) | Laptop |
| --- | --- | --- |
| Sail (joystick) | Thumb stick: up is ahead, down is astern | WASD or arrow keys |
| Sail (ship's wheel) | Turn the wheel, slide the gas/brake lever; both stay where you leave them. Double-tap either one to bring it back to the middle | Drag them, or WASD / arrow keys |
| Change steering | Settings button, top right | Same |
| Horn | Red button | E or Space |
| Look around / zoom | Drag the sea / pinch | Drag / mouse wheel |

## Development
```
npm install
npm run dev      # local server
npm test         # sea, boat and controls
npm run build    # type check and build into dist/
npm run e2e      # plays the build in Chromium as a phone and a laptop (needs Playwright)
```
`src/sim` holds the rules (no graphics), `src/render` the 3D view, `src/ui` the screen layout, `src/audio.ts` the sound.

## Deployment
A push runs `.github/workflows/deploy.yml`: it tests, builds and publishes `dist` to the `gh-pages` branch.
Switch it on once under Settings → Pages → Deploy from a branch → `gh-pages` / `(root)`.
Raise `version` in `package.json` with each release: open pages then offer a refresh.
