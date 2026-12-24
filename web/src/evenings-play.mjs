// The evening before, in the game: what the giver says, and what was left behind.
// Same contract as campaign.mjs: null means "not mine".
import { EVENINGS, EVENING_OF, broughtBack, eveningsBack, eveningDone } from './evenings.mjs';
import { HALLS } from './court.mjs';

const spaced = n => String(n).replace(/\B(?=(\d{3})+$)/g, ' ');

export function eveningInteract(game, e, { open, log, gainXp }) {
  const one = EVENING_OF[e.evening];
  if (!one) return null;
  if (e.type === 'giver') { open(game, 'dialog', one.who, eveningDone(game, one) ? one.after : one.say, 'elder'); return true; }
  if (e.type !== 'leftthing' || broughtBack(game, one)) return null;
  game.looted.push(one.keep);
  const learned = gainXp(game, one.xp), n = eveningsBack(game).length, boss = HALLS[one.number - 1].boss;
  log(game, `${one.kept[0]} : Kovak ne l'avait pas pris. +${spaced(learned)} expérience.`);
  open(game, 'dialog', one.kept[0], [...one.kept[2], game.defeated.includes(one.foe) ? 'Le reflet n\'est plus là pour le voir. Vous le gardez quand même.' : `Vous l'emportez. ${boss} devrait voir cela.`,
    `Ce que Kovak n'a pas pris : ${n} sur ${EVENINGS.length}. +${spaced(learned)} expérience.`], 'hero');
  return true;
}
