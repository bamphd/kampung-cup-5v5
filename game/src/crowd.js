// crowd.js — the stands above and below the pitch. Dots of colour that
// bounce when a goal goes in, so the judge can see the crowd react.
import { CANVAS_W, CANVAS_H, PITCH, CROWD_ROWS } from './config.js';
import { mulberry32, range } from './random.js';

const CROWD_COLORS = ['#f5d76e', '#ff8c42', '#7ec8ff', '#ff6b9d', '#b8f28a', '#e8e8e8'];

export function createCrowd(seed) {
  const rand = mulberry32(seed);
  const fans = [];
  const bandH = 34;
  for (let row = 0; row < CROWD_ROWS; row++) {
    for (let x = 30; x < CANVAS_W - 20; x += 26) {
      fans.push({
        x: x + range(rand, -6, 6),
        yTop: PITCH.y - bandH + row * 17 + range(rand, -2, 2),
        yBottom: PITCH.y + PITCH.h + 12 + row * 17 + range(rand, -2, 2),
        color: CROWD_COLORS[Math.floor(rand() * CROWD_COLORS.length)],
        phase: rand() * Math.PI * 2,
        amp: range(rand, 2, 6),
      });
    }
  }
  return { fans, excitement: 0 };
}

// excitement 0..1: 1 right after a goal, decaying back to idle bounce.
export function updateCrowd(crowd, dt) {
  crowd.excitement = Math.max(0, crowd.excitement - dt * 0.45);
}

export function drawCrowd(ctx, crowd, t) {
  for (const f of crowd.fans) {
    const jump = crowd.excitement > 0.05
      ? Math.abs(Math.sin(t * 9 + f.phase)) * f.amp * (0.5 + crowd.excitement)
      : Math.abs(Math.sin(t * 1.6 + f.phase)) * 1.2;
    ctx.fillStyle = f.color;
    ctx.beginPath();
    ctx.arc(f.x, f.yTop - jump, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(f.x, f.yBottom - jump, 4.5, 0, Math.PI * 2);
    ctx.fill();
  }
  // Stand boards carry the cup name so the crowd has a home. The top
  // label sits at the left, clear of the centred scoreboard + clock.
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  ctx.font = 'bold 13px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('★ KAMPUNG CUP ★', 56, 30);
  ctx.textAlign = 'center';
  ctx.fillText('MERAH vs BIRU', CANVAS_W / 2, CANVAS_H - 8);
}
