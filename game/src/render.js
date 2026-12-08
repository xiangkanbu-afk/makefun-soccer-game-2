// Rendering: fixed night skyline, concrete rooftop, striped pitch, goals
// with nets, players, ball, scoreboard, banners, menu / end screens,
// stamina bar and the bottom hints line.
import { CFG } from './config.js';

const P = CFG.pitch;
const CX = P.x + P.w / 2;
const CY = P.y + P.h / 2;

// Fixed skyline: deterministic building blocks with lit windows.
const SKYLINE = [
  { x: 0, w: 90, h: 70, win: 4 }, { x: 96, w: 60, h: 96, win: 3 }, { x: 162, w: 110, h: 54, win: 5 },
  { x: 278, w: 70, h: 88, win: 3 }, { x: 354, w: 96, h: 62, win: 4 }, { x: 456, w: 64, h: 104, win: 3 },
  { x: 526, w: 120, h: 58, win: 6 }, { x: 652, w: 72, h: 92, win: 3 }, { x: 730, w: 100, h: 66, win: 5 },
  { x: 836, w: 66, h: 100, win: 3 }, { x: 908, w: 118, h: 56, win: 6 }, { x: 1032, w: 70, h: 86, win: 3 },
  { x: 1108, w: 96, h: 64, win: 4 }, { x: 1210, w: 70, h: 92, win: 3 },
];

function drawSkyline(ctx) {
  // Night sky.
  const sky = ctx.createLinearGradient(0, 0, 0, P.y);
  sky.addColorStop(0, '#060d1f');
  sky.addColorStop(1, '#0d1b12');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, CFG.canvasW, P.y);
  // Fixed stars.
  ctx.fillStyle = '#cfe3ff';
  const stars = [[40, 26], [130, 60], [220, 30], [330, 70], [470, 24], [560, 58], [690, 30], [800, 66], [900, 28], [1010, 62], [1130, 30], [1230, 64]];
  for (const [x, y] of stars) ctx.fillRect(x, y, 2, 2);
  // Buildings + lit windows (fixed layout, no randomness).
  for (const b of SKYLINE) {
    ctx.fillStyle = '#101c2e';
    ctx.fillRect(b.x, P.y - b.h, b.w, b.h);
    ctx.fillStyle = '#ffd166';
    for (let i = 0; i < b.win; i++) {
      const wx = b.x + 10 + i * ((b.w - 20) / Math.max(1, b.win - 1 || 1));
      const wy = P.y - b.h + 12 + (i % 2) * 22;
      if (i % 3 !== 2) ctx.fillRect(wx, wy, 8, 10);
    }
    // Rooftop antenna light on the two tallest towers.
    if (b.h >= 96) { ctx.fillStyle = '#ff5964'; ctx.fillRect(b.x + b.w / 2 - 1, P.y - b.h - 6, 2, 6); }
  }
}

function drawPitch(ctx) {
  // Concrete rooftop surround.
  ctx.fillStyle = '#3a3f3a';
  ctx.fillRect(0, P.y, CFG.canvasW, CFG.canvasH - P.y);
  ctx.fillStyle = '#454a45';
  ctx.fillRect(0, P.y, CFG.canvasW, 6);
  // Striped grass.
  const stripes = 10;
  for (let i = 0; i < stripes; i++) {
    ctx.fillStyle = i % 2 === 0 ? '#2e8b57' : '#2a7d4e';
    ctx.fillRect(P.x + (P.w / stripes) * i, P.y, P.w / stripes + 1, P.h);
  }
  // White lines.
  ctx.strokeStyle = 'rgba(255,255,255,0.9)';
  ctx.lineWidth = 3;
  ctx.strokeRect(P.x, P.y, P.w, P.h);
  // Halfway line + centre circle + spot.
  ctx.beginPath();
  ctx.moveTo(CX, P.y); ctx.lineTo(CX, P.y + P.h);
  ctx.stroke();
  ctx.beginPath(); ctx.arc(CX, CY, 80, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = '#fff';
  ctx.beginPath(); ctx.arc(CX, CY, 4, 0, Math.PI * 2); ctx.fill();
  // Penalty + six-yard boxes, both ends.
  for (const side of [0, 1]) {
    const x0 = side === 0 ? P.x : P.x + P.w;
    const dir = side === 0 ? 1 : -1;
    ctx.strokeRect(Math.min(x0, x0 + dir * 150), CY - 190, 150, 380);
    ctx.strokeRect(Math.min(x0, x0 + dir * 70), CY - 110, 70, 220);
    // Penalty spot.
    ctx.beginPath(); ctx.arc(x0 + dir * 105, CY, 4, 0, Math.PI * 2); ctx.fill();
  }
  // Corner arcs.
  for (const [cx, cy, a0] of [[P.x, P.y, 0], [P.x + P.w, P.y, Math.PI / 2], [P.x + P.w, P.y + P.h, Math.PI], [P.x, P.y + P.h, -Math.PI / 2]]) {
    ctx.beginPath(); ctx.arc(cx, cy, 14, a0, a0 + Math.PI / 2); ctx.stroke();
  }
}

function drawGoals(ctx) {
  for (const side of [0, 1]) {
    const x0 = side === 0 ? P.x : P.x + P.w;
    const dir = side === 0 ? -1 : 1;
    const top = CY - CFG.goalWidth / 2;
    // Net: light mesh box behind the line.
    ctx.fillStyle = 'rgba(255,255,255,0.10)';
    ctx.fillRect(Math.min(x0, x0 + dir * CFG.goalDepth), top, CFG.goalDepth, CFG.goalWidth);
    ctx.strokeStyle = 'rgba(255,255,255,0.35)';
    ctx.lineWidth = 1;
    for (let i = 1; i < 4; i++) {
      ctx.beginPath(); ctx.moveTo(x0 + dir * (CFG.goalDepth / 4) * i, top); ctx.lineTo(x0 + dir * (CFG.goalDepth / 4) * i, top + CFG.goalWidth); ctx.stroke();
    }
    for (let i = 1; i < 6; i++) {
      ctx.beginPath(); ctx.moveTo(x0, top + (CFG.goalWidth / 6) * i); ctx.lineTo(x0 + dir * CFG.goalDepth, top + (CFG.goalWidth / 6) * i); ctx.stroke();
    }
    // Posts + crossbar.
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(x0, top); ctx.lineTo(x0 + dir * CFG.goalDepth, top); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x0, top + CFG.goalWidth); ctx.lineTo(x0 + dir * CFG.goalDepth, top + CFG.goalWidth); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x0 + dir * CFG.goalDepth, top); ctx.lineTo(x0 + dir * CFG.goalDepth, top + CFG.goalWidth); ctx.stroke();
    ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.arc(x0, top, 5, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(x0, top + CFG.goalWidth, 5, 0, Math.PI * 2); ctx.fill();
  }
}

function drawPlayers(ctx, w) {
  const human = w.players.find((p) => p.team === 'red' && p.num === 9);
  for (const p of w.players) {
    const team = CFG.teams[p.team];
    // Player marker triangle for the human player.
    if (p === human) {
      ctx.fillStyle = CFG.playerAccent;
      ctx.beginPath();
      ctx.moveTo(p.x, p.y - CFG.playerRadius - 16);
      ctx.lineTo(p.x - 8, p.y - CFG.playerRadius - 4);
      ctx.lineTo(p.x + 8, p.y - CFG.playerRadius - 4);
      ctx.closePath(); ctx.fill();
    }
    // Shadow.
    ctx.fillStyle = 'rgba(0,0,0,0.3)';
    ctx.beginPath(); ctx.ellipse(p.x, p.y + CFG.playerRadius - 2, CFG.playerRadius * 0.9, 6, 0, 0, Math.PI * 2); ctx.fill();
    // Body.
    ctx.fillStyle = team.color;
    ctx.beginPath(); ctx.arc(p.x, p.y, CFG.playerRadius, 0, Math.PI * 2); ctx.fill();
    ctx.lineWidth = p === human ? 3 : 2;
    ctx.strokeStyle = p === human ? CFG.playerAccent : team.dark;
    ctx.stroke();
    // Number.
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 15px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(String(p.num), p.x, p.y + 1);
  }
}

function drawBall(ctx, w) {
  const b = w.ball;
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ctx.beginPath(); ctx.ellipse(b.x, b.y + CFG.ballRadius - 1, CFG.ballRadius * 0.9, 4, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.beginPath(); ctx.arc(b.x, b.y, CFG.ballRadius, 0, Math.PI * 2); ctx.fill();
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = '#222';
  ctx.stroke();
  ctx.fillStyle = '#222';
  ctx.beginPath(); ctx.arc(b.x - 2, b.y - 1, 2.4, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(b.x + 3, b.y + 3, 1.6, 0, Math.PI * 2); ctx.fill();
}

function fmtClock(seconds) {
  const s = Math.max(0, Math.ceil(seconds));
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
}

function drawScoreboard(ctx, w) {
  const bw = 420, bh = 46, bx = (CFG.canvasW - bw) / 2, by = 14;
  ctx.fillStyle = 'rgba(0,0,0,0.72)';
  ctx.beginPath(); ctx.roundRect(bx, by, bw, bh, 8); ctx.fill();
  ctx.font = 'bold 24px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = CFG.teams.red.color;
  ctx.fillText('REDS', bx + 58, by + bh / 2 + 1);
  ctx.fillStyle = '#fff';
  ctx.fillText(`${w.score.red} - ${w.score.blue}`, bx + bw / 2, by + bh / 2 + 1);
  ctx.fillStyle = CFG.teams.blue.color;
  ctx.fillText('BLUES', bx + bw - 58, by + bh / 2 + 1);
  ctx.font = 'bold 17px system-ui, sans-serif';
  ctx.fillStyle = '#ffd60a';
  ctx.fillText(fmtClock(w.timeLeft), bx + bw / 2, by + bh + 16);
  // Stamina bar under the scoreboard (human player).
  const sw = 220, sh = 9, sx = (CFG.canvasW - sw) / 2, sy = by + bh + 30;
  ctx.fillStyle = 'rgba(0,0,0,0.6)';
  ctx.beginPath(); ctx.roundRect(sx - 2, sy - 2, sw + 4, sh + 4, 5); ctx.fill();
  ctx.fillStyle = '#222';
  ctx.fillRect(sx, sy, sw, sh);
  const frac = Math.max(0, Math.min(1, w.stamina / CFG.staminaMax));
  ctx.fillStyle = w.staminaLocked ? '#ff5964' : frac > 0.5 ? '#2fbf71' : '#ffb703';
  ctx.fillRect(sx, sy, sw * frac, sh);
  ctx.font = '11px system-ui, sans-serif';
  ctx.fillStyle = '#ddd';
  const label = w.staminaLocked ? 'STAMINA — recovering…' : 'STAMINA  (hold SHIFT to sprint)';
  // Dark pill behind the label so it stays legible over the lit windows.
  const lw = ctx.measureText(label).width;
  ctx.fillStyle = 'rgba(0,0,0,0.65)';
  ctx.beginPath(); ctx.roundRect(sx + sw / 2 - lw / 2 - 8, sy + sh + 4, lw + 16, 17, 8); ctx.fill();
  ctx.fillStyle = '#ddd';
  ctx.fillText(label, sx + sw / 2, sy + sh + 12);
}

function drawBanner(ctx, w) {
  if (!w.banner) return;
  const a = Math.min(1, w.banner.t / 0.4 + 0.2);
  ctx.save();
  ctx.globalAlpha = Math.max(0, Math.min(1, a));
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = 'rgba(0,0,0,0.55)';
  ctx.fillRect(0, CY - 70, CFG.canvasW, 130);
  ctx.font = 'bold 64px system-ui, sans-serif';
  ctx.fillStyle = '#ffd60a';
  ctx.shadowColor = '#000'; ctx.shadowBlur = 12;
  ctx.fillText(w.banner.text, CFG.canvasW / 2, CY - 18);
  ctx.shadowBlur = 0;
  ctx.font = '20px system-ui, sans-serif';
  ctx.fillStyle = '#fff';
  ctx.fillText(w.banner.sub, CFG.canvasW / 2, CY + 38);
  ctx.restore();
}

function drawHints(ctx) {
  ctx.font = '15px system-ui, sans-serif';
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('WASD / Arrows — move   •   SPACE — pass / shoot   •   SHIFT — sprint   •   ENTER — start', CFG.canvasW / 2, CFG.canvasH - 18);
}

function panel(ctx, title, lines, accent) {
  const pw = 640, ph = 300, px = (CFG.canvasW - pw) / 2, py = (CFG.canvasH - ph) / 2 - 20;
  ctx.fillStyle = 'rgba(4,12,8,0.88)';
  ctx.beginPath(); ctx.roundRect(px, py, pw, ph, 16); ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = accent || '#ffd60a';
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = accent || '#ffd60a';
  ctx.font = 'bold 44px system-ui, sans-serif';
  ctx.fillText(title, CFG.canvasW / 2, py + 62);
  ctx.fillStyle = '#fff';
  ctx.font = '20px system-ui, sans-serif';
  lines.forEach((ln, i) => ctx.fillText(ln, CFG.canvasW / 2, py + 128 + i * 34));
}

export function render(ctx, w) {
  ctx.fillStyle = CFG.pageBg;
  ctx.fillRect(0, 0, CFG.canvasW, CFG.canvasH);
  drawSkyline(ctx);
  drawPitch(ctx);
  drawGoals(ctx);
  if (w.phase === 'menu') {
    drawScoreboard(ctx, w);
    drawPlayers(ctx, w);
    drawBall(ctx, w);
    panel(ctx, 'STREET CUP', [
      'Rooftop Derby — 3v3 street football',
      'You are REDS #9. Beat the Blues in 2:00!',
      'WASD / Arrows move · SPACE pass / shoot · SHIFT sprint',
      'Press ENTER or click to kick off',
    ]);
    return;
  }
  drawPlayers(ctx, w);
  drawBall(ctx, w);
  drawScoreboard(ctx, w);
  drawBanner(ctx, w);
  if (w.phase === 'play' || w.phase === 'goal') drawHints(ctx);
  if (w.phase === 'end') {
    const t = CFG.teams[w.winner];
    const title = w.winner === 'draw' ? 'DRAW!' : `${t.short} WIN!`;
    const sub = w.winner === 'draw'
      ? `Dead level at ${w.score.red} - ${w.score.blue} on the rooftop.`
      : `${t.name} take the rooftop ${w.score.red} - ${w.score.blue}.`;
    panel(ctx, 'FULL TIME', [title, sub, 'Press ENTER or click to play again'], w.winner === 'blue' ? CFG.teams.blue.color : CFG.teams.red.color);
  }
}
