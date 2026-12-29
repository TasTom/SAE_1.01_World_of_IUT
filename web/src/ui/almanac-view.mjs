// The « Almanach » pages of the renown panel: today, the feast of the season, and the year so far.
import { ITEMS } from '../world.mjs';
import { traitLines } from '../gear.mjs';
import { DAYS, GIFTS, MONTHS, SEASONS, YEAR, nameOfDay, today } from '../almanac/calendar.mjs';
import { FEASTS } from '../almanac/feasts.mjs';
import { MILESTONES, feastDone, feastNow, feastStep, honoured, lateDay, wanted } from '../almanac/rules.mjs';
import { nextMilestone, wantLine } from '../almanac/play.mjs';

const roman = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII'];
const when = id => { const { from, to } = SEASONS.find(one => one.id === id); return [from, to].map(([month, day]) => `${day} ${MONTHS[month - 1].toLowerCase()}`).join(' au '); };

/** The short line under the objective, while the day waits. */
export function almanacErrand(game) {
  if (!game.almanac.date || honoured(game)) return null;
  const want = wanted(game);
  return `Almanach · ${today(game).name} — ${want.ready ? 'à fêter' : `${want.have}/${want.count}`}`;
}
/** What a new day says when it begins. */
export const dayNews = ({ day, feast }) => ({ title: day.name, text: feast ? `${feast.name} commence, sur la place de Clairval.` : `${day.gift.name}. ${day.gift.text}` });

export function almanacPages({ h, gauge }, game) {
  const day = today(game), kept = new Set(game.almanac.pages), next = nextMilestone(game), feast = feastNow(game);
  if (!day) return [h('p', { class: 'muted' }, 'Le premier jour s’écrira à votre arrivée à Clairval.')];
  const late = lateDay(game), done = honoured(game);
  const card = (title, side, lines, state = '') => h('div', { class: 'deed' + state }, h('div', { class: 'deed-title' }, h('strong', {}, title), h('span', { class: 'muted' }, side)), lines);
  return [
    h('p', { class: 'muted' }, 'Un jour que personne ne fête finit par ne pas avoir eu lieu. Faites tourner la page chez n’importe quel aubergiste, ou auprès de Madame Quantième, à Clairval.'),
    card(day.name, nameOfDay(day), [h('p', {}, day.text), h('p', { class: 'trait' }, `${day.gift.name}. ${day.gift.text}`), h('p', { class: done ? 'gold' : '' }, done ? 'Ce jour est gardé.' : `Il aimerait : ${wantLine(wanted(game))}`)], done ? ' done' : ''),
    late ? card(late.name, `${nameOfDay(late)}, resté blanc`, [h('p', {}, `À rattraper aujourd’hui si vous voulez. ${wantLine(wanted(game, true))}`), h('p', { class: 'muted' }, 'Un par jour, aussi loin qu’il faut : aucune page n’est perdue.')]) : null,
    next ? gauge(`Prochain cadeau : ${next.name}`, kept.size, next.pages, 'xp') : h('p', { class: 'gold' }, 'L’année est entière.'),
    h('p', { class: 'muted' }, MILESTONES.map((one, i) => [i ? ' · ' : '', h('span', { class: kept.size >= one.pages ? 'trait' : '' }, `${one.pages} pages : ${traitLines(one.trait).join(', ')}`)])),
    h('h3', {}, 'Les fêtes'),
    h('div', { class: 'deeds' }, FEASTS.map(one => { const over = feastDone(game, one), on = one === feast; return card((over ? '[x] ' : '') + one.name, when(one.id), [one.about.map((text, i) => h('p', {}, i ? text : text.replace(/^Du .+? au .+?\. /, ''))),
      over ? h('p', { class: 'trait' }, `Vous avez reçu : ${ITEMS['feste.' + one.gift].name}.`) : on ? h('p', { class: 'gold' }, `${feastStep(game, one)}/${one.steps.length} · ${one.steps[feastStep(game, one)].go}`) : feastStep(game, one) ? h('p', { class: 'muted' }, 'Commencée. Elle reprendra où vous en étiez.') : null], over ? ' done' : ''); })),
    h('h3', {}, `Les pages gardées — ${kept.size}/${YEAR}`),
    MONTHS.map((name, i) => { const days = DAYS.filter(one => one.month === i), mine = days.filter(one => kept.has(one.index)); return h('details', { class: 'chronicle', open: i === day.month }, h('summary', {}, `${name} — ${mine.length}/${days.length}`),
      h('div', { class: 'month', role: 'img', 'aria-label': `${mine.length} jours gardés sur ${days.length}` }, days.map(one => h('span', { class: [kept.has(one.index) ? 'kept' : '', one === day ? 'now' : ''].join(' ').trim() }, String(one.day)))),
      mine.map(one => h('p', {}, h('strong', {}, `${one.day}. ${one.name}. `), one.text))); }),
  ];
}
