// GOLDEN BOOT DERBY — match state: one object holds the whole match.
// Everything the renderer, the physics and the AI read lives here, so a
// screenshot preset is just a state with different numbers in it.

import { CLOCK, FORMATION, GOAL_LINE_LEFT, GOAL_LINE_RIGHT, PITCH } from './config.js';

export function makePlayer(team, slot) {
  return {
    team,
    num: slot.num,
    role: slot.role,
    x: slot.x,
    y: slot.y,
    homeX: slot.x,
    homeY: slot.y,
    vx: 0,
    vy: 0,
    controlled: Boolean(slot.controlled),
    stamina: 100,
    tackleFrames: 0,
    stealCooldown: 0,
    // Where this player is running to right now (AI / pass reception).
    targetX: slot.x,
    targetY: slot.y,
  };
}

export function freshPlayers() {
  const list = [];
  for (const slot of FORMATION.red) list.push(makePlayer('red', slot));
  for (const slot of FORMATION.blue) list.push(makePlayer('blue', slot));
  return list;
}

export function createMatch() {
  return {
    minute: 0,
    secondsPlayed: 0,
    score: { red: 0, blue: 0 },
    // play | goal | corner | throwin | fulltime | paused
    phase: 'play',
    phaseT: 0,
    players: freshPlayers(),
    ball: { x: PITCH.x + PITCH.w / 2, y: PITCH.y + PITCH.h / 2, vx: 0, vy: 0, lastTouch: 'red', holder: null, power: false },
    stats: {
      shots: { red: 0, blue: 0 },
      onTarget: { red: 0, blue: 0 },
      possSeconds: { red: 0, blue: 0 },
    },
    momentum: 0, // -100 (blue) .. +100 (red)
    tactic: 'balanced', // attack | balanced | defend
    mode: 'derby', // derby | practice
    kickoffTeam: 'red',
    banner: null, // { title, sub, t, ttl }
    confetti: [],
    crowdJump: 0,
    goalScorer: null,
    lastEvent: 'KICK-OFF!',
    // Shoot-charge state for the controlled player.
    charge: { active: false, ms: 0, power: false },
    frozen: false, // presets freeze the sim so a screenshot is stable
    fullTimeLabel: null,
    corner: null, // { team, x, y }
    throwin: null, // { team, x, y }
    sprinting: false,
  };
}

export function controlledPlayer(S) {
  return S.players.find((p) => p.controlled) ?? null;
}

export function teamPlayers(S, team) {
  return S.players.filter((p) => p.team === team);
}

export function goalkeeper(S, team) {
  return S.players.find((p) => p.team === team && p.role === 'gk') ?? null;
}

export function minuteLabel(S) {
  if (S.minute >= 90) return "90+2'";
  return `${Math.floor(S.minute)}'`;
}

export function halfLabel(S) {
  if (S.minute >= 90) return 'INJURY TIME';
  return S.minute < 45 ? '1ST HALF' : '2ND HALF';
}

export function showBanner(S, title, sub, ttl = 150) {
  S.banner = { title, sub, t: 0, ttl };
}

export function resetPositions(S, kickoffTeam) {
  S.players = freshPlayers();
  const cx = PITCH.x + PITCH.w / 2;
  const cy = PITCH.y + PITCH.h / 2;
  S.ball.x = cx;
  S.ball.y = cy;
  S.ball.vx = 0;
  S.ball.vy = 0;
  S.ball.holder = null;
  S.ball.power = false;
  S.kickoffTeam = kickoffTeam;
  // Kick-off taker stands next to the ball — and starts with it, so the
  // match actually begins instead of waiting for a pickup.
  const taker = S.players.find((p) => p.team === kickoffTeam && p.num === 9);
  if (taker) {
    taker.x = cx - (kickoffTeam === 'red' ? 26 : -26);
    taker.y = cy + 12;
    taker.homeX = taker.x;
    taker.homeY = taker.y;
    S.ball.holder = taker;
    S.ball.lastTouch = kickoffTeam;
    S.ball.x = taker.x + (kickoffTeam === 'red' ? 16 : -16);
    S.ball.y = taker.y;
  }
}

export function startFullTime(S) {
  S.phase = 'fulltime';
  S.phaseT = 0;
  const r = S.score.red;
  const b = S.score.blue;
  const winner = r > b ? 'MERAH' : b > r ? 'BIRU' : null;
  S.fullTimeLabel = winner ? `${winner} WINS ${r}–${b}` : `DRAW ${r}–${b}`;
  S.fullTimeLine = winner ? `SELAMAT ${winner} — JUARA DERBY!` : 'IMBANG — DERBY BERAKHIR SERI!';
  // No centre banner: the full-time overlay is the end screen.
  S.banner = null;
  S.crowdJump = 1;
  burstConfetti(S, 320);
}

export function burstConfetti(S, n) {
  for (let i = 0; i < n; i++) {
    S.confetti.push({
      x: 40 + Math.random() * 1200,
      y: -10 - Math.random() * 160,
      vx: (Math.random() - 0.5) * 2.4,
      vy: 1.2 + Math.random() * 2.6,
      size: 4 + Math.random() * 6,
      color: ['#ffc93c', '#ff5d5d', '#4db2ff', '#ffffff', '#7dff8a', '#ff8fd1'][i % 6],
      spin: Math.random() * Math.PI,
    });
  }
}

export function opponentGoalX(team) {
  return team === 'red' ? GOAL_LINE_RIGHT : GOAL_LINE_LEFT;
}

export function ownGoalX(team) {
  return team === 'red' ? GOAL_LINE_LEFT : GOAL_LINE_RIGHT;
}
