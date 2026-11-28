// Gobble Dash — the game itself: states, scoring, collisions, HUD and screens.
import { CONFIG, stageFor } from './config.js';
import { createTurkey, turkeyJump, turkeySlide, turkeyHide, updateTurkey, turkeyHitbox } from './turkey.js';
import { createFarmer, updateFarmer, farmerHitbox } from './farmer.js';
import { createLevel, resetLevel, updateLevel, obstacleBox, nearHaystack, boxesOverlap } from './level.js';
import { renderGame } from './render.js';
import * as sound from './audio.js';

export function createGame(canvas) {
  const ctx = canvas.getContext('2d');
  const game = {
    canvas, ctx,
    state: 'title', // title | playing | paused | caught | escaped | howto
    turkey: createTurkey(),
    farmer: createFarmer(),
    level: createLevel(),
    score: 0,
    corn: 0,
    lives: CONFIG.lives,
    gap: CONFIG.startGap,
    speed: CONFIG.baseSpeed,
    time: 0,
    best: 0,
    flash: '',
    flashTimer: 0,
    stageNotice: '',
    stageNoticeTimer: 0,
    lastStage: '',
    muted: false,
    seed: 1,
    statusEl: document.getElementById('status'),
  };
  try { game.best = Number(window.localStorage.getItem('gobble-dash-best') || 0) || 0; } catch { game.best = 0; }
  resetLevel(game.level, 1);
  return game;
}

export function startRun(game, seed) {
  game.turkey = createTurkey();
  game.farmer = createFarmer();
  game.level = createLevel();
  resetLevel(game.level, seed || Math.floor(Math.random() * 100000) + 1);
  game.score = 0;
  game.corn = 0;
  game.lives = CONFIG.lives;
  game.gap = CONFIG.startGap;
  game.speed = CONFIG.baseSpeed;
  game.time = 0;
  game.flash = '';
  game.flashTimer = 0;
  game.stageNotice = 'Stage 1 — The Farmyard: RUN!';
  game.stageNoticeTimer = 2.4;
  game.lastStage = 'FARMYARD';
  game.state = 'playing';
  sound.ensureAudio();
  sound.startMusic();
  sound.playGobble();
  announce(game, 'Run! Jump the fences, dodge the knives, reach the forest.');
}

function announce(game, text) {
  if (game.statusEl) game.statusEl.textContent = text;
}

function endRun(game, escaped) {
  game.state = escaped ? 'escaped' : 'caught';
  sound.stopMusic();
  if (escaped) sound.playEscaped(); else sound.playCaught();
  if (game.score > game.best) {
    game.best = game.score;
    try { window.localStorage.setItem('gobble-dash-best', String(game.best)); } catch { /* offline play keeps going */ }
  }
  announce(game, escaped
    ? `Escaped! You scored ${game.score}. Press R to run again.`
    : `Caught! The farmer got you. Score ${game.score}. Press R to run again.`);
}

export function gameJump(game) {
  if (game.state === 'title' || game.state === 'caught' || game.state === 'escaped') { startRun(game); return; }
  if (game.state !== 'playing') return;
  turkeyJump(game.turkey, { jump: sound.playJump, doubleJump: sound.playDoubleJump });
}

export function gameSlide(game) {
  if (game.state !== 'playing') return;
  turkeySlide(game.turkey);
}

export function gameHide(game) {
  if (game.state !== 'playing') return;
  if (turkeyHide(game.turkey, nearHaystack(game.level, game.turkey.x))) {
    game.gap = Math.min(CONFIG.maxGap, game.gap + 70);
    game.score += CONFIG.hideBonus;
    game.flash = `HIDDEN! +${CONFIG.hideBonus}`;
    game.flashTimer = 1.2;
    sound.playHide();
  }
}

export function gameConfirm(game) {
  if (game.state === 'title' || game.state === 'caught' || game.state === 'escaped' || game.state === 'howto') startRun(game);
  else if (game.state === 'playing') game.state = 'paused';
  else if (game.state === 'paused') game.state = 'playing';
}

export function gamePause(game) {
  if (game.state === 'playing') game.state = 'paused';
  else if (game.state === 'paused') game.state = 'playing';
}

export function gameMute(game) {
  game.muted = sound.toggleMute();
  return game.muted;
}

export function gameClick(game, x, y) {
  sound.ensureAudio();
  if (game.state === 'title') {
    if (y > 520 && y < 580 && x > 440 && x < 840) startRun(game);
    else if (y > 600 && y < 650 && x > 440 && x < 840) game.state = 'howto';
    return;
  }
  if (game.state === 'howto') { game.state = 'title'; return; }
  if (game.state === 'caught' || game.state === 'escaped') {
    if (y > 500 && y < 560) startRun(game);
    return;
  }
  if (game.state === 'paused') { game.state = 'playing'; return; }
  if (game.state === 'playing') {
    if (y < 360) gameJump(game); else gameSlide(game);
  }
}

export function updateGame(game, dt) {
  game.time += dt;
  if (game.state !== 'playing') return;
  const level = game.level;
  const targetSpeed = Math.min(CONFIG.maxSpeed, CONFIG.baseSpeed + level.distance * CONFIG.speedRampPerMetre);
  game.speed += (targetSpeed - game.speed) * dt;

  updateLevel(level, dt, game.speed);
  updateTurkey(game.turkey, dt, game.speed);
  updateFarmer(game.farmer, dt, game.turkey, game.gap, game.speed, game.turkey.hidden);

  // The farmer's screen position follows the gap: the turkey runs, he closes in.
  game.farmer.x = game.turkey.x - game.gap;
  // Gap drift: a clean run slowly pulls away from the farmer.
  game.gap = Math.min(CONFIG.maxGap, game.gap + dt * 6);

  const stage = stageFor(level.distance);
  if (stage.name !== game.lastStage) {
    game.lastStage = stage.name;
    game.stageNotice = stage.label + (stage.name === 'KITCHEN' ? ' — dodge the oven!' : '');
    game.stageNoticeTimer = 2.6;
    sound.playSpotted();
  }
  if (game.stageNoticeTimer > 0) game.stageNoticeTimer -= dt;
  if (game.flashTimer > 0) game.flashTimer -= dt;

  // Corn: eat it, score, and pull a little further ahead of the farmer.
  const tb = turkeyHitbox(game.turkey);
  for (const corn of level.corns) {
    if (!corn.taken && tb && Math.abs(corn.x - (game.turkey.x + 40)) < 46 && Math.abs(corn.y - (game.turkey.y + 40)) < 52) {
      corn.taken = true;
      game.corn++;
      game.score += CONFIG.cornScore;
      game.gap = Math.min(CONFIG.maxGap, game.gap + 12);
      sound.playCorn();
    }
  }

  // Obstacles: hit one and the turkey stumbles — a life, and the farmer closes in.
  if (game.turkey.invulnerableTimer <= 0 && tb) {
    for (const ob of level.obstacles) {
      if (!ob.hit && boxesOverlap(tb, obstacleBox(ob))) {
        ob.hit = true;
        game.lives--;
        game.turkey.stumbleTimer = 0.7;
        game.turkey.invulnerableTimer = 1.4;
        game.gap = Math.max(0, game.gap - 110);
        game.flash = game.lives > 0 ? 'OUCH! The farmer is closing in!' : 'CAUGHT!';
        game.flashTimer = 1.4;
        sound.playThud();
        sound.playSpotted();
        if (game.lives <= 0) { endRun(game, false); return; }
        break;
      }
    }
  }

  // The farmer himself: if he reaches the turkey, dinner is served.
  if (game.gap <= CONFIG.catchGap || boxesOverlap(tb, farmerHitbox(game.farmer))) {
    game.flash = 'CAUGHT!';
    endRun(game, false);
    return;
  }

  game.score += Math.floor(CONFIG.metreScore * (game.speed * dt) / 34);
  if (level.distance >= CONFIG.escapeDistance) {
    game.score += 1000;
    endRun(game, true);
  }
}

function drawHud(ctx, game) {
  const level = game.level;
  const stage = stageFor(level.distance);
  ctx.fillStyle = 'rgba(43,26,14,0.82)';
  ctx.fillRect(0, 0, CONFIG.width, 64);
  ctx.fillStyle = '#ffe9a8';
  ctx.font = 'bold 26px sans-serif';
  ctx.fillText(`SCORE ${game.score}`, 24, 42);
  ctx.font = 'bold 22px sans-serif';
  ctx.fillStyle = '#f7e3c3';
  ctx.fillText(`${Math.floor(level.distance)} m / ${CONFIG.escapeDistance} m`, 300, 40);
  ctx.fillText(`🌽 ${game.corn}`, 560, 40);
  ctx.fillStyle = '#f2c14e';
  ctx.fillText(stage.name, 700, 40);
  // Hearts.
  for (let i = 0; i < CONFIG.lives; i++) {
    ctx.fillStyle = i < game.lives ? '#e63946' : 'rgba(255,255,255,0.25)';
    ctx.font = '26px sans-serif';
    ctx.fillText('♥', 900 + i * 34, 42);
  }
  // Farmer distance bar: how close dinner is.
  ctx.fillStyle = 'rgba(255,255,255,0.25)';
  ctx.fillRect(1020, 22, 220, 18);
  const danger = 1 - game.gap / CONFIG.maxGap;
  ctx.fillStyle = danger > 0.75 ? '#e63946' : danger > 0.45 ? '#f2a541' : '#7da05c';
  ctx.fillRect(1020, 22, 220 * danger, 18);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 13px sans-serif';
  ctx.fillText('FARMER', 1020, 56);
  if (game.best > 0) {
    ctx.fillStyle = '#f7e3c3';
    ctx.font = '16px sans-serif';
    ctx.fillText(`BEST ${game.best}`, 24, 92);
  }
}

function drawTitle(ctx, game) {
  const ctx2 = ctx;
  ctx2.fillStyle = '#2b1a0e';
  ctx2.fillRect(0, 0, CONFIG.width, CONFIG.height);
  // Autumn sky, barn and a very worried turkey on the title screen.
  const grad = ctx2.createLinearGradient(0, 0, 0, 600);
  grad.addColorStop(0, '#f7b267'); grad.addColorStop(1, '#e07b39');
  ctx2.fillStyle = grad; ctx2.fillRect(0, 0, CONFIG.width, 600);
  ctx2.fillStyle = '#ffe9a8'; ctx2.beginPath(); ctx2.arc(1060, 110, 50, 0, Math.PI * 2); ctx2.fill();
  ctx2.fillStyle = '#b3312a'; ctx2.fillRect(120, 380, 260, 220);
  ctx2.fillStyle = '#7c2f22'; ctx2.beginPath(); ctx2.moveTo(100, 382); ctx2.lineTo(250, 290); ctx2.lineTo(400, 382); ctx2.closePath(); ctx2.fill();
  ctx2.fillStyle = '#8a5a2b'; ctx2.fillRect(0, 600, CONFIG.width, 120);
  ctx2.fillStyle = '#7da05c'; ctx2.fillRect(0, 600, CONFIG.width, 14);
  // Haystack with a turkey peeking out.
  ctx2.fillStyle = '#d9a441';
  ctx2.beginPath(); ctx2.ellipse(1020, 580, 120, 60, 0, Math.PI, 0); ctx2.fill();
  ctx2.fillStyle = '#7a4a21'; ctx2.beginPath(); ctx2.arc(1020, 500, 26, 0, Math.PI * 2); ctx2.fill();
  ctx2.fillStyle = '#f2a541'; ctx2.beginPath(); ctx2.moveTo(1044, 496); ctx2.lineTo(1072, 504); ctx2.lineTo(1044, 512); ctx2.closePath(); ctx2.fill();
  ctx2.fillStyle = '#fff'; ctx2.beginPath(); ctx2.arc(1028, 494, 8, 0, Math.PI * 2); ctx2.fill();
  ctx2.fillStyle = '#222'; ctx2.beginPath(); ctx2.arc(1031, 494, 4, 0, Math.PI * 2); ctx2.fill();

  ctx2.textAlign = 'center';
  ctx2.fillStyle = '#fff';
  ctx2.font = 'bold 84px sans-serif';
  ctx2.fillText('GOBBLE DASH', 640, 170);
  ctx2.fillStyle = '#ffe9a8';
  ctx2.font = 'bold 30px sans-serif';
  ctx2.fillText('A Turkey Escape — Thanksgiving is coming. Run!', 640, 225);
  ctx2.fillStyle = '#fff';
  ctx2.font = '22px sans-serif';
  ctx2.fillText('The farmer wants you for dinner. Outrun him from the farmyard,', 640, 290);
  ctx2.fillText('through the barn, past the oven and the carving knife — to the forest!', 640, 322);
  ctx2.fillStyle = '#2b1a0e';
  ctx2.fillRect(440, 520, 400, 60);
  ctx2.fillStyle = '#ffe9a8'; ctx2.font = 'bold 28px sans-serif';
  ctx2.fillText('▶  START THE ESCAPE', 640, 560);
  ctx2.fillStyle = '#2b1a0e'; ctx2.fillRect(440, 600, 400, 44);
  ctx2.fillStyle = '#f7e3c3'; ctx2.font = 'bold 20px sans-serif';
  ctx2.fillText('HOW TO PLAY  (H)', 640, 630);
  ctx2.fillStyle = '#f7e3c3'; ctx2.font = '18px sans-serif';
  ctx2.fillText('SPACE / ↑ jump (twice for a double jump) · ↓ slide · H hide in hay · M mute · P pause', 640, 690);
  ctx2.textAlign = 'left';
}

function drawHowto(ctx) {
  ctx.fillStyle = '#2b1a0e'; ctx.fillRect(0, 0, CONFIG.width, CONFIG.height);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffe9a8'; ctx.font = 'bold 48px sans-serif';
  ctx.fillText('HOW TO ESCAPE', 640, 120);
  ctx.fillStyle = '#fff'; ctx.font = '24px sans-serif';
  const lines = [
    'SPACE / ↑ / W — jump. Press again in the air for a double jump.',
    '↓ / S — slide under the swinging carving knife.',
    'H — hide in a haystack when the farmer is close. He will search and lose you.',
    'Eat corn (+100) to pull ahead of the farmer. Every stumble lets him close in.',
    'Fences and hay bales: jump them. The oven and pots: jump them too.',
    'Puddles slow you down — jump them. Reach 1,500 m and the forest sets you free.',
    'Three hearts. Lose them all — or let the farmer touch you — and you are dinner.',
  ];
  lines.forEach((line, i) => ctx.fillText(line, 640, 190 + i * 52));
  ctx.fillStyle = '#f2c14e'; ctx.font = 'bold 26px sans-serif';
  ctx.fillText('Click anywhere, or press ENTER, to go back', 640, 620);
  ctx.textAlign = 'left';
}

function drawEnd(ctx, game, escaped) {
  ctx.fillStyle = escaped ? 'rgba(46,90,44,0.92)' : 'rgba(90,26,20,0.92)';
  ctx.fillRect(0, 0, CONFIG.width, CONFIG.height);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 72px sans-serif';
  ctx.fillText(escaped ? '🦃 ESCAPED!' : '🍗 CAUGHT!', 640, 190);
  ctx.font = '26px sans-serif';
  ctx.fillStyle = '#ffe9a8';
  if (escaped) {
    ctx.fillText('You burst through the kitchen door and into the forest.', 640, 250);
    ctx.fillText('Thanksgiving is cancelled — for you, anyway.', 640, 286);
  } else {
    ctx.fillText('The farmer got you. The oven was already warm.', 640, 250);
    ctx.fillText('Better luck next Thanksgiving…', 640, 286);
  }
  ctx.fillStyle = '#fff'; ctx.font = 'bold 30px sans-serif';
  ctx.fillText(`SCORE  ${game.score}      DISTANCE  ${Math.floor(game.level.distance)} m      CORN  ${game.corn}`, 640, 330);
  ctx.font = '24px sans-serif';
  ctx.fillText(`BEST  ${game.best}      STAGE REACHED  ${escaped ? 'FOREST — FREE!' : stageFor(game.level.distance).name}`, 640, 380);
  if (game.score >= game.best && game.score > 0) {
    ctx.fillStyle = '#f2c14e'; ctx.font = 'bold 28px sans-serif';
    ctx.fillText('★ NEW BEST SCORE! ★', 640, 440);
  }
  ctx.fillStyle = '#2b1a0e'; ctx.fillRect(440, 500, 400, 60);
  ctx.fillStyle = '#ffe9a8'; ctx.font = 'bold 26px sans-serif';
  ctx.fillText('↻  RUN AGAIN  (R)', 640, 540);
  ctx.fillStyle = '#f7e3c3'; ctx.font = '20px sans-serif';
  ctx.fillText('Press R or click the button to escape again', 640, 600);
  ctx.textAlign = 'left';
}

export function drawGame(game) {
  const { ctx } = game;
  ctx.clearRect(0, 0, CONFIG.width, CONFIG.height);
  if (game.state === 'title') { drawTitle(ctx, game); return; }
  if (game.state === 'howto') { drawHowto(ctx); return; }
  renderGame(ctx, game, game.time);
  if (game.state === 'caught') { drawEnd(ctx, game, false); return; }
  if (game.state === 'escaped') { drawEnd(ctx, game, true); return; }
  drawHud(ctx, game);
  if (game.stageNoticeTimer > 0) {
    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(43,26,14,0.85)';
    ctx.fillRect(340, 90, 600, 54);
    ctx.fillStyle = '#ffe9a8'; ctx.font = 'bold 26px sans-serif';
    ctx.fillText(game.stageNotice, 640, 126);
    ctx.textAlign = 'left';
  }
  if (game.flashTimer > 0) {
    ctx.textAlign = 'center';
    ctx.fillStyle = '#e63946'; ctx.font = 'bold 40px sans-serif';
    ctx.fillText(game.flash, 640, 220);
    ctx.textAlign = 'left';
  }
  if (game.state === 'paused') {
    ctx.fillStyle = 'rgba(0,0,0,0.55)'; ctx.fillRect(0, 0, CONFIG.width, CONFIG.height);
    ctx.textAlign = 'center'; ctx.fillStyle = '#fff'; ctx.font = 'bold 56px sans-serif';
    ctx.fillText('PAUSED — the farmer waits…', 640, 360);
    ctx.font = '24px sans-serif'; ctx.fillText('Press P to keep running', 640, 410);
    ctx.textAlign = 'left';
  }
}
