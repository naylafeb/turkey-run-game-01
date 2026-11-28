// Gobble Dash — all drawing: the turkey, the farmer, the farm, the kitchen.
// Original art drawn with canvas paths, in a coherent autumn palette.
import { CONFIG, stageFor } from './config.js';
import { obstacleBox } from './level.js';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawTurkey(ctx, turkey, time) {
  const { x, y } = turkey;
  const blink = turkey.invulnerableTimer > 0 && Math.floor(time * 12) % 2 === 0;
  if (blink) ctx.globalAlpha = 0.35;
  ctx.save();
  ctx.translate(x, y);

  if (turkey.hidden) {
    // Only a tail feather and a very guilty eye poke out of the hay.
    ctx.fillStyle = '#d9a441';
    ctx.beginPath(); ctx.ellipse(38, 78, 26, 10, -0.5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.arc(52, 66, 7, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#222';
    ctx.beginPath(); ctx.arc(54, 66, 3, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    ctx.globalAlpha = 1;
    return;
  }

  const legSwing = turkey.onGround ? Math.sin(turkey.runPhase) * 10 : 4;
  const bodyBob = turkey.onGround ? Math.abs(Math.sin(turkey.runPhase)) * -3 : 0;
  const slide = turkey.sliding;

  // Tail feathers, fanned.
  const featherColors = ['#c1440e', '#e07b39', '#f2a541', '#8a5a2b', '#d95f43'];
  ctx.save();
  ctx.translate(16, 44 + bodyBob);
  ctx.rotate(slide ? -0.9 : -0.15);
  featherColors.forEach((color, i) => {
    const angle = -1.1 + i * 0.55;
    ctx.save();
    ctx.rotate(angle);
    ctx.fillStyle = color;
    ctx.beginPath(); ctx.ellipse(0, -34, 11, 34, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#f7e3c3';
    ctx.beginPath(); ctx.ellipse(0, -56, 5, 9, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  });
  ctx.restore();

  // Legs.
  ctx.strokeStyle = '#e07b39';
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(38, 76 + bodyBob); ctx.lineTo(38 + legSwing, 88); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(50, 76 + bodyBob); ctx.lineTo(50 - legSwing, 88); ctx.stroke();

  // Body.
  ctx.fillStyle = '#7a4a21';
  ctx.beginPath(); ctx.ellipse(40, 52 + bodyBob, 30, 28, slide ? -0.5 : 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#9c6234';
  ctx.beginPath(); ctx.ellipse(44, 56 + bodyBob, 20, 18, 0, 0, Math.PI * 2); ctx.fill();

  // Wing.
  ctx.fillStyle = '#5d3517';
  ctx.beginPath(); ctx.ellipse(34, 52 + bodyBob, 16, 11, -0.4, 0, Math.PI * 2); ctx.fill();

  // Neck and head.
  ctx.strokeStyle = '#7a4a21';
  ctx.lineWidth = 10;
  ctx.beginPath(); ctx.moveTo(62, 40 + bodyBob); ctx.quadraticCurveTo(72, 22 + bodyBob, 66, 12 + bodyBob); ctx.stroke();
  ctx.fillStyle = '#8a5a2b';
  ctx.beginPath(); ctx.arc(66, 10 + bodyBob, 13, 0, Math.PI * 2); ctx.fill();
  // Wattle and beak.
  ctx.fillStyle = '#d92b2b';
  ctx.beginPath(); ctx.ellipse(70, 20 + bodyBob, 4, 8, 0.3, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#f2a541';
  ctx.beginPath(); ctx.moveTo(76, 8 + bodyBob); ctx.lineTo(90, 12 + bodyBob); ctx.lineTo(76, 16 + bodyBob); ctx.closePath(); ctx.fill();
  // Eye: wide with panic.
  ctx.fillStyle = '#fff';
  ctx.beginPath(); ctx.arc(70, 6 + bodyBob, 5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#222';
  ctx.beginPath(); ctx.arc(72, 6 + bodyBob, 2.5, 0, Math.PI * 2); ctx.fill();

  ctx.restore();
  ctx.globalAlpha = 1;
}

function drawFarmer(ctx, farmer) {
  const { x, y } = farmer;
  const swing = Math.sin(farmer.runPhase) * 12;
  ctx.save();
  ctx.translate(x, y);
  // Legs, overalls.
  ctx.strokeStyle = '#2f4a6b';
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(30, 84); ctx.lineTo(30 + swing, 118); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(46, 84); ctx.lineTo(46 - swing, 118); ctx.stroke();
  // Body: red plaid shirt and denim overalls.
  ctx.fillStyle = '#b3312a';
  roundRect(ctx, 14, 44, 48, 46, 8); ctx.fill();
  ctx.fillStyle = '#2f4a6b';
  roundRect(ctx, 20, 66, 36, 26, 6); ctx.fill();
  ctx.fillStyle = '#f2c14e';
  ctx.fillRect(14, 58, 48, 4);
  ctx.fillRect(14, 72, 48, 4);
  // Arms reaching forward, grabbing.
  ctx.strokeStyle = '#b3312a';
  ctx.lineWidth = 9;
  ctx.beginPath(); ctx.moveTo(58, 52); ctx.lineTo(80, 44 + swing * 0.4); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(58, 64); ctx.lineTo(78, 62 - swing * 0.4); ctx.stroke();
  // Head, beard, straw hat.
  ctx.fillStyle = '#f2c49b';
  ctx.beginPath(); ctx.arc(38, 28, 17, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#e8e0c8';
  ctx.beginPath(); ctx.arc(38, 40, 13, 0, Math.PI); ctx.fill();
  ctx.fillStyle = '#d9a441';
  ctx.beginPath(); ctx.ellipse(38, 16, 26, 7, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#b98a2e';
  ctx.beginPath(); ctx.ellipse(38, 10, 15, 8, 0, 0, Math.PI * 2); ctx.fill();
  // Angry eyes and moustache.
  ctx.fillStyle = '#222';
  ctx.fillRect(28, 24, 6, 3); ctx.fillRect(42, 24, 6, 3);
  ctx.fillStyle = '#7a4a21';
  ctx.fillRect(30, 34, 16, 4);
  ctx.restore();
}

function drawObstacle(ctx, ob) {
  const box = obstacleBox(ob);
  const x = ob.x;
  const gy = CONFIG.groundY;
  ctx.save();
  if (ob.kind === 'fence') {
    ctx.fillStyle = '#a9803e';
    ctx.fillRect(x, gy - 62, 6, 62); ctx.fillRect(x + 40, gy - 62, 6, 62);
    ctx.fillRect(x, gy - 58, 46, 8); ctx.fillRect(x, gy - 34, 46, 8);
    ctx.fillStyle = '#8a5a2b'; ctx.fillRect(x, gy - 58, 46, 3);
  } else if (ob.kind === 'haybale') {
    ctx.fillStyle = '#d9a441';
    ctx.beginPath(); ctx.arc(x + 31, gy - 29, 29, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#b98a2e'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(x + 31, gy - 29, 20, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(x + 31, gy - 29, 10, 0, Math.PI * 2); ctx.stroke();
  } else if (ob.kind === 'knife') {
    // A carving knife, swinging down from above on a string.
    ctx.strokeStyle = '#5a3a28'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(x + 16, 0); ctx.lineTo(x + 16, gy - 96); ctx.stroke();
    ctx.fillStyle = '#cfd6dd';
    ctx.beginPath(); ctx.moveTo(x + 6, gy - 96); ctx.lineTo(x + 26, gy - 96); ctx.lineTo(x + 16, gy - 8); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#3a2a1a'; ctx.fillRect(x + 8, gy - 108, 16, 14);
    ctx.fillStyle = '#fff'; ctx.font = 'bold 13px sans-serif'; ctx.fillText('!', x + 11, gy - 116);
  } else if (ob.kind === 'oven') {
    ctx.fillStyle = '#3a3f4a';
    roundRect(ctx, x, gy - 108, 92, 108, 8); ctx.fill();
    ctx.fillStyle = '#ff7a1a';
    roundRect(ctx, x + 12, gy - 88, 68, 46, 6); ctx.fill();
    ctx.fillStyle = '#ffd23f';
    ctx.beginPath(); ctx.arc(x + 46, gy - 65, 14, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#222'; ctx.font = 'bold 15px sans-serif'; ctx.fillText('OVEN', x + 22, gy - 18);
    ctx.fillStyle = '#ff9a3d';
    ctx.beginPath(); ctx.ellipse(x + 46, gy - 108, 12, 6, 0, 0, Math.PI * 2); ctx.fill();
  } else if (ob.kind === 'puddle') {
    ctx.fillStyle = '#7fb3d5';
    ctx.beginPath(); ctx.ellipse(x + 55, gy - 6, 55, 8, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#a8cfe8';
    ctx.beginPath(); ctx.ellipse(x + 40, gy - 7, 22, 4, 0, 0, Math.PI * 2); ctx.fill();
  } else if (ob.kind === 'rollingpin') {
    ctx.fillStyle = '#c98f5a';
    roundRect(ctx, x, gy - 30, 78, 22, 11); ctx.fill();
    ctx.fillStyle = '#8a5a2b'; ctx.fillRect(x - 6, gy - 24, 8, 10); ctx.fillRect(x + 76, gy - 24, 8, 10);
  } else if (ob.kind === 'pot') {
    ctx.fillStyle = '#4a4a55';
    roundRect(ctx, x + 4, gy - 54, 56, 54, 10); ctx.fill();
    ctx.fillStyle = '#e8e0c8'; ctx.beginPath(); ctx.ellipse(x + 32, gy - 54, 28, 7, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#7fb3d5'; ctx.beginPath(); ctx.ellipse(x + 32, gy - 54, 20, 4, 0, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

function drawCorn(ctx, corn, time) {
  const bob = Math.sin(time * 5 + corn.x * 0.05) * 3;
  ctx.save();
  ctx.translate(corn.x, corn.y + bob);
  ctx.fillStyle = '#f2c14e';
  ctx.beginPath(); ctx.ellipse(0, 0, 10, 16, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#e07b39';
  for (let i = -1; i <= 1; i++) { ctx.fillRect(i * 6 - 1, -12, 2, 24); }
  ctx.fillStyle = '#7da05c';
  ctx.beginPath(); ctx.ellipse(-8, 10, 6, 12, 0.6, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

function drawBackground(ctx, distance, level, time) {
  const stage = stageFor(distance);
  const grad = ctx.createLinearGradient(0, 0, 0, CONFIG.groundY);
  grad.addColorStop(0, stage.sky[0]);
  grad.addColorStop(1, stage.sky[1]);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, CONFIG.width, CONFIG.groundY);
  // Sun and drifting autumn leaves.
  ctx.fillStyle = '#ffe9a8';
  ctx.beginPath(); ctx.arc(1080, 110, 46, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(224,123,57,0.85)';
  for (let i = 0; i < 7; i++) {
    const lx = ((i * 211 + time * 22) % 1360) - 40;
    const ly = 90 + ((i * 67) % 260) + Math.sin(time + i) * 12;
    ctx.save(); ctx.translate(lx, ly); ctx.rotate(time * 0.6 + i);
    ctx.fillRect(-5, -3, 10, 6); ctx.restore();
  }
  // Back scenery per stage.
  if (stage.name === 'FARMYARD') {
    ctx.fillStyle = '#b3312a';
    ctx.fillRect(180, 380, 220, 220); // red barn
    ctx.fillStyle = '#7c2f22';
    ctx.beginPath(); ctx.moveTo(160, 382); ctx.lineTo(290, 300); ctx.lineTo(420, 382); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#f7e3c3'; ctx.fillRect(270, 500, 40, 100);
    ctx.fillStyle = '#e8dcc3'; ctx.font = 'bold 22px sans-serif'; ctx.fillText('BARN', 240, 430);
    ctx.fillStyle = '#6e4520';
    ctx.fillRect(700, 470, 14, 130); ctx.fillRect(760, 470, 14, 130);
    ctx.fillStyle = '#8a5a2b'; ctx.fillRect(690, 470, 94, 10);
  } else if (stage.name === 'BARN') {
    ctx.fillStyle = stage.wall;
    ctx.fillRect(0, 180, CONFIG.width, 420);
    ctx.strokeStyle = 'rgba(0,0,0,0.25)'; ctx.lineWidth = 4;
    for (let x = 0; x < CONFIG.width; x += 90) { ctx.beginPath(); ctx.moveTo(x, 180); ctx.lineTo(x, 600); ctx.stroke(); }
    ctx.fillStyle = '#f2c14e';
    ctx.beginPath(); ctx.arc(640, 300, 60, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#3a2a1a'; ctx.font = 'bold 20px sans-serif'; ctx.fillText('HAY LOFT', 590, 306);
  } else {
    // Kitchen: chequered wall, window, hanging pots.
    ctx.fillStyle = stage.wall;
    ctx.fillRect(0, 120, CONFIG.width, 480);
    ctx.fillStyle = '#c96f4a';
    for (let y = 120; y < 600; y += 60) for (let x = ((y / 60) % 2) * 60; x < CONFIG.width; x += 120) ctx.fillRect(x, y, 60, 60);
    ctx.fillStyle = '#a8cfe8'; ctx.fillRect(120, 180, 200, 180);
    ctx.fillStyle = '#fff'; ctx.fillRect(212, 180, 12, 180); ctx.fillRect(120, 262, 200, 12);
    ctx.fillStyle = '#4a4a55';
    ctx.beginPath(); ctx.arc(980, 220, 34, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(1080, 220, 28, 0, Math.PI * 2); ctx.fill();
  }
  // Ground.
  ctx.fillStyle = stage.ground;
  ctx.fillRect(0, CONFIG.groundY, CONFIG.width, CONFIG.height - CONFIG.groundY);
  ctx.fillStyle = stage.grass;
  ctx.fillRect(0, CONFIG.groundY, CONFIG.width, 14);
  // Scenery props scrolling past.
  for (const d of level.decor) {
    if (d.kind === 0) {
      ctx.fillStyle = '#5d8a4a';
      ctx.beginPath(); ctx.arc(d.x, CONFIG.groundY - 10, 26, Math.PI, 0); ctx.fill();
    } else if (d.kind === 1) {
      ctx.fillStyle = '#a9803e'; ctx.fillRect(d.x, CONFIG.groundY - 46, 8, 46);
      ctx.fillStyle = '#e07b39'; ctx.beginPath(); ctx.arc(d.x + 4, CONFIG.groundY - 56, 20, 0, Math.PI * 2); ctx.fill();
    } else {
      ctx.fillStyle = '#d9a441';
      ctx.beginPath(); ctx.arc(d.x, CONFIG.groundY - 16, 18, 0, Math.PI * 2); ctx.fill();
    }
  }
}

export function renderGame(ctx, game, time) {
  const { turkey, farmer, level } = game;
  drawBackground(ctx, level.distance, level, time);
  for (const h of level.haystacks) {
    ctx.fillStyle = '#d9a441';
    ctx.beginPath(); ctx.ellipse(h.x + 31, CONFIG.groundY - 22, 34, 26, 0, Math.PI, 0); ctx.fill();
    ctx.strokeStyle = '#b98a2e'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(h.x + 10, CONFIG.groundY - 30); ctx.lineTo(h.x + 52, CONFIG.groundY - 30); ctx.stroke();
  }
  for (const corn of level.corns) if (!corn.taken) drawCorn(ctx, corn, time);
  for (const ob of level.obstacles) drawObstacle(ctx, ob);
  drawFarmer(ctx, farmer);
  drawTurkey(ctx, turkey, time);
  if (farmer.shoutTimer > 0 && farmer.shout) {
    ctx.fillStyle = '#fff';
    roundRect(ctx, farmer.x - 10, farmer.y - 52, farmer.shout.length * 9 + 20, 34, 10); ctx.fill();
    ctx.fillStyle = '#222'; ctx.font = 'bold 15px sans-serif';
    ctx.fillText(farmer.shout, farmer.x, farmer.y - 30);
  }
}
