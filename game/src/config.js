// Lantern & Line — The Duskwater Ledger: every table the game reads.
// 12 species, 3 spots, 4 baits, 3 rods, 3 lanterns, 6 inn orders, 3 weathers.
// All names, fish and prices are original to this game.

export const VIEW = { w: 1280, h: 720 };

// The day runs from dusk (18:00) to midnight. Minutes of game time per real second.
export const DAY = { startMin: 18 * 60, endMin: 24 * 60, minPerSec: 1.6 };

export const WEATHERS = [
  { id: 'clear', name: 'Clear dusk', bite: 1.0, ring: 1.0, note: 'Still water, honest light.' },
  { id: 'mist', name: 'River mist', bite: 1.15, ring: 0.78, note: 'The ring shrinks; fish grow bold.' },
  { id: 'rain', name: 'Soft rain', bite: 1.35, ring: 0.92, note: 'Rain rings hide your bobber. Bites come fast.' },
];

export const SPOTS = [
  {
    id: 'millpond', name: 'Millpond', sub: 'still water by the old wheel',
    sky: ['#2b3a67', '#7a5a7e', '#e8975a'], hill: '#26304d', water: ['#1d2c4a', '#101c33'],
    depth: 0.35, note: 'Shallow and kind. Perch and dace at dusk.',
  },
  {
    id: 'reeds', name: 'Reed Shallows', sub: 'grass, frogs and pike',
    sky: ['#24365e', '#6d5480', '#dd8a52'], hill: '#1f2c42', water: ['#18303c', '#0d1f2a'],
    depth: 0.55, note: 'Weed beds. Tench hide here; pike hunt the edge.',
  },
  {
    id: 'jetty', name: 'Deep Jetty', sub: 'black water under the planks',
    sky: ['#1b2a52', '#584a78', '#c97a4e'], hill: '#182238', water: ['#14263f', '#0a1626'],
    depth: 0.9, note: 'Deep and cold. The big ones rise after dark.',
  },
];

export const BAITS = [
  { id: 'worm', name: 'Garden worm', price: 2, bite: 1.0, note: 'Everything eats a worm. Slowly.' },
  { id: 'cricket', name: 'Cricket', price: 4, bite: 1.25, note: 'Kicks on the surface. Perch love it.' },
  { id: 'grub', name: 'Glow grub', price: 7, bite: 1.1, note: 'Shines in the ring. Draws the deep ones up.' },
  { id: 'spoon', name: 'Silver spoon', price: 12, bite: 0.9, note: 'A lure, not a bait. Pike and trout strike it.' },
];

export const RODS = [
  { id: 'bamboo', name: 'Bamboo rod', price: 0, cast: 0.72, hookWin: 0.95, tension: 1.15, note: 'Grandfather\'s. Bends like a promise.' },
  { id: 'ash', name: 'Ash rod', price: 90, cast: 0.86, hookWin: 1.1, tension: 1.0, note: 'Longer casts, a kinder fight.' },
  { id: 'carbon', name: 'Carbon rod', price: 240, cast: 1.0, hookWin: 1.3, tension: 0.85, note: 'Reaches the far dark. Forgives mistakes.' },
];

export const LANTERNS = [
  { id: 'candle', name: 'Candle lantern', price: 0, ring: 210, burn: 1.0, note: 'A small ring of courage.' },
  { id: 'oil', name: 'Oil lantern', price: 70, ring: 270, burn: 0.8, note: 'Wider light, slower thirst.' },
  { id: 'storm', name: 'Storm lantern', price: 190, ring: 335, burn: 0.62, note: 'The whole bay glows. Edge fish come in.' },
];

export const OIL_PRICE = 6; // per full refill

// Species: spots = weight per spot id; hours = active window [from,to] in game hours;
// depth = preferred cast distance 0..1; bait = affinity multiplier per bait id;
// kg = [min,max] weight; value = coins per kg; temper drives the fight;
// edge = how much it hugs the lantern ring's rim (0 centre, 1 rim);
// body = drawing parameters (length, height, fork, pattern).
export const SPECIES = [
  { id: 'dace', name: 'Dace', spots: { millpond: 10, reeds: 6, jetty: 2 }, hours: [18, 21], depth: 0.3,
    bait: { worm: 1.4, cricket: 1.2, grub: 0.7, spoon: 0.3 }, kg: [0.08, 0.35], value: 14, temper: 'calm', edge: 0.2,
    body: { len: 0.55, tall: 0.32, fork: 0.5, back: '#7d94a8', belly: '#dfe7ea', fin: '#5d7488', pattern: 'plain' } },
  { id: 'perch', name: 'Lantern perch', spots: { millpond: 9, reeds: 8, jetty: 4 }, hours: [18, 23], depth: 0.45,
    bait: { worm: 1.0, cricket: 1.7, grub: 1.1, spoon: 0.8 }, kg: [0.2, 0.9], value: 22, temper: 'darting', edge: 0.35,
    body: { len: 0.7, tall: 0.5, fork: 0.35, back: '#4d7a4a', belly: '#e8e3c8', fin: '#c96a3a', pattern: 'bars' } },
  { id: 'roach', name: 'Roach', spots: { millpond: 8, reeds: 7, jetty: 3 }, hours: [18, 22], depth: 0.4,
    bait: { worm: 1.5, cricket: 0.9, grub: 0.8, spoon: 0.2 }, kg: [0.15, 0.7], value: 16, temper: 'calm', edge: 0.25,
    body: { len: 0.65, tall: 0.42, fork: 0.45, back: '#6d7f8c', belly: '#eef0e6', fin: '#b8552f', pattern: 'plain' } },
  { id: 'bream', name: 'Bream', spots: { millpond: 6, reeds: 8, jetty: 5 }, hours: [19, 24], depth: 0.6,
    bait: { worm: 1.3, cricket: 0.6, grub: 1.2, spoon: 0.2 }, kg: [0.5, 2.2], value: 18, temper: 'bulldog', edge: 0.4,
    body: { len: 0.8, tall: 0.72, fork: 0.4, back: '#7a6f4d', belly: '#ddd3ae', fin: '#5d543a', pattern: 'plain' } },
  { id: 'tench', name: 'Tench', spots: { millpond: 3, reeds: 10, jetty: 2 }, hours: [19, 24], depth: 0.55,
    bait: { worm: 1.2, cricket: 0.7, grub: 1.5, spoon: 0.2 }, kg: [0.6, 2.6], value: 30, temper: 'bulldog', edge: 0.55,
    body: { len: 0.85, tall: 0.55, fork: 0.25, back: '#3f5a3a', belly: '#a8a86a', fin: '#2e442c', pattern: 'plain' } },
  { id: 'trout', name: 'Dusk trout', spots: { millpond: 2, reeds: 5, jetty: 9 }, hours: [18, 21.5], depth: 0.7,
    bait: { worm: 0.6, cricket: 1.1, grub: 0.8, spoon: 1.8 }, kg: [0.4, 1.8], value: 42, temper: 'darting', edge: 0.6,
    body: { len: 0.9, tall: 0.42, fork: 0.55, back: '#5a6e5e', belly: '#e6ddc4', fin: '#8a5a3a', pattern: 'spots' } },
  { id: 'pike', name: 'Pike', spots: { millpond: 1, reeds: 7, jetty: 6 }, hours: [18, 23], depth: 0.65,
    bait: { worm: 0.3, cricket: 0.5, grub: 0.6, spoon: 2.0 }, kg: [1.2, 5.5], value: 38, temper: 'darting', edge: 0.7,
    body: { len: 1.25, tall: 0.34, fork: 0.5, back: '#4a6248', belly: '#cfd4b8', fin: '#6d7a4a', pattern: 'spots' } },
  { id: 'carp', name: 'Mirror carp', spots: { millpond: 5, reeds: 6, jetty: 6 }, hours: [20, 24], depth: 0.75,
    bait: { worm: 1.1, cricket: 0.5, grub: 1.4, spoon: 0.2 }, kg: [1.5, 6.5], value: 34, temper: 'bulldog', edge: 0.65,
    body: { len: 1.1, tall: 0.62, fork: 0.4, back: '#8a6d3f', belly: '#e0c896', fin: '#6d5430', pattern: 'scales' } },
  { id: 'eel', name: 'Night eel', spots: { millpond: 2, reeds: 5, jetty: 8 }, hours: [21, 24], depth: 0.8,
    bait: { worm: 1.4, cricket: 0.4, grub: 1.3, spoon: 0.3 }, kg: [0.4, 1.6], value: 46, temper: 'darting', edge: 0.8,
    body: { len: 1.3, tall: 0.22, fork: 0.1, back: '#3a4048', belly: '#9aa39a', fin: '#2c3138', pattern: 'plain' } },
  { id: 'zander', name: 'Zander', spots: { millpond: 0, reeds: 4, jetty: 9 }, hours: [20, 24], depth: 0.85,
    bait: { worm: 0.4, cricket: 0.6, grub: 1.0, spoon: 1.7 }, kg: [1.0, 4.2], value: 52, temper: 'darting', edge: 0.75,
    body: { len: 1.15, tall: 0.4, fork: 0.55, back: '#5d6a72', belly: '#e8e6da', fin: '#46525a', pattern: 'bars' } },
  { id: 'catfish', name: 'Old catfish', spots: { millpond: 0, reeds: 3, jetty: 8 }, hours: [21, 24], depth: 0.9,
    bait: { worm: 1.0, cricket: 0.3, grub: 1.6, spoon: 0.5 }, kg: [2.5, 9.0], value: 48, temper: 'bulldog', edge: 0.85,
    body: { len: 1.3, tall: 0.5, fork: 0.3, back: '#4a4a55', belly: '#b8b4a4', fin: '#383842', pattern: 'plain' } },
  { id: 'moonfish', name: 'Moonfish', spots: { millpond: 1, reeds: 2, jetty: 5 }, hours: [22, 24], depth: 0.95,
    bait: { worm: 0.2, cricket: 0.4, grub: 2.2, spoon: 0.6 }, kg: [0.8, 2.4], value: 130, temper: 'darting', edge: 1.0,
    body: { len: 0.95, tall: 0.85, fork: 0.65, back: '#a8b8cc', belly: '#f2f4f8', fin: '#7d94b8', pattern: 'glow' } },
];

// Inn orders: deliver the species (optionally at least minKg) for a bonus.
export const ORDERS = [
  { id: 'o1', text: 'The inn wants 2 perch for supper', species: 'perch', count: 2, minKg: 0, bonus: 35 },
  { id: 'o2', text: 'A traveller pays well for one trout', species: 'trout', count: 1, minKg: 0, bonus: 55 },
  { id: 'o3', text: 'Bream for the Friday pie, 2 of them', species: 'bream', count: 2, minKg: 0, bonus: 45 },
  { id: 'o4', text: 'One pike over 3 kg for the wall', species: 'pike', count: 1, minKg: 3, bonus: 90 },
  { id: 'o5', text: 'Eel, any size — the cook insists', species: 'eel', count: 1, minKg: 0, bonus: 60 },
  { id: 'o6', text: 'A carp over 4 kg feeds the whole inn', species: 'carp', count: 1, minKg: 4, bonus: 110 },
];

export const TEMPER = {
  calm: { surgeEvery: [2.6, 4.2], surgeLen: 0.8, surgePower: 0.55, label: 'calm' },
  darting: { surgeEvery: [1.5, 2.6], surgeLen: 0.65, surgePower: 1.0, label: 'darting' },
  bulldog: { surgeEvery: [2.2, 3.4], surgeLen: 1.5, surgePower: 0.8, label: 'bulldog' },
};
