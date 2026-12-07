// world.js — players, ball physics, possession, goals and kickoffs.
// The ball is a point with velocity and a height (z) for rising shots;
// players are circles that chase, dribble and tackle by proximity.
import {
  PITCH, GOAL_MOUTH, GOAL_DEPTH, PLAYER_R, BALL_R, BALL_FRICTION,
  BALL_STOP, DRIBBLE_DIST, KICK_RANGE, FORMATION, TEAMS,
} from './config.js';
import { createStamina } from './stamina.js';

export function createPlayer(team, slot, index) {
  const spot = FORMATION[slot];
  return {
    team, index, number: index + 1, role: spot.role,
    fx: spot.fx, fy: spot.fy,
    x: 0, y: 0, vx: 0, vy: 0,
    faceX: team.side, faceY: 0,
    stamina: createStamina(),
    active: false,
  };
}

export function createWorld() {
  const players = [];
  for (const side of ['home', 'away']) {
    const team = TEAMS[side];
    for (let i = 0; i < 5; i++) players.push(createPlayer(team, i, i));
  }
  const ball = { x: 0, y: 0, vx: 0, vy: 0, z: 0, vz: 0, owner: null, trail: [] };
  const world = {
    players, ball,
    scoreHome: 0, scoreAway: 0,
    elapsed: 0, // real seconds of match time played
    phase: 'title', // title | play | goal | fulltime
    phaseT: 0, // seconds spent in the current phase
    lastScorer: null,
    goalFlash: 0,
  };
  placeKickoff(world, 'home');
  return world;
}

function placeAt(world, p) {
  const homeX = PITCH.x + p.fx * PITCH.w;
  const awayX = PITCH.x + PITCH.w - p.fx * PITCH.w;
  p.x = p.team.side < 0 ? homeX : awayX;
  p.y = PITCH.y + p.fy * PITCH.h;
  p.vx = 0;
  p.vy = 0;
  p.faceX = p.team.side;
  p.faceY = 0;
}

// Kickoff: everyone on their formation spot, ball dead centre.
export function placeKickoff(world, kickoffTeam) {
  for (const p of world.players) placeAt(world, p);
  const b = world.ball;
  b.x = PITCH.x + PITCH.w / 2;
  b.y = PITCH.y + PITCH.h / 2;
  b.vx = 0;
  b.vy = 0;
  b.z = 0;
  b.vz = 0;
  b.owner = null;
  b.trail = [];
  // The kickoff team's nearest forward starts with the ball at his feet.
  const taker = world.players.find(
    (p) => p.team.key === kickoffTeam && p.role === 'forward',
  );
  if (taker) {
    b.x = taker.x + taker.team.side * DRIBBLE_DIST;
    b.y = taker.y;
    b.owner = taker;
  }
}

function clampToPitch(p) {
  p.x = Math.max(PITCH.x + PLAYER_R, Math.min(PITCH.x + PITCH.w - PLAYER_R, p.x));
  p.y = Math.max(PITCH.y + PLAYER_R, Math.min(PITCH.y + PITCH.h - PLAYER_R, p.y));
}

// Move one player toward (tx, ty) at `speed`, with simple separation.
export function movePlayerToward(world, p, tx, ty, speed, dt) {
  const dx = tx - p.x;
  const dy = ty - p.y;
  const dist = Math.hypot(dx, dy);
  if (dist < 2) {
    p.vx = 0;
    p.vy = 0;
    return;
  }
  const step = Math.min(dist, speed * dt);
  p.x += (dx / dist) * step;
  p.y += (dy / dist) * step;
  p.vx = (dx / dist) * speed;
  p.vy = (dy / dist) * speed;
  p.faceX = dx / dist;
  p.faceY = dy / dist;
  clampToPitch(p);
}

// Keep players from stacking on top of each other.
export function separatePlayers(world) {
  const ps = world.players;
  for (let i = 0; i < ps.length; i++) {
    for (let j = i + 1; j < ps.length; j++) {
      const a = ps[i];
      const b = ps[j];
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const d = Math.hypot(dx, dy);
      const min = PLAYER_R * 2 - 2;
      if (d > 0.01 && d < min) {
        const push = (min - d) / 2;
        const nx = dx / d;
        const ny = dy / d;
        a.x -= nx * push;
        a.y -= ny * push;
        b.x += nx * push;
        b.y += ny * push;
      }
    }
  }
}

// Ball physics: friction, height arc, walls bounce, goal mouths score.
export function updateBall(world, dt, onGoal) {
  const b = world.ball;
  if (b.owner) {
    const o = b.owner;
    b.x = o.x + o.faceX * DRIBBLE_DIST;
    b.y = o.y + o.faceY * DRIBBLE_DIST;
    b.vx = 0;
    b.vy = 0;
    b.z = 0;
    b.vz = 0;
    b.trail = [];
    return;
  }
  const f = Math.pow(BALL_FRICTION, dt * 60);
  b.vx *= f;
  b.vy *= f;
  b.x += b.vx * dt;
  b.y += b.vy * dt;
  b.z += b.vz * dt;
  b.vz -= 900 * dt; // gravity pulls a rising shot back down
  if (b.z < 0) {
    b.z = 0;
    b.vz = 0;
  }
  if (Math.hypot(b.vx, b.vy) < BALL_STOP && b.z === 0) {
    b.vx = 0;
    b.vy = 0;
  }
  b.trail.push({ x: b.x, y: b.y });
  if (b.trail.length > 14) b.trail.shift();

  const top = PITCH.y;
  const bottom = PITCH.y + PITCH.h;
  const midY = PITCH.y + PITCH.h / 2;
  const inMouth = Math.abs(b.y - midY) < GOAL_MOUTH / 2;
  // Left / right lines: bounce unless the ball is in the goal mouth.
  if (b.x < PITCH.x + BALL_R) {
    if (inMouth && b.z < 40) {
      onGoal('away');
      return;
    }
    b.x = PITCH.x + BALL_R;
    b.vx = Math.abs(b.vx) * 0.7;
  }
  if (b.x > PITCH.x + PITCH.w - BALL_R) {
    if (inMouth && b.z < 40) {
      onGoal('home');
      return;
    }
    b.x = PITCH.x + PITCH.w - BALL_R;
    b.vx = -Math.abs(b.vx) * 0.7;
  }
  if (b.y < top + BALL_R) {
    b.y = top + BALL_R;
    b.vy = Math.abs(b.vy) * 0.7;
  }
  if (b.y > bottom - BALL_R) {
    b.y = bottom - BALL_R;
    b.vy = -Math.abs(b.vy) * 0.7;
  }
}

// A free ball is won by the nearest player inside kick range.
export function contestBall(world) {
  const b = world.ball;
  if (b.owner || b.z > 26) return;
  let best = null;
  let bestD = KICK_RANGE;
  for (const p of world.players) {
    const d = Math.hypot(p.x - b.x, p.y - b.y);
    if (d < bestD) {
      bestD = d;
      best = p;
    }
  }
  if (best) {
    b.owner = best;
    b.vx = 0;
    b.vy = 0;
  }
}

export function goalMouthCenter(team) {
  return {
    x: team.side < 0 ? PITCH.x + PITCH.w : PITCH.x,
    y: PITCH.y + PITCH.h / 2,
  };
}

export { GOAL_DEPTH };
