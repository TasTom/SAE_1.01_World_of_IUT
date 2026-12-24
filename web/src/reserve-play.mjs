// The Reserve in the game: Tine at the well, the descents, what comes back up.
// Same contract as campaign.mjs: null means "not mine".
import { ITEMS, expeditionFloor, areaFor } from './world.mjs';
import { REGION_BY_ID } from './campaign-content.mjs';
import { traitLines } from './gear.mjs';
import { reserveOpen, shelfLevel, deepest, nextDescent, ruleOf, porterPrice, wayOut, findLost, LOST_THINGS, GIFTS, SHELVES } from './reserve.mjs';

const spaced = n => String(n).replace(/\B(?=(\d{3})+$)/g, ' ');
export const WELL_STEP = [27, 18];

function counter(game, open) {
  const { best, found } = game.reserve, top = deepest(game), near = Math.max(1, Math.min(top, Math.floor((game.player.level - shelfLevel(1)) / 5) + 1));
  const shelves = [...new Set([near, Math.max(1, near - 1), best, top])].filter(n => n >= 1).sort((a, b) => b - a);
  const next = GIFTS.find(gift => gift.at > found.length);
  open(game, 'dialog', 'Tine / Objets perdus', [
    best ? '"Encore vous ! J\'ai recompté les étagères. Il y en a plus qu\'hier. Je préfère ne pas y penser."' : 'Une petite femme tient un registre plus grand qu\'elle. Une corde descend dans le puits, très loin, avec des nœuds tous les mètres et des étiquettes à chaque nœud.',
    best ? 'Elle a taillé un crayon neuf exprès.' : '"Tine, objets perdus. Quand sa maison est pleine, il range le reste là-dessous. Des affaires de tout le monde. Il me faudrait quelqu\'un qui descende, qui remonte, et qui ait de bonnes épaules."',
    `Rayon le plus profond : ${best || 'aucun'}. Objets rendus : ${found.length} sur ${LOST_THINGS.length}.` + (next ? ` À ${next.at} : ${traitLines(next.trait).join(', ')}.` : ' Tout le monde a retrouvé ses affaires.'),
  ], 'bard', [
    ...shelves.map(shelf => ({ label: `Rayon ${shelf} / niveau ${shelfLevel(shelf)} / ${ruleOf(nextDescent(game, shelf)).name}`, action: 'reserve', mode: 'look', shelf })),
    ...(found.length ? [{ label: 'Demander des nouvelles des objets rendus', action: 'reserve', mode: 'news', page: 0 }] : []),
  ]);
  return true;
}

export function reserveInteract(game, e, api) {
  if (e.type === 'lostkeeper') return counter(game, api.open);
  const { expedition } = game.campaign;
  if (!areaFor(game).deep) return null;
  if (e.type === 'rift-exit') return api.travel(game, 'village', ...WELL_STEP);
  if (e.type !== 'rift-stairs' || e.depth < 3 || ![1, 2, 3, 4, 5].every(i => expedition.defeated.includes('rift-3.enemy' + i))) return null;
  if (expedition.rewarded) return api.travel(game, 'village', ...WELL_STEP);
  const pay = wayOut(expedition), record = expedition.deep > game.reserve.best, xp = api.gainXp(game, pay.xp);
  expedition.rewarded = true; expedition.completed++; game.player.gold += pay.gold;
  if (record) game.reserve.best = expedition.deep;
  const had = game.reserve.found.length, things = findLost(game, expedition.seed, expedition.porter ? 2 : 1);
  api.add(game, 'elixir', expedition.porter ? 2 : 1);
  api.travel(game, 'village', ...WELL_STEP);
  api.log(game, `Rayon ${expedition.deep} vidé. +${spaced(xp)} expérience, +${spaced(pay.gold)} or.`);
  api.open(game, 'dialog', record ? `Rayon ${expedition.deep} : jamais personne n'était descendu là` : `Rayon ${expedition.deep}, remis en ordre`, [
    ...things.flatMap(thing => [`Rapporté : ${thing.name}. C'était à ${thing.owner}.`, thing.home]),
    ...(things.length ? [] : ['Il ne restait que de la poussière, bien rangée. Vous en avez secoué un peu.']),
    `+${spaced(xp)} expérience, +${spaced(pay.gold)} or, +${expedition.porter ? 2 : 1} ${ITEMS.elixir.name}.`,
    ...GIFTS.filter(gift => had < gift.at && game.reserve.found.length >= gift.at).map(gift => gift.text + ' : ' + traitLines(gift.trait).join(', ') + '.'),
  ], 'bard');
  return true;
}

const PAGE = 5;
export function reserveChoose(game, option, { open, log, travel }) {
  if (option.action !== 'reserve') return null;
  if (!reserveOpen(game) || game.area !== 'village') return false;
  if (option.mode === 'back') return counter(game, open);
  if (option.mode === 'news') {
    const found = game.reserve.found.map(id => LOST_THINGS.find(thing => thing.id === id)).reverse(), at = option.page * PAGE;
    open(game, 'dialog', 'Le registre de Tine', found.slice(at, at + PAGE).map(thing => `${thing.name}, à ${thing.owner}. ${thing.home}`), 'bard', [
      ...(at + PAGE < found.length ? [{ label: 'Tourner la page', action: 'reserve', mode: 'news', page: option.page + 1 }] : []), { label: 'Refermer le registre', action: 'reserve', mode: 'back' }]);
    return true;
  }
  const { shelf } = option;
  if (!Number.isSafeInteger(shelf) || shelf < 1 || shelf > Math.min(SHELVES, deepest(game))) return false;
  const descent = nextDescent(game, shelf), rule = ruleOf(descent), price = porterPrice(shelf);
  if (option.mode === 'look') {
    open(game, 'dialog', `Rayon ${shelf} / ${rule.name}`, [rule.text, `On y a rangé des affaires de : ${REGION_BY_ID[descent.region].name}. Trois étages, niveaux ${shelfLevel(shelf)} à ${shelfLevel(shelf) + 3}. Tout en bas, quelqu'un garde la sortie.`,
      `"Je peux vous prêter Gaspard. Il porte. Il ne se bat pas, il chante. Ça fait deux objets au lieu d'un, et une fiole de plus. ${spaced(price)} or, il mange beaucoup."`], 'bard', [
      { label: 'Descendre seul', action: 'reserve', mode: 'go', shelf }, { label: `Descendre avec Gaspard / ${spaced(price)} or`, action: 'reserve', mode: 'go', shelf, porter: true }, { label: 'Choisir un autre rayon', action: 'reserve', mode: 'back' }]);
    return true;
  }
  if (option.mode !== 'go') return false;
  if (option.porter && game.player.gold < price) { game.ui.text = ['"Gaspard chante aussi à crédit", dit Tine, "mais alors il s\'arrête au milieu."', 'Il vous manque de l\'or.']; return false; }
  if (option.porter) game.player.gold -= price;
  game.campaign.expedition = { ...descent, completed: game.campaign.expedition.completed, rewarded: false, defeated: [], looted: [], ...(option.porter ? { porter: true } : {}) };
  const floor = expeditionFloor(game.campaign.expedition, 1);
  travel(game, floor.id, floor.spawn.x, floor.spawn.y);
  log(game, `Rayon ${shelf} : ${rule.name}. ${rule.text}`);
  return true;
}
