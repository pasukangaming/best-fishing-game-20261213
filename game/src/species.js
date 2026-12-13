// species.js — every fish, spot, bait and piece of gear in Lantern Tide.
// Fish carry their own look (body colours, shape) and their own fight
// (strength, surge rhythm), so a catch reads as its species, not a sprite swap.

export const RARITY = {
  common:    { label: 'COMMON',    color: '#cfd8e6', weight: 100 },
  uncommon:  { label: 'UNCOMMON',  color: '#7be495', weight: 46 },
  rare:      { label: 'RARE',      color: '#6fc3ff', weight: 17 },
  epic:      { label: 'EPIC',      color: '#d39bff', weight: 6 },
  legendary: { label: 'LEGENDARY', color: '#ffb340', weight: 1.6 },
};

// spots: shallows | pier | deep. times: dawn | day | dusk | night.
// strength = how hard it pulls; surge = seconds between runs; stamina scales the fight.
export const SPECIES = [
  { id: 'minnow', name: 'Reed Minnow', rarity: 'common', spots: ['shallows'], times: ['dawn', 'day', 'dusk'],
    kg: [0.05, 0.3], valuePerKg: 30, strength: 0.25, surge: 3.4, body: '#b8c9a3', belly: '#eef3d8', fin: '#7d9b6a', shape: 'slim', blurb: 'A thumb of silver-green that lives in the reeds.' },
  { id: 'sunperch', name: 'Sunperch', rarity: 'common', spots: ['shallows', 'pier'], times: ['dawn', 'day'],
    kg: [0.2, 0.9], valuePerKg: 42, strength: 0.4, surge: 3.0, body: '#f2a541', belly: '#ffe3ae', fin: '#c96f1e', shape: 'round', blurb: 'It carries a little of the morning on its flank.' },
  { id: 'carp', name: 'Drift Carp', rarity: 'common', spots: ['shallows', 'pier', 'deep'], times: ['dawn', 'day', 'dusk', 'night'],
    kg: [0.6, 2.6], valuePerKg: 26, strength: 0.55, surge: 3.6, body: '#a98a5b', belly: '#e6d3ac', fin: '#7c6238', shape: 'deep', blurb: 'Slow, honest, and heavier than it looks.' },
  { id: 'mudcat', name: 'Mudcat', rarity: 'uncommon', spots: ['shallows'], times: ['dusk', 'night'],
    kg: [0.8, 3.4], valuePerKg: 48, strength: 0.8, surge: 2.8, body: '#5d6b73', belly: '#c9d4d8', fin: '#39454d', shape: 'cat', blurb: 'Whiskers first, opinions second.' },
  { id: 'bream', name: 'Barnacle Bream', rarity: 'common', spots: ['pier'], times: ['day', 'dusk'],
    kg: [0.3, 1.2], valuePerKg: 44, strength: 0.45, surge: 3.1, body: '#8fb6c9', belly: '#e8f4f8', fin: '#4d7d99', shape: 'round', blurb: 'It grazes the pier posts like a small grey sheep.' },
  { id: 'mackerel', name: 'Copper Mackerel', rarity: 'uncommon', spots: ['pier', 'deep'], times: ['dawn', 'dusk'],
    kg: [0.4, 1.6], valuePerKg: 66, strength: 0.9, surge: 2.2, body: '#c97b4a', belly: '#f7e3c8', fin: '#8a4d24', shape: 'slim', blurb: 'Fast as a thrown coin, and about as easy to keep.' },
  { id: 'pike', name: 'Pier Pike', rarity: 'rare', spots: ['pier'], times: ['dusk', 'night'],
    kg: [1.2, 4.8], valuePerKg: 82, strength: 1.25, surge: 2.5, body: '#4f7d5a', belly: '#dcebd2', fin: '#2e5238', shape: 'long', blurb: 'The shadow under the boards has teeth.' },
  { id: 'ray', name: 'Velvet Ray', rarity: 'rare', spots: ['pier', 'deep'], times: ['night'],
    kg: [1.5, 5.5], valuePerKg: 95, strength: 1.1, surge: 3.2, body: '#6b5b95', belly: '#d9d2f2', fin: '#463a6b', shape: 'ray', blurb: 'It flies through black water without a sound.' },
  { id: 'eel', name: 'Glass Eel', rarity: 'rare', spots: ['shallows', 'deep'], times: ['night'],
    kg: [0.2, 0.8], valuePerKg: 190, strength: 0.7, surge: 1.9, body: '#bfe8e2', belly: '#ffffff', fin: '#7fc4ba', shape: 'eel', blurb: 'You can see the lantern light through it.' },
  { id: 'moonfin', name: 'Moonfin Tuna', rarity: 'rare', spots: ['deep'], times: ['dusk', 'night', 'dawn'],
    kg: [2.5, 9], valuePerKg: 88, strength: 1.5, surge: 2.3, body: '#3d6ea5', belly: '#dbeaf7', fin: '#22476e', shape: 'tuna', blurb: 'A crescent of muscle that runs for the horizon.' },
  { id: 'lanternfish', name: 'Abyss Lanternfish', rarity: 'epic', spots: ['deep'], times: ['night'],
    kg: [0.5, 1.8], valuePerKg: 260, strength: 1.0, surge: 2.0, body: '#2c3550', belly: '#8fa3cc', fin: '#171e33', shape: 'round', glow: true, blurb: 'It brings its own lantern to the fight.' },
  { id: 'starkoi', name: 'Star Koi', rarity: 'epic', spots: ['shallows', 'pier'], times: ['dawn', 'dusk'],
    kg: [0.8, 2.4], valuePerKg: 300, strength: 0.85, surge: 2.6, body: '#f4f0e6', belly: '#ffffff', fin: '#e2543e', shape: 'deep', spots2: '#e2543e', blurb: 'White as paper, stamped with red stars.' },
  { id: 'leviathan', name: 'Silver Leviathan', rarity: 'legendary', spots: ['deep'], times: ['night', 'dusk'],
    kg: [8, 22], valuePerKg: 140, strength: 2.1, surge: 2.1, body: '#c7d3e0', belly: '#ffffff', fin: '#7d93ad', shape: 'long', blurb: 'Old fishermen lower their voices for this one.' },
  { id: 'goldperch', name: 'Ember Perch', rarity: 'legendary', spots: ['shallows'], times: ['dawn'],
    kg: [0.6, 1.6], valuePerKg: 520, strength: 1.15, surge: 1.8, body: '#ff9d2e', belly: '#fff0c2', fin: '#d94f1e', shape: 'round', glow: true, blurb: 'It only rises while the reeds are still gold.' },
];

export const SPOTS = [
  { id: 'shallows', name: '🌾 Reed Shallows', hint: 'calm · small fish, dawn & dusk secrets', depth: 0.35 },
  { id: 'pier', name: '⚓ Old Pier', hint: 'posts & shadows · pike after dark', depth: 0.6 },
  { id: 'deep', name: '🌙 Moonlit Deep', hint: 'far, dark, heavy · bring strong line', depth: 1 },
];

export const BAITS = [
  { id: 'worm', name: '🪱 Worm', hint: 'free, honest, unlimited', cost: 0, rareBoost: 1, nightBoost: 1 },
  { id: 'grub', name: '✨ Glow Grub', hint: 'night fish cannot resist it', cost: 6, rareBoost: 1.7, nightBoost: 3 },
  { id: 'lure', name: '🥄 Silver Lure', hint: 'predators strike it hard', cost: 10, rareBoost: 2.4, nightBoost: 1.2 },
];

// Gear tiers: each track upgrades in order; stats feed the mechanics directly.
export const GEAR = [
  { id: 'rod', name: '🎣 Rod', tiers: [
    { name: 'Bamboo Rod', cost: 0, cast: 1, reel: 1 },
    { name: 'Cedar Rod', cost: 90, cast: 1.15, reel: 1.25 },
    { name: 'Lanternwood Rod', cost: 260, cast: 1.3, reel: 1.55 } ] },
  { id: 'line', name: '🧵 Line', tiers: [
    { name: 'Twine Line', cost: 0, tensionCap: 100 },
    { name: 'Braided Line', cost: 80, tensionCap: 125 },
    { name: 'Moon-silk Line', cost: 240, tensionCap: 155 } ] },
  { id: 'reel', name: '⚙️ Reel', tiers: [
    { name: 'Hand Reel', cost: 0, speed: 1 },
    { name: 'Brass Reel', cost: 110, speed: 1.35 },
    { name: 'Tide Reel', cost: 320, speed: 1.75 } ] },
];

export function phaseOf(minutes) {
  const h = (minutes / 60) % 24;
  if (h >= 5 && h < 8) return 'dawn';
  if (h >= 8 && h < 17) return 'day';
  if (h >= 17 && h < 20) return 'dusk';
  return 'night';
}
export const PHASE_LABEL = { dawn: '🌅 Dawn', day: '☀️ Day', dusk: '🌆 Dusk', night: '🌙 Night' };

// Pick the fish that takes the bait: spot + hour gate the table, cast distance
// and bait bend the rarity odds, so where/when/how far you fish all matter.
export function rollFish({ spot, phase, distance01, bait, rng }) {
  const table = SPECIES.filter((s) => s.spots.includes(spot) && s.times.includes(phase));
  const pool = table.length ? table : SPECIES.filter((s) => s.spots.includes(spot));
  const farBoost = 0.5 + distance01 * 2.2; // far water holds the rare ones
  let total = 0;
  const weighted = pool.map((s) => {
    let w = RARITY[s.rarity].weight;
    if (s.rarity !== 'common') w *= farBoost * bait.rareBoost;
    if (phase === 'night' && s.rarity !== 'common') w *= bait.nightBoost;
    total += w;
    return [s, w];
  });
  let roll = rng() * total;
  for (const [s, w] of weighted) { roll -= w; if (roll <= 0) return s; }
  return weighted[weighted.length - 1][0];
}

export function rollWeight(species, rng) {
  const [lo, hi] = species.kg;
  const t = Math.pow(rng(), 1.6); // most fish are modest; a few are monsters
  return +(lo + (hi - lo) * t).toFixed(2);
}
export function fishValue(species, kg) {
  return Math.max(2, Math.round(kg * species.valuePerKg));
}
