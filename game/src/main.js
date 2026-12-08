// GOLDEN BOOT DERBY — main: the game loop and the wiring. One fixed-step
// loop: read input, run the AI, step the physics, draw the frame.

import { CANVAS } from './config.js';
import { createInput, bindInput, clickTarget } from './input.js';
import { createMatch, resetPositions, showBanner } from './state.js';
import { stepAI } from './ai.js';
import { stepMatch } from './physics.js';
import { renderFrame } from './render.js';
import { applyShot } from './shots.js';

const canvas = document.getElementById('pitch');
const ctx = canvas.getContext('2d');
canvas.width = CANVAS.width;
canvas.height = CANVAS.height;

const S = createMatch();
const input = createInput();
let last = performance.now();
let acc = 0;
const STEP = 1 / 60;

// A screenshot preset from the URL (?shot=climax|play|setpiece|end).
const params = new URLSearchParams(location.search);
const shot = params.get('shot');
if (shot) applyShot(S, shot);

function applyAction(action) {
  if (action === 'pause') {
    if (S.phase === 'play') S.phase = 'paused';
    else if (S.phase === 'paused') S.phase = 'play';
  }
  if (action === 'restart' && S.phase === 'fulltime') {
    const fresh = createMatch();
    Object.assign(S, fresh);
    S.frozen = false;
    showBanner(S, 'KICK-OFF!', 'MERAH — DERBY DIMULAI', 120);
  }
  if (action === 'mode') S.mode = S.mode === 'derby' ? 'practice' : 'derby';
  if (action === 'tactic-attack') S.tactic = 'attack';
  if (action === 'tactic-balanced') S.tactic = 'balanced';
  if (action === 'tactic-defend') S.tactic = 'defend';
}

bindInput(input, applyAction);

// A mouse click sets a run target; arrow/WASD keys cancel it, so the
// keyboard always wins over a stale click.
let clickTargetActive = false;

// Arrow/WASD keys cancel a mouse click target, so the keyboard always wins.
window.addEventListener('keydown', (e) => {
  if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'KeyW', 'KeyA', 'KeyS', 'KeyD'].includes(e.code)) {
    clickTargetActive = false;
  }
});

canvas.addEventListener('mousedown', (e) => {
  const rect = canvas.getBoundingClientRect();
  const scaleX = CANVAS.width / rect.width;
  const scaleY = CANVAS.height / rect.height;
  const x = (e.clientX - rect.left) * scaleX;
  const y = (e.clientY - rect.top) * scaleY;
  const hit = clickTarget(x, y);
  if (hit.kind === 'pitch') {
    const me = S.players.find((p) => p.controlled);
    if (me) {
      me.targetX = hit.x;
      me.targetY = hit.y;
      clickTargetActive = true;
    }
  }
  if (hit.kind === 'pass') input.passPressed = true;
  if (hit.kind === 'shoot') {
    input.shootHeld = true;
    setTimeout(() => {
      input.shootHeld = false;
    }, 650);
  }
  if (hit.kind === 'tactic') {
    S.tactic = ['attack', 'balanced', 'defend'][hit.index] ?? S.tactic;
  }
});

function frame(now) {
  const dt = Math.min(0.1, (now - last) / 1000);
  last = now;
  acc += dt;
  while (acc >= STEP) {
    // A clicked pitch target steers the controlled player (only while a
    // click target is active; the keyboard cancels it).
    const me = S.players.find((p) => p.controlled);
    if (me && clickTargetActive && S.ball.holder !== me) {
      const dx = me.targetX - me.x;
      const dy = me.targetY - me.y;
      if (Math.hypot(dx, dy) > 8) {
        input.left = dx < -4;
        input.right = dx > 4;
        input.up = dy < -4;
        input.down = dy > 4;
      } else {
        input.left = input.right = input.up = input.down = false;
        clickTargetActive = false;
      }
    }
    stepAI(S);
    stepMatch(S, input, STEP);
    input.passPressed = false;
    acc -= STEP;
  }
  renderFrame(ctx, S, now);
  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);

// Test hook: the harness reads state and drives input through this.
window.DERBY = {
  state: S,
  input,
  applyShot: (name) => applyShot(S, name),
  applyAction,
  reset: () => {
    const fresh = createMatch();
    Object.assign(S, fresh);
  },
  // Drive the sim headlessly: one fixed step of dt seconds.
  step: (dt) => {
    stepAI(S);
    stepMatch(S, input, dt);
  },
};
