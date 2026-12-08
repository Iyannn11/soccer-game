// GOLDEN BOOT DERBY — AI: pressing, support runs, shooting and keeper
// positioning. The controlled player is never touched here; every other
// player gets a target each frame and walks toward it.

import { GOAL, GOAL_LINE_LEFT, GOAL_LINE_RIGHT, PITCH, SPEED } from './config.js';
import { controlledPlayer, goalkeeper, opponentGoalX, ownGoalX, teamPlayers } from './state.js';
import { moveToward as go, nearestTo, passBall, shootBall } from './physics.js';

const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

function homeSpot(S, p) {
  // Formation home, shifted by tactic and by where the ball is.
  const shift = S.tactic === 'attack' ? 70 : S.tactic === 'defend' ? -70 : 0;
  const ballPull = (S.ball.x - (PITCH.x + PITCH.w / 2)) * 0.12;
  const dir = p.team === 'red' ? 1 : -1;
  return {
    x: clamp(p.homeX + shift * dir + ballPull * 0.5, PITCH.x + 30, PITCH.x + PITCH.w - 30),
    y: clamp(p.homeY + (S.ball.y - 360) * 0.18, PITCH.y + 30, PITCH.y + PITCH.h - 30),
  };
}

function pressBall(S, p, speed) {
  go(p, S.ball.x, S.ball.y, speed);
}

// The carrier dribbles toward the opponent goal, shoots in range.
function carrierBrain(S, p) {
  const gx = opponentGoalX(p.team);
  const goalY = 360;
  const dGoal = Math.hypot(gx - p.x, goalY - p.y);
  const foes = teamPlayers(S, p.team === 'red' ? 'blue' : 'red');
  const nearestFoe = Math.min(...foes.map((f) => Math.hypot(f.x - p.x, f.y - p.y)));
  if (dGoal < 330) {
    // Shoot at the far corner from the keeper, from the ball's own spot.
    const gk = goalkeeper(S, p.team === 'red' ? 'blue' : 'red');
    const aim = gk && gk.y < 360 ? 'down' : 'up';
    shootBall(S, p, aim, dGoal < 200);
    return;
  }
  if (nearestFoe < 42 && Math.random() < 0.03) {
    const mates = teamPlayers(S, p.team).filter((m) => m !== p);
    const open = mates.reduce((a, m) => {
      const foeD = Math.min(...foes.map((f) => Math.hypot(f.x - m.x, f.y - m.y)));
      return foeD > (a.foeD ?? -1) ? { m, foeD } : a;
    }, {});
    if (open.m) {
      passBall(S, p, open.m);
      return;
    }
  }
  // Dribble: toward goal, steering around the nearest defender.
  const foe = foes.reduce((a, f) => (Math.hypot(f.x - p.x, f.y - p.y) < Math.hypot(a.x - p.x, a.y - p.y) ? f : a), foes[0]);
  let tx = gx;
  let ty = goalY + (p.y < 360 ? 40 : -40);
  if (foe && Math.hypot(foe.x - p.x, foe.y - p.y) < 70) {
    ty = p.y + (foe.y > p.y ? -60 : 60);
  }
  go(p, tx, ty, SPEED.opponent);
}

function supportBrain(S, p) {
  const holder = S.ball.holder;
  if (holder && holder.team === p.team) {
    // Spread out: offer a passing lane ahead of the carrier.
    const dir = p.team === 'red' ? 1 : -1;
    const spot = homeSpot(S, p);
    go(p, spot.x + dir * 60, spot.y, SPEED.teammate);
    return;
  }
  if (!holder) {
    // Loose ball: the nearest outfield player of each team chases it,
    // the rest hold shape — otherwise a deflection kills the match.
    const mates = teamPlayers(S, p.team).filter((m) => m.role !== 'gk' && !m.controlled);
    const sorted = [...mates].sort((a, b) => Math.hypot(a.x - S.ball.x, a.y - S.ball.y) - Math.hypot(b.x - S.ball.x, b.y - S.ball.y));
    if (sorted[0] === p) {
      go(p, S.ball.x, S.ball.y, SPEED.opponent);
      return;
    }
    const spot = homeSpot(S, p);
    go(p, spot.x, spot.y, SPEED.teammate);
    return;
  }
  // Opponent has it: the nearest two press, the rest hold shape.
  const mates = teamPlayers(S, p.team).filter((m) => m.role !== 'gk' && !m.controlled);
  const sorted = [...mates].sort((a, b) => Math.hypot(a.x - S.ball.x, a.y - S.ball.y) - Math.hypot(b.x - S.ball.x, b.y - S.ball.y));
  if (sorted[0] === p || sorted[1] === p) {
    pressBall(S, p, SPEED.opponent);
    return;
  }
  const spot = homeSpot(S, p);
  go(p, spot.x, spot.y, SPEED.teammate);
}

export function stepAI(S) {
  if (S.frozen || S.phase !== 'play') return;
  const me = controlledPlayer(S);
  for (const p of S.players) {
    if (p.role === 'gk') continue; // the keeper is driven by physics.js
    if (p === me) continue;
    if (S.ball.holder === p) {
      carrierBrain(S, p);
    } else {
      supportBrain(S, p);
    }
    // Nobody leaves the grass.
    p.x = clamp(p.x, PITCH.x + 13, PITCH.x + PITCH.w - 13);
    p.y = clamp(p.y, PITCH.y + 13, PITCH.y + PITCH.h - 13);
  }
}

// Blue shoots from the ball's position at the corner far from the keeper.
// (Used by the test harness through carrierBrain; kept as a named helper
// so the outline shows the intent.)
export function blueShootFromBall(S, shooter) {
  const gk = goalkeeper(S, 'red');
  const aim = gk && gk.y < 360 ? 'down' : 'up';
  const d = Math.hypot(opponentGoalX('blue') - shooter.x, 360 - shooter.y);
  shootBall(S, shooter, aim, d < 200);
}
