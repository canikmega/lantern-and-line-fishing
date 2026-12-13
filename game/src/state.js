// Game state: the evening, the purse, the gear, the ledger of catches.
// One object, mutated by fishing.js, read by render.js.

import { DAY, WEATHERS, SPOTS, BAITS, RODS, LANTERNS, SPECIES, ORDERS, OIL_PRICE } from './config.js';
import { makeRng } from './random.js';

export function newGame(seed = 20261213) {
  const rng = makeRng(seed);
  const state = {
    seed, rng,
    screen: 'title', // title | play | shop | ledger | dayend
    phase: 'aim',    // aim | cast | wait | bite | fight | catch
    day: 1,
    clockMin: DAY.startMin,
    weather: WEATHERS[0],
    spotIdx: 0,
    baitIdx: 0,
    rodIdx: 0,
    lanternIdx: 0,
    ownedRods: [true, false, false],
    ownedLanterns: [true, false, false],
    baitStock: { worm: 8, cricket: 0, grub: 0, spoon: 1 },
    coins: 40,
    oil: 100,
    casts: 0,
    caughtToday: [],
    ledger: {}, // speciesId -> { count, bestKg }
    earnedTotal: 0,
    orders: [],
    message: '',
    messageT: 0,
    // fishing transient (filled by fishing.js)
    castPower: 0, castDir: 1, charging: false,
    bobber: null, shadows: [], hooked: null, lastCatch: null,
    aimX: 0.55,
    time: 0,
    frozen: false,
  };
  rollWeather(state);
  rollOrders(state);
  return state;
}

export function rollWeather(state) {
  state.weather = state.rng.pick(WEATHERS);
}

export function rollOrders(state) {
  const pool = [...ORDERS];
  state.orders = [];
  for (let i = 0; i < 3 && pool.length; i++) {
    const o = pool.splice(Math.floor(state.rng.next() * pool.length), 1)[0];
    state.orders.push({ ...o, got: 0, done: false });
  }
}

export const spot = (s) => SPOTS[s.spotIdx];
export const bait = (s) => BAITS[s.baitIdx];
export const rod = (s) => RODS[s.rodIdx];
export const lantern = (s) => LANTERNS[s.lanternIdx];

export function clockText(s) {
  const h = Math.floor(s.clockMin / 60) % 24;
  const m = Math.floor(s.clockMin % 60);
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

export function darkness(s) {
  // 0 at 18:00, 1 at midnight.
  return Math.min(1, Math.max(0, (s.clockMin - DAY.startMin) / (DAY.endMin - DAY.startMin)));
}

// THE LANTERN RING: radius in pixels of the light the lantern throws on
// the water. Fish bite only inside it; it shrinks as the oil burns down
// and in mist; the rare species circle its rim.
export function ringRadius(s) {
  const oilFrac = Math.max(0, s.oil) / 100;
  return lantern(s).ring * (0.42 + 0.58 * oilFrac) * s.weather.ring;
}

export function say(s, text, secs = 3.2) {
  s.message = text;
  s.messageT = secs;
}

// Which species takes the bait: spot table × hour window × bait affinity
// × depth match × ring position (rim species need a wide, bright ring).
export function pickSpecies(s, castDist) {
  const hour = s.clockMin / 60;
  const ringFrac = ringRadius(s) / LANTERNS[2].ring; // 0..~1 brightness
  const weights = SPECIES.map((sp) => {
    let w = sp.spots[spot(s).id] || 0;
    if (w <= 0) return 0;
    const [h0, h1] = sp.hours;
    if (hour < h0 - 0.4 || hour > h1) w *= 0.12;
    else if (hour < h0 || hour > h1 - 0.5) w *= 0.55;
    w *= sp.bait[bait(s).id] ?? 0.5;
    const depthOff = Math.abs(castDist - sp.depth);
    w *= Math.max(0.08, 1 - depthOff * 1.7);
    // Rim species only commit when the ring is wide enough to reach them.
    if (sp.edge > 0.6) w *= Math.max(0.05, (ringFrac - 0.35) * 1.9);
    return w;
  });
  const total = weights.reduce((a, b) => a + b, 0);
  if (total <= 0) return SPECIES[0];
  let r = s.rng.next() * total;
  for (let i = 0; i < SPECIES.length; i++) {
    r -= weights[i];
    if (r <= 0) return SPECIES[i];
  }
  return SPECIES[SPECIES.length - 1];
}

export function rollWeight(s, sp) {
  const [lo, hi] = sp.kg;
  // Skew small: big fish are rare.
  const t = Math.pow(s.rng.next(), 1.7);
  return lo + (hi - lo) * t;
}

export function fishValue(sp, kg) {
  return Math.max(1, Math.round(sp.value * kg * (kg > sp.kg[1] * 0.75 ? 1.5 : 1)));
}

// Record a catch: ledger, purse (sold on the spot to the inn cart),
// and inn orders. Returns { value, orderBonus, orderText }.
export function recordCatch(s, sp, kg) {
  const value = fishValue(sp, kg);
  s.coins += value;
  s.earnedTotal += value;
  s.caughtToday.push({ species: sp.id, kg, value });
  const led = s.ledger[sp.id] || { count: 0, bestKg: 0 };
  led.count += 1;
  led.bestKg = Math.max(led.bestKg, kg);
  s.ledger[sp.id] = led;
  let orderBonus = 0;
  let orderText = '';
  for (const o of s.orders) {
    if (o.done || o.species !== sp.id || kg < o.minKg) continue;
    o.got += 1;
    if (o.got >= o.count) {
      o.done = true;
      orderBonus += o.bonus;
      s.coins += o.bonus;
      s.earnedTotal += o.bonus;
      orderText = `Order filled: +${o.bonus} coins`;
    }
  }
  return { value, orderBonus, orderText };
}

export function dayWorth(s) {
  return s.caughtToday.reduce((a, c) => a + c.value, 0);
}

export function nextDay(s) {
  s.day += 1;
  s.clockMin = DAY.startMin;
  s.caughtToday = [];
  s.casts = 0;
  rollWeather(s);
  rollOrders(s);
  s.phase = 'aim';
  s.bobber = null;
  s.hooked = null;
  s.screen = 'play';
}

export { OIL_PRICE };
