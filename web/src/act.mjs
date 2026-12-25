// "La première ligne": the act of the Registry, after the end. Who wrote its first line, what he gave
// that evening, and what becomes of the oldest night of Kavok. Docs: ../../docs/GRAND_PLAN.md, LORE.md.
// Pure data and one place, the road under the well; its trial is in ordeals/act.mjs.
import { sizeFoe, tierAt } from './region-balance.mjs';

// The act begins when the story is over and the fourteen tales are told.
export const ACT_AFTER = ['peaks', 'coast', 'dunes', 'frost', 'wild', 'ash', 'veil', 'moor', 'gold', 'bone', 'spore', 'rust', 'reef', 'hour'].map(region => region + '.tale5');
export const actOpen = game => !!game.saga?.ending && ACT_AFTER.every(id => game.townQuests.completed.includes(id));

const CLERK = 'village.greffier', ALBAN = 'village.alban', LOST = 'crossroads.alban', ROAD = 'trial:act.tale4';
const event = (name, label) => ({ kind: 'event', event: name, label });
const socks = { gold: 12000, item: 'chaussettes', count: 1 };

export const ACT_NAME = 'La première ligne';
export const ACT_QUESTS = [
  { id: 'act.tale1', tale: 1, over: true, requires: ACT_AFTER, town: 'village', giver: CLERK, name: 'Juste une minute',
    offer: ['"J\'ai fini", dit-il. "La 4 131 est sèche. J\'ai tourné la page : derrière, il n\'y a rien. Alors j\'ai tourné dans l\'autre sens. Il en manque une, juste avant ma première."',
      '"On m\'avait dit : juste une minute. Cela fait vingt ans. Je voudrais rendre le livre, mais je ne sais pas à qui. Il n\'a parlé que d\'un puits, avec une troisième pierre qui bouge."',
      '"J\'ai essayé onze puits. Celui-ci est le douzième. Je suis assis à côté de la pierre depuis ce matin. Je n\'ose pas."'],
    reminder: 'La troisième pierre de la margelle, au puits de Clairval.',
    needs: [event('read:village.margelle', 'Troisième pierre de la margelle soulevée')],
    complete: ['"Une chaussette", dit le greffier. Il ouvre le livre, cherche la bonne colonne, ne la trouve pas, et referme.', '"À Rouillebois, on m\'a parlé de l\'autre. Il la gardait dans sa poche. Alors c\'est ici, chez lui. Et il n\'y est pas."', '"Où va-t-on", demande-t-il, "quand on ne rentre pas ?"'],
    after: 'Le greffier a remis la pierre droite. Elle bouge toujours.', reward: { gold: 3000 } },

  { id: 'act.tale2', tale: 2, requires: ['act.tale1'], town: 'village', giver: CLERK, name: 'Celui qui demande sa route',
    offer: ['"Il marche", dit le greffier. "C\'est tout ce que je sais de lui. Et quand on marche en rond, on repasse."', '"Senn, le berger, à la ville des Landes. Yvon, le pêcheur, au port de la Mer partie. Lucette, qui allume les réverbères de la Ville arrêtée. Ils ont l\'œil. Demandez-leur s\'il est repassé, depuis que les matins sont revenus."', '"Je vous accompagnerais bien. Mais on m\'a dit de tenir le livre."'],
    reminder: 'Trois personnes qui voient passer le monde : Senn dans les Landes, Yvon au port de la Mer partie, Lucette à la Ville arrêtée.',
    hears: {
      'moor.town.folk0': ['"Votre vieux monsieur ? Il est repassé la semaine dernière. Il m\'a redemandé le village au puits. Je lui ai dit : tout droit jusqu\'au Carrefour, puis la route du sud, trois cents pas."', '"Il m\'a remercié. Il est parti vers le nord."'],
      'reef.town.folk0': ['"Je lui ai fait un plan. Il l\'a regardé longtemps, très poliment. Il m\'a dit : il y a un trou, au milieu."', '"Il n\'y avait pas de trou. À cet endroit-là, j\'avais écrit CLAIRVAL. En grand."'],
      'hour.town.folk1': ['"Il s\'est assis sous mon réverbère. Il m\'a dit qu\'il y a dix routes, au Carrefour, et qu\'il en a pris neuf. Des centaines de fois chacune."', '"Je lui ai demandé : et la dixième ? Il m\'a regardée gentiment. Il a dit : quelle dixième ?"'],
    },
    needs: [event('hear:act.tale2:moor.town.folk0', 'Senn écouté, dans les Landes'), event('hear:act.tale2:reef.town.folk0', 'Yvon écouté, à la Mer partie'), event('hear:act.tale2:hour.town.folk1', 'Lucette écoutée, à la Ville arrêtée')],
    complete: ['Le greffier compte sur ses doigts. Il s\'arrête à neuf. Il garde le dixième en l\'air.', '"Il l\'a donnée", dit-il tout bas. "La route. C\'est cela, la 4 117. Il a donné à l\'eau la route de chez lui. On ne cherche pas ce qu\'on a donné. On passe devant, et on regarde à côté."', '"Il est au Carrefour. Il est à trois cents pas d\'ici. Il est à trois cents pas depuis vingt ans."'],
    after: 'Le greffier regarde vers le nord. "Trois cents pas", répète-t-il.', reward: { gold: 3000 } },

  { id: 'act.tale3', tale: 3, requires: ['act.tale2'], town: 'crossroads', giver: LOST, name: 'La ligne 4 117',
    offer: ['"Je ne reste pas", dit-il. "Je cherche un village. Il y a un puits. La troisième pierre..." "Bouge", dites-vous. Il vous regarde pour la première fois.', 'Vous lui montrez la route du sud. Il suit votre doigt, puis il regarde juste à côté. "Non. Là, il n\'y a rien. C\'est curieux, tout le monde me montre ce coin-là."', 'Il a une main dans sa poche. Il vérifie quelque chose.'],
    reminder: 'Le vieux monsieur attend au Carrefour, près de la route du sud. Il faut trouver quoi lui dire.', needs: [],
    prompt: ['Il va repartir. Il a déjà un pied sur la mauvaise route. Que faites-vous ?'],
    options: [
      { value: 'point', label: 'Lui montrer encore la route du sud', wrong: 'Il regarde votre main, pas la route. "Vous avez été très patient. Le berger aussi. Et le pêcheur." Il soulève son chapeau. "Il faut que j\'y aille. On m\'attend." Il fait quatre pas, et il revient.' },
      { value: 'waits', label: 'Lui dire que son fils l\'attend', wrong: '"Non", dit-il. Il le dit très doucement, pour ne pas vous faire de peine. "Non, il n\'attend plus. Cela, je ne l\'ai pas donné. Cela, je le sais."' },
      { value: 'sock', label: 'Lui tendre la chaussette trouée', reward: { gold: 3000 },
        line: ['Il la prend. Il sort l\'autre de sa poche, celle qui est reprisée deux fois. Il les pose l\'une contre l\'autre. Elles vont ensemble.', '"Je n\'avais pas fini", dit-il. "Il avait froid à un pied. Je lui ai dit : demain."',
          'Il reste longtemps sans rien dire. Puis il déplie une page, et il vous la donne. LIGNE 4 117. Objet : la route de la maison. Donnée par celui qui tient le livre, à son propre puits. Motif : "Il n\'y a plus personne."',
          'Coût : ne plus pouvoir rentrer. "J\'aurais dû y penser", dit Alban. "C\'est moi qui tiens la colonne."'],
        after: 'Alban tient les deux chaussettes dans une main. Il ne vérifie plus sa poche.' },
    ] },

  { id: 'act.tale4', tale: 4, requires: ['act.tale3'], town: 'crossroads', giver: LOST, ends: ALBAN, name: 'Quelqu\'un pour le reflet',
    offer: ['"Alors il y a une route, là", dit-il en regardant à côté. "Je vous crois. Vous avez l\'air de quelqu\'un qu\'on croit."', '"Elle est au fond du puits, avec le reste. Pour la reprendre, il faut la marcher des deux côtés à la fois. Moi en haut, et en bas quelqu\'un qui fasse comme moi, à l\'envers. Un reflet, en somme."', '"Je n\'en ai plus. Je l\'ai laissé travailler." Il vous regarde des pieds à la tête. "Vous, vous n\'en avez jamais eu. Cela vous fait une place de libre."'],
    reminder: 'Dire à Alban, au Carrefour, que vous êtes au rendez-vous, puis descendre par la troisième pierre du puits de Clairval.',
    trial: { label: 'Prendre la place de son reflet', text: ['"Je pars quand vous partez", dit Alban. "Je m\'arrête quand vous vous arrêtez. Il paraît que c\'est simple. Il faisait cela très bien."', 'Descendez par la troisième pierre, au puits de Clairval. Il marchera sur l\'autre rive : à droite quand vous allez à gauche.', 'Il n\'approche pas des flaques. Servez-vous-en : quand il s\'arrête, vous, vous avancez. À chaque passage, il faut être tous les deux sur les dalles claires en même temps.'] },
    needs: [event(ROAD, 'Route marchée des deux côtés, jusqu\'au bout')],
    complete: ['Il est devant la porte, une chaussette dans chaque main. Il a couru les derniers pas. Il a boutonné son manteau de travers.', '"Trois cents pas", dit Alban. "J\'avais apporté à manger."', 'Il lève la main pour frapper. Il regarde sa main. Il ne frappe pas.'],
    after: 'Alban regarde la porte. Elle est basse. Il se souvient d\'un temps où il ne le remarquait pas.', reward: { gold: 4000 } },

  { id: 'act.tale5', tale: 5, requires: ['act.tale4'], town: 'village', giver: CLERK, name: 'Encore une ligne',
    offer: ['Le greffier est debout. C\'est la première fois. Il n\'a plus le livre.', '"Il s\'est mis à écrire tout seul", dit-il. "Vous avez tout rendu, vous comprenez. Il est vide. Huit cents ans qu\'on lui apporte quelque chose chaque soir. Il a écrit : ligne 4 132. Il a écrit : objet, un matin. Et puis il a regardé vers chez vous."', '"Je l\'ai fermé. Il s\'est rouvert. Je me suis assis dessus. Il a sauté dans le puits. Je ne savais pas qu\'il pouvait sauter."'],
    reminder: 'Le Registre a sauté dans le puits de Clairval. Descendre par la troisième pierre, et lui tenir tête jusqu\'au bout de sa ligne.',
    needs: [{ kind: 'defeated', id: 'act.tale-livre', label: 'Registre refermé' }],
    complete: ['Le greffier reprend le livre et le secoue. Il en tombe un peu d\'eau, et une étoile.', '"Il ne voulait pas de mal", dit-il. "Il ne sait faire que cela. Personne ne lui avait jamais dit que la page était finie."', 'Il hésite. "À moi non plus."'],
    after: 'Le livre est fermé sur ses genoux. Le greffier a posé la main dessus, comme sur un chien.', reward: { gold: 8000, item: 'elixir', count: 5 } },

  { id: 'act.tale6', tale: 6, requires: ['act.tale5'], town: 'village', giver: ALBAN, name: 'Une nuit',
    offer: ['"Il m\'avait demandé si on pouvait recommencer demain", dit Alban. "J\'ai dit oui. Je ne lui mentais jamais. Et puis je suis sorti prendre de l\'eau."', '"Il y a vingt ans, je me suis penché, comme tous les soirs. Il n\'était plus dans le puits. L\'autre l\'avait mis ailleurs, au chaud, dans sa grande maison. J\'ai plongé les bras jusqu\'au coude. Il n\'y avait que de l\'eau."', '"La première page du livre est dedans, sur le petit lit. J\'ai laissé une case vide. Allez la lire. Moi, je n\'ai jamais pu."'],
    reminder: 'La première page du Registre est dans la petite maison, sur le petit lit.',
    needs: [event('read:in-village-maison.ligne', 'Première ligne du Registre lue')],
    prompt: ['Il a compris avant que vous parliez. "Elle est vide, je sais. Le coût. J\'ai demandé à quatre mille personnes ce que cela leur avait coûté. C\'était pour avoir une idée."', 'Puis il vous regarde, vraiment. À l\'est, le ciel hésite. "Vous n\'avez pas de reflet", dit-il lentement. "Et personne ne sait d\'où vous venez."', '"C\'est vous, demain", dit Alban. "Il n\'arrêtait pas de demander quand vous arriviez."', 'Entre ses mains, il y a une nuit, la première. Elle ne pèse rien. Il vous demande ce qu\'on en fait.'],
    options: [
      { value: 'end', label: 'La laisser finir', reward: socks, opens: ['hearth', 'window'],
        line: ['Il pousse la porte. Il s\'assied par terre, entre le grand lit et le petit, là où le plancher est usé. Vous vous asseyez à côté. La nuit dure ce que dure une nuit.', 'Vers la fin, quelqu\'un rit, une seule fois, tout bas. Alban ferme les yeux. "Ça suffit", dit-il. Il l\'a dit d\'un trait.', 'Il se lève, il va au mur de l\'est, et il ouvre. C\'était écrit derrière un dessin : "Demain, tu ouvres la fenêtre. Même si je dors."', 'Le matin entre. Il vous ressemble beaucoup. Dans la case vide, Alban écrit : "Coût : tous les matins. Rendus ce jour."'],
        after: '"J\'ai dormi", dit Alban. Il a l\'air de ne pas en revenir. "Je me suis réveillé, et il était tard. Il faisait jour depuis des heures. Personne ne m\'avait attendu."' },
      { value: 'give', label: 'La donner à tout le village', reward: socks,
        line: ['"Kavok", dit-il. Il n\'avait pas prononcé ce mot depuis huit cents ans. Tiens, c\'est pour toi. Et il ouvre les mains.', 'Cette nuit-là, à Clairval, personne n\'a mal nulle part. On rit derrière les volets, on ne sait pas de quoi. Aveline laisse brûler une fournée, et trouve cela très drôle.', 'Tard, une petite voix, trois maisons plus loin, demande si on pourra recommencer demain. "Oui", répond quelqu\'un. "Mais ce soir, ça suffit."', '"Ah", dit Alban, dans la rue. "C\'est donc comme cela qu\'on le dit." Dans la case vide, il écrit : "Coût : aucun. Il fallait la donner."'],
        after: '"Les enfants m\'ont demandé une histoire", dit Alban. "Celle des sept bonshommes. J\'ai pensé au soleil. J\'oubliais toujours le soleil."' },
      { value: 'walk', label: 'L\'emmener voir la mer', reward: socks,
        line: ['Il finit la reprise, debout, en trois points. L\'aiguille attendait depuis huit cents ans, elle n\'est même pas rouillée. Il plie la nuit, et il la met dans la chaussette.', '"Je ne la garde pas", précise-t-il. "Je la promène. Il n\'a jamais vu plus loin que le puits. Il demandait tout le temps ce qu\'il y avait après."', 'Il part au petit jour, par la route du sud, puis par les neuf autres. Une route qu\'on a reprise marche dans les deux sens. Chaque fois, il s\'arrête au bord de l\'eau, et il montre.', 'Le soir, il rentre. "Ça suffit pour aujourd\'hui", dit-il en posant ses souliers. Dans la case vide, il a écrit : "Coût : deux semelles."'],
        after: '"On a vu la mer", dit Alban. "Elle nous a rendu un coquillage. Je ne lui avais rien demandé." Il a du sable jusque dans les sourcils.' },
    ],
    echo: {
      [CLERK]: {
        end: ['"Il a écrit le dernier mot, et il m\'a serré la main", dit le greffier. "Il m\'a dit : merci d\'avoir tenu. J\'ai cherché mon parapluie. Je n\'en avais plus besoin."'],
        give: ['"Je me suis endormi sur la margelle", avoue le greffier. "Sans le livre. Je me suis réveillé avec une couverture. Personne n\'a voulu signer de reçu."'],
        walk: ['"Il m\'envoie des cartes", dit le greffier. "Il les écrit à deux : en bas, c\'est l\'écriture d\'un enfant, ou alors il s\'applique. Je les classe à Merveilles."'],
      },
      'village.folk0': {
        end: ['"Quelqu\'un a ouvert la fenêtre de la petite maison", dit Aveline. "On voit de la lumière dans l\'autre sens, maintenant. De dehors vers dedans."'],
        give: ['"J\'ai brûlé une fournée entière", dit Aveline. Elle en rit encore. "La meilleure nuit de ma vie. Mon petit veut recommencer. J\'ai dit : pas tous les soirs."'],
        walk: ['"Le vieux monsieur m\'achète deux brioches chaque matin", dit Aveline. "Il en mange une. Il donne l\'autre au premier enfant qu\'il croise. Il est très à cheval là-dessus."'],
      },
    } },
];

// --- Who and what is there, in the places that already exist -----------------------------
const CLERK_TEXT = 'Le greffier du Registre, au puits de Clairval. Il a posé son parapluie contre la margelle, fermé. C\'est la première fois que vous le voyez fermé.';
const down = (id, after) => ({ id, x: 29, y: 17, type: 'portal', glyph: '>', name: 'Le dessous de la troisième pierre', to: 'act.road', tx: 25, ty: 42, skin: 'mirror', tint: [1, 0.78, 0.42], after });
const REST = {
  village: [
    { id: CLERK, x: 31, y: 16, type: 'townsfolk', glyph: 'G', name: 'Un greffier sans parapluie', art: 'hero', text: [CLERK_TEXT], after: { over: true, finished: ACT_AFTER } },
    { id: 'village.margelle', x: 29, y: 17, type: 'notice', glyph: '?', name: 'La troisième pierre', verb: 'Soulever :', look: 'act-pierre', after: { during: 'act.tale1' },
      text: ['Une, deux, trois. Elle bouge. Tout le monde le sait, ici, et personne n\'a jamais regardé dessous.', 'Dessous, il y a une chaussette d\'enfant, très petite, trouée au talon. On avait commencé à la repriser. L\'aiguille est encore dedans, et le fil fait trois tours autour, pour ne pas se perdre jusqu\'au lendemain.'] },
    down('village.fond', { trying: 'act.tale4' }), down('village.fond-livre', { during: 'act.tale5' }),
    { id: ALBAN, x: 50, y: 24, type: 'townsfolk', glyph: 'A', name: 'Alban, septième Veilleur', art: 'hero', text: ['Alban est devant la petite maison. Il ne marche pas. On voit que cela lui demande encore un effort.'], after: { told: [ROAD] } },
  ],
  crossroads: [{ id: LOST, x: 34, y: 22, type: 'townsfolk', glyph: 'A', name: 'Un vieux monsieur pressé', art: 'hero', after: { finished: ['act.tale2'] }, gone: { told: [ROAD] },
    text: ['Un vieux monsieur, très droit. Il a de la boue jusqu\'aux genoux, et les souliers de quelqu\'un qui a fait tout le tour. Il tourne le dos à la route du sud.'] }],
  'in-village-maison': [{ id: 'in-village-maison.ligne', x: 9, y: 5, type: 'notice', glyph: '?', name: 'La première page', verb: 'Lire :', look: 'act-page', after: { asked: 'act.tale6' }, gone: { finished: ['act.tale6'] },
    text: ['Elle est posée sur le petit lit, bien à plat. LIGNE 1. Objet : une nuit. État : comme neuve. Donnée par moi.', 'Motif : "Il a demandé si on pouvait recommencer."', 'Coût : la case est vide. L\'encre a coulé tout autour. On voit qu\'il a posé la plume là, souvent, sans écrire.'] }],
};
export function layAct(world) { for (const [id, list] of Object.entries(REST)) { const area = world[id]; if (area.interior) area.entities.push(...list); else (area.crew ??= []).push(...list); } }

// --- The road under the well ---------------------------------------------------------------
// Two banks facing each other, eleven cells wide: the traveller's, and Alban's. '#' a bush, '~' a
// puddle he will not come near, 'o' the pale slab. Found and proved with artifacts/dev/act-boards.mjs;
// tests/ordeal-act.test.mjs walks them.
export const LEFT = 20, RIGHT = 34, WIDE = 11, HIGH = 7;
export const STAGES = [
  { top: 33, him: 10, mine: ['...........', '........o..', '.........#.', '......#....', '...........', '..#......#.', '..........#'], his: ['...........', '...o.......', '...........', '...........', '...........', '....~......', '...........'] },
  { top: 25, him: 0, mine: ['...........', '....#..o...', '...........', '......#....', '#......#...', '....#......', '...#.......'], his: ['...........', '~.......o..', '~..........', '...~.....~.', '....~......', '......~..~.', '.......~...'] },
  { top: 17, him: 1, mine: ['...........', '.....o#....', '...........', '#..#....#..', '#..##.....#', '..#........', '..#.#.....#'], his: ['..~........', '.~.~o..~~..', '...~..~~.~.', '..~..~.~...', '...~~......', '..~..~..~..', '~......~...'] },
];
export const GATE = LEFT + 5, MIRROR = LEFT + RIGHT + WIDE - 1;
export const slab = rows => { const y = rows.findIndex(row => row.includes('o')); return [rows[y].indexOf('o'), y]; };

export function buildRoad() {
  const W = 65, H = 60, grid = value => Array.from({ length: H }, () => Array(W).fill(value)), tiles = grid('~'), colors = grid('water'), blocked = grid(true), flora = [], entities = [];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if ((x + y * 2) % 5 === 0) tiles[y][x] = '-';
  const ground = (x, y, color = 'path', tile = ':') => { tiles[y][x] = tile; colors[y][x] = color; blocked[y][x] = false; };
  const land = (left, top, w, h, color) => { for (let y = top; y < top + h; y++) for (let x = left; x < left + w; x++) ground(x, y, color); };
  let key = 1; const plant = (kind, x, y, wide = 1.3) => { blocked[y][x] = true; flora.push({ x: x + 0.5, z: y + 0.5, kind, wide, key: key++, cells: [[x, y]] }); };
  const add = (id, x, y, type, glyph, name, extra) => entities.push({ id: 'act.' + id, x, y, type, glyph, name, ...extra });
  land(LEFT, 41, WIDE, 4, 'grass'); ground(GATE, 40);
  for (const [n, { top, mine, his }] of STAGES.entries()) {
    for (const [left, rows] of [[LEFT, mine], [RIGHT, his]]) {
      const [sx, sy] = slab(rows);
      rows.forEach((row, y) => [...row].forEach((char, x) => {
        const at = [left + x, top + y]; if (char === '~') return;
        ground(...at, Math.max(Math.abs(x - sx), Math.abs(y - sy)) <= 1 ? 'flagstone' : 'grass', Math.max(Math.abs(x - sx), Math.abs(y - sy)) <= 1 ? ':' : ',');
        if (char === '#') plant((x + y) % 3 ? 'bush' : 'rock', ...at);
      }));
      ground(left + 5, top - 1);
    }
    add('grille-' + (n + 1), GATE, top - 1, 'gate', '#', 'Un bout de route qui manque', { group: 'act.grille-' + (n + 1), skin: 'veil', tint: [0.5, 0.75, 1.5], across: true, count: 1, when: { told: [ROAD] }, stage: n,
      text: ['La route s\'arrête, et reprend un pas plus loin. Entre les deux, il y a de l\'eau, et votre place vide dedans.', 'Il faut être deux sur les dalles claires : vous ici, et lui en face.'] });
  }
  // Where both banks meet, the street, and the low door at the end of it.
  land(LEFT, 9, RIGHT + WIDE - LEFT, 7, 'grass'); for (let x = LEFT + 5; x <= RIGHT + 5; x++) ground(x, 14); for (let y = 10; y < 14; y++) for (const x of [31, 32, 33]) ground(x, y);
  for (const [kind, x, y, wide] of [['oak', 22, 10, 2.4], ['oak', 42, 10, 2.4], ['bush', 27, 10], ['bush', 37, 10], ['rock', 21, 44], ['bush', 29, 41], ['bush', 30, 44], ['willow', 21, 41, 2.2]]) plant(kind, x, y, wide);
  add('road.out', GATE, 44, 'portal', '<', 'Le puits de Clairval', { to: 'village', tx: 29, ty: 18, skin: 'mirror', tint: [0.72, 0.56, 1] });
  add('road.haut', 36, 12, 'portal', '>', 'La rue de Clairval', { to: 'village', tx: 48, ty: 25, skin: 'mirror', tint: [1, 0.78, 0.42], after: { told: [ROAD] } });
  add('tale-porte', 32, 10, 'notice', '?', 'Une porte basse, à l\'envers', { look: 'act-porte', wide: 1.5, text: ['C\'est la petite maison, vue d\'en dessous. La poignée est de l\'autre côté. Dans la fenêtre, il y a de la lumière, et l\'ombre de quelqu\'un qui se penche sur un petit lit.', 'Vous frappez. L\'ombre lève la tête. Ce n\'était qu\'un reflet : il n\'y a plus personne à l\'intérieur. Mais on avait laissé la lampe.'] });
  add('tale-mot', 28, 43, 'notice', '|', 'Le mot sous la pierre', { text: ['"Route de la maison. Trois cents pas. Ne pas la suivre en pleurant : on glisse."', 'Ici, vous êtes du côté de l\'eau. En face, sur l\'autre rive, quelqu\'un marche en haut. Quand vous allez à gauche, il va à droite. Il évite les flaques.'] });
  add('tale-alban', RIGHT + STAGES[0].him, 39, 'townsfolk', 'A', 'Alban, sur l\'autre rive', { art: 'hero', text: ['Il vous fait un signe de la main, de l\'autre côté de l\'eau.'], after: { trying: 'act.tale4' } });
  add('tale-livre', 23, 42, 'enemy', 'G', 'Le Registre niv. 198', { enemy: 'act.livre', after: { asked: 'act.tale5' }, hold: 8, minor: { name: 'Le Registre', level: 198, sized: BOOK, xp: 0, gold: 4000 },
    wait: ['Le Registre s\'ouvre, et cherche une page blanche. Il aura fini sa ligne', 'Le Registre aura fini sa ligne', 'La plume tremble au-dessus de la dernière case.'],
    says: ['"Ligne 4 132", écrit le livre. Il a une très belle écriture.', '"Objet : un matin. État : a beaucoup marché."', '"Donné par :" La plume attend. Personne ne vous a jamais donné.', '"Donné par : sans réponse." Il souligne deux fois.', '"Motif : encore une." Il rature. "Motif : une dernière."', '"Coût :" Il compte. Il tourne ses pages en arrière, de plus en plus vite.', '"Coût : tous les autres matins." Il relit. Il ne s\'attendait pas à cela.'],
    dawn: 'Le livre relit sa ligne, du début à la fin. Il pose la plume. Puis il se referme, tout seul, sans bruit, comme on ferme la porte d\'une chambre où quelqu\'un dort.' });
  return { id: 'act.road', name: 'La route sous le puits', subtitle: 'Trois cents pas, à l\'envers', width: W, height: H, large: true, open: true, overview: 31, plain: true, tone: { paving: [206, 196, 168] }, theme: 'valombre', chapter: 'LE REGISTRE', act: true,
    levels: '195 à 198', entry: [GATE, 42], tiles, colors, blocked, entities, flora, partAt: () => ({ name: 'La route sous le puits', levels: '195 à 198' }),
    lightPoints: [[GATE, 42], [32, 12], [GATE, 14], [RIGHT + 5, 14], ...STAGES.flatMap(({ top, mine, his }) => [[LEFT + slab(mine)[0], top + 1], [RIGHT + slab(his)[0], top + 1]])].map(([x, y]) => ({ x, y, r: 13, power: 0.9, color: [1.6, 1.15, 0.6] })) };
}

// Much to turn through: the line must have time to be written. It hits no harder than its level.
const BOOK = { tier: 198, ...sizeFoe(198, tierAt(198), 9, 0.15, 40), hp: 11500, armor: 40, ward: 40 };
export const ACT_ENEMIES = { 'act.livre': { name: 'Le Registre', ...BOOK, xp: 0, gold: 4000, art: 'shade', label: 'R', pattern: ['attack', 'bind', 'erase', 'heavy', 'attack', 'drain'], element: 'eau' } };
export const ACT_BESTIARY = { id: 'act.livre', name: 'Le Registre', region: 'Valombre', kind: 'Creature', text: 'On lui a apporté quelque chose chaque soir pendant huit cents ans. On lui a tout rendu en une saison. Il a faim, et il écrit très bien.', tactic: 'Il attache, puis il efface vos protections. Tenez jusqu\'au bout de sa ligne : il la relira.', weak: 'Terre' };

/** What to do next, for the panel; nothing before the act opens, nor once it is over. */
export function actObjective(game) {
  if (!actOpen(game)) return null;
  const { accepted, completed } = game.townQuests, quest = ACT_QUESTS.find(one => !completed.includes(one.id)); if (!quest) return null;
  return { chapter: 'LE REGISTRE / ' + quest.tale + ' SUR ' + ACT_QUESTS.length, title: quest.name,
    text: accepted.includes(quest.id) ? quest.reminder : quest.giver === LOST ? 'Trouver le vieux monsieur, au Carrefour des Veilleurs.' : quest.giver === ALBAN ? 'Parler à Alban, devant la petite maison de Clairval.' : 'Parler au greffier, au puits de Clairval.' };
}
