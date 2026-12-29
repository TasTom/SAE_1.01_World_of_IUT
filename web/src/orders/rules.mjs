// What the traveller is to the three houses: rank, missions of the week, banners over the villages.
// Nothing here reads the clock: a week is the Monday of `game.almanac.date`. State: plain data, see newOrders().
import { WORLD } from '../world.mjs';
import { ALL_REGIONS, REGION_BY_ID } from '../campaign-content.mjs';
import { xpToNext } from '../progression.mjs';
import { grounds } from '../bounties.mjs';
import { HOUSES, HOUSE_IDS, HOUSE_BY_ID, RANKS, COLOURS } from './orders.mjs';

export const JOBS = 5, COUNTS = { carry: 1, bring: 5, fight: 4, pick: 4 };
export const ESTEEM = { job: 12, week: 20, quest: 30, contract: 4 };
export const newOrders = () => ({ id: null, esteem: { rendre: 0, garder: 0, souffle: 0 }, told: { rendre: 0, garder: 0, souffle: 0 }, been: [], moves: 0, since: 0, week: 0, jobs: [], kept: 0, weeks: 0, towns: {} });

const roll = (...of) => { let h = 2166136261; for (const v of of) { h = Math.imul(h ^ (v + 77), 16777619); h ^= h >>> 13; } h = Math.imul(h ^ (h >>> 15), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
/** The Monday of a day, both written as year, month, day: 20261230 gives 20261228. */
export function mondayOf(stamp) {
  if (!stamp) return 0;
  const day = new Date(Date.UTC(Math.floor(stamp / 10000), Math.floor(stamp / 100) % 100 - 1, stamp % 100)); day.setUTCDate(day.getUTCDate() - (day.getUTCDay() + 6) % 7);
  return day.getUTCFullYear() * 10000 + (day.getUTCMonth() + 1) * 100 + day.getUTCDate();
}

// --- Rank ----------------------------------------------------------------------------------------
export const rankOf = (game, id = game.orders?.id) => (id && game.orders.been.includes(id) ? RANKS.filter(n => n <= game.orders.esteem[id]).length : 0);
export const toNext = (game, id = game.orders.id) => { const rank = rankOf(game, id); return rank && rank < RANKS.length ? { from: RANKS[rank - 1], to: RANKS[rank], have: game.orders.esteem[id] } : null; };
/** A rank reached and not yet told by the master of the house. */
export const waitingRank = game => { const { id, told } = game.orders; return id && told[id] < rankOf(game) ? told[id] + 1 : 0; };
/** Whether a master is waiting to tell a rank. */
export const houseMark = (entity, game) => !!game && game.orders?.id === entity.house && waitingRank(game) > 0;
export function earn(game, amount, log) {
  const { id, esteem } = game.orders || {}; if (!id) return;
  const before = rankOf(game); esteem[id] = Math.min(9999, esteem[id] + amount);
  const now = rankOf(game), house = HOUSE_BY_ID[id];
  if (now > before) log(game, `${house.name} : rang ${now}, ${house.ranks[now - 1]}. ${house.master} vous attend.`);
}
export const orderTraits = game => {
  const { id } = game.orders || {}; if (!id) return [];
  const held = townsOf(game, id);
  return [...Object.entries(HOUSE_BY_ID[id].traits).filter(([rank]) => game.orders.told[id] >= Number(rank)).map(([, trait]) => trait), ...COLOURS.filter(one => held >= one.towns).map(one => one.trait)];
};

// --- The banners -----------------------------------------------------------------------------------
export const TOWN_IDS = ALL_REGIONS.map(region => region.id);
const FIRST = Object.fromEntries(TOWN_IDS.map((id, i) => [id, HOUSE_IDS[i % 3]]));
export const ownerOf = (game, region) => (region === 'village' ? leader(game) : game.orders.towns[region] || FIRST[region]);
const count = (game, id) => TOWN_IDS.filter(region => ownerOf(game, region) === id).length;
/** Clairval flies the colours of whoever has the most villages; the traveller's own on a tie. */
export const leader = game => [...HOUSE_IDS].sort((a, b) => count(game, b) - count(game, a) || (b === game.orders.id) - (a === game.orders.id))[0];
export const townsOf = (game, id) => count(game, id) + (leader(game) === id ? 1 : 0);

// --- The week -------------------------------------------------------------------------------------
export const jobOf = (house, id) => HOUSE_BY_ID[house].missions.find(one => one.id === id);
export const placeOf = area => { const land = area.replace(/^in-/, '').split(/[.-]/)[0]; return land === 'rift' ? null : Object.hasOwn(REGION_BY_ID, land) ? land : null; };
const landHere = game => (/^rift-/.test(game.area) ? game.campaign.expedition.region : WORLD[game.area]?.region || placeOf(game.area));
export function deal(game) {
  const { id, week } = game.orders; if (!id || !week) { game.orders.jobs = []; return; }
  const near = grounds(game).map(region => region.id), lands = near.length ? near : [TOWN_IDS[0]], salt = HOUSE_IDS.indexOf(id);
  const drawn = HOUSE_BY_ID[id].missions.map((one, i) => [one, roll(week, i, salt)]).sort((a, b) => a[1] - b[1]).slice(0, JOBS);
  game.orders.jobs = drawn.map(([one], slot) => ({ id: one.id, region: lands[(slot + Math.floor(roll(week, salt, 5) * lands.length)) % lands.length], have: 0, done: false }));
}
/** A new Monday, if it is one: fresh missions, and a village the others have taken back. `{ lost, by }` or null. */
export function turnWeek(game) {
  const orders = game.orders, week = mondayOf(game.almanac.date); if (!week || week === orders.week) return null;
  orders.week = week; deal(game);
  if (!orders.id) return { lost: null };
  const mine = TOWN_IDS.filter(region => orders.towns[region] === orders.id), lost = mine[Math.floor(roll(week, 9) * mine.length)] || null;
  if (!lost) return { lost };
  const others = HOUSE_IDS.filter(id => id !== orders.id), by = others[Math.floor(roll(week, 11) * 2)];
  orders.towns[lost] = by; return { lost, by };
}
export const weekDone = game => game.orders.jobs.length > 0 && game.orders.jobs.every(job => job.done);
export function progressOfJob(game, job) {
  const { kind } = jobOf(game.orders.id, job.id), of = COUNTS[kind];
  return { kind, of, have: job.done ? of : kind === 'bring' ? Math.min(of, game.bag[job.region + '.material'] || 0) : Math.min(of, job.have) };
}
/** What is to be done, and where. */
export function jobLine(game, job) {
  const region = REGION_BY_ID[job.region], { kind, have, of } = progressOfJob(game, job);
  return { carry: `À remettre à l'auberge. Village : ${region.town}.`, bring: `${of} x ${region.material}, à remettre à l'auberge. Village : ${region.town}.`, fight: `${of} combats à gagner. Région : ${region.name}.`, pick: `${of} récoltes à faire, où vous voulez. Pour : ${region.town}.` }[kind] + (kind === 'carry' ? '' : ` (${have}/${of})`);
}
export const jobPay = game => ({ xp: Math.round(xpToNext(game.player.level) * 0.06), gold: Math.round((20 + game.player.level * 5) * 1.1) });
export const questPay = (game, quest) => ({ xp: Math.round(xpToNext(game.player.level) * 0.14), gold: Math.round((quest.reward?.gold ?? 100) * (1 + game.player.level / 12)) });
/** A fight won, or something picked. */
export function tallyOrder(game, kind) {
  const { id, jobs } = game.orders || {}; if (!id) return;
  for (const job of jobs) if (!job.done && jobOf(id, job.id).kind === kind && (kind === 'pick' || landHere(game) === job.region)) { job.have++; if (kind === 'pick') break; }
}
/** Missions that wait at the inn of this village. */
export const jobsHere = game => { const land = placeOf(game.area); return (game.orders?.jobs || []).filter(job => !job.done && job.region === land && ['carry', 'bring'].includes(jobOf(game.orders.id, job.id).kind)); };
export function finishJob(game, job, { log, gainXp, add }) {
  const orders = game.orders, house = HOUSE_BY_ID[orders.id], mission = jobOf(orders.id, job.id), pay = jobPay(game), turned = ownerOf(game, job.region) !== orders.id;
  if (mission.kind === 'bring') game.bag[job.region + '.material'] -= COUNTS.bring;
  Object.assign(job, { done: true, have: COUNTS[mission.kind] }); orders.kept++; orders.towns[job.region] = orders.id;
  game.player.gold += pay.gold; gainXp(game, pay.xp, true);
  log(game, `${house.name} : ${mission.name}. +${pay.xp} expérience, +${pay.gold} or.${turned ? ` Leur bannière flotte sur ${REGION_BY_ID[job.region].town}.` : ''}`);
  earn(game, ESTEEM.job, log);
  const full = weekDone(game);
  if (full) { orders.weeks++; add(game, 'elixir', 2); log(game, `La semaine est faite : +2 élixirs, et on parle de vous ${house.at}.`); earn(game, ESTEEM.week, log); }
  return { house, mission, pay, turned, full };
}
/** Between two actions: missions that finish by themselves. Returns what has just been done. */
export const settleOrders = (game, api) => (game.orders?.id ? game.orders.jobs.filter(job => !job.done && ['fight', 'pick'].includes(jobOf(game.orders.id, job.id).kind) && job.have >= COUNTS[jobOf(game.orders.id, job.id).kind]).map(job => finishJob(game, job, api)) : []);

// --- Coming and going -------------------------------------------------------------------------------
export const mayMove = game => !game.orders.id || !game.orders.week || game.orders.week !== game.orders.since;
export function join(game, id) {
  const orders = game.orders; if (orders.id === id || !mayMove(game)) return null;
  const from = orders.id, back = orders.been.includes(id);
  if (!orders.week) orders.week = mondayOf(game.almanac.date);
  if (from) orders.moves++;
  if (!back) { orders.been.push(id); orders.told[id] = 1; }
  Object.assign(orders, { id, since: orders.week }); deal(game);
  return { from, back };
}

/** For quests that belong to a house (`order: { id, rank }`) or wait for any of several (`oneOf`). */
export const orderOpen = (game, quest) => (!quest.order?.id || !!game?.townQuests?.completed.includes(quest.id) || game?.orders?.id === quest.order.id && rankOf(game) >= quest.order.rank)
  && (!quest.oneOf || quest.oneOf.some(id => game?.townQuests?.completed.includes(id)));

export function validateOrders(raw, requireValue) {
  if (raw === undefined) return newOrders();
  const whole = (value, max) => Number.isSafeInteger(value) && value >= 0 && value <= max, plain = value => !!value && typeof value === 'object' && !Array.isArray(value), ids = list => Array.isArray(list) && new Set(list).size === list.length;
  const each = (table, max) => plain(table) && Object.keys(table).length === 3 && HOUSE_IDS.every(id => whole(table[id], max)), day = n => n === 0 || whole(n, 99991231) && mondayOf(n) === n;
  requireValue(plain(raw) && (raw.id === null || HOUSE_IDS.includes(raw.id)) && each(raw.esteem, 9999) && each(raw.told, RANKS.length) && whole(raw.moves, 100000) && day(raw.week) && day(raw.since) && whole(raw.kept, 1000000) && whole(raw.weeks, 100000), 'Confréries invalides.');
  requireValue(ids(raw.been) && raw.been.every(id => HOUSE_IDS.includes(id)) && (raw.id === null ? !raw.been.length : raw.been.includes(raw.id)) && HOUSE_IDS.every(id => (raw.been.includes(id) ? raw.told[id] >= 1 && raw.told[id] <= RANKS.filter(n => n <= raw.esteem[id]).length : !raw.told[id] && !raw.esteem[id])), 'Confréries invalides.');
  requireValue(plain(raw.towns) && Object.entries(raw.towns).every(([region, id]) => Object.hasOwn(REGION_BY_ID, region) && HOUSE_IDS.includes(id)), 'Bannières invalides.');
  requireValue(Array.isArray(raw.jobs) && [0, JOBS].includes(raw.jobs.length) && (raw.id !== null || !raw.jobs.length) && new Set(raw.jobs.map(job => job?.id)).size === raw.jobs.length
    && raw.jobs.every(job => plain(job) && !!jobOf(raw.id, job.id) && Object.hasOwn(REGION_BY_ID, job.region) && whole(job.have, 1000000) && typeof job.done === 'boolean'), 'Missions invalides.');
  return { id: raw.id, esteem: { ...raw.esteem }, told: { ...raw.told }, been: [...raw.been], moves: raw.moves, since: raw.since, week: raw.week, jobs: raw.jobs.map(({ id, region, have, done }) => ({ id, region, have, done })), kept: raw.kept, weeks: raw.weeks, towns: { ...raw.towns } };
}
