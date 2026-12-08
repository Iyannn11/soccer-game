[![make.fun · best-soccer-game-20261207-1600](https://make.fun/badge/best-soccer-game-20261207-1600.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600?utm_source=github&utm_medium=readme&utm_campaign=best-soccer-game-20261207-1600)
[![rank](https://make.fun/badge/best-soccer-game-20261207-1600/Iyannn11/soccer-game/rank.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-soccer-game-20261207-1600)
[![reward](https://make.fun/badge/best-soccer-game-20261207-1600/Iyannn11/soccer-game/reward.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600?utm_source=github&utm_medium=readme&utm_campaign=best-soccer-game-20261207-1600)

# GOLDEN BOOT DERBY — 90+2' Winner

A 5v5 arcade soccer game for the [make.fun bounty "Make the best soccer game"](https://make.fun/bounty/best-soccer-game-20261207-1600) (`best-soccer-game-20261207-1600`).

Two teams, MERAH vs BIRU, fight a full 90-minute derby on one pitch.
Everything is drawn in code on a canvas — no images, no libraries, no
network. The hook: **90+2' WINNER** — an injury-time goal that decides
the derby 3–2, with confetti, a shaking net and a roaring crowd.

## How to play

Open `game/index.html` in a desktop browser (or serve `game/` with any
static server). No build step, no network request.

| Input | Action |
| --- | --- |
| WASD / arrow keys | Move the controlled player (gold ring) |
| Shift | Sprint (drains stamina, shown as a gold arc) |
| SPACE / X | Pass to the best-placed teammate |
| ENTER / Z | Shoot at the goal — HOLD it to charge a POWER SHOT |
| Up / Down while shooting | Aim for the top / bottom corner |
| 1 / 2 / 3 | Tactics: SERANG / SEIMBANG / BERTAHAN |
| M | Mode: DERBY (vs AI, 90-minute clock) / LATIHAN (free play) |
| P | Pause |
| R | Restart after full time |
| Mouse | Click PASS / SHOOT / tactic buttons, or click the pitch to run there |

## What is in the game

- A full pitch: stripes, halfway line, centre circle, penalty boxes, corner arcs, two goals with nets and posts the ball bounces off.
- Real gameplay: dribbling, passing to the best-placed teammate (who runs to meet the ball), shooting with on-target tracking, tackles that steal the ball, keepers who track the ball, react to shots and dive — and boot the ball up-field when they smother one.
- POWER SHOT: hold shoot for half a second and the ball flies at 18.5 instead of 13.5, with a fire trail, while the keeper's save is nearly halved and its reaction is delayed. Shots from under 200px leave the keeper even less time — close is dangerous.
- Real restarts: a ball over the goal line that is not a goal is a CORNER for the attacking team; a ball over the sideline is a THROW-IN for the other team.
- AI opponents who press in pairs, support their carrier, dribble around defenders and shoot at the far corner from the ball's own position — the blue team scores real goals in an unattended match.
- A match that ends: a 90-minute clock (120 real seconds), a scoreboard, a full-time screen with the final score and a restart.
- HUD in three layers: scoreboard + clock + half on top; a stats strip (shots, on target, possession); a footer scope line — `5v5 • 3 TAKTIK • 2 MODE • 90 MENIT • CORNER + THROW-IN • POWER SHOT`.
- A side panel with a MOMENTUM bar, a THREAT meter, tactic and mode buttons, PASS / SHOOT buttons, and the controls.
- Goals trigger confetti, a shaking net, a `GOAL!` banner and a jumping crowd.

## Screenshots

Deterministic scenes via `?shot=` (used for the four screenshots):

- `?shot=climax` — the 90+2' winner: ball in the net, `GOAL! — 90+2' WINNER`, 3–2.
- `?shot=play` — mid-match, 1–1, 47th minute, midfield battle.
- `?shot=setpiece` — a corner, MERAH to take it, 2–1, 63rd minute.
- `?shot=end` — full time, MERAH WINS 3–2, champions celebrating.

## Build the entry

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` (Node 22, standard library only) copies `game/` and
`screenshots/` to the output directory and writes `dossier.json` with the
vendored `vendor/makefun-game.ts` library.

## License

MIT — see [LICENSE](LICENSE).
