// The traveller's house in Clairval: the small cottage beside the herbalist's door.
// Closed until the fire of the valley burns again, then furnished piece by piece.
// It fills by itself with what the road brings back: souvenirs, visitors, a cat.
// Nobody says whose house it was. Everything in it does.
import { ALL_REGIONS, THIRD_REGIONS } from './campaign-content.mjs';
import { HALLS } from './court.mjs';
import { chroniclesKnown, pactsFound } from './saga.mjs';
import { MATE_GUESTS } from './mates/mates.mjs';

export const HOME = 'in-village-maison';
export const HOME_DOOR = { x: 47, y: 25 };
export const HOME_WIDTH = 32, HOME_HEIGHT = 20, HOME_ENTRY = { x: 16, y: 17 };
export const newHome = () => ({ done: [], seen: [], guest: null, nights: 0 });
export const homeOpen = game => !!game.flags.ending;

// --- What can be put back in order -----------------------------------------------
// at: the cell one speaks to. cells: what it takes on the floor, [x, y, w, h].
// before: what is found. after: what is said once it is done, latest reason first.
const piece = (id, name, price, at, cells, trait, before, label, done, after) => ({ id, name, price, at, cells, trait, before, label, done, after });
export const PIECES = [
  piece('hearth', 'La cheminée', 0, [17, 2], [16, 2, 3, 1], null,
    ['La cheminée est froide et parfaitement balayée. Quelqu\'un a préparé du petit bois, et n\'a pas allumé.', 'Il y a une braise dans votre lanterne. Il y en a toujours une.'],
    'Donner une braise à la cheminée', ['Le petit bois attendait depuis si longtemps qu\'il prend d\'un coup, comme on répond.', 'La maison craque. Vous pouvez vous reposer ici, et y préparer vos techniques.'], []),
  piece('bed', 'Le grand lit', 60, [4, 4], [3, 2, 3, 3], { hp: 0.02 },
    ['Un grand lit, sous un drap. Le matelas a la forme de quelqu\'un qui dormait sur le bord, du côté du petit lit.'],
    'Un matelas neuf, une couverture', ['Vous retournez le matelas. Vous dormirez au milieu.'], ['Un lit. Le vôtre. Vous n\'aviez pas remarqué que cela vous manquait.']),
  piece('table', 'La table', 200, [16, 10], [14, 9, 5, 2], { flask: 0.04 },
    ['Une table, sous un drap. Deux chaises, dont une plus haute que l\'autre.', 'Une table mise, cela se voit de la rue. On finirait par vous rendre visite.'],
    'De la vaisselle, une nappe, des chaises', ['Vous mettez deux couverts, pour voir ce que cela fait.', 'À partir de maintenant, quand vous rentrerez, il y aura peut-être quelqu\'un.'], []),
  piece('board', 'Le mur des mercis', 450, [4, 9], [3, 9, 3, 1], { gold: 0.04 },
    ['Un cadre vide, posé contre rien. Les gens vous écrivent, vous savez. Les lettres sont en tas, derrière la porte.'],
    'Une planche de liège et des clous', ['Vous épinglez les lettres une à une. Cela prend la soirée. C\'est une bonne soirée.'], []),
  piece('books', 'La bibliothèque', 1000, [13, 2], [12, 2, 3, 1], { magic: 0.02 },
    ['Des étagères vides. Sur la plus basse, un livre d\'images est resté, ouvert à la page du soleil.'],
    'Du papier, de l\'encre, une reliure', ['Vous commencez à écrire ce qu\'on vous raconte. La première page est difficile. Les autres viennent.'], []),
  piece('pots', 'Les pots de Lys', 2200, [5, 14], [3, 14, 5, 1], { flask: 0.04 },
    ['Une rangée de pots pleins de terre sèche. Sur chacun, au charbon, un nom de légume. L\'orthographe est d\'un enfant.'],
    'De la terre, des graines, les conseils de Lys', ['Lys passe en voisine. Elle change tout de place, puis elle remet tout comme c\'était.'], ['Tout pousse. Même ce que vous n\'avez pas planté.']),
  piece('map', 'La table des routes', 5000, [25, 13], [24, 12, 4, 2], { attack: 0.02 },
    ['Une grande table basse, sous un drap. Dessous, une carte dessinée à la main. Elle s\'arrête au bord du village.', 'Au bord, quelqu\'un a écrit : "Plus tard".'],
    'Faire dessiner la suite', ['Le cartographe vous demande où s\'arrêter. Vous réfléchissez. Vous lui dites de prévoir du papier.'], []),
  piece('lamps', 'Les lampes du cabinet', 9000, [21, 8], [21, 8, 1, 1], { kindle: 0.01 },
    ['Un pied de lampe, sans lampe. Ces étagères-là n\'ont jamais été éclairées : on n\'a jamais rien eu à y mettre.'],
    'Une lampe pour chaque souvenir', ['Vous allumez. Tout ce que vous avez rapporté se met à avoir une ombre.'], ['Une petite lampe par souvenir. Pour les places vides, l\'allumeur a dit : "Elles attendront. Les lampes, ça sait faire."']),
  piece('window', 'La fenêtre', 16000, [6, 1], [6, 1, 1, 1], { hp: 0.03 },
    ['Une fenêtre murée. Les pierres ont été posées de l\'intérieur, vite, par quelqu\'un qui n\'était pas maçon.', 'Dans le mortier, il reste la trace de deux mains. Une grande, et une petite, qui aidait.', 'Elle donne à l\'est. Qui voudrait se cacher du matin ?'],
    'Faire démonter le mur, pierre par pierre', ['Orren enlève les pierres sans rien casser. Il garde celle des deux mains, et la pose sur le rebord.', '"Voilà", dit-il. "Il faudra des rideaux."', 'Vous n\'en mettrez pas.'], []),
];
export const PIECE_BY_ID = Object.fromEntries(PIECES.map(p => [p.id, p]));
export const PIECE_IDS = new Set(PIECES.map(p => p.id));
export const homeTraits = game => (game.home?.done || []).map(id => PIECE_BY_ID[id].trait).filter(Boolean);

// --- What the road brings back --------------------------------------------------
// One keepsake for each regional fire, one for each isle: [name, words]. {town} is
// the town of the region. Its shape is the exhibit Kovak kept, given back, or its own.
const KEEPSAKES = {
  fen: ['Un berceau de poupée', 'La fille de l\'éclusière vous l\'a prêté. Il est sec. Elle a beaucoup insisté sur ce point.'],
  peaks: ['Une clochette de mine', 'À {town}, on la sonnait pour dire qu\'il restait quelqu\'un en bas. On l\'a sonnée une dernière fois, puis on vous l\'a donnée.'],
  coast: ['Un petit bateau', 'Un gardien de phare l\'a taillé en attendant. Il a eu le temps de soigner les détails.'],
  dunes: ['Un miroir de poche', 'Il est vide quand vous le tenez. À {town}, le marchand a trouvé cela très chic.'],
  frost: ['Une fleur de givre', 'Elle devrait fondre. Vous avez essayé de lui expliquer.'],
  wild: ['Une paire de bois, minuscules', 'Un cerf les a laissés devant votre tente, bien rangés, comme on laisse des chaussures.'],
  ash: ['Une enclume de poche', 'Pour taper dessus avec un doigt, les jours sans. C\'est la phrase exacte du forgeron.'],
  veil: ['Un livre qui se tient droit', 'On vous a dit de quoi il parle. Vous avez oublié. On vous l\'a redit, avec plaisir.'],
  moor: ['Un mouton de pierre', 'Le cent quarante et unième. Personne ne l\'avait compté. Il n\'a rien dit non plus.'],
  gold: ['Un épi', 'Il en était tombé un, le jour où tout a repoussé. On a décidé que c\'était le vôtre.'],
  bone: ['Un œuf vide', 'Quelque chose en est sorti, un matin, et s\'est étiré. La coquille est encore tiède.'],
  spore: ['Une bougie de guérie', 'Elle dormait avec, autrefois. Elle vous l\'a apportée elle-même, dans le noir, sans se presser.'],
  rust: ['La dernière feuille', 'Elle est tombée. Tout {town} a applaudi. Vous l\'avez rattrapée sans le vouloir.'],
  reef: ['Un coquillage', 'On y entend la mer qui revient, et quelqu\'un qui court ranger ses affaires.'],
  hour: ['Une pendule de voyage', 'Elle marche. Vous ne vous lassez pas de vérifier.'],
  quilt: ['Une bobine de fil', 'Pour raccommoder. "Quoi ?" avez-vous demandé. On a eu l\'air surpris : "Ce que vous voudrez."'],
  ink: ['Une plume', 'Elle a écrit une fin, puis une suite. Elle préfère la suite.'],
  feast: ['Une part de gâteau', 'Pour vous, c\'est un gâteau entier. Pour eux, c\'était une miette, posée avec beaucoup de délicatesse.'],
  mimic: ['Une poignée de porte', 'Vissée au mur, elle ne donne sur rien. Le soir, on frappe, derrière. Vous dites : "Entrez." Il ne se passe rien, très gentiment.', 'door', 'cloth1'],
  lune: ['L\'assiette de trop', 'Suzanne la mettait tous les soirs, retournée. Elle n\'en a plus besoin : il en a choisi une autre, moins jolie. Chez vous, elle est à l\'endroit.', 'plate', 'linen'],
  cache: ['Une armoire de poupée', 'Deux chaussettes en dépassent. Il l\'a faite lui-même. "C\'est pour vous entraîner", a-t-il dit. Vous l\'ouvrez, le matin. Vous faites semblant d\'être surpris.', 'cupboard', 'wheat'],
  quai: ['Le sifflet du chef de gare', 'Il n\'en a plus besoin : Raoul a le sien. Il y a encore un peu d\'eau dedans. Vous n\'avez sifflé qu\'une fois, tout bas. Le chat est parti pour la journée. Il est revenu le soir.', 'whistle', 'metal'],
  murmure: ['Le réveil de Solange', 'Elle vous l\'a donné : elle n\'en a plus besoin, elle a une fille qui parle fort. Il est réglé sur sept heures. Il sonne vers neuf heures et demie, tout doucement, quand il voit que vous bougez.', 'alarm', 'metal'],
  housse: ['La pince à linge d\'Aimée', 'Elle vous l\'a donnée. Elle tenait un drap, depuis le jour de sa naissance. Il n\'y a plus de drap. Il lui faut un nouveau métier.', 'peg', 'wood'],
  savoir: ['L\'étiquette blanche', 'Gervais vous l\'a donnée. Il a cherché longtemps quoi écrire dessus. Il a fini par dire qu\'il ne savait pas. Il avait l\'air très content.', 'tag', 'linen'],
  bravo: ['Le cheval rouge', 'Arsène vous le prête, "jusqu\'à la revanche". La peinture est partie sur le nez, là où un pouce l\'a tenu six mille soirs. Posé sur l\'étagère, il a l\'air d\'attendre qu\'on fasse un six.', 'horse', 'cloth1'],
  accord: ['La salière à deux trous', 'Alphonsine vous l\'a donnée : elle en a une autre. Un trou dit "pas assez", l\'autre "trop". Il en sort exactement la même chose, et cela fait toute une conversation.', 'saltshaker', 'wood'],
  coque: ['La moitié du plâtre', 'Lucien vous en a laissé une moitié, avec les prénoms de sa classe. Il les a connus petits. La moitié des écritures sont devenues belles entre-temps.', 'plastercast', 'wood'],
  seuil: ['Le heurtoir de Flore', 'Elle l\'a cherché en vain, une nuit de décembre, sur une porte grande ouverte. Posé chez vous, il sert : on frappe, et quelqu\'un répond.', 'knocker', 'brass'],
  craie: ['L\'ardoise de Colombe', 'On y lit un prénom, écrit ce matin. Chez vous, il suffit d\'un coup de manche : elle redevient toute noire, et elle a l\'air contente.', 'smallslate', 'cloth3'],
  franc: ['La page de Rose', 'Clémence vous en a laissé la copie : trois mots, puis du blanc. Elle dit qu\'elle connaît la suite, maintenant, et qu\'elle n\'a plus besoin du papier.', 'whitepage', 'linen'],
  appel: ['Le premier prénom', 'Violette l\'a écrit sur une feuille, avec un V très grand, et vous l\'a donnée. Elle en a d\'autres, maintenant. Elle dit que celle-là, c\'est la première.', 'firstname', 'linen'],
  rebours: ['La boîte à miettes de Louis', 'Neuf ans de brioche, miette après miette, dans une boîte de fer. Il vous la donne : il n\'en a plus besoin, il la mange chaude, le dimanche, à côté de son frère.', 'box', 'gold'],
};
const ISLE_KEEPSAKES = {
  turtle: ['Une écaille', 'Elle s\'est détachée toute seule. La Tortue n\'a rien senti. Elle a quand même dit : "De rien." Trois jours plus tard.', 'scale', 'cloth3'],
  atoll: ['Une perle qui se tait', 'Les autres racontent tout. Celle-ci écoute. Vous vous surprenez à lui parler.', 'pearl', 'linen'],
  ice: ['Une dent de givre', 'La plus petite. Elle mord un peu, si on la prend mal.', 'tooth', 'crystal'],
  wrecks: ['Un message dans sa bouteille', 'Vous ne l\'avez pas ouvert. Dessus, on a écrit : "Pas urgent."', 'bottle', 'cloth3'],
  tree: ['Une pousse du premier arbre', 'Deux feuilles. Hier, il y en avait deux. Vous comptez tous les soirs.', 'sprout', 'leaf'],
  furnace: ['Un charbon poli', 'Le Contremaître polissait le même depuis cent ans. Il brille. Il a dit que c\'était fini.', 'coal', 'metal'],
};
const ROWS = [2, 5, 8], SLOT_X = 22;
const slot = i => ({ x: SLOT_X + i % 8, y: ROWS[Math.floor(i / 8)] });
const kept = region => {
  const hall = HALLS.find(h => h.like === region.id), [name, words, show = hall.show, paint = hall.paint] = KEEPSAKES[region.id];
  return { id: region.id, name, words: words.replaceAll('{town}', region.town), from: region.name, show, paint, has: game => game.campaign.completed.includes(region.id + '.main') };
};
export const SOUVENIRS = [
  ...ALL_REGIONS.filter(region => !THIRD_REGIONS.includes(region)).map(kept),
  ...Object.entries(ISLE_KEEPSAKES).map(([id, [name, words, show, paint]]) => ({ id: 'isle-' + id, name, words, show, paint, has: game => game.defeated.includes('isle.' + id + '.boss') })),
].map((souvenir, i) => ({ ...souvenir, ...slot(i) }));
// The three shelves are full: what comes from the land without a name has its own, by the south wall,
// and since a ninth thing came back from it, another one above that.
const THIRD_ROW = 15, FOURTH_ROW = 11;
THIRD_REGIONS.forEach((region, i) => SOUVENIRS.push({ ...kept(region), x: SLOT_X + i % 8, y: [THIRD_ROW, FOURTH_ROW][Math.floor(i / 8)] }));
export const souvenirsHome = game => (homeOpen(game) ? SOUVENIRS.filter(s => s.has(game)) : []);

// --- Who comes to dinner ----------------------------------------------------------
// One at a time, those who never came first. gift: what they bring the first time.
const slain = id => game => game.defeated.includes(id), lit = id => game => game.campaign.completed.includes(id + '.main');
export const GUESTS = [
  { id: 'mira', name: 'Mira', art: 'mira', when: () => true, gift: { tonic: 2 }, text: ['"Je passais", dit Mira, qui habite à trente pas et ne passe jamais par là.', '"On balayait ici à tour de rôle. Ma mère le faisait, et la sienne. On ne savait plus pour qui. On disait : pour quand il rentrera."', 'Elle regarde la cheminée. "Vous avez laissé la porte ouverte. C\'est bien. Il ne faut pas la refermer trop vite."'], again: ['Mira est assise près du feu. Elle ne dit rien, elle vérifie qu\'il tient. C\'est de famille.'] },
  { id: 'lys', name: 'Lys', art: 'healer', when: game => game.flags.herbsReturned, gift: { elixir: 1 }, text: ['Lys a apporté une tisane. Elle attend que vous la buviez. Elle attend vraiment.', '"C\'était une maison de malade, autrefois. Ça se sent encore : les pas de ceux qui veillent, ça use le plancher toujours au même endroit."', 'Vous regardez le plancher. C\'est entre le grand lit et le petit.'], again: ['"Mur mitoyen", rappelle Lys. "Je vous entends parler au chat."'] },
  { id: 'orren', name: 'Orren', art: 'smith', when: lit('fen'), gift: { 'fen.material': 3 }, text: ['Orren fait jouer la porte, deux fois. "Elle ne grince pas. Je l\'ai graissée tous les ans, sans savoir pourquoi."', '"Celui qui a posé ces gonds avait peur de réveiller quelqu\'un."'], again: ['Orren a mangé, a dit "bon", et a réparé la chaise sur laquelle il était assis.'] },
  { id: 'bard', name: 'Le musicien de passage', art: 'bard', when: lit('peaks'), gift: { tonic: 3 }, text: ['Il joue cinq notes, puis s\'arrête. "Il y a une berceuse là-dedans, mais il manque la fin."', '"On me l\'a apprise ici, dans cette rue. Personne ne connaît la fin. On m\'a dit que le petit dormait toujours avant."'], again: ['Il a essayé trois fins. La meilleure, d\'après le chat, est la deuxième.'] },
  { id: 'lock', name: 'L\'éclusière de Pont-Saule', art: 'mira', when: game => lit('fen')(game) && lit('coast')(game), gift: { elixir: 1 }, text: ['Elle s\'essuie les pieds longtemps. Une habitude. Chez elle, maintenant, cela ne sert plus à rien, et elle en est très fière.', '"J\'ai demandé où vous habitiez. Tout le monde le savait sauf vous, je crois."'], again: ['"L\'eau a baissé d\'un doigt", annonce-t-elle, comme on montre une photo de ses enfants.'] },
  { id: 'smallgiant', name: 'Le plus petit des géants', art: 'bard', tall: 1.55, when: lit('feast'), gift: { elixir: 3 }, text: ['Il s\'est plié pour entrer. Il tient sa tasse entre deux doigts, sans respirer, de peur de la casser.', '"C\'est très grand, chez vous", dit-il gentiment. Il a la tête dans les poutres.'], again: ['Il a apporté sa propre cuillère. Elle est restée dehors.'] },
  { id: 'marin', name: 'Marin, passeur', art: 'orren', when: game => souvenirsHome(game).some(s => s.id.startsWith('isle-')), gift: { elixir: 1 }, text: ['"Une maison qui ne bouge pas", constate Marin. Il est un peu vert. Il se tient à la table.', '"Le septième feu brûlait ici, dans le temps. Celui d\'Alban. De la mer, on le voyait. Et puis un soir, la fenêtre s\'est éteinte."'], again: ['Marin a mis ses pieds sur un tabouret, au cas où l\'eau monterait.'] },
  { id: 'perrin', name: 'Perrin', art: 'hero', tall: 0.92, when: game => game.reserve.found.includes('perdu-1'), gift: { tonic: 4 }, text: ['Perrin a trente ans et une moufle d\'enfant sur le pouce.', '"Je l\'avais perdue le jour où j\'ai cessé de croire aux gens. C\'était exagéré, j\'avais cinq ans."'], again: ['Perrin est revenu. Il a mis la table avant de s\'asseoir.'] },
  { id: 'tine', name: 'Tine, objets perdus', art: 'bard', when: game => game.reserve.found.length >= 5, gift: { elixir: 2 }, text: ['Tine a posé son registre sur la table et inspecte vos étagères. "Bien rangé. Trop de poussière sur la troisième."', '"Je n\'ai rien, sur cette maison. Normal. On ne l\'a pas perdue : on l\'a quittée exprès. Ça ne se range pas au même endroit."'], again: ['Tine recompte vos souvenirs. "Il n\'en manque pas. Enfin, il en manque, mais ils arrivent."'] },
  { id: 'mirror', name: 'Le Miroitier', art: 'smith', when: slain('court.h1.boss'), gift: { elixir: 2 }, text: ['Le Miroitier s\'arrête devant la grande glace. Il blêmit. "C\'est la mienne. La première. Une commande pour un enfant qui voulait se voir quand il était debout."', '"Il n\'a pas été debout souvent. Alors il parlait à l\'autre, dedans. Et un soir, l\'autre a répondu."'], again: ['Il astique la glace avec sa manche. "Vous n\'y êtes toujours pas", dit-il. "Moi, je trouve que ça vous va bien."'] },
  { id: 'gaspard', name: 'Gaspard, qui porte', art: 'orren', when: game => game.reserve.best >= 10, gift: { elixir: 3 }, text: ['Gaspard a tout mangé, puis il a chanté, puis il a porté la table dehors pour qu\'on ait plus de place, puis il l\'a rapportée.', '"Je connais la fin de la berceuse", dit-il. Il la chante. C\'est la même note que le début.'], again: ['Gaspard fredonne la fin de la berceuse. Le chat fait semblant de dormir.'] },
  { id: 'kovak', name: 'Kovak', art: 'hero', when: game => game.saga.ending === 'give', gift: { elixir: 5 }, text: ['Il a frappé. Il a attendu qu\'on dise "entrez". Il s\'est assis sur la petite chaise, celle du bord.', '"Je connais cette pièce", dit-il. "Je l\'ai gardée longtemps. Mais à l\'envers : le lit était de l\'autre côté."', 'Il a apporté quelque chose, dans un mouchoir. Une braise. "On m\'en a donné une. J\'en ai fait deux. Tiens. C\'est pour toi."'], again: ['Kovak regarde le chat dormir. "Il va se réveiller ?" demande-t-il. Vous dites que oui. Il a l\'air content.'] },
  { id: 'nobody', name: 'Une tasse encore tiède', art: 'fire', still: true, when: game => game.saga.ending === 'break', gift: { elixir: 5 }, text: ['La chaise en face est vide. La tasse aussi, et elle est tiède.', 'Dans le fond du thé, il reste un peu de ciel. Il vous fait une grimace.', 'Vous la lui rendez.'], again: ['La tasse est vide et tiède. On a mangé les biscuits. On a laissé le dernier, par politesse.'] },
  { id: 'alban', name: 'Alban', art: 'hero', when: game => game.townQuests.completed.includes('act.tale6'), gift: { elixir: 3 }, text: ['Alban a frappé chez lui. Il a attendu qu\'on lui ouvre. "C\'est chez vous", dit-il. "Moi, je passais."', 'Il s\'assied. Il regarde le petit lit, longtemps, puis la table. "Il manque une chaise haute", dit-il. Puis : "Non. Non, il n\'en manque pas."', 'Il a tout mangé. Il a fait la vaisselle, et il a rangé chaque chose à l\'ancienne place.'], again: ['Alban est venu raconter l\'histoire des sept bonshommes au chat. Le chat la connaît. Il préfère la fin d\'avant.'] },
  { id: 'clerk', name: 'Le greffier', art: 'hero', when: game => game.townQuests.completed.includes('act.tale6'), gift: { tonic: 5 }, text: ['Le greffier s\'est assis, il s\'est relevé, il s\'est rassis. "C\'est la première fois que je m\'assieds sans rien sur les genoux", dit-il. "On ne sait pas où mettre ses mains."', '"J\'ai retrouvé où j\'allais, il y a vingt ans, avec mon parapluie. J\'allais acheter du pain."', 'Il a apporté le pain.'], again: ['Le greffier a compté les cuillères, par plaisir. Il n\'a rien noté.'] },
  ...MATE_GUESTS,
];
export const GUEST_BY_ID = Object.fromEntries(GUESTS.map(g => [g.id, g]));
export const GUEST_IDS = new Set(GUESTS.map(g => g.id));
// Whoever has never come, first; then everybody in turn.
export function nextGuest(game) {
  const { done, seen, guest } = game.home;
  if (!done.includes('table')) return null;
  const known = GUESTS.filter(g => g.when(game)), fresh = known.find(g => !seen.includes(g.id));
  return (fresh || known[(known.findIndex(g => g.id === guest) + 1) % known.length]).id;
}

// --- What was always there --------------------------------------------------------
const stage = (list, game) => list.find(([when]) => when(game))[1];
const sawStone = game => game.visited.includes('isle.cursed'), over = game => !!game.saga.ending;
export const RELICS = [
  { id: 'mirror', name: 'La grande glace', at: [20, 2], cells: [20, 2, 1, 1], text: game => stage([
    [over, ['La pièce est là, en entier : la cheminée, la table, la porte ouverte.', 'Vous n\'y êtes toujours pas. Mais à l\'endroit où vous devriez être, il fait jour.']],
    [slain('court.h24.boss'), ['Sur le bord du cadre, des traits au charbon, à la hauteur de votre genou. "Lou, 4 ans." "Lou, 5 ans." "Lou, 6 ans."', 'Au-dessus, le bois est lisse.']],
    [game => pactsFound(game).length >= 4, ['La pièce est là. Pas vous.', 'Au dos, quelqu\'un a écrit : "Ne pas lui parler le soir." Puis, en dessous, plus petit : "Trop tard."']],
    [() => true, ['Vous soulevez le drap. C\'est un miroir, plus haut que vous. On y voit la cheminée, la table, la porte. On y voit tout.', 'Vous cherchez un moment. Puis vous remettez le drap.']]], game) },
  { id: 'cot', name: 'Le petit lit', at: [8, 3], cells: [8, 2, 2, 2], text: game => stage([
    [over, ['Vous avez ouvert le petit lit et mis les draps au soleil. Ils sentent le dehors.', 'On ne sait jamais qui passe.']],
    [slain('court.h24.boss'), ['Vous avez vu le même, sous verre. Celui-ci est le vrai.', 'Sous l\'oreiller, un dessin plié : un feu, sept bonshommes, un soleil. Le soleil prend toute la place.']],
    [sawStone, ['Vous avez lu ce nom sur une pierre, au milieu de la mer. Il est gravé là aussi, dans le bois, avec un couteau et beaucoup d\'application : LOU.']],
    [() => true, ['Un petit lit, sous un drap. Il est fait. Les coins sont bordés comme on borde quelqu\'un qui bouge.', 'Vous remettez le drap exactement comme il était.']]], game) },
];
export const CAT = { at: [14, 4], text: [
  ['Un chat noir se chauffe devant le feu. Il était là quand la porte s\'est ouverte. Il a l\'air de penser que c\'est vous, le nouveau.'],
  ['Le chat ferme un œil. C\'est tout pour aujourd\'hui.'],
  ['Le chat regarde la grande glace, puis vous, puis la grande glace. Il ne fait aucun commentaire.'],
  ['Le chat a déposé une souris sur votre oreiller. C\'est, dans sa langue, le mot "Kavok".'],
  ['Le chat s\'étire. Cela dure. On apprend beaucoup.'],
] };
export const catHome = game => homeOpen(game) && game.home.done.length >= 3;

export const DREAMS = [
  'Vous rêvez d\'un puits. Quelqu\'un, au fond, dort aussi.',
  'Vous rêvez que vous marchez. Au réveil, vous avez moins mal aux pieds que prévu.',
  'Vous rêvez d\'une berceuse. Vous vous réveillez juste avant la fin.',
  'Vous rêvez de soupe. C\'est un bon rêve.',
  'Dans votre rêve, un enfant recompte sept bonshommes, et vous montre du doigt : "Huit."',
  'Vous rêvez que vous êtes en retard. Tout le monde vous attend, à une fenêtre, et personne n\'est fâché.',
  'Vous ne rêvez pas. Le chat a pris toute la place.',
];

// --- What each thing says today ---------------------------------------------------
const plural = (n, one, many) => (n === 0 ? 'aucun' : n) + ' ' + (n > 1 ? many : one);
export function lettersReceived(game) { return game.townQuests.completed.length + game.reserve.found.length; }
export function pieceLines(game, id) {
  const lines = [...PIECE_BY_ID[id].after];
  if (id === 'table') lines.push(game.home.seen.length ? 'Sont déjà venus : ' + game.home.seen.map(g => (GUEST_BY_ID[g].still ? 'quelqu\'un' : GUEST_BY_ID[g].name.split(',')[0])).join(', ') + '.' : 'Deux couverts. La chaise en face est tirée, au cas où.',
    'Ceux que vous aidez finissent par passer. Il suffit de sortir et de rentrer, ou d\'une nuit.');
  if (id === 'board') { const n = lettersReceived(game); lines.push(n ? `${n} ${n > 1 ? 'mots épinglés' : 'mot épinglé'}. Le plus long tient sur trois pages. Le plus court dit : "Voilà."` : 'Rien encore. Les clous sont prêts.', 'Chaque service rendu, chaque objet rapporté finit ici.'); }
  if (id === 'books') { const n = chroniclesKnown(game).length; lines.push(`Vos carnets : ${plural(n, 'chronique recopiée', 'chroniques recopiées').replace('aucun ', 'aucune ')}. Vous les relisez dans Renom [K].`, 'Le livre d\'images est resté à sa place, ouvert à la page du soleil.'); }
  if (id === 'map') { const known = ALL_REGIONS.filter(r => game.visited.includes(r.id + '.wild')).length; lines.push(`${plural(known, 'épingle', 'épingles').replace('aucun ', 'aucune ')} sur ${ALL_REGIONS.length}, une par pays où vous avez marché.`, 'Au bord, on a laissé le mot : "Plus tard". Il servira.'); }
  if (id === 'window') lines.push(game.saga.ending ? 'La fenêtre donne à l\'est. Le matin entre sans frapper. Il est ici chez lui.' : 'La fenêtre donne à l\'est. Il ne se passe rien, à l\'est. Mais d\'ici, vous le verrez arriver.');
  return lines;
}

export function validateHome(raw = newHome(), requireValue, open) {
  const list = (value, known) => Array.isArray(value) && new Set(value).size === value.length && value.every(id => known.has(id));
  requireValue(raw !== null && typeof raw === 'object' && list(raw.done, PIECE_IDS) && list(raw.seen, GUEST_IDS) && (raw.guest === null || GUEST_IDS.has(raw.guest))
    && Number.isSafeInteger(raw.nights) && raw.nights >= 0 && raw.nights <= 1000000, 'Maison invalide.');
  requireValue(open || (!raw.done.length && !raw.seen.length && !raw.guest), 'Maison encore fermée.');
  return { done: [...raw.done], seen: [...raw.seen], guest: raw.guest, nights: raw.nights };
}

// --- The room -----------------------------------------------------------------------
export function buildHome() {
  const W = HOME_WIDTH, H = HOME_HEIGHT, grid = value => Array.from({ length: H }, () => Array(W).fill(value));
  const area = { id: HOME, name: 'La petite maison', subtitle: 'Quelqu\'un l\'a rangée avant de partir', province: 'Valombre', tiles: grid('.'), colors: grid('plank'), blocked: grid(false),
    interior: true, home: true, safe: true, interiorTheme: 'valombre', entities: [], doors: [], flora: [], lightPoints: [{ x: HOME_ENTRY.x, y: HOME_ENTRY.y - 2, r: 34, power: 0.5 }] };
  const paint = ([x, y, w, h], glyph, color, solid) => { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) { area.tiles[j][i] = glyph; area.colors[j][i] = color; area.blocked[j][i] = solid; } };
  for (const side of [[0, 0, W, 2], [0, H - 2, W, 2], [0, 0, 2, H], [W - 2, 0, 2, H], [11, 2, 1, 4]]) paint(side, '#', 'stone', true);
  paint([HOME_ENTRY.x - 1, H - 2, 3, 1], '=', 'wood', false);
  paint([13, 4, 7, 4], ':', 'cloth4', false); paint([14, 5, 5, 2], ':', 'cloth1', false);
  let key = 1;
  const furniture = (cells, model, more = {}) => {
    const [x, y, w, h] = cells;
    if (y > 1) paint(cells, '=', 'wood', true);
    area.flora.push({ model, x: x + w / 2, z: y + h / 2, wide: w, tall: 1, key: key++, cells: Array.from({ length: w * h }, (_, i) => [x + i % w, y + Math.floor(i / w)]), ...more });
  };
  const entity = (id, [x, y], type, glyph, name, extra = {}) => area.entities.push({ id: HOME + '.' + id, x, y, type, glyph, name, ...extra });
  furniture(PIECE_BY_ID.hearth.cells, 'chimney', { tall: 2.5 });
  for (const row of ROWS) furniture([SLOT_X, row, 8, 1], 'sideboard', { tall: 0.72 });
  for (const row of [THIRD_ROW, FOURTH_ROW]) furniture([SLOT_X, row, 8, 1], 'sideboard', { tall: 0.72 });
  for (const p of PIECES) {
    if (p.id !== 'hearth' && p.id !== 'window') furniture(p.cells, 'bare');
    entity(p.id, p.at, 'homepiece', '?', p.name, { piece: p.id });
  }
  entity('fire', PIECE_BY_ID.hearth.at, 'camp', '*', 'Votre cheminée', { rest: 'Le bois craque. Dehors, il fait la nuit qu\'il veut.' });
  for (const r of RELICS) { furniture(r.cells, 'bare'); entity(r.id, r.at, 'homepiece', '?', r.name, { relic: r.id }); }
  for (const s of SOUVENIRS) entity('souvenir-' + s.id, [s.x, s.y], 'souvenir', '*', s.name, { souvenir: s.id });
  for (const g of GUESTS) entity('guest-' + g.id, [20, 10], 'homeguest', g.name[0], g.name, { guest: g.id, art: g.art });
  entity('cat', CAT.at, 'homecat', 'c', 'Le chat');
  area.doors.push({ id: HOME + '.exit', x: HOME_ENTRY.x, y: HOME_ENTRY.y, type: 'door', glyph: '+', name: 'Sortie vers Clairval', to: 'village', tx: HOME_DOOR.x, ty: HOME_DOOR.y });
  return area;
}
// Which of all these are there today.
export function inHouse(entity, game) {
  const { done, guest } = game.home;
  if (entity.type === 'souvenir') return SOUVENIRS.find(s => s.id === entity.souvenir).has(game);
  if (entity.type === 'homeguest') return guest === entity.guest && done.includes('table');
  if (entity.type === 'homecat') return catHome(game);
  if (entity.type === 'camp') return done.includes('hearth');
  return entity.piece !== 'hearth' || !done.includes('hearth');
}
