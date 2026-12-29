// The houses in the game: the masters, the board, the inns where a mission ends, the banners.
// Same contract as campaign.mjs: null means "not mine".
import { ITEMS } from '../world.mjs';
import { REGION_BY_ID } from '../campaign-content.mjs';
import { traitLines, forgedPower } from '../gear.mjs';
import { suitRank } from '../almanac/rules.mjs';
import { HOUSES, HOUSE_BY_ID, RANKS, TALK, FELLOWS, DRESSED } from './orders.mjs';
import { rankOf, toNext, waitingRank, orderTraits, ownerOf, townsOf, jobOf, jobLine, jobsHere, jobPay, progressOfJob, finishJob, weekDone, mayMove, join, COUNTS, ESTEEM } from './rules.mjs';

const spaced = n => String(n).replace(/\B(?=(\d{3})+$)/g, ' ');
const low = name => name[0].toLowerCase() + name.slice(1);
/** "Rang 3 sur 10, Semelle neuve. Estime : 52, le rang suivant à 75." */
export const rankLine = (game, id = game.orders.id) => { const rank = rankOf(game, id), next = toNext(game, id); return `Rang ${rank} sur ${RANKS.length}, ${HOUSE_BY_ID[id].ranks[rank - 1]}. Estime : ${game.orders.esteem[id]}${next ? `, le rang suivant à ${next.to}` : ''}.`; };

/** What a master or a fellow says on top of their own words, and what one may answer. */
export function orderTalk(game, e) {
  if (!e.house) return { lines: [], choices: [] };
  const id = e.house, house = HOUSE_BY_ID[id], say = TALK[id], orders = game.orders, here = orders.id === id, was = orders.been.includes(id), worn = HOUSES.find(one => one.suit.id === game.player.armor);
  const dressed = worn && worn.id !== id ? [DRESSED[worn.id]] : [];
  if (!e.master) return { lines: [...dressed, FELLOWS[id][here ? 'member' : was ? 'ex' : orders.id ? 'rival' : 'none']], choices: [] };
  const lines = [...dressed], choices = [], rank = waitingRank(game);
  if (here) {
    lines.push(weekDone(game) ? say.full : say.member, rankLine(game));
    if (rank) choices.push({ label: `On vous attendait : rang ${rank}, ${low(house.ranks[rank - 1])}`, action: 'order-rank', house: id });
    choices.push({ label: 'Les missions de la semaine', action: 'order-board', house: id });
  } else {
    lines.push(orders.moves >= 2 && orders.id ? say.often : was ? say.ex : orders.id ? say.rival[orders.id] : say.new);
    if (was) lines.push(rankLine(game, id));
    if (mayMove(game)) choices.push({ label: orders.id ? `Quitter ${low(HOUSE_BY_ID[orders.id].name)} pour ${low(house.name)}` : say.join, action: 'order-join', house: id });
    else lines.push('On ne change pas de maison deux fois la même semaine. C\'est la seule règle sur laquelle les trois sont d\'accord.');
  }
  return { lines, choices };
}

function board(game, id, told = []) {
  const house = HOUSE_BY_ID[id], orders = game.orders;
  const lines = orders.id !== id ? [`"${house.motto}"`, house.creed, 'Le reste est pour ceux de la maison. On peut lire quand même, mais on se sent regardé.']
    : !orders.jobs.length ? ['Le tableau est vide. Il faudrait savoir quel jour on est.']
      : [...orders.jobs.map(job => { const one = jobOf(id, job.id); return `${job.done ? '[x]' : '[ ]'} ${one.name}. ${job.done ? 'C\'est fait.' : `${one.text} ${jobLine(game, job)}`}`; }),
        weekDone(game) ? 'La semaine est faite. Le tableau sera neuf lundi.' : `Chaque mission : +${spaced(jobPay(game).xp)} expérience, +${spaced(jobPay(game).gold)} or, +${ESTEEM.job} estime. Les cinq : +${ESTEEM.week} estime, +2 ${ITEMS.elixir.name}. Un tableau neuf chaque lundi.`];
  Object.assign(game.ui, { kind: 'dialog', title: 'Le tableau ' + house.of, text: [...told, ...lines], choices: [] });
}
const GIFTS = { 3: { item: 'elixir', count: 3 }, 7: { gold: 25 }, 9: { gold: 60 } };
function promote(game, id, { log, add }) {
  const rank = waitingRank(game), house = HOUSE_BY_ID[id]; if (!rank || game.orders.id !== id) return false;
  game.orders.told[id] = rank;
  const got = [], trait = house.traits[rank], gift = GIFTS[rank];
  if (trait) got.push(`Tant que vous êtes de la maison : ${traitLines(trait).join('. ')}.`);
  if (gift?.item) { add(game, gift.item, gift.count); got.push(`+${gift.count} ${ITEMS[gift.item].name}.`); }
  if (gift?.gold) { const gold = gift.gold * (10 + game.player.level); game.player.gold += gold; got.push(`+${spaced(gold)} or.`); }
  if (rank === 5) { const { suit } = house, strong = suitRank(game); add(game, suit.id); game.tempers[suit.id] = Math.max(strong, game.tempers[suit.id] || 0); got.push(`${suit.name}. ${suit.text}`, `Défense +${forgedPower('armor', strong)}. ${traitLines(suit.trait).join('. ')}. À porter depuis votre sac [I].`); }
  log(game, `${house.name} : ${house.ranks[rank - 1]}, rang ${rank}.`);
  const next = waitingRank(game);
  Object.assign(game.ui, { title: `Rang ${rank} : ${house.ranks[rank - 1]}`, text: [house.said[rank], ...got, rankLine(game)], choices: next ? [{ label: `Et ce n'est pas tout : rang ${next}`, action: 'order-rank', house: id }] : [] });
  return true;
}

export function orderInteract(game, e, { open }) {
  if (e.board) { open(game, 'dialog', e.name, [], 'elder'); board(game, e.board); return true; }
  if (!e.banner) return null;
  const id = ownerOf(game, e.banner), house = HOUSE_BY_ID[id], mine = game.orders.id === id, home = e.banner === 'village';
  open(game, 'dialog', `La bannière ${house.of}`, [`Une grande toile, et dessus, ${house.sign}. En dessous : "${house.motto}"`,
    home ? 'Clairval porte les couleurs de qui a le plus de villages. On vote en regardant par la fenêtre.' : mine ? 'C\'est votre maison. Quelqu\'un a mis un pot de fleurs au pied du mât.' : `${REGION_BY_ID[e.banner].town} penche pour eux, en ce moment. Une mission faite ici, et le vent tourne.`,
    ...(game.orders.id ? [] : ['En bas, brodé en petit : "On nous trouve à l\'Auberge des Quatre, au Carrefour des Veilleurs."']),
    `Villages : ${HOUSES.map(one => `${low(one.name)} ${townsOf(game, one.id)}`).join(', ')}.`], 'elder');
  return true;
}
/** At the counter of an inn: what was carried here for the house. */
export const orderOptions = game => jobsHere(game).map(job => { const one = jobOf(game.orders.id, job.id), { have, of } = progressOfJob(game, job); return { label: one.kind === 'carry' ? `Mission : ${low(one.name)}` : `Mission : ${low(one.name)} / ${have} sur ${of} ${ITEMS[job.region + '.material'].name}`, action: 'order-give', job: job.id }; });
export function orderChoose(game, option, api) {
  if (option.action === 'order-board') { board(game, option.house); return true; }
  if (option.action === 'order-rank') return promote(game, option.house, api);
  if (option.action === 'order-join') {
    const came = join(game, option.house); if (!came) return false;
    const say = TALK[option.house], house = HOUSE_BY_ID[option.house];
    api.log(game, `Vous êtes ${house.at}.`);
    game.ui.text = [...(came.back ? say.back : came.from ? say.moved[came.from] : say.joined), `${house.creed}`, rankLine(game), 'Cinq missions par semaine, au tableau. Les contrats d\'auberge comptent un peu aussi.'];
    game.ui.choices = [{ label: 'Les missions de la semaine', action: 'order-board', house: house.id }];
    return true;
  }
  if (option.action !== 'order-give') return null;
  const job = jobsHere(game).find(one => one.id === option.job); if (!job) return false;
  const { have, of, kind } = progressOfJob(game, job);
  if (kind === 'bring' && have < of) { game.ui.text = [`Il en faut ${of}. Vous en avez ${have}.`, jobLine(game, job)]; return false; }
  if (kind === 'carry') job.have = COUNTS.carry;
  const { house, mission, pay, turned, full } = finishJob(game, job, api);
  game.ui.title = mission.name; game.ui.choices = orderOptions(game);
  game.ui.text = [mission.done, ...(turned ? [`Dehors, on décroche une bannière et on en monte une autre. ${house.name} ont ${REGION_BY_ID[job.region].town}.`] : []), `+${spaced(pay.xp)} expérience, +${spaced(pay.gold)} or, +${ESTEEM.job} estime.`, ...(full ? ['Et voilà la semaine faite.'] : [])];
  return true;
}
export { orderTraits };
