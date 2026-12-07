// main.js — the game loop: fixed 1/60 steps, one state machine
// (title -> play -> goal -> play -> fulltime), the controlled player,
// and the deterministic shot states for screenshots.
import {
  CANVAS_W, CANVAS_H, MATCH_SECONDS, WALK_SPEED, SPRINT_SPEED,
  GOAL_BANNER_TIME, SHOT_CHARGE_TIME,
} from './config.js';
import { createWorld, placeKickoff, updateBall, contestBall, separatePlayers, movePlayerToward } from './world.js';
import { createInput } from './input.js';
import { updateAI } from './ai.js';
import { updateStamina, canSprint } from './stamina.js';
import { pickReceiver, doPass } from './passing.js';
import { createShotCharge, chargePower, fireShot, goalAim } from './shooting.js';
import { createCrowd, updateCrowd } from './crowd.js';
import { createAudio } from './audio.js';
import { render } from './render.js';
import {
  drawScoreboard, drawPowerBar, drawHint, drawTitle, drawGoalBanner, drawFullTime,
} from './ui.js';
import { applyShot } from './shots.js';
import { mulberry32 } from './random.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = CANVAS_W;
canvas.height = CANVAS_H;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seed = parseInt(params.get('seed') || '1', 10) || 1;
const rand = mulberry32(seed);

const game = {
  world: createWorld(),
  crowd: createCrowd(seed),
  audio: createAudio(),
  input: createInput(canvas),
  fx: { arrow: null },
  controlled: null,
  shotCharge: createShotCharge(),
  chargeHeld: 0,
  time: 0, // wall time for crowd bounce only — never gameplay
  shotMode: Boolean(shot),
};

function nearestToBall(team) {
  const b = game.world.ball;
  let best = null;
  let bestD = Infinity;
  for (const p of game.world.players) {
    if (p.team !== team) continue;
    const d = Math.hypot(p.x - b.x, p.y - b.y);
    if (d < bestD) {
      bestD = d;
      best = p;
    }
  }
  return best;
}

function switchControl() {
  // Control follows the ball: whoever is closest on MERAH takes it.
  const next = nearestToBall(game.world.players[0].team);
  if (next) {
    for (const p of game.world.players) p.active = false;
    next.active = true;
    game.controlled = next;
  }
}

function onGoal(teamKey) {
  const world = game.world;
  if (teamKey === 'home') world.scoreHome += 1;
  else world.scoreAway += 1;
  world.lastScorer = teamKey === 'home' ? 'MERAH' : 'BIRU';
  world.phase = 'goal';
  world.phaseT = 0;
  world.goalFlash = GOAL_BANNER_TIME;
  game.crowd.excitement = 1;
  game.audio.goal();
  game.audio.whistle();
}

function update(dt) {
  const world = game.world;
  const input = game.input;
  game.time += dt;

  if (world.phase === 'title') {
    if (input.anyKeyPressed || game.shotMode) {
      world.phase = 'play';
      world.elapsed = 0;
      placeKickoff(world, 'home');
      switchControl();
    }
    return;
  }

  if (world.phase === 'fulltime') {
    if (input.restartPressed) {
      world.scoreHome = 0;
      world.scoreAway = 0;
      world.elapsed = 0;
      world.phase = 'play';
      placeKickoff(world, 'home');
      switchControl();
    }
    return;
  }

  if (world.phase === 'goal') {
    world.phaseT += dt;
    updateCrowd(game.crowd, dt);
    if (world.phaseT >= GOAL_BANNER_TIME) {
      world.phase = 'play';
      placeKickoff(world, world.lastScorer === 'MERAH' ? 'away' : 'home');
      switchControl();
    }
    return;
  }

  // --- phase: play ---
  world.elapsed += dt;
  if (world.elapsed >= MATCH_SECONDS) {
    world.elapsed = MATCH_SECONDS;
    world.phase = 'fulltime';
    game.audio.whistle(true);
    return;
  }

  const ball = world.ball;
  const controlled = game.controlled;

  // Keep control on the closest MERAH player when the ball is free.
  if (!ball.owner || ball.owner.team.key !== 'home') switchControl();

  // --- controlled player movement ---
  if (controlled) {
    const wantSprint = input.sprint && canSprint(controlled.stamina);
    const speed = wantSprint ? SPRINT_SPEED : WALK_SPEED;
    updateStamina(controlled.stamina, wantSprint && (input.moveX !== 0 || input.moveY !== 0), dt);
    if (input.moveX !== 0 || input.moveY !== 0) {
      controlled.x += input.moveX * speed * dt;
      controlled.y += input.moveY * speed * dt;
      controlled.vx = input.moveX * speed;
      controlled.vy = input.moveY * speed;
      controlled.faceX = input.moveX;
      controlled.faceY = input.moveY;
      const px = Math.max(48 + 15, Math.min(48 + 1184 - 15, controlled.x));
      const py = Math.max(96 + 15, Math.min(96 + 528 - 15, controlled.y));
      controlled.x = px;
      controlled.y = py;
    } else {
      controlled.vx = 0;
      controlled.vy = 0;
    }
  }

  // --- pass ---
  if (input.passPressed && ball.owner === controlled) {
    const mates = game.world.players.filter((p) => p.team.key === 'home');
    const receiver = pickReceiver(controlled, mates);
    if (receiver) {
      doPass(ball, controlled, receiver, game.fx);
      game.audio.pass();
    }
  }

  // --- charged shot (hold Space, release to fire) ---
  if (ball.owner === controlled) {
    if (input.shootHeld) {
      game.chargeHeld += dt;
      game.shotCharge.power = chargePower(game.chargeHeld);
    } else if (input.shootPressed) {
      const aim = goalAim(controlled, rand);
      fireShot(ball, controlled, aim.x, aim.y, game.shotCharge.power);
      game.audio.kick();
      game.chargeHeld = 0;
      game.shotCharge.power = 0;
    } else {
      game.chargeHeld = 0;
      game.shotCharge.power = 0;
    }
  } else {
    game.chargeHeld = 0;
    game.shotCharge.power = 0;
  }

  // --- mouse click: shoot at the cursor ---
  if (input.clickShoot && ball.owner === controlled) {
    fireShot(ball, controlled, input.clickShoot.x, input.clickShoot.y, 0.75);
    game.audio.kick();
  }

  // --- AI, ball, contests ---
  updateAI(world, dt, controlled);
  updateBall(world, dt, onGoal);
  contestBall(world);
  separatePlayers(world);
  if (game.fx.arrow) {
    game.fx.arrow.t -= dt;
    if (game.fx.arrow.t <= 0) game.fx.arrow = null;
  }
  updateCrowd(game.crowd, dt);

  // Ball carrier is always the active player for the team in possession.
  if (ball.owner && ball.owner.team.key === 'home' && ball.owner !== controlled) {
    switchControl();
  }
}

function draw() {
  const world = game.world;
  render(ctx, game);
  drawScoreboard(ctx, world);
  if (world.phase === 'play') {
    drawPowerBar(ctx, game.shotCharge.power);
    drawHint(ctx);
  }
  if (world.phase === 'title') drawTitle(ctx);
  if (world.phase === 'goal') drawGoalBanner(ctx, world.lastScorer || 'MERAH');
  if (world.phase === 'fulltime') drawFullTime(ctx, world);
}

// Fixed-step loop: dt = 1/60, deterministic for a given seed.
let last = performance.now();
let acc = 0;
const STEP = 1 / 60;
function frame(now) {
  // Screenshot mode freezes the staged moment: the clock and the ball
  // stay exactly where ?shot= put them, so renders are reproducible.
  if (game.shotMode) {
    draw();
    return;
  }
  let elapsed = (now - last) / 1000;
  last = now;
  if (elapsed > 0.25) elapsed = 0.25;
  acc += elapsed;
  while (acc >= STEP) {
    update(STEP);
    acc -= STEP;
  }
  draw();
  game.input.endFrame();
  requestAnimationFrame(frame);
}

if (shot) {
  applyShot(game, shot, seed);
} else {
  game.world.phase = 'title';
}
requestAnimationFrame(frame);
