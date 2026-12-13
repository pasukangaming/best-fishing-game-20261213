// render.js — paints Lantern Tide: sky by the hour, three waters, the angler
// and lantern on the dock, the line under tension, and fish that look like
// their species. Pure canvas, no images.
export const W = 960, H = 640, WATER_Y = 368;
export const ROD_TIP = { x: 262, y: 238 };
export const ANGLER = { x: 168, y: 352 };

// Sky keyframes by hour: [top, horizon, waterTop, waterDeep, sun/moon colour]
const SKY = [
  [0,  ['#0a1230', '#1d2c52', '#16324e', '#081a2e', '#e8eefc']],
  [5,  ['#1b2a52', '#7a5a7d', '#274a66', '#0e2438', '#ffd9a0']],
  [6.5,['#4a6fa5', '#f2a56b', '#3d6e8c', '#173a52', '#ffdf9e']],
  [9,  ['#5fa8d3', '#cfe8f2', '#4d94b8', '#1d5a7d', '#fff3b0']],
  [16, ['#5b8fc4', '#f2d49b', '#4785a8', '#1a4f70', '#ffe9a8']],
  [18.2,['#3d3a6e', '#f28c5a', '#33597e', '#122f4a', '#ffb36b']],
  [19.6,['#1c2450', '#b85c6e', '#22486b', '#0b2438', '#ff9d7a']],
  [21, ['#0a1230', '#27355e', '#173650', '#081c30', '#e8eefc']],
  [24, ['#0a1230', '#1d2c52', '#16324e', '#081a2e', '#e8eefc']],
];
function hexRgb(h) { return [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)]; }
function mix(a, b, t) {
  const A = hexRgb(a), B = hexRgb(b);
  return `rgb(${A.map((v, i) => Math.round(v + (B[i] - v) * t)).join(',')})`;
}
export function skyAt(minutes) {
  const h = (minutes / 60) % 24;
  for (let i = 0; i < SKY.length - 1; i++) {
    const [h0, c0] = SKY[i], [h1, c1] = SKY[i + 1];
    if (h >= h0 && h <= h1) {
      const t = (h - h0) / (h1 - h0 || 1);
      return c0.map((c, j) => mix(c, c1[j], t));
    }
  }
  return SKY[0][1];
}

function seeded(n) { const x = Math.sin(n * 127.1) * 43758.5453; return x - Math.floor(x); }

export function drawScene(ctx, s, t) {
  const [skyTop, horizon, waterTop, waterDeep, orb] = skyAt(s.minutes);
  const hour = (s.minutes / 60) % 24;
  const night = hour >= 20 || hour < 5;
  // sky
  const sky = ctx.createLinearGradient(0, 0, 0, WATER_Y);
  sky.addColorStop(0, skyTop); sky.addColorStop(1, horizon);
  ctx.fillStyle = sky; ctx.fillRect(0, 0, W, WATER_Y);
  if (night || hour > 18.6) { // stars fade in
    ctx.fillStyle = 'rgba(255,255,255,.85)';
    for (let i = 0; i < 90; i++) {
      const x = seeded(i) * W, y = seeded(i + 200) * 240;
      ctx.globalAlpha = 0.25 + 0.75 * Math.abs(Math.sin(t * 0.7 + i));
      ctx.fillRect(x, y, 2, 2);
    }
    ctx.globalAlpha = 1;
  }
  // sun / moon on an arc
  const dayT = Math.min(1, Math.max(0, (hour - 5.5) / 14));
  const orbX = 140 + dayT * 680, orbY = WATER_Y - 40 - Math.sin(dayT * Math.PI) * 230;
  const mx = night ? 760 : orbX, my = night ? 92 : orbY;
  const glow = ctx.createRadialGradient(mx, my, 4, mx, my, 130);
  glow.addColorStop(0, orb);
  glow.addColorStop(0.25, orb.replace('rgb(', 'rgba(').replace(')', ',0.33)'));
  glow.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = glow; ctx.fillRect(mx - 140, my - 140, 280, 280);
  ctx.fillStyle = orb; ctx.beginPath(); ctx.arc(mx, my, night ? 30 : 34, 0, 7); ctx.fill();
  if (night) { ctx.fillStyle = skyTop; ctx.beginPath(); ctx.arc(mx + 19, my - 7, 24, 0, 7); ctx.fill(); }
  // far mountains + treeline
  ctx.fillStyle = 'rgba(24,36,66,.55)';
  ctx.beginPath(); ctx.moveTo(0, WATER_Y);
  for (let x = 0; x <= W; x += 60) ctx.lineTo(x, WATER_Y - 46 - seeded(x) * 74 - Math.sin(x * 0.008) * 26);
  ctx.lineTo(W, WATER_Y); ctx.fill();
  ctx.fillStyle = 'rgba(14,26,48,.8)';
  ctx.beginPath(); ctx.moveTo(0, WATER_Y);
  for (let x = 0; x <= W; x += 34) ctx.lineTo(x, WATER_Y - 16 - seeded(x + 9) * 30);
  ctx.lineTo(W, WATER_Y); ctx.fill();
  // distant shore lanterns
  for (let i = 0; i < 7; i++) {
    const x = 330 + i * 92 + seeded(i + 40) * 30, y = WATER_Y - 12 - seeded(i + 60) * 14;
    ctx.fillStyle = '#ffc46b'; ctx.globalAlpha = 0.65 + 0.35 * Math.sin(t * 2 + i * 2);
    ctx.beginPath(); ctx.arc(x, y, 3, 0, 7); ctx.fill(); ctx.globalAlpha = 1;
  }
  // water body
  const water = ctx.createLinearGradient(0, WATER_Y, 0, H);
  water.addColorStop(0, waterTop); water.addColorStop(1, waterDeep);
  ctx.fillStyle = water; ctx.fillRect(0, WATER_Y, W, H - WATER_Y);
  // orb reflection shimmer
  ctx.strokeStyle = orb; ctx.lineWidth = 2;
  for (let i = 0; i < 26; i++) {
    const y = WATER_Y + 8 + i * 10;
    const wob = Math.sin(t * 2.2 + i * 1.7) * (6 + i * 1.4);
    ctx.globalAlpha = Math.max(0, 0.4 - i * 0.014);
    ctx.beginPath(); ctx.moveTo(mx - 26 - i * 2 + wob, y); ctx.lineTo(mx + 26 + i * 2 + wob, y); ctx.stroke();
  }
  ctx.globalAlpha = 1;
  // surface wavelets
  ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = 1.6;
  for (let i = 0; i < 34; i++) {
    const x = (seeded(i + 90) * W + t * (8 + seeded(i) * 14)) % W;
    const y = WATER_Y + 4 + seeded(i + 130) * 120;
    ctx.globalAlpha = 0.12 + seeded(i + 7) * 0.3;
    ctx.beginPath(); ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + 14, y - 3, x + 30, y); ctx.stroke();
  }
  ctx.globalAlpha = 1;
  ctx.fillStyle = 'rgba(255,255,255,.5)'; ctx.fillRect(0, WATER_Y - 1, W, 2);

  drawSpotDressing(ctx, s, t);
  // ambient fish shadows under the surface — the water is alive before you cast
  for (const sh of s.shadows) drawShadowFish(ctx, sh, t);
  drawDockAndAngler(ctx, s, t);
  drawLineAndBobber(ctx, s, t);
  if (s.fight) drawHookedFish(ctx, s, t);
  drawParticles(ctx, s);
  if (s.flash) {
    ctx.font = '900 54px system-ui'; ctx.textAlign = 'center';
    ctx.fillStyle = s.flash.color; ctx.strokeStyle = 'rgba(0,0,0,.55)'; ctx.lineWidth = 7;
    const y = WATER_Y - 96 - Math.sin(Math.min(1, s.flash.age * 3) * Math.PI) * 12;
    ctx.strokeText(s.flash.text, s.flash.x, y); ctx.fillText(s.flash.text, s.flash.x, y);
  }
}

function drawSpotDressing(ctx, s, t) {
  if (s.spot === 'shallows') {
    ctx.strokeStyle = '#2e5d43'; ctx.lineWidth = 4; ctx.lineCap = 'round';
    for (let i = 0; i < 26; i++) {
      const x = 250 + seeded(i + 300) * 700, h = 34 + seeded(i + 320) * 52;
      const sway = Math.sin(t * 1.1 + i) * 5;
      ctx.beginPath(); ctx.moveTo(x, WATER_Y + 26);
      ctx.quadraticCurveTo(x + sway, WATER_Y - h * 0.5, x + sway * 1.8, WATER_Y - h); ctx.stroke();
      if (i % 4 === 0) { ctx.fillStyle = '#7a4a21'; ctx.fillRect(x + sway * 1.8 - 3, WATER_Y - h - 12, 6, 16); }
    }
    // lily pads
    ctx.fillStyle = '#35704c';
    for (let i = 0; i < 8; i++) {
      const x = 330 + seeded(i + 400) * 580, y = WATER_Y + 18 + seeded(i + 420) * 90;
      ctx.beginPath(); ctx.ellipse(x, y, 24, 7, 0, 0.3, 6); ctx.fill();
    }
  } else if (s.spot === 'pier') {
    ctx.fillStyle = '#3a2c20';
    for (const x of [620, 730, 845]) {
      ctx.fillRect(x, WATER_Y - 58, 16, 150);
      ctx.fillRect(x - 8, WATER_Y - 66, 32, 10);
    }
    ctx.fillRect(600, WATER_Y - 72, 330, 12);
    for (let i = 0; i < 5; i++) { // barnacles
      ctx.fillStyle = '#cfd8dc';
      ctx.beginPath(); ctx.arc(628 + i * 55, WATER_Y + 14 + seeded(i) * 30, 4, 0, 7); ctx.fill();
    }
    // hanging lantern on the pier
    const lx = 778, ly = WATER_Y - 44 + Math.sin(t * 1.4) * 3;
    ctx.strokeStyle = '#222'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(lx, WATER_Y - 72); ctx.lineTo(lx, ly - 12); ctx.stroke();
    lantern(ctx, lx, ly, t);
  } else { // deep: rocks + moon path
    ctx.fillStyle = '#1c2a44';
    for (const [x, w, h] of [[330, 90, 26], [520, 130, 34], [860, 110, 30]]) {
      ctx.beginPath(); ctx.moveTo(x, WATER_Y + 8);
      ctx.quadraticCurveTo(x + w / 2, WATER_Y - h, x + w, WATER_Y + 8); ctx.fill();
    }
  }
}

export function lantern(ctx, x, y, t) {
  const flicker = 0.85 + 0.15 * Math.sin(t * 9 + x);
  const g = ctx.createRadialGradient(x, y, 2, x, y, 52 * flicker);
  g.addColorStop(0, 'rgba(255,196,107,.85)'); g.addColorStop(1, 'rgba(255,150,60,0)');
  ctx.fillStyle = g; ctx.fillRect(x - 56, y - 56, 112, 112);
  ctx.fillStyle = '#2b1d10'; ctx.fillRect(x - 8, y - 13, 16, 26);
  ctx.fillStyle = '#ffd9a0'; ctx.fillRect(x - 5, y - 9, 10, 18);
  ctx.fillStyle = '#fff3d6'; ctx.beginPath(); ctx.arc(x, y, 3.4, 0, 7); ctx.fill();
}

function drawDockAndAngler(ctx, s, t) {
  // dock planks
  ctx.fillStyle = '#4a3524'; ctx.fillRect(0, WATER_Y - 6, 238, 14);
  ctx.fillStyle = '#5d4430';
  for (let x = 4; x < 230; x += 34) ctx.fillRect(x, WATER_Y - 6, 30, 5);
  ctx.fillStyle = '#33241a';
  ctx.fillRect(28, WATER_Y + 6, 14, 90); ctx.fillRect(196, WATER_Y + 6, 14, 90);
  // crate + bucket of fish
  ctx.fillStyle = '#6e5136'; ctx.fillRect(38, WATER_Y - 40, 44, 34);
  ctx.strokeStyle = '#4a3524'; ctx.lineWidth = 3; ctx.strokeRect(38, WATER_Y - 40, 44, 34);
  ctx.fillStyle = '#7d93ad'; ctx.beginPath();
  ctx.moveTo(98, WATER_Y - 34); ctx.lineTo(128, WATER_Y - 34); ctx.lineTo(123, WATER_Y - 6); ctx.lineTo(103, WATER_Y - 6); ctx.fill();
  if (s.catches > 0) drawFish(ctx, 113, WATER_Y - 38, 34, s.lastSpecies || { body: '#a98a5b', belly: '#e6d3ac', fin: '#7c6238', shape: 'deep' }, 1, t * 6, 0.4);
  lantern(ctx, 66, WATER_Y - 62, t);
  ctx.strokeStyle = '#2b1d10'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(66, WATER_Y - 6); ctx.lineTo(66, WATER_Y - 78); ctx.lineTo(80, WATER_Y - 78); ctx.stroke();

  // angler silhouette with a straw hat, leaning into the fight
  const lean = s.fight ? Math.min(16, s.fight.tension * 0.12) : Math.sin(t * 1.2) * 2;
  const ax = ANGLER.x, ay = ANGLER.y;
  ctx.strokeStyle = '#14213d'; ctx.lineCap = 'round';
  ctx.lineWidth = 13; // legs
  ctx.beginPath(); ctx.moveTo(ax, ay - 52); ctx.lineTo(ax - 14, ay + 12); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(ax, ay - 52); ctx.lineTo(ax + 20, ay + 12); ctx.stroke();
  ctx.lineWidth = 17; // torso
  ctx.beginPath(); ctx.moveTo(ax, ay - 52); ctx.lineTo(ax + lean, ay - 108); ctx.stroke();
  ctx.fillStyle = '#14213d';
  ctx.beginPath(); ctx.arc(ax + lean + 3, ay - 126, 15, 0, 7); ctx.fill(); // head
  ctx.fillStyle = '#e8c47c'; // straw hat
  ctx.beginPath(); ctx.ellipse(ax + lean + 3, ay - 134, 27, 7, -0.08, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.ellipse(ax + lean + 3, ay - 140, 14, 8, 0, Math.PI, 7); ctx.fill();
  ctx.strokeStyle = '#14213d'; ctx.lineWidth = 10; // arms to the rod grip
  ctx.beginPath(); ctx.moveTo(ax + lean, ay - 100); ctx.lineTo(ax + 52 + lean * 0.4, ay - 84); ctx.stroke();
  // rod, bending with tension / cast charge
  const bend = s.mode === 'charging' ? s.castPower * 0.5 : s.fight ? s.fight.tension * 0.55 : 6;
  const grip = { x: ax + 46, y: ay - 88 };
  const tip = { x: ROD_TIP.x, y: ROD_TIP.y + bend * 0.55 };
  s.rodTip = tip;
  ctx.strokeStyle = '#6e4a2a'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(grip.x - 22, grip.y + 16);
  ctx.quadraticCurveTo(grip.x + 66, grip.y - 52 + bend * 0.4, tip.x, tip.y); ctx.stroke();
  ctx.fillStyle = '#c9a227'; ctx.beginPath(); ctx.arc(grip.x + 8, grip.y + 8, 8, 0, 7); ctx.fill(); // reel
}

function drawLineAndBobber(ctx, s, t) {
  if (s.mode === 'idle' || s.mode === 'title' || s.mode === 'caught') return;
  const tip = s.rodTip || ROD_TIP;
  let end;
  if (s.mode === 'casting') end = s.castPos;
  else if (s.fight) end = { x: s.fight.x, y: s.fight.y - 6 };
  else end = { x: s.bobber.x, y: s.bobber.y };
  const tension = s.fight ? s.fight.tension : 12;
  const sag = s.fight ? Math.max(0, 46 - tension * 0.55) : 34;
  ctx.strokeStyle = tension > 82 ? '#ff6b5e' : tension > 62 ? '#ffd166' : 'rgba(255,255,255,.9)';
  ctx.lineWidth = tension > 62 ? 2.4 : 1.6;
  ctx.beginPath(); ctx.moveTo(tip.x, tip.y);
  ctx.quadraticCurveTo((tip.x + end.x) / 2, Math.max(tip.y, end.y) + sag, end.x, end.y);
  ctx.stroke();
  if (s.mode === 'waiting' || s.mode === 'bite') {
    // ripples
    ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = 1.8;
    for (const r of s.ripples) {
      ctx.globalAlpha = Math.max(0, 0.7 - r.age * 0.55);
      ctx.beginPath(); ctx.ellipse(s.bobber.x, WATER_Y + 3, r.r, r.r * 0.26, 0, 0, 7); ctx.stroke();
    }
    ctx.globalAlpha = 1;
    // bobber: red over white, dips on nibble, plunges on the bite
    const dip = s.bobber.dip;
    ctx.fillStyle = '#f4f0e6';
    ctx.beginPath(); ctx.arc(s.bobber.x, s.bobber.y + dip, 9, 0, 7); ctx.fill();
    ctx.fillStyle = '#e2543e';
    ctx.beginPath(); ctx.arc(s.bobber.x, s.bobber.y + dip, 9, Math.PI, 7); ctx.fill();
    ctx.fillRect(s.bobber.x - 1.6, s.bobber.y + dip - 17, 3.2, 10);
    ctx.beginPath(); ctx.arc(s.bobber.x, s.bobber.y + dip - 18, 3.6, 0, 7); ctx.fill();
    if (s.mode === 'bite') {
      ctx.font = '900 46px system-ui'; ctx.textAlign = 'center';
      ctx.fillStyle = '#ffd166'; ctx.strokeStyle = 'rgba(0,0,0,.6)'; ctx.lineWidth = 7;
      const by = s.bobber.y - 52 + Math.sin(t * 14) * 4;
      ctx.strokeText('!', s.bobber.x, by); ctx.fillText('!', s.bobber.x, by);
    }
  }
}

function drawShadowFish(ctx, sh, t) {
  ctx.save();
  ctx.globalAlpha = 0.34;
  ctx.translate(sh.x, sh.y + Math.sin(t * 1.6 + sh.seed) * 4);
  ctx.scale(sh.dir, 1);
  ctx.fillStyle = '#0a2036';
  const L = sh.size;
  ctx.beginPath();
  ctx.moveTo(-L / 2, 0);
  ctx.quadraticCurveTo(0, -L * 0.3, L / 2, 0);
  ctx.quadraticCurveTo(0, L * 0.3, -L / 2, 0);
  ctx.fill();
  const wag = Math.sin(t * 7 + sh.seed) * L * 0.12;
  ctx.beginPath();
  ctx.moveTo(-L / 2, 0); ctx.lineTo(-L / 2 - L * 0.3, -L * 0.24 + wag);
  ctx.lineTo(-L / 2 - L * 0.3, L * 0.24 + wag); ctx.fill();
  ctx.restore();
}

function drawHookedFish(ctx, s, t) {
  const f = s.fight;
  const thrash = Math.sin(t * (f.surging ? 17 : 10)) * (f.surging ? 0.5 : 0.3);
  drawFish(ctx, f.x, f.y, f.size, f.species, -1, t * 11, thrash);
  // spray where it fights the surface
  ctx.fillStyle = 'rgba(255,255,255,.8)';
  for (let i = 0; i < 8; i++) {
    const a = seeded(i + Math.floor(t * 9)) * Math.PI;
    ctx.beginPath();
    ctx.arc(f.x + Math.cos(a) * f.size * 0.5, WATER_Y - Math.sin(a) * 22, 2.4, 0, 7);
    ctx.fill();
  }
}

// drawFish — one painter for every species: shape, colours, fins, whiskers,
// glow-lure, koi stamps and ray wings all come from the species record.
export function drawFish(ctx, x, y, size, sp, flip = 1, wagPhase = 0, tilt = 0) {
  ctx.save();
  ctx.translate(x, y); ctx.rotate(tilt); ctx.scale(flip, 1);
  const L = size, wag = Math.sin(wagPhase) * L * 0.1;
  const depth = { slim: 0.3, round: 0.52, deep: 0.58, long: 0.32, cat: 0.44, tuna: 0.42, eel: 0.2, ray: 0.16 }[sp.shape] || 0.4;
  if (sp.glow) {
    const g = ctx.createRadialGradient(0, 0, 2, 0, 0, L * 0.9);
    g.addColorStop(0, 'rgba(255,210,120,.55)'); g.addColorStop(1, 'transparent');
    ctx.fillStyle = g; ctx.fillRect(-L, -L, L * 2, L * 2);
  }
  // tail
  ctx.fillStyle = sp.fin;
  ctx.beginPath();
  ctx.moveTo(-L * 0.42, 0);
  ctx.quadraticCurveTo(-L * 0.72, -L * depth * 0.75 + wag, -L * 0.78, -L * depth * 0.62 + wag);
  ctx.quadraticCurveTo(-L * 0.62, wag * 0.5, -L * 0.78, L * depth * 0.62 + wag);
  ctx.quadraticCurveTo(-L * 0.72, L * depth * 0.75 + wag, -L * 0.42, 0);
  ctx.fill();
  // body
  const grad = ctx.createLinearGradient(0, -L * depth / 2, 0, L * depth / 2);
  grad.addColorStop(0, sp.body); grad.addColorStop(0.72, sp.body); grad.addColorStop(1, sp.belly);
  ctx.fillStyle = grad;
  ctx.beginPath();
  if (sp.shape === 'ray') {
    ctx.moveTo(L * 0.5, 0);
    ctx.quadraticCurveTo(0, -L * 0.34 + wag * 0.4, -L * 0.55, -L * 0.05);
    ctx.quadraticCurveTo(0, L * 0.3, L * 0.5, 0);
  } else if (sp.shape === 'eel') {
    ctx.moveTo(L * 0.5, 0);
    ctx.bezierCurveTo(L * 0.1, -L * 0.16, -L * 0.2, L * 0.14 + wag, -L * 0.55, wag);
    ctx.bezierCurveTo(-L * 0.2, L * 0.24 + wag, L * 0.1, L * 0.12, L * 0.5, 0);
  } else {
    ctx.moveTo(L * 0.52, 0);
    ctx.quadraticCurveTo(L * 0.12, -L * depth * 0.62, -L * 0.44, -L * depth * 0.16);
    ctx.quadraticCurveTo(-L * 0.3, 0, -L * 0.44, L * depth * 0.16);
    ctx.quadraticCurveTo(L * 0.12, L * depth * 0.62, L * 0.52, 0);
  }
  ctx.fill();
  // dorsal + pectoral fins
  ctx.fillStyle = sp.fin;
  ctx.beginPath();
  ctx.moveTo(-L * 0.05, -L * depth * 0.42);
  ctx.quadraticCurveTo(L * 0.08, -L * depth * 0.85, L * 0.24, -L * depth * 0.4);
  ctx.closePath(); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(L * 0.16, L * depth * 0.22);
  ctx.quadraticCurveTo(L * 0.02, L * depth * 0.62, -L * 0.14, L * depth * 0.4);
  ctx.closePath(); ctx.fill();
  // markings
  if (sp.spots2) {
    ctx.fillStyle = sp.spots2;
    for (const [sx, sy, r] of [[0.24, -0.08, 0.1], [-0.05, 0.08, 0.13], [-0.28, -0.06, 0.09]]) {
      ctx.beginPath(); ctx.arc(L * sx, L * sy, L * r, 0, 7); ctx.fill();
    }
  }
  ctx.strokeStyle = 'rgba(0,0,0,.18)'; ctx.lineWidth = Math.max(1.4, L * 0.02);
  for (let i = 0; i < 3; i++) { // gill + scale arcs
    ctx.beginPath();
    ctx.arc(L * (0.3 - i * 0.17), 0, L * depth * 0.34, -1.1, 1.1);
    ctx.stroke();
  }
  if (sp.shape === 'cat') { // whiskers
    ctx.strokeStyle = 'rgba(255,255,255,.85)'; ctx.lineWidth = 2;
    for (const dy of [-6, 0, 6]) {
      ctx.beginPath(); ctx.moveTo(L * 0.48, dy * 0.6);
      ctx.quadraticCurveTo(L * 0.68, dy, L * 0.8, dy * 1.7); ctx.stroke();
    }
  }
  if (sp.glow) { // lantern lure
    ctx.strokeStyle = sp.fin; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.moveTo(L * 0.3, -L * depth * 0.4);
    ctx.quadraticCurveTo(L * 0.55, -L * 0.55, L * 0.66, -L * 0.34); ctx.stroke();
    ctx.fillStyle = '#ffe9a8';
    ctx.beginPath(); ctx.arc(L * 0.66, -L * 0.32, L * 0.07, 0, 7); ctx.fill();
  }
  // eye + mouth
  ctx.fillStyle = '#fff';
  ctx.beginPath(); ctx.arc(L * 0.36, -L * depth * 0.16, L * 0.055, 0, 7); ctx.fill();
  ctx.fillStyle = '#16233f';
  ctx.beginPath(); ctx.arc(L * 0.375, -L * depth * 0.16, L * 0.03, 0, 7); ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,.45)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(L * 0.47, L * depth * 0.1, L * 0.06, 0.4, 2.2); ctx.stroke();
  ctx.restore();
}

function drawParticles(ctx, s) {
  for (const p of s.particles) {
    ctx.globalAlpha = Math.max(0, 1 - p.age / p.life);
    ctx.fillStyle = p.color;
    ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill();
  }
  ctx.globalAlpha = 1;
}
