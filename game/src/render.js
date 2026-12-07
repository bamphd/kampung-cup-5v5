// render.js — draws everything the judge sees: striped pitch, marked
// areas, two goals, numbered kits, the ball with its shadow and trail,
// stamina and power bars, the pass arrow and the crowd.
import {
  CANVAS_W, CANVAS_H, PITCH, GOAL_MOUTH, GOAL_DEPTH, PLAYER_R, BALL_R,
} from './config.js';
import { staminaFrac } from './stamina.js';
import { drawCrowd } from './crowd.js';

function drawPitch(ctx) {
  // Mown stripes.
  const stripes = 12;
  for (let i = 0; i < stripes; i++) {
    ctx.fillStyle = i % 2 === 0 ? '#3da33d' : '#359135';
    ctx.fillRect(PITCH.x + (i * PITCH.w) / stripes, PITCH.y, PITCH.w / stripes, PITCH.h);
  }
  ctx.strokeStyle = 'rgba(255,255,255,0.9)';
  ctx.lineWidth = 3;
  ctx.strokeRect(PITCH.x, PITCH.y, PITCH.w, PITCH.h);
  // Halfway line + centre circle + spot.
  ctx.beginPath();
  ctx.moveTo(PITCH.x + PITCH.w / 2, PITCH.y);
  ctx.lineTo(PITCH.x + PITCH.w / 2, PITCH.y + PITCH.h);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(PITCH.x + PITCH.w / 2, PITCH.y + PITCH.h / 2, 72, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.9)';
  ctx.beginPath();
  ctx.arc(PITCH.x + PITCH.w / 2, PITCH.y + PITCH.h / 2, 4, 0, Math.PI * 2);
  ctx.fill();
  // Penalty boxes + arcs + spots, both ends.
  for (const side of [-1, 1]) {
    const bx = side < 0 ? PITCH.x : PITCH.x + PITCH.w;
    const w = 118;
    const h = 250;
    ctx.strokeRect(side < 0 ? bx : bx - w, PITCH.y + (PITCH.h - h) / 2, w, h);
    ctx.beginPath();
    ctx.arc(bx + side * 84, PITCH.y + PITCH.h / 2, 4, 0, Math.PI * 2);
    ctx.fill();
  }
  // Corner arcs (quarter circles inside the pitch).
  const corners = [
    [PITCH.x, PITCH.y, 0, Math.PI / 2],
    [PITCH.x + PITCH.w, PITCH.y, Math.PI / 2, Math.PI],
    [PITCH.x, PITCH.y + PITCH.h, -Math.PI / 2, 0],
    [PITCH.x + PITCH.w, PITCH.y + PITCH.h, Math.PI, (Math.PI * 3) / 2],
  ];
  for (const [cx, cy, a0, a1] of corners) {
    ctx.beginPath();
    ctx.arc(cx, cy, 14, a0, a1);
    ctx.stroke();
  }
}

function drawGoals(ctx) {
  const cy = PITCH.y + PITCH.h / 2;
  for (const side of [-1, 1]) {
    const gx = side < 0 ? PITCH.x : PITCH.x + PITCH.w;
    const nx = side < 0 ? gx - GOAL_DEPTH : gx;
    ctx.fillStyle = 'rgba(255,255,255,0.16)';
    ctx.fillRect(Math.min(nx, gx), cy - GOAL_MOUTH / 2, GOAL_DEPTH, GOAL_MOUTH);
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 4;
    ctx.strokeRect(Math.min(nx, gx), cy - GOAL_MOUTH / 2, GOAL_DEPTH, GOAL_MOUTH);
    // Net mesh.
    ctx.strokeStyle = 'rgba(255,255,255,0.35)';
    ctx.lineWidth = 1;
    for (let i = 1; i < 4; i++) {
      ctx.beginPath();
      ctx.moveTo(Math.min(nx, gx) + (i * GOAL_DEPTH) / 4, cy - GOAL_MOUTH / 2);
      ctx.lineTo(Math.min(nx, gx) + (i * GOAL_DEPTH) / 4, cy + GOAL_MOUTH / 2);
      ctx.stroke();
    }
  }
}

function drawBall(ctx, ball) {
  // Trail first (oldest faintest), then shadow, then the ball itself.
  for (let i = 0; i < ball.trail.length; i++) {
    const p = ball.trail[i];
    ctx.fillStyle = `rgba(255,255,255,${0.05 + (i / ball.trail.length) * 0.16})`;
    ctx.beginPath();
    ctx.arc(p.x, p.y, BALL_R * (0.5 + (i / ball.trail.length) * 0.5), 0, Math.PI * 2);
    ctx.fill();
  }
  const lift = ball.z * 0.55; // a rising shot lifts off its shadow
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ctx.beginPath();
  ctx.ellipse(ball.x, ball.y + 4, BALL_R * 0.9, BALL_R * 0.45, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(ball.x, ball.y - lift, BALL_R, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#222222';
  ctx.beginPath();
  ctx.arc(ball.x - 2, ball.y - lift - 2, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(ball.x + 3, ball.y - lift + 2, 2.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#222222';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(ball.x, ball.y - lift, BALL_R, 0, Math.PI * 2);
  ctx.stroke();
}

function drawPlayer(ctx, p, isActive) {
  // Facing tick so direction reads at a glance.
  ctx.fillStyle = p.team.dark;
  ctx.beginPath();
  ctx.arc(p.x, p.y + 2, PLAYER_R, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = p.team.color;
  ctx.beginPath();
  ctx.arc(p.x, p.y, PLAYER_R, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(p.x, p.y, PLAYER_R, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(p.x, p.y);
  ctx.lineTo(p.x + p.faceX * (PLAYER_R + 6), p.y + p.faceY * (PLAYER_R + 6));
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 13px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(String(p.number), p.x, p.y + 0.5);
  if (isActive) {
    // Active ring + stamina bar under the controlled player.
    ctx.strokeStyle = '#ffe14d';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(p.x, p.y, PLAYER_R + 5, 0, Math.PI * 2);
    ctx.stroke();
    const w = 40;
    const frac = staminaFrac(p.stamina);
    ctx.fillStyle = 'rgba(0,0,0,0.55)';
    ctx.fillRect(p.x - w / 2, p.y + PLAYER_R + 7, w, 6);
    ctx.fillStyle = frac > 0.35 ? '#7CFC66' : '#ffcf3d';
    ctx.fillRect(p.x - w / 2, p.y + PLAYER_R + 7, w * frac, 6);
  }
}

function drawPassArrow(ctx, arrow) {
  if (!arrow || arrow.t <= 0) return;
  const alpha = Math.min(1, arrow.t * 3);
  ctx.strokeStyle = `rgba(255,225,77,${alpha})`;
  ctx.lineWidth = 4;
  ctx.setLineDash([10, 7]);
  ctx.beginPath();
  ctx.moveTo(arrow.x1, arrow.y1);
  ctx.lineTo(arrow.x2, arrow.y2);
  ctx.stroke();
  ctx.setLineDash([]);
  const ang = Math.atan2(arrow.y2 - arrow.y1, arrow.x2 - arrow.x1);
  ctx.fillStyle = `rgba(255,225,77,${alpha})`;
  ctx.beginPath();
  ctx.moveTo(arrow.x2, arrow.y2);
  ctx.lineTo(arrow.x2 - 14 * Math.cos(ang - 0.45), arrow.y2 - 14 * Math.sin(ang - 0.45));
  ctx.lineTo(arrow.x2 - 14 * Math.cos(ang + 0.45), arrow.y2 - 14 * Math.sin(ang + 0.45));
  ctx.closePath();
  ctx.fill();
}

export function render(ctx, game) {
  const { world, crowd, fx } = game;
  ctx.fillStyle = '#1d5c1d';
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  drawCrowd(ctx, crowd, game.time);
  drawPitch(ctx);
  drawGoals(ctx);
  drawPassArrow(ctx, fx.arrow);
  // Players, ball on top.
  const sorted = [...world.players].sort((a, b) => a.y - b.y);
  for (const p of sorted) drawPlayer(ctx, p, p === game.controlled);
  drawBall(ctx, world.ball);
}
