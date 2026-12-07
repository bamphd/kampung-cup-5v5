// ai.js — teammates hold shape and support the carrier; opponents press
// the ball and mark up. No randomness in decisions: the same seed plays
// the same way, so screenshots stay reproducible.
import { PITCH, AI_SPEED } from './config.js';
import { movePlayerToward } from './world.js';

function formationSpot(p) {
  const homeX = PITCH.x + p.fx * PITCH.w;
  const awayX = PITCH.x + PITCH.w - p.fx * PITCH.w;
  return {
    x: p.team.side < 0 ? homeX : awayX,
    y: PITCH.y + p.fy * PITCH.h,
  };
}

// Where a player should stand when his team has the ball: push up the
// pitch a little and spread wide, so passing lanes stay open.
function attackingSpot(p, ball) {
  const spot = formationSpot(p);
  const push = 0.14 * PITCH.w * p.team.side;
  const towardBall = (ball.y - spot.y) * 0.18;
  return { x: spot.x + push, y: spot.y + towardBall };
}

// Where a player should stand when defending: drop back and tuck in
// between the ball and his own goal.
function defendingSpot(p, ball) {
  const spot = formationSpot(p);
  const ownGoalX = p.team.side < 0 ? PITCH.x : PITCH.x + PITCH.w;
  const tuck = (ownGoalX - spot.x) * 0.22;
  const towardBall = (ball.y - spot.y) * 0.3;
  return { x: spot.x + tuck, y: spot.y + towardBall };
}

export function updateAI(world, dt, controlled) {
  const ball = world.ball;
  const carrier = ball.owner;
  for (const p of world.players) {
    if (p === controlled) continue;
    if (carrier === p) continue; // the carrier is driven by dribble logic
    const myTeamHasIt = carrier && carrier.team === p.team;
    if (!carrier) {
      // Loose ball: the two nearest players chase, everyone else holds.
      const d = Math.hypot(p.x - ball.x, p.y - ball.y);
      const mates = world.players.filter((q) => q.team === p.team && q !== controlled);
      const nearest = mates.reduce((a, q) =>
        (Math.hypot(q.x - ball.x, q.y - ball.y) < Math.hypot(a.x - ball.x, a.y - ball.y) ? q : a), p);
      if (p === nearest) {
        movePlayerToward(world, p, ball.x, ball.y, AI_SPEED * 1.08, dt);
      } else {
        const spot = formationSpot(p);
        movePlayerToward(world, p, spot.x, spot.y, AI_SPEED * 0.6, dt);
      }
      continue;
    }
    if (myTeamHasIt) {
      // Support run: spread out, offer a lane.
      const spot = attackingSpot(p, ball);
      movePlayerToward(world, p, spot.x, spot.y, AI_SPEED * 0.75, dt);
    } else {
      // Defend: the nearest two press the carrier, the rest tuck in.
      const d = Math.hypot(p.x - carrier.x, p.y - carrier.y);
      const mates = world.players.filter((q) => q.team === p.team && q !== controlled && q !== carrier);
      const sorted = [...mates].sort((a, b) =>
        Math.hypot(a.x - carrier.x, a.y - carrier.y) - Math.hypot(b.x - carrier.x, b.y - carrier.y));
      if (sorted[0] === p || sorted[1] === p) {
        movePlayerToward(world, p, carrier.x, carrier.y, AI_SPEED * 1.02, dt);
      } else {
        const spot = defendingSpot(p, ball);
        movePlayerToward(world, p, spot.x, spot.y, AI_SPEED * 0.7, dt);
      }
    }
  }
  // The keeper never leaves his box: clamp him near his own goal line.
  for (const p of world.players) {
    if (p.role !== 'keeper') continue;
    const ownGoalX = p.team.side < 0 ? PITCH.x : PITCH.x + PITCH.w;
    const dir = p.team.side < 0 ? 1 : -1;
    const minX = ownGoalX + dir * 6;
    const maxX = ownGoalX + dir * 92;
    p.x = Math.max(Math.min(minX, maxX), Math.min(Math.max(minX, maxX), p.x));
    // Shuffle along the line to track the ball's height.
    const targetY = PITCH.y + PITCH.h / 2 + (ball.y - (PITCH.y + PITCH.h / 2)) * 0.45;
    p.y += Math.max(-140 * dt, Math.min(140 * dt, targetY - p.y));
  }
}
