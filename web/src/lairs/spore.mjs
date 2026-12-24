// The dungeon of les Lueurs profondes: two colours of light for the whole cave.
// Threads part for one colour, close for the other; the caps that switch them
// stand in several rooms.
const BLUE = [0.3, 0.8, 1], VIOLET = [0.85, 0.4, 1];
const cap = (id, colour, at, name, drives) => ({ id, kind: 'toggle', skin: 'glowcap', at, name, tint: colour === 'bleu' ? BLUE : VIOLET, ...(drives ? { drives } : {}),
  text: ['Le chapeau s\'ouvre. Tout ce qui est ' + colour + ' s\'allume d\'un bout à l\'autre de la grotte.'], off: ['Le chapeau se referme. Le ' + colour + ' s\'éteint partout à la fois.'] });
export default {
  name: 'Le Dortoir des deux lueurs', subtitle: 'Parlez bas, il fait bleu', walls: 'rock', floor: 'moss',
  door: [92, 23], size: [102, 82], out: [12, 12], entry: [15, 12], exit: [62, 70],
  sign: { name: 'Un chapeau taillé en pancarte', text: ['"Dortoir. Deux veilleuses : la bleue, la violette. Éteindre en sortant."', 'Un ronflement en sort. Ce n\'est pas un ronflement d\'homme.', 'Même les Lampebassiens entrent ici à plusieurs.'] },
  light: [0.7, 1.7, 1.8],
  rooms: [
    { name: 'Le Pas de nuit', shape: { round: [18, 12, 10, 7] } },
    { name: 'La Salle des veilleuses', shape: { round: [51, 40, 14, 10] } },
    { name: 'La Voûte du dormeur', shape: { round: [54, 12, 14, 8] }, floor: 'forestfloor' },
    { name: 'Les Lits de feutre', shape: { round: [16, 40, 11, 9] }, floor: 'forestfloor' },
    { name: 'Le Placard violet', shape: { round: [17, 66, 10, 7] } },
    { name: 'Le Bain de lumière', shape: { round: [86, 42, 11, 9] }, floor: 'forestfloor' },
    { name: 'Le Placard bleu', shape: { round: [86, 15, 10, 7] } },
    { name: 'Le Lit du Vieux Chapeau', shape: { round: [52, 68, 18, 10] } },
  ],
  halls: [
    { width: 1, points: [[25, 16], [34, 26], [42, 34]] }, { width: 1, points: [[53, 32], [54, 18]] }, { width: 1, points: [[39, 41], [25, 41]] }, { width: 1, points: [[63, 41], [77, 42]] },
    { width: 1, points: [[16, 47], [17, 61]] }, { width: 1, points: [[86, 35], [86, 20]] }, { width: 2, points: [[51, 47], [52, 60]] },
  ],
  pools: [{ at: [{ round: [90, 46, 4, 3] }, { round: [44, 44, 3, 2] }] }],
  monuments: [
    { model: 'glowcap', paint: 'glow', blocks: [2, 2], wide: 2.6, tall: 3, light: [0.35, 1.5, 1.5], at: [[13, 8], [42, 38], [60, 34], [46, 8], [10, 36], [22, 45], [92, 38], [90, 12], [40, 66], [64, 65], [24, 68]] },
    { model: 'glowcap', paint: 'crystal', blocks: [2, 2], wide: 2.4, tall: 2.6, light: [1.2, 0.5, 1.6], at: [[24, 9], [45, 34], [60, 46], [63, 10], [10, 44], [80, 38], [81, 12], [45, 74], [60, 74], [11, 63]] },
    { model: 'rockC', paint: 'rock', wide: 1.4, tall: 2, at: [[20, 17], [57, 48], [48, 16], [20, 34], [80, 47], [92, 18], [36, 70], [68, 70]] },
  ],
  torches: [[14, 17], [34, 24], [50, 32], [62, 42], [60, 15], [42, 12], [24, 37], [8, 41], [16, 54], [12, 69], [86, 28], [78, 45], [48, 54], [38, 64], [67, 63]],

  devices: [
    cap('bleu', 'bleu', [47, 39], 'La veilleuse bleue'), cap('violet', 'violet', [55, 39], 'La veilleuse violette'),
    cap('bleu-lits', 'bleu', [13, 40], 'Un chapeau bleu de chevet', 'bleu'), cap('violet-bain', 'violet', [84, 41], 'Un chapeau violet mouillé', 'violet'),
    { id: 'source-1', group: 'sources', skin: 'shard', at: [54, 8], name: 'Le rêve du nord', tint: [1, 0.95, 0.7], text: ['Vous touchez le rêve. Il parle d\'un escalier qui monte, monte, et débouche dehors.'], done: ['Les trois rêves se sont envolés. Au sud, le filament se déchire : quelqu\'un va se réveiller.'] },
    { id: 'source-2', group: 'sources', skin: 'shard', at: [14, 68], name: 'Le rêve de l\'ouest', tint: [1, 0.95, 0.7], text: ['Un rêve tout petit : une main, et une autre main dedans.'], done: ['Les trois rêves se sont envolés. Au sud, le filament se déchire : quelqu\'un va se réveiller.'] },
    { id: 'source-3', group: 'sources', skin: 'shard', at: [88, 14], name: 'Le rêve de l\'est', tint: [1, 0.95, 0.7], text: ['Un rêve jaune et rond, que personne ici ne saurait nommer.'], done: ['Les trois rêves se sont envolés. Au sud, le filament se déchire : quelqu\'un va se réveiller.'] },
    { id: 'eau-claire', skin: 'wheel', weakens: true, at: [92, 42], name: 'La vanne du bain', tint: [0.5, 0.75, 0.9], text: ['L\'eau tiède s\'en va. Le Vieux Chapeau n\'aime pas dormir au sec.', 'Il se battra ramolli.'] },
  ],
  gates: [
    { id: 'fil-nord', box: [51, 24, 6, 1], skin: 'veil', tint: BLUE, name: 'Le fil bleu seul', when: { set: { bleu: true, violet: false } }, text: ['Le fil porte un point bleu allumé et un point violet éteint.', 'Bleu allumé, violet éteint : il s\'écarterait.'] },
    { id: 'fil-ouest', box: [32, 39, 1, 5], skin: 'veil', tint: VIOLET, name: 'Le fil violet seul', when: { set: { bleu: false, violet: true } }, text: ['Le fil porte un point violet allumé et un point bleu éteint.', 'Violet allumé, bleu éteint : il s\'écarterait.'] },
    { id: 'fil-est', box: [70, 39, 1, 6], skin: 'veil', tint: [0.8, 0.75, 1], name: 'Le fil aux deux couleurs', when: { set: { bleu: true, violet: true } }, text: ['Le fil porte deux points allumés, un bleu, un violet.', 'Il s\'écarterait si les deux veilleuses brûlaient.'] },
    { id: 'fil-lits', box: [14, 54, 6, 1], skin: 'veil', tint: BLUE, name: 'Le fil du placard violet', when: { set: { bleu: true } }, text: ['Un seul point, bleu, allumé.', 'Il y a un chapeau bleu, tout près, au chevet des lits.'] },
    { id: 'fil-bain', box: [84, 27, 5, 1], skin: 'veil', tint: VIOLET, name: 'Le fil du placard bleu', when: { set: { violet: false } }, text: ['Un seul point, violet, éteint.', 'Il y a un chapeau violet, tout près, au bord du bain.'] },
    { id: 'fil-sud', box: [48, 54, 8, 1], skin: 'roots', name: 'Le filament du dormeur', when: { done: ['source-1', 'source-2', 'source-3'] }, text: ['Trois rêves passent dans ce filament, très lentement.', 'Tant que quelqu\'un les rêve, il ne cédera pas.'] },
  ],
  foes: [[30, 22, 0], [50, 44, 0], [57, 41, 1], [49, 13, 1, 1], [60, 12, 0, 1], [20, 38, 0], [16, 57, 1, 1], [20, 64, 0, 1], [82, 45, 1, 1], [86, 32, 0, 1], [83, 16, 1, 1]],
  warden: { name: 'Le Dormeur bleu', at: [54, 14], pattern: ['attack', 'venom', 'mend', 'heavy'], look: { model: 'skeleton', tall: 2.9, tint: '#50b8f0', wears: ['crown'], glow: '#90f0ff', light: [0.4, 1, 1.6], emitter: 'spark' },
    bestiary: ['Il s\'est couché cinq minutes. Un champignon l\'a bordé.', 'Il se soigne au troisième temps ; gardez votre meilleur coup pour juste après.', 'Compagnie'] },
  boss: { name: 'Le Vieux Chapeau', at: [52, 69], art: 'colossus', pattern: ['attack', 'venom', 'heavy', 'drain', 'mend'], rage: ['heavy', 'venom', 'heavy', 'drain'],
    look: { body: 'toadstool', tall: 4, tint: '#b04ad0', glow: '#7af0ff', light: [1.3, 0.8, 2.2], emitter: 'spark' },
    bestiary: ['Le premier champignon de la montagne. Il dormait. Il n\'est pas du matin.', 'Venin, puis coup lourd ; une fois furieux, il ne se soigne plus, c\'est le moment.', 'Compagnie'],
    fall: ['Le Vieux Chapeau s\'assoit, bat des paupières et regarde autour de lui.', '"Il est quelle heure ?" Personne n\'a jamais su répondre à ça, ici. Il se rendort, content.'] },
  prize: { slot: 'weapon', name: 'Bâton des deux lueurs', text: 'Bleu d\'un côté, violet de l\'autre. Frappez avec celui que vous voulez.', trait: { magic: 0.12 } },
  chests: [
    { id: 'coffre-lits', at: [9, 40], name: 'Une table de chevet', loot: { tonic: 3 }, gold: 50 },
    { id: 'coffre-violet', at: [21, 69], name: 'Un pot de violet', loot: { elixir: 1 }, material: 3, gold: 62 },
    { id: 'coffre-bleu', at: [84, 11], name: 'Un pot de bleu', loot: { elixir: 2 }, gold: 66 },
  ],
  camps: [{ id: 'feu-pas', at: [20, 13], name: 'La lampe du veilleur', text: 'Vous parlez à la lampe. Elle remonte un peu.' }, { id: 'feu-veille', at: [51, 46], name: 'Un feu qui chuchote', text: 'Le bois craque à voix basse, par politesse.' }],
  signs: [
    { id: 'consigne', at: [22, 16], name: 'La consigne du dortoir', text: ['"Chaque fil porte ses points de couleur. Allumé veut dire allumé. Éteint veut dire éteint."', '"Il n\'y a qu\'un bleu et qu\'un violet pour tout le dortoir."', '"Trois rêves tiennent la dernière porte. Laissez-les partir doucement."'] },
    { id: 'lit', at: [22, 41], name: 'Une étiquette de lit', text: ['"Réserve. Ne pas réveiller avant le matin."', 'Personne, ici, n\'a jamais dit quand c\'était.'] },
  ],
  quest: {
    giver: 'folk1', name: 'Le petit bruit qui manque',
    offer: ['Anicet lève un doigt. Vous vous taisez. Il compte sur l\'autre main.', '"La goutte, le pont, les pioches, et... non. Il manquait un ronflement. Un très vieux. Il s\'est arrêté, et depuis plus personne ne rêve."', '"Le dortoir est au nord, dans les Jardins de moisissure. Relâchez les rêves, et rendormez celui qui ronflait. Gentiment, si possible."'],
    reminder: 'Le Dortoir des deux lueurs est au nord, dans les Jardins de moisissure. Trois rêves y sont retenus.',
    needs: [{ take: ['source-1', 'source-2', 'source-3'], label: 'Rêves relâchés' }],
    complete: ['Anicet lève un doigt. La place entière écoute.', 'Très loin, sous la montagne, quelque chose d\'énorme se met à ronfler.', '"Voilà", souffle Anicet. "Le compte y est." Il bâille, et toute la ville bâille avec lui.'],
    after: 'Anicet note "ronflement : oui" dans son carnet, trois fois par jour, avec un grand sourire.',
  },
  steps: [
    { until: { done: ['source-1'] }, text: 'Libérer trois rêves. Au nord : la veilleuse bleue seule.' },
    { until: { done: ['source-2'] }, text: 'À l\'ouest : la violette seule pour entrer, puis le chapeau bleu de chevet.' },
    { until: { done: ['source-3'] }, text: 'À l\'est : les deux veilleuses pour entrer, puis le chapeau violet du bain.' },
    { until: { slain: ['boss'] }, text: 'Le filament du sud est tombé. Vaincre le Vieux Chapeau.' },
  ],
};
