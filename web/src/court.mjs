// The Court of Kovak: twenty-four halls, one for each thing he keeps, from level 79
// to 199, then the well. Each hall is a small dungeon in the common format
// (docs/DUNGEON_FORMAT.md), written here as a plan, an exhibit and its keeper.
import { buildLair } from './lair-builder.mjs';
import { sizeFoe, tierAt } from './region-balance.mjs';
import { xpToNext } from './progression.mjs';
import { de } from './words.mjs';

export const COURT_FROM = 79, HALL_LEVELS = 5;
const box = (x, y, w, h) => [x, y, w, h];

// Four plans. `rooms` in the order they are met; `shards` are the panes to break
// before the last door; `shows` where the exhibits stand.
const PLANS = [
  { // One room after another.
    size: [86, 60], rooms: [box(3, 24, 14, 12), box(22, 18, 20, 24), box(24, 4, 16, 10), box(24, 46, 16, 10), box(48, 20, 12, 20), box(67, 15, 16, 30)],
    halls: [box(17, 28, 5, 4), box(30, 14, 4, 4), box(30, 42, 4, 4), box(42, 28, 6, 4), box(60, 28, 7, 4)],
    gate: box(63, 28, 1, 4), entry: [8, 30], out: [4, 30], exit: [81, 30], camp: [8, 26], smith: [13, 26], plaque: [70, 26], sign: [13, 34],
    shards: [[32, 6], [32, 53], [54, 37]], warden: [54, 30], boss: [76, 30], chests: [[26, 6], [38, 53]],
    foes: [[26, 24], [38, 36], [32, 30], [36, 9], [28, 50], [51, 24], [57, 36]], shows: [[27, 21], [37, 21], [27, 39], [37, 39], [70, 19], [80, 19], [70, 41], [80, 41], [50, 22], [58, 22]],
    torches: [[4, 25], [15, 25], [23, 19], [40, 19], [23, 40], [40, 40], [49, 21], [58, 38], [68, 16], [81, 16], [68, 43], [81, 43]],
  },
  { // A cloister around the hall.
    size: [86, 60], rooms: [box(36, 48, 14, 10), box(14, 39, 58, 6), box(3, 24, 11, 11), box(14, 14, 58, 6), box(72, 24, 11, 11), box(36, 3, 14, 8), box(28, 24, 30, 11)],
    halls: [box(41, 45, 4, 3), box(14, 20, 6, 19), box(66, 20, 6, 19), box(41, 11, 4, 3), box(41, 20, 4, 4)],
    gate: box(41, 22, 4, 1), entry: [43, 54], out: [43, 57], exit: [54, 33], camp: [38, 50], smith: [48, 50], plaque: [31, 26], sign: [47, 56],
    shards: [[5, 29], [80, 29], [43, 5]], warden: [43, 17], boss: [43, 30], chests: [[5, 26], [80, 26]],
    foes: [[24, 42], [62, 42], [17, 30], [69, 30], [26, 17], [60, 17], [9, 32]], shows: [[31, 32], [55, 26], [36, 42], [50, 42], [20, 17], [66, 17], [38, 8], [48, 8], [9, 26], [76, 26]],
    torches: [[37, 49], [48, 49], [15, 43], [70, 43], [15, 15], [70, 15], [4, 25], [81, 25], [37, 4], [48, 4], [29, 25], [56, 25]],
  },
  { // A long way folded on itself.
    size: [86, 62], rooms: [box(3, 4, 16, 12), box(26, 4, 20, 12), box(54, 4, 28, 16), box(56, 28, 20, 13), box(27, 27, 20, 13), box(3, 24, 16, 20), box(28, 47, 32, 12)],
    halls: [box(19, 8, 7, 4), box(46, 8, 8, 4), box(64, 20, 4, 8), box(47, 32, 9, 4), box(19, 31, 8, 4), box(36, 40, 4, 7)],
    gate: box(36, 43, 4, 1), entry: [8, 11], out: [4, 10], exit: [57, 56], camp: [8, 6], smith: [14, 6], plaque: [31, 49], sign: [16, 14],
    shards: [[78, 12], [73, 38], [6, 34]], warden: [11, 34], boss: [46, 53], chests: [[80, 6], [5, 42]],
    foes: [[36, 10], [60, 10], [72, 14], [66, 34], [60, 31], [37, 33], [11, 27]], shows: [[29, 6], [43, 6], [58, 17], [68, 17], [58, 38], [30, 37], [44, 37], [32, 56], [54, 49], [16, 41]],
    torches: [[4, 5], [17, 5], [27, 5], [44, 14], [55, 5], [80, 18], [57, 29], [74, 29], [28, 28], [45, 28], [4, 25], [17, 42], [29, 48], [58, 48], [29, 57], [58, 57]],
  },
  { // A round hall and its chapels.
    size: [86, 60], rooms: [box(3, 25, 14, 11), { round: [42, 30, 15, 13], even: true }, box(35, 3, 14, 9), box(35, 48, 14, 9), box(66, 19, 17, 23)],
    halls: [box(17, 28, 12, 4), box(40, 12, 4, 7), box(40, 41, 4, 7), box(55, 28, 11, 4)],
    gate: box(61, 28, 1, 4), entry: [8, 31], out: [4, 31], exit: [81, 31], camp: [8, 27], smith: [14, 27], plaque: [68, 23], sign: [14, 34],
    shards: [[42, 5], [42, 54], [42, 30]], warden: [42, 9], boss: [75, 30], chests: [[37, 5], [47, 54]],
    foes: [[33, 26], [51, 26], [33, 35], [51, 35], [45, 51], [58, 30], [42, 22]], shows: [[36, 22], [48, 22], [36, 39], [48, 39], [70, 21], [80, 21], [70, 39], [80, 39], [30, 33], [54, 34]],
    torches: [[4, 26], [15, 26], [36, 4], [47, 4], [36, 55], [47, 49], [34, 20], [50, 20], [34, 41], [50, 41], [67, 20], [81, 20], [67, 40], [81, 40]],
  },
];

// The halls. like: whose creatures and colours. show: what stands under glass.
// kept: the label by the last door, in the hand of Kovak.
const hall = (like, name, boss, show, paint, moves, rage, kept, words) => ({ like, name, boss, show, paint, moves, rage, kept, words });
export const HALLS = [
  hall('valombre', 'La Salle du tour de garde', 'Le Reflet du Gardien', 'lantern', 'metal', ['attack', 'attack', 'heavy', 'sunder'], ['heavy', 'attack', 'heavy', 'drain'],
    ['"Une braise. Don d\'un soldat."', '"Il ne voulait pas qu\'elle s\'éteigne pendant son tour. Elle ne s\'est pas éteinte. Son tour n\'a pas fini."'], 'Une lanterne sous verre. La flamme ne bouge pas. Vous soufflez dessus, par principe : rien.'),
  hall('fen', 'La Salle du berceau', 'Le Reflet du Roi', 'cradle', 'wood', ['attack', 'venom', 'heavy', 'drain'], ['heavy', 'venom', 'gather', 'crush'],
    ['"Un berceau, sec. Don d\'un père."', '"Le seul endroit de son royaume où il n\'a jamais plu. J\'en suis assez fier."'], 'Le berceau est vide et parfaitement sec. Autour, quelqu\'un a peint l\'eau, avec soin, jusqu\'au plafond.'),
  hall('peaks', 'La Salle du silence', 'Le Reflet du Colosse', 'bell', 'metal', ['heavy', 'attack', 'sunder', 'attack'], ['gather', 'crush', 'attack', 'sunder'],
    ['"Un silence de onze minutes. Don d\'une machine."', '"Je l\'ai mis sous cloche. C\'est de l\'humour. Personne ne rit jamais, ici."'], 'Une cloche, et dessous, rien. Vous n\'entendez plus vos propres pas. Vous n\'aimez pas cela du tout.'),
  hall('coast', 'La Salle du retour', 'Le Reflet de l\'Amiral', 'ship', 'wood', ['attack', 'sunder', 'heavy', 'drain'], ['heavy', 'sunder', 'drain', 'heavy'],
    ['"Un port, vu du large, le soir. Don d\'un équipage."', '"On y sera dans une heure. On y sera toujours dans une heure."'], 'Une maquette de navire. À l\'intérieur, avec une loupe, on voit des hommes qui se peignent pour être beaux en arrivant.'),
  hall('dunes', 'La Salle des visages', 'Le Reflet du Prince', 'mirror', 'metal', ['attack', 'erase', 'attack', 'heavy'], ['erase', 'heavy', 'attack', 'heavy'],
    ['"Un visage de vingt ans. Don du propriétaire."', '"Il est venu le voir une fois. Ils ne se sont pas reconnus."'], 'Sept masques très beaux. Le huitième cadre est vide, avec un clou.'),
  hall('frost', 'La Salle du matin d\'hiver', 'Le Reflet de la Reine', 'flower', 'crystal', ['drain', 'attack', 'heavy', 'mend'], ['drain', 'heavy', 'bind', 'heavy'],
    ['"Un matin, de huit heures à huit heures dix. Don d\'une sœur."', '"Il y avait un rire dedans. Il n\'a pas tenu. J\'ai gardé le reste."'], 'Une rose de givre, très droite. On devine, dans la buée du verre, la trace de deux fronts.'),
  hall('wild', 'La Salle des inconnus', 'Le Reflet du Cerf', 'antlers', 'wood', ['attack', 'heavy', 'drain', 'heavy'], ['gather', 'crush', 'drain', 'heavy'],
    ['"Trois mille souvenirs. Don d\'un cerf."', '"Personne ne les avait réclamés. Je les fais tourner, le jeudi."'], 'Des bois immenses. À chaque pointe pend un petit papier plié. Vous en ouvrez un : "elle chantait faux, et fort".'),
  hall('ash', 'La Salle de la promesse', 'Le Reflet du Fondeur', 'anvil', 'metal', ['attack', 'sunder', 'bind', 'heavy'], ['bind', 'heavy', 'sunder', 'heavy'],
    ['"Une promesse. Don d\'un forgeron."', '"Il ne m\'a pas dit laquelle. J\'ai gardé le ton de la voix."'], 'Une enclume, et dessus une bague pour un doigt d\'enfant.'),
  hall('veil', 'La Salle de la page', 'Le Reflet du Bibliothécaire', 'books', 'page', ['drain', 'erase', 'attack', 'heavy'], ['erase', 'drain', 'heavy', 'mend'],
    ['"Une page. Don d\'un lecteur."', '"Je la lis pour lui, de temps en temps. Elle est très triste. Je comprends."'], 'La page est retournée contre le verre. On lit par transparence le dernier mot : "demain".'),
  hall('citadel', 'La Salle du trône', 'Le Reflet du Dernier Roi', 'crown', 'wheat', ['attack', 'drain', 'heavy', 'mend'], ['gather', 'crush', 'erase', 'heavy'],
    ['"Un royaume, complet, avec ses histoires. Don de son roi."', '"Mon premier donateur important. Il n\'a pas lu. On ne lit jamais."'], 'Une couronne posée sur un coussin. Le coussin a la forme de quelqu\'un qui a pleuré dessus.'),
  hall('moor', 'La Salle du troupeau', 'Le Reflet du Berger', 'sheep', 'rock', ['heavy', 'attack', 'sunder', 'heavy'], ['heavy', 'gather', 'crush', 'sunder'],
    ['"Cent quarante bêtes. Don d\'un berger."', '"Aucune ne manque. J\'ai recompté ce matin. J\'ai recompté tous les matins."'], 'Un petit mouton de pierre. Il a encore de l\'herbe dans la bouche.'),
  hall('gold', 'La Salle de la faim', 'Le Reflet du Régisseur', 'corn', 'wheat', ['attack', 'mend', 'heavy', 'sunder'], ['heavy', 'mend', 'gather', 'crush'],
    ['"Une faim d\'enfant. Don d\'un comptable."', '"Elle est très vive. Je ne la nourris pas, elle s\'abîmerait."'], 'Un épi, un seul. Il pousse vers vous.'),
  hall('bone', 'La Salle du réveil', 'Le Reflet de la Dragonne', 'egg', 'bone', ['attack', 'gather', 'crush', 'drain'], ['gather', 'crush', 'heavy', 'drain'],
    ['"Un réveil. Don d\'une dragonne."', '"C\'est un bruit tout simple : de l\'eau, un oiseau, quelqu\'un qui dit ton nom."'], 'Un œuf. En y collant l\'oreille, on entend quelqu\'un qui s\'étire.'),
  hall('spore', 'La Salle de la veilleuse', 'Le Reflet de la Reine d\'en bas', 'candle', 'linen', ['venom', 'attack', 'drain', 'heavy'], ['venom', 'heavy', 'mend', 'heavy'],
    ['"Une petite lumière. Don d\'une malade."', '"Elle va mieux depuis longtemps. Je n\'ai pas trouvé le moment de le lui dire."'], 'Une bougie. Elle éclaire exactement un lit, et rien d\'autre.'),
  hall('rust', 'La Salle de la dernière feuille', 'Le Reflet du Cerf roux', 'leafgold', 'wheat', ['attack', 'heavy', 'bind', 'heavy'], ['heavy', 'bind', 'gather', 'crush'],
    ['"Une feuille. Don d\'un village."', '"Elle voudrait tomber. Je lui ai mis un support."'], 'La feuille est tenue par une pince minuscule. Elle tremble. Il n\'y a pas de vent.'),
  hall('reef', 'La Salle du noir de l\'eau', 'Le Reflet du Crabe', 'conch', 'linen', ['sunder', 'attack', 'drain', 'heavy'], ['drain', 'gather', 'crush', 'sunder'],
    ['"Une peur. Don d\'un petit crabe."', '"Elle remplit toute la pièce. Restez près des lampes."'], 'Un coquillage. Vous y entendez la mer, puis quelque chose, derrière la mer, qui écoute aussi.'),
  hall('hour', 'La Salle de la minute', 'Le Reflet du Maire', 'clock', 'metal', ['attack', 'bind', 'attack', 'heavy'], ['bind', 'erase', 'heavy', 'heavy'],
    ['"Une minute. Don d\'un père."', '"Il cherche encore quoi dire. Je lui ai proposé des phrases. Il les a toutes refusées."'], 'Une pendule arrêtée. Sur le socle, des dizaines de brouillons : "Ma fille", "Ma chère fille", "Reste".'),
  hall('quilt', 'La Salle du modèle', 'Le Reflet du Patron', 'spool', 'cloth2', ['bind', 'attack', 'heavy', 'bind'], ['bind', 'gather', 'crush', 'bind'],
    ['"Un pays parfait. Don de lui-même."', '"Accroché droit. J\'ai vérifié avec un niveau."'], 'Une bobine de fil qui n\'a jamais servi. Sur l\'étiquette, un prix, dans une monnaie qui n\'existe plus.'),
  hall('ink', 'La Salle de la fin', 'Le Reflet du Correcteur', 'quill', 'page', ['erase', 'attack', 'erase', 'heavy'], ['erase', 'heavy', 'erase', 'crush'],
    ['"Une dernière page. Don d\'un auteur."', '"Elle est très belle. Je ne la montrerai à personne, il serait gêné."'], 'La plume tient debout toute seule. Elle écrit "fin", puis barre, puis écrit "fin".'),
  hall('feast', 'La Salle du convive', 'Le Reflet du Convive', 'cake', 'cloth1', ['gather', 'crush', 'attack', 'drain'], ['gather', 'crush', 'gather', 'crush'],
    ['"Une place à table. Don d\'un petit dernier."', '"On lui avait dit de rester assis. C\'est l\'enfant le plus sage que je connaisse."'], 'Un gâteau d\'anniversaire. Les bougies sont neuves. Il y en a neuf cents.'),
  hall('feast', 'La Salle des Géants', 'Le Reflet de la Tablée', 'cup', 'linen', ['heavy', 'gather', 'crush', 'heavy'], ['gather', 'crush', 'heavy', 'heavy'],
    ['"Un repas. Don de ses hôtes, un peu forcé, je l\'admets."', '"Ils riaient. J\'ai voulu qu\'ils ne s\'arrêtent pas. Ils n\'ont pas recommencé depuis."'], 'Douze tasses, hautes comme des maisons. Le thé est encore chaud. Vous entendez, très haut, quelqu\'un qui mâche.'),
  hall('hour', 'La Galerie des visiteurs', 'Le Reflet du Public', 'chair', 'wood', ['attack', 'bind', 'erase', 'heavy'], ['erase', 'bind', 'gather', 'crush'],
    ['"Des gens. Dons d\'eux-mêmes."', '"Ils étaient venus reprendre quelque chose. Ils ont trouvé leur salle, ils se sont assis. Je leur apporte du thé."'], 'Des chaises, tournées vers des vitrines. Elles sont encore tièdes.'),
  hall('veil', 'La Salle des noms', 'Le Reflet de Personne', 'letter', 'page', ['erase', 'drain', 'bind', 'heavy'], ['drain', 'erase', 'bind', 'crush'],
    ['"Des noms. Dons divers."', '"Les gens les perdent en route. Je les range par la première lettre. Il m\'en manque un : le tien. Je n\'ai rien, sous ton étiquette."'], 'Des lettres de pierre, par casiers. Un casier est vide et propre. L\'étiquette dit : "voyageur".'),
  hall('valombre', 'La Salle de Lou', 'Le Reflet d\'Alban', 'bed', 'linen', ['attack', 'mend', 'bind', 'heavy'], ['gather', 'crush', 'bind', 'erase'],
    ['"Une nuit. Don d\'un père."', '"La première. Tout le reste est venu après. Ne faites pas de bruit."', 'Plus bas, d\'une écriture d\'enfant : "Papa, on peut dormir maintenant ?"'], 'Un lit d\'enfant, une veilleuse, un dessin : un feu, sept bonshommes, un soleil. Le lit est fait. Il est froid.'),
];

export const hallId = number => 'court.h' + number;
export const hallLevels = number => ({ from: COURT_FROM + (number - 1) * HALL_LEVELS, to: COURT_FROM + number * HALL_LEVELS });
// The mirror maker brings arms up to the strength of his hall.
export const hallRank = number => Math.floor(16 + (hallLevels(number).from - 55) / 8);
export const COURT_RANK_MAX = hallRank(HALLS.length);
export const bandXp = number => { let sum = 0; for (let level = hallLevels(number).from; level < hallLevels(number).to; level++) sum += xpToNext(level); return sum; };
// The house alone gives four of the five levels of a hall: contracts and the Reserve give the rest.
const SHARE = { foe: 0.04, warden: 0.12, boss: 0.4 };

// Every other hall is seen in a mirror: left becomes right.
function flipped(plan, turn) {
  if (!turn) return plan;
  const w = plan.size[0], point = ([x, y]) => [w - 1 - x, y];
  const shape = s => (Array.isArray(s) ? [w - s[0] - s[2], s[1], s[2], s[3]] : { ...s, round: [w - 1 - s.round[0], ...s.round.slice(1)] });
  return Object.fromEntries(Object.entries(plan).map(([key, value]) => [key, key === 'size' ? value : key === 'rooms' || key === 'halls' ? value.map(shape) : key === 'gate' ? shape(value)
    : Array.isArray(value[0]) ? value.map(point) : point(value)]));
}
const planOf = number => flipped(PLANS[(number - 1) % PLANS.length], Math.floor((number - 1) / PLANS.length) % 2);

// How each hall is hung, in the order above: walls, paving, light, then the piece
// of the land laid on its floor, its large furniture and its small.
// A piece of furniture: [model, paint, cells, wide, tall, more].
const dress = (wall, paving, light, ground, large, small) => ({ wall, paving, light, ground, large, small });
const DRESS = [
  dress([112, 112, 136], [104, 102, 120], [1.9, 1.1, 0.5], 'grass', ['brokenarch', 'wall', [3, 1], 3, 3.6], ['candle', 'linen', [1, 1], 0.8, 1.8]),
  dress([74, 112, 100], [88, 104, 88], [0.8, 1.5, 0.9], 'moss', ['willow', null, [2, 2], 3, 3.4, { giant: true }], ['mushrooms', null, [1, 1], 1.4, 0.9]),
  dress([158, 104, 72], [122, 96, 82], [1.9, 0.9, 0.4], 'rockfloor', ['rockA', 'metal', [2, 2], 2.6, 2.4], ['pillar', 'metal', [1, 1], 0.9, 2.6]),
  dress([62, 104, 146], [92, 104, 118], [1.8, 1.2, 0.6], 'plank', ['mast', null, [1, 1], 2, 5, { even: true }], ['barrel', null, [1, 1], 1, 1]),
  dress([190, 142, 96], [168, 130, 96], [1.7, 0.8, 0.9], 'sand', ['lookingglass', 'metal', [2, 1], 1.8, 3, { even: true }], ['pillar', 'sand', [1, 1], 0.9, 2.2]),
  dress([158, 182, 214], [126, 142, 170], [0.7, 1.2, 1.9], 'snow', ['birch', null, [1, 1], 2.4, 3.4, { giant: true }], ['crystal', 'snow', [1, 1], 0.9, 2]),
  dress([72, 112, 70], [90, 92, 70], [1.1, 1.5, 0.5], 'forestfloor', ['ancient', null, [2, 2], 3, 3.6, { giant: true }], ['stump', null, [1, 1], 1.5, 0.9]),
  dress([122, 66, 62], [98, 76, 76], [2.1, 0.6, 0.25], 'ash', ['forge', null, [2, 2], 2.4, 2.4], ['rockC', 'rock', [1, 1], 1.3, 1.8]),
  dress([134, 104, 178], [112, 98, 146], [1.2, 0.8, 1.9], 'page', ['shelf', null, [3, 1], 3, 2.6], ['books', null, [1, 1], 1.2, 1.2]),
  dress([168, 124, 62], [120, 92, 84], [2, 1.4, 0.5], 'cloth1', ['pillar', 'wheat', [1, 1], 1.1, 4.4, { even: true }], ['candle', 'linen', [1, 1], 0.7, 2.2]),
  dress([126, 116, 128], [112, 108, 104], [0.9, 1.1, 1.3], 'grass', ['rockC', 'rock', [2, 2], 2, 3.2], ['rockA', 'linen', [1, 1], 1.1, 0.7]),
  dress([192, 152, 72], [148, 118, 74], [2, 1.3, 0.4], 'wheat', ['scarecrow', null, [1, 1], 1.8, 2.6], ['crate', null, [1, 1], 1.1, 1]),
  dress([198, 188, 166], [156, 146, 132], [1.3, 1.2, 1], 'sand', ['rib', 'bone', [1, 1], 3, 4], ['crystal', 'bone', [1, 1], 0.8, 1.6]),
  dress([56, 100, 112], [66, 90, 102], [0.4, 1.5, 1.6], 'moss', ['glowcap', 'glow', [2, 2], 2.6, 3, { light: [0.35, 1.5, 1.5] }], ['glowcap', 'crystal', [1, 1], 1.2, 1.3]),
  dress([176, 96, 52], [132, 98, 74], [1.9, 1.1, 0.4], 'forestfloor', ['oak', null, [2, 2], 2.8, 3.2, { giant: true }], ['leaf', null, [1, 1], 1.4, 0.8]),
  dress([44, 84, 138], [58, 84, 118], [0.5, 1.2, 1.9], 'sand', ['coral', 'pink', [2, 2], 2.6, 2.8], ['coral', 'teal', [1, 1], 1.3, 1.5]),
  dress([140, 104, 70], [116, 98, 84], [1.8, 1.3, 0.6], 'gold', ['clocktower', null, [3, 2], 2.8, 4.6, { even: true, light: [2, 1.4, 0.6] }], ['lamp', null, [1, 1], 0.8, 2.4]),
  dress([188, 118, 132], [128, 122, 142], [1.7, 1.4, 1.1], 'cloth4', ['spool', 'cloth2', [2, 2], 2, 2.2, { even: true }], ['button', 'cloth1', [1, 1], 1.1, 1.1]),
  dress([206, 198, 176], [120, 118, 132], [1.4, 1.35, 1.3], 'page', ['inkwell', null, [2, 2], 2, 1.8], ['quill', 'page', [1, 1], 1, 3]),
  dress([198, 110, 122], [148, 116, 108], [2, 1.2, 0.6], 'cloth1', ['cake', 'cloth1', [3, 3], 3, 2.8, { even: true }], ['candle', 'cloth4', [1, 1], 0.8, 2.6]),
  dress([150, 172, 206], [150, 146, 150], [1.9, 1.4, 0.7], 'linen', ['cup', 'china', [3, 3], 2.8, 3, { even: true }], ['fork', null, [1, 1], 1, 4.2]),
  dress([92, 128, 104], [104, 104, 96], [1.8, 1.3, 0.8], 'cloth3', ['lookingglass', 'wood', [2, 1], 1.8, 3, { even: true }], ['bench', null, [2, 1], 1.9, 0.9]),
  dress([190, 180, 208], [150, 146, 168], [1.2, 1.2, 1.6], 'linen', ['letter', null, [2, 1], 2, 3], ['pillar', 'page', [1, 1], 0.8, 1.4]),
  // The last one is almost bare: a night-light, and room to walk softly.
  dress([58, 70, 116], [70, 74, 104], [1.5, 0.9, 0.5], 'cloth2', null, ['candle', 'linen', [1, 1], 0.7, 1.2]),
];
// A shape, a little smaller: the stone still shows all round the piece of land.
const within = (shape, by) => (Array.isArray(shape) ? [shape[0] + by, shape[1] + by, shape[2] - by * 2, shape[3] - by * 2] : { round: [shape.round[0], shape.round[1], shape.round[2] - by, shape.round[3] - by], even: true });
const bounds = shape => (Array.isArray(shape) ? shape : [shape.round[0] - shape.round[2], shape.round[1] - shape.round[3], shape.round[2] * 2, shape.round[3] * 2]);
function furnish(plan, { ground, large, small }) {
  const rooms = plan.rooms.slice(1), wide = rooms.filter(shape => { const [, , w, h] = bounds(shape); return w >= 9 && h >= 9; });
  const set = ([model, paint, blocks, across, tall, more], shape, gap, share) => { const [x, y, w, h] = bounds(shape); return { model, ...(paint ? { paint } : {}), blocks, wide: across, tall, ...more, spread: [x + 1, y + 1, w - 2, h - 2, gap, share] }; };
  return { floors: [{ color: ground, at: wide.map(shape => within(shape, 2)) }],
    monuments: [...(large ? wide.map(shape => set(large, shape, 7, 0.85)) : []), ...rooms.map(shape => set(small, shape, 5, 0.6))] };
}
// `cast` gives, for a region, the names of its two creatures.
export function buildCourt(cast, themeOf) {
  const halls = HALLS.map((hall, i) => {
    const number = i + 1, plan = planOf(number), look = DRESS[i], furniture = furnish(plan, look), { from, to } = hallLevels(number), id = hallId(number), foes = cast(hall.like);
    const story = { id: 'court', name: 'la Cour', rank: 34, foes: foes.map(name => 'Reflet : ' + name) };
    const area = buildLair({ story, lair: {
      part: 'h' + number, name: hall.name, subtitle: 'La Cour de Kovak, salle ' + number + ' sur ' + HALLS.length, levels: { from, to }, door: [0, 0], size: plan.size, out: plan.out, entry: plan.entry, exit: plan.exit,
      rooms: plan.rooms.map((shape, r) => ({ name: r === 0 ? 'Le vestibule' : r === plan.rooms.length - 1 ? hall.name : 'La galerie', shape })), halls: plan.halls, light: look.light, tone: { wall: look.wall, paving: look.paving },
      runners: [], floors: furniture.floors,
      keep: [plan.exit, [plan.exit[0] - 2, plan.exit[1]], [plan.exit[0] + 2, plan.exit[1]], plan.boss, plan.warden, plan.plaque, ...plan.shards, ...plan.chests], torches: plan.torches,
      monuments: [{ model: 'showcase', show: hall.show, paint: hall.paint, blocks: [2, 2], wide: 2.6, tall: 3, even: true, at: plan.shows }, ...furniture.monuments],
      devices: plan.shards.map((at, n) => ({ id: 'eclat-' + (n + 1), kind: 'once', group: 'vitres', skin: 'shard', tint: [0.72, 0.56, 1], at, name: ['La première vitre', 'La deuxième vitre', 'La troisième vitre'][n],
        text: [['Vous frappez du plat de la main. Le verre fait "tic".', 'La vitre se fend en étoile, puis tombe comme de la pluie.', 'Vous hésitez. La vitre, non : elle se brise toute seule.'][n]],
        done: ['Les trois vitres sont tombées. Au bout de la galerie, la dernière porte n\'a plus rien pour tenir.'] })),
      gates: [{ id: 'verre', box: plan.gate, name: 'Une porte de verre', skin: 'veil', when: { done: ['eclat-1', 'eclat-2', 'eclat-3'] }, text: ['Derrière la vitre, une salle, une étiquette, et quelqu\'un qui vous attend debout.', 'La porte tient par trois vitres, ailleurs dans la galerie. Brisez-les.'] }],
      foes: plan.foes.map(([x, y], n) => [x, y, n % 2, Math.min(3, Math.floor(n / 2))]),
      warden: { name: 'Le Conservateur', at: plan.warden }, boss: { name: hall.boss, at: plan.boss },
      chests: plan.chests.map((at, n) => ({ id: 'coffre-' + (n + 1), at, name: n ? 'Un objet sans étiquette' : 'Une caisse à déballer', loot: { elixir: n ? 2 : 3 }, gold: 300 + number * 45 })),
      camps: [{ id: 'feu', at: plan.camp, name: 'Une lampe de lecture', text: 'Ce n\'est pas un feu, c\'est une lampe. Vous y posez une braise de votre lanterne. Voilà. Maintenant c\'est un feu.' }],
      signs: [{ id: 'plaque', at: plan.plaque, name: 'L\'étiquette', text: hall.kept }, { id: 'visite', at: plan.sign, name: 'Le panneau de la visite', text: ['Salle ' + number + ' sur ' + HALLS.length + ' : ' + hall.name + '.', hall.words] }],
      steps: [{ until: { done: ['eclat-1', 'eclat-2', 'eclat-3'] }, text: 'Briser les trois vitres de la galerie. Elles tiennent la dernière porte.' }, { until: { slain: ['boss'] }, text: 'La porte de verre est tombée. Vaincre ' + hall.boss + '.' }],
    } });
    delete area.region;
    Object.assign(area, { court: number, theme: themeOf(hall.like), chapter: 'LA COUR DE KOVAK / ' + number + ' SUR ' + HALLS.length });
    const find = key => area.entities.find(e => e.id === id + '.' + key);
    const before = number > 1 ? planOf(number - 1) : null, next = number < HALLS.length ? planOf(number + 1).entry : WELL_ENTRY;
    Object.assign(find('out'), before ? { name: 'Revenir à : ' + HALLS[i - 1].name, to: hallId(number - 1), tx: before.exit[0] + (before.exit[0] > before.boss[0] ? -2 : 2), ty: before.exit[1] } : { name: 'Sortir sur le perron', to: 'isle.cursed', tx: 56, ty: 25 });
    Object.assign(find('exit'), { glyph: '>', name: number < HALLS.length ? 'Salle suivante : ' + HALLS[number].name : 'La porte sans étiquette', to: number < HALLS.length ? hallId(number + 1) : 'court.well', tx: next[0], ty: next[1] });
    for (const e of area.entities) if (e.minor) { e.enemy = id + '.foe' + (/foe-(\d+)$/.exec(e.id)[1] - 1) % 2; e.minor = { ...e.minor, xp: Math.round(bandXp(number) * SHARE.foe), gold: 20 + number * 6 }; }
    area.entities.push({ id: id + '.miroitier', x: plan.smith[0], y: plan.smith[1], type: 'mirrorsmith', glyph: 'M', name: 'Le Miroitier', rank: hallRank(number), art: 'smith' });
    return area;
  });
  return [...halls, buildWell(themeOf('valombre'))];
}

const WELL_ENTRY = [34, 50];
function buildWell(theme) {
  const hearths = Array.from({ length: 7 }, (_, i) => { const a = Math.PI * (0.5 + (i + 0.5) * 2 / 7); return [Math.round(34 + Math.cos(a) * 14), Math.round(28 + Math.sin(a) * 11)]; });
  const giver = ['Aubin', 'Nacre', 'Blanche', 'Côme', 'Sylvain', 'Agathe', 'Alban'];
  const area = buildLair({ story: { id: 'court', name: 'la Cour', rank: 34, foes: [] }, lair: {
    part: 'well', name: 'Le Puits à l\'envers', subtitle: 'Clairval, vu d\'en dessous', levels: { from: 199, to: 200 }, door: [0, 0], size: [70, 58], soft: true, out: [34, 54], entry: WELL_ENTRY, exit: [34, 6],
    rooms: [{ name: 'La place, à l\'envers', shape: { round: [34, 28, 24, 19], even: true } }, { name: 'La dernière marche', shape: [29, 45, 11, 11] }, { name: 'Le bord', shape: [29, 4, 11, 8] }], halls: [],
    floors: [{ color: 'grass', at: [{ round: [34, 28, 22, 17] }] }, { color: 'path', at: [{ round: [34, 28, 7, 5] }, [33, 30, 3, 25]] }], light: [0.8, 1, 1.9], tone: { wall: [84, 78, 120], paving: [112, 104, 136] },
    monuments: [{ model: 'well', blocks: [3, 3], wide: 3.4, tall: 3, even: true, at: [[34, 24]] }, { model: 'lookingglass', blocks: [2, 1], wide: 2.6, tall: 3.8, even: true, at: [[16, 20], [52, 20], [14, 34], [54, 34]] }, { model: 'dead', wide: 4, tall: 5, at: [[20, 14], [48, 14]] }],
    torches: [[30, 46], [38, 46], [20, 16], [48, 16], [14, 28], [54, 28]],
    devices: hearths.map((at, i) => ({ id: 'foyer-' + (i + 1), kind: 'once', group: 'foyers', skin: 'hearth', weakens: true, tint: [1, 0.62, 0.2], at, name: 'Le brasero ' + de(giver[i]),
      text: i < 6 ? ['Vous posez la braise ' + de(giver[i]) + '. Le brasero prend d\'un coup, comme s\'il attendait depuis toujours.', 'En face, Kovak recule d\'un pas. Il met la main devant ses yeux. Il a l\'air de trouver cela beau.']
        : ['Vous posez la braise de Clairval. C\'est la même que celle d\'Alban.', 'Kovak ne recule pas, cette fois. Il regarde la flamme et dit, très bas : "Bonsoir."'], done: ['Sept feux, sept bonshommes. Il ne manque que le soleil.'] })),
    gates: [], foes: [], warden: { name: '-', at: [34, 34] }, boss: { name: 'Kovak', at: [34, 29] }, chests: [], camps: [{ id: 'feu', at: [31, 48], name: 'La dernière lampe', text: 'Votre lanterne, posée par terre. On a vu pire, comme dernier feu.' }],
    signs: [{ id: 'mot', at: [38, 49], name: 'Un mot sur la marche', text: ['"Tu peux encore t\'arrêter ici. J\'ai préparé une salle."', '"Tu peux aussi allumer les sept braseros. Je tiens à être honnête."'] }],
    steps: [{ until: { slain: ['boss'] }, text: 'Allumer les sept braseros autour de la place affaiblit Kovak. Puis lui parler. Puis se battre.' }],
  } });
  delete area.region;
  Object.assign(area, { court: HALLS.length + 1, open: true, theme, chapter: 'LE PUITS À L\'ENVERS' });
  area.entities = area.entities.filter(e => !e.id.endsWith('.warden') && !e.id.endsWith('.exit'));
  const last = planOf(HALLS.length), kovak = area.entities.find(e => e.id === 'court.well.boss');
  Object.assign(area.entities.find(e => e.id === 'court.well.out'), { name: 'Revenir à la galerie', to: hallId(HALLS.length), tx: last.exit[0] + (last.exit[0] > last.boss[0] ? -2 : 2), ty: last.exit[1] });
  Object.assign(kovak, { id: 'kovak', enemy: 'kovak', name: 'Kovak niv. 200', glyph: 'K' });
  area.steps = [{ text: area.steps[0].text, until: { slain: ['kovak'] } }];
  return area;
}

// What a thing brought back from the evening before takes away from the reflection.
export const TROUBLE = { hp: 0.15, attack: 0.08 };
const trouble = ({ hp, attack }) => ({ hp: Math.round(hp * TROUBLE.hp), attack: Math.round(attack * TROUBLE.attack) });
const LIKE_BOSS = { valombre: 'sentinel', citadel: 'last-king' };
// They were put under glass with everything they gave. One blow takes at most that share of
// their life, and that many great blows break it.
// Half beaten, a keeper goes back behind a new one.
const GLASS = { warden: { share: 1 / 8, panes: 2 }, boss: { share: 1 / 10, panes: 3 }, kovak: { share: 1 / 14, panes: 4 } };
// The travellers of the last halls carry more than their level says: so do the keepers.
const farther = (number, casts, more) => casts + more * Math.max(0, number - 6);
export function courtEnemies(cast) {
  const table = {};
  HALLS.forEach((hall, i) => {
    const number = i + 1, { from } = hallLevels(number), id = hallId(number), tier = Math.round(tierAt(from)), like = { valombre: ['wolf', 'shade'], citadel: ['veil.foe0', 'veil.foe1'] }[hall.like] || [hall.like + '.foe0', hall.like + '.foe1'];
    const base = { material: 'court.material', reflection: true };
    [0, 1].forEach(kind => { table[`${id}.foe${kind}`] = { ...base, page: 'court.foe', name: 'Reflet : ' + cast(hall.like)[kind], ...sizeFoe(from, tier, 8, 0.12, tier), armor: tier, ward: tier, xp: 0, gold: 0, art: 'shade', label: 's', like: like[kind],
      pattern: [['attack', 'heavy', 'attack'], ['attack', 'drain', 'heavy'], ['attack', 'sunder', 'attack'], ['attack', 'bind', 'attack', 'heavy'], ['attack', 'erase', 'heavy']][(number + kind * 2) % 5] }; });
    table[id + '.warden'] = { ...base, page: 'court.warden', name: 'Le Conservateur', ...sizeFoe(from + 2, tier, farther(number, 11, 0.25), farther(number, 0.145, 0.0015), tier), armor: tier, ward: tier, xp: Math.round(bandXp(number) * SHARE.warden), gold: 60 + number * 14, glass: GLASS.warden, art: 'skeleton', label: 'V', like: 'court.warden',
      pattern: [['attack', 'bind', 'attack', 'heavy'], ['sunder', 'attack', 'heavy'], ['attack', 'erase', 'drain', 'heavy']][number % 3] };
    table[id + '.boss'] = { ...base, name: hall.boss, ...sizeFoe(from + 4, tier, farther(number, 16, 0.4), farther(number, 0.16, 0.002), tier + 2), armor: tier + 2, ward: tier + 2, xp: Math.round(bandXp(number) * SHARE.boss), gold: 200 + number * 40, glass: GLASS.boss, art: 'sentinel', label: 'G', boss: true,
      like: LIKE_BOSS[hall.like] || hall.like + '.boss', pattern: hall.moves, rage: { attack: Math.round(tier / 4), pattern: hall.rage },
      soften: trouble(sizeFoe(from + 4, tier, farther(number, 16, 0.4), farther(number, 0.16, 0.002), tier + 2)),
      fall: ['Le reflet se fend, de haut en bas, sans un bruit. Derrière, il n\'y avait personne. Il n\'y avait que ce qu\'il gardait.', hall.words, 'Vous ouvrez la vitrine. La chose hésite, puis s\'en va, par la fenêtre, chez elle.'] };
  });
  const kovak = sizeFoe(200, 64, 30, 0.2, 66);
  table.kovak = { name: 'Kovak', ...kovak, armor: 66, ward: 66, xp: xpToNext(199), gold: 0, glass: GLASS.kovak, art: 'sentinel', label: 'K', boss: true, pattern: ['attack', 'bind', 'heavy', 'erase', 'drain'],
    rage: { attack: 18, pattern: ['gather', 'crush', 'bind', 'heavy', 'erase', 'mend'] }, soften: { hp: Math.round(kovak.hp * 0.045), attack: 7 } };
  return table;
}
// Arms nobody ever came back for.
export const COURT_ARMS = [
  { id: 'court.blade', kind: 'weapon', name: 'L\'Épée du premier donateur', text: 'Étiquette : "S\'en est séparé volontiers."', rank: hallRank(6), trait: { opener: 0.4, attack: 0.05 }, chest: 'court.h5.coffre-1' },
  { id: 'court.coat', kind: 'armor', name: 'Le Manteau d\'un visiteur', text: 'Il reste un ticket de vestiaire dans la poche. Il est daté de demain.', rank: hallRank(12), trait: { regen: 0.02, hp: 0.05 }, chest: 'court.h11.coffre-1' },
  { id: 'court.shear', kind: 'weapon', name: 'La Coupe-minuit', text: 'Elle sépare hier de demain, et accessoirement le reste.', rank: hallRank(18), trait: { finish: 0.35, leech: 0.05 }, chest: 'court.h17.coffre-1' },
  { id: 'court.mail', kind: 'armor', name: 'L\'Armure sans reflet', text: 'On ne se voit pas dedans. On s\'y sent très présent.', rank: hallRank(23), trait: { brace: 0.25, armor: 0.08 }, chest: 'court.h22.coffre-1' },
];
export const COURT_BESTIARY = {
  foe: ['Une image de créature, sans la créature. Elle fait les bons gestes, un peu en retard.', 'Elle se bat comme l\'original, en plus fort ; son point faible est le même.', 'Lumiere'],
  warden: ['Il époussette, il redresse, il compte. Il n\'aime pas les visiteurs qui touchent.', 'Son plumeau coud ou rature ; ses coups lourds ferment toujours la marche. Sous verre : deux grands coups le brisent.', 'Desordre'],
  boss: ['Ce qui reste quand on garde quelqu\'un trop longtemps : sa pose, sa voix, et le moment où il a signé.', 'Il a les gestes de l\'original, puis ceux de Kovak quand il se fend. Sous verre : trois grands coups le brisent, et il en remet un à mi-vie.', 'Lumiere'],
  kovak: ['Le reflet du premier homme qui ait demandé une nuit de plus. Il garde tout, et il ne sait pas pourquoi vous pleurez.', 'Les sept braseros l\'affaiblissent. Sous verre : quatre grands coups le brisent, brûlures et plaies passent dessous. Enragé, il s\'élance un tour sur six : brisez l\'élan, ou gardez.', 'Le matin'],
};
