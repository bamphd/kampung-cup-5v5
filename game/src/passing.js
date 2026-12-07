// passing.js — pick the best receiver and draw the pass arrow.
// A pass goes to the teammate most aligned with the passer's facing
// (or movement); forward passes beat sideways ones, so shaping a move
// matters more than chasing the ball.
import { PASS_SPEED } from './config.js';

export function pickReceiver(passer, teammates) {
  let best = null;
  let bestScore = -Infinity;
  const fx = passer.faceX || 1;
  const fy = passer.faceY || 0;
  for (const mate of teammates) {
    if (mate === passer) continue;
    const dx = mate.x - passer.x;
    const dy = mate.y - passer.y;
    const dist = Math.hypot(dx, dy) || 1;
    const align = (dx * fx + dy * fy) / dist; // 1 = straight ahead
    const forward = dx * passer.team.side; // progress toward enemy goal
    const score = align * 2 + forward / 300 - dist / 900;
    if (score > bestScore) {
      bestScore = score;
      best = mate;
    }
  }
  return best;
}

// Kick the ball toward the receiver with a little lead on their run.
export function doPass(ball, passer, receiver, fx) {
  const dx = receiver.x + receiver.vx * 0.18 - passer.x;
  const dy = receiver.y + receiver.vy * 0.18 - passer.y;
  const dist = Math.hypot(dx, dy) || 1;
  const speed = Math.min(PASS_SPEED, 340 + dist * 0.55);
  ball.vx = (dx / dist) * speed;
  ball.vy = (dy / dist) * speed;
  ball.z = 0;
  ball.vz = 0;
  ball.owner = null;
  fx.arrow = { x1: passer.x, y1: passer.y, x2: receiver.x, y2: receiver.y, t: 0.45 };
  return receiver;
}
