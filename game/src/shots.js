// Deterministic screenshot poses for ?shot=start|play|end&seed=1.
// No randomness: every pose sets exact positions, score, clock and phase.
import { CFG } from './config.js';
import { resetKickoff } from './world.js';

const P = CFG.pitch;
const CX = P.x + P.w / 2;
const CY = P.y + P.h / 2;

function find(w, team, num) {
  return w.players.find((p) => p.team === team && p.num === num);
}

export function applyShot(w, shot) {
  if (shot === 'start') {
    w.phase = 'play';
    w.score.red = 0; w.score.blue = 0;
    w.timeLeft = CFG.matchSeconds;
    w.stamina = CFG.staminaMax;
    w.staminaLocked = false;
    resetKickoff(w, 'blue');
    w.banner = { text: 'KICK OFF!', sub: 'REDS vs BLUES — first to the rooftop crown', t: 99, total: 99 };
    return true;
  }
  if (shot === 'play') {
    w.phase = 'play';
    w.score.red = 1; w.score.blue = 0;
    w.timeLeft = 63;
    w.stamina = CFG.staminaMax;
    w.staminaLocked = false;
    w.banner = null;
    resetKickoff(w, 'blue');
    const red9 = find(w, 'red', 9);
    red9.x = 985; red9.y = 372;
    const red5 = find(w, 'red', 5);
    red5.x = 820; red5.y = 250;
    const red1 = find(w, 'red', 1);
    red1.x = P.x + 26; red1.y = CY;
    const blue10 = find(w, 'blue', 10);
    blue10.x = 1120; blue10.y = 470;
    const blue7 = find(w, 'blue', 7);
    blue7.x = 1060; blue7.y = 300;
    const blue1 = find(w, 'blue', 1);
    blue1.x = P.x + P.w - 30; blue1.y = CY + 40;
    w.ball.x = 1022; w.ball.y = 398;
    w.ball.vx = 220; w.ball.vy = 40;
    w.ball.lastTouch = 'red';
    return true;
  }
  if (shot === 'end') {
    w.phase = 'end';
    w.score.red = 2; w.score.blue = 1;
    w.timeLeft = 0;
    w.stamina = CFG.staminaMax;
    w.staminaLocked = false;
    w.winner = 'red';
    w.banner = null;
    resetKickoff(w, 'blue');
    return true;
  }
  return false;
}
