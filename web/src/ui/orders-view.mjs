// The « Confrérie » page of the renown panel: one's house, the week, the banners over the villages.
import { traitLines } from '../gear.mjs';
import { ITEMS } from '../world.mjs';
import { REGION_BY_ID } from '../campaign-content.mjs';
import { HOUSES, HOUSE_BY_ID, RANKS, COLOURS } from '../orders/orders.mjs';
import { JOBS, TOWN_IDS, jobLine, jobOf, leader, ownerOf, rankOf, toNext, townsOf, waitingRank } from '../orders/rules.mjs';
import { HOUSE_TALES, houseStep } from '../orders/next.mjs';

const done = game => game.orders.jobs.filter(job => job.done).length;
/** The short line under the objective, while something waits. */
export function ordersErrand(game) {
  const { id, jobs } = game.orders; if (!id) return null;
  const house = HOUSE_BY_ID[id], rank = waitingRank(game);
  if (rank) return `${house.name} · ${house.master} vous attend : rang ${rank}`;
  return jobs.length && done(game) < jobs.length ? `${house.name} · la semaine — ${done(game)}/${jobs.length}` : null;
}
export const ordersTab = game => (game.orders.id ? `Confrérie ${rankOf(game)}/${RANKS.length}` : 'Confréries');
/** What a new week says when it begins, or null. */
export function weekNews(game, week) {
  if (!week || !game.orders.id) return null;
  return { title: 'Un tableau neuf', text: `${JOBS} missions ${HOUSE_BY_ID[game.orders.id].of}.${week.lost ? ` ${REGION_BY_ID[week.lost].town} a changé de bannière : ${HOUSE_BY_ID[week.by].name}.` : ''}` };
}
/** What a mission that finishes by itself says. */
export const jobNews = ({ mission, turned, house }) => ({ title: mission.name, text: turned ? `Fait. Une bannière de plus pour ${house.name.replace('Les', 'les')}.` : 'Fait.' });

export function ordersPages({ h, gauge }, game) {
  const { orders } = game, mine = orders.id && HOUSE_BY_ID[orders.id], rank = mine ? rankOf(game) : 0, next = mine && toNext(game), first = leader(game);
  const dot = one => h('span', { class: 'house-dot', style: `background:${one.color}`, 'aria-hidden': 'true' });
  const card = (title, side, lines, state = '') => h('div', { class: 'deed' + state }, h('div', { class: 'deed-title' }, h('strong', {}, title), h('span', { class: 'muted' }, side)), lines);
  const tale = mine && houseStep(game, mine.id);
  return [
    h('p', { class: 'muted' }, 'Trois maisons se partagent l’Auberge des Quatre, au Carrefour des Veilleurs, et se disputent une question : que faire de ce que Kovak a gardé ? On entre où l’on veut. On peut changer, une fois par semaine. On s’en souviendra.'),
    mine ? [
      card(mine.name, `« ${mine.motto} »`, [h('p', {}, mine.creed), h('p', { class: 'gold' }, `Rang ${rank} : ${mine.ranks[rank - 1]}`), waitingRank(game) ? h('p', { class: 'gold' }, `${mine.master} a quelque chose à vous dire.`) : null], ' done'),
      next ? gauge(`Rang ${rank + 1} : ${mine.ranks[rank]}`, next.have, next.to, 'xp') : h('p', { class: 'gold' }, 'Il n’y a plus de rang au-dessus.'),
      h('p', { class: 'muted' }, [...Object.entries(mine.traits).map(([at, trait]) => [Number(at), traitLines(trait).join(', ')]), [5, ITEMS[mine.suit.id].name]].sort((a, b) => a[0] - b[0]).map(([at, line], i) => [i ? ' · ' : '', h('span', { class: orders.told[mine.id] >= at ? 'trait' : '' }, `Rang ${at} : ${line}`)])),
      h('h3', {}, `La semaine — ${done(game)}/${orders.jobs.length || JOBS}`),
      orders.jobs.length ? h('div', { class: 'deeds' }, orders.jobs.map(job => { const one = jobOf(mine.id, job.id); return card((job.done ? '[x] ' : '[ ] ') + one.name, REGION_BY_ID[job.region].name, [h('p', {}, job.done ? one.done : one.text), job.done ? null : h('p', { class: 'gold' }, jobLine(game, job))], job.done ? ' done' : ''); })) : h('p', { class: 'muted' }, 'Le tableau est vide.'),
      h('h3', {}, 'Le récit de la maison'),
      card(HOUSE_TALES[mine.id].name, tale ? `${tale.step - 1}/${tale.of}` : 'Terminé', [h('p', {}, tale ? (tale.shut ? `La suite vient au rang ${tale.shut} : ${mine.ranks[tale.shut - 1]}.` : tale.quest.where) : 'On y repense, en fermant la porte.')], tale ? '' : ' done'),
    ] : null,
    h('h3', {}, 'Les bannières'),
    h('p', { class: 'muted' }, mine ? 'Une mission faite dans un village y monte vos couleurs. Chaque lundi, les autres en reprennent une.' : 'Chaque village penche pour une maison. Ceux qui y travaillent font tourner le vent.'),
    h('div', { class: 'deeds' }, HOUSES.map(one => { const held = townsOf(game, one.id); return card([dot(one), one.name], `${held}/${TOWN_IDS.length + 1}`, [one === mine ? null : h('p', {}, `« ${one.motto} » ${one.creed}`), orders.been.includes(one.id) && one !== mine ? h('p', { class: 'muted' }, `Vous y avez été : ${one.ranks[rankOf(game, one.id) - 1]}, rang ${rankOf(game, one.id)}.`) : null, first === one.id ? h('p', { class: 'gold' }, 'Ses couleurs flottent sur Clairval.') : null], one === mine ? ' done' : ''); })),
    mine ? h('p', { class: 'muted' }, COLOURS.map((one, i) => [i ? ' · ' : '', h('span', { class: townsOf(game, mine.id) >= one.towns ? 'trait' : '' }, `${one.towns} villages : ${traitLines(one.trait).join(', ')}`)])) : null,
    h('details', { class: 'chronicle' }, h('summary', {}, 'Village par village'), HOUSES.map(one => h('p', {}, dot(one), h('strong', {}, `${one.name}. `), TOWN_IDS.filter(id => ownerOf(game, id) === one.id).map(id => REGION_BY_ID[id].town).join(', ') || 'Aucun, pour l’instant.'))),
  ];
}
