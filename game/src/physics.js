// GOLDEN BOOT DERBY — physics: one fixed step moves every player and the
// ball, and decides goals, corners, throw-ins and tackles. No drawing here.

import {
  BALL, GOAL, GOAL_LINE_LEFT, GOAL_LINE_RIGHT, KEEPER, PITCH, PLAYER_R,
  BALL_R, SPEED, TACKLE, CLOCK,
} from './config.js';
import {
  burstConfetti, controlledPlayer, goalkeeper, ownGoalX, opponentGoalX,
  resetPositions, showBanner, startFullTime, teamPlayers,
} from './state.js';

const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const dist = (ax, ay, bx, by) => Math.hypot(ax - bx, ay - by);

export function moveToward(p, tx, ty, speed) {
  const dx = tx - p.x;
  const dy = ty - p.y;
  const d = Math.hypot(dx, dy);
  if (d < 2) return;
  const s = Math.min(speed, d);
  p.x += (dx / d) * s;
  p.y += (dy / d) * s;
}

function keepOnPitch(p) {
  p.x = clamp(p.x, PITCH.x + PLAYER_R, PITCH.x + PITCH.w - PLAYER_R);
  p.y = clamp(p.y, PITCH.y + PLAYER_R, PITCH.y + PITCH.h - PLAYER_R);
}

// The ball sticks to its holder, a step ahead of them.
function carryBall(S) {
  const b = S.ball;
  if (!b.holder) return;
  const h = b.holder;
  b.x = h.x + (h.team === 'red' ? 16 : -16);
  b.y = h.y;
  b.vx = 0;
  b.vy = 0;
}

export function nearestTo(S, x, y, team) {
  let best = null;
  let bd = Infinity;
  for (const p of teamPlayers(S, team)) {
    const d = dist(p.x, p.y, x, y);
    if (d < bd) {
      bd = d;
      best = p;
    }
  }
  return best;
}

export function passBall(S, from, target) {
  const b = S.ball;
  const dx = target.x - b.x;
  const dy = target.y - b.y;
  const d = Math.hypot(dx, dy) || 1;
  b.holder = null;
  b.vx = (dx / d) * BALL.passSpeed;
  b.vy = (dy / d) * BALL.passSpeed;
  b.lastTouch = from.team;
  b.power = false;
  // The receiver runs to meet the ball instead of waiting for it.
  target.targetX = b.x + (dx / d) * 60;
  target.targetY = b.y + (dy / d) * 60;
  S.lastEvent = `PASS — ${from.team === 'red' ? 'MERAH' : 'BIRU'} #${from.num} → #${target.num}`;
}

function bestPassTarget(S, from) {
  const mates = teamPlayers(S, from.team).filter((p) => p !== from);
  let best = null;
  let bestScore = -Infinity;
  for (const m of mates) {
    const forward = from.team === 'red' ? m.x - from.x : from.x - m.x;
    const nearestFoe = Math.min(...teamPlayers(S, from.team === 'red' ? 'blue' : 'red').map((f) => dist(m.x, m.y, f.x, f.y)));
    const score = forward * 0.6 + nearestFoe * 1.4;
    if (score > bestScore) {
      bestScore = score;
      best = m;
    }
  }
  return best ?? mates[0];
}

export function shootBall(S, shooter, aim, power) {
  const b = S.ball;
  const gx = opponentGoalX(shooter.team);
  const gy = aim === 'up' ? GOAL.mouthTop + 16 : aim === 'down' ? GOAL.mouthBottom - 16 : 360 + (Math.random() - 0.5) * 24;
  const dx = gx - b.x;
  const dy = gy - b.y;
  const d = Math.hypot(dx, dy) || 1;
  const speed = power ? BALL.powerSpeed : BALL.shootSpeed;
  b.holder = null;
  b.vx = (dx / d) * speed;
  b.vy = (dy / d) * speed;
  b.lastTouch = shooter.team;
  b.power = power;
  S.stats.shots[shooter.team]++;
  S.momentum = clamp(S.momentum + (shooter.team === 'red' ? 6 : -6), -100, 100);
  S.lastEvent = power ? `POWER SHOT — ${shooter.team === 'red' ? 'MERAH' : 'BIRU'} #${shooter.num}!` : `SHOOT — ${shooter.team === 'red' ? 'MERAH' : 'BIRU'} #${shooter.num}`;
  // Wake the keeper: it starts its reaction clock now.
  const gk = goalkeeper(S, shooter.team === 'red' ? 'blue' : 'red');
  if (gk) {
    const shotDist = dist(shooter.x, shooter.y, gx, gy);
    gk.reactT = 0;
    gk.reactDelay = KEEPER.baseDelay + (power ? KEEPER.powerExtraDelay : 0) + (shotDist < KEEPER.closeDistance ? KEEPER.closeExtraDelay : 0);
    gk.diving = false;
    gk.diveY = gy;
  }
}

// A free ball rolling near a player is picked up by them.
function pickup(S) {
  const b = S.ball;
  if (b.holder) return;
  if (Math.hypot(b.vx, b.vy) > 6) return;
  for (const p of S.players) {
    if (dist(p.x, p.y, b.x, b.y) < PLAYER_R + BALL_R + 2) {
      b.holder = p;
      b.lastTouch = p.team;
      carryBall(S);
      return;
    }
  }
}

function stealCheck(S) {
  const b = S.ball;
  if (!b.holder) return;
  const carrier = b.holder;
  const foes = teamPlayers(S, carrier.team === 'red' ? 'blue' : 'red');
  for (const f of foes) {
    if (f.stealCooldown > 0) continue;
    if (dist(f.x, f.y, carrier.x, carrier.y) < PLAYER_R * 2 + 2) {
      f.tackleFrames++;
      if (f.tackleFrames >= TACKLE.frames) {
        f.tackleFrames = 0;
        f.stealCooldown = TACKLE.cooldown;
        b.holder = f;
        b.lastTouch = f.team;
        carryBall(S);
        S.lastEvent = `TACKLE — ${f.team === 'red' ? 'MERAH' : 'BIRU'} #${f.num} merebut bola!`;
        S.momentum = clamp(S.momentum + (f.team === 'red' ? 4 : -4), -100, 100);
        return;
      }
    } else {
      f.tackleFrames = 0;
    }
  }
}

function goalScored(S, team) {
  S.score[team]++;
  S.goalScorer = team;
  const name = team === 'red' ? 'MERAH' : 'BIRU';
  showBanner(S, 'GOAL!', `${name} ${S.score.red} — ${S.score.blue} ${team === 'red' ? 'BIRU' : 'MERAH'}`, 150);
  S.lastEvent = `GOAL! ${name} mencetak gol — ${S.score.red}–${S.score.blue}`;
  burstConfetti(S, 240);
  S.crowdJump = 1;
  S.momentum = clamp(S.momentum + (team === 'red' ? 18 : -18), -100, 100);
  S.phase = 'goal';
  S.phaseT = 0;
}

function cornerKick(S, attackingTeam) {
  const atTop = S.ball.y < 360;
  const x = attackingTeam === 'red' ? GOAL_LINE_RIGHT - 30 : GOAL_LINE_LEFT + 30;
  const y = atTop ? PITCH.y + 24 : PITCH.y + PITCH.h - 24;
  S.corner = { team: attackingTeam, x, y };
  S.phase = 'corner';
  S.phaseT = 0;
  const name = attackingTeam === 'red' ? 'MERAH' : 'BIRU';
  showBanner(S, `CORNER — ${name}`, 'TENDANGAN SUDUT', 120);
  S.lastEvent = `CORNER — ${name}`;
  // The taker walks to the corner flag.
  const taker = S.players.find((p) => p.team === attackingTeam && p.num === 9);
  if (taker) {
    taker.targetX = x;
    taker.targetY = y;
  }
}

function throwIn(S, team) {
  const x = clamp(S.ball.x, PITCH.x + 20, PITCH.x + PITCH.w - 20);
  const y = S.ball.y < PITCH.y + PITCH.h / 2 ? PITCH.y + 8 : PITCH.y + PITCH.h - 8;
  S.throwin = { team, x, y };
  S.phase = 'throwin';
  S.phaseT = 0;
  const name = team === 'red' ? 'MERAH' : 'BIRU';
  showBanner(S, `THROW-IN — ${name}`, 'LEMPARAN KE DALAM', 110);
  S.lastEvent = `THROW-IN — ${name}`;
}

function keeperUpdate(S, dt) {
  for (const team of ['red', 'blue']) {
    const gk = goalkeeper(S, team);
    if (!gk) continue;
    const b = S.ball;
    const gx = ownGoalX(team);
    const ballComing = b.vx !== 0 && ((team === 'red' && b.vx < 0) || (team === 'blue' && b.vx > 0));
    if (gk.reactT !== undefined && gk.reactDelay !== undefined && ballComing && Math.hypot(b.vx, b.vy) > 10) {
      gk.reactT += dt * 60;
      if (gk.reactT >= gk.reactDelay && !gk.diving) gk.diving = true;
      if (gk.diving) {
        // Dive toward the predicted crossing point, 1.2 px a frame.
        const t = (gx - b.x) / (b.vx || 1);
        const predY = clamp(b.y + b.vy * Math.max(0, t), GOAL.mouthTop, GOAL.mouthBottom);
        moveToward(gk, gx + (team === 'red' ? 14 : -14), predY, SPEED.keeperDive);
      }
      continue; // still reacting or diving: hold off the idle drift below
    }
    // Idle: drift near the middle of the mouth, tracking the ball a little.
    const anchorY = 360 + clamp((b.y - 360) * 0.25, -10, 10);
    moveToward(gk, gx + (team === 'red' ? 14 : -14), anchorY, SPEED.keeperIdle);
  }
}

function keeperSaveCheck(S) {
  const b = S.ball;
  if (b.holder) return;
  if (Math.hypot(b.vx, b.vy) < 10) return;
  const defending = b.vx < 0 ? 'red' : 'blue';
  const gk = goalkeeper(S, defending);
  if (!gk) return;
  const gx = ownGoalX(defending);
  const nearLine = Math.abs(b.x - gx) < 34;
  if (!nearLine) return;
  const reach = KEEPER.saveRadius * (b.power ? BALL.powerSaveFactor : 1);
  if (dist(gk.x, gk.y, b.x, b.y) < reach + BALL_R) {
    // Smothered: the keeper kills the ball and boots it upfield.
    b.vx = (defending === 'red' ? 1 : -1) * 7;
    b.vy = (Math.random() - 0.5) * 5;
    b.power = false;
    b.lastTouch = defending;
    S.lastEvent = `SAVE! Kiper ${defending === 'red' ? 'MERAH' : 'BIRU'} menepis!`;
    S.momentum = clamp(S.momentum + (defending === 'red' ? 5 : -5), -100, 100);
  }
}

function ballStep(S) {
  const b = S.ball;
  if (b.holder) {
    carryBall(S);
    return;
  }
  b.x += b.vx;
  b.y += b.vy;
  b.vx *= BALL.friction;
  b.vy *= BALL.friction;
  if (Math.hypot(b.vx, b.vy) < 0.3) {
    b.vx = 0;
    b.vy = 0;
  }
  // Goal posts: the ball bounces off them.
  for (const px of [GOAL_LINE_LEFT, GOAL_LINE_RIGHT]) {
    for (const py of [GOAL.mouthTop, GOAL.mouthBottom]) {
      if (dist(b.x, b.y, px, py) < BALL_R + 4) {
        b.vx = -b.vx * 0.8;
        b.vy = -b.vy * 0.8;
        b.x += b.vx;
        b.y += b.vy;
      }
    }
  }
  // Goal line crossings.
  const inMouth = b.y > GOAL.mouthTop && b.y < GOAL.mouthBottom;
  if (b.x < GOAL_LINE_LEFT) {
    if (inMouth) {
      S.stats.onTarget[b.lastTouch]++;
      goalScored(S, 'blue');
    } else {
      cornerKick(S, 'blue');
    }
    return;
  }
  if (b.x > GOAL_LINE_RIGHT) {
    if (inMouth) {
      S.stats.onTarget[b.lastTouch]++;
      goalScored(S, 'red');
    } else {
      cornerKick(S, 'red');
    }
    return;
  }
  // Sidelines: throw-in for the opponent of the last touch.
  if (b.y < PITCH.y || b.y > PITCH.y + PITCH.h) {
    throwIn(S, b.lastTouch === 'red' ? 'blue' : 'red');
  }
}

function clockStep(S, dt) {
  if (S.mode === 'practice') return;
  S.secondsPlayed += dt;
  S.minute = (S.secondsPlayed / CLOCK.realSeconds) * CLOCK.minutes;
  if (S.minute >= CLOCK.minutes) {
    S.minute = CLOCK.minutes;
    startFullTime(S);
  }
}

export function stepMatch(S, input, dt) {
  if (S.frozen || S.phase === 'fulltime') return;
  if (S.phase === 'paused') return;

  // Timed phases resume play on their own.
  if (S.phase === 'goal' || S.phase === 'corner' || S.phase === 'throwin') {
    S.phaseT += dt;
    const wait = S.phase === 'goal' ? 2.6 : 1.4;
    if (S.phaseT >= wait) {
      if (S.phase === 'goal') resetPositions(S, S.goalScorer === 'red' ? 'blue' : 'red');
      if (S.phase === 'corner' && S.corner) {
        S.ball.x = S.corner.x;
        S.ball.y = S.corner.y;
        S.ball.holder = null;
        const taker = S.players.find((p) => p.team === S.corner.team && p.num === 9);
        if (taker) {
          S.ball.holder = taker;
          carryBall(S);
        }
        S.corner = null;
      }
      if (S.phase === 'throwin' && S.throwin) {
        S.ball.x = S.throwin.x;
        S.ball.y = S.throwin.y;
        S.ball.holder = null;
        const taker = nearestTo(S, S.throwin.x, S.throwin.y, S.throwin.team);
        if (taker) {
          S.ball.holder = taker;
          carryBall(S);
        }
        S.throwin = null;
      }
      S.phase = 'play';
      S.phaseT = 0;
      S.banner = null;
    }
    return;
  }

  // Controlled player movement + sprint stamina.
  const me = controlledPlayer(S);
  if (me && input) {
    let mx = 0;
    let my = 0;
    if (input.left) mx -= 1;
    if (input.right) mx += 1;
    if (input.up) my -= 1;
    if (input.down) my += 1;
    const sprint = input.sprint && me.stamina > 5;
    S.sprinting = sprint;
    if (sprint) me.stamina = Math.max(0, me.stamina - dt * 22);
    else me.stamina = Math.min(100, me.stamina + dt * 12);
    if (mx !== 0 || my !== 0) {
      const len = Math.hypot(mx, my);
      const sp = SPEED.controlled * (sprint ? 1 + SPEED.sprintBonus * 0.4 : 1);
      me.x += (mx / len) * sp;
      me.y += (my / len) * sp;
      keepOnPitch(me);
      if (S.ball.holder === me) carryBall(S);
    }
    // Shoot charging.
    if (S.ball.holder !== me) {
      // Lost the ball mid-charge: the charge is gone.
      S.charge.active = false;
      S.charge.ms = 0;
    } else if (input.shootHeld) {
      S.charge.active = true;
      S.charge.ms += dt * 1000;
      S.charge.power = S.charge.ms >= BALL.powerHoldMs;
    } else if (S.charge.active) {
      shootBall(S, me, input.aim, S.charge.power);
      S.charge.active = false;
      S.charge.ms = 0;
    }
    if (input.passPressed && S.ball.holder === me) {
      const target = bestPassTarget(S, me);
      passBall(S, me, target);
    }
  }

  for (const p of S.players) {
    if (p.stealCooldown > 0) p.stealCooldown--;
  }

  keeperUpdate(S, dt);
  ballStep(S);
  keeperSaveCheck(S);
  pickup(S);
  stealCheck(S);

  // Possession clock.
  if (S.ball.holder) S.stats.possSeconds[S.ball.holder.team] += dt;

  // Banner and confetti age.
  if (S.banner) {
    S.banner.t += dt * 60;
    if (S.banner.t > S.banner.ttl) S.banner = null;
  }
  for (const c of S.confetti) {
    c.x += c.vx;
    c.y += c.vy;
    c.spin += 0.05;
  }
  S.confetti = S.confetti.filter((c) => c.y < 740);
  if (S.crowdJump > 0) S.crowdJump = Math.max(0, S.crowdJump - dt * 0.5);

  clockStep(S, dt);
}

export { clamp, dist };
