// The contract board of every inn: three jobs sized to the traveller, taken when
// one likes, paid the moment they are done. Clearing a board brings the next one.
// The state is plain data kept by the save; see docs/PROGRESSION.md.
import { WORLD, ITEMS } from './world.mjs';
import { REGION_BY_ID, ALL_REGIONS } from './campaign-content.mjs';
import { regionBand } from './region-balance.mjs';
import { xpToNext } from './progression.mjs';
import { given } from './almanac/calendar.mjs';
import { earn, ESTEEM } from './orders/rules.mjs';

export const BOARD = 3, KINDS = ['hunt', 'pack', 'delve', 'supply'];
export const newBounties = () => ({ board: 0, total: 0, offers: [] });
const roll = (board, slot, salt) => { let h = Math.imul(board * 31 + slot * 7 + salt, 2654435761); h = Math.imul(h ^ (h >>> 15), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };

const TITLES = ['l\'Ancien', 'Sans-sommeil', 'la Rouille', 'Deux-fois-ne', 'le Têtu', 'Mange-feu', 'la Dernière', 'Personne', 'Vieille-dent', 'le Remords'];
const NAMES = ['Grisou', 'Marcaille', 'Orbe', 'Tenaille', 'Vesper', 'Brume', 'Cardon', 'Ulm', 'Ronge', 'Salpetre', 'Fauve', 'Ivraie'];
const ASKS = ['Il a mangé l\'enseigne de l\'auberge. L\'enseigne.', 'Le facteur ne passe plus. Les factures non plus, mais enfin.', 'On a promis aux petits que quelqu\'un s\'en occupait.', 'Un voisin dit qu\'il est gentil. Le voisin a un pansement.', 'Rien d\'urgent. Hier non plus, ce n\'était pas urgent.', 'On paie d\'avance le respect, et l\'or après.'];

// Where work may be found: places already walked, the nearest in level first.
export function grounds(game) {
  const known = ALL_REGIONS.filter(region => game.visited.includes(region.id + '.wild')).sort((a, b) => Math.abs(regionBand(a.rank).from - game.player.level) - Math.abs(regionBand(b.rank).from - game.player.level));
  return known.slice(0, 4);
}
export const boardOpen = game => grounds(game).length > 0;
export function refreshBoard(game) {
  const places = grounds(game), board = game.bounties.board + 1;
  if (!places.length) return false;
  const first = Math.floor(roll(board, 0, 5) * KINDS.length);
  game.bounties.board = board;
  game.bounties.offers = Array.from({ length: BOARD }, (_, slot) => ({ kind: KINDS[(first + slot) % KINDS.length], region: places[Math.floor(roll(board, slot, 1) * places.length)].id,
    level: Math.min(200, Math.max(regionBand(places[0].rank).from, game.player.level)), state: 'open', slain: [], from: 0 }));
  return true;
}
export const nameOf = (board, slot) => NAMES[Math.floor(roll(board, slot, 11) * NAMES.length)] + ' ' + TITLES[Math.floor(roll(board, slot, 12) * TITLES.length)];
export const askOf = (board, slot) => ASKS[(Math.floor(roll(board, 0, 13) * ASKS.length) + slot) % ASKS.length];
const spaced = n => String(n).replace(/\B(?=(\d{3})+$)/g, ' ');
const PACK = 4, SUPPLY = 6;
export const countOf = kind => ({ hunt: 1, pack: PACK, delve: 1, supply: SUPPLY })[kind];
export const payOf = ({ kind, level }) => ({ xp: Math.round(xpToNext(level) * { hunt: 0.14, pack: 0.12, delve: 0.16, supply: 0.07 }[kind]), gold: Math.round((20 + level * 5) * { hunt: 1.3, pack: 1.1, delve: 1.4, supply: 1.2 }[kind]) });

// Some days, a word given is worth a little more.
const payToday = (game, offer) => { const { xp, gold } = payOf(offer), more = 1 + given(game, 'pay'); return { xp: Math.round(xp * more), gold: Math.round(gold * more) }; };

export function bountyLines(game, slot) {
  const { board, offers } = game.bounties, offer = offers[slot], region = REGION_BY_ID[offer.region], pay = payToday(game, offer);
  const [title, text] = {
    hunt: ['Avis de chasse : ' + nameOf(board, slot), 'Une bête à nom, niveau ' + Math.min(200, offer.level + 2) + ', dans : ' + region.name + '.'],
    pack: ['Une meute de trop', PACK + ' créatures à chasser dans : ' + region.name + '. Elles se tiennent à l\'écart des autres.'],
    delve: ['Un tour dans les profondeurs', 'Terminer une nouvelle expédition sous ' + region.town + '.'],
    supply: ['Commande pressée', SUPPLY + ' x ' + region.material + '. Se trouve dans : ' + region.name + ', ou dans ses profondeurs.'],
  }[offer.kind];
  return { title, text, ask: askOf(board, slot), pay: '+' + spaced(pay.xp) + ' expérience, +' + spaced(pay.gold) + ' or', progress: progressOf(game, slot) + '/' + countOf(offer.kind) };
}
export function progressOf(game, slot) {
  const offer = game.bounties.offers[slot];
  if (offer.state === 'done') return countOf(offer.kind);
  if (offer.state !== 'taken') return 0;
  if (offer.kind === 'delve') return Math.min(1, Math.max(0, !game.campaign.expedition.deep && game.campaign.expedition.region === offer.region && game.campaign.expedition.rewarded ? game.campaign.expedition.completed - offer.from : 0));
  if (offer.kind === 'supply') return Math.min(SUPPLY, game.bag[offer.region + '.material'] || 0);
  return offer.slain.length;
}

// The creatures of the contracts taken, standing near the usual roaming grounds.
const spots = new Map();
function spotsOf(region) {
  if (!spots.has(region)) {
    const area = WORLD[region + '.wild'], free = (x, y) => !area.blocked[y]?.[x] && x > 1 && y > 1 && x < area.width - 2 && y < area.height - 2 && !area.entities.some(e => Math.abs(e.x - x) < 2 && Math.abs(e.y - y) < 2);
    spots.set(region, area.entities.filter(e => e.type === 'enemy' && e.minor).flatMap(e => [[2, 0], [-2, 0], [0, 2], [0, -2], [2, 2], [-2, 2], [3, 0], [-3, 0]].map(([i, j]) => [e.x + i, e.y + j]).filter(([x, y]) => free(x, y) && !area.blocked[Math.round((y + e.y) / 2)][Math.round((x + e.x) / 2)]).slice(0, 1)));
  }
  return spots.get(region);
}
export function bountyEntities(game, areaId) {
  const { board, offers = [] } = game.bounties || {}, list = [];
  offers.forEach((offer, slot) => {
    if (offer.state !== 'taken' || !['hunt', 'pack'].includes(offer.kind) || areaId !== offer.region + '.wild') return;
    const places = spotsOf(offer.region), start = Math.floor(roll(board, slot, 3) * places.length), hunt = offer.kind === 'hunt', level = Math.min(200, offer.level + (hunt ? 2 : 0));
    for (let i = 0; i < countOf(offer.kind); i++) {
      const id = 'bounty.' + slot + '-' + (i + 1);
      if (offer.slain.includes(id) || !places.length) continue;
      const [x, y] = places[(start + i * 2 + slot * 3) % places.length], name = hunt ? nameOf(board, slot) : null;
      if (list.some(e => e.x === x && e.y === y)) continue;
      list.push({ id, x, y, type: 'enemy', glyph: hunt ? 'V' : 's', bounty: true, name: (name || 'Bête de la meute') + ' niv. ' + level, enemy: offer.region + '.foe' + (Math.floor(roll(board, slot, 4) * 2)),
        minor: { level, xp: Math.round(xpToNext(offer.level) * (hunt ? 0.04 : 0.015)), gold: 5 + Math.round(level / 2), ...(hunt ? { name, brute: true } : {}) } });
    }
  });
  return list;
}
export function bountySlain(game, id) {
  const offer = game.bounties.offers[Number(id.split('.')[1][0])];
  if (offer?.state === 'taken' && !offer.slain.includes(id)) offer.slain.push(id);
}

// Pays whatever has just been completed. Returns the lines to tell.
export function settleBounties(game, { add, gainXp, log }) {
  const told = [];
  game.bounties.offers.forEach((offer, slot) => {
    if (offer.state !== 'taken' || progressOf(game, slot) < countOf(offer.kind) || offer.kind === 'supply') return;
    told.push(payBounty(game, slot, { add, gainXp, log }));
  });
  return told;
}
export function payBounty(game, slot, { add, gainXp, log }) {
  const offer = game.bounties.offers[slot], pay = payToday(game, offer), title = bountyLines(game, slot).title;
  if (offer.kind === 'supply') game.bag[offer.region + '.material'] -= SUPPLY;
  offer.state = 'done'; game.bounties.total++; game.player.gold += pay.gold;
  log(game, `Contrat rempli : ${title}. +${spaced(pay.xp)} expérience, +${spaced(pay.gold)} or.`);
  gainXp(game, pay.xp, true); earn(game, ESTEEM.contract, log);
  if (game.bounties.offers.every(o => o.state === 'done')) {
    add(game, 'elixir', 2); add(game, offer.region + '.material', 2);
    log(game, `Tableau complet : +2 ${ITEMS.elixir.name}, +2 ${ITEMS[offer.region + '.material'].name}. Un nouveau tableau vous attend à l'auberge.`);
  }
  return title;
}

export function validateBounties(raw, requireValue) {
  if (raw === undefined) return newBounties();
  const whole = (value, max) => Number.isSafeInteger(value) && value >= 0 && value <= max;
  requireValue(raw && whole(raw.board, 1000000) && whole(raw.total, 3000000) && Array.isArray(raw.offers) && [0, BOARD].includes(raw.offers.length), 'Contrats invalides.');
  return { board: raw.board, total: raw.total, offers: raw.offers.map(offer => {
    requireValue(offer && KINDS.includes(offer.kind) && Object.hasOwn(REGION_BY_ID, offer.region) && whole(offer.level, 200) && offer.level > 0 && ['open', 'taken', 'done'].includes(offer.state) && whole(offer.from, 1000000)
      && Array.isArray(offer.slain) && offer.slain.length <= PACK && new Set(offer.slain).size === offer.slain.length && offer.slain.every(id => /^bounty\.[0-2]-[1-4]$/.test(id)), 'Contrat invalide.');
    return { kind: offer.kind, region: offer.region, level: offer.level, state: offer.state, slain: [...offer.slain], from: offer.from };
  }) };
}
