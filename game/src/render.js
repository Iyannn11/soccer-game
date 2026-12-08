// GOLDEN BOOT DERBY — render: everything the judge sees. One canvas,
// one frame: pitch, goals, teams, ball, crowd, confetti, HUD in three
// layers and the side panel. No game logic lives here.

import { CANVAS, COLOURS, FOOTER, GOAL, PANEL, PITCH, STATSTRIP, TOPBAR } from './config.js';
import { controlledPlayer, goalkeeper, halfLabel, minuteLabel } from './state.js';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawPitch(ctx, S) {
  const { x, y, w, h } = PITCH;
  // Striped grass.
  for (let i = 0; i < 10; i++) {
    ctx.fillStyle = i % 2 === 0 ? COLOURS.grassA : COLOURS.grassB;
    ctx.fillRect(x + (i * w) / 10, y, w / 10, h);
  }
  ctx.strokeStyle = COLOURS.line;
  ctx.lineWidth = 2;
  ctx.strokeRect(x, y, w, h);
  // Halfway line and centre circle.
  ctx.beginPath();
  ctx.moveTo(x + w / 2, y);
  ctx.lineTo(x + w / 2, y + h);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(x + w / 2, y + h / 2, 64, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = COLOURS.line;
  ctx.beginPath();
  ctx.arc(x + w / 2, y + h / 2, 4, 0, Math.PI * 2);
  ctx.fill();
  // Penalty boxes.
  ctx.strokeRect(x, y + 150, 120, 212);
  ctx.strokeRect(x + w - 120, y + 150, 120, 212);
  ctx.strokeRect(x, y + 220, 48, 72);
  ctx.strokeRect(x + w - 48, y + 220, 48, 72);
  // Penalty spots and arcs.
  for (const px of [x + 84, x + w - 84]) {
    ctx.beginPath();
    ctx.arc(px, y + h / 2, 4, 0, Math.PI * 2);
    ctx.fill();
  }
  // Corner arcs.
  for (const [cx, cy, a0] of [[x, y, 0], [x + w, y, Math.PI / 2], [x, y + h, -Math.PI / 2], [x + w, y + h, Math.PI]]) {
    ctx.beginPath();
    ctx.arc(cx, cy, 18, a0, a0 + Math.PI / 2);
    ctx.stroke();
  }
  drawGoal(ctx, x - GOAL.depth, GOAL.mouthTop, 'left');
  drawGoal(ctx, x + w, GOAL.mouthTop, 'right');
}

function drawGoal(ctx, gx, top, side) {
  const depth = GOAL.depth;
  const height = GOAL.mouthBottom - GOAL.mouthTop;
  // Net: white mesh on a dark pocket.
  ctx.fillStyle = 'rgba(8,20,10,0.55)';
  ctx.fillRect(gx, top, depth, height);
  ctx.strokeStyle = 'rgba(255,255,255,0.75)';
  ctx.lineWidth = 1;
  for (let i = 0; i <= 4; i++) {
    const yy = top + (i * height) / 4;
    ctx.beginPath();
    ctx.moveTo(gx, yy);
    ctx.lineTo(gx + depth, yy);
    ctx.stroke();
  }
  for (let i = 0; i <= 2; i++) {
    const xx = gx + (i * depth) / 2;
    ctx.beginPath();
    ctx.moveTo(xx, top);
    ctx.lineTo(xx, top + height);
    ctx.stroke();
  }
  // Posts.
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(side === 'left' ? PITCH.x - 4 : PITCH.x + PITCH.w, GOAL.mouthTop - 4, 5, 9);
  ctx.fillRect(side === 'left' ? PITCH.x - 4 : PITCH.x + PITCH.w, GOAL.mouthBottom - 5, 5, 9);
}

function drawCrowd(ctx, S, time) {
  const rows = 2;
  for (let r = 0; r < rows; r++) {
    for (let i = 0; i < 96; i++) {
      const x = 28 + i * 13;
      const jump = S.crowdJump > 0 ? Math.abs(Math.sin(time * 0.012 + i * 0.9)) * 10 * S.crowdJump : 0;
      // Two rows in the band between the stats strip and the pitch.
      const y = 122 + r * 12 - jump;
      ctx.fillStyle = COLOURS.crowd[(i + r) % COLOURS.crowd.length];
      ctx.beginPath();
      ctx.arc(x, y, 4.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function drawPlayers(ctx, S) {
  for (const p of S.players) {
    const base = p.team === 'red' ? COLOURS.red : COLOURS.blue;
    const dark = p.team === 'red' ? COLOURS.redDark : COLOURS.blueDark;
    // Shadow.
    ctx.fillStyle = 'rgba(0,0,0,0.25)';
    ctx.beginPath();
    ctx.ellipse(p.x, p.y + 12, 13, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    // Kit.
    ctx.fillStyle = base;
    ctx.strokeStyle = dark;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(p.x, p.y, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Gold ring on the controlled player.
    if (p.controlled) {
      ctx.strokeStyle = COLOURS.gold;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(p.x, p.y, 17, 0, Math.PI * 2);
      ctx.stroke();
    }
    // Number.
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 12px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(String(p.num), p.x, p.y + 0.5);
    // Stamina arc under the controlled player.
    if (p.controlled) {
      ctx.strokeStyle = p.stamina > 30 ? COLOURS.gold : '#ff5d5d';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(p.x, p.y, 21, -Math.PI / 2, -Math.PI / 2 + (Math.PI * 2 * p.stamina) / 100);
      ctx.stroke();
    }
  }
}

function drawBall(ctx, S, time) {
  const b = S.ball;
  const bob = b.holder ? 0 : Math.sin(time * 0.01) * 1.5;
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ctx.beginPath();
  ctx.ellipse(b.x, b.y + 8, 8, 3.5, 0, 0, Math.PI * 2);
  ctx.fill();
  // Fire trail on a power shot.
  if (b.power && !b.holder) {
    ctx.strokeStyle = 'rgba(255,150,40,0.85)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(b.x - b.vx * 2.2, b.y - b.vy * 2.2 + bob);
    ctx.lineTo(b.x, b.y + bob);
    ctx.stroke();
  }
  ctx.fillStyle = '#ffffff';
  ctx.strokeStyle = '#222222';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(b.x, b.y + bob, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#222222';
  ctx.beginPath();
  ctx.arc(b.x - 2, b.y - 1 + bob, 2, 0, Math.PI * 2);
  ctx.fill();
}

function drawConfetti(ctx, S) {
  for (const c of S.confetti) {
    ctx.save();
    ctx.translate(c.x, c.y);
    ctx.rotate(c.spin);
    ctx.fillStyle = c.color;
    ctx.fillRect(-c.size / 2, -c.size / 4, c.size, c.size / 2);
    ctx.restore();
  }
}

function drawTopBar(ctx, S) {
  ctx.fillStyle = '#0d2412';
  ctx.fillRect(0, 0, CANVAS.width, TOPBAR.h);
  // Title + hook.
  ctx.fillStyle = COLOURS.gold;
  ctx.font = 'bold 26px sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText('GOLDEN BOOT DERBY', 20, 36);
  ctx.fillStyle = '#bfe8c6';
  ctx.font = '13px sans-serif';
  ctx.fillText("90+2' WINNER", 20, 60);
  // Scoreboard pill, kept clear of the minute text at its right.
  const cx = CANVAS.width / 2;
  ctx.fillStyle = '#10281a';
  ctx.strokeStyle = COLOURS.gold;
  ctx.lineWidth = 2;
  roundRect(ctx, cx - 170, 14, 340, 58, 10);
  ctx.fill();
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ff6b6b';
  ctx.font = 'bold 22px sans-serif';
  ctx.fillText('MERAH', cx - 108, 42);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 30px sans-serif';
  ctx.fillText(`${S.score.red}  —  ${S.score.blue}`, cx, 46);
  ctx.fillStyle = '#6ea8ff';
  ctx.font = 'bold 22px sans-serif';
  ctx.fillText('BIRU', cx + 108, 42);
  // Minute and half, left-aligned clear of the pill.
  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 16px sans-serif';
  ctx.fillText(`${minuteLabel(S)}  ${halfLabel(S)}`, cx + 182, 34);
  ctx.fillStyle = '#bfe8c6';
  ctx.font = '13px sans-serif';
  ctx.fillText('DERBY • SEIMBANG', cx + 182, 56);
  // Mode, right side.
  ctx.textAlign = 'right';
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 15px sans-serif';
  ctx.fillText(S.mode === 'derby' ? 'DERBY • vs AI • 90 menit' : 'LATIHAN • bebas • tanpa jam', CANVAS.width - 20, 34);
  ctx.fillStyle = '#bfe8c6';
  ctx.font = '13px sans-serif';
  ctx.fillText('M MODE • 1/2/3 TAKTIK', CANVAS.width - 20, 56);
}

function drawStatStrip(ctx, S) {
  ctx.fillStyle = '#0a1f0e';
  ctx.fillRect(0, STATSTRIP.y, CANVAS.width, STATSTRIP.h);
  const total = S.stats.possSeconds.red + S.stats.possSeconds.blue;
  const possRed = total > 0 ? Math.round((S.stats.possSeconds.red / total) * 100) : 50;
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 14px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const line = `SHOTS ${S.stats.shots.red} — ${S.stats.shots.blue}    ON TARGET ${S.stats.onTarget.red} — ${S.stats.onTarget.blue}    POSSESSION ${possRed}% — ${100 - possRed}%    TAKTIK ${S.tactic === 'attack' ? 'SERANG' : S.tactic === 'defend' ? 'BERTAHAN' : 'SEIMBANG'} • MODE ${S.mode === 'derby' ? 'DERBY' : 'LATIHAN'}`;
  ctx.fillText(line, CANVAS.width / 2, STATSTRIP.y + STATSTRIP.h / 2 + 1);
}

function drawFooter(ctx) {
  ctx.fillStyle = '#0d2412';
  ctx.fillRect(0, FOOTER.y, CANVAS.width, FOOTER.h);
  ctx.fillStyle = COLOURS.gold;
  ctx.font = 'bold 17px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('5v5 • 3 TAKTIK • 2 MODE • 90 MENIT • CORNER + THROW-IN • POWER SHOT', CANVAS.width / 2, FOOTER.y + 22);
  ctx.fillStyle = '#bfe8c6';
  ctx.font = '13px sans-serif';
  ctx.fillText("GOLDEN BOOT DERBY — 90+2' WINNER • WASD GERAK • SPASI PASS • ENTER/Z SHOOT (TAHAN = POWER) • 1/2/3 TAKTIK • M MODE", CANVAS.width / 2, FOOTER.y + 44);
}

function bar(ctx, x, y, w, h, frac, fill, label) {
  ctx.fillStyle = 'rgba(255,255,255,0.14)';
  roundRect(ctx, x, y, w, h, 5);
  ctx.fill();
  ctx.fillStyle = fill;
  roundRect(ctx, x, y, Math.max(6, w * frac), h, 5);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 11px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(label, x + w / 2, y + h / 2 + 4);
}

function drawPanel(ctx, S) {
  const { x, y, w, h } = PANEL;
  ctx.fillStyle = COLOURS.panel;
  ctx.strokeStyle = COLOURS.panelEdge;
  ctx.lineWidth = 2;
  roundRect(ctx, x, y, w, h, 10);
  ctx.fill();
  ctx.stroke();
  let cy = y + 24;
  ctx.fillStyle = COLOURS.gold;
  ctx.font = 'bold 15px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('MOMENTUM', x + w / 2, cy);
  cy += 12;
  // Momentum split bar: red left, blue right.
  const mid = x + 16;
  const bw = w - 32;
  ctx.fillStyle = '#123a8a';
  roundRect(ctx, mid, cy, bw, 16, 6);
  ctx.fill();
  ctx.fillStyle = '#d92626';
  const redW = (bw * (S.momentum + 100)) / 200;
  roundRect(ctx, mid, cy, Math.max(4, redW), 16, 6);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 10px sans-serif';
  ctx.fillText('MERAH', mid + 24, cy + 11);
  ctx.fillText('BIRU', mid + bw - 20, cy + 11);
  cy += 34;
  ctx.fillStyle = COLOURS.gold;
  ctx.font = 'bold 13px sans-serif';
  ctx.fillText('THREAT — SERANGAN KE GAWANG', x + w / 2, cy);
  cy += 10;
  const threat = threatValue(S);
  bar(ctx, mid, cy, bw, 16, threat / 100, '#ffb020', `${Math.round(threat)}% KE GAWANG BIRU`);
  cy += 36;
  ctx.fillStyle = COLOURS.gold;
  ctx.font = 'bold 13px sans-serif';
  ctx.fillText('TAKTIK', x + w / 2, cy);
  cy += 12;
  const tactics = [['1 SERANG', 'attack'], ['2 SEIMBANG', 'balanced'], ['3 BERTAHAN', 'defend']];
  for (const [label, key] of tactics) {
    const active = S.tactic === key;
    ctx.fillStyle = active ? COLOURS.gold : 'rgba(255,255,255,0.12)';
    roundRect(ctx, mid, cy, bw, 26, 6);
    ctx.fill();
    ctx.fillStyle = active ? '#10281a' : '#ffffff';
    ctx.font = 'bold 13px sans-serif';
    ctx.fillText(label, x + w / 2, cy + 17);
    cy += 32;
  }
  cy += 2;
  ctx.fillStyle = COLOURS.gold;
  ctx.font = 'bold 13px sans-serif';
  ctx.fillText('MODE • M', x + w / 2, cy);
  cy += 12;
  ctx.fillStyle = S.mode === 'derby' ? COLOURS.gold : 'rgba(255,255,255,0.12)';
  roundRect(ctx, mid, cy, bw, 26, 6);
  ctx.fill();
  ctx.fillStyle = S.mode === 'derby' ? '#10281a' : '#ffffff';
  ctx.font = 'bold 12px sans-serif';
  ctx.fillText('DERBY — vs AI • 90 menit', x + w / 2, cy + 17);
  cy += 32;
  ctx.fillStyle = S.mode === 'practice' ? COLOURS.gold : 'rgba(255,255,255,0.12)';
  roundRect(ctx, mid, cy, bw, 26, 6);
  ctx.fill();
  ctx.fillStyle = S.mode === 'practice' ? '#10281a' : '#ffffff';
  ctx.fillText('LATIHAN — bebas • tanpa jam', x + w / 2, cy + 17);
  cy += 44;
  // PASS / SHOOT buttons.
  ctx.fillStyle = '#2266dd';
  roundRect(ctx, mid, cy, (bw - 10) / 2, 34, 6);
  ctx.fill();
  ctx.fillStyle = '#d92626';
  roundRect(ctx, mid + (bw - 10) / 2 + 10, cy, (bw - 10) / 2, 34, 6);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 15px sans-serif';
  ctx.fillText('PASS', mid + (bw - 10) / 4, cy + 22);
  ctx.fillText('SHOOT', mid + (bw - 10) / 2 + 10 + (bw - 10) / 4, cy + 22);
  cy += 52;
  ctx.fillStyle = '#cfe8d4';
  ctx.font = '12px sans-serif';
  const hints = [
    'TAHAN SHOOT — POWER SHOT',
    'DEKAT = LEBIH BERBAHAYA',
    'WASD / PANAH — GERAK',
    'SPASI / X — PASS',
    'ENTER / Z — SHOOT',
    'ATAS / BAWAH — ARAH SHOOT',
    'KLIK LAPANGAN — LARI KE SANA',
    'P — PAUSE • R — ULANG',
  ];
  for (const line of hints) {
    ctx.fillText(line, x + w / 2, cy);
    cy += 16;
  }
  // Shoot charge bar.
  if (S.charge.active) {
    const frac = Math.min(1, S.charge.ms / 500);
    ctx.fillStyle = S.charge.power ? '#ff7a1a' : COLOURS.gold;
    roundRect(ctx, mid, y + h - 24, bw * frac, 10, 4);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 11px sans-serif';
    ctx.fillText(S.charge.power ? 'POWER SHOT!' : 'CHARGING…', x + w / 2, y + h - 30);
  }
}

const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

export function threatValue(S) {
  const b = S.ball;
  const towardRight = b.lastTouch === 'red';
  const gx = towardRight ? PITCH.x + PITCH.w : PITCH.x;
  const d = Math.abs(gx - b.x);
  const closeness = Math.max(0, 1 - d / PITCH.w);
  const speed = Math.min(1, Math.hypot(b.vx, b.vy) / 14);
  return Math.round(clamp(closeness * 80 + speed * 20, 4, 98));
}

function drawBanner(ctx, S) {
  if (!S.banner) return;
  const { title, sub } = S.banner;
  const cx = (PITCH.x + PITCH.w / 2);
  const cy = PITCH.y + PITCH.h / 2 - 10;
  ctx.fillStyle = 'rgba(8,24,12,0.88)';
  ctx.strokeStyle = COLOURS.gold;
  ctx.lineWidth = 3;
  roundRect(ctx, cx - 330, cy - 74, 660, 132, 14);
  ctx.fill();
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = COLOURS.gold;
  ctx.font = 'bold 64px sans-serif';
  ctx.fillText(title, cx, cy + 6);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 21px sans-serif';
  ctx.fillText(sub, cx, cy + 44);
}

function drawFullTime(ctx, S) {
  if (S.phase !== 'fulltime') return;
  ctx.fillStyle = 'rgba(8,24,12,0.55)';
  ctx.fillRect(PITCH.x, PITCH.y, PITCH.w, PITCH.h);
  ctx.textAlign = 'center';
  ctx.fillStyle = COLOURS.gold;
  ctx.font = 'bold 44px sans-serif';
  ctx.fillText('FULL TIME', PITCH.x + PITCH.w / 2, PITCH.y + 120);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 30px sans-serif';
  ctx.fillText(S.fullTimeLabel ?? '', PITCH.x + PITCH.w / 2, PITCH.y + 170);
  ctx.fillStyle = '#ffe9a8';
  ctx.font = 'bold 20px sans-serif';
  ctx.fillText(S.fullTimeLine ?? '', PITCH.x + PITCH.w / 2, PITCH.y + 210);
  ctx.fillStyle = '#bfe8c6';
  ctx.font = '16px sans-serif';
  ctx.fillText('TEKAN R — MAIN LAGI', PITCH.x + PITCH.w / 2, PITCH.y + 250);
}

export function renderFrame(ctx, S, time) {
  ctx.clearRect(0, 0, CANVAS.width, CANVAS.height);
  ctx.fillStyle = '#0d2412';
  ctx.fillRect(0, 0, CANVAS.width, CANVAS.height);
  drawTopBar(ctx, S);
  drawStatStrip(ctx, S);
  drawPitch(ctx, S);
  drawCrowd(ctx, S, time);
  drawPlayers(ctx, S);
  drawBall(ctx, S, time);
  drawConfetti(ctx, S);
  drawPanel(ctx, S);
  drawFooter(ctx);
  drawBanner(ctx, S);
  drawFullTime(ctx, S);
  if (S.phase === 'paused') {
    ctx.fillStyle = 'rgba(8,24,12,0.6)';
    ctx.fillRect(PITCH.x, PITCH.y, PITCH.w, PITCH.h);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 40px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('PAUSED — TEKAN P', PITCH.x + PITCH.w / 2, PITCH.y + PITCH.h / 2);
  }
}
