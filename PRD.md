# 3D co-op open-world web game PRD

Dec 31, 2026

## Summary

**Harbour Lights** (working title) is a 3D co-op game for one to four friends, played in a browser on a phone held upright or on a laptop. The crew runs one small salvage boat in a dark, storm-broken archipelago. They take short jobs, earn better gear and relight the lighthouses one by one.

The game rests on three promises:

- **A job fits a coffee break.** Every job shows its length up front: from 3–5 to 10–15 minutes.
- **Every job leaves a mark.** Repaired harbours stay repaired, and a relit lighthouse shines across the sea for good.
- **A career lasts most of a year.** Climbing from Deckhand to Harbourmaster takes about 100 hours, or roughly 10 months at 20 minutes a day.

The sea setting is deliberate. Water between islands lets a phone load one island at a time, a boat gives each friend a job to do, and lights on the horizon always show where to go next.

It will be published on GitHub Pages from a `gh-pages` branch, the same way as [Rooftop Acres](https://github.com/DarshNiak/RooftopAcres).

## Goals and success metrics

The game succeeds if friends come back by choice, week after week, and feel good when they stop. The targets below are starting guesses, to be checked with a playtest group of eight friends over four weeks.

| Goal | Measure | Target |
| --- | --- | --- |
| Fun starts fast | First-time players who finish a job within 5 minutes of opening the link | 7 of 8 |
| Sessions stay small | Median session length | 10–25 minutes |
| Players return | Testers still playing without a reminder in week 4 | 5 of 8 |
| Co-op is the draw | Play time spent with at least one friend online | 50% or more |
| Careers progress | Testers who reach Skipper (about 6 hours) by week 4 | 5 of 8 |
| Stopping feels fine | Testers who agree “I can stop when I want to” | 8 of 8 |

**Not in scope:** real-money purchases, ads, public matchmaking, player-versus-player combat, text chat with strangers and native app-store builds.

## World and core loop

The world is one continuous stretch of sea, about 4 × 4 km, with 24 dark lighthouses and 43 islands in home waters and five regions around them, plus one uncharted region. Players can sail anywhere their boat can survive. Fog and rough water, not locked doors, mark what is still too hard.

```mermaid
flowchart LR
  pick["Pick a job<br/>length shown up front"] --> sail["Sail out"] --> work["Do the work<br/>steer, haul, repair, signal"]
  work --> paid["Get paid at the quay<br/>coins, XP, one find"]
  paid --> improve["Improve<br/>skills and shared boat"] --> world["The world changes<br/>repairs stay, lights open water"] --> pick
  paid --> stop["Stop for today<br/>saved, nothing decays"]
```

### Job types

| Job | What the crew does | Length |
| --- | --- | --- |
| Courier run | Load cargo, keep it dry, deliver it whole | 3–5 min |
| Harbour repair | Patch pipes, re-wire lamps, rebuild a pier | 3–5 min |
| Salvage | Find a wreck, winch the load aboard, balance the boat | 8–12 min |
| Rescue | Reach a stranded boat before the weather turns, then tow it home | 5–8 min |
| Storm run | Cross a region in heavy seas with every hand busy | 6–15 min |
| Relight | The last step of a lighthouse: climb it, fix the lens, light it | 5–10 min |

Jobs are assembled from a place, a task, the weather and a twist, such as a leaking hull or a cargo of nervous goats. A crew can leave mid-job, and the job waits at its last checkpoint.

### What makes it an open world

- **Free sailing.** Drift bottles, wrecks, caves and odd islanders reward players who ignore the job board.
- **A living sea.** Day, night, tides and weather change the same route from one evening to the next.
- **Permanent light.** Each relit lighthouse clears its fog, calms its water and can be seen from any open sea at night.

## Platforms and controls

The game runs on phones and laptops from the same link, and friends on either can share a boat. Phone screens are designed for portrait first. Landscape also works, but is never required.

| | Phone, portrait | Laptop |
| --- | --- | --- |
| Move and steer: joystick (default) | Thumb joystick, bottom left | WASD or arrow keys |
| Move and steer: ship’s wheel (option) | Wheel with two turns each way, rudder bar below it, gas and brake lever on the right. A double tap returns either one to the middle at a steady speed | The same, by dragging or with the keys |
| Act | One large button, bottom right, that changes with what is nearby | E |
| Horn, or leave the crane | Small button above it | Q |
| Look around | Drag the upper part of the screen | Drag with the mouse |
| Zoom | Pinch | Mouse wheel |
| Job card | Slim strip at the top, tap to open | Panel at the side |
| Menus | Sheets that slide up from the bottom | Centred windows |

- **Camera.** In portrait it sits higher and further back, so the deck, the load and the water ahead all fit in a narrow view.
- **Thumb reach.** Every control used during a job sits in the lower 40% of the screen. The middle stays clear.
- **Short work, two thumbs.** No station needs more than two controls at a time.
- **Rotation.** Turning the phone changes the layout at once, without pausing the job.
- **Home screen.** The game can be installed on a phone and opens full screen in portrait.

## Reward design

Rewards land on six rhythms at once, so something small is always close and something big is always visible. The strongest pull comes from anticipation and pleasant surprise, so the next reward is shown before it is earned.

| Rhythm | Reward | How it feels |
| --- | --- | --- |
| Every few seconds | Physical feedback | Rope creaks, a crate thunks on deck, a bolt clicks home, the phone buzzes |
| Every 1–2 minutes | A step completed | A chime that rises with each step in a row, and a ticked line on the job card |
| Every job | Coins, XP and one find | The crew opens the find together on the quay |
| About every hour | A skill point | A new move or tool that changes the next job |
| About every 4 hours | A lighthouse | The beam sweeps out, the fog rolls back and new islands appear |
| Every few weeks | A new rank | A new uniform, a new class of boat and a harbour party |

### Surprise finds

Each job gives one find. Finds are cosmetic or decorative and never make a player stronger.

| Rarity | Chance | Examples |
| --- | --- | --- |
| Common | 70% | Paint colours, deck plants, flags |
| Uncommon | 22% | Horn sounds, hats, figureheads |
| Rare | 7% | Boat skins, a ship’s cat |
| Legendary | 1% | A glowing hull, a pet whale that follows the boat |

- The odds are shown in the game.
- A Rare or better is guaranteed by the tenth job without one.
- Duplicates never drop until a rarity is fully collected.
- Finds can be given to friends, and can never be bought.

### Limits that keep it healthy

The game should be hard to put down because it is good, not because leaving hurts. These are requirements, not suggestions:

- **No loss for being away.** Nothing decays, expires or gets raided, and there are no login streaks.
- **A clear end to every job.** The quay screen offers “Stop here” at the same size as “Next job”.
- **No autoplay.** The next job never starts by itself.
- **A gentle nudge.** After 90 minutes, the harbour bell suggests a break. Players can change or switch off the time.
- **No nagging.** The game sends no push notifications unless a player turns them on.

## Career progression

A career has eight ranks and takes about 100 hours. Ranks come quickly at first: a new player is promoted in the first half hour, and again by the second hour.

| Rank | Total XP | About | Opens |
| --- | --- | --- | --- |
| Deckhand | 0 | Start | Courier runs, repairs, salvage |
| Bosun’s Mate | 200 | 0.5 h | Big wrecks, a mate’s cap |
| Bosun | 900 | 2 h | Relight jobs |
| Skipper | 2,700 | 6 h | Tugboat, rescue jobs, second region |
| Salvor | 6,750 | 15 h | Deep wrecks, crane, storm runs |
| Captain | 13,500 | 30 h | Cutter, two jobs in one trip |
| Master | 27,000 | 60 h | Icebreaker, frozen north region |
| Harbourmaster | 45,000 | 100 h | Your own harbour, uncharted waters |

Jobs pay about 10 XP a minute, so a player who works three-quarters of the time earns about 450 XP an hour. These numbers live in one data file and will be tuned in playtests.

### What a player builds

- **Skills.** One point per 500 XP, or 90 by the top rank, spread over three tracks: Helm, Deck and Engine. Points can be moved for free at any time.
- **Gear.** Each player owns their tools and uniform and takes them to any crew.
- **The boat.** The crew shares one boat and pays for hulls, engines and cranes from a shared purse.
- **The harbour.** Repairs bring islanders home, who open a café, a workshop and a music hall.

### After Harbourmaster

Uncharted waters create new islands from a seed that friends can share. Top-rank players can also mentor newer crewmates for a bonus that both receive.

## Co-op

Up to four friends sail together, from a crew of up to eight. A friend joins with a five-character code or a link, and lands on the deck even if a job is under way.

| Station | Does | Needs a friend to |
| --- | --- | --- |
| Helm | Steers and holds the boat steady | Call out rocks and waves |
| Winch | Lifts and swings cargo | Guide the load and balance the deck |
| Engine | Manages power and fixes leaks | Slow down before it overheats |
| Lamp | Lights the way and signals ships | Steer where the beam points |

- **Swap at any time.** Stations are places on the boat, not classes. Walk up and take over.
- **Solo works.** With fewer players, a deck robot covers one station slowly. Job sizes scale to the crew.
- **Ranks never split friends.** Anyone can join any job. A Deckhand on a Captain’s job earns full pay, and the crew’s best boat is open to everyone.
- **Rewards are never contested.** Each player gets their own XP and find.
- **Failure is funny.** A dropped piano or a soaked goat costs a little pay, and nobody loses progress.
- **Friends leave traces.** The harbour logbook shows what others did, and players can leave a thank-you or a gift.
- **Talking.** The game has pings and emotes. Voice is left to the call friends already use.

## Requirements

The Must rows make up the first public release: one region, four lighthouses and the climb to Skipper.

| ID | Requirement | Done when | Priority |
| --- | --- | --- | --- |
| R1 | Instant start | A returning player controls their character within 10 seconds of opening the page | Must |
| R2 | Controls | Every job can be finished on a phone in portrait without rotating it, and on a laptop with keyboard and mouse | Must |
| R3 | Sailing | The boat rides waves, carries walking players and tips under a badly placed load | Must |
| R4 | Job board | Three or more jobs are always on offer, with at least one of 3–5 minutes | Must |
| R5 | Four job types | Courier, repair, salvage and relight can each be finished alone and by four players | Must |
| R6 | Live co-op | Four devices finish a job together on home Wi-Fi and on mobile data | Must |
| R7 | Saves | Closing the tab at any moment loses at most 30 seconds of play | Must |
| R8 | Career | XP, ranks, skills and finds follow the player into any crew | Must |
| R9 | Healthy limits | Every limit in Reward design is in place and covered by a test | Must |
| R10 | Host handover | When the host leaves, play resumes on another device within 10 seconds (built early, in M2) | Should |
| R11 | Cloud save | A player signs in on a second device and finds the same career and crew | Should |
| R12 | Comfort settings | Text size, reduced motion, colour-blind palettes, one-handed mode, separate volume sliders | Should |
| R13 | Rescue, storm runs and six regions | All 24 lighthouses can be relit in one crew’s world | Should |
| R14 | Uncharted waters | Two crews that enter the same seed get the same islands | Could |
| R15 | Photo album | A photo of each relit lighthouse is saved with the names of the crew | Could |

## Technical design

The game is a static site with no server of its own. It uses the stack that already works in Rooftop Acres: TypeScript, three.js, Vite, Trystero for peer-to-peer links and Firebase for cloud saves.

```mermaid
flowchart TB
  main["main branch"] --> action["GitHub Action<br/>test, then build"] --> pages["gh-pages branch"]
  pages --> host["Host: one player's browser<br/>decides jobs, cargo, weather, pay"]
  pages --> guests["Guests: up to three browsers<br/>predict own movement, ready to take over"]
  host <-->|"WebRTC, 10 updates/s"| guests
  host --> relays["Public Nostr relays<br/>only introduce the players"]
  guests --> relays
  host <-->|"crew's world and own career"| fb["Firebase: sign-in and Firestore"]
  guests <-->|"own career"| fb
```

### Key decisions

- **The host decides, others predict.** Rooftop Acres runs the same simulation in lockstep on every device. Waves and swinging cargo are hard to keep identical that way, so here the host sends the result ten times a second. Every device runs the same rules a moment ahead with its own buttons, so steering and walking feel instant.
- **One host per crew at a time.** The host holds a short lease in Firestore, so two friends cannot save conflicting versions of the world.
- **Offline play is for solo worlds.** A shared world needs a connection to open.
- **No downloaded art or sound.** Models are built in code and sound is synthesised, as in Rooftop Acres.
- **Islands load by distance.** Far islands are simple silhouettes with a light.

### Performance budget

| Measure | Budget |
| --- | --- |
| First load, compressed | Under 600 KB (Rooftop Acres ships about 460 KB of JavaScript) |
| Frame rate on a mid-range phone | 60 fps target, 30 fps floor |
| Triangles in view | Under 300,000 |
| Draw calls | Under 150 |
| Memory on a phone | Under 250 MB |

### Deployment on GitHub Pages

Publishing copies the [Rooftop Acres workflow](https://github.com/DarshNiak/RooftopAcres/blob/main/.github/workflows/deploy.yml). The game will be served at `https://darshniak.github.io/S3/`.

1. A push to `main` starts the GitHub Action, which runs `npm ci`, `npm test` and `npm run build`.
2. The Action adds `.nojekyll` to `dist` and force-pushes it to `gh-pages` as a single commit.
3. GitHub Pages serves the root of `gh-pages`. This is switched on once, after the first deploy, under Settings → Pages → Deploy from a branch.
4. The page checks `version.json` and offers a refresh when a new version is live. Crews must all run the same version.

To roll back, revert the commit on `main`. The deploy branch keeps no history.

### Limits that come with this hosting

- **Shared browser storage.** Every game on `darshniak.github.io` shares one storage area. In Rooftop Acres, “Clear cache & restart” removes the offline files of every game there, and “Erase everything” deletes all their local saves. Fix that [reset code](https://github.com/DarshNiak/RooftopAcres/blob/main/src/fresh.ts) before launch, and prefix every Harbour Lights storage name with `harbour-lights`.
- **Some networks block direct links.** Rooftop Acres has no relay fallback, so players on strict networks may fail to connect. Harbour Lights needs a clear error message and a decision on a paid relay.
- **Usage caps.** GitHub Pages allows sites up to 1 GB, with a soft limit of 100 GB of traffic a month ([GitHub Pages limits](https://github.com/github/docs/blob/main/content/pages/getting-started-with-github-pages/github-pages-limits.md)). At 600 KB per first load, that is roughly 160,000 first visits. Firestore’s free tier allows 1 GiB of data, 50,000 reads and 20,000 writes a day ([Firestore quotas](https://firebase.google.com/docs/firestore/quotas)). A full crew needs about 70 writes an hour, so that covers roughly 280 crew-hours a day.
- **Not for selling.** The same page rules out using Pages to run an online business, which fits a game with no purchases.

## Milestones

Each milestone ends in a build on GitHub Pages that friends can open and play. The biggest unknown is whether working a boat together is fun, so that is tested before any career system is built.

| Milestone | Adds | Move on when |
| --- | --- | --- |
| M0 Live page | Project setup, deploy workflow, an empty sea with one boat | The boat can be steered from the live page on a phone in portrait and on a laptop |
| M1 Boat toy | Waves, walking on deck, helm, winch, one salvage job | A tester plays the job again without being asked |
| M2 Together | Join codes, up to four players, stations, pings, host handover | Two friends on different networks finish the job and want another |
| M3 First hour | Job board, courier and repair jobs, pay, finds, first two ranks, saves | 7 of 8 testers finish a job within 5 minutes |
| M4 First region | Four lighthouses, salvage and relight jobs, ranks up to Skipper, skills, harbour repairs, healthy limits | Every Must requirement passes |
| M5 Anywhere | Sign-in, cloud saves, comfort settings | A career moves between two devices with nothing lost |
| M6 Full sea | Six regions, rescue and storm runs, all eight ranks, uncharted waters | The four-week playtest meets its targets |

## Risks

| Risk | Response |
| --- | --- |
| Boat physics feel bad over the network | The helm player’s device steers locally. If M2 still feels poor, make waves gentler before adding content. |
| Jobs feel repetitive | Test ten jobs in a row at M3. Add twists before adding new islands. |
| The world is too big to fill | Release one region at M4 and add others only when it holds up. |
| Phones overheat or drop frames | Test on a real mid-range phone at every milestone, and lower quality automatically. |
| Free cloud limits are reached | Save at the end of each job and at most every two minutes in between. Local copies cover the gaps. |

## Open questions

- [ ] Is Harbour Lights the right name, and is it free to use?
- [ ] Is the audience only friends, or also the public? Public play needs moderation and more hosting capacity.
- [ ] Will players be under 13? That affects sign-in and what data can be stored.
- [ ] Should the game pay for a relay so players on strict networks can connect?
- [ ] Should it use its own Firebase project? Keeping it apart from Rooftop Acres is the safer default.
