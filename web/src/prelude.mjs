// Le Sentier de l'Aube: an optional, skippable introductory ridge above Clairval (~10 min).
// Teaches movement, gathering, chests, single & pack combat (intent, Guard, target switch),
// campfires, levers & dungeon gates, and a gentle mini-boss before descending into Valombre.
// Historical `createGame()` still spawns in `village` so existing saves and tests stay intact.

export const PRELUDE_ID = 'prelude';
export const PRELUDE_ENTRY = { x: 5, y: 14 };
export const PRELUDE_VILLAGE_ARRIVE = { x: 30, y: 22 };

export const PRELUDE_ENEMIES = {
  'prelude.wolf': {
    name: 'Jeune loup du seuil', hp: 16, attack: 4, defense: 0, xp: 7, gold: 4,
    art: 'wolf', label: 'w', tier: 1, element: 'feu',
    pattern: ['attack', 'heavy', 'attack'],
  },
  'prelude.warden': {
    name: 'Gardien du seuil', hp: 32, attack: 5, defense: 1, xp: 12, gold: 8,
    art: 'sentinel', label: 'G', boss: true, tier: 2, element: 'terre',
    pattern: ['attack', 'attack', 'heavy', 'gather', 'crush'],
  },
};

export const PRELUDE_BESTIARY = [
  {
    id: 'prelude.wolf', name: 'Jeune loup du seuil', region: 'Valombre', kind: 'Bete',
    text: 'Un louveteau qui s\'est aventure sur les hauteurs du sentier, avant la descente vers Clairval.',
    tactic: 'Il alterne coup simple et coup lourd ; observez la ligne doree et utilisez Garde [3].', weak: 'Feu',
  },
  {
    id: 'prelude.warden', name: 'Gardien du seuil', region: 'Valombre', kind: 'Gardien',
    text: 'Un veilleur de pierre erige autrefois pour eprouver ceux qui descendaient vers la vallee.',
    tactic: 'Il charge son coup avant d\'ecraser ; gardez votre Garde [3] et vos fioles pour ce moment.', weak: 'Terre',
  },
];

export function preludeStart(game) {
  game.area = PRELUDE_ID;
  game.x = PRELUDE_ENTRY.x;
  game.y = PRELUDE_ENTRY.y;
  game.visited = [PRELUDE_ID];
  game.campaign.checkpoint = { area: PRELUDE_ID, x: PRELUDE_ENTRY.x, y: PRELUDE_ENTRY.y };
  game.log = [
    'Vous reprenez souffle sur le Sentier de l\'Aube, au-dessus de Clairval.',
    'Arnaud vous attend quelques pas à l\'est. Un raccourci permet aussi de descendre tout de suite.',
  ];
  return game;
}

const WIDTH = 65, HEIGHT = 27;
const OPEN_TEXT = [
  'Le second levier cède dans un grincement sourd.',
  'La grille du fortin se lève lentement : le balcon sur Valombre est ouvert.',
];
const DOWN_TEXT = [
  'Le levier cède. Des chaînes bougent sous les dalles (1/2).',
  'Il faut aussi abaisser l\'autre levier, de l\'autre côté de la cour.',
];

export function buildPrelude({ map, stamp, rect, tree, entity }) {
  const a = map(PRELUDE_ID, 'Sentier de l\'Aube', 'Les hauteurs qui mènent à Clairval', ',', 'grass');
  a.province = 'Valombre';
  a.theme = 'meadow';
  a.entry = [PRELUDE_ENTRY.x, PRELUDE_ENTRY.y];

  // Natural ridge edge framing the sky path above the valley.
  for (let x = 0; x < WIDTH; x++) {
    for (const y of [0, 1, HEIGHT - 2, HEIGHT - 1]) {
      a.tiles[y][x] = '#'; a.colors[y][x] = 'stone'; a.blocked[y][x] = true;
    }
  }
  for (let y = 0; y < HEIGHT; y++) {
    for (const x of [0, WIDTH - 1]) {
      a.tiles[y][x] = '#'; a.colors[y][x] = 'stone'; a.blocked[y][x] = true;
    }
  }

  // Main dirt trail running west to east from the cairn to the descent.
  rect(a, 3, 13, 58, 3, ':', 'path');
  // Small courtyard paving at the starting cairn and the eastern balcony.
  rect(a, 4, 11, 8, 7, '.', 'flagstone');
  rect(a, 48, 10, 12, 9, '.', 'flagstone');
  // Campfire clearing.
  rect(a, 27, 10, 6, 7, ':', 'path');

  // Sunlit pond south of the herb meadow.
  rect(a, 18, 19, 5, 3, '~', 'water', true);
  stamp(a, 17, 19, ['.'], 'flower');
  stamp(a, 23, 20, ['.'], 'flower');

  // Small stone watch-fortin teaching levers & dungeon gates.
  // The east wall runs ridge-to-ridge so the balcony is truly sealed until both levers open the gate.
  rect(a, 37, 7, 9, 14, '.', 'flagstone');
  for (const [x, y, w, h] of [
    [36, 6, 11, 1], [36, 21, 11, 1],
    [36, 6, 1, 7], [36, 16, 1, 6],
    [46, 2, 1, 11], [46, 16, 1, 9],
  ]) rect(a, x, y, w, h, '#', 'stone', true);
  // Decorative interior pillars (clear of the central road and both alcoves).
  for (const [x, y] of [[39, 11], [43, 11], [39, 17], [43, 17]]) {
    a.tiles[y][x] = '#'; a.colors[y][x] = 'stone'; a.blocked[y][x] = true;
  }

  // Framing trees (5x4 footprint) and wildflowers along the quiet edges.
  for (const [x, y] of [
    [2, 2], [9, 2], [2, 20], [10, 20], [23, 2], [30, 2],
    [25, 20], [49, 2], [57, 2], [49, 20], [57, 20],
  ]) tree(a, x, y);
  stamp(a, 13, 16, ['* . *'], 'flower');
  stamp(a, 16, 12, ['. * .'], 'flower');
  stamp(a, 32, 9, ['* . *'], 'flower');
  stamp(a, 51, 17, ['. * .'], 'flower');
  // Starting stone cairn framing the north-west corner, clear of the skip portal.
  stamp(a, 3, 7, [' .-. ', '( + )', ' `-\' '], 'stone', true);

  // --- Stop 1: Welcome & optional instant skip ---
  entity(a, 'prelude-skip', 6, 11, 'portal', '>', 'Raccourci vers Clairval', {
    to: 'village', tx: PRELUDE_VILLAGE_ARRIVE.x, ty: PRELUDE_VILLAGE_ARRIVE.y,
  });
  entity(a, 'prelude-arnaud', 9, 14, 'elder', 'A', 'Arnaud, gardien du sentier', { like: 'village.folk-alban' });
  entity(a, 'prelude-bag', 12, 11, 'chest', '$', 'Un sac de voyage oublié', { loot: { tonic: 1 }, gold: 6 });

  // --- Stop 2: Gathering & first single duel ---
  entity(a, 'prelude-gather-sign', 17, 11, 'notice', '?', 'Note du gardien — cueillette et duel', {
    text: [
      'Ces fleurs claires sont des feuilles de lune. Marchez dessus ou appuyez sur [E] pour les cueillir.',
      'À Clairval, Lys l\'herboriste vous en demandera trois : celles-ci vous feront déjà une avance.',
      'Juste à l\'est rôde un jeune loup. En combat, lisez la ligne dorée : quand il prépare un coup lourd, utilisez Garde [3].',
    ],
  });
  entity(a, 'prelude-herb-1', 18, 12, 'herb', '!', 'Feuille de lune');
  entity(a, 'prelude-herb-2', 20, 17, 'herb', '!', 'Feuille de lune');
  entity(a, 'prelude-wolf-1', 23, 14, 'enemy', 'w', 'Jeune loup du seuil', { enemy: 'prelude.wolf' });

  // --- Stop 3: Campfire & gentle 2-wolf pack combat ---
  entity(a, 'prelude-camp', 29, 13, 'camp', '*', 'Le feu du sentier', {
    rest: 'Un feu restaure toute votre vie et votre aura, et garde votre point de retour. Près d\'un feu, vous pouvez aussi préparer vos techniques [T] et choisir votre voie [X] dès que vous êtes prêt.',
  });
  entity(a, 'prelude-camp-chest', 28, 10, 'chest', '$', 'Le coffre du campement', { loot: { tonic: 1 }, gold: 8 });
  entity(a, 'prelude-pack-sign', 31, 11, 'notice', '?', 'Note du gardien — combattre un groupe', {
    text: [
      'Deux louveteaux se tiennent ensemble à la sortie du camp. En combat de groupe, le garde du corps encaisse la moitié des coups destinés à son voisin.',
      'Utilisez [←] et [→] (ou cliquez) pour choisir votre cible, et pensez à garder un œil sur votre aura.',
    ],
  });
  entity(a, 'prelude-pack-1', 33, 14, 'enemy', 'w', 'Meute du seuil', {
    enemy: 'prelude.wolf',
    pack: [
      { part: [0.62, 0.56], role: null, beat: 0 },
      { enemyId: 'prelude.wolf', role: 'guard', part: [0.58, 0.52], beat: 0, level: 1, minor: null, affix: null, scale: 0 },
    ],
  });

  // --- Stop 4: Watch-fortin (levers, gate, side chest) ---
  entity(a, 'prelude-fort-sign', 38, 12, 'notice', '?', 'Note du gardien — portes et leviers', {
    text: [
      'Certains donjons ferment leurs grilles derrière deux leviers. Celui-ci en cache un au nord et un au sud de la cour.',
      'Profitez du détour : les coffres se cachent souvent hors de la route principale.',
    ],
  });
  entity(a, 'prelude-lever-n', 40, 8, 'lever', 'L', 'Le levier nord du fortin', { group: 'prelude', downText: DOWN_TEXT, openText: OPEN_TEXT });
  entity(a, 'prelude-lever-s', 40, 19, 'lever', 'L', 'Le levier sud du fortin', { group: 'prelude', downText: DOWN_TEXT, openText: OPEN_TEXT });
  entity(a, 'prelude-fort-chest', 44, 8, 'chest', '$', 'La réserve du veilleur', { loot: { tonic: 1 }, gold: 10 });
  for (const [i, y] of [13, 14, 15].entries()) {
    entity(a, 'prelude-gate-' + (i + 1), 46, y, 'gate', '#', 'La grille du fortin', {
      group: 'prelude',
      text: ['La grille de fer est baissée.', 'Deux leviers la commandent : l\'un au nord de la cour, l\'autre au sud.'],
    });
  }

  // --- Stop 5: Mini-boss & descent to Clairval ---
  entity(a, 'prelude-warden', 53, 14, 'enemy', 'G', 'Gardien du seuil', { enemy: 'prelude.warden' });
  entity(a, 'prelude-farewell', 56, 12, 'notice', '?', 'La borne de Valombre', {
    text: [
      'En bas, le feu de Clairval brille entre les arbres. Mira vous attend près du puits.',
      'Avec l\'or du sentier, Orren pourra vous forger une épée de fer dès votre arrivée.',
    ],
  });
  entity(a, 'prelude-to-village', 58, 14, 'portal', '>', 'Descente vers Clairval', {
    to: 'village', tx: PRELUDE_VILLAGE_ARRIVE.x, ty: PRELUDE_VILLAGE_ARRIVE.y,
  });

  return a;
}

export function preludeObjective(game) {
  const chapter = 'PROLOGUE / LE SENTIER DE L\'AUBE';
  if (!game.looted.includes('prelude-bag') && game.x < 14 && !game.defeated.includes('prelude-wolf-1')) {
    return { chapter, title: 'Premiers pas', text: 'Parlez à Arnaud, ouvrez le sac de voyage, ou prenez le raccourci vers Clairval.' };
  }
  if (!game.defeated.includes('prelude-wolf-1')) {
    return { chapter, title: 'La prairie et le loup', text: 'Cueillez une feuille de lune et affrontez le jeune loup. Garde [3] sur un coup lourd.' };
  }
  if (!game.defeated.includes('prelude-pack-1')) {
    return { chapter, title: 'Le camp et la meute', text: 'Reposez-vous au feu si besoin, puis affrontez les deux loups ensemble.' };
  }
  if (!game.looted.includes('prelude-gate-1')) {
    const down = ['prelude-lever-n', 'prelude-lever-s'].filter(id => game.looted.includes(id)).length;
    return { chapter, title: 'Le petit fortin', text: `Abaissez les deux leviers (${down}/2) au nord et au sud de la cour pour lever la grille.` };
  }
  if (!game.defeated.includes('prelude-warden')) {
    return { chapter, title: 'Le gardien du seuil', text: 'Vainquez le Gardien du seuil sur le balcon : lisez ses coups chargés avant d\'agir.' };
  }
  return { chapter, title: 'Vers Clairval', text: 'Empruntez la descente à l\'est pour rejoindre Mira et la vallée de Valombre.' };
}

export function preludeInteract(game, e, api) {
  if (e.id !== 'prelude-arnaud') return null;
  const done = game.defeated.includes('prelude-warden');
  api.open(game, 'dialog', 'Arnaud / Gardien du sentier', done
    ? [
      '"Vous avez passé le seuil sans trembler. La vallée vous attend, juste en bas."',
      '"Mira garde le feu près du puits de Clairval. Passez voir Orren avec votre or : une épée de fer vous fera un bon départ."',
    ]
    : [
      '"Doucement, voyageur. Personne ne tombe dans la vallée sans reprendre pied d\'abord."',
      '"Cinq petits arrêts sur ce sentier : un sac de voyage, une fleur à cueillir, un loup, un feu et sa meute, puis le fortin et son gardien."',
      '"Si vous connaissez déjà la route, le raccourci juste au nord vous mène directement à Clairval. Sinon, suivez les lanternes vers l\'est."',
    ], 'elder');
  return true;
}
