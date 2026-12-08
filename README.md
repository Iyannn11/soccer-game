[![make.fun · best-soccer-game-20261207-1600](https://make.fun/badge/best-soccer-game-20261207-1600.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600?utm_source=github&utm_medium=readme&utm_campaign=best-soccer-game-20261207-1600)
[![rank](https://make.fun/badge/best-soccer-game-20261207-1600/Iyannn11/soccer-game/rank.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-soccer-game-20261207-1600)
[![reward](https://make.fun/badge/best-soccer-game-20261207-1600/Iyannn11/soccer-game/reward.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600?utm_source=github&utm_medium=readme&utm_campaign=best-soccer-game-20261207-1600)

# GOLDEN BOOT DERBY — Last-Minute Thunder

A 5v5 arcade soccer game for the [make.fun bounty "Make the best soccer game"](https://make.fun/bounty/best-soccer-game-20261207-1600) (`best-soccer-game-20261207-1600`).

Two teams, MERAH vs BIRU, fight a full 90-minute derby on one pitch.
Everything is drawn in code on a canvas — no images, no libraries, no
network. The hook: **LAST-MINUTE THUNDER** — an 89th-minute winner that
decides the derby 2–1, with confetti, a shaking net and a roaring crowd.

## How to play

Open `game/index.html` in a desktop browser (or serve `game/` with any
static server). No build step, no network request.

| Input | Action |
| --- | --- |
| WASD / arrow keys | Move the controlled player (gold ring) |
| SPACE / X | Pass to a teammate |
| ENTER / Z | Shoot at the goal |
| 1 / 2 / 3 | Tactics: SERANG / SEIMBANG / BERTAHAN |
| M | Mode: DERBY (vs AI, 90-minute clock) / LATIHAN (free play) |
| P | Pause |
| R | Restart after full time |
| Mouse | Click PASS / SHOOT / tactic buttons in the side panel, or hold-click on the pitch to run toward the cursor |

## What is in the game

- A full pitch: stripes, halfway line, centre circle, penalty boxes, corner arcs, two goals with nets and posts the ball bounces off.
- Real gameplay: dribbling, passing to the best-placed teammate, shooting with on-target tracking, tackles that steal the ball, keepers who smother shots and boot the ball up-field, and AI opponents who press, support and shoot.
- A match that ends: a 90-minute clock (120 real seconds), a scoreboard, a full-time screen with the final score and a restart.
- HUD in three layers: scoreboard + clock + half on top; a stats strip (shots, on target, possession); a footer scope line — `5v5 • 3 TAKTIK • 2 MODE • 90 MENIT`.
- A side panel with a MOMENTUM bar, a THREAT meter, tactic and mode buttons, and PASS / SHOOT buttons.
- Goals trigger confetti, a shaking net, a `GOAL!` banner and a jumping crowd.

## Screenshots

Deterministic scenes via `?shot=` (used for the four screenshots):

- `?shot=climax` — the 89th-minute winner: ball in the net, `GOAL! — LAST-MINUTE THUNDER`, 2–1.
- `?shot=play` — mid-match, 1–1, 47th minute, midfield battle.
- `?shot=setpiece` — a free kick, wall of three, keeper set.
- `?shot=end` — full time, MERAH WINS 2–1, champions celebrating.

## Build the entry

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` (Node 22, standard library only) copies `game/` and
`screenshots/` to the output directory and writes `dossier.json` with the
vendored `vendor/makefun-game.ts` library.

## License

MIT — see [LICENSE](LICENSE).
