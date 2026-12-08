// World state, formations, AI, kicking, collisions, goals / throw-ins,
// match clock and the menu / play / goal / end phase machine.
import { CFG } from './config.js';

const P = CFG.pitch;
const CX = P.x + P.w / 2;
const CY = P.y + P.h / 2;

function makePlayer(team, num, x, y, role) {
  return { team, num, x, y, homeX: x, homeY: y, role, vx: 0, vy: 0, cooldown: 0, sprinting: false };
}

export function createWorld() {
  const w = {
    phase: 'menu', // menu | play | goal | end
    timeLeft: CFG.matchSeconds,
    score: { red: 0, blue: 0 },
    banner: null, // { text, sub, t, total }
    bannerQueue: [],
    players: [],
    ball: { x: CX, y: CY, vx: 0, vy: 0, lastTouch: 'red' },
    throwIn: null,
    winner: null,
    stamina: CFG.staminaMax,
    staminaLocked: false, // when drained, sprint stays off until stamina recovers
  };
  setupTeams(w);
  return w;
}

function setupTeams(w) {
  // Red attacks right (+x), blue attacks left (-x). 3v3: 1 GK + 2 outfield.
  w.players = [
    makePlayer('red', 1, P.x + 26, CY, 'gk'),
    makePlayer('red', 5, P.x + 300, CY - 130, 'field'),
    makePlayer('red', 9, P.x + 330, CY + 120, 'field'),
    makePlayer('blue', 1, P.x + P.w - 26, CY, 'gk'),
    makePlayer('blue', 7, P.x + P.w - 300, CY + 130, 'field'),
    makePlayer('blue', 10, P.x + P.w - 330, CY - 120, 'field'),
  ];
}

// Kick-off formation: players back to home spots, ball dead centre.
export function resetKickoff(w, concedingTeam) {
  for (const p of w.players) { p.x = p.homeX; p.y = p.homeY; p.vx = 0; p.vy = 0; p.cooldown = 0; }
  w.ball.x = CX; w.ball.y = CY; w.ball.vx = 0; w.ball.vy = 0;
  w.ball.lastTouch = concedingTeam === 'red' ? 'red' : 'blue';
  // Conceding team's #9 / #10 takes the kick-off spot next to the ball.
  const taker = w.players.find((p) => p.team === w.ball.lastTouch && p.role === 'field' && p.num === (w.ball.lastTouch === 'red' ? 9 : 10));
  if (taker) { taker.x = CX - (taker.team === 'red' ? 26 : -26); taker.y = CY; }
}

export function startMatch(w) {
  w.score.red = 0; w.score.blue = 0;
  w.timeLeft = CFG.matchSeconds;
  w.winner = null;
  w.banner = null;
  w.stamina = CFG.staminaMax;
  w.staminaLocked = false;
  resetKickoff(w, 'blue');
  w.phase = 'play';
  showBanner(w, 'KICK OFF!', 'REDS vs BLUES — first to the rooftop crown', 2.6);
}

function showBanner(w, text, sub, seconds) {
  w.banner = { text, sub: sub || '', t: seconds, total: seconds };
}

function dist(a, b) { return Math.hypot(a.x - b.x, a.y - b.y); }

function nearestFieldPlayer(w, team, x, y) {
  let best = null, bd = Infinity;
  for (const p of w.players) {
    if (p.team !== team || p.role !== 'field') continue;
    const d = Math.hypot(p.x - x, p.y - y);
    if (d < bd) { bd = d; best = p; }
  }
  return best;
}

function goalkeeperOf(w, team) {
  return w.players.find((p) => p.team === team && p.role === 'gk');
}

function attackDir(team) { return team === 'red' ? 1 : -1; }
function ownGoalX(team) { return team === 'red' ? P.x : P.x + P.w; }
function oppGoalX(team) { return team === 'red' ? P.x + P.w : P.x; }
function goalCenterY() { return CY; }

function kickBall(w, kicker, tx, ty, power) {
  const dx = tx - w.ball.x, dy = ty - w.ball.y;
  const len = Math.hypot(dx, dy) || 1;
  w.ball.vx = (dx / len) * power;
  w.ball.vy = (dy / len) * power;
  w.ball.lastTouch = kicker.team;
  kicker.cooldown = CFG.kickCooldown;
}

function shootAtFarPost(w, kicker) {
  const gx = oppGoalX(kicker.team);
  const farY = goalCenterY() + (w.ball.y < CY ? 1 : -1) * (CFG.goalWidth / 2 - 14);
  kickBall(w, kicker, gx, farY, CFG.shootPower);
}

function passToMostAdvanced(w, kicker) {
  const dir = attackDir(kicker.team);
  let best = null, bestX = -Infinity;
  for (const p of w.players) {
    if (p.team !== kicker.team || p === kicker || p.role !== 'field') continue;
    const adv = dir * p.x;
    if (adv > bestX) { bestX = adv; best = p; }
  }
  if (best) kickBall(w, kicker, best.x, best.y, CFG.passPower);
  else kickBall(w, kicker, oppGoalX(kicker.team), goalCenterY(), CFG.passPower);
}

function tryKick(w, p, dt) {
  if (p.cooldown > 0) return;
  const d = Math.hypot(p.x - w.ball.x, p.y - w.ball.y);
  if (d > CFG.kickRange + CFG.ballRadius) return;
  if (p.role === 'gk') {
    // Keeper hoofs it long upfield.
    kickBall(w, p, oppGoalX(p.team), goalCenterY() + (p.y < CY ? 160 : -160), CFG.shootPower);
    return;
  }
  const gx = oppGoalX(p.team);
  const distGoal = Math.abs(gx - w.ball.x);
  if (p.team === 'blue') {
    // AI decision: shoot inside 340, else 60% pass to a more advanced mate.
    if (distGoal < 340) shootAtFarPost(w, p);
    else if (Math.random() < 0.6) passToMostAdvanced(w, p);
    else kickBall(w, p, gx, goalCenterY(), CFG.passPower * 0.8);
  }
}

export function playerKick(w, p) {
  // Human action (Space): pass in own half, shoot at far post in attack half.
  if (p.cooldown > 0) return;
  const d = Math.hypot(p.x - w.ball.x, p.y - w.ball.y);
  if (d > CFG.kickRange + CFG.ballRadius) return;
  const midX = CX;
  const inAttackHalf = p.team === 'red' ? w.ball.x > midX : w.ball.x < midX;
  if (inAttackHalf) shootAtFarPost(w, p);
  else passToMostAdvanced(w, p);
}

function moveToward(p, tx, ty, speed, dt) {
  const dx = tx - p.x, dy = ty - p.y;
  const len = Math.hypot(dx, dy);
  if (len < 2) return;
  p.x += (dx / len) * speed * dt;
  p.y += (dy / len) * speed * dt;
}

function clampToPitch(p, margin) {
  p.x = Math.max(P.x + margin, Math.min(P.x + P.w - margin, p.x));
  p.y = Math.max(P.y + margin, Math.min(P.y + P.h - margin, p.y));
}

function updateAI(w, dt) {
  const ball = w.ball;
  for (const p of w.players) {
    if (p.role === 'gk') {
      // Keeper hugs the goal line, tracks the ball, clears when it comes close.
      const gx = ownGoalX(p.team) + (p.team === 'red' ? 14 : -14);
      const ty = CY + Math.max(-70, Math.min(70, (ball.y - CY) * 0.45));
      moveToward(p, gx, ty, CFG.speeds.gk, dt);
      if (Math.hypot(p.x - ball.x, p.y - ball.y) < 190) tryKick(w, p, dt);
      continue;
    }
    if (p.team === 'red' && p.num === 9) continue; // human-controlled
    const chaser = nearestFieldPlayer(w, p.team, ball.x, ball.y);
    if (p === chaser) {
      moveToward(p, ball.x, ball.y, CFG.speeds.ai, dt);
      tryKick(w, p, dt);
    } else {
      // Support: hold a spot offset from home toward the ball.
      const tx = p.homeX + (ball.x - CX) * 0.25;
      const ty = p.homeY + (ball.y - CY) * 0.3;
      moveToward(p, tx, ty, CFG.speeds.ai * 0.8, dt);
    }
  }
}

function collidePlayersBall(w) {
  const ball = w.ball;
  for (const p of w.players) {
    const dx = ball.x - p.x, dy = ball.y - p.y;
    const d = Math.hypot(dx, dy);
    const min = CFG.playerRadius + CFG.ballRadius;
    if (d > 0 && d < min) {
      const nx = dx / d, ny = dy / d;
      ball.x = p.x + nx * min;
      ball.y = p.y + ny * min;
      // Push the ball away from the player.
      const push = 260;
      ball.vx += nx * push;
      ball.vy += ny * push;
      ball.lastTouch = p.team;
    }
  }
}

function updateBall(w, dt) {
  const b = w.ball;
  // Exponential damping.
  const damp = Math.exp(-CFG.ballDamping * dt);
  b.vx *= damp; b.vy *= damp;
  const sp = Math.hypot(b.vx, b.vy);
  if (sp > CFG.ballMaxSpeed) { b.vx = (b.vx / sp) * CFG.ballMaxSpeed; b.vy = (b.vy / sp) * CFG.ballMaxSpeed; }
  b.x += b.vx * dt;
  b.y += b.vy * dt;

  const inGoalMouth = Math.abs(b.y - CY) < CFG.goalWidth / 2;
  // Goals: whole ball over the line inside the posts.
  if (b.x - CFG.ballRadius < P.x - CFG.goalDepth && inGoalMouth) return onGoal(w, 'blue');
  if (b.x + CFG.ballRadius > P.x + P.w + CFG.goalDepth && inGoalMouth) return onGoal(w, 'red');
  // Walls: bounce off the goal-line ends outside the mouth, and the roof edge.
  if (b.x < P.x + CFG.ballRadius) {
    if (inGoalMouth && b.x < P.x - CFG.goalDepth) { /* goal handled above */ }
    else if (b.x - CFG.ballRadius <= P.x - CFG.goalDepth) { b.x = P.x - CFG.goalDepth + CFG.ballRadius; b.vx = Math.abs(b.vx) * 0.6; }
    else { b.x = P.x + CFG.ballRadius; b.vx = Math.abs(b.vx) * 0.6; }
  }
  if (b.x > P.x + P.w - CFG.ballRadius) {
    if (inGoalMouth && b.x > P.x + P.w + CFG.goalDepth) { /* goal handled above */ }
    else if (b.x + CFG.ballRadius >= P.x + P.w + CFG.goalDepth) { b.x = P.x + P.w + CFG.goalDepth - CFG.ballRadius; b.vx = -Math.abs(b.vx) * 0.6; }
    else { b.x = P.x + P.w - CFG.ballRadius; b.vx = -Math.abs(b.vx) * 0.6; }
  }
  // Top / bottom touchlines: throw-in for the other team.
  if (b.y - CFG.ballRadius < P.y) return onThrowIn(w, 'top');
  if (b.y + CFG.ballRadius > P.y + P.h) return onThrowIn(w, 'bottom');
  return false;
}

function onGoal(w, scoringTeam) {
  w.score[scoringTeam] += 1;
  const name = CFG.teams[scoringTeam].name;
  showBanner(w, 'GOAL!', `${name} score — ${w.score.red} : ${w.score.blue}`, CFG.goalBannerSeconds);
  w.phase = 'goal';
  w.goalTimer = CFG.goalBannerSeconds;
  w.conceding = scoringTeam === 'red' ? 'blue' : 'red';
  return true;
}

function onThrowIn(w, side) {
  const b = w.ball;
  const throwTeam = b.lastTouch === 'red' ? 'blue' : 'red';
  const tx = Math.max(P.x + 30, Math.min(P.x + P.w - 30, b.x));
  const ty = side === 'top' ? P.y + 14 : P.y + P.h - 14;
  b.x = tx; b.y = ty; b.vx = 0; b.vy = 0;
  const taker = nearestFieldPlayer(w, throwTeam, tx, ty);
  if (taker) { taker.x = tx; taker.y = ty; }
  showBanner(w, 'THROW-IN', `${CFG.teams[throwTeam].short} ball`, CFG.throwBannerSeconds);
  w.throwTimer = CFG.throwBannerSeconds;
  w.phase = 'goal'; // reuse the banner pause phase, then resume play
  w.resumeAfterBanner = true;
  return true;
}

export function update(w, input, dt) {
  // Banner countdown runs in every phase.
  if (w.banner) {
    w.banner.t -= dt;
    if (w.banner.t <= 0) w.banner = null;
  }
  if (w.phase === 'menu') {
    if (input.actionPressed()) startMatch(w);
    return;
  }
  if (w.phase === 'end') {
    if (input.actionPressed()) startMatch(w);
    return;
  }
  if (w.phase === 'goal') {
    w.goalTimer -= dt;
    if (w.goalTimer <= 0) {
      if (w.resumeAfterBanner) { w.resumeAfterBanner = false; w.phase = 'play'; }
      else { resetKickoff(w, w.conceding); w.phase = 'play'; }
    }
    return;
  }
  // play phase
  w.timeLeft -= dt;
  if (w.timeLeft <= 0) {
    w.timeLeft = 0;
    w.phase = 'end';
    w.winner = w.score.red > w.score.blue ? 'red' : w.score.blue > w.score.red ? 'blue' : 'draw';
    return;
  }
  for (const p of w.players) if (p.cooldown > 0) p.cooldown -= dt;

  // Human player: red #9.
  const human = w.players.find((p) => p.team === 'red' && p.num === 9);
  const mv = input.moveVector();
  const wantsSprint = input.sprintHeld() && (mv.x !== 0 || mv.y !== 0);
  const sprinting = wantsSprint && !w.staminaLocked && w.stamina > 0;
  if (sprinting) {
    w.stamina -= CFG.staminaDrain * dt;
    if (w.stamina <= 0) { w.stamina = 0; w.staminaLocked = true; }
  } else {
    w.stamina = Math.min(CFG.staminaMax, w.stamina + CFG.staminaRegen * dt);
    if (w.staminaLocked && w.stamina >= CFG.staminaReEnable) w.staminaLocked = false;
  }
  const speed = CFG.speeds.player * (sprinting ? CFG.sprintMultiplier : 1);
  human.x += mv.x * speed * dt;
  human.y += mv.y * speed * dt;
  human.sprinting = sprinting;
  clampToPitch(human, CFG.playerRadius);
  if (input.spacePressed()) playerKick(w, human);

  updateAI(w, dt);
  for (const p of w.players) clampToPitch(p, CFG.playerRadius);
  collidePlayersBall(w);
  updateBall(w, dt);
}
