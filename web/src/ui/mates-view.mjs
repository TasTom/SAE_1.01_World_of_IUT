// The « Compagnons » page of the renown panel, and what the companion says over the road.
import { traitLines } from '../gear.mjs';
import { WORLD } from '../world.mjs';
import { MATES } from '../mates/mates.mjs';
import { RANK_NAMES, TRUST, mateOf, mateStep, metMate, moveOf, rankWith, toCloser, waitingTalk } from '../mates/rules.mjs';

export const matesTab = game => `Compagnons ${game.mates.met.length}/${MATES.length}`;
/** The short line under the objective, while the companion waits for a quiet moment. */
export function matesErrand(game) {
  const one = mateOf(game), next = one && mateStep(game, one.id); if (!one) return null;
  if (next && !next.shut && !game.townQuests.accepted.includes(next.quest.id)) return `${one.name} a quelque chose à vous dire.`;
  return waitingTalk(game) ? `${one.name} voudrait veiller un peu, ce soir, près d’un feu.` : null;
}
/** What the companion does in a fight, in a few words. */
export function moveLine(move, damage = 0) {
  const said = [damage && `${damage} dégâts`, move.shield && `bouclier, ${Math.round(move.shield * 100)} % des PV`, move.heal && `rend ${Math.round(move.heal * 100)} % des PV`, move.mana && `rend ${Math.round(move.mana * 100)} % de l’aura`, move.weaken && `affaiblit ${move.weaken} tours`, move.chill && 'retarde le coup lourd', move.bleed && `saigne ${move.bleed} tours`, move.hurry && 'hâte vos techniques'];
  return said.filter(Boolean).join(', ');
}

export function matesPages({ h, gauge, button }, game) {
  const along = mateOf(game);
  const card = one => {
    const met = metMate(game, one.id), here = along === one, rank = rankWith(game, one.id), closer = toCloser(game, one.id), next = met && mateStep(game, one.id), talk = met && waitingTalk(game, one.id), heard = game.mates.talks[one.id] || 0, move = moveOf(game, one.id);
    if (!met) return h('div', { class: 'deed mate' }, h('div', { class: 'deed-title' }, h('strong', {}, h('span', { class: 'mate-face', style: `--mate:${one.color}`, 'aria-hidden': 'true' }, '?'), one.trade), h('span', { class: 'muted' }, `niveau ${one.level}`)), h('p', { class: 'muted' }, `À chercher : ${WORLD[one.area].name}. Vous ne vous êtes pas encore parlé.`));
    return h('div', { class: 'deed mate' + (here ? ' done' : '') },
      h('div', { class: 'deed-title' }, h('strong', {}, h('span', { class: 'mate-face', style: `--mate:${one.color}`, 'aria-hidden': 'true' }, one.name[0]), one.name), h('span', { class: here ? 'gold' : 'muted' }, here ? 'à vos côtés' : `vous attend · ${WORLD[one.area].name}`)),
      h('p', { class: 'muted' }, one.trade + '.'),
      closer ? gauge(`Confiance ${rank} : ${RANK_NAMES[rank - 1].toLowerCase()}`, closer.have, closer.to, 'xp') : h('p', { class: 'gold' }, `Confiance ${rank} : ${RANK_NAMES[rank - 1].toLowerCase()}. On ne peut pas aller plus loin.`),
      h('p', {}, h('span', { class: here ? 'trait' : '' }, traitLines(one.trait).join('. ')), ' · ', h('span', { class: here && rank >= TRUST.length ? 'trait' : 'muted' }, `confiance ${TRUST.length} : ${traitLines(one.close).join('. ')}`)),
      h('p', { class: 'muted' }, h('strong', {}, move.name), ` : ${moveLine({ ...move }) || 'un coup'}${move.hit ? `${moveLine(move) ? ', et' : ''} frappe à ${Math.round(move.hit * 100)} %` : ''}. Tous les ${move.rest} tours.`),
      h('p', {}, h('strong', { class: 'gold' }, `« ${one.tale} » `), next ? `${next.step - 1}/${next.of}. ` : 'Terminé. ', next ? (next.shut ? `La suite viendra à la confiance ${next.shut}.` : next.quest.where) : 'On en reparle, en marchant.'),
      h('p', { class: 'muted' }, `Veillées : ${heard}/${one.talks.length}. `, talk ? (here ? 'Une histoire attend : asseyez-vous près d’un feu, ou dans une auberge.' : 'Une histoire attend. Refaites un bout de route.') : heard < one.talks.length ? 'La prochaine viendra avec la confiance.' : null),
      h('div', { class: 'row' }, button(here ? 'Se quitter ici' : 'Faire route ensemble', 'mate-along', { 'data-id': here ? '' : one.id }), here ? button(`Parler`, 'mate-word') : null));
  };
  return [
    h('p', { class: 'muted' }, 'Des gens qui marchent avec vous, un à la fois, à côté de la bête s’il y en a une. On se connaît mieux en se battant ensemble, en découvrant un pays, en parlant près d’un feu. Personne ne se vexe d’attendre.'),
    h('p', { class: 'muted' }, 'Ce qui rapproche : un combat +1, un gardien +3, un pays nouveau +3, une veillée de 6 à 10, une étape de leur histoire +12.'),
    h('div', { class: 'deeds' }, [...MATES].sort((a, b) => (b === along) - (a === along)).map(card)),
  ];
}
