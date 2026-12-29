// What the almanac remembers, and what a day asks and gives back. Nothing here reads the clock:
// the interface calls `dawn` with the date, so the rules and the tests stay the same every day.
import { ALL_REGIONS } from '../campaign-content.mjs';
import { regionBand } from '../region-balance.mjs';
import { xpToNext } from '../progression.mjs';
import { COUNTRIES, COUNTRY_BY_ID } from '../trades.mjs';
import { DAYS, YEAR, stamp, isStamp, dayAt, seasonAt, season, today } from './calendar.mjs';
import { FEASTS, FEAST_BY_ID } from './feasts.mjs';
import { turnWeek } from '../orders/rules.mjs';

export const newAlmanac = () => ({ date: 0, land: 'valombre', from: 0, fights: 0, picks: 0, honoured: 0, late: 0, pages: [], feasts: {}, ends: {} });

// One of the three countries walked whose level is nearest: never something out of reach.
function landFor(game, index) {
  const known = COUNTRIES.filter(land => land.id === 'valombre' || game.visited.includes(land.wild)).map(land => ({ land, gap: Math.abs((land.rank ? regionBand(land.rank).from : 1) - game.player.level) }));
  const near = known.sort((a, b) => a.gap - b.gap).slice(0, 3);
  return near[index % near.length].land.id;
}
/** A new day, if it is one: `{ day, feast }` to tell, or null. */
export function dawn(game, date) {
  const now = stamp(date), book = game.almanac;
  if (book.date === now) return null;
  const before = seasonAt(book.date), day = dayAt(now), feast = seasonAt(now);
  Object.assign(book, { date: now, land: landFor(game, day.index), from: game.steps, fights: 0, picks: 0 });
  return { day, feast: feast && feast !== before ? FEAST_BY_ID[feast] : null, week: game.orders ? turnWeek(game) : null };
}
export const tally = (game, what) => { if (game.almanac?.date) game.almanac[what]++; };

export const honoured = game => game.almanac.honoured === game.almanac.date && game.almanac.date > 0;
// The last page missed, however long ago. One a day may be caught up with, for half as much again.
export function lateDay(game) {
  const now = today(game); if (!now || game.almanac.late === game.almanac.date) return null;
  const kept = new Set(game.almanac.pages);
  for (let back = 1; back < YEAR; back++) { const day = DAYS[(now.index - back + YEAR) % YEAR]; if (!kept.has(day.index)) return day; }
  return null;
}
export const LATE_COUNT = 6;
/** What is asked: { say, item, count, have, ready }. A late day only ever wants things of the country. */
export function wanted(game, late = false) {
  const book = game.almanac, wish = late ? { count: LATE_COUNT, say: 'Quelque chose du pays', bring: 'material' } : today(game).wish, { count, say } = wish;
  if (wish.bring === 'material') { const item = COUNTRY_BY_ID[book.land].material; return fill({ say, item, count, have: game.bag[item] || 0 }); }
  if (wish.bring === 'tonic') return fill({ say, item: 'tonic', count, have: (game.bag.tonic || 0) + (game.bag.elixir || 0) });
  if (wish.bring === 'gold') return fill({ say, gold: true, count: 15 + game.player.level * 3, have: game.player.gold });
  return fill({ say, count, have: wish.deed === 'walk' ? game.steps - book.from : book[wish.deed] });
}
const fill = want => ({ ...want, have: Math.min(want.have, want.count), ready: want.have >= want.count });
export const thanksOf = (game, late = false) => ({ xp: Math.round(xpToNext(game.player.level) * (late ? 0.05 : 0.1)), gold: late ? 0 : Math.round((20 + game.player.level * 5) * 1.5) });

/** Gives what is asked and turns the page. Returns { day, pay, first, reached } or null. */
export function honour(game, late, { add, gainXp }) {
  const book = game.almanac, day = late ? lateDay(game) : today(game);
  if (!day || (!late && honoured(game))) return null;
  const want = wanted(game, late); if (!want.ready) return null;
  if (want.gold) game.player.gold -= want.count;
  else if (want.item === 'tonic') { const light = Math.min(game.bag.tonic || 0, want.count); if (light) game.bag.tonic -= light; if (want.count > light) game.bag.elixir -= want.count - light; }
  else if (want.item) game.bag[want.item] -= want.count;
  const first = !book.pages.includes(day.index), pay = thanksOf(game, late);
  if (first) book.pages.push(day.index);
  book[late ? 'late' : 'honoured'] = book.date;
  game.player.gold += pay.gold; if (!late) add(game, 'elixir'); gainXp(game, pay.xp, true);
  return { day, pay, first, reached: first ? MILESTONES.find(one => one.pages === book.pages.length) || null : null };
}

// A year kept, little by little: these stay for good, like a title.
export const MILESTONES = [
  { pages: 7, name: 'Une semaine entière', trait: { flask: 0.04 }, text: 'Sept jours qui se tiennent par la main. Madame Quantième les a cousus ensemble.' },
  { pages: 30, name: 'Un mois sans trou', trait: { gold: 0.06 }, text: 'Trente pages. Posées sur la table, elles restent ouvertes toutes seules.' },
  { pages: 90, name: 'Une saison', trait: { attack: 0.03, magic: 0.03 }, text: 'On voit la neige fondre, d\'une page à l\'autre, en les faisant défiler avec le pouce.' },
  { pages: 180, name: 'La moitié de l\'année', trait: { armor: 0.04 }, text: 'Le livre est lourd d\'un côté. Il penche vers ce qui a été vécu.' },
  { pages: YEAR, name: 'Une année à quelqu\'un', trait: { luck: 0.03, after: 0.05 }, text: 'Il ne manque aucun jour. Même le jour en trop est là, dans l\'escalier, avec les autres.' },
];
/** What the day and the pages kept give, counted with what is worn. */
export const almanacTraits = game => (game.almanac ? [today(game)?.gift.trait, ...MILESTONES.filter(one => game.almanac.pages.length >= one.pages).map(one => one.trait)].filter(Boolean) : []);

// --- The feasts ---------------------------------------------------------------------------------
export const feastStep = (game, feast) => game.almanac.feasts[feast.id] || 0;
export const feastDone = (game, feast) => feastStep(game, feast) >= feast.steps.length;
export const feastNow = game => FEAST_BY_ID[season(game)] || null;
/** What a feast says to do next, while it lasts. */
export const feastNext = game => { const feast = feastNow(game); return feast && !feastDone(game, feast) ? { feast, step: feastStep(game, feast), go: feast.steps[feastStep(game, feast)].go } : null; };
export const feastPay = (game, last) => ({ xp: Math.round(xpToNext(game.player.level) * (last ? 0.3 : 0.04)), gold: last ? (20 + game.player.level * 5) * 6 : 0 });
// The suit is cut to the measure of the traveller: as strong as the workshops of their level make them.
export const suitRank = game => Math.max(1, ...ALL_REGIONS.filter(region => regionBand(region.rank).from <= game.player.level).map(region => region.rank));
/** '!' above whoever is waiting for the traveller. */
export function almanacMark(entity, game) {
  if (!game?.almanac?.date) return null;
  if (entity.almanac === 'keeper') return honoured(game) ? null : '!';
  const next = feastNext(game); return next && next.feast.id === entity.feast && next.feast.steps[next.step].at === entity.key ? '!' : null;
}

export function validateAlmanac(raw, steps, requireValue) {
  if (raw === undefined) return newAlmanac();
  const whole = (value, max) => Number.isSafeInteger(value) && value >= 0 && value <= max, plain = value => !!value && typeof value === 'object' && !Array.isArray(value), when = n => n === 0 || isStamp(n);
  requireValue(plain(raw) && when(raw.date) && when(raw.honoured) && when(raw.late) && Object.hasOwn(COUNTRY_BY_ID, raw.land) && whole(raw.from, steps) && whole(raw.fights, 1000000) && whole(raw.picks, 1000000), 'Almanach invalide.');
  requireValue(Array.isArray(raw.pages) && raw.pages.length <= YEAR && new Set(raw.pages).size === raw.pages.length && raw.pages.every(index => whole(index, YEAR - 1)), 'Pages de l\'almanach invalides.');
  requireValue(plain(raw.feasts) && plain(raw.ends) && Object.entries(raw.feasts).every(([id, step]) => Object.hasOwn(FEAST_BY_ID, id) && whole(step, FEAST_BY_ID[id].steps.length)), 'Fêtes invalides.');
  requireValue(FEASTS.every(feast => { const over = raw.feasts[feast.id] === feast.steps.length, chosen = raw.ends[feast.id]; return over ? whole(chosen, feast.steps.at(-1).ends.length - 1) : chosen === undefined; }) && Object.keys(raw.ends).every(id => Object.hasOwn(FEAST_BY_ID, id)), 'Fêtes invalides.');
  return { date: raw.date, land: raw.land, from: raw.from, fights: raw.fights, picks: raw.picks, honoured: raw.honoured, late: raw.late, pages: [...raw.pages], feasts: { ...raw.feasts }, ends: { ...raw.ends } };
}
