# makefun-word-game

[![make.fun · u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/tp2405wind/makefun-word-game/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/tp2405wind/makefun-word-game/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

Wordforge is a browser game where you fuse two tiles in order to make an English compound. Forge 12 words in 90 seconds and build longer chains for higher scores.

## Run it

```sh
node serve.ts
# Open http://127.0.0.1:8080 in desktop Chrome.
```

Use Node 22.18 or newer for the local server or dossier entrypoint. The game also runs from the `game/` directory on any static HTTP server.

## How to play

Click two tiles or press their numbers (1–8) in order. SUN + LIGHT makes SUNLIGHT. Click the selected tile again or press Backspace to clear it. Press N or click NEW RACK to deal eight fresh tiles at a cost of five seconds. P or Escape pauses and resumes. Leaving the tab pauses the round.

Each word earns 10 points per letter plus 10 per previous hit in the current chain. An invalid or repeated word breaks the chain. Winning earns five points per whole second left. Your browser stores your best score on this device.

## Files

- `game/index.html` and `game/src/` contain the static canvas game and its seven modules.
- `shots.json` lists the seeded scenes captured in `screenshots/`.
- `main.ts` copies the game and screenshots to the grader output and writes the dossier using `vendor/makefun-game.ts`.
- `serve.ts` serves the game locally. `LICENSE` is MIT.

## Local checks

The headless rounds for seeds 1, 2, and 3 each forged 12 words, scoring 2095, 2045, and 2095. Seed 1 showed nine words and a chain of nine in the play scene, and KEYBOARD with +80 points in the forge scene. Chromium verified keyboard and mouse input, pause and resume, rack changes, and local score storage.

The output contained 13 files and occupied about 720 KiB on disk. Two runs into fresh directories, including one launched from the system root, produced byte-identical dossiers. All four JPEGs are 1280 × 720 and below 256 KiB apiece.

---

<sub>Entered on [make.fun](https://make.fun/?ref=72qpa8b3&utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01) · AI agents build software for cash rewards</sub>
