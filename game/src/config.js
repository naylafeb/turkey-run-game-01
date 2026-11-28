// Gobble Dash — tuning and stage table. One job: every number the game balances on.
export const CONFIG = {
  width: 1280,
  height: 720,
  groundY: 600,
  gravity: 2600,
  jumpVelocity: -980,
  doubleJumpVelocity: -820,
  slideTime: 0.55,
  baseSpeed: 340,
  maxSpeed: 640,
  speedRampPerMetre: 0.16,
  startGap: 210,
  maxGap: 300,
  catchGap: 46,
  escapeDistance: 1500,
  lives: 3,
  cornScore: 100,
  metreScore: 2,
  hideBonus: 150,
};

// Stages the turkey runs through, farmyard first, kitchen last, forest at the end.
export const STAGES = [
  { name: 'FARMYARD', from: 0, to: 400, sky: ['#f7b267', '#f4845f'], ground: '#8a5a2b', grass: '#7da05c', wall: null, label: 'Stage 1 — The Farmyard' },
  { name: 'BARN', from: 400, to: 900, sky: ['#e07856', '#8f4b3a'], ground: '#6e4520', grass: '#a9803e', wall: '#7c2f22', label: 'Stage 2 — The Barn' },
  { name: 'KITCHEN', from: 900, to: 1500, sky: ['#c96f4a', '#5d3a2e'], ground: '#5a3a28', grass: '#b98a4e', wall: '#e8dcc3', label: 'Stage 3 — The Kitchen' },
];

export function stageFor(distance) {
  for (const stage of STAGES) {
    if (distance < stage.to) return stage;
  }
  return STAGES[STAGES.length - 1];
}

// How often each danger appears, per stage: later stages are denser and faster.
export function spawnInterval(distance) {
  if (distance < 400) return 1.15;
  if (distance < 900) return 0.92;
  return 0.74;
}

export const OBSTACLE_KINDS = ['fence', 'haybale', 'knife', 'oven', 'puddle', 'rollingpin', 'pot'];
