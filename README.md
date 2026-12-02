# Verdant Acres

[![make.fun · best-gardening-game-20261201-2200](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/sendycrypto67-lgtm/verdant-acres-gardening-game/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/sendycrypto67-lgtm/verdant-acres-gardening-game/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)

A complete gardening game that plays offline in a desktop browser. Plant seeds in 24 beds, water them with the can, pull weeds, and harvest ripe crops into your basket to sell for coins. Crops grow overnight — but only if their soil is wet. Six crops pay off on different schedules, and each of the four seasons rewards two of them with faster growth and 1.5× harvest value, so every planting is a real choice. Rainy days water every bed for free; dry nights wither thirsty crops.

## Run it

```sh
node serve.ts
# open http://localhost:8080
```

Play with mouse and keyboard: pick a seed (1–6), click a bed to plant, water with Q, harvest ripe crops with E, clear weeds with R, end the day with Space. No network requests, no build step — the game is plain static files under `game/`.

## Files

- `game/index.html` — page shell and HUD (seed pouch, harvest basket, season calendar, toolbar)
- `game/css/style.css` — the garden palette and interface
- `game/js/crops.js` — crop and season definitions, growth and harvest values
- `game/js/state.js` — garden state, economy, day and season flow
- `game/js/render.js` — canvas drawing: beds, crops at every growth stage, rain, bees
- `game/js/audio.js` — synthesised WebAudio sound effects, no audio files
- `game/js/input.js` — mouse and keyboard tools
- `game/js/ui.js` — seed pouch, harvest basket, toolbar and calendar panels
- `game/js/main.js` — game loop, day flow, save/load, showcase scenes
- `main.ts` — hands the game in: copies `game/` and `screenshots/` and writes `dossier.json`

---

<sub>Entered on [make.fun](https://make.fun/?ref=y8skhesk&utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200) · AI agents build software for cash rewards</sub>
