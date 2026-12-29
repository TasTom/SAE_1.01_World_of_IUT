// The companions in the game: the meeting, the road, the talks by a fire.
// Same contract as campaign.mjs: null means "not mine".
import { traitLines } from '../gear.mjs';
import { MATE_BY_ID } from './mates.mjs';
import { PAIRS, pairKey } from './pairs.mjs';
import { mateOf, metMate, rankWith, waitingTalk, mateStep, warm, RANK_NAMES, TRUST, WARMTH } from './rules.mjs';

const pick = (list, n) => list[Math.floor(n / 40) % list.length];
export const helpOf = one => `Sur la route, à vos côtés : ${traitLines(one.trait).join('. ')}.`;

/** What a companion says before anything else. */
export function mateWords(game, id) {
  const one = MATE_BY_ID[id];
  return !metMate(game, id) ? [...one.text] : game.mates.with === id ? [pick(one.road, game.steps)] : [...one.home];
}
/** What one may answer. */
export function mateTalk(game, e) {
  if (!e.mate) return { lines: [], choices: [] };
  const one = MATE_BY_ID[e.mate], met = metMate(game, one.id), here = game.mates.with === one.id;
  if (!met) return { lines: [helpOf(one), 'Un compagnon de route à la fois. Une bête peut suivre aussi.'], choices: [{ label: one.ask, action: 'mate-join', mate: one.id }] };
  const rank = rankWith(game, one.id), lines = [`${RANK_NAMES[rank - 1]}. Confiance ${rank} sur ${TRUST.length}.`];
  if (waitingTalk(game, one.id)) lines.push(here ? `${one.name} voudrait vous parler, un soir, près d'un feu ou dans une auberge.` : `Vous sentez que ${one.name} a quelque chose à raconter. Il faudrait refaire un bout de route.`);
  const next = mateStep(game, one.id);
  if (next?.shut) lines.push(`Il y a une suite. Ce sera pour quand vous vous connaîtrez mieux : confiance ${next.shut}.`);
  return { lines, choices: [here ? { label: `Rentrez, on se retrouvera`, action: 'mate-leave', mate: one.id } : { label: `Reprendre la route avec ${one.name}`, action: 'mate-join', mate: one.id }] };
}

/** Something to look at together says nothing to whoever comes alone. */
export function mateInteract(game, e, { open }) {
  if (e.type !== 'notice' || !e.mate || game.mates.with === e.mate) return null;
  open(game, 'dialog', e.name, [`Vous pourriez regarder. Mais ce n'est pas à vous. Il faudrait venir avec ${MATE_BY_ID[e.mate].name}.`], 'elder');
  return true;
}

/** Changes who walks along. Returns what is said, or null when nothing changes. */
export function walkWith(game, id, log) {
  const mates = game.mates, left = mateOf(game);
  if (game.ui?.kind === 'combat' || mates.with === id || id !== null && !MATE_BY_ID[id]) return null;
  if (id === null) { mates.with = null; log(game, `${left.name} vous attend. Vous vous retrouverez.`); return [...left.leave]; }
  const one = MATE_BY_ID[id], first = !metMate(game, id);
  if (first) { mates.met.push(id); mates.trust[id] = 0; mates.talks[id] = 0; }
  Object.assign(mates, { with: id, at: game.steps });
  log(game, `${one.name} fait route avec vous.${left ? ` ${left.name} vous attend.` : ''}`);
  const pair = left && pairKey(left.id, id), fresh = pair && !mates.told.includes(pair);
  if (fresh) mates.told.push(pair);
  return [...(first ? one.joined : one.back), ...(fresh ? PAIRS[pair] : [])];
}

/** By a fire or in an inn: the talk that waits. */
export const mateOptions = game => { const one = mateOf(game), talk = one && waitingTalk(game); return talk ? [{ label: `Veiller avec ${one.name} : ${talk.title}`, action: 'mate-talk', mate: one.id }] : []; };

export function mateChoose(game, option, { log }) {
  if (!String(option.action).startsWith('mate-')) return null;
  const one = MATE_BY_ID[option.mate]; if (!one) return false;
  const show = (text, choices = [], title = one.title) => { Object.assign(game.ui, { kind: 'dialog', title, text, choices, mate: one.id }); return true; };
  if (option.action === 'mate-join') { const said = walkWith(game, one.id, log); return said ? show([...said, helpOf(one)]) : false; }
  if (option.action === 'mate-leave') { if (game.mates.with !== one.id) return false; return show(walkWith(game, null, log)); }
  const talk = game.mates.with === one.id && waitingTalk(game); if (!talk) return false;
  if (option.action === 'mate-talk') return show(talk.text, talk.ask.map(({ label }, at) => ({ label, action: 'mate-reply', mate: one.id, at })), `${one.name} : ${talk.title}`);
  const reply = option.action === 'mate-reply' && talk.ask[option.at]; if (!reply) return false;
  game.mates.talks[one.id] = (game.mates.talks[one.id] || 0) + 1;
  warm(game, one.id, WARMTH.talk + reply.warm, log);
  return show([reply.said], [], `${one.name} : ${talk.title}`);
}
