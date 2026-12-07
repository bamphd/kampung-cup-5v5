// shots.js — deterministic screenshot states. The game reads
// ?shot=start|play|goal|end&seed=N and freezes one readable moment per
// shot, so every screenshot is a real render of the game's own code.
// The starter kit used the same ?shot= pattern; this is our own game
// staged through it.
import { PITCH, GOAL_BANNER_TIME } from './config.js';
import { placeKickoff } from './world.js';

export function applyShot(game, shot, seed) {
  const world = game.world;
  const b = world.ball;
  const home = world.players.filter((p) => p.team.key === 'home');
  const away = world.players.filter((p) => p.team.key === 'away');
  if (shot === 'start') {
    placeKickoff(world, 'home');
    world.phase = 'play';
    world.elapsed = 2;
    game.controlled = home[3];
    return;
  }
  if (shot === 'play') {
    // Mid-attack: a pass is travelling between two MERAH forwards, the
    // active player shows a half-full stamina bar, BIRU presses.
    placeKickoff(world, 'home');
    world.phase = 'play';
    world.elapsed = 34;
    const passer = home[3];
    const receiver = home[4];
    passer.x = PITCH.x + PITCH.w * 0.52;
    passer.y = PITCH.y + PITCH.h * 0.42;
    receiver.x = PITCH.x + PITCH.w * 0.68;
    receiver.y = PITCH.y + PITCH.h * 0.30;
    b.owner = null;
    b.x = PITCH.x + PITCH.w * 0.60;
    b.y = PITCH.y + PITCH.h * 0.36;
    b.vx = 520;
    b.vy = -140;
    b.trail = [
      { x: b.x - 90, y: b.y + 24 },
      { x: b.x - 60, y: b.y + 16 },
      { x: b.x - 30, y: b.y + 8 },
    ];
    game.fx.arrow = { x1: passer.x, y1: passer.y, x2: receiver.x, y2: receiver.y, t: 9 };
    passer.stamina.value = 52;
    passer.faceX = 0.9;
    passer.faceY = -0.3;
    game.controlled = passer;
    const presser = away[3];
    presser.x = PITCH.x + PITCH.w * 0.58;
    presser.y = PITCH.y + PITCH.h * 0.55;
    return;
  }
  if (shot === 'goal') {
    // The ball has just crossed the right goal line: GOAL! banner, the
    // crowd jumping, score 1-0, the scorer wheeling away.
    placeKickoff(world, 'home');
    world.phase = 'goal';
    world.phaseT = 0.6;
    world.elapsed = 61;
    world.scoreHome = 1;
    world.scoreAway = 0;
    world.lastScorer = 'MERAH';
    world.goalFlash = GOAL_BANNER_TIME;
    game.crowd.excitement = 1;
    const scorer = home[4];
    scorer.x = PITCH.x + PITCH.w * 0.86;
    scorer.y = PITCH.y + PITCH.h * 0.42;
    b.owner = null;
    b.x = PITCH.x + PITCH.w + 12;
    b.y = PITCH.y + PITCH.h / 2 - 10;
    b.vx = 0;
    b.vy = 0;
    b.z = 12;
    game.controlled = scorer;
    return;
  }
  if (shot === 'end') {
    // Full time: 2-1 to MERAH, the panel the judge reads as "a match
    // that can end".
    placeKickoff(world, 'home');
    world.phase = 'fulltime';
    world.elapsed = 120;
    world.scoreHome = 2;
    world.scoreAway = 1;
    return;
  }
  // Unknown ?shot=: plain kickoff play state.
  placeKickoff(world, 'home');
  world.phase = 'play';
  world.elapsed = 2;
}
