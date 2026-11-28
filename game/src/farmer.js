// Gobble Dash — the farmer. One job: chase, search, and corner the turkey.
import { CONFIG } from './config.js';

export function createFarmer() {
  return {
    x: 300 - CONFIG.startGap,
    y: CONFIG.groundY - 118,
    width: 72,
    height: 118,
    state: 'chase', // chase | search | corner | lunge
    stateTimer: 0,
    runPhase: 0,
    shout: '',
    shoutTimer: 0,
    lungeCooldown: 0,
  };
}

const SHOUTS = {
  chase: ['Come back here!', 'My dinner!', 'GOBBLE GOBBLE!'],
  search: ['Where did it go?', 'I know you\'re in there…', 'Come out, dinner!'],
  corner: ['Got you cornered!', 'No escape now!', 'Into the oven with you!'],
};

export function farmerShout(farmer, state) {
  const lines = SHOUTS[state] || SHOUTS.chase;
  farmer.shout = lines[Math.floor(Math.random() * lines.length)];
  farmer.shoutTimer = 1.8;
}

// The farmer gains ground whenever the turkey stumbles, and loses a little
// whenever the turkey eats corn or hides well. Hiding makes him stop and search.
export function updateFarmer(farmer, dt, turkey, gap, speed, hidden) {
  farmer.runPhase += dt * (speed / 24);
  if (farmer.shoutTimer > 0) farmer.shoutTimer -= dt;
  if (farmer.lungeCooldown > 0) farmer.lungeCooldown -= dt;
  farmer.stateTimer -= dt;

  if (hidden && farmer.state !== 'search') {
    farmer.state = 'search';
    farmer.stateTimer = 1.6;
    farmerShout(farmer, 'search');
  }
  if (farmer.state === 'search') {
    farmer.x += 30 * dt; // creeps forward, peering into the hay
    if (farmer.stateTimer <= 0) {
      farmer.state = 'chase';
      farmerShout(farmer, 'chase');
    }
    return gap;
  }
  if (gap < 110 && farmer.state !== 'corner') {
    farmer.state = 'corner';
    farmer.stateTimer = 2.2;
    farmerShout(farmer, 'corner');
  }
  if (farmer.state === 'corner' && farmer.stateTimer <= 0) farmer.state = 'chase';

  // Cornered farmer lunges: a sudden burst that the turkey must out-jump.
  if (farmer.state === 'corner' && farmer.lungeCooldown <= 0 && gap < 90) {
    farmer.state = 'lunge';
    farmer.stateTimer = 0.45;
    farmer.lungeCooldown = 3;
  }
  if (farmer.state === 'lunge') {
    farmer.x += 420 * dt;
    if (farmer.stateTimer <= 0) farmer.state = 'corner';
    return gap;
  }
  // Normal chase: he runs a touch slower than the turkey, so a clean run pulls away.
  farmer.x += (speed * 0.92) * dt;
  return gap;
}

export function farmerHitbox(farmer) {
  return { x: farmer.x + 8, y: farmer.y + 6, w: 56, h: 110 };
}
