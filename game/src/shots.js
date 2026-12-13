// shots.js — deterministic screenshot scenes (?shot=cover|bite|catch|night).
// Each stages a real moment of the game — same state, same renderer, same
// panels — so screenshots show the game itself at its most complete:
// water, line, a fish on the end of it, a counted catch, log and shop.
import { SPECIES } from './species.js';
import { createFight } from './fishing.js';
import { WATER_Y } from './render.js';

const byId = (id) => SPECIES.find((s) => s.id === id);

function seedLog(state, entries) {
  state.log = entries;
  state.catches = entries.length;
  state.totalKg = entries.reduce((a, e) => a + e.kg, 0);
  state.earnedToday = entries.reduce((a, e) => a + e.value, 0);
  state.coins = 40 + state.earnedToday - 90;
  state.best = entries.reduce((a, e) => (!a || e.kg > a.kg ? { name: e.name, kg: e.kg } : a), null);
  state.speciesSeen = new Set(entries.map((e) => e.id));
  state.lastSpecies = byId(entries[0].id);
  state.goalMet = state.earnedToday >= state.goal;
}
const DAY_LOG = [
  { id: 'pike', name: 'Pier Pike', rarity: 'rare', kg: 3.42, value: 280, spotName: 'Old Pier' },
  { id: 'mackerel', name: 'Copper Mackerel', rarity: 'uncommon', kg: 1.18, value: 78, spotName: 'Old Pier' },
  { id: 'sunperch', name: 'Sunperch', rarity: 'common', kg: 0.64, value: 27, spotName: 'Reed Shallows' },
  { id: 'carp', name: 'Drift Carp', rarity: 'common', kg: 1.92, value: 50, spotName: 'Reed Shallows' },
];

export function applyShot(state, ui) {
  const shot = new URLSearchParams(location.search).get('shot');
  if (!shot) return;
  const $ = (id) => document.getElementById(id);
  if (shot === 'cover') {
    // Dusk, far cast, a Star Koi surging at the surface — line singing.
    state.mode = 'reeling'; state.minutes = 18 * 60 + 25; state.spot = 'shallows';
    state.baitId = 'lure'; state.gearTier = { rod: 1, line: 1, reel: 0 };
    seedLog(state, DAY_LOG);
    const koi = byId('starkoi');
    state.fight = createFight(koi, 2.1, 720, true);
    Object.assign(state.fight, { distance: 0.52, x: 604, y: WATER_Y + 2, tension: 68, phase: 'surge', surging: true });
    state.flash = { text: '🌊 SURGE!', x: 604, color: '#ffd166', age: -2 };
    $('tension-wrap').classList.remove('hidden');
    $('tension-fill').style.width = '54%';
    $('distance-fill').style.width = '52%';
    $('fish-state').textContent = 'SURGE! give line!';
    ui.say('✨ <b>Star Koi</b> on the line! Hold to reel in the green, release on a surge.');
  } else if (shot === 'bite') {
    // The plunge: bobber under, exclamation up, strike window open.
    state.mode = 'bite'; state.minutes = 17 * 60 + 55; state.spot = 'pier';
    state.baitId = 'grub';
    seedLog(state, DAY_LOG.slice(1));
    state.bobber = { x: 700, y: WATER_Y + 6, dip: 13 };
    state.ripples = [{ r: 26, age: 0.3 }, { r: 52, age: 0.8 }];
    state.pendingFish = byId('pike');
    ui.say('💥 <b>IT PLUNGES — TAP SPACE TO HOOK!</b> A nibble lies; this is the truth.');
  } else if (shot === 'catch') {
    // The catch card over dusk water, log and shop showing the day's worth.
    state.mode = 'caught'; state.minutes = 18 * 60 + 50; state.spot = 'pier';
    state.gearTier = { rod: 1, line: 0, reel: 0 };
    seedLog(state, DAY_LOG);
    const pike = byId('pike');
    ui.showCatchCard({ species: pike, kg: 3.42 }, 280);
    ui.say('🎉 <b>Pier Pike</b> — 3.42 kg, worth 280 🪙! The log keeps the day\'s worth.');
  } else if (shot === 'night') {
    // Moonlit Deep at night: the Silver Leviathan, glow bait, strong line.
    state.mode = 'reeling'; state.minutes = 22 * 60 + 15; state.spot = 'deep';
    state.baitId = 'grub'; state.gearTier = { rod: 2, line: 2, reel: 1 };
    seedLog(state, [
      { id: 'lanternfish', name: 'Abyss Lanternfish', rarity: 'epic', kg: 1.34, value: 348, spotName: 'Moonlit Deep' },
      { id: 'moonfin', name: 'Moonfin Tuna', rarity: 'rare', kg: 6.8, value: 598, spotName: 'Moonlit Deep' },
      ...DAY_LOG.slice(0, 2),
    ]);
    const lev = byId('leviathan');
    state.fight = createFight(lev, 14.6, 800, false);
    Object.assign(state.fight, { distance: 0.68, x: 700, y: WATER_Y + 2, tension: 88, phase: 'telegraph' });
    state.flash = { text: '💢 it shakes…', x: 700, color: '#ffb36b', age: -2 };
    $('tension-wrap').classList.remove('hidden');
    $('tension-fill').style.width = '57%';
    $('distance-fill').style.width = '68%';
    $('fish-state').textContent = 'surge coming…';
    ui.say('🌙 <b>Silver Leviathan!</b> Moon-silk line, glow grub, and a very long night.');
  }
  ui.renderPanels();
}
