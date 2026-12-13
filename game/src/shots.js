// Deterministic screenshot states: ?shot=cover|fight|catch|shop&seed=N
// builds a fixed evening and freezes it, so the four screenshots are
// real renders of the game's own code, reproducible byte for byte.

import { SPECIES } from './config.js';
import { spawnShadows, GEO, splash } from './fishing.js';

export function applyShot(s, name) {
  s.frozen = true;
  s.time = 7.3;
  s.screen = 'play';
  s.day = 3;
  s.coins = 186;
  s.oil = 78;
  s.earnedTotal = 642;
  s.baitStock = { worm: 6, cricket: 4, grub: 3, spoon: 1 };
  s.ledger = {
    dace: { count: 5, bestKg: 0.31 }, perch: { count: 7, bestKg: 0.82 },
    roach: { count: 4, bestKg: 0.6 }, bream: { count: 3, bestKg: 1.9 },
    tench: { count: 2, bestKg: 2.1 }, trout: { count: 3, bestKg: 1.5 },
    pike: { count: 1, bestKg: 3.4 }, carp: { count: 2, bestKg: 4.8 },
    eel: { count: 1, bestKg: 1.1 },
  };
  s.caughtToday = [
    { species: 'perch', kg: 0.82, value: 18 },
    { species: 'trout', kg: 1.5, value: 63 },
    { species: 'carp', kg: 4.8, value: 163 },
  ];

  if (name === 'cover') {
    s.screen = 'title';
    s.clockMin = 19 * 60 + 24;
    s.spotIdx = 0;
    s.aimX = 0.52;
    spawnShadows(s);
    s.bobber = { x: 830, y: 566, tx: 830, ty: 566, dist: 0.5, fly: 1, landed: true, dip: 0.35 };
    s.phase = 'wait';
    // One big rim dweller on the light's edge, eyes glowing.
    s.shadows.push({ x: 1018, y: 540, vx: -6, vy: 0, size: 1.55, phase: 2.2, rim: true });
    splash(s, 830, 566, 8, 40);
    for (const p of s.particles) { p.t = p.life * 0.4; p.y -= 14; }
  } else if (name === 'fight') {
    s.clockMin = 21 * 60 + 8;
    s.spotIdx = 2;
    s.baitIdx = 3;
    spawnShadows(s);
    const sp = SPECIES.find((x) => x.id === 'pike');
    s.phase = 'fight';
    s.hooked = {
      sp, kg: 3.42, distance: 0.42, tension: 58,
      surgeT: 2, surging: 0.5, snapT: 0, slackT: 0,
      x: 872, y: 560, leap: 0.45, leapT: 2,
    };
    s.bobber = null;
    splash(s, 872, 566, 26, 95);
    for (const p of s.particles) { p.t = p.life * 0.35; p.y -= 22; }
    s.message = '';
  } else if (name === 'catch') {
    s.clockMin = 22 * 60 + 41;
    s.spotIdx = 2;
    s.baitIdx = 2;
    spawnShadows(s);
    const sp = SPECIES.find((x) => x.id === 'moonfish');
    s.phase = 'catch';
    s.lastCatch = { sp, kg: 1.87, value: 243, orderBonus: 0, orderText: '' };
    s.ledger.moonfish = { count: 1, bestKg: 1.87 };
    s.message = '';
  } else if (name === 'shop') {
    s.clockMin = 20 * 60 + 5;
    s.spotIdx = 1;
    spawnShadows(s);
    s.screen = 'shop';
    s.orders = [
      { id: 'o1', text: 'The inn wants 2 perch for supper', species: 'perch', count: 2, minKg: 0, bonus: 35, got: 1, done: false },
      { id: 'o4', text: 'One pike over 3 kg for the wall', species: 'pike', count: 1, minKg: 3, bonus: 90, got: 1, done: true },
      { id: 'o6', text: 'A carp over 4 kg feeds the whole inn', species: 'carp', count: 1, minKg: 4, bonus: 110, got: 0, done: false },
    ];
    s.message = '';
  } else {
    s.frozen = false;
  }
  return s;
}

export { GEO };
