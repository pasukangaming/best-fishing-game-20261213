// fishing.js — the fight itself: cast distance, the bite you must read
// (nibbles lie, the plunge is real), and the tension dance of the reel.
// Kept apart from rendering so the rules can be play-tested headlessly.
import { WATER_Y } from './render.js';

// Where a cast of this power lands, and how "far water" it counts as (0..1).
export function castLanding(power, rodCast) {
  const x = 350 + (power / 100) * 520 * Math.min(1.18, rodCast);
  return { x: Math.min(905, x), distance01: Math.min(1, power / 100) };
}

// Seconds until something happens at the bobber; better bait, faster interest.
export function waitTime(bait, rng) {
  const base = 2.2 + rng() * 4.6;
  return bait.id === 'worm' ? base : base * 0.72;
}
// A nibble is a tease: small dip, no hook. 0-3 nibbles may precede the bite.
export function nibblePlan(rng) {
  const n = Math.floor(rng() * 3.4);
  return Array.from({ length: n }, (_, i) => 0.7 + i * (0.8 + rng() * 1.1));
}
// The real bite window: rarer fish give you less time to strike.
export function biteWindow(species) {
  return { common: 1.15, uncommon: 1.0, rare: 0.85, epic: 0.72, legendary: 0.6 }[species.rarity] || 0.9;
}

export function createFight(species, kg, bobberX, perfectHook) {
  const size = 74 + Math.min(120, kg * 13);
  return {
    species, kg, size,
    x: bobberX, y: WATER_Y + 4,
    distance: 0.55 + Math.min(0.45, (bobberX - 350) / 1200), // 0 = at the dock
    tension: 34,
    stamina: (0.55 + kg * 0.16) * (perfectHook ? 0.68 : 1),
    phase: 'calm', phaseT: 0, surging: false,
    snapT: 0, slackT: 0, reelClickT: 0,
  };
}

// One tick of the reel fight. Holding reels in but builds tension; the fish
// telegraphs a surge, then runs — hold through it and the line may snap,
// give too much slack and it shakes the hook. Returns an event or null:
// 'caught' | 'snapped' | 'escaped' | 'surge' | 'click'
export function stepFight(f, holding, dt, gear) {
  const sp = f.species;
  f.phaseT += dt;
  let event = null;
  // fish behaviour cycle: calm -> telegraph (shakes) -> surge -> tired calm
  const cycle = sp.surge * (f.stamina < 0.35 ? 1.5 : 1); // tired fish surge less
  if (f.phase === 'calm' && f.phaseT > cycle) { f.phase = 'telegraph'; f.phaseT = 0; }
  else if (f.phase === 'telegraph' && f.phaseT > 0.55) { f.phase = 'surge'; f.phaseT = 0; event = 'surge'; }
  else if (f.phase === 'surge' && f.phaseT > 0.85) { f.phase = 'calm'; f.phaseT = 0; f.stamina -= 0.09; }
  f.surging = f.phase === 'surge';

  const pull = sp.strength * (f.surging ? 46 : f.phase === 'telegraph' ? 22 : 11) * (0.45 + f.stamina * 0.55);
  if (holding) {
    f.tension += (pull + 17) * dt;
    const sweet = f.tension >= 30 && f.tension <= 80;
    const rate = 0.085 * gear.rodReel * gear.reelSpeed * (sweet ? 1.45 : 0.75) * (f.surging ? 0.25 : 1);
    f.distance -= rate * dt;
    f.stamina -= dt * (sweet ? 0.045 : 0.02);
    f.reelClickT -= dt;
    if (f.reelClickT <= 0) { f.reelClickT = 0.09; event = event || 'click'; }
  } else {
    f.tension -= 46 * dt;
    if (f.surging) f.distance += 0.055 * sp.strength * dt; // it takes line back
    else f.distance += 0.006 * dt;
  }
  f.tension = Math.max(0, Math.min(gear.tensionCap + 40, f.tension));
  f.distance = Math.max(0, Math.min(1.08, f.distance));
  // fish position rides the surface between bobber point and dock
  f.x = 292 + f.distance * 600;
  f.y = WATER_Y + 2 + Math.sin(f.phaseT * 9) * (f.surging ? 5 : 2);

  if (f.tension > gear.tensionCap) { f.snapT += dt; if (f.snapT > 0.55) return 'snapped'; }
  else f.snapT = Math.max(0, f.snapT - dt * 2);
  if (f.tension < 7 && !holding) { f.slackT += dt; if (f.slackT > 1.5) return 'escaped'; }
  else f.slackT = Math.max(0, f.slackT - dt * 2);
  if (f.distance <= 0.02) return 'caught';
  if (f.distance >= 1.07) return 'escaped';
  return event;
}

export function tensionAdvice(f, gear) {
  if (f.tension > gear.tensionCap) return '⚠️ LINE ABOUT TO SNAP — RELEASE!';
  if (f.phase === 'telegraph') return '💢 it shakes — surge coming…';
  if (f.surging) return '🌊 SURGE! give line!';
  if (f.tension < 14) return '🪢 too slack — reel!';
  if (f.tension >= 30 && f.tension <= 80) return '✅ in the green — reel!';
  return '🎣 work the tension…';
}
