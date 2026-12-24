// The great table in the game: who sits, who stands up, what is said at the Crossroads.
// Same contract as campaign.mjs: null means "not mine".
import { ITEMS } from './world.mjs';
import { traitLines } from './gear.mjs';
import { GUESTS, GUEST_OF, TABLE_GIFTS, ROAD_FIRES, FIRE_OF, fireReady, caseOpen, backHome } from './table.mjs';

const spaced = n => String(n).replace(/\B(?=(\d{3})+$)/g, ' ');
const words = one => one.say.map(([label], say) => ({ label, action: 'rise', guest: one.id, say }));

function perpetue(game, open) {
  const n = game.table.guests.length, next = TABLE_GIFTS.find(gift => gift.at > n), home = backHome(game, 'convive.auguste');
  const text = n === GUESTS.length ? ['Perpétue est assise. C\'est la première fois que vous la voyez assise.', '"Vingt-quatre", dit-elle. "Le compte y est. Je n\'ai plus rien à faire." Elle réfléchit. "C\'est merveilleux. Passez-moi le pain."']
    : home ? ['Perpétue pose une assiette, puis la main sur l\'épaule d\'un homme au chapeau, puis une autre assiette.', '"Il m\'a rapporté le dimanche", dit-elle. "Il y a même la guêpe. Continuez, il reste des places."']
      : n ? ['Perpétue essuie un verre en regardant ceux qui boivent dans les autres.', '"Ils sont revenus. Je leur ai dit de se laver les mains, je ne savais pas quoi dire d\'autre." Elle baisse la voix. "Vous n\'auriez pas vu un homme avec un chapeau ? Auguste. Il avait promis pour sept heures."']
        : game.visited.includes('court.h1') ? ['Perpétue s\'est arrêtée, une assiette à la main. "Vous y êtes entré. Ça se voit, vous avez l\'air épousseté."', '"Ils sont là-bas, n\'est-ce pas ? Assis. Ne leur dites pas que c\'est fini. Ouvrez la vitrine d\'abord. Et puis trouvez ce qu\'il leur faut, à chacun. Pas ce qui est vrai : ce qu\'il leur faut."']
          : ['Une vieille dame pose une assiette, recule d\'un pas, et la tourne d\'un quart de tour.', '"Vingt-quatre couverts, tous les soirs. On me dit que c\'est beaucoup, pour des gens qui ne viennent pas."',
            '"Ils sont partis reprendre quelque chose à quelqu\'un. Chacun la sienne. Mon Auguste est parti un dimanche, avec son chapeau. Il a dit : je suis là pour sept heures." Elle regarde le soleil. "Il n\'est pas encore sept heures."'];
  open(game, 'dialog', 'Perpétue / La grande table', [...text, `À table : ${n} sur ${GUESTS.length}.` + (next && n ? ` À ${next.at} : ${traitLines(next.trait).join(', ')}.` : ''),
    ...TABLE_GIFTS.filter(gift => n >= gift.at).slice(-1).map(gift => gift.text + '.')], 'elder');
  return true;
}

export function tableInteract(game, e, { open, add, log, gainXp }) {
  if (e.type === 'tablekeeper') return perpetue(game, open);
  if (e.type === 'solid') return false;
  if (e.type === 'roadfire') {
    const fire = FIRE_OF[e.region];
    if (game.table.fires.includes(fire.id)) { open(game, 'dialog', e.name, [fire.text[1], 'Quelqu\'un a remis du bois. Ce n\'était pas vous. C\'est bon signe.'], 'fire'); return true; }
    if (!fireReady(game, fire.id)) { open(game, 'dialog', e.name, ['Un brasero de pierre, tourné vers une route. Il est froid.', 'Une phrase est gravée sur le bord : "Quand ce sera réparé, là-bas, allume-nous ici. On saura."'], 'fire'); return true; }
    game.table.fires.push(fire.id); add(game, 'elixir', 1);
    const learned = gainXp(game, fire.xp);
    log(game, `Un feu de plus au bord des routes : ${fire.name}. +${learned} expérience.`);
    open(game, 'dialog', e.name, ['Vous donnez une braise de votre lanterne. La lanterne n\'en a pas une de moins.', ...fire.text, `Feux des routes : ${game.table.fires.length} sur ${ROAD_FIRES.length}. +${learned} expérience, +1 ${ITEMS.elixir.name}.`], 'fire');
    return true;
  }
  if (e.type === 'laststool') {
    open(game, 'dialog', 'Le bout de la table', game.saga.ending === 'give'
      ? ['Un tabouret a été ajouté, un peu à l\'écart. Un homme très soigné s\'y tient, avec une seule assiette, et il la fait passer.', '"On m\'a dit de servir les autres d\'abord", explique Kovak. "Je ne connaissais pas. On se retrouve avec plus rien, et tout le monde vous regarde gentiment."', '"Je crois que je m\'y prends bien."']
      : ['On a posé là un seau d\'eau, très calme, avec une serviette pliée à côté.', 'Le ciel est dedans. Quand on trinque, il tremble un peu, comme quelqu\'un qui rit sans bruit.'], game.saga.ending === 'give' ? 'kovak' : 'fire');
    return true;
  }
  const one = GUEST_OF[e.guest];
  if (e.type === 'seat') {
    if (one.key === 'vous' && backHome(game, one.id)) open(game, 'dialog', 'Votre place', [one.seat, 'Vous vous asseyez. Quelqu\'un vous passe le sel. Vous n\'aviez pas demandé le sel. Vous en aviez besoin.'], 'hero');
    else if (backHome(game, one.id)) open(game, 'dialog', one.name, [one.seat], one.art);
    else open(game, 'dialog', 'Une place vide', ['Une assiette, un verre, une serviette pliée en bateau. Rien n\'a servi. Rien n\'a de poussière non plus.', `Sur le carton : ${/^[("]/.test(one.card) ? one.card : `"${one.card}"`}.`], 'elder');
    return true;
  }
  if (e.type !== 'sitter') return null;
  if (caseOpen(game, one)) open(game, 'dialog', one.name, one.then, one.art, words(one));
  else open(game, 'dialog', one.name, [...one.sits, 'La vitrine est encore fermée. Le reflet la garde.'], one.art);
  return true;
}

export function tableChoose(game, option, { open, log, gainXp }) {
  if (option.action !== 'rise') return null;
  const one = GUEST_OF[option.guest];
  if (!one || game.area !== one.area || !caseOpen(game, one) || backHome(game, one.id) || !one.say[option.say]) return false;
  if (option.say !== one.right) {
    game.ui.text = [one.say[option.say][1], one.key === 'vous' ? 'Vous êtes toujours assis.' : 'Ce n\'était pas ce qu\'il fallait dire. Personne ne vous en veut.'];
    game.ui.choices = game.ui.choices.filter(choice => choice !== option);
    return true;
  }
  game.table.guests.push(one.id);
  const learned = gainXp(game, one.xp), n = game.table.guests.length, gift = TABLE_GIFTS.find(entry => entry.at === n);
  log(game, `${one.key === 'vous' ? 'Vous vous levez' : one.name.split(',')[0] + ' rentre'}. À table, au Carrefour : ${n} sur ${GUESTS.length}. +${spaced(learned)} expérience.`);
  open(game, 'dialog', one.name, [...one.up, `Une place se remplit, au Carrefour des Veilleurs : ${n} sur ${GUESTS.length}. +${spaced(learned)} expérience.`,
    ...(gift ? [`${gift.text} : ${traitLines(gift.trait).join(', ')}.`] : [])], one.art);
  return true;
}
