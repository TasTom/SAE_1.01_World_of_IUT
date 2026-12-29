// The trades in the game: gathering on the way, the orders and the pieces of a workshop.
// Same contract as campaign.mjs: null means "not mine".
import { ITEMS } from './world.mjs';
import { traitLines } from './gear.mjs';
import { SET_OF } from './sets.mjs';
import { given } from './almanac/calendar.mjs';
import { tally } from './almanac/rules.mjs';
import { tallyOrder } from './orders/rules.mjs';
import { TRADES, TRADE_BY_ID, TRADE_MAX, MAKERS, COUNTRY_BY_ID, WORTH, ORDER_COST, BATCH, tradeLevel, tradeState, lessonOf, topAt, pickOf, orderPay, orderText, batchOf, madeAt, madeFor, lacking, PIECES, isResting } from './trades.mjs';

const names = cost => Object.entries(cost).map(([item, count]) => `${count} ${ITEMS[item].name}`).join(', ');
const spend = (game, cost) => { for (const [item, count] of Object.entries(cost)) game.bag[item] -= count; };

// The hand learns. Returns what there is to say about it, or an empty text.
export function practice(game, id, kind, rank, log) {
  const before = tradeLevel(game, id), gain = lessonOf(game.trades.xp[id], Math.round(WORTH[kind](rank) * (1 + given(game, 'craft'))), rank);
  if (gain <= 0) return '';
  game.trades.xp[id] += gain;
  const level = tradeLevel(game, id), trade = TRADE_BY_ID[id];
  if (level > before) { log(game, `${trade.name} : niveau ${level}${level === TRADE_MAX ? '. Il n\'y a plus personne à qui demander' : ''}.`); return `${trade.name} : +${gain}, niveau ${level}.`; }
  const { now, next } = tradeState(game, id); return `${trade.name} : +${gain} (${now} sur ${next}).`;
}

export const canPick = (game, e) => tradeLevel(game, e.trade) >= e.need;
export function tradeInteract(game, e, { log, add }) {
  if (e.type !== 'crop') return null;
  if (isResting(game, e.id)) return false;
  const trade = TRADE_BY_ID[e.trade], level = tradeLevel(game, e.trade);
  if (level < e.need) { log(game, `${e.name} : il faudrait ${trade.name} ${e.need}. Vous en êtes à ${level}.`); return false; }
  const count = pickOf(level, e.fine) + given(game, 'pick'), { rank } = COUNTRY_BY_ID[e.land];
  add(game, e.item, count); game.trades.picked[e.id] = game.steps; tally(game, 'picks'); tallyOrder(game, 'pick');
  const told = practice(game, e.trade, e.fine ? 'fine' : 'common', rank, log);
  // A new level has just been said, on a line of its own.
  log(game, `+${count} ${ITEMS[e.item].name}.${told && !/niveau/.test(told) ? ' ' + told : ''}`);
  return true;
}

const levels = game => 'Vos métiers : ' + TRADES.map(trade => `${trade.name} ${tradeLevel(game, trade.id)}`).join(', ') + '.';
// Orders are for learning: who knows more than the country is thanked, and left alone.
export const canOrder = (game, land, trade) => tradeLevel(game, trade) < topAt(land.rank);
const ordersOf = (game, land, makers) => makers.filter(trade => canOrder(game, land, trade.id)).map(trade => { const item = land.id === 'valombre' && trade.id !== 'alchimie' ? land.fine.id : land.material;
  return { label: `Commande ${/^A/.test(trade.name) ? 'd\'' : 'de '}${trade.name.toLowerCase()} / +${orderPay(game, land)} or`, action: 'trade-order', trade: trade.id, land: land.id, item }; });
const pieceLabel = (game, piece) => piece.master ? `Chef-d'œuvre : ${ITEMS[piece.item].name} / ${TRADE_BY_ID[piece.trade].name} ${piece.need}` : `${ITEMS[piece.item].name} / ${names(piece.cost)} / ${priceOf(game, piece)} or / ${TRADE_BY_ID[piece.trade].name} ${piece.need}`;
// A masterpiece is paid in full: nothing is spared on it.
export const priceOf = (game, piece) => (piece.master ? piece.gold : madeFor(piece.gold, tradeLevel(game, piece.trade)));
function stock(game, land, makers) {
  const item = land.rank || makers[0].id === 'alchimie' ? land.material : land.fine.id, held = Object.entries({ [item]: 0, ...(land.rank ? { [land.fine.id]: 0 } : {}) }).map(([id]) => `${ITEMS[id].name} (${game.bag[id] || 0})`);
  const learned = makers.filter(trade => !canOrder(game, land, trade.id)).map(trade => trade.name);
  return `${learned.length < makers.length ? `Une commande demande ${ORDER_COST} ${ITEMS[item].name}. ` : ''}${learned.length ? `On n'a plus rien à vous apprendre ici : ${learned.join(', ')}. ` : ''}Dans votre sac : ${held.join(', ')}.`;
}
function counter(game, land, makers, { open }, told = []) {
  const batch = batchOf(land), pieces = land.rank ? madeAt(land.id).filter(piece => !game.bag[piece.item]) : [];
  open(game, 'shop', `L'établi ${land.rank ? 'de l\'atelier' : 'd\'Orren'}`, [...(told.length ? told : ['"Il y a toujours quelque chose à faire. Prenez un tablier."', 'Une commande apprend le métier et paie un peu. Une pièce se garde.']), stock(game, land, makers), levels(game)], 'smith', [
    ...ordersOf(game, land, makers),
    ...(land.rank ? [{ label: `Une fournée de ${BATCH} élixirs / ${names(batch.cost)} / Alchimie ${batch.need}`, action: 'trade-batch', land: land.id }] : []),
    ...pieces.map(piece => ({ label: pieceLabel(game, piece), action: 'trade-piece', item: piece.item })),
  ]);
}
export const benchChoice = land => ({ label: 'Passer à l\'établi : commandes et pièces de métier', action: 'trade-bench', land });
const SMITHS = MAKERS.filter(trade => trade.id !== 'alchimie');

export function tradeChoose(game, option, api) {
  if (!String(option.action).startsWith('trade-')) return null;
  const { add, log } = api, land = COUNTRY_BY_ID[option.land || PIECES[option.item]?.region]; if (!land) return false;
  const makers = option.lys ? [TRADE_BY_ID.alchimie] : land.rank ? MAKERS : SMITHS;
  if (option.action === 'trade-bench') { counter(game, land, makers, api); return true; }
  if (option.action === 'trade-order') {
    if (!canOrder(game, land, option.trade)) { game.ui.text = ['Vous en savez désormais plus que ce pays. Il y a d\'autres ateliers, plus loin.']; return false; }
    if ((game.bag[option.item] || 0) < ORDER_COST) { game.ui.text = [`Il en faudrait ${ORDER_COST}. Vous avez : ${game.bag[option.item] || 0} ${ITEMS[option.item].name}.`, levels(game)]; return false; }
    const pay = orderPay(game, land); game.bag[option.item] -= ORDER_COST; game.player.gold += pay;
    const told = practice(game, option.trade, 'order', land.rank, log);
    if (option.lys) { game.ui.text = [`Lys commande ${orderText('alchimie')}. +${pay} or.`, told]; return true; }
    counter(game, land, makers, api, [`On vous demande ${orderText(option.trade)}. C'est fait, et c'est bien fait. +${pay} or.`, told]);
    return true;
  }
  const recipe = option.action === 'trade-batch' ? batchOf(land) : PIECES[option.item]; if (!recipe) return false;
  const trade = TRADE_BY_ID[recipe.trade], level = tradeLevel(game, recipe.trade), gold = priceOf(game, recipe);
  if (option.item && game.bag[option.item]) { game.ui.text = ['Vous possédez déjà cette pièce.']; return false; }
  if (level < recipe.need) { game.ui.text = [`Cela demande ${trade.name} ${recipe.need}. Vous en êtes à ${level}.`, recipe.master ? 'Il y faudra aussi : ' + names(recipe.cost) + '.' : 'Les commandes sont là pour apprendre.']; return false; }
  const short = lacking(game, recipe);
  if (short.length) { game.ui.text = ['Il manque encore : ' + short.map(([item, count]) => `${ITEMS[item].name} (${game.bag[item] || 0} sur ${count})`).join(', ') + '.', levels(game)]; return false; }
  if (game.player.gold < gold) { game.ui.text = [`Il vous manque de l'or : ${gold} sont demandés.`]; return false; }
  spend(game, recipe.cost); game.player.gold -= gold;
  if (option.action === 'trade-batch') {
    add(game, 'elixir', BATCH); const told = practice(game, 'alchimie', 'order', land.rank, log);
    counter(game, land, makers, api, [`+${BATCH} ${ITEMS.elixir.name}. Cela sent la lessive et le courage.`, told]); return true;
  }
  const item = ITEMS[option.item]; add(game, option.item); const told = practice(game, recipe.trade, 'piece', recipe.rank, log);
  log(game, `${recipe.master ? 'Chef-d\'œuvre' : 'Fait main'} : ${item.name}.`);
  counter(game, land, makers, api, [`${item.name}. ${item.text}`, traitLines(item.trait).join('. ') + '.', ...(SET_OF[option.item] ? [`Panoplie : ${SET_OF[option.item].name}.`] : []), told, 'À porter depuis votre sac [I].'].filter(Boolean));
  return true;
}
