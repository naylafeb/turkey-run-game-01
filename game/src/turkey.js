// Gobble Dash — the turkey. One job: the player's body, physics and state.
import { CONFIG } from './config.js';

export function createTurkey() {
  return {
    x: 300,
    y: CONFIG.groundY - 86,
    vy: 0,
    width: 74,
    height: 86,
    onGround: true,
    jumps: 0,
    sliding: false,
    slideTimer: 0,
    hidden: false,
    hideTimer: 0,
    stumbleTimer: 0,
    runPhase: 0,
    invulnerableTimer: 0,
  };
}

export function turkeyJump(turkey, sounds) {
  if (turkey.hidden) return false;
  if (turkey.onGround) {
    turkey.vy = CONFIG.jumpVelocity;
    turkey.onGround = false;
    turkey.jumps = 1;
    turkey.sliding = false;
    sounds.jump();
    return true;
  }
  if (turkey.jumps === 1) {
    turkey.vy = CONFIG.doubleJumpVelocity;
    turkey.jumps = 2;
    sounds.doubleJump();
    return true;
  }
  return false;
}

export function turkeySlide(turkey) {
  if (!turkey.onGround || turkey.hidden) return false;
  turkey.sliding = true;
  turkey.slideTimer = CONFIG.slideTime;
  return true;
}

export function turkeyHide(turkey, nearHaystack) {
  if (!turkey.onGround || !nearHaystack || turkey.hidden) return false;
  turkey.hidden = true;
  turkey.hideTimer = 1.6;
  return true;
}

export function updateTurkey(turkey, dt, speed) {
  turkey.runPhase += dt * (speed / 28);
  if (turkey.invulnerableTimer > 0) turkey.invulnerableTimer -= dt;
  if (turkey.stumbleTimer > 0) turkey.stumbleTimer -= dt;
  if (turkey.slideTimer > 0) {
    turkey.slideTimer -= dt;
    if (turkey.slideTimer <= 0) turkey.sliding = false;
  }
  if (turkey.hideTimer > 0) {
    turkey.hideTimer -= dt;
    if (turkey.hideTimer <= 0) turkey.hidden = false;
  }
  if (!turkey.onGround) {
    turkey.vy += CONFIG.gravity * dt;
    turkey.y += turkey.vy * dt;
    if (turkey.y >= CONFIG.groundY - turkey.height) {
      turkey.y = CONFIG.groundY - turkey.height;
      turkey.vy = 0;
      turkey.onGround = true;
      turkey.jumps = 0;
    }
  }
}

// The turkey's hitbox: smaller when sliding, none at all while hidden in hay.
export function turkeyHitbox(turkey) {
  if (turkey.hidden) return null;
  if (turkey.sliding) return { x: turkey.x - 6, y: turkey.y + 42, w: 86, h: 40 };
  return { x: turkey.x + 6, y: turkey.y + 4, w: 60, h: 80 };
}
