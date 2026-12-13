# Lantern Tide 🏮🎣

[![make.fun · best-fishing-game-20261213-1200](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![rank](https://make.fun/badge/best-fishing-game-20261213-1200/pasukangaming/best-fishing-game-20261213/rank.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![reward](https://make.fun/badge/best-fishing-game-20261213-1200/pasukangaming/best-fishing-game-20261213/reward.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)

An original **fishing game** for the make.fun bounty
["Make the best fishing game"](https://make.fun/bounty/best-fishing-game-20261213-1200).

A dusk fishing day on three waters — Reed Shallows, the Old Pier and the
Moonlit Deep. Charge a cast into far water, **read the bobber** (a nibble is
a lie, a plunge is the truth), strike in the bite window, then work the
**line tension**: reel in the green, give line when the fish telegraphs a
surge, and never let it go slack. Fourteen species keep their own hours and
spots — Ember Perch only at dawn, the Abyss Lanternfish and Silver Leviathan
only in deep night water — and bait, cast distance and gear (rod, line,
reel) all bend the odds. Every catch is weighed, sold and written into the
catch log that shows what the day was worth, against a 300-coin day goal.

## Play

Static files, no build step, no network:

```sh
node serve.ts          # serves game/ on http://localhost:8080
```

- **Hold Space / mouse** — charge the cast, release to throw; hold to reel.
- **Tap Space / click** — hook the instant the bobber plunges.
- **1 · 2 · 3** — change spot. **B** — cycle bait. **M** — mute.
- Time passes with every cast: dawn, day, dusk and night each wake
  different fish, and the sky, water and lanterns follow the hour.

## Structure

- `game/index.html` + `game/styles.css` — page shell, HUD, log/shop panels.
- `game/src/species.js` — 14 fish (look, fight, hours, value), spots, bait, gear.
- `game/src/fishing.js` — cast, bite-reading and the tension/reel fight rules.
- `game/src/render.js` — canvas painting: sky by the hour, three waters,
  angler and lantern, line under tension, species-shaped fish.
- `game/src/audio.js` — WebAudio synth splashes, reel clicks, catch chime.
- `game/src/main.js` — game state, input, shop/log, the loop.
- `game/src/shots.js` — deterministic screenshot scenes (`?shot=cover` etc.).
- `main.ts` — hands the entry in: copies `game/` + `screenshots/` to
  `/output` and writes `dossier.json` via `vendor/makefun-game.ts`.

Screenshots in `screenshots/` are real renders of the game in a browser.
MIT licensed (see `LICENSE`).
