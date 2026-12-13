// The fishing itself: aim, cast, wait inside the lantern ring, hook on
// the bite, and fight the fish on a tension line. Pure logic + timers;
// render.js draws whatever this leaves in the state.

import { DAY, TEMPER } from './config.js';
import { spot, bait, rod, lantern, ringRadius, pickSpecies, rollWeight, recordCatch, say } from './state.js';

export const GEO = {
  horizonY: 428,
  ringC: { x: 795, y: 578 },
  angler: { x: 232, y: 440 },
  dockY: 440,
};

export function ringEllipse(s) {
  const r = ringRadius(s);
  return { cx: GEO.ringC.x, cy: GEO.ringC.y, rx: r, ry: r * 0.34 };
}

export function insideRing(s, x, y) {
  const e = ringEllipse(s);
  const dx = (x - e.cx) / e.rx;
  const dy = (y - e.cy) / e.ry;
  return dx * dx + dy * dy <= 1;
}

// Cast target from aim (0..1 across the water) and power (0..1 distance).
export function castTarget(s, power) {
  const maxDist = rod(s).cast;
  const dist = Math.min(1, power * maxDist + 0.08);
  return {
    dist,
    x: 420 + s.aimX * 780,
    y: 668 - dist * 205,
  };
}

function emit(s, type, data = {}) {
  (s.events ||= []).push({ type, ...data });
}

export function splash(s, x, y, n = 14, spread = 60) {
  (s.particles ||= []);
  for (let i = 0; i < n; i++) {
    s.particles.push({
      x, y, vx: s.rng.range(-spread, spread), vy: s.rng.range(-190, -60),
      t: 0, life: s.rng.range(0.35, 0.8), r: s.rng.range(1.5, 3.6),
    });
  }
}

export function spawnShadows(s) {
  const e = ringEllipse(s);
  s.shadows = [];
  const n = 6;
  for (let i = 0; i < n; i++) {
    const a = s.rng.range(0, Math.PI * 2);
    const rr = s.rng.range(0.25, 1.15);
    s.shadows.push({
      x: e.cx + Math.cos(a) * e.rx * rr,
      y: e.cy + Math.sin(a) * e.ry * rr,
      vx: s.rng.range(-14, 14), vy: s.rng.range(-4, 4),
      size: s.rng.range(0.5, 1.25), phase: s.rng.range(0, 9),
      rim: rr > 0.85,
    });
  }
}

export function startCharge(s) {
  if (s.phase !== 'aim') return;
  if ((s.baitStock[bait(s).id] || 0) <= 0) {
    say(s, `No ${bait(s).name} left — buy more at the shop (B).`);
    emit(s, 'deny');
    return;
  }
  s.charging = true;
  s.castPower = 0;
  s.castDir = 1;
}

export function releaseCast(s) {
  if (!s.charging) return;
  s.charging = false;
  const t = castTarget(s, s.castPower);
  s.casts += 1;
  if (bait(s).id !== 'spoon') s.baitStock[bait(s).id] -= 1;
  s.bobber = {
    x: GEO.angler.x + 60, y: GEO.angler.y - 130,
    tx: t.x, ty: t.y, dist: t.dist, fly: 0, landed: false, dip: 0,
  };
  s.phase = 'cast';
  emit(s, 'cast');
}

function landBobber(s) {
  const b = s.bobber;
  b.landed = true;
  splash(s, b.x, b.y, 10, 42);
  emit(s, 'plop');
  if (!insideRing(s, b.x, b.y)) {
    say(s, 'Outside the lantern ring — nothing bites in the dark. Reel in and cast into the light.');
    s.phase = 'wait';
    s.waitT = Infinity;
    s.outsideRing = true;
    return;
  }
  s.outsideRing = false;
  s.phase = 'wait';
  scheduleBite(s);
  say(s, 'Inside the ring. Watch the bobber…', 2.2);
}

function scheduleBite(s) {
  const speed = bait(s).bite * s.weather.bite;
  s.waitT = s.rng.range(2.6, 7.5) / speed;
  s.nibbles = [s.waitT * s.rng.range(0.35, 0.55), s.waitT * s.rng.range(0.65, 0.85)];
  s.approach = s.rng.pick(s.shadows.length ? s.shadows : [null]);
}

function startBite(s) {
  s.phase = 'bite';
  s.biteT = rod(s).hookWin;
  if (s.bobber) { splash(s, s.bobber.x, s.bobber.y, 16, 55); s.bobber.dip = 1; }
  emit(s, 'bite');
}

export function pressAction(s) {
  if (s.screen !== 'play') return;
  if (s.phase === 'aim' && !s.charging) startCharge(s);
  else if (s.phase === 'wait') {
    // Reel in empty.
    s.bobber = null;
    s.phase = 'aim';
    say(s, 'Reeled in. Cast again when ready.', 1.8);
  } else if (s.phase === 'bite') {
    hookFish(s);
  } else if (s.phase === 'catch') {
    s.phase = 'aim';
    s.lastCatch = null;
  }
}

export function releaseAction(s) {
  if (s.charging) releaseCast(s);
}

function hookFish(s) {
  const sp = pickSpecies(s, s.bobber ? s.bobber.dist : 0.5);
  const kg = rollWeight(s, sp);
  const temper = TEMPER[sp.temper];
  s.hooked = {
    sp, kg,
    distance: 0.5 + (s.bobber ? s.bobber.dist : 0.5) * 0.45,
    tension: 42,
    surgeT: s.rng.range(...temper.surgeEvery),
    surging: 0,
    snapT: 0, slackT: 0,
    x: s.bobber ? s.bobber.x : GEO.ringC.x,
    y: s.bobber ? s.bobber.y : GEO.ringC.y,
    leap: 0, leapT: s.rng.range(1.2, 2.4),
  };
  s.phase = 'fight';
  splash(s, s.hooked.x, s.hooked.y, 26, 85);
  emit(s, 'hook');
  say(s, `Hooked! Something ${sp.temper} is on the line — hold to reel, ease off when it surges.`, 3.4);
}

function endFight(s, outcome) {
  const h = s.hooked;
  if (outcome === 'caught') {
    const res = recordCatch(s, h.sp, h.kg);
    s.lastCatch = { sp: h.sp, kg: h.kg, ...res };
    s.phase = 'catch';
    splash(s, GEO.angler.x + 120, GEO.dockY + 26, 30, 95);
    emit(s, 'catch', { big: h.kg > h.sp.kg[1] * 0.7 });
    if (res.orderText) emit(s, 'order');
  } else if (outcome === 'snap') {
    if (bait(s).id === 'spoon' && s.baitStock.spoon > 0) {
      s.baitStock.spoon -= 1;
      say(s, 'The line snapped — and took your silver spoon with it.');
    } else {
      say(s, 'The line snapped. Ease off while the fish surges.');
    }
    emit(s, 'snap');
    s.phase = 'aim';
  } else {
    say(s, 'It slipped the hook in the slack. Keep some tension on.');
    emit(s, 'escape');
    s.phase = 'aim';
  }
  s.hooked = null;
  s.bobber = null;
}

export function updateFishing(s, dt, input) {
  // Particles always settle.
  if (s.particles) {
    for (const p of s.particles) {
      p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 620 * dt;
    }
    s.particles = s.particles.filter((p) => p.t < p.life);
  }
  if (s.messageT > 0) s.messageT -= dt;
  if (s.screen !== 'play' || s.frozen) return;

  // The evening passes; the lantern drinks its oil.
  s.clockMin += DAY.minPerSec * dt;
  s.oil = Math.max(0, s.oil - DAY.minPerSec * dt * 0.5 * lantern(s).burn);
  if (s.clockMin >= DAY.endMin) {
    s.screen = 'dayend';
    s.phase = 'aim';
    s.bobber = null;
    s.hooked = null;
    emit(s, 'night');
    return;
  }

  // Shadow fish drift around the ring; the rim ones stay near the edge.
  const e = ringEllipse(s);
  for (const sh of s.shadows) {
    sh.phase += dt;
    const dx = (sh.x - e.cx) / e.rx;
    const dy = (sh.y - e.cy) / e.ry;
    const d = Math.hypot(dx, dy);
    const home = sh.rim ? 0.95 : 0.55;
    if (d > home + 0.25 || d < home - 0.35) {
      sh.vx += (-dx * 22) * dt;
      sh.vy += (-dy * 8) * dt;
    }
    sh.vx += Math.sin(sh.phase * 0.7) * 5 * dt;
    sh.vx *= 0.995; sh.vy *= 0.995;
    sh.x += sh.vx * dt; sh.y += sh.vy * dt;
    sh.y = Math.max(GEO.horizonY + 26, Math.min(700, sh.y));
  }

  if (s.charging) {
    s.castPower += s.castDir * dt * 0.85;
    if (s.castPower >= 1) { s.castPower = 1; s.castDir = -1; }
    if (s.castPower <= 0) { s.castPower = 0; s.castDir = 1; }
  }

  if (s.phase === 'cast' && s.bobber) {
    const b = s.bobber;
    b.fly += dt * 1.7;
    const t = Math.min(1, b.fly);
    const sx = GEO.angler.x + 60, sy = GEO.angler.y - 130;
    b.x = sx + (b.tx - sx) * t;
    b.y = sy + (b.ty - sy) * t - Math.sin(t * Math.PI) * 150;
    if (t >= 1) { b.x = b.tx; b.y = b.ty; landBobber(s); }
  }

  if (s.phase === 'wait' && s.bobber && !s.outsideRing) {
    // The chosen shadow slides toward the bobber.
    if (s.approach) {
      const a = s.approach;
      a.x += (s.bobber.x - a.x) * Math.min(1, dt * 0.55);
      a.y += (s.bobber.y - a.y) * Math.min(1, dt * 0.55);
    }
    s.waitT -= dt;
    if (s.nibbles && s.nibbles.length && s.waitT <= s.nibbles[0]) {
      s.nibbles.shift();
      s.bobber.dip = Math.max(s.bobber.dip, 0.45);
      splash(s, s.bobber.x, s.bobber.y, 4, 26);
      emit(s, 'nibble');
    }
    if (s.waitT <= 0) startBite(s);
  }

  if (s.phase === 'bite') {
    s.biteT -= dt;
    if (s.biteT <= 0) {
      // Missed: bait may be stolen, then wait again.
      if (bait(s).id !== 'spoon' && s.rng.chance(0.35)) {
        say(s, 'Too slow — and the bait is gone. Reel in and cast again.');
        s.bobber = null;
        s.phase = 'aim';
      } else {
        say(s, 'Too slow! It is still circling the ring…');
        s.phase = 'wait';
        scheduleBite(s);
      }
      emit(s, 'escape');
    }
  }

  if (s.phase === 'fight' && s.hooked) {
    const h = s.hooked;
    const temper = TEMPER[h.sp.temper];
    const sizeF = Math.min(1.6, 0.72 + h.kg / 5.5);
    h.surgeT -= dt;
    if (h.surgeT <= 0 && h.surging <= 0) {
      h.surging = temper.surgeLen;
      h.surgeT = s.rng.range(...temper.surgeEvery);
      splash(s, h.x, h.y, 18, 80);
      emit(s, 'splash');
    }
    if (h.surging > 0) h.surging -= dt;
    const surging = h.surging > 0;

    if (input.held) {
      h.distance -= dt * 0.155 / sizeF * (surging ? 0.35 : 1);
      h.tension += dt * 30 * rod(s).tension * sizeF * (surging ? 1 + temper.surgePower : 1);
    } else {
      h.tension -= dt * 38;
      if (surging) h.distance += dt * 0.085 * temper.surgePower * sizeF;
      else h.distance += dt * 0.012;
    }
    h.distance = Math.min(1.05, h.distance);
    h.tension = Math.max(0, Math.min(112, h.tension));

    // Fish swims toward the dock as distance falls; leaps now and then.
    const targetX = GEO.angler.x + 150 + h.distance * 760;
    h.x += (targetX - h.x) * Math.min(1, dt * 1.6);
    h.y += ((GEO.ringC.y + 30 - h.distance * 90) - h.y) * Math.min(1, dt * 1.6);
    h.leapT -= dt;
    if (h.leapT <= 0) {
      h.leap = 1;
      h.leapT = s.rng.range(1.6, 3.2);
      splash(s, h.x, h.y, 20, 90);
      emit(s, 'splash');
    }
    if (h.leap > 0) h.leap = Math.max(0, h.leap - dt * 1.5);

    if (h.tension > 92) h.snapT += dt; else h.snapT = Math.max(0, h.snapT - dt * 2);
    if (h.tension < 7) h.slackT += dt; else h.slackT = Math.max(0, h.slackT - dt * 2);

    if (h.distance <= 0.02) endFight(s, 'caught');
    else if (h.snapT > 0.55) endFight(s, 'snap');
    else if (h.slackT > 2.2) endFight(s, 'escape');
    else if (h.distance >= 1.05) endFight(s, 'escape');
  }

  if (s.bobber && s.bobber.dip > 0) s.bobber.dip = Math.max(0, s.bobber.dip - dt * 2.2);
}

export { spot };
