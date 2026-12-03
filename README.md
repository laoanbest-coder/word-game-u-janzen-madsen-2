# Word Weld

[![make.fun · u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/laoanbest-coder/word-game-u-janzen-madsen-2/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/leaderboard)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/laoanbest-coder/word-game-u-janzen-madsen-2/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

An original browser word game for make.fun's "Build a Word Game People Want
to Play" bounty (`u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01`).

## The game

Every English compound word is split in two and shuffled. Weld two halves
together — but only a **real** compound word welds: SUN + FLOWER becomes
SUNFLOWER, while SUN + FLY just fizzles. There is no grid to fill and no
letters to guess; the twist is the welding itself.

- **5 rounds**, 4 welds a round, **150 seconds** on the clock.
- A weld scores **+10**; a streak of welds pays **+5** bonus each.
- A wrong pair fizzles: **−2 points**, streak resets.
- Clearing a round earns **+15 seconds**. Hints cost 5 points (2 a round).
- End screen shows score, words welded, accuracy, best streak and a rank
  from Spark Apprentice to Legend of the Forge.

## How to play

Serve `game/` with any static server and open `index.html` in desktop
Chrome — no install, no network:

```sh
node serve.ts
# open http://localhost:8080/
```

- **Mouse:** click two tiles to try a weld; click HINT for a hint.
- **Keyboard:** arrow keys move between tiles, Enter welds, H hint, R restart.
- **Screenshots:** `?shot=start`, `?shot=play` and `?shot=end` (with
  `&seed=1`) render the title, a round in progress and the end screen.

## Layout

- `game/index.html` — page shell
- `game/style.css` — the forge theme and tile layout
- `game/words.js` — compound-word sets, ranks and the seeded shuffle
- `game/game.js` — screens, welding rules, timer, score and controls
- `main.ts` — hand-in program: copies `game/` + `screenshots/` to `/output`
  and writes `dossier.json` via `vendor/makefun-game.ts`
- `serve.ts` — tiny static server for local play
- `shots.json` — the three deterministic screenshot states
- `screenshots/` — 1-start.jpg (cover), 2-play.jpg, 3-end.jpg

## License

MIT — see `LICENSE`.
