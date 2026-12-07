// shooting.js — hold Space to charge a shot, release to fire. A charged
// shot rises (ball z arc) and flies faster; a tap is a weak daisy-cutter.
// Mouse click shoots straight at the cursor instead.
import { SHOT_MIN_SPEED, SHOT_MAX_SPEED, SHOT_CHARGE_TIME, PITCH } from './config.js';

export function createShotCharge() {
  return { charging: false, power: 0 };
}

// power 0..1 after holding for `held` seconds.
export function chargePower(held) {
  return Math.min(1, held / SHOT_CHARGE_TIME);
}

export function fireShot(ball, from, targetX, targetY, power) {
  const dx = targetX - from.x;
  const dy = targetY - from.y;
  const dist = Math.hypot(dx, dy) || 1;
  const speed = SHOT_MIN_SPEED + (SHOT_MAX_SPEED - SHOT_MIN_SPEED) * power;
  ball.vx = (dx / dist) * speed;
  ball.vy = (dy / dist) * speed;
  ball.z = 0;
  ball.vz = 260 + 420 * power; // the shot rises, then drops
  ball.owner = null;
  return speed;
}

// Aim point for a charged shot: the middle of the enemy goal mouth,
// with a little spread so not every shot is on target.
export function goalAim(from, rand) {
  const goalX = from.team.side < 0 ? PITCH.x + PITCH.w : PITCH.x;
  const cy = PITCH.y + PITCH.h / 2;
  const spread = (rand() - 0.5) * 120;
  return { x: goalX, y: cy + spread };
}
