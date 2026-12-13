// Lantern & Line — The Duskwater Ledger. Boot, the frame loop, and
// turning fishing events into sound. The game itself lives in
// fishing.js (logic), render.js (drawing) and state.js (the evening).

import { VIEW } from './config.js';
import { newGame, say } from './state.js';
import { updateFishing, spawnShadows } from './fishing.js';
import { render } from './render.js';
import { attachInput } from './input.js';
import { applyShot } from './shots.js';
import { sfx } from './sound.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = VIEW.w;
canvas.height = VIEW.h;

const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed') || 20261213);
const state = newGame(seed);
spawnShadows(state);

const shot = params.get('shot');
if (shot) applyShot(state, shot);

const input = attachInput(canvas, state);
const status = document.getElementById('status');

function drainEvents() {
  if (!state.events) return;
  for (const ev of state.events) {
    if (sfx[ev.type]) sfx[ev.type](ev.big);
    else if (ev.type === 'catch') sfx.catchFish(ev.big);
  }
  state.events = [];
  if (status && state.message) status.textContent = state.message;
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (!state.frozen) {
    state.time += dt;
    if (state.screen === 'play' && state.phase === 'aim') {
      if (input.left) state.aimX = Math.max(0, state.aimX - dt * 0.55);
      if (input.right) state.aimX = Math.min(1, state.aimX + dt * 0.55);
    }
    updateFishing(state, dt, input);
    drainEvents();
  }
  render(ctx, state);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

if (!shot) say(state, '', 0);
