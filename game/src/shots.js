// GOLDEN BOOT DERBY — deterministic screenshot presets. Each one puts the
// match in an exact state and freezes the sim, so the frame a screenshot
// takes is the same every time it is rendered.

import { GOAL, PITCH } from './config.js';
import { burstConfetti, goalkeeper, resetPositions, showBanner, teamPlayers } from './state.js';

function setStats(S, shotsR, shotsB, onR, onB, possR) {
  S.stats.shots.red = shotsR;
  S.stats.shots.blue = shotsB;
  S.stats.onTarget.red = onR;
  S.stats.onTarget.blue = onB;
  S.stats.possSeconds.red = possR;
  S.stats.possSeconds.blue = 100 - possR;
}

function place(S, team, num, x, y) {
  const p = S.players.find((q) => q.team === team && q.num === num);
  if (p) {
    p.x = x;
    p.y = y;
    p.homeX = x;
    p.homeY = y;
  }
}

function presetClimax(S) {
  resetPositions(S, 'red');
  S.score.red = 3;
  S.score.blue = 2;
  S.minute = 90;
  S.secondsPlayed = 120;
  S.phase = 'goal';
  S.phaseT = 0;
  setStats(S, 11, 8, 6, 3, 61);
  // Ball in the right goal mouth, next to the beaten blue keeper.
  S.ball.x = PITCH.x + PITCH.w - 18;
  S.ball.y = 340;
  S.ball.vx = 0;
  S.ball.vy = 0;
  S.ball.holder = null;
  S.ball.power = false;
  place(S, 'blue', 1, PITCH.x + PITCH.w - 30, 400);
  place(S, 'red', 9, PITCH.x + PITCH.w - 150, 330);
  place(S, 'red', 8, PITCH.x + PITCH.w - 320, 420);
  place(S, 'blue', 4, PITCH.x + PITCH.w - 220, 250);
  place(S, 'blue', 9, PITCH.x + PITCH.w - 260, 470);
  place(S, 'red', 4, 300, 250);
  place(S, 'red', 5, 300, 500);
  place(S, 'blue', 5, 700, 500);
  place(S, 'blue', 8, 700, 280);
  place(S, 'red', 1, 64, 360);
  showBanner(S, 'GOAL!', "90+2' WINNER — MERAH 3 — 2 BIRU", 600);
  burstConfetti(S, 320);
  S.confetti.push(...Array.from({ length: 160 }, (_, i) => ({
    x: 200 + Math.random() * 800,
    y: 140 + Math.random() * 300,
    vx: 0,
    vy: 0,
    size: 4 + Math.random() * 6,
    color: ['#ffc93c', '#ff5d5d', '#4db2ff', '#ffffff', '#7dff8a'][i % 5],
    spin: Math.random() * Math.PI,
  })));
  S.crowdJump = 1;
  S.lastEvent = "GOAL! 90+2' WINNER — MERAH 3–2 BIRU";
  S.frozen = true;
}

function presetPlay(S) {
  resetPositions(S, 'red');
  S.score.red = 1;
  S.score.blue = 1;
  S.minute = 47;
  S.secondsPlayed = 62;
  S.phase = 'play';
  setStats(S, 5, 4, 3, 2, 55);
  S.ball.x = PITCH.x + PITCH.w / 2;
  S.ball.y = PITCH.y + PITCH.h / 2;
  const me = S.players.find((p) => p.controlled);
  if (me) {
    S.ball.holder = me;
    S.ball.x = me.x + 16;
    S.ball.y = me.y;
  }
  place(S, 'blue', 9, PITCH.x + PITCH.w / 2 + 60, PITCH.y + PITCH.h / 2 - 30);
  place(S, 'red', 9, PITCH.x + PITCH.w / 2 - 90, PITCH.y + PITCH.h / 2 + 60);
  S.banner = null;
  S.lastEvent = 'MIDFIELD BATTLE — 1–1';
  S.frozen = true;
}

function presetSetpiece(S) {
  resetPositions(S, 'red');
  S.score.red = 2;
  S.score.blue = 1;
  S.minute = 63;
  S.secondsPlayed = 84;
  S.phase = 'corner';
  S.phaseT = 0;
  setStats(S, 8, 5, 4, 2, 58);
  // Corner flag, bottom right: taker #9 behind the ball, box crowded.
  const cx = PITCH.x + PITCH.w - 30;
  const cy = PITCH.y + PITCH.h - 24;
  S.ball.x = cx;
  S.ball.y = cy;
  S.ball.holder = null;
  place(S, 'red', 9, cx - 40, cy - 30);
  place(S, 'red', 8, PITCH.x + PITCH.w - 160, PITCH.y + 200);
  place(S, 'red', 4, PITCH.x + PITCH.w - 200, PITCH.y + 420);
  place(S, 'blue', 4, PITCH.x + PITCH.w - 120, PITCH.y + 240);
  place(S, 'blue', 5, PITCH.x + PITCH.w - 120, PITCH.y + 380);
  place(S, 'blue', 8, PITCH.x + PITCH.w - 180, PITCH.y + 320);
  place(S, 'blue', 1, PITCH.x + PITCH.w - 40, 360);
  showBanner(S, 'CORNER — MERAH', 'TENDANGAN SUDUT', 600);
  S.lastEvent = 'CORNER — MERAH';
  S.frozen = true;
}

function presetEnd(S) {
  resetPositions(S, 'red');
  S.score.red = 3;
  S.score.blue = 2;
  S.minute = 90;
  S.secondsPlayed = 120;
  S.phase = 'fulltime';
  setStats(S, 11, 8, 6, 3, 61);
  S.fullTimeLabel = 'MERAH WINS 3–2';
  S.fullTimeLine = "SEPATU EMAS UNTUK MERAH — GOL MENIT 90+2'!";
  place(S, 'red', 9, PITCH.x + 300, PITCH.y + 260);
  place(S, 'red', 8, PITCH.x + 380, PITCH.y + 340);
  place(S, 'red', 4, PITCH.x + 260, PITCH.y + 420);
  place(S, 'blue', 1, PITCH.x + PITCH.w - 40, 360);
  place(S, 'blue', 9, PITCH.x + 700, PITCH.y + 300);
  // No centre banner here: the full-time overlay below is the end screen.
  S.banner = null;
  burstConfetti(S, 260);
  S.crowdJump = 1;
  S.lastEvent = 'FULL TIME — MERAH WINS 3–2';
  S.frozen = true;
}

export const SHOTS = { climax: presetClimax, play: presetPlay, setpiece: presetSetpiece, end: presetEnd };

export function applyShot(S, name) {
  const fn = SHOTS[name];
  if (!fn) return false;
  fn(S);
  return true;
}
