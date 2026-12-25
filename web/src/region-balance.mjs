// The level of each region and what follows from it. One place to tune: foes
// are sized against a reference hero of that level, and the experience of a
// region's story adds up to exactly its three levels.
import { xpToNext } from './progression.mjs';

export const FIRST_LEVEL = 10, LEVELS_PER_REGION = 3;
// From the sixteenth on, a region is a great one: eight levels, two dungeons, a second
// refuge, a story in chapters. Its forge and its foes follow its level, not its number.
export const FIRST_GREAT = 16, GREAT_LEVELS = 8;
export const isGreat = rank => rank >= FIRST_GREAT;
export const tierOf = rank => (isGreat(rank) ? Math.round(FIRST_GREAT + (rank - FIRST_GREAT) * GREAT_LEVELS / LEVELS_PER_REGION) : rank);
// How far into the region its creatures and its keeper stand.
export const foeLevel = (rank, index) => regionBand(rank).from + (isGreat(rank) ? [1, 2, 5, 6][index] : 1); // Two kinds before the first dungeon, two after.
export const bossLevel = rank => regionBand(rank).from + (isGreat(rank) ? 7 : 2);
export function regionBand(rank) {
  if (isGreat(rank)) { const from = regionBand(FIRST_GREAT - 1).to + GREAT_LEVELS * (rank - FIRST_GREAT); return { from, to: from + GREAT_LEVELS }; }
  const from = FIRST_LEVEL + LEVELS_PER_REGION * (rank - 1);
  return { from, to: from + LEVELS_PER_REGION };
}
export function bandXp(rank) {
  const { from, to } = regionBand(rank);
  let sum = 0;
  for (let level = from; level < to; level++) sum += xpToNext(level);
  return sum;
}
// Shares of a band. The first six make up the story of a region and total 1; the rest is optional.
// Whoever does everything there is leaves about two levels ahead, no more: keep the sum of what is
// optional near 0.6 (tests/region-balance.test.mjs) when a region is given something new.
// `road`: a step of the great quest of a continent, which crosses all its regions.
export const XP_SHARE = { main: 0.40, memory: 0.12, supplies: 0.08, boss: 0.22, foe: 0.09, errand: 0.04, delve: 0.07, delveFoe: 0.0055, lair: 0.09, warden: 0.025, oath: 0.06, tale: 0.04, road: 0.02 };
// A great region: the story counts its four chapters and its two dungeons as well.
export const GREAT_SHARE = { main: 0.16, memory: 0.05, supplies: 0.03, boss: 0.12, foe: 0.03, chapter: 0.10, lair: 0.07, warden: 0.02, errand: 0.02, delve: 0.025, delveFoe: 0.0025, oath: 0.03, tale: 0.02, road: 0.01 };
export const xpShare = (rank, part) => Math.round(bandXp(rank) * (isGreat(rank) ? GREAT_SHARE : XP_SHARE)[part]);

// Flasks give more to a hardy traveller, so they and what makes them cost more.
// Nothing changes below level 10.
export function priceAt(base, level) { return Math.round(base * (1 + Math.max(0, level - 10) / 4)); }

// What a traveller of that level roughly brings to a fight.
export function referenceHero(level, rank) {
  return { hp: 36 + (level - 1) * 6, magic: 12 + (level - 1) * 2 + Math.round(level / 2), armor: Math.max(3, 2 * rank + 1) };
}
// Keepers last long enough for techniques to matter, a little less in the first
// regions, where the traveller knows few of them.
export const keeperCasts = (rank, casts, more = 1.5) => casts + Math.min(more, rank - 1);
// A foe that falls after `casts` spells and takes `bite` of the hero's life
// with each plain blow.
export function sizeFoe(level, rank, casts, bite, ward) {
  const hero = referenceHero(level, rank);
  return { tier: level, hp: Math.round(casts * (hero.magic - ward)), attack: Math.round(hero.armor + bite * hero.hp) };
}
// The strength of arms expected at a level, past the last region as well.
export const tierAt = level => Math.max(1, (level - 7) / LEVELS_PER_REGION);
