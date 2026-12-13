// Keyboard and mouse: aim with A/D or the pointer, hold SPACE (or the
// mouse) to charge a cast and to reel, tap it to hook. B shop, L ledger,
// 1-3 spots, Q bait, M mute.

import { BAITS, SPOTS, OIL_PRICE } from './config.js';
import { bait, say, nextDay } from './state.js';
import { pressAction, releaseAction, spawnShadows } from './fishing.js';
import { shopRows } from './render.js';
import { ensureAudio, toggleMute, sfx } from './sound.js';

export function attachInput(canvas, s) {
  const input = { held: false, left: false, right: false };
  s.input = input;

  const toGame = (ev) => {
    const r = canvas.getBoundingClientRect();
    return {
      x: (ev.clientX - r.left) / r.width * 1280,
      y: (ev.clientY - r.top) / r.height * 720,
    };
  };

  function actionDown() {
    ensureAudio();
    if (input.held) return;
    input.held = true;
    if (s.screen === 'title') { s.screen = 'play'; spawnShadows(s); say(s, 'Cast into the lantern ring. Fish bite only in the light.', 4); return; }
    if (s.screen === 'dayend') { nextDay(s); spawnShadows(s); say(s, `Day ${s.day}. ${s.weather.name} — ${s.weather.note}`, 4); return; }
    if (s.screen === 'shop' || s.screen === 'ledger') return;
    pressAction(s);
  }

  function actionUp() {
    if (!input.held) return;
    input.held = false;
    if (s.screen === 'play') releaseAction(s);
  }

  window.addEventListener('keydown', (ev) => {
    const k = ev.key.toLowerCase();
    if (k === ' ' || k === 'enter') { ev.preventDefault(); actionDown(); }
    else if (k === 'a' || k === 'arrowleft') input.left = true;
    else if (k === 'd' || k === 'arrowright') input.right = true;
    else if (k === 'b') toggleScreen(s, 'shop');
    else if (k === 'l') toggleScreen(s, 'ledger');
    else if (k === 'escape') { if (s.screen === 'shop' || s.screen === 'ledger') s.screen = 'play'; }
    else if (k === 'm') say(s, toggleMute() ? 'Sound off.' : 'Sound on.', 1.6);
    else if (k === 'q') cycleBait(s);
    else if (k === '1' || k === '2' || k === '3') changeSpot(s, Number(k) - 1);
  });
  window.addEventListener('keyup', (ev) => {
    const k = ev.key.toLowerCase();
    if (k === ' ' || k === 'enter') actionUp();
    else if (k === 'a' || k === 'arrowleft') input.left = false;
    else if (k === 'd' || k === 'arrowright') input.right = false;
  });

  canvas.addEventListener('pointermove', (ev) => {
    const p = toGame(ev);
    if (s.screen === 'play' && s.phase === 'aim') {
      s.aimX = Math.min(1, Math.max(0, (p.x - 420) / 780));
    }
  });
  canvas.addEventListener('pointerdown', (ev) => {
    ensureAudio();
    const p = toGame(ev);
    if (s.screen === 'shop') { buyAt(s, p); return; }
    if (s.screen === 'ledger') { s.screen = 'play'; return; }
    actionDown();
  });
  window.addEventListener('pointerup', actionUp);
  return input;
}

function toggleScreen(s, name) {
  ensureAudio();
  if (s.screen === name) s.screen = 'play';
  else if (s.screen === 'play') s.screen = name;
}

function cycleBait(s) {
  if (s.screen !== 'play' || s.phase !== 'aim') return;
  for (let i = 1; i <= BAITS.length; i++) {
    const idx = (s.baitIdx + i) % BAITS.length;
    if ((s.baitStock[BAITS[idx].id] || 0) > 0) {
      s.baitIdx = idx;
      say(s, `${BAITS[idx].name} on the hook. ${BAITS[idx].note}`, 2.6);
      return;
    }
  }
  say(s, 'No bait at all — the shop (B) sells worm, cricket and glow grub.', 3);
}

function changeSpot(s, idx) {
  if (s.screen !== 'play' || s.phase !== 'aim' || idx === s.spotIdx) return;
  s.spotIdx = idx;
  s.clockMin += 12; // the walk along the shore takes time
  spawnShadows(s);
  say(s, `${SPOTS[idx].name} — ${SPOTS[idx].note}`, 3.4);
}

function buyAt(s, p) {
  const rows = s._shopRows || shopRows(s);
  for (const r of rows) {
    if (!r._rect) continue;
    const { x, y, w, h } = r._rect;
    if (p.x < x || p.x > x + w || p.y < y || p.y > y + h) continue;
    if (r.owned) { say(s, 'Already yours.', 1.8); return; }
    if (s.coins < r.price) { sfx.deny(); say(s, `Not enough coins — that is ${r.price}c.`, 2.2); return; }
    s.coins -= r.price;
    if (r.kind === 'bait') s.baitStock[r.id] = (s.baitStock[r.id] || 0) + 5;
    else if (r.kind === 'spoon') s.baitStock.spoon += 1;
    else if (r.kind === 'oil') s.oil = 100;
    else if (r.kind === 'rod') { s.ownedRods[r.idx] = true; s.rodIdx = r.idx; }
    else if (r.kind === 'lantern') { s.ownedLanterns[r.idx] = true; s.lanternIdx = r.idx; spawnShadows(s); }
    sfx.buy();
    say(s, `Bought: ${r.label.replace(/ \(.*\)$/, '')}.`, 2.4);
    return;
  }
}

export { OIL_PRICE };
