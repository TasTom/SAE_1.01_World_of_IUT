// The dungeon of le Grand Ossuaire: a long backbone above, its marrow below.
// The cracks only go down: one falls, finds the tooth that opens the neck, and
// comes back up by a way that opens from the inside.
export default {
  name: 'La Longue Échine', subtitle: 'De la queue à la nuque', walls: 'rock', floor: 'sand',
  door: [117, 64], size: [122, 64], out: [7, 15], entry: [10, 15], exit: [110, 12],
  sign: { name: 'Une vertèbre gravée', text: ['"Dragon numéro 12. Longueur : on n\'a pas fini."', 'L\'entrée passe entre deux os. L\'air y monte et descend, très lentement.', 'Rien de fragile ne vit là-dedans.'] },
  light: [2, 1.5, 0.8],
  rooms: [
    { name: 'La Queue', shape: { round: [13, 15, 10, 7] } },
    { name: 'La Cage des côtes', shape: { round: [38, 13, 12, 8] } },
    { name: 'Le Creux du cœur', shape: { round: [66, 15, 12, 8] } },
    { name: 'La Nuque', shape: { round: [101, 17, 17, 12] } },
    { name: 'La Moelle basse', shape: { round: [17, 47, 12, 9] }, floor: 'marshfloor' },
    { name: 'Le Nid des os', shape: { round: [47, 48, 12, 9] } },
    { name: 'La Fosse aux dents', shape: { round: [77, 48, 13, 9] }, floor: 'marshfloor' },
    { name: 'Le Souffle froid', shape: { round: [107, 50, 11, 8] } },
  ],
  halls: [
    { width: 2, points: [[14, 15], [38, 13], [66, 15]] }, { width: 1, points: [[76, 16], [86, 17]] },
    { width: 1, points: [[13, 21], [11, 30], [17, 40]] }, { width: 1, points: [[28, 48], [36, 48]] }, { width: 1, points: [[58, 48], [66, 48]] }, { width: 1, points: [[89, 49], [98, 50]] },
  ],
  monuments: [
    { model: 'rib', paint: 'bone', wide: 3, tall: 4, turn: 0, at: [[30, 8], [35, 7], [40, 7], [45, 8], [60, 9], [65, 9], [70, 10]] },
    { model: 'rib', paint: 'bone', wide: 2.4, tall: 2.6, at: [[8, 43], [24, 53], [40, 43], [54, 54], [70, 42], [84, 54], [101, 46], [113, 54]] },
    { model: 'rockC', paint: 'bone', wide: 2, tall: 1.6, blocks: [2, 2], ring: { at: [101, 17], radius: 13, count: 11 } },
    { model: 'crystal', paint: 'bone', wide: 0.8, tall: 1.8, at: [[70, 52], [73, 55], [80, 43], [85, 46], [81, 55], [75, 42]] },
  ],
  torches: [[8, 11], [18, 20], [29, 16], [47, 16], [57, 18], [75, 12], [8, 48], [25, 43], [12, 32], [39, 51], [56, 44], [68, 50], [86, 50], [98, 52], [114, 47], [88, 13], [113, 22], [100, 7], [97, 27]],

  passages: [
    { id: 'chute-1', at: [40, 17], to: [18, 43], skin: 'pit', name: 'Une fissure entre deux côtes', text: 'Vous glissez, très bas, entre deux os. On ne remonte pas par là.' },
    { id: 'chute-2', at: [66, 19], to: [77, 44], skin: 'pit', name: 'Une fissure sous le cœur', text: 'Vous tombez dans un bruit de dés. On ne remonte pas par là.' },
  ],
  devices: [
    { id: 'tendon', skin: 'lever', at: [13, 42], name: 'Un vieux tendon', text: ['Vous tirez. Loin au-dessus, un os se déplace, comme on remue un orteil.', 'Le passage vers la Queue est ouvert.'] },
    { id: 'souffle-1', skin: 'shard', weakens: true, at: [110, 48], name: 'Un souffle pris dans la glace', tint: [0.7, 0.95, 1], text: ['Vous libérez un dernier souffle de dragon. Il file vers la nuque.', 'Le Rongeur a horreur des courants d\'air.'] },
    { id: 'souffle-2', skin: 'shard', weakens: true, at: [22, 50], name: 'Un souffle pris dans la moelle', tint: [0.7, 0.95, 1], text: ['Le souffle s\'étire, bâille peut-être, et monte dans l\'échine.', 'Là-haut, le Rongeur frissonne.'] },
  ],
  gates: [
    { id: 'orteil', box: [8, 30, 8, 1], skin: 'slab', name: 'Un os en travers', when: { done: ['tendon'] }, text: ['L\'os bouge, mais seulement d\'en bas.', 'Un tendon le retient, de l\'autre côté.'] },
    { id: 'nuque', box: [80, 15, 1, 4], name: 'Les mâchoires de la nuque', text: ['Une mâchoire entière sert de porte. Il lui manque une dent.', 'La Mère des vautours collectionne ce genre de choses, tout en bas.'] },
  ],
  key: { name: 'Dent du douzième dragon', text: 'Longue comme le bras. Elle manque à une mâchoire, en haut de l\'échine.' },
  foes: [[24, 14, 0], [33, 14, 1], [52, 14, 0], [70, 13, 1, 1], [12, 25, 0], [14, 49, 1, 1], [32, 48, 0, 1], [62, 48, 1, 1], [73, 50, 0, 1], [82, 48, 1, 1], [94, 50, 0, 1]],
  warden: { name: 'La Mère des vautours', at: [47, 45], pattern: ['attack', 'drain', 'attack', 'heavy'], look: { model: 'bat', tall: 2.6, tint: '#c09a70', glow: '#fff0d0' },
    bestiary: ['Elle a pondu dans un crâne. Les petits trouvent la vue très bien.', 'Un drain au deuxième temps, un coup lourd au quatrième ; gardez la braise entre les deux.', 'Feu'] },
  boss: { name: 'Le Rongeur d\'échine', at: [102, 16], art: 'wolf', pattern: ['attack', 'sunder', 'attack', 'heavy', 'drain'], rage: ['heavy', 'attack', 'heavy', 'sunder'],
    look: { model: 'wolf', tall: 3.7, tint: '#e8dcc0', wears: ['spines'], glow: '#fff4d8', light: [1.6, 1.2, 0.7], emitter: 'spark' },
    bestiary: ['Il ronge le même os depuis mille ans. L\'os gagne.', 'Il brise la garde bien avant son coup lourd ; libérez les souffles pour l\'engourdir.', 'Froid'],
    fall: ['Le Rongeur lâche enfin son os et se couche en rond, comme un chien.', 'L\'échine craque de bout en bout. On dirait qu\'elle s\'étire. On dirait qu\'elle remercie.'] },
  prize: { slot: 'armor', name: 'Cuirasse de vertèbres', text: 'Elle se tient droite toute seule. Vous aussi, dedans.', trait: { firm: 1, armor: 0.15 } },
  chests: [
    { id: 'coffre-nid', key: true, at: [47, 54], name: 'Le nid aux dents', loot: { elixir: 1 }, gold: 60 },
    { id: 'coffre-souffle', at: [113, 50], name: 'Un sac gèle', loot: { elixir: 1 }, material: 3, gold: 58 },
    { id: 'coffre-moelle', at: [9, 50], name: 'Le paquetage d\'un compteur', loot: { tonic: 3 }, gold: 44 },
  ],
  camps: [{ id: 'feu-queue', at: [16, 11], name: 'Un feu de compteur d\'os', text: 'Quelqu\'un a compté les vertèbres au charbon. Il s\'est arrêté à soixante.' }, { id: 'feu-fosse', at: [79, 53], name: 'Un feu au fond', text: 'La fumée monte dans l\'échine. Vous l\'entendez tousser.' }],
  signs: [
    { id: 'avis', at: [18, 10], name: 'Un avis des compteurs', text: ['"Les fissures descendent. Elles ne montent pas. J\'ai essayé."', '"Pour revenir : la moelle basse, et le tendon."'] },
    { id: 'dent', at: [74, 19], name: 'Une mâchoire incomplète', text: ['Trente et une dents, et un trou.', 'Dans la poussière, des traces de griffes repartent vers la fissure.'] },
  ],
  quest: {
    giver: 'folk0', name: 'Demander la permission',
    offer: ['Mathurin ne taille rien, aujourd\'hui. Il écoute le sol.', '"Le douzième dragon a mal. Quelque chose le ronge par l\'intérieur, et j\'ai honte de tailler ses petits os pendant ce temps."', '"L\'entrée est aux Galeries de moelle. Un compteur y est descendu avant vous. Rendez la dent, retrouvez son paquetage, et chassez ce rongeur."'],
    reminder: 'La Longue Échine commence aux Galeries de moelle. On y descend facilement. Pour remonter, cherchez un tendon.',
    needs: [{ slain: 'warden', label: 'Voleuse de dents vaincue' }, { take: 'coffre-moelle', label: 'Paquetage du compteur retrouvé' }],
    complete: ['Mathurin pose la main sur une côte grande comme une porte, et demande quelque chose tout bas.', 'Il attend. Vous attendez. Un petit os se détache et roule jusqu\'à son pied.', '"Il dit merci", traduit Mathurin. "Et il dit que le compteur est rentré chez lui par la queue."'],
    after: 'Mathurin taille un tout petit voyageur en os. Il a votre nez, en mieux.',
  },
  steps: [
    { until: { has: ['key'] }, text: 'Descendre par une fissure et reprendre la dent à la Mère des vautours.' },
    { until: { done: ['tendon'] }, text: 'Remonter par la Moelle basse, à l\'ouest, en tirant le tendon.' },
    { until: { opened: 'nuque' }, text: 'Rendre la dent à la mâchoire, à l\'est du Creux du cœur.' },
    { until: { slain: ['boss'] }, text: 'La Nuque est ouverte. Vaincre le Rongeur d\'échine.' },
  ],
};
