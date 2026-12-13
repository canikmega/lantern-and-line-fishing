// All drawing: dusk sky, the lantern ring on black water, shadow fish,
// the angler on the dock, HUD and panels. Every shape is code-drawn;
// no images, no fonts beyond the system stack.

import { VIEW, SPOTS, BAITS, RODS, LANTERNS, SPECIES, OIL_PRICE } from './config.js';
import { spot, bait, rod, lantern, clockText, darkness, dayWorth } from './state.js';
import { GEO, ringEllipse, castTarget, insideRing } from './fishing.js';

const W = VIEW.w, H = VIEW.h;
const FONT = 'Georgia, "Times New Roman", serif';
const SANS = 'Verdana, Geneva, sans-serif';

function lerp(a, b, t) { return a + (b - a) * t; }
function mix(c1, c2, t) {
  const p = (c) => [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)];
  const a = p(c1), b = p(c2);
  return `rgb(${a.map((v, i) => Math.round(lerp(v, b[i], t))).join(',')})`;
}

export function drawFish(ctx, x, y, scale, sp, opts = {}) {
  const { flip = 1, alpha = 1, silhouette = false, bend = 0 } = opts;
  const L = 120 * sp.body.len * scale;
  const T = 120 * sp.body.tall * scale * 0.62;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(flip, 1);
  ctx.globalAlpha = alpha;
  const back = silhouette ? 'rgba(14,26,42,0.92)' : sp.body.back;
  const belly = silhouette ? 'rgba(14,26,42,0.92)' : sp.body.belly;
  const fin = silhouette ? 'rgba(14,26,42,0.92)' : sp.body.fin;

  // Tail fin (forked by species).
  ctx.fillStyle = fin;
  ctx.beginPath();
  const fork = sp.body.fork * T * 0.9;
  ctx.moveTo(-L * 0.42, 0);
  ctx.lineTo(-L * 0.62, -T * 0.62);
  ctx.lineTo(-L * 0.62 + fork * 0.4, 0);
  ctx.lineTo(-L * 0.62, T * 0.62);
  ctx.closePath(); ctx.fill();
  // Dorsal fin.
  ctx.beginPath();
  ctx.moveTo(-L * 0.18, -T * 0.42);
  ctx.quadraticCurveTo(L * 0.02, -T * 0.95, L * 0.22, -T * 0.4);
  ctx.closePath(); ctx.fill();

  // Body: back over belly, bent by the swim.
  const grad = ctx.createLinearGradient(0, -T / 2, 0, T / 2);
  grad.addColorStop(0, back);
  grad.addColorStop(0.55, silhouette ? back : mix(sp.body.back, sp.body.belly, 0.45));
  grad.addColorStop(1, belly);
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(-L * 0.46, bend * 4);
  ctx.quadraticCurveTo(-L * 0.1, -T * 0.58, L * 0.28, -T * 0.34);
  ctx.quadraticCurveTo(L * 0.52, -T * 0.12, L * 0.54, bend * 2);
  ctx.quadraticCurveTo(L * 0.52, T * 0.2, L * 0.26, T * 0.4);
  ctx.quadraticCurveTo(-L * 0.12, T * 0.6, -L * 0.46, bend * 4);
  ctx.fill();

  if (!silhouette) {
    ctx.save();
    ctx.clip();
    if (sp.body.pattern === 'bars') {
      ctx.fillStyle = 'rgba(20,30,20,0.35)';
      for (let i = 0; i < 5; i++) ctx.fillRect(-L * 0.3 + i * L * 0.15, -T / 2, L * 0.055, T);
    } else if (sp.body.pattern === 'spots') {
      ctx.fillStyle = 'rgba(30,30,30,0.4)';
      for (let i = 0; i < 26; i++) {
        const px = -L * 0.4 + ((i * 37) % 100) / 100 * L * 0.85;
        const py = -T * 0.35 + ((i * 53) % 100) / 100 * T * 0.6;
        ctx.beginPath(); ctx.arc(px, py, 2.2 * scale + 1, 0, 7); ctx.fill();
      }
    } else if (sp.body.pattern === 'scales') {
      ctx.strokeStyle = 'rgba(90,64,30,0.45)';
      ctx.lineWidth = 1.6;
      for (let r = 0; r < 4; r++) for (let c = 0; c < 7; c++) {
        ctx.beginPath();
        ctx.arc(-L * 0.32 + c * L * 0.12 + (r % 2) * 6, -T * 0.3 + r * T * 0.2, L * 0.07, 0.15 * Math.PI, 0.85 * Math.PI);
        ctx.stroke();
      }
    } else if (sp.body.pattern === 'glow') {
      ctx.fillStyle = 'rgba(220,235,255,0.85)';
      for (let i = 0; i < 9; i++) {
        ctx.beginPath();
        ctx.arc(-L * 0.34 + i * L * 0.09, Math.sin(i * 1.7) * T * 0.16, 2.6 * scale + 1.2, 0, 7);
        ctx.fill();
      }
    }
    ctx.restore();
    // Gill line + eye.
    ctx.strokeStyle = 'rgba(0,0,0,0.35)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(L * 0.3, 0, T * 0.34, -1.1, 1.1);
    ctx.stroke();
    ctx.fillStyle = '#10141c';
    ctx.beginPath(); ctx.arc(L * 0.42, -T * 0.14, Math.max(2, 3.4 * scale), 0, 7); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    ctx.beginPath(); ctx.arc(L * 0.42 + 1.2, -T * 0.14 - 1.2, 1.1, 0, 7); ctx.fill();
    // Pectoral fin.
    ctx.fillStyle = fin;
    ctx.beginPath();
    ctx.moveTo(L * 0.18, T * 0.18);
    ctx.quadraticCurveTo(L * 0.05, T * 0.55, -L * 0.08, T * 0.42);
    ctx.quadraticCurveTo(L * 0.06, T * 0.2, L * 0.18, T * 0.18);
    ctx.fill();
    if (sp.id === 'catfish') {
      ctx.strokeStyle = 'rgba(20,20,26,0.8)';
      ctx.lineWidth = 2;
      for (const sgn of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(L * 0.52, sgn * T * 0.08);
        ctx.quadraticCurveTo(L * 0.78, sgn * T * 0.3, L * 0.95, sgn * T * 0.12);
        ctx.stroke();
      }
    }
  }
  ctx.restore();
}

function drawSky(ctx, s) {
  const d = darkness(s);
  const sp = spot(s);
  const grad = ctx.createLinearGradient(0, 0, 0, GEO.horizonY);
  grad.addColorStop(0, mix(sp.sky[0], '#0a1024', d * 0.75));
  grad.addColorStop(0.62, mix(sp.sky[1], '#1c1e3e', d * 0.7));
  grad.addColorStop(1, mix(sp.sky[2], '#3a2c44', d * 0.72));
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, GEO.horizonY + 2);

  // Stars come out with the dark.
  if (d > 0.15) {
    ctx.fillStyle = `rgba(235,240,255,${(d - 0.15) * 0.9})`;
    for (let i = 0; i < 90; i++) {
      const x = (i * 173) % W;
      const y = (i * 97) % 300;
      const r = (i % 3) * 0.6 + 0.7;
      ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
    }
  }
  // Moon, climbing.
  const mx = 1050 - d * 60, my = 150 - d * 70;
  const mg = ctx.createRadialGradient(mx, my, 8, mx, my, 90);
  mg.addColorStop(0, 'rgba(240,244,230,0.5)');
  mg.addColorStop(1, 'rgba(240,244,230,0)');
  ctx.fillStyle = mg;
  ctx.beginPath(); ctx.arc(mx, my, 90, 0, 7); ctx.fill();
  ctx.fillStyle = '#eef0e2';
  ctx.beginPath(); ctx.arc(mx, my, 30, 0, 7); ctx.fill();
  ctx.fillStyle = 'rgba(190,196,180,0.5)';
  for (const [ox, oy, r] of [[-9, -6, 6], [10, 8, 8], [4, -14, 4]]) {
    ctx.beginPath(); ctx.arc(mx + ox, my + oy, r, 0, 7); ctx.fill();
  }

  // Far hills + tree line.
  ctx.fillStyle = mix(sp.hill, '#0c1220', d * 0.6);
  ctx.beginPath();
  ctx.moveTo(0, GEO.horizonY);
  for (let x = 0; x <= W; x += 64) {
    ctx.lineTo(x, GEO.horizonY - 46 - Math.sin(x * 0.006 + 2) * 30 - Math.sin(x * 0.017) * 12);
  }
  ctx.lineTo(W, GEO.horizonY);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = mix('#141f30', '#080e18', d * 0.5);
  for (let i = 0; i < 46; i++) {
    const x = (i * 61) % W;
    const hgt = 34 + (i * 29) % 44;
    const base = GEO.horizonY - 8 - Math.sin(x * 0.006 + 2) * 18;
    ctx.beginPath();
    ctx.moveTo(x - 13, base);
    ctx.lineTo(x, base - hgt);
    ctx.lineTo(x + 13, base);
    ctx.closePath(); ctx.fill();
  }

  // Spot dressing on the far shore.
  if (spot(s).id === 'millpond') {
    // The old mill and its wheel.
    ctx.fillStyle = '#1a2438';
    ctx.fillRect(880, GEO.horizonY - 118, 92, 118);
    ctx.beginPath();
    ctx.moveTo(868, GEO.horizonY - 118); ctx.lineTo(926, GEO.horizonY - 162); ctx.lineTo(984, GEO.horizonY - 118);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = d > 0.3 ? '#ffd98a' : '#3a4a66';
    ctx.fillRect(908, GEO.horizonY - 92, 16, 20);
    ctx.strokeStyle = '#141e30';
    ctx.lineWidth = 7;
    ctx.beginPath(); ctx.arc(1006, GEO.horizonY - 44, 42, 0, 7); ctx.stroke();
    ctx.lineWidth = 4;
    for (let i = 0; i < 6; i++) {
      const a = i * Math.PI / 3 + s.time * 0.12;
      ctx.beginPath();
      ctx.moveTo(1006, GEO.horizonY - 44);
      ctx.lineTo(1006 + Math.cos(a) * 42, GEO.horizonY - 44 + Math.sin(a) * 42);
      ctx.stroke();
    }
  } else if (spot(s).id === 'jetty') {
    // Far jetty posts and a moored boat.
    ctx.fillStyle = '#131c2c';
    for (let i = 0; i < 7; i++) ctx.fillRect(830 + i * 62, GEO.horizonY - 26, 9, 40);
    ctx.fillRect(820, GEO.horizonY - 34, 430, 9);
    ctx.beginPath();
    ctx.moveTo(1010, GEO.horizonY - 6); ctx.lineTo(1130, GEO.horizonY - 6);
    ctx.lineTo(1106, GEO.horizonY + 16); ctx.lineTo(1032, GEO.horizonY + 16);
    ctx.closePath(); ctx.fill();
    ctx.fillRect(1066, GEO.horizonY - 74, 5, 70);
  }
}

function drawWater(ctx, s) {
  const d = darkness(s);
  const sp = spot(s);
  const grad = ctx.createLinearGradient(0, GEO.horizonY, 0, H);
  grad.addColorStop(0, mix(sp.water[0], '#0a1424', d * 0.55));
  grad.addColorStop(1, mix(sp.water[1], '#050a14', d * 0.5));
  ctx.fillStyle = grad;
  ctx.fillRect(0, GEO.horizonY, W, H - GEO.horizonY);

  // Dusk reflection band under the sky's last light.
  const rg = ctx.createLinearGradient(0, GEO.horizonY, 0, GEO.horizonY + 130);
  rg.addColorStop(0, `rgba(232,151,90,${0.20 * (1 - d)})`);
  rg.addColorStop(1, 'rgba(232,151,90,0)');
  ctx.fillStyle = rg;
  ctx.fillRect(0, GEO.horizonY, W, 130);

  // Shimmer strokes.
  ctx.strokeStyle = 'rgba(190,215,240,0.13)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 60; i++) {
    const y = GEO.horizonY + 14 + ((i * 47) % 250);
    const x = (i * 211 + Math.sin(s.time * 0.7 + i) * 14 + W) % W;
    const len = 22 + (i % 5) * 13;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + len, y); ctx.stroke();
  }

  // Reeds at the shallows.
  if (spot(s).id === 'reeds') {
    ctx.strokeStyle = 'rgba(38,66,44,0.9)';
    ctx.lineWidth = 3;
    for (let i = 0; i < 70; i++) {
      const x = 350 + (i * 53) % 900;
      const base = 660 + (i * 31) % 52;
      const hgt = 46 + (i * 17) % 60;
      ctx.beginPath();
      ctx.moveTo(x, base);
      ctx.quadraticCurveTo(x + Math.sin(s.time + i) * 4, base - hgt * 0.6, x + Math.sin(s.time * 0.8 + i * 2) * 7, base - hgt);
      ctx.stroke();
    }
  }
}

function drawRing(ctx, s) {
  const e = ringEllipse(s);
  const flicker = 1 + Math.sin(s.time * 11) * 0.012 + Math.sin(s.time * 23.7) * 0.008;
  const rx = e.rx * flicker, ry = e.ry * flicker;
  // Warm pool of light.
  const g = ctx.createRadialGradient(e.cx, e.cy, 10, e.cx, e.cy, rx);
  g.addColorStop(0, 'rgba(255,214,120,0.66)');
  g.addColorStop(0.72, 'rgba(255,186,84,0.42)');
  g.addColorStop(0.94, 'rgba(255,155,62,0.16)');
  g.addColorStop(1, 'rgba(255,140,50,0)');
  ctx.save();
  ctx.translate(e.cx, e.cy);
  ctx.scale(1, ry / rx);
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.arc(0, 0, rx, 0, 7); ctx.fill();
  ctx.restore();
  // The rim itself — where the rare ones circle.
  // Light motes drifting in the pool, like midges over warm water.
  ctx.fillStyle = 'rgba(255,226,160,0.75)';
  for (let i = 0; i < 30; i++) {
    const a = i * 2.399 + s.time * 0.14;
    const rr = 0.18 + ((i * 37) % 70) / 100;
    const mx = e.cx + Math.cos(a) * rx * rr;
    const my = e.cy + Math.sin(a) * ry * rr + Math.sin(s.time * 1.7 + i * 2.3) * 3;
    ctx.globalAlpha = 0.35 + 0.4 * Math.abs(Math.sin(s.time * 0.9 + i));
    ctx.beginPath(); ctx.arc(mx, my, 1.7, 0, 7); ctx.fill();
  }
  ctx.globalAlpha = 1;
  ctx.strokeStyle = 'rgba(255,210,120,0.55)';
  ctx.lineWidth = 2.5;
  ctx.setLineDash([14, 10]);
  ctx.beginPath(); ctx.ellipse(e.cx, e.cy, rx, ry, 0, 0, 7); ctx.stroke();
  ctx.setLineDash([]);
  ctx.strokeStyle = 'rgba(255,220,150,0.28)';
  ctx.lineWidth = 6;
  ctx.beginPath(); ctx.ellipse(e.cx, e.cy, rx * 0.985, ry * 0.97, 0, 0, 7); ctx.stroke();
}

function drawDockAndAngler(ctx, s) {
  const { x: ax, y: ay } = GEO.angler;
  // Dock planks.
  ctx.fillStyle = '#3a2c20';
  ctx.fillRect(0, GEO.dockY, 400, 16);
  ctx.fillStyle = '#2c2118';
  for (let x = 6; x < 400; x += 34) ctx.fillRect(x, GEO.dockY, 3, 16);
  ctx.fillStyle = '#241a12';
  for (const px of [40, 180, 330]) ctx.fillRect(px, GEO.dockY + 14, 14, 74);
  // Bucket + spare lantern crate.
  ctx.fillStyle = '#4a3826';
  ctx.fillRect(96, GEO.dockY - 30, 40, 30);
  ctx.strokeStyle = '#6d543a'; ctx.lineWidth = 3;
  ctx.strokeRect(96, GEO.dockY - 30, 40, 30);

  // Lantern post at the dock's end — the source of the ring.
  const lx = 372, ly = GEO.dockY - 118;
  ctx.fillStyle = '#241a12';
  ctx.fillRect(lx - 4, ly, 8, 118);
  ctx.fillRect(lx - 4, ly, 34, 7);
  const glow = ctx.createRadialGradient(lx + 26, ly + 26, 4, lx + 26, ly + 26, 120);
  glow.addColorStop(0, 'rgba(255,210,120,0.85)');
  glow.addColorStop(0.25, 'rgba(255,180,80,0.35)');
  glow.addColorStop(1, 'rgba(255,160,60,0)');
  ctx.fillStyle = glow;
  ctx.beginPath(); ctx.arc(lx + 26, ly + 26, 120, 0, 7); ctx.fill();
  ctx.fillStyle = '#1c1410';
  ctx.fillRect(lx + 14, ly + 8, 24, 34);
  ctx.fillStyle = '#ffce7a';
  ctx.fillRect(lx + 18, ly + 13, 16, 24);
  ctx.fillStyle = '#fff3cf';
  ctx.beginPath();
  ctx.ellipse(lx + 26, ly + 27, 4.5, 8 + Math.sin(s.time * 13) * 1.2, 0, 0, 7);
  ctx.fill();

  // The angler: hat, coat, boots, rod. Faceless silhouette against dusk.
  const bob = Math.sin(s.time * 1.4) * 1.6;
  ctx.fillStyle = '#141a26';
  // legs + boots
  ctx.fillRect(ax - 13, ay - 52 + bob * 0.3, 11, 52);
  ctx.fillRect(ax + 4, ay - 52 + bob * 0.3, 11, 52);
  ctx.fillRect(ax - 16, ay - 6, 17, 7);
  ctx.fillRect(ax + 2, ay - 6, 17, 7);
  // coat
  ctx.beginPath();
  ctx.moveTo(ax - 20, ay - 46 + bob);
  ctx.quadraticCurveTo(ax - 24, ay - 108 + bob, ax - 12, ay - 122 + bob);
  ctx.lineTo(ax + 16, ay - 122 + bob);
  ctx.quadraticCurveTo(ax + 26, ay - 96 + bob, ax + 20, ay - 44 + bob);
  ctx.closePath(); ctx.fill();
  // head + hat
  ctx.beginPath(); ctx.arc(ax + 2, ay - 136 + bob, 13, 0, 7); ctx.fill();
  ctx.fillRect(ax - 20, ay - 146 + bob, 46, 6);
  ctx.fillRect(ax - 11, ay - 164 + bob, 27, 19);
  // scarf tail
  ctx.fillStyle = '#8a4432';
  ctx.beginPath();
  ctx.moveTo(ax - 8, ay - 122 + bob);
  ctx.quadraticCurveTo(ax - 30, ay - 104 + bob + Math.sin(s.time * 2.2) * 3, ax - 26, ay - 82 + bob);
  ctx.lineTo(ax - 12, ay - 86 + bob);
  ctx.closePath(); ctx.fill();
  // arm to the rod grip
  ctx.strokeStyle = '#141a26';
  ctx.lineWidth = 11;
  ctx.lineCap = 'round';
  const gripX = ax + 34, gripY = ay - 96 + bob;
  ctx.beginPath(); ctx.moveTo(ax + 12, ay - 114 + bob); ctx.lineTo(gripX, gripY); ctx.stroke();

  // Rod: angle by phase (charging pulls back, fight bends hard).
  let tipX = ax + 178, tipY = ay - 196 + bob;
  if (s.charging) { tipX = ax + 96 - s.castPower * 40; tipY = ay - 210 - s.castPower * 26; }
  if (s.phase === 'fight' && s.hooked) {
    const bend = s.hooked.tension / 100;
    tipX = ax + 178 - bend * 52;
    tipY = ay - 196 + bend * 74;
  }
  ctx.strokeStyle = '#0e1219';
  ctx.lineWidth = 4.5;
  ctx.beginPath();
  ctx.moveTo(ax + 8, ay - 78 + bob);
  ctx.quadraticCurveTo(ax + 110, ay - 168 + bob, tipX, tipY);
  ctx.stroke();
  s._rodTip = { x: tipX, y: tipY };
  return { gripX, gripY };
}

function drawLine(ctx, s) {
  const tip = s._rodTip || { x: GEO.angler.x + 178, y: GEO.angler.y - 196 };
  let end = null;
  if (s.phase === 'fight' && s.hooked) end = { x: s.hooked.x, y: s.hooked.y - leapHeight(s) };
  else if (s.bobber) end = { x: s.bobber.x, y: s.bobber.y };
  if (!end) return;
  const taut = s.phase === 'fight';
  ctx.strokeStyle = taut ? 'rgba(240,240,230,0.9)' : 'rgba(230,235,240,0.55)';
  ctx.lineWidth = taut ? 2 : 1.4;
  ctx.beginPath();
  ctx.moveTo(tip.x, tip.y);
  const sag = taut ? 6 : 46;
  ctx.quadraticCurveTo((tip.x + end.x) / 2, Math.max(tip.y, end.y) + sag, end.x, end.y);
  ctx.stroke();
}

function leapHeight(s) {
  if (!s.hooked || s.hooked.leap <= 0) return 0;
  return Math.sin((1 - s.hooked.leap) * Math.PI) * 86;
}

function drawShadows(ctx, s) {
  for (const sh of s.shadows) {
    const flip = sh.vx >= 0 ? 1 : -1;
    const sp = SPECIES[Math.abs(Math.floor(sh.phase * 3)) % SPECIES.length];
    drawFish(ctx, sh.x, sh.y, 0.62 * sh.size, sp, {
      flip, alpha: sh.rim ? 0.72 : 0.95, silhouette: true,
      bend: Math.sin(sh.phase * 3.2),
    });
    if (sh.rim) {
      // Rim dwellers watch the light: two pale eyes at the edge.
      ctx.fillStyle = 'rgba(255,230,170,0.9)';
      const ex = sh.x + flip * 30 * sh.size;
      ctx.beginPath(); ctx.arc(ex, sh.y - 3, 2.4, 0, 7); ctx.fill();
      ctx.beginPath(); ctx.arc(ex + flip * 7, sh.y - 3, 2.4, 0, 7); ctx.fill();
    }
    // faint ripple over each shadow
    ctx.strokeStyle = 'rgba(200,225,245,0.16)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.ellipse(sh.x, sh.y - 4, 34 * sh.size, 7 * sh.size, 0, 0, 7);
    ctx.stroke();
  }
}

function drawBobber(ctx, s) {
  if (!s.bobber || s.phase === 'fight') return;
  const b = s.bobber;
  const dipY = b.dip * 9 + Math.sin(s.time * 2.6) * 1.6;
  // ripple rings
  if (b.landed) {
    ctx.strokeStyle = 'rgba(210,230,250,0.35)';
    ctx.lineWidth = 1.8;
    for (let i = 0; i < 2; i++) {
      const r = 12 + ((s.time * 16 + i * 13) % 26);
      ctx.beginPath(); ctx.ellipse(b.x, b.y + 3, r, r * 0.3, 0, 0, 7); ctx.stroke();
    }
  }
  ctx.fillStyle = '#c93a2e';
  ctx.beginPath(); ctx.arc(b.x, b.y + dipY, 7, Math.PI, 0); ctx.fill();
  ctx.fillStyle = '#f2ead8';
  ctx.beginPath(); ctx.arc(b.x, b.y + dipY, 7, 0, Math.PI); ctx.fill();
  ctx.fillStyle = '#20242c';
  ctx.fillRect(b.x - 1.2, b.y + dipY - 17, 2.4, 11);
  if (s.phase === 'bite') {
    ctx.font = `bold 64px ${SANS}`;
    ctx.textAlign = 'center';
    ctx.lineWidth = 8;
    ctx.strokeStyle = 'rgba(20,16,8,0.85)';
    ctx.strokeText('!', b.x, b.y - 34);
    ctx.fillStyle = '#ffd23e';
    ctx.fillText('!', b.x, b.y - 34);
  }
}

function drawHooked(ctx, s) {
  if (s.phase !== 'fight' || !s.hooked) return;
  const h = s.hooked;
  const lift = leapHeight(s);
  const scale = 0.55 + Math.min(1.5, h.kg * 0.16);
  ctx.save();
  ctx.translate(h.x, h.y - lift);
  ctx.rotate(lift > 4 ? -0.5 + (1 - h.leap) * 0.9 : Math.sin(s.time * 6) * 0.08);
  drawFish(ctx, 0, 0, scale, h.sp, { flip: -1, bend: Math.sin(s.time * 9) });
  ctx.restore();
  // wake
  ctx.strokeStyle = 'rgba(220,238,252,0.5)';
  ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.ellipse(h.x, h.y + 6, 52 * scale, 11 * scale, 0, 0, 7); ctx.stroke();
}

function drawParticles(ctx, s) {
  if (!s.particles) return;
  ctx.fillStyle = 'rgba(225,242,255,0.9)';
  for (const p of s.particles) {
    ctx.globalAlpha = 1 - p.t / p.life;
    ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function drawWeather(ctx, s) {
  if (s.weather.id === 'rain') {
    ctx.strokeStyle = 'rgba(190,215,240,0.4)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    for (let i = 0; i < 130; i++) {
      const x = (i * 97 + s.time * 260) % (W + 60) - 30;
      const y = (i * 61 + s.time * 620) % H;
      ctx.moveTo(x, y); ctx.lineTo(x - 5, y + 17);
    }
    ctx.stroke();
    // rain rings on the water
    ctx.strokeStyle = 'rgba(200,225,248,0.3)';
    for (let i = 0; i < 26; i++) {
      const x = (i * 149) % W;
      const y = GEO.horizonY + 30 + ((i * 83) % 240);
      const r = 4 + ((s.time * 22 + i * 7) % 13);
      ctx.beginPath(); ctx.ellipse(x, y, r, r * 0.32, 0, 0, 7); ctx.stroke();
    }
  } else if (s.weather.id === 'mist') {
    for (let i = 0; i < 5; i++) {
      const y = GEO.horizonY - 26 + i * 44;
      const x = Math.sin(s.time * 0.11 + i * 2.1) * 90;
      const g = ctx.createLinearGradient(0, y - 34, 0, y + 34);
      g.addColorStop(0, 'rgba(205,218,235,0)');
      g.addColorStop(0.5, 'rgba(205,218,235,0.20)');
      g.addColorStop(1, 'rgba(205,218,235,0)');
      ctx.fillStyle = g;
      ctx.fillRect(x - 100, y - 34, W + 200, 68);
    }
  }
}

function panel(ctx, x, y, w, h, title) {
  ctx.fillStyle = 'rgba(14,18,30,0.92)';
  ctx.strokeStyle = 'rgba(255,205,110,0.65)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 14);
  ctx.fill(); ctx.stroke();
  if (title) {
    ctx.font = `bold 30px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffd98a';
    ctx.fillText(title, x + w / 2, y + 44);
  }
}

function drawHud(ctx, s) {
  // Top bar.
  ctx.fillStyle = 'rgba(10,14,24,0.72)';
  ctx.fillRect(0, 0, W, 54);
  ctx.textAlign = 'left';
  ctx.font = `bold 21px ${FONT}`;
  ctx.fillStyle = '#ffd98a';
  ctx.fillText('Lantern & Line', 18, 35);
  ctx.font = `18px ${SANS}`;
  ctx.fillStyle = '#e8ecf2';
  ctx.fillText(`Day ${s.day} · ${clockText(s)} · ${s.weather.name}`, 232, 35);
  ctx.textAlign = 'right';
  ctx.fillStyle = '#ffd23e';
  ctx.font = `bold 21px ${SANS}`;
  ctx.fillText(`${s.coins} coins`, W - 196, 35);
  // Oil gauge.
  ctx.textAlign = 'left';
  ctx.font = `15px ${SANS}`;
  ctx.fillStyle = '#cfd8e4';
  ctx.fillText('Oil', W - 172, 35);
  ctx.fillStyle = 'rgba(255,255,255,0.18)';
  ctx.fillRect(W - 138, 20, 118, 14);
  ctx.fillStyle = s.oil > 28 ? '#ffb84d' : '#e04a3a';
  ctx.fillRect(W - 138, 20, 118 * Math.max(0, s.oil) / 100, 14);

  // Bottom bar: spot, gear, controls.
  ctx.fillStyle = 'rgba(10,14,24,0.72)';
  ctx.fillRect(0, H - 52, W, 52);
  ctx.font = `17px ${SANS}`;
  ctx.fillStyle = '#e8ecf2';
  ctx.textAlign = 'left';
  const stock = bait(s).id === 'spoon' ? '∞' : (s.baitStock[bait(s).id] || 0);
  ctx.fillText(`${spot(s).name}  ·  ${bait(s).name} ×${stock}  ·  ${rod(s).name}  ·  ${lantern(s).name}`, 18, H - 20);
  ctx.textAlign = 'right';
  ctx.fillStyle = '#aeb9c9';
  ctx.font = `15px ${SANS}`;
  ctx.fillText('A/D aim · hold SPACE cast · B shop · L ledger · 1-3 spot · Q bait · M mute', W - 16, H - 20);

  // Message line.
  if (s.message && s.messageT > 0) {
    ctx.font = `bold 21px ${SANS}`;
    ctx.textAlign = 'center';
    const wdt = ctx.measureText(s.message).width + 44;
    ctx.fillStyle = 'rgba(10,14,24,0.78)';
    ctx.beginPath(); ctx.roundRect(W / 2 - wdt / 2, 66, wdt, 40, 10); ctx.fill();
    ctx.fillStyle = '#ffe9b8';
    ctx.fillText(s.message, W / 2, 93);
  }
}

function drawAim(ctx, s) {
  if (s.screen !== 'play' || s.phase !== 'aim') return;
  const t = castTarget(s, s.charging ? s.castPower : 0.55);
  const inRing = insideRing(s, t.x, t.y);
  ctx.strokeStyle = inRing ? 'rgba(140,255,170,0.95)' : 'rgba(255,120,100,0.9)';
  ctx.lineWidth = 2.6;
  ctx.beginPath(); ctx.ellipse(t.x, t.y, 26, 9, 0, 0, 7); ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(t.x - 36, t.y); ctx.lineTo(t.x - 14, t.y);
  ctx.moveTo(t.x + 14, t.y); ctx.lineTo(t.x + 36, t.y);
  ctx.stroke();
  ctx.font = `bold 16px ${SANS}`;
  ctx.textAlign = 'center';
  ctx.fillStyle = inRing ? '#b8ffc9' : '#ffb3a3';
  ctx.fillText(inRing ? 'in the ring' : 'outside the ring', t.x, t.y - 20);
  if (s.charging) {
    // Power bar beside the angler.
    const bx = 452, by = 300;
    ctx.fillStyle = 'rgba(10,14,24,0.8)';
    ctx.beginPath(); ctx.roundRect(bx - 10, by - 34, 300, 64, 10); ctx.fill();
    ctx.font = `bold 16px ${SANS}`;
    ctx.fillStyle = '#ffe9b8';
    ctx.textAlign = 'left';
    ctx.fillText('CAST POWER — release to throw', bx, by - 12);
    ctx.fillStyle = 'rgba(255,255,255,0.16)';
    ctx.fillRect(bx, by, 280, 16);
    ctx.fillStyle = s.castPower > 0.85 ? '#e04a3a' : '#ffb84d';
    ctx.fillRect(bx, by, 280 * s.castPower, 16);
  } else {
    ctx.font = `bold 20px ${SANS}`;
    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(255,233,184,0.95)';
    ctx.fillText('Hold SPACE (or mouse) to cast into the lantern ring', 795, 150);
    ctx.font = `17px ${SANS}`;
    ctx.fillStyle = 'rgba(255,220,160,0.85)';
    ctx.fillText('Rare fish circle the rim — a wider lantern reaches them', 795, 178);
  }
}

function drawFightHud(ctx, s) {
  if (s.phase !== 'fight' || !s.hooked) return;
  const h = s.hooked;
  const bx = W / 2 - 260, by = 118, bw = 520;
  ctx.fillStyle = 'rgba(10,14,24,0.82)';
  ctx.beginPath(); ctx.roundRect(bx - 18, by - 46, bw + 36, 118, 12); ctx.fill();
  ctx.font = `bold 22px ${SANS}`;
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffe9b8';
  ctx.fillText(h.surging > 0 ? 'IT SURGES — EASE OFF!' : 'HOLD to reel · keep tension in the green', W / 2, by - 16);
  // Tension bar with zones.
  const zones = [[0, 0.07, '#5a7a9a'], [0.07, 0.55, '#57b96a'], [0.55, 0.82, '#e8c33e'], [0.82, 1, '#e04a3a']];
  for (const [a, b, c] of zones) {
    ctx.fillStyle = c;
    ctx.fillRect(bx + bw * a, by, bw * (b - a), 22);
  }
  const tx = bx + bw * Math.min(1, h.tension / 100);
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.moveTo(tx, by - 8); ctx.lineTo(tx - 9, by - 20); ctx.lineTo(tx + 9, by - 20);
  ctx.closePath(); ctx.fill();
  ctx.fillRect(tx - 2, by - 4, 4, 30);
  ctx.font = `15px ${SANS}`;
  ctx.fillStyle = '#cfd8e4';
  ctx.textAlign = 'left';
  ctx.fillText('slack: it escapes', bx, by + 44);
  ctx.textAlign = 'right';
  ctx.fillText('red: line snaps', bx + bw, by + 44);
  // Distance bar.
  ctx.fillStyle = 'rgba(255,255,255,0.16)';
  ctx.fillRect(bx, by + 54, bw, 10);
  ctx.fillStyle = '#7fc4e8';
  ctx.fillRect(bx, by + 54, bw * (1 - Math.min(1, h.distance)), 10);
}

function drawTitle(ctx, s) {
  ctx.fillStyle = 'rgba(8,10,20,0.30)';
  ctx.fillRect(0, 0, W, H);
  ctx.textAlign = 'center';
  ctx.font = `bold 92px ${FONT}`;
  ctx.lineWidth = 10;
  ctx.strokeStyle = 'rgba(16,12,6,0.85)';
  ctx.strokeText('Lantern & Line', W / 2, 168);
  const g = ctx.createLinearGradient(0, 90, 0, 180);
  g.addColorStop(0, '#ffeec2');
  g.addColorStop(1, '#ffb84d');
  ctx.fillStyle = g;
  ctx.fillText('Lantern & Line', W / 2, 168);
  ctx.font = `italic 30px ${FONT}`;
  ctx.fillStyle = '#e8ecf2';
  ctx.fillText('— The Duskwater Ledger —', W / 2, 214);
  ctx.font = `bold 23px ${SANS}`;
  ctx.fillStyle = '#ffe9b8';
  ctx.fillText('12 species · 3 spots · 4 baits · 6 inn orders · one lantern ring', W / 2, 268);
  ctx.font = `20px ${SANS}`;
  ctx.fillStyle = '#dfe6f0';
  ctx.fillText('Fish bite only inside your lantern\'s ring of light — and the ring', W / 2, 308);
  ctx.fillText('shrinks as the oil burns. The rare ones circle its rim.', W / 2, 338);
  const pulse = 0.72 + Math.sin(s.time * 3) * 0.28;
  ctx.font = `bold 27px ${SANS}`;
  ctx.fillStyle = `rgba(255,217,138,${pulse})`;
  ctx.fillText('Press SPACE or click to fish the dusk', W / 2, 404);
  ctx.font = `16px ${SANS}`;
  ctx.fillStyle = 'rgba(207,216,228,0.9)';
  ctx.fillText('A/D aim · hold SPACE cast · SPACE hook · hold reel · B shop · L ledger · 1–3 spot · Q bait', W / 2, 668);
}

function drawCatch(ctx, s) {
  if (s.phase !== 'catch' || !s.lastCatch) return;
  const c = s.lastCatch;
  const x = W / 2 - 300, y = 120, w = 600, h = 330;
  panel(ctx, x, y, w, h, 'Caught!');
  drawFish(ctx, W / 2, y + 148, 1.15, c.sp, { bend: Math.sin(s.time * 4) * 0.4 });
  ctx.textAlign = 'center';
  ctx.font = `bold 40px ${FONT}`;
  ctx.fillStyle = '#fff3d8';
  ctx.fillText(c.sp.name, W / 2, y + 248);
  ctx.font = `bold 26px ${SANS}`;
  ctx.fillStyle = '#ffd23e';
  ctx.fillText(`${c.kg.toFixed(2)} kg · sold for ${c.value} coins`, W / 2, y + 288);
  if (c.orderText) {
    ctx.font = `bold 21px ${SANS}`;
    ctx.fillStyle = '#9fe8a8';
    ctx.fillText(c.orderText, W / 2, y + 320);
  }
  ctx.font = `17px ${SANS}`;
  ctx.fillStyle = '#aeb9c9';
  ctx.fillText('SPACE / click — cast again', W / 2, y + h - 16);
}

function drawShop(ctx, s) {
  const x = 150, y = 78, w = 980, h = 556;
  panel(ctx, x, y, w, h, 'The Inn Cart — shop & orders');
  ctx.textAlign = 'left';
  ctx.font = `bold 20px ${SANS}`;
  ctx.fillStyle = '#ffd23e';
  ctx.fillText(`${s.coins} coins`, x + 34, y + 78);
  ctx.fillStyle = '#cfd8e4';
  ctx.font = `16px ${SANS}`;
  ctx.fillText('Click a row to buy. B / Esc to close.', x + 200, y + 78);

  const rows = shopRows(s);
  s._shopRows = rows;
  let ry = y + 98;
  for (const r of rows) {
    const afford = s.coins >= r.price && !r.owned;
    ctx.fillStyle = r.owned ? 'rgba(87,185,106,0.16)' : 'rgba(255,255,255,0.05)';
    ctx.beginPath(); ctx.roundRect(x + 28, ry, 560, 33, 8); ctx.fill();
    ctx.font = `bold 17px ${SANS}`;
    ctx.fillStyle = r.owned ? '#9fe8a8' : afford ? '#f2f4f8' : '#8a94a6';
    ctx.fillText(r.label, x + 44, ry + 23);
    ctx.textAlign = 'right';
    ctx.fillStyle = r.owned ? '#9fe8a8' : '#ffd23e';
    ctx.fillText(r.owned ? 'owned' : `${r.price}c`, x + 572, ry + 23);
    ctx.textAlign = 'left';
    r._rect = { x: x + 28, y: ry, w: 560, h: 33 };
    ry += 39;
  }

  // Orders column.
  const ox = x + 624;
  ctx.font = `bold 21px ${FONT}`;
  ctx.fillStyle = '#ffd98a';
  ctx.fillText('Inn orders', ox, y + 128);
  let oy = y + 142;
  for (const o of s.orders) {
    ctx.fillStyle = o.done ? 'rgba(87,185,106,0.16)' : 'rgba(255,255,255,0.05)';
    ctx.beginPath(); ctx.roundRect(ox, oy, 322, 74, 8); ctx.fill();
    ctx.font = `16px ${SANS}`;
    ctx.fillStyle = o.done ? '#9fe8a8' : '#e8ecf2';
    wrapText(ctx, o.text, ox + 14, oy + 26, 294, 20);
    ctx.font = `bold 16px ${SANS}`;
    ctx.fillStyle = o.done ? '#9fe8a8' : '#ffd23e';
    ctx.fillText(o.done ? 'filled ✓' : `${o.got}/${o.count} · bonus ${o.bonus}c`, ox + 14, oy + 62);
    if (o.done) {
      ctx.save();
      ctx.translate(ox + 262, oy + 37);
      ctx.rotate(-0.22);
      ctx.strokeStyle = 'rgba(140,230,150,0.9)';
      ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.arc(0, 0, 30, 0, 7); ctx.stroke();
      ctx.font = `bold 13px ${SANS}`;
      ctx.textAlign = 'center';
      ctx.fillStyle = 'rgba(140,230,150,0.95)';
      ctx.fillText('PAID', 0, 5);
      ctx.restore();
      ctx.textAlign = 'left';
    }
    oy += 86;
  }
  ctx.font = `15px ${SANS}`;
  ctx.fillStyle = '#aeb9c9';
  wrapText(ctx, 'Wider lanterns reach the rim species. Better rods cast farther and forgive the fight.', ox, oy + 8, 322, 20);
}

export function shopRows(s) {
  const rows = [];
  for (const b of BAITS) {
    if (b.id === 'spoon') rows.push({ kind: 'spoon', id: b.id, label: `${b.name} (lure, stock ${s.baitStock.spoon})`, price: b.price, owned: false });
    else rows.push({ kind: 'bait', id: b.id, label: `${b.name} ×5 (stock ${s.baitStock[b.id] || 0})`, price: b.price * 5, owned: false });
  }
  rows.push({ kind: 'oil', id: 'oil', label: `Lantern oil refill (now ${Math.floor(s.oil)}%)`, price: OIL_PRICE, owned: s.oil > 97 });
  RODS.forEach((r, i) => rows.push({ kind: 'rod', id: r.id, idx: i, label: r.name, price: r.price, owned: s.ownedRods[i] }));
  LANTERNS.forEach((l, i) => rows.push({ kind: 'lantern', id: l.id, idx: i, label: l.name, price: l.price, owned: s.ownedLanterns[i] }));
  return rows;
}

function wrapText(ctx, text, x, y, maxW, lh) {
  const words = text.split(' ');
  let line = '', yy = y;
  for (const w of words) {
    if (ctx.measureText(line + w).width > maxW && line) {
      ctx.fillText(line, x, yy);
      line = ''; yy += lh;
    }
    line += w + ' ';
  }
  if (line) ctx.fillText(line, x, yy);
  return yy;
}

function drawLedger(ctx, s) {
  const x = 130, y = 70, w = 1020, h = 572;
  panel(ctx, x, y, w, h, 'The Duskwater Ledger');
  ctx.textAlign = 'center';
  ctx.font = `18px ${SANS}`;
  ctx.fillStyle = '#cfd8e4';
  const speciesCaught = Object.keys(s.ledger).length;
  ctx.fillText(`Day ${s.day} · ${speciesCaught} of 12 species · today ${s.caughtToday.length} fish worth ${dayWorth(s)} coins · all-time ${s.earnedTotal} coins`, W / 2, y + 76);
  const cols = 4, cw = 238, ch = 128;
  SPECIES.forEach((sp, i) => {
    const cx = x + 34 + (i % cols) * (cw + 12);
    const cy = y + 96 + Math.floor(i / cols) * (ch + 12);
    const led = s.ledger[sp.id];
    ctx.fillStyle = led ? 'rgba(255,217,138,0.10)' : 'rgba(255,255,255,0.04)';
    ctx.beginPath(); ctx.roundRect(cx, cy, cw, ch, 10); ctx.fill();
    drawFish(ctx, cx + cw / 2, cy + 44, 0.72, sp, { alpha: led ? 1 : 0.32, silhouette: !led });
    ctx.textAlign = 'center';
    ctx.font = `bold 19px ${SANS}`;
    ctx.fillStyle = led ? '#fff3d8' : '#7d8798';
    ctx.fillText(led ? sp.name : '???', cx + cw / 2, cy + 94);
    ctx.font = `15px ${SANS}`;
    ctx.fillStyle = led ? '#ffd23e' : '#66707f';
    ctx.fillText(led ? `×${led.count} · best ${led.bestKg.toFixed(2)} kg` : 'not yet caught', cx + cw / 2, cy + 116);
  });
  ctx.font = `16px ${SANS}`;
  ctx.fillStyle = '#aeb9c9';
  ctx.fillText('L / Esc to close', W / 2, y + h - 18);
}

function drawDayEnd(ctx, s) {
  ctx.fillStyle = 'rgba(6,8,16,0.55)';
  ctx.fillRect(0, 0, W, H);
  const x = W / 2 - 320, y = 130, w = 640, h = 400;
  panel(ctx, x, y, w, h, `Midnight — day ${s.day} is done`);
  ctx.textAlign = 'center';
  ctx.font = `22px ${SANS}`;
  ctx.fillStyle = '#e8ecf2';
  const best = s.caughtToday.reduce((a, c) => (c.kg > (a?.kg || 0) ? c : a), null);
  const bestSp = best ? SPECIES.find((sp) => sp.id === best.species) : null;
  ctx.fillText(`${s.casts} casts · ${s.caughtToday.length} fish · ${dayWorth(s)} coins of fish`, W / 2, y + 104);
  if (bestSp) {
    drawFish(ctx, W / 2, y + 190, 1.05, bestSp, {});
    ctx.font = `bold 24px ${FONT}`;
    ctx.fillStyle = '#fff3d8';
    ctx.fillText(`Best: ${bestSp.name}, ${best.kg.toFixed(2)} kg`, W / 2, y + 268);
  } else {
    ctx.fillText('The ledger stays blank tonight. The ring remembers.', W / 2, y + 200);
  }
  ctx.font = `20px ${SANS}`;
  ctx.fillStyle = '#ffd23e';
  ctx.fillText(`Purse: ${s.coins} coins · all-time ${s.earnedTotal}`, W / 2, y + 316);
  ctx.font = `bold 21px ${SANS}`;
  ctx.fillStyle = '#ffd98a';
  ctx.fillText('SPACE — fish tomorrow\'s dusk', W / 2, y + 362);
}

export function render(ctx, s) {
  ctx.clearRect(0, 0, W, H);
  drawSky(ctx, s);
  drawWater(ctx, s);
  drawRing(ctx, s);
  drawShadows(ctx, s);
  drawDockAndAngler(ctx, s);
  drawLine(ctx, s);
  drawBobber(ctx, s);
  drawHooked(ctx, s);
  drawParticles(ctx, s);
  drawWeather(ctx, s);
  if (s.screen === 'title') { drawTitle(ctx, s); return; }
  drawAim(ctx, s);
  drawFightHud(ctx, s);
  drawCatch(ctx, s);
  if (s.screen === 'shop') drawShop(ctx, s);
  if (s.screen === 'ledger') drawLedger(ctx, s);
  if (s.screen === 'dayend') drawDayEnd(ctx, s);
  drawHud(ctx, s);
}

export { SPOTS, BAITS, RODS, LANTERNS };
