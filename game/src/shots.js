// Gobble Dash — screenshot presets: ?shot=start|play|kitchen|end drives the game
// into a fixed, readable state so a capture script can photograph the real game.
import { CONFIG } from './config.js';
import { startRun } from './game.js';
import { turkeyJump } from './turkey.js';

// A silent autopilot for captures: jump the nearest danger in time, so the
// photographed run stays alive through the kitchen without a human at the keys.
const silentSounds = { jump: () => {}, doubleJump: () => {} };

function autopilotStep(game) {
  const turkey = game.turkey;
  const ahead = game.level.obstacles
    .filter((ob) => ob.x > turkey.x - 30 && ob.x - turkey.x < 210)
    .sort((a, b) => a.x - b.x)[0];
  if (ahead && turkey.onGround) turkeyJump(turkey, silentSounds);
  else if (ahead && !turkey.onGround && turkey.vy > 200 && turkey.jumps === 1 && ahead.x - turkey.x < 130) {
    turkeyJump(turkey, silentSounds);
  }
  game.__step(1 / 60);
}

function runAutopilot(game, steps) {
  for (let i = 0; i < steps; i++) {
    if (game.state !== 'playing') break;
    autopilotStep(game);
  }
}

export function applyShot(game, shot, seed) {
  const s = seed || 1;
  if (shot === 'start') {
    game.state = 'title';
    game.time = 1.2;
  } else if (shot === 'play') {
    startRun(game, s);
    runAutopilot(game, 260);
    // Freeze the turkey mid-jump over the farmyard for a lively cover shot.
    game.turkey.y = CONFIG.groundY - 200;
    game.turkey.vy = -300;
    game.turkey.onGround = false;
    game.flash = '';
    game.flashTimer = 0;
  } else if (shot === 'kitchen') {
    startRun(game, s + 7);
    game.level.distance = 950;
    runAutopilot(game, 420);
    game.level.distance = Math.max(game.level.distance, 1010);
    game.flash = '';
    game.flashTimer = 0;
  } else if (shot === 'end') {
    startRun(game, s + 3);
    game.level.distance = CONFIG.escapeDistance - 2;
    runAutopilot(game, 30);
    // If the simulated run did not finish it, force the escaped screen.
    if (game.state === 'playing') {
      game.score += 1000;
      game.level.distance = CONFIG.escapeDistance;
      game.state = 'escaped';
    }
  } else if (shot === 'caught') {
    startRun(game, s + 5);
    for (let i = 0; i < 120; i++) game.__step(1 / 60);
    game.lives = 0;
    game.state = 'caught';
  }
  game.time = game.time || 1;
  window.__shotReady = true;
}
