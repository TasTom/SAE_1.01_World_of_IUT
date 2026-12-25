// The clerk of the Register is one man with one umbrella: he turns up in every tale (`<region>.folk-tally`),
// and is only ever where the last step that needs him was taken, or where one is still open.
import { ALL_ERRANDS } from './town-quests.mjs';
import { actOpen } from './act.mjs';

const WHO = '.folk-tally', regionOf = id => id.split('.')[0];
const HIS = new Set(ALL_ERRANDS.filter(quest => quest.tale && (quest.ends?.endsWith(WHO) || Object.keys(quest.hears || {}).some(id => id.endsWith(WHO)))).map(quest => quest.id));

/** Whether this is the clerk, called to another region since. */
export function calledAway(entity, game) {
  if (!entity.id.endsWith(WHO)) return false;
  // Everything is told: he waits by the well of Clairval (act.mjs).
  if (actOpen(game)) return true;
  const { accepted, completed } = game.townQuests, steps = accepted.filter(id => HIS.has(id)), here = regionOf(entity.id);
  return steps.length > 0 && regionOf(steps.at(-1)) !== here && !steps.some(id => regionOf(id) === here && !completed.includes(id));
}
