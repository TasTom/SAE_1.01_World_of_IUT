// Living in the house: what is bought, who is met, how one sleeps there.
// Same contract as campaign.mjs: null means "not mine".
import { ITEMS } from './world.mjs';
import { traitLines } from './gear.mjs';
import { HOME, PIECE_BY_ID, RELICS, SOUVENIRS, GUEST_BY_ID, CAT, DREAMS, homeOpen, nextGuest, pieceLines } from './home.mjs';

const spaced = n => String(n).replace(/\B(?=(\d{3})+$)/g, ' ');
const giftLine = piece => (piece.trait ? ['Partout où vous irez : ' + traitLines(piece.trait).join(', ') + '.'] : []);

// Whoever is at the table when the door opens, or when one wakes up.
export function arriveHome(game) { if (game.area === HOME) game.home.guest = nextGuest(game); }

function look(game, piece, open) {
  const owned = game.home.done.includes(piece.id);
  if (owned) return open(game, 'dialog', piece.name, pieceLines(game, piece.id), 'fire', piece.id === 'bed' ? [{ label: 'Dormir', action: 'home', mode: 'sleep' }] : []);
  const cold = piece.id !== 'hearth' && !game.home.done.includes('hearth');
  open(game, 'dialog', piece.name, [...piece.before, ...(cold ? ['Il fait trop froid pour s\'installer. D\'abord, la cheminée.'] : giftLine(piece))], 'fire',
    cold ? [] : [{ label: piece.label + (piece.price ? ` / ${spaced(piece.price)} or` : ''), action: 'home', mode: 'buy', piece: piece.id }]);
}

export function homeInteract(game, e, { open, add, log }) {
  if (e.gate === 'home') {
    if (homeOpen(game)) return null;
    open(game, 'dialog', 'La petite maison', ['Une porte étroite, à côté de chez Lys. Les volets sont clos.', 'La poignée brille : quelqu\'un la frotte régulièrement, du dehors. Fermé.', '"Mira a la clé", dit une voix derrière l\'autre porte. "Elle attend une occasion."'], 'elder');
    return true;
  }
  if (game.area !== HOME) return null;
  if (e.type === 'homepiece') {
    const relic = RELICS.find(r => r.id === e.relic);
    if (relic) open(game, 'dialog', relic.name, relic.text(game), 'elder'); else look(game, PIECE_BY_ID[e.piece], open);
    return true;
  }
  if (e.type === 'souvenir') { const s = SOUVENIRS.find(item => item.id === e.souvenir); open(game, 'dialog', s.name, [s.words, ...(s.from ? ['Rapporté de : ' + s.from + '.'] : ['Rapporté des îles.'])], 'hero'); return true; }
  if (e.type === 'homecat') { open(game, 'dialog', 'Le chat', CAT.text[(game.home.nights + game.home.done.length) % CAT.text.length], 'fire'); return true; }
  if (e.type !== 'homeguest') return null;
  const guest = GUEST_BY_ID[e.guest], first = !game.home.seen.includes(guest.id);
  if (first) {
    game.home.seen.push(guest.id);
    for (const [item, count] of Object.entries(guest.gift)) add(game, item, count);
    log(game, guest.still ? 'Quelqu\'un est passé pendant votre absence.' : `${guest.name.split(',')[0]} est venu${/^(Mira|Lys|Tine|L'éclus)/.test(guest.name) ? 'e' : ''} dîner chez vous.`);
  }
  open(game, 'dialog', guest.name, first ? [...guest.text, 'Laissé sur la table : ' + Object.entries(guest.gift).map(([item, count]) => `+${count} ${ITEMS[item].name}`).join(', ') + '.'] : guest.again, guest.art);
  return true;
}

export function homeChoose(game, option, { open, log, rest }) {
  if (option.action !== 'home') return null;
  if (game.area !== HOME || !homeOpen(game)) return false;
  if (option.mode === 'sleep') {
    if (!game.home.done.includes('bed')) return false;
    rest(game);
    const dream = DREAMS[game.home.nights % DREAMS.length];
    game.home.nights++; arriveHome(game);
    log(game, 'Une nuit dans votre lit. Vie et braise restaurées.');
    open(game, 'dialog', 'Une nuit', [dream, 'Vos PV et votre braise sont restaurés.', ...(game.home.guest ? ['On remue de la vaisselle, à côté. Vous avez de la visite.'] : [])], 'fire');
    return true;
  }
  const piece = PIECE_BY_ID[option.piece];
  if (option.mode !== 'buy' || !piece || game.home.done.includes(piece.id) || (piece.id !== 'hearth' && !game.home.done.includes('hearth'))) return false;
  if (game.player.gold < piece.price) { game.ui.text = ['Vous comptez vos pièces sur le rebord de la cheminée.', `Il vous manque ${spaced(piece.price - game.player.gold)} or.`]; return false; }
  game.player.gold -= piece.price; game.home.done.push(piece.id);
  log(game, piece.id === 'hearth' ? 'La cheminée de la petite maison brûle.' : 'Chez vous : ' + piece.name[0].toLowerCase() + piece.name.slice(1) + '.');
  open(game, 'dialog', piece.name, [...piece.done, ...giftLine(piece)], 'fire');
  return true;
}
