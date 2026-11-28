// Gobble Dash — entrypoint: canvas setup, the frame loop, and shot mode for captures.
import { CONFIG } from './config.js';
import { createGame, drawGame, updateGame, gameJump, gameSlide, gameHide, gameConfirm, gamePause, gameMute, gameClick } from './game.js';
import { createInput } from './input.js';
import { applyShot } from './shots.js';

const canvas = document.getElementById('game');
const game = createGame(canvas);
window.__game = game;

function resizeCanvas() {
  const scale = Math.min(window.innerWidth / CONFIG.width, window.innerHeight / CONFIG.height);
  canvas.width = CONFIG.width;
  canvas.height = CONFIG.height;
  canvas.style.width = `${Math.floor(CONFIG.width * scale)}px`;
  canvas.style.height = `${Math.floor(CONFIG.height * scale)}px`;
}

window.addEventListener('resize', resizeCanvas);
resizeCanvas();

// The step the shot presets drive: one fixed update plus a draw, no wall clock.
game.__step = (dt) => {
  updateGame(game, dt);
  drawGame(game);
};

const input = createInput(canvas, {
  jump: () => gameJump(game),
  slide: () => gameSlide(game),
  hide: () => gameHide(game),
  confirm: () => gameConfirm(game),
  pause: () => gamePause(game),
  mute: () => { gameMute(game); },
  click: (x, y) => gameClick(game, x, y),
});

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seed = Number(params.get('seed') || 1);

if (shot) {
  // Capture mode: drive the game to the requested state, then draw it once.
  applyShot(game, shot, seed);
  drawGame(game);
  window.__shotReady = true;
} else {
  let last = performance.now();
  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    updateGame(game, dt);
    drawGame(game);
    input.endFrame();
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
