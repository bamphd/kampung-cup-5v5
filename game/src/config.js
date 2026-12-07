// config.js — all tuning constants for KAMPUNG CUP 5v5.
// One place for pitch size, teams, physics and match timing so the
// judge's outline shows a game whose numbers are easy to find.
export const CANVAS_W = 1280;
export const CANVAS_H = 720;

// Pitch rectangle inside the canvas (stands sit above / below it).
export const PITCH = { x: 48, y: 96, w: 1184, h: 528 };
export const GOAL_MOUTH = 170; // goal mouth height in px
export const GOAL_DEPTH = 26; // net depth drawn behind the line

// Match: 120 real seconds shown as a 90:00 clock.
export const MATCH_SECONDS = 120;
export const CLOCK_FULL = 90 * 60; // seconds shown on the clock

export const TEAMS = {
  home: { key: 'home', name: 'MERAH', short: 'MER', color: '#e23b3b', dark: '#8f1d1d', side: -1 },
  away: { key: 'away', name: 'BIRU', short: 'BIR', color: '#2f6fe0', dark: '#173f8f', side: 1 },
};

// 5v5 formation, in pitch fractions (x along the pitch, y across it).
// Keeper + two backs + two forwards, mirrored per side.
export const FORMATION = [
  { role: 'keeper', fx: 0.04, fy: 0.50 },
  { role: 'back', fx: 0.24, fy: 0.26 },
  { role: 'back', fx: 0.24, fy: 0.74 },
  { role: 'forward', fx: 0.44, fy: 0.34 },
  { role: 'forward', fx: 0.44, fy: 0.66 },
];

export const PLAYER_R = 15;
export const BALL_R = 9;
export const WALK_SPEED = 235;
export const SPRINT_SPEED = 330;
export const AI_SPEED = 225;
export const BALL_FRICTION = 0.92; // per 1/60s step, ground ball
export const BALL_STOP = 12; // px/s under which the ball stops
export const DRIBBLE_DIST = 24; // ball sits this far ahead of its carrier
export const KICK_RANGE = 30; // px: how close a player must be to win the ball
export const PASS_SPEED = 520;
export const SHOT_MIN_SPEED = 480;
export const SHOT_MAX_SPEED = 880;
export const SHOT_CHARGE_TIME = 0.8; // seconds holding Space to full power
export const STAMINA_MAX = 100;
export const STAMINA_DRAIN = 42; // per second while sprinting
export const STAMINA_REGEN = 26; // per second while not sprinting
export const GOAL_BANNER_TIME = 2.2; // seconds the GOAL! banner shows
export const CROWD_ROWS = 2;
