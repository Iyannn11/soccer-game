// GOLDEN BOOT DERBY — input: keyboard and mouse, one plain object per
// frame. The sim reads this, never the DOM, so a test can drive the game
// by handing it a fake input object.

import { PANEL, PITCH } from './config.js';

export function createInput() {
  return {
    left: false,
    right: false,
    up: false,
    down: false,
    sprint: false,
    shootHeld: false,
    passPressed: false,
    aim: null, // 'up' | 'down' | null
    clickX: null,
    clickY: null,
  };
}

const KEYMAP = {
  ArrowLeft: 'left',
  KeyA: 'left',
  ArrowRight: 'right',
  KeyD: 'right',
  ArrowUp: 'up',
  KeyW: 'up',
  ArrowDown: 'down',
  KeyS: 'down',
  ShiftLeft: 'sprint',
  ShiftRight: 'sprint',
};

export function bindInput(input, onAction) {
  const down = (e) => {
    const field = KEYMAP[e.code];
    if (field) {
      input[field] = true;
      e.preventDefault();
    }
    if (e.code === 'Enter' || e.code === 'KeyZ') {
      input.shootHeld = true;
      input.aim = input.up ? 'up' : input.down ? 'down' : null;
      e.preventDefault();
    }
    if (e.code === 'Space' || e.code === 'KeyX') {
      input.passPressed = true;
      e.preventDefault();
    }
    if (e.code === 'KeyP') onAction('pause');
    if (e.code === 'KeyR') onAction('restart');
    if (e.code === 'KeyM') onAction('mode');
    if (e.code === 'Digit1') onAction('tactic-attack');
    if (e.code === 'Digit2') onAction('tactic-balanced');
    if (e.code === 'Digit3') onAction('tactic-defend');
  };
  const up = (e) => {
    const field = KEYMAP[e.code];
    if (field) input[field] = false;
    if (e.code === 'Enter' || e.code === 'KeyZ') input.shootHeld = false;
  };
  window.addEventListener('keydown', down);
  window.addEventListener('keyup', up);
  return () => {
    window.removeEventListener('keydown', down);
    window.removeEventListener('keyup', up);
  };
}

// A click on the pitch runs the controlled player toward it; a click on a
// panel button presses it. Returns which button, if any, was hit.
export function clickTarget(x, y) {
  if (x >= PITCH.x && x <= PITCH.x + PITCH.w && y >= PITCH.y && y <= PITCH.y + PITCH.h) {
    return { kind: 'pitch', x, y };
  }
  if (x >= PANEL.x && x <= PANEL.x + PANEL.w) {
    // PASS / SHOOT button row sits near the panel's lower third.
    const btnY = PANEL.y + 330;
    if (y >= btnY && y <= btnY + 34) {
      const mid = PANEL.x + 16;
      const bw = PANEL.w - 32;
      if (x < mid + bw / 2) return { kind: 'pass' };
      return { kind: 'shoot' };
    }
    // Tactic rows.
    const tacY = PANEL.y + 118;
    if (y >= tacY && y < tacY + 96) {
      const row = Math.floor((y - tacY) / 32);
      return { kind: 'tactic', index: row };
    }
  }
  return { kind: 'none' };
}

export function aimFromInput(input) {
  if (input.up) return 'up';
  if (input.down) return 'down';
  return null;
}
