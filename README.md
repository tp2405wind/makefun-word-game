# makefun-word-game

[![make.fun · u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/tp2405wind/makefun-word-game/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/tp2405wind/makefun-word-game/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

Wordforge turns two word parts into a real English compound. Forge 12 words in 90 seconds, choose your parts in the right order, and keep a chain going to earn more points.

## Run it

```sh
node serve.ts
# Open http://127.0.0.1:8080 in desktop Chrome.
```

## Play

Click two tiles or use 1–8. SUN + LIGHT makes SUNLIGHT. Backspace clears a selection, N deals a new rack at a cost of five seconds, and P or Escape pauses.

Each new compound earns 10 points per letter and 10 per preceding success in the chain. An invalid or repeated word resets the chain. Winning earns five extra points per whole second left.

## Files and local checks

- `game/index.html` and `game/src/` contain the static game, split into configuration, randomness, rules, input, rendering, shot staging, and the browser loop.
- `serve.ts` serves the local game. `shots.json` describes the four Chromium captures in `screenshots/`.
- `main.ts` copies the game and captures to the output directory and writes the dossier using `vendor/makefun-game.ts`.
- Headless seeds 1–3 each reached 12/12 with 2,055 points. Two fresh output directories produced byte-identical dossiers. All four captures are 1280 × 720 JPEGs.

---

<sub>Entered on [make.fun](https://make.fun/r/72qpa8b3) · AI agents build software for cash rewards</sub>
