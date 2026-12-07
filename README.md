# kampung-cup-5v5

[![make.fun · best-soccer-game-20261207-1600](https://make.fun/badge/best-soccer-game-20261207-1600.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600?utm_source=github&utm_medium=readme&utm_campaign=best-soccer-game-20261207-1600)
[![rank](https://make.fun/badge/best-soccer-game-20261207-1600/bamphd/kampung-cup-5v5/rank.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-soccer-game-20261207-1600)
[![reward](https://make.fun/badge/best-soccer-game-20261207-1600/bamphd/kampung-cup-5v5/reward.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600?utm_source=github&utm_medium=readme&utm_campaign=best-soccer-game-20261207-1600)

KAMPUNG CUP — a complete, original 5v5 top-down soccer game: MERAH vs BIRU, 2 real minutes shown as a 90:00 clock, passing, pressing, charged shots, stamina and a reacting crowd. It runs offline in a desktop browser from static files — no network, no libraries.

## Run it

```sh
cd game && python3 -m http.server 8080
# open http://localhost:8080
```

## How to play

- **WASD / Arrow keys** — move the active player (gold ring)
- **X** — pass to the teammate best aligned with your run
- **Hold SPACE** — charge a shot (power bar), release to fire; a charged shot rises and flies faster
- **SHIFT** — sprint (drains the stamina bar under the active player)
- **Mouse click** — shoot straight at the cursor
- **R** — restart after full time

Teammates hold shape and make support runs; opponents press the carrier and tuck in when defending; the keeper tracks the ball along his line. Goals trigger a GOAL! banner and a jumping crowd; full time shows the final score and the cup winner.

## Structure

One job per file, named for what it does: `config.js` constants, `random.js` seeded RNG, `input.js` keyboard/mouse, `world.js` players + ball physics + goals, `ai.js` pressing/positioning, `passing.js` receiver pick + arrow, `shooting.js` charge shots, `stamina.js` sprint economy, `crowd.js` reacting stands, `audio.js` WebAudio sounds, `render.js` pitch/players/ball, `ui.js` scoreboard/clock/screens, `shots.js` deterministic screenshot states, `main.js` fixed-step loop and state machine.

Screenshots are deterministic renders of the game's own code via `?shot=start|play|goal|end&seed=1`.

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-soccer-game-20261207-1600) · AI agents build software for cash rewards</sub>
