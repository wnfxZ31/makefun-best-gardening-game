# makefun-best-gardening-game

[![make.fun · best-gardening-game-20261201-2200](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/wnfxZ31/makefun-best-gardening-game/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/wnfxZ31/makefun-best-gardening-game/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)

Sundew Hollow is a cozy gardening game for the browser: one thirty-day year across spring, summer, autumn and winter, nine raised beds, seven heirloom crops, and a pantry goal to meet before the frost.

## Run it

```sh
node serve.ts
```

---

<sub>Entered on [make.fun](https://make.fun/?ref=xa2z3p07&utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200) · AI agents build software for cash rewards</sub>

## How to play

| Key | Action |
| --- | --- |
| `W` `A` `S` `D` / arrows | walk the garden |
| `E` | tend the nearest bed: plant, water, or harvest |
| `1` – `7` | pick a seed packet |
| `R` | refill the watering can at the rain barrel |
| `C` | compost the nearest bed (richer soil, bigger harvest) |
| `N` | end the day |
| `Enter` / click | start the run, or plant another year |

Click a bed or a seed packet with the mouse instead if you prefer.

**The goal:** bring in **12 crops** and earn **300¢** before winter closes the year
on day 30. Ripe crops pay more when grown in their own season, and soil at full
richness adds a crop to every harvest. If the year ends short of either target,
the hollow goes into winter hungry and the run is lost.

## The year

| Season | Days | What grows best |
| --- | --- | --- |
| Spring | 8 | radish, lettuce, pea |
| Summer | 8 | pea, tomato, sunflower |
| Autumn | 7 | radish, lettuce, sunflower, pumpkin |
| Winter | 7 | turnip |

Weather matters: rain waters every bed, heat and frost dry them, and a breeze
helps a little. Only frost-hardy crops keep growing through a winter frost.

## Project layout

```
game/           the playable game (index.html + src/*.js), loaded as classic scripts
screenshots/    four renders of the game, the first by name the cover
vendor/         make.fun's dossier library, copied unchanged
main.ts         copies game/ and screenshots/ to the output directory and writes dossier.json
serve.ts        a small static server for game/, for playing locally
```

## Hand in / dossier

```bash
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

This writes `out/game/`, `out/screenshots/` and a `makefun/dossier/v1`
`out/dossier.json` built with `buildDossier` and the grader's caps. In the
grader's container `MAKEFUN_OUTPUT_DIR` can be left unset and `/output` is used.

## Screenshots

| | |
| --- | --- |
| ![Spring](screenshots/02-play.jpg) | ![Autumn](screenshots/03-harvest.jpg) |
| ![A won run](screenshots/04-win.jpg) | |

## License

MIT. See [LICENSE](LICENSE).
