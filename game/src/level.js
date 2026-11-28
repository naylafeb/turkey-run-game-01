// Gobble Dash — the world scrolling past: obstacles, corn, haystacks, scenery.
import { CONFIG, OBSTACLE_KINDS, spawnInterval } from './config.js';

function pickKind(distance, rng) {
  const pool = distance < 400
    ? ['fence', 'haybale', 'puddle', 'fence', 'haybale']
    : distance < 900
      ? ['fence', 'haybale', 'knife', 'puddle', 'rollingpin', 'haybale']
      : ['knife', 'oven', 'pot', 'rollingpin', 'knife', 'oven', 'fence'];
  return pool[Math.floor(rng() * pool.length)];
}

export function createLevel() {
  return {
    obstacles: [],
    corns: [],
    haystacks: [],
    decor: [],
    spawnTimer: 0.8,
    cornTimer: 0.4,
    distance: 0,
    rngSeed: 1,
  };
}

function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function resetLevel(level, seed) {
  level.obstacles = [];
  level.corns = [];
  level.haystacks = [];
  level.decor = [];
  level.spawnTimer = 0.8;
  level.cornTimer = 0.4;
  level.distance = 0;
  level.rngSeed = seed || 1;
  for (let i = 0; i < 14; i++) level.decor.push({ x: i * 110, kind: i % 3 });
}

// One obstacle's size and the move that beats it.
export function obstacleBox(ob) {
  switch (ob.kind) {
    case 'fence': return { x: ob.x + 4, y: CONFIG.groundY - 62, w: 44, h: 62 };
    case 'haybale': return { x: ob.x + 2, y: CONFIG.groundY - 58, w: 58, h: 58 };
    case 'knife': return { x: ob.x + 6, y: CONFIG.groundY - 96, w: 20, h: 96 };
    case 'oven': return { x: ob.x, y: CONFIG.groundY - 108, w: 92, h: 108 };
    case 'puddle': return { x: ob.x, y: CONFIG.groundY - 12, w: 110, h: 12 };
    case 'rollingpin': return { x: ob.x, y: CONFIG.groundY - 34, w: 78, h: 34 };
    case 'pot': return { x: ob.x + 4, y: CONFIG.groundY - 54, w: 56, h: 54 };
    default: return { x: ob.x, y: CONFIG.groundY - 50, w: 50, h: 50 };
  }
}

export function updateLevel(level, dt, speed) {
  const rng = mulberry32(level.rngSeed + Math.floor(level.distance * 7));
  const metres = (speed * dt) / 34;
  level.distance += metres;

  level.spawnTimer -= dt;
  if (level.spawnTimer <= 0) {
    const kind = pickKind(level.distance, rng);
    level.obstacles.push({ kind, x: 1340, passed: false, hit: false });
    if (kind === 'haybale' && rng() < 0.5) level.haystacks.push({ x: 1340, w: 62 });
    level.spawnTimer = spawnInterval(level.distance) * (0.85 + rng() * 0.35);
  }
  level.cornTimer -= dt;
  if (level.cornTimer <= 0) {
    const y = rng() < 0.5 ? CONFIG.groundY - 60 : CONFIG.groundY - 190;
    for (let i = 0; i < 3; i++) level.corns.push({ x: 1340 + i * 44, y, taken: false });
    level.cornTimer = 1.6 + rng() * 1.8;
  }

  const dx = speed * dt;
  for (const ob of level.obstacles) ob.x -= dx;
  for (const c of level.corns) c.x -= dx;
  for (const h of level.haystacks) h.x -= dx;
  for (const d of level.decor) { d.x -= dx * 0.55; if (d.x < -140) { d.x = 1340; d.kind = Math.floor(rng() * 3); } }
  level.obstacles = level.obstacles.filter((o) => o.x > -160);
  level.corns = level.corns.filter((c) => c.x > -60);
  level.haystacks = level.haystacks.filter((h) => h.x > -120);
}

export function nearHaystack(level, turkeyX) {
  return level.haystacks.some((h) => Math.abs(h.x + 31 - turkeyX) < 90);
}

export function boxesOverlap(a, b) {
  return a && b && a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}
