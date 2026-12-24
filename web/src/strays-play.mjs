// The lost beasts in the game: the notice, the meeting, the fight's end, the way home.
// Same contract as campaign.mjs: null means "not mine".
import { ITEMS } from './world.mjs';
import { traitLines } from './gear.mjs';
import { STRAYS, STRAY_OF, isStray, friendOf } from './strays.mjs';

const spaced = n => String(n).replace(/\B(?=(\d{3})+$)/g, ' ');
const company = (game, one) => (game.strays.friend === one.id
  ? [{ label: 'Laisser rentrer ' + one.name, action: 'stray-home', stray: one.id }] : [{ label: 'Emmener ' + one.name, action: 'stray-take', stray: one.id }]);
export const giftOf = one => traitLines(one.trait).join('. ') + '.';

export function strayInteract(game, e, { open }) {
  const one = STRAY_OF[e.stray]; if (!one) return null;
  if (e.type === 'straynotice') {
    open(game, 'dialog', 'Avis de recherche', ['Nom : il y a un trou dans le papier, juste à cet endroit.', ...one.lost, `Vu pour la dernière fois : ${e.last}. Niveau conseillé : ${one.level}.`], 'elder'); return true;
  }
  if (e.type === 'stray') {
    open(game, 'dialog', one.before, [...one.meet, 'Une bête que tout le monde a oubliée grandit. Il faudra la fatiguer pour qu\'elle se rappelle, et bien commencer aiderait.'], 'wolf', one.ways.map((label, way) => ({ label, action: 'stray-meet', stray: one.id, way }))); return true;
  }
  if (e.type === 'straypet') { open(game, 'dialog', one.name, [...one.home, 'Sur la route, à vos côtés : ' + giftOf(one)], 'wolf', company(game, one)); return true; }
  return null;
}

export function strayChoose(game, option, { log, fight, shy }) {
  if (!String(option.action).startsWith('stray-')) return null;
  const one = STRAY_OF[option.stray]; if (!one) return false;
  if (option.action === 'stray-meet') {
    if (game.strays.home.includes(one.id) || !one.ways[option.way]) return false;
    fight(game, { id: one.id, enemy: one.id });
    if (option.way === one.right) shy(game, one.yes); else game.ui.text = ['Ce n\'était pas cela. La bête recule, puis revient, beaucoup plus vite.'];
    return true;
  }
  if (!game.strays.home.includes(one.id)) return false;
  if (option.action === 'stray-take') { befriend(game, one.id, log); game.ui.text = [`${one.name} se met en route derrière vous.`, giftOf(one)]; }
  else { befriend(game, null, log); game.ui.text = [`${one.name} rentre à la maison, et retrouve le chemin du premier coup.`]; }
  game.ui.choices = [];
  return true;
}
// One companion at a time; the other goes home by itself.
export function befriend(game, id, log) {
  if (game.ui?.kind === 'combat' || id !== null && !game.strays.home.includes(id) || game.strays.friend === id) return false;
  const left = friendOf(game); game.strays.friend = id;
  if (id) log(game, `${STRAY_OF[id].name} vous accompagne.${left ? ' ' + left.name + ' rentre à la maison.' : ''}`); else log(game, `${left.name} rentre à la maison.`);
  return true;
}

// The end of the fight: nobody falls, somebody remembers.
export function calmStray(game, id, xp, { add, open, log }) {
  if (!isStray(id) || game.strays.home.includes(id)) return false;
  const one = STRAY_OF[id]; game.strays.home.push(id); add(game, 'elixir');
  log(game, `${one.name} se rappelle qui l'attend. Bêtes perdues : ${game.strays.home.length} sur ${STRAYS.length}.`);
  open(game, 'dialog', one.name, [...one.calm, `Bêtes perdues : ${game.strays.home.length} sur ${STRAYS.length}. +${spaced(xp)} expérience, +1 ${ITEMS.elixir.name}.`, 'On l\'attend. Mais rien ne presse, si vous voulez faire un bout de route ensemble : ' + giftOf(one)], 'wolf', company(game, one));
  return true;
}
