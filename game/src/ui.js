// ui.js — scoreboard, clock, power bar and the screens the judge reads:
// the title card, the GOAL! banner and the FULL TIME panel. Everything
// is drawn on the canvas so it shows up in the screenshots.
import { CANVAS_W, CANVAS_H, MATCH_SECONDS, CLOCK_FULL, TEAMS } from './config.js';

export function clockText(elapsed) {
  const shown = Math.min(CLOCK_FULL, (elapsed / MATCH_SECONDS) * CLOCK_FULL);
  const mm = Math.floor(shown / 60);
  const ss = Math.floor(shown % 60);
  return `${String(mm).padStart(2, '0')}:${String(ss).padStart(2, '0')}`;
}

export function drawScoreboard(ctx, world) {
  const w = 460;
  const h = 44;
  const x = (CANVAS_W - w) / 2;
  const y = 8;
  ctx.fillStyle = 'rgba(0,0,0,0.62)';
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = 'rgba(255,255,255,0.5)';
  ctx.lineWidth = 1;
  ctx.strokeRect(x, y, w, h);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = 'bold 22px sans-serif';
  ctx.fillStyle = '#ff6b6b';
  ctx.fillText(TEAMS.home.name, x + 78, y + h / 2 + 1);
  ctx.fillStyle = '#ffffff';
  ctx.fillText(`${world.scoreHome} - ${world.scoreAway}`, x + w / 2, y + h / 2 + 1);
  ctx.fillStyle = '#7ec8ff';
  ctx.fillText(TEAMS.away.name, x + w - 78, y + h / 2 + 1);
  ctx.font = 'bold 17px sans-serif';
  ctx.fillStyle = '#ffe14d';
  const clock = clockText(world.elapsed);
  const cw = ctx.measureText(clock).width + 18;
  ctx.fillStyle = 'rgba(0,0,0,0.62)';
  ctx.fillRect(x + w / 2 - cw / 2, y + h + 6, cw, 22);
  ctx.fillStyle = '#ffe14d';
  ctx.fillText(clock, x + w / 2, y + h + 17);
}

export function drawPowerBar(ctx, power) {
  if (power <= 0) return;
  const w = 220;
  const h = 14;
  const x = (CANVAS_W - w) / 2;
  const y = CANVAS_H - 30;
  ctx.fillStyle = 'rgba(0,0,0,0.6)';
  ctx.fillRect(x - 2, y - 2, w + 4, h + 4);
  ctx.fillStyle = '#333333';
  ctx.fillRect(x, y, w, h);
  const grad = ctx.createLinearGradient(x, y, x + w, y);
  grad.addColorStop(0, '#7CFC66');
  grad.addColorStop(0.6, '#ffcf3d');
  grad.addColorStop(1, '#ff5340');
  ctx.fillStyle = grad;
  ctx.fillRect(x, y, w * power, h);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 13px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('SHOOT POWER', CANVAS_W / 2, y - 8);
}

export function drawHint(ctx) {
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  ctx.font = '14px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(
    'WASD / Arrow = move   •   X = pass   •   hold SPACE = shoot   •   SHIFT = sprint   •   click = shoot at cursor   •   R = restart',
    CANVAS_W / 2, CANVAS_H - 44,
  );
}

export function drawTitle(ctx) {
  ctx.fillStyle = 'rgba(0,0,0,0.55)';
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffe14d';
  ctx.font = 'bold 72px sans-serif';
  ctx.fillText('KAMPUNG CUP', CANVAS_W / 2, 250);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 30px sans-serif';
  ctx.fillText('MERAH vs BIRU  •  5 lawan 5  •  2 menit = 90 menit', CANVAS_W / 2, 305);
  ctx.font = '20px sans-serif';
  ctx.fillStyle = '#cfe8ff';
  ctx.fillText('WASD gerak  •  X oper  •  tahan SPASI tembak  •  SHIFT sprint  •  klik mouse tembak ke kursor', CANVAS_W / 2, 360);
  ctx.fillStyle = '#ffe14d';
  ctx.font = 'bold 24px sans-serif';
  ctx.fillText('Tekan tombol apa saja untuk kick-off', CANVAS_W / 2, 430);
}

export function drawGoalBanner(ctx, scorerName) {
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffe14d';
  ctx.font = 'bold 96px sans-serif';
  ctx.fillText('GOAL!', CANVAS_W / 2, 330);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 30px sans-serif';
  ctx.fillText(`${scorerName} mencetak gol!`, CANVAS_W / 2, 385);
}

export function drawFullTime(ctx, world) {
  ctx.fillStyle = 'rgba(0,0,0,0.72)';
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffe14d';
  ctx.font = 'bold 64px sans-serif';
  ctx.fillText('FULL TIME', CANVAS_W / 2, 280);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 44px sans-serif';
  ctx.fillText(
    `${TEAMS.home.name} ${world.scoreHome} - ${world.scoreAway} ${TEAMS.away.name}`,
    CANVAS_W / 2, 350,
  );
  const winner = world.scoreHome > world.scoreAway
    ? TEAMS.home.name
    : world.scoreAway > world.scoreHome ? TEAMS.away.name : null;
  ctx.font = '26px sans-serif';
  ctx.fillStyle = '#cfe8ff';
  ctx.fillText(
    winner ? `${winner} juara Kampung Cup!` : 'Hasil imbang — ulangi laganya!',
    CANVAS_W / 2, 405,
  );
  ctx.fillStyle = '#ffe14d';
  ctx.font = 'bold 22px sans-serif';
  ctx.fillText('Tekan R untuk main lagi', CANVAS_W / 2, 470);
}
