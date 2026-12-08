// GOLDEN BOOT DERBY — tuning numbers and colours, one place.
// The canvas is a fixed 1280x720 logical area; the renderer scales it to
// the window, so no rule below depends on the screen size.

export const CANVAS = { width: 1280, height: 720 };

// Pitch rectangle (the grass), side panel and HUD bands around it.
export const PITCH = { x: 24, y: 140, w: 976, h: 500 };
export const PANEL = { x: 1016, y: 140, w: 248, h: 500 };
export const TOPBAR = { h: 88 };
export const STATSTRIP = { y: 88, h: 24 };
export const FOOTER = { y: 656, h: 56 };

// Goal mouths: left goal is RED's, right goal is BLUE's.
export const GOAL = { mouthTop: 300, mouthBottom: 420, depth: 26 };
export const GOAL_LINE_LEFT = PITCH.x;
export const GOAL_LINE_RIGHT = PITCH.x + PITCH.w;

export const PLAYER_R = 13;
export const BALL_R = 7;

// Speeds are px per frame at 60 fps.
export const SPEED = {
  controlled: 3.1,
  teammate: 2.7,
  opponent: 2.6,
  keeperIdle: 1.4,
  keeperDive: 1.2,
  sprintBonus: 1.1,
};

export const BALL = {
  friction: 0.985,
  passSpeed: 9.5,
  shootSpeed: 13.5,
  powerSpeed: 18.5,
  // Hold the shoot key this long (ms) and the shot is a power shot.
  powerHoldMs: 500,
  // Keeper save is this much weaker against a power shot.
  powerSaveFactor: 0.55,
};

// Keeper reaction delay, in frames, before it starts diving at a shot.
export const KEEPER = {
  baseDelay: 8,
  powerExtraDelay: 4,
  // A shot from this close leaves the keeper even less time.
  closeDistance: 200,
  closeExtraDelay: 8,
  saveRadius: 26,
};

// A defender glued to the carrier this many frames wins the ball.
export const TACKLE = { frames: 30, cooldown: 40 };

// 90 match minutes over 120 real seconds.
export const CLOCK = { minutes: 90, realSeconds: 120 };

export const COLOURS = {
  grassA: '#3d9b4f',
  grassB: '#358a45',
  line: 'rgba(255,255,255,0.92)',
  red: '#d92626',
  redDark: '#8f1414',
  blue: '#2266dd',
  blueDark: '#123a8a',
  gold: '#ffc93c',
  white: '#ffffff',
  ink: '#0d1f10',
  panel: '#0f2a14',
  panelEdge: '#2c6b38',
  crowd: ['#ff5d5d', '#ffd23c', '#4db2ff', '#ffffff', '#ff8fd1', '#7dff8a'],
};

// Starting formation: keeper, two defenders, two attackers per side.
// RED defends the left goal and attacks right; BLUE the opposite.
export const FORMATION = {
  red: [
    { num: 1, role: 'gk', x: 64, y: 360 },
    { num: 4, role: 'def', x: 300, y: 220 },
    { num: 5, role: 'def', x: 300, y: 500 },
    { num: 9, role: 'att', x: 560, y: 300 },
    { num: 8, role: 'att', x: 560, y: 420, controlled: true },
  ],
  blue: [
    { num: 1, role: 'gk', x: 960, y: 360 },
    { num: 4, role: 'def', x: 724, y: 220 },
    { num: 5, role: 'def', x: 724, y: 500 },
    { num: 9, role: 'att', x: 464, y: 300 },
    { num: 8, role: 'att', x: 464, y: 420 },
  ],
};

export const HOOK = "90+2' WINNER";
export const FOOTER_SCOPE = '5v5 • 3 TAKTIK • 2 MODE • 90 MENIT • CORNER + THROW-IN • POWER SHOT';
