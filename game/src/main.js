// Street Cup: Rooftop Derby — game loop.
// In screenshot mode (?shot=...&seed=1) the world is posed once and only
// drawn, never updated, so the capture is fully deterministic.
import { CFG } from './config.js';
import { Input } from './input.js';
import { createWorld, update } from './world.js';
import { render } from './render.js';
import { applyShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = CFG.canvasW;
canvas.height = CFG.canvasH;

const input = new Input(canvas);
const world = createWorld();

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const shotMode = shot && params.get('seed') === '1' && applyShot(world, shot);

let last = performance.now();

function frame(now) {
  const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
  last = now;
  if (!shotMode) {
    update(world, input, dt);
    input.endFrame();
  }
  render(ctx, world);
  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);
