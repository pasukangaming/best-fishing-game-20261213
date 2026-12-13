// main.js — Lantern Tide game state, input, shop/log panels and the loop.
// Flow: title -> idle -> charging (hold) -> casting -> waiting (read the
// bobber) -> bite (tap to hook!) -> reeling (hold/release tension) -> caught.
import { SPECIES, SPOTS, BAITS, GEAR, RARITY, phaseOf, PHASE_LABEL, rollFish, rollWeight, fishValue } from './species.js';
import { drawScene, drawFish, W, H, WATER_Y, ROD_TIP } from './render.js';
import { castLanding, waitTime, nibblePlan, biteWindow, createFight, stepFight, tensionAdvice } from './fishing.js';
import { sfx, setMuted, isMuted } from './audio.js';
import { applyShot } from './shots.js';

const $ = (id) => document.getElementById(id);
const canvas = $('game'), ctx = canvas.getContext('2d');
let rng = Math.random;

export const state = {
  mode: 'title', minutes: 17 * 60 + 40, day: 1,
  spot: 'shallows', baitId: 'worm', baitStock: { grub: 3, lure: 1 },
  coins: 40, earnedToday: 0, goal: 300, goalMet: false,
  catches: 0, totalKg: 0, best: null, log: [], speciesSeen: new Set(),
  gearTier: { rod: 0, line: 0, reel: 0 },
  castPower: 0, castDir: 1, castPos: { x: ROD_TIP.x, y: ROD_TIP.y }, castT: 0, landing: null,
  bobber: { x: 640, y: WATER_Y, dip: 0 }, ripples: [], particles: [], flash: null,
  waitT: 0, nibbles: [], pendingFish: null, biteT: 0, fight: null, lastSpecies: null,
  holding: false, caughtT: 0, shadows: [], rodTip: ROD_TIP,
};
for (let i = 0; i < 7; i++) {
  state.shadows.push({ x: 300 + Math.random() * 620, y: WATER_Y + 46 + Math.random() * 170,
    size: 44 + Math.random() * 70, dir: Math.random() < 0.5 ? 1 : -1, seed: i * 1.7, speed: 9 + Math.random() * 16 });
}

export function gearStats() {
  const rod = GEAR[0].tiers[state.gearTier.rod];
  const line = GEAR[1].tiers[state.gearTier.line];
  const reel = GEAR[2].tiers[state.gearTier.reel];
  return { rodCast: rod.cast, rodReel: rod.reel, tensionCap: line.tensionCap, reelSpeed: reel.speed };
}
const bait = () => BAITS.find((b) => b.id === state.baitId);
const phase = () => phaseOf(state.minutes);

function say(html) { $('hud-msg').innerHTML = html; }
function flash(text, x, color = '#ffd166') { state.flash = { text, x, color, age: 0 }; }
function splash(x, y, n = 16, color = '#dff2ff') {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI;
    state.particles.push({ x, y, vx: Math.cos(a) * (30 + Math.random() * 90),
      vy: -Math.sin(a) * (60 + Math.random() * 130), r: 1.6 + Math.random() * 2.6,
      age: 0, life: 0.5 + Math.random() * 0.45, color });
  }
}
function ripple() { state.ripples.push({ r: 8, age: 0 }); }

// ---------- panels ----------
function renderPanels() {
  $('hud-coins').textContent = `🪙 ${state.coins}`;
  const hh = String(Math.floor(state.minutes / 60) % 24).padStart(2, '0');
  const mm = String(state.minutes % 60).padStart(2, '0');
  $('hud-clock').textContent = `${PHASE_LABEL[phase()]} ${hh}:${mm} · Day ${state.day}`;
  $('hud-goal').textContent = state.goalMet
    ? `🏆 Day goal met! ${state.earnedToday} 🪙 earned`
    : `Day goal: ${state.earnedToday} / ${state.goal} 🪙`;
  $('spots').innerHTML = SPOTS.map((sp, i) =>
    `<button class="spot-btn ${state.spot === sp.id ? 'active' : ''}" data-spot="${sp.id}">
       <span>${sp.name}<small>${sp.hint}</small></span><span class="dim">${i + 1}</span></button>`).join('');
  $('baits').innerHTML = BAITS.map((b) => {
    const stock = b.id === 'worm' ? '∞' : `×${state.baitStock[b.id] || 0}`;
    return `<button class="bait-btn ${state.baitId === b.id ? 'active' : ''}" data-bait="${b.id}">
      <span>${b.name} <b>${stock}</b><small>${b.hint}</small></span>
      ${b.cost ? `<span class="dim">buy ${b.cost}🪙</span>` : ''}</button>`;
  }).join('');
  const best = state.best ? `${state.best.name} ${state.best.kg} kg` : '—';
  $('log-summary').innerHTML =
    `🎣 <b>${state.catches}</b> caught · ⚖️ <b>${state.totalKg.toFixed(1)} kg</b> · ` +
    `💰 day's worth <b>${state.earnedToday} 🪙</b><br>🏅 best: ${best} · ` +
    `📖 species ${state.speciesSeen.size}/${SPECIES.length}`;
  $('log').innerHTML = state.log.slice(0, 8).map((e) =>
    `<li><span class="r-${e.rarity}">${e.name}</span><span class="w">${e.kg} kg · ${e.spotName}</span><span class="v">+${e.value}🪙</span></li>`).join('')
    || '<li><span class="dim">Nothing yet — the lantern is lit, cast away.</span></li>';
  $('shop').innerHTML = GEAR.map((g) => {
    const tier = state.gearTier[g.id], cur = g.tiers[tier], next = g.tiers[tier + 1];
    return `<button class="shop-btn" data-gear="${g.id}" ${!next || state.coins < next.cost ? 'disabled' : ''}>
      <span>${g.name}: <b>${cur.name}</b><small>${next ? `→ ${next.name}` : 'best in the shop'}</small></span>
      ${next ? `<span class="cost">${next.cost} 🪙</span>` : '<span class="dim">MAX</span>'}</button>`;
  }).join('');
  document.querySelectorAll('[data-spot]').forEach((el) => el.onclick = () => setSpot(el.dataset.spot));
  document.querySelectorAll('[data-bait]').forEach((el) => el.onclick = () => pickBait(el.dataset.bait, true));
  document.querySelectorAll('[data-gear]').forEach((el) => el.onclick = () => buyGear(el.dataset.gear));
}
function setSpot(id) {
  if (state.mode !== 'idle' && state.mode !== 'title' && state.mode !== 'caught') { say('Finish this cast before moving spots.'); return; }
  if (state.mode === 'caught') dismissCatch();
  state.spot = id;
  const sp = SPOTS.find((x) => x.id === id);
  say(`📍 ${sp.name} — ${sp.hint}. Hold <b>Space</b> to cast.`);
  renderPanels();
}
function pickBait(id, buyIfEmpty = false) {
  const b = BAITS.find((x) => x.id === id);
  if (id !== 'worm' && !(state.baitStock[id] > 0)) {
    if (buyIfEmpty && state.coins >= b.cost) {
      state.coins -= b.cost; state.baitStock[id] = (state.baitStock[id] || 0) + 3;
      sfx.coin(); say(`Bought 3 × ${b.name}.`);
    } else { say(`No ${b.name} left — buy more in the bait list.`); renderPanels(); return; }
  }
  state.baitId = id; renderPanels();
}
function buyGear(id) {
  const g = GEAR.find((x) => x.id === id);
  const next = g.tiers[state.gearTier[id] + 1];
  if (!next || state.coins < next.cost) return;
  state.coins -= next.cost; state.gearTier[id]++;
  sfx.coin(); say(`🛒 ${next.name} equipped! Feel the difference on the next cast.`);
  renderPanels();
}

// ---------- flow ----------
function startGame() {
  $('title-card').classList.add('hidden');
  state.mode = 'idle';
  say('🌆 Dusk on the Reed Shallows. Hold <b>Space</b> to charge, release to cast far.');
  renderPanels();
}
function beginCharge() {
  if (state.mode !== 'idle') return;
  state.mode = 'charging'; state.castPower = 0; state.castDir = 1;
  $('power-wrap').classList.remove('hidden');
  say('Charging… release in the gold for far water!');
}
function releaseCast() {
  if (state.mode !== 'charging') return;
  $('power-wrap').classList.add('hidden');
  const b = bait();
  if (b.id !== 'worm') {
    if (!(state.baitStock[b.id] > 0)) { state.baitId = 'worm'; say('Out of that bait — worm it is.'); }
    else state.baitStock[b.id]--;
  }
  state.landing = castLanding(state.castPower, gearStats().rodCast);
  state.mode = 'casting'; state.castT = 0;
  sfx.cast(); renderPanels();
}
function landBobber() {
  state.bobber = { x: state.landing.x, y: WATER_Y, dip: 0 };
  state.mode = 'waiting';
  state.waitT = waitTime(bait(), rng);
  state.nibbles = nibblePlan(rng);
  state.pendingFish = rollFish({ spot: state.spot, phase: phase(),
    distance01: state.landing.distance01, bait: bait(), rng });
  splash(state.bobber.x, WATER_Y, 12); ripple(); sfx.plop();
  advanceClock(35);
  say(state.landing.distance01 > 0.62
    ? '🎯 Far cast! Watch the bobber… a nibble is a lie, a plunge is the truth.'
    : 'Bobber down. Watch it… nibbles lie, the plunge is real.');
  renderPanels();
}
function advanceClock(mins) {
  const before = phase();
  state.minutes += mins;
  if (state.minutes >= 24 * 60) {
    state.minutes -= 24 * 60; state.day++; state.earnedToday = 0; state.goalMet = false;
    flash(`☀️ Day ${state.day}`, 480, '#ffe9a8');
  }
  if (phase() !== before && state.mode !== 'title') {
    say(`${PHASE_LABEL[phase()]} settles over the water — different fish wake now.`);
  }
}
function startBite() {
  state.mode = 'bite'; state.biteT = 0; state.bobber.dip = 13;
  splash(state.bobber.x, WATER_Y, 20); ripple(); ripple(); sfx.bite();
  say('💥 <b>IT PLUNGES — TAP SPACE TO HOOK!</b>');
}
function hook() {
  const sp = state.pendingFish;
  const perfect = state.biteT < biteWindow(sp) * 0.3;
  const kg = rollWeight(sp, rng);
  state.fight = createFight(sp, kg, state.bobber.x, perfect);
  state.mode = 'reeling';
  $('tension-wrap').classList.remove('hidden');
  splash(state.bobber.x, WATER_Y, 26); sfx.hook();
  flash(perfect ? '✨ PERFECT HOOK!' : '🎣 HOOKED!', state.bobber.x, perfect ? '#ffe066' : '#ffd166');
  say(`Something <b>${RARITY[sp.rarity].label.toLowerCase()}</b> is on! Hold to reel in the green, release on a surge.`);
}
function endFight(result) {
  const f = state.fight;
  $('tension-wrap').classList.add('hidden');
  state.fight = null; state.mode = 'idle'; state.bobber.dip = 0;
  advanceClock(10);
  if (result === 'caught') {
    const value = fishValue(f.species, f.kg);
    state.coins += value; state.earnedToday += value; state.catches++;
    state.totalKg += f.kg; state.lastSpecies = f.species;
    state.speciesSeen.add(f.species.id);
    if (!state.best || f.kg > state.best.kg) state.best = { name: f.species.name, kg: f.kg };
    if (!state.goalMet && state.earnedToday >= state.goal) {
      state.goalMet = true; flash('🏆 DAY GOAL MET!', 480, '#ffe066');
    }
    state.log.unshift({ name: f.species.name, rarity: f.species.rarity, kg: f.kg, value,
      spotName: SPOTS.find((x) => x.id === state.spot).name.replace(/^\S+\s/, '') });
    showCatchCard(f, value);
    sfx.caught(f.species.rarity === 'legendary' || f.species.rarity === 'epic');
    state.mode = 'caught'; state.caughtT = 0;
    say(`🎉 <b>${f.species.name}</b> — ${f.kg} kg, worth ${value} 🪙!`);
  } else if (result === 'snapped') {
    sfx.snap(); flash('💥 LINE SNAPPED!', f.x, '#ff8a7a');
    say('💥 The line snapped! Release before the red — or buy stronger line in the shop.');
  } else {
    sfx.escape(); flash('🐟 it slipped away…', f.x, '#bcd2f2');
    say('🐟 It shook the hook. Keep some tension on — never fully slack.');
  }
  renderPanels();
}
function showCatchCard(f, value) {
  const card = $('catch-card');
  const r = RARITY[f.species.rarity];
  card.innerHTML = `<div class="rarity" style="color:${r.color}">★ ${r.label} ★</div>
    <h3>${f.species.name}</h3><canvas width="300" height="110"></canvas>
    <p>⚖️ <b>${f.kg} kg</b> · ${SPOTS.find((x) => x.id === state.spot).name} · ${PHASE_LABEL[phase()]}</p>
    <p><i>${f.species.blurb}</i></p>
    <p class="worth">Sold for ${value} 🪙 · day's worth ${state.earnedToday} 🪙</p>`;
  card.classList.remove('hidden');
  const c = card.querySelector('canvas').getContext('2d');
  drawFish(c, 150, 55, Math.min(210, 90 + f.kg * 14), f.species, 1, 1.2, -0.06);
}

// press = Space / mouse down; release = up. One verb, three meanings by mode.
function press() {
  if (state.mode === 'title') { startGame(); return; }
  if (state.mode === 'caught') { dismissCatch(); return; }
  if (state.mode === 'idle') beginCharge();
  else if (state.mode === 'bite') hook();
  else if (state.mode === 'waiting') { // struck at a nibble: scared it off
    state.mode = 'idle'; state.bobber.dip = 0; sfx.escape();
    splash(state.bobber.x, WATER_Y, 10);
    say('😖 That was only a nibble — you scared it off. Wait for the plunge!');
    renderPanels();
  }
  state.holding = true;
}
function release() {
  state.holding = false;
  if (state.mode === 'charging') releaseCast();
}
function dismissCatch() {
  $('catch-card').classList.add('hidden');
  if (state.mode === 'caught') { state.mode = 'idle'; say('Hold <b>Space</b> to cast again — or change spot (1·2·3) / bait (B).'); }
}

window.addEventListener('keydown', (e) => {
  if (e.repeat) return;
  if (e.code === 'Space') { e.preventDefault(); press(); }
  else if (e.key === '1') setSpot('shallows');
  else if (e.key === '2') setSpot('pier');
  else if (e.key === '3') setSpot('deep');
  else if (e.key.toLowerCase() === 'b') {
    const i = BAITS.findIndex((b) => b.id === state.baitId);
    pickBait(BAITS[(i + 1) % BAITS.length].id);
    say(`Bait: ${bait().name} — ${bait().hint}.`);
  } else if (e.key.toLowerCase() === 'm') { setMuted(!isMuted()); say(isMuted() ? '🔇 Muted.' : '🔊 Sound on.'); }
});
window.addEventListener('keyup', (e) => { if (e.code === 'Space') release(); });
canvas.addEventListener('pointerdown', (e) => { e.preventDefault(); press(); });
window.addEventListener('pointerup', release);
$('start-btn').onclick = startGame;

// ---------- loop ----------
let last = performance.now(), elapsed = 0;
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now; elapsed += dt;
  update(dt);
  ctx.clearRect(0, 0, W, H);
  drawScene(ctx, state, elapsed);
  requestAnimationFrame(frame);
}
function update(dt) {
  for (const sh of state.shadows) {
    sh.x += sh.dir * sh.speed * dt;
    if (sh.x > 940) sh.dir = -1; if (sh.x < 270) sh.dir = 1;
  }
  state.ripples = state.ripples.filter((r) => (r.age += dt, r.r += dt * 46, r.age < 1.6));
  state.particles = state.particles.filter((p) => {
    p.age += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 520 * dt;
    return p.age < p.life;
  });
  if (state.flash && (state.flash.age += dt) > 1.6) state.flash = null;
  if (new URLSearchParams(location.search).has('shot')) return; // staged scene: hold the moment

  if (state.mode === 'charging') {
    state.castPower += state.castDir * dt * 95;
    if (state.castPower >= 100) { state.castPower = 100; state.castDir = -1; }
    if (state.castPower <= 0) { state.castPower = 0; state.castDir = 1; }
    $('power-fill').style.width = state.castPower + '%';
  } else if (state.mode === 'casting') {
    state.castT += dt / 0.75;
    const t = Math.min(1, state.castT);
    const from = state.rodTip || ROD_TIP;
    state.castPos = {
      x: from.x + (state.landing.x - from.x) * t,
      y: from.y + (WATER_Y - from.y) * t - Math.sin(t * Math.PI) * 150,
    };
    if (t >= 1) landBobber();
  } else if (state.mode === 'waiting') {
    state.bobber.y = WATER_Y + Math.sin(elapsed * 2.4) * 2.5;
    state.bobber.dip = Math.max(0, state.bobber.dip - dt * 22);
    state.waitT -= dt;
    while (state.nibbles.length && state.waitT < state.nibbles[0] + 1.2) {
      state.nibbles.shift();
      state.bobber.dip = 6; ripple(); sfx.nibble();
      say('…a nibble. <b>Don\'t strike</b> — wait for the plunge.');
    }
    if (Math.random() < dt * 0.5) ripple();
    if (state.waitT <= 0) startBite();
  } else if (state.mode === 'bite') {
    state.biteT += dt;
    state.bobber.y = WATER_Y + 6 + Math.sin(elapsed * 16) * 2;
    if (state.biteT > biteWindow(state.pendingFish)) {
      state.mode = 'idle'; state.bobber.dip = 0; sfx.escape();
      say('🐟 Too slow — it took the bait and left. Strike the instant it plunges!');
      renderPanels();
    }
  } else if (state.mode === 'reeling' && state.fight) {
    const ev = stepFight(state.fight, state.holding, dt, gearStats());
    const f = state.fight, cap = gearStats().tensionCap;
    $('tension-fill').style.width = Math.min(100, (f.tension / cap) * 100) + '%';
    $('distance-fill').style.width = (f.distance * 100) + '%';
    $('fish-state').textContent = tensionAdvice(f, gearStats()).replace(/^\S+\s/, '');
    if (ev === 'surge') { sfx.surge(); splash(f.x, WATER_Y, 14); }
    else if (ev === 'click') sfx.reelClick();
    else if (ev) { endFight(ev); return; }
    if (Math.random() < dt * 6) splash(f.x, WATER_Y, 3);
  } else if (state.mode === 'caught') {
    state.caughtT += dt;
    if (state.caughtT > 4.2) dismissCatch();
  }
}

renderPanels();
applyShot(state, { renderPanels, showCatchCard, say, gearStats });
if (state.mode !== 'title') $('title-card').classList.add('hidden');
requestAnimationFrame(frame);

// Public handle for play-testing and screenshot scenes.
window.LanternTide = { state, press, release, startGame, setSpot, pickBait, buyGear, gearStats,
  setRng(fn) { rng = fn; } };
