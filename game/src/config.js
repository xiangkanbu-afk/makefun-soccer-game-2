// Street Cup: Rooftop Derby — tuning constants (all values per spec).
export const CFG = {
  canvasW: 1280,
  canvasH: 800,
  pageBg: '#0d1b12',

  // Pitch
  pitch: { x: 90, y: 130, w: 1100, h: 560 },
  goalDepth: 26,
  goalWidth: 180,
  matchSeconds: 120,

  // Entities
  playerRadius: 17,
  ballRadius: 9,
  speeds: { player: 270, ai: 238, gk: 250 },
  kickRange: 36,
  kickCooldown: 0.45,
  shootPower: 640,
  passPower: 430,
  ballDamping: 0.55, // per-second exponential damping factor
  ballMaxSpeed: 900,

  // Sprint / stamina
  sprintMultiplier: 1.35,
  staminaMax: 100,
  staminaDrain: 34,   // per second while sprinting
  staminaRegen: 22,   // per second while not sprinting
  staminaReEnable: 30, // must recover to this before sprinting again

  // Banners
  goalBannerSeconds: 2.6,
  throwBannerSeconds: 1.4,

  // Teams
  teams: {
    red:  { name: 'ROOFTOP REDS', short: 'REDS',  color: '#e63946', dark: '#8f1d27' },
    blue: { name: 'SKYLINE BLUES', short: 'BLUES', color: '#2a6fdb', dark: '#173f83' },
  },
  playerAccent: '#ffd60a',
};
