// The isles, in the order of their level. Reached by the boat of Port-Lanterne.
// Adding one: write the file, list it here, then see docs/ISLES.md.
import { xpToNext } from '../progression.mjs';
import turtle from './turtle.mjs';
import atoll from './atoll.mjs';
import ice from './ice.mjs';
import wrecks from './wrecks.mjs';
import tree from './tree.mjs';
import furnace from './furnace.mjs';
import cursed from './cursed.mjs';

export const ISLES_PLAYED = [turtle, atoll, ice, wrecks, tree, furnace, cursed];
export const ISLE_BY_ID = Object.fromEntries(ISLES_PLAYED.map(isle => [isle.id, isle]));

// The requests of the islanders, in the common shape of the town errands.
export const ISLE_ERRANDS = ISLES_PLAYED.flatMap(isle => (isle.errands || []).map(({ ember, needs, giver, id, reward = {}, ...rest }) => {
  const place = 'isle.' + isle.id, tag = key => place + '.' + key;
  return { ...rest, id: tag(id), town: place, giver: tag(giver),
    needs: needs.map(({ marks, boss, roam, count, ...need }) => ({ ...need, ids: marks ? isle.marks.map(mark => tag(mark.id)) : boss ? [tag('boss')]
      : isle.foes[roam].at.map((_, i) => tag(`roam${roam}-${i + 1}`)), ...(count ? { count } : {}) })),
    reward: { gold: 60 + isle.level * (ember ? 8 : 4), xp: Math.round(xpToNext(isle.level) * (ember ? 0.6 : 0.2)), ...(ember ? { item: tag('ember'), count: 1 } : reward) } };
}));
