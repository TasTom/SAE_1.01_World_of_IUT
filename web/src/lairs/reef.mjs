// The dungeon of la Mer partie: the palace of the sea, room by room, with no
// corridors left. Bubbles carry the traveller; three far rooms must be cleared,
// then three conches call the tide in its order.
const AWAY = [0.45, 0.85, 1], HOME = [1, 0.6, 0.75];
const bubble = (id, at, to, name, text, tint) => ({ id, at, to, skin: 'bubble', name, text, tint });
const conch = (id, step, at, name, tint, text) => ({ id, kind: 'order', group: 'maree', step, skin: 'conch', at, name, tint, text,
  wrong: ["Les conques se taisent toutes, un peu gênées. Ce n'est pas ainsi que la mer revient.", "Reprenez depuis le début."],
  done: ["Murmure, roulement, cri. Le palais entier se souvient. Au nord, le corail s'écarte."] });
export default {
  name: "Le Palais sans eau", subtitle: "Elle a laissé les clefs", walls: 'rock', floor: 'sand',
  door: [120, 28], size: [106, 86], out: [10, 74], entry: [13, 74], exit: [66, 9],
  sign: { name: "Un mot sous un galet", text: ["\"Je sors. Ne touchez pas aux lampes.\"", "L'escalier descend entre deux coraux. Une bulle grosse comme une vache monte, tourne, et repart.", "Les crabes eux-mêmes passent au large."] },
  tone: { rock: [150, 104, 124], wall: [176, 130, 140] }, light: [0.6, 1.6, 1.7],
  rooms: [
    { name: "Le Vestibule de sel", shape: { round: [14, 74, 10, 7] } },
    { name: "La Grande Nacre", shape: { round: [52, 64, 15, 11] } },
    { name: "Le Jardin clos", shape: { round: [15, 44, 11, 9] }, floor: 'moss' },
    { name: "Le Grenier aux ancres", shape: { round: [16, 15, 11, 9] } },
    { name: "La Salle des filets", shape: { round: [91, 66, 11, 9] } },
    { name: "Le Couloir des échos", shape: { round: [90, 34, 11, 10] }, floor: 'moss' },
    { name: "La Salle des conques", shape: { round: [52, 36, 12, 8] } },
    { name: "Le Lit de la mer", shape: { round: [54, 11, 17, 8] } },
  ],
  halls: [
    { width: 1, points: [[22, 73], [32, 68], [40, 65]] }, { width: 2, points: [[52, 56], [52, 42]] }, { width: 2, points: [[53, 30], [53, 17]] },
  ],
  pools: [{ at: [{ round: [45, 70, 4, 2] }, { round: [92, 40, 4, 2] }, { round: [9, 40, 3, 2] }] }],
  monuments: [
    { model: 'coral', paint: 'pink', blocks: [2, 2], wide: 2.8, tall: 3, at: [[8, 48], [20, 38], [62, 70], [44, 58], [98, 70], [96, 28], [44, 40], [42, 8]] },
    { model: 'coral', paint: 'violet', blocks: [2, 2], wide: 2.6, tall: 2.8, at: [[22, 50], [11, 10], [60, 57], [84, 60], [84, 42], [60, 40], [66, 14]] },
    { model: 'coral', paint: 'teal', blocks: [2, 2], wide: 2.4, tall: 2.4, at: [[10, 70], [22, 20], [42, 66], [97, 61], [98, 38], [59, 32], [44, 15]] },
    { model: 'conch', paint: 'bone', blocks: [2, 2], wide: 2.8, tall: 2, at: [[57, 71], [18, 78], [84, 71], [82, 30]] },
    { model: 'anchor', wide: 1, tall: 2.6, even: true, at: [[10, 18], [14, 9], [20, 10], [23, 15], [8, 14], [16, 21]] },
    { model: 'pillar', paint: 'bone', wide: 1, tall: 3, even: true, at: [[47, 52], [56, 52], [48, 26], [57, 26]] },
  ],
  torches: [[8, 77], [18, 70], [30, 67], [40, 60], [64, 62], [50, 73], [9, 52], [23, 42], [9, 9], [24, 12], [82, 66], [99, 65], [82, 36], [98, 33], [42, 37], [62, 36], [48, 47], [57, 47], [41, 12], [67, 11], [49, 5], [59, 5]],

  passages: [
    bubble('b-jardin', [41, 61], [15, 49], "Une bulle qui sent l'algue", "La bulle se referme sans bruit, monte, hésite, et vous pose dans un jardin.", AWAY),
    bubble('b-nacre-1', [22, 46], [45, 63], "Une bulle nacrée", "Vous revenez dans la Grande Nacre, un peu humide.", HOME),
    bubble('b-ancres', [13, 38], [16, 18], "Une bulle qui tinte", "Des ancres vous frôlent. La bulle choisit une place entre deux.", AWAY),
    bubble('b-retour', [19, 18], [16, 41], "Une bulle verte", "Vous retombez dans le Jardin clos, comme une feuille.", HOME),
    bubble('b-filets', [64, 65], [87, 64], "Une bulle prise dans un filet", "La bulle tire, tire, et le filet lâche. Vous aussi, un peu.", AWAY),
    bubble('b-nacre-2', [84, 67], [60, 64], "Une bulle nacrée", "Vous revenez dans la Grande Nacre, un peu humide.", HOME),
    bubble('b-echos', [93, 60], [89, 38], "Une bulle qui répète", "La bulle dit \"bulle\", trois fois, de moins en moins fort.", AWAY),
    bubble('b-bas', [83, 35], [90, 63], "Une bulle sourde", "Vous descendez parmi les filets, sans un bruit.", HOME),
  ],
  devices: [
    conch('murmure', 0, [45, 34], "La conque qui murmure", [0.6, 0.9, 1], ["Vous soufflez. Un murmure glisse sur le sable, loin, comme une robe."]),
    conch('cri', 2, [52, 32], "La conque qui crie", [1, 0.5, 0.5], ["Vous soufflez. Un cri de mouette, d'enfant et de vague à la fois."]),
    conch('roulement', 1, [59, 36], "La conque qui roule", [1, 0.8, 0.5], ["Vous soufflez. Un roulement de galets passe sous vos pieds."]),
    { id: 'lampe', skin: 'wheel', weakens: true, at: [96, 34], name: "La molette des lampes", tint: [0.5, 0.9, 0.85], text: ["Vous baissez toutes les lampes du palais, d'un quart de tour.", "La Lanterne des grands fonds voit moins bien. Elle fronce quelque chose."] },
  ],
  gates: [
    { id: 'nacre', box: [48, 50, 9, 1], skin: 'coral', name: "Le corail des trois salles", when: { slain: ['foe-5', 'foe-8', 'warden'] }, text: ["Trois branches, trois pinces gravées : une ancre, un filet, une oreille.", "Le corail s'ouvrira quand ces trois salles seront tranquilles. Les bulles y mènent."] },
    { id: 'maree', box: [49, 23, 9, 1], skin: 'coral', name: "Le corail de la chambre", when: { done: ['murmure', 'roulement', 'cri'] }, text: ["Derrière, on entend respirer. Ce n'est pas la mer. C'est ce qui dort à sa place.", "Trois conques savent appeler la marée. Dans l'ordre où elle vient."] },
  ],
  foes: [[33, 67, 0], [50, 60, 1], [56, 67, 0], [19, 43, 1], [16, 13, 0, 1], [11, 45, 0], [88, 70, 0, 1], [94, 67, 1, 1], [52, 46, 0, 1], [55, 38, 1, 1]],
  warden: { name: "L'Écho de la noyée", at: [91, 31], pattern: ['attack', 'drain', 'attack', 'venom'], look: { model: 'skeleton', tall: 2.8, tint: '#8ae8dc', wears: ['shells', 'crown'], glow: '#c8fff4', light: [0.5, 1.5, 1.4], emitter: 'spark' },
    bestiary: ["Elle répond toujours. Il y a très longtemps que personne ne lui a posé de question.", "Drain au deuxième temps, venin au quatrième ; ne laissez pas le combat traîner.", "Feu"] },
  boss: { name: "La Lanterne des grands fonds", at: [54, 10], art: 'colossus', pattern: ['attack', 'heavy', 'venom', 'attack', 'drain'], rage: ['heavy', 'venom', 'heavy', 'attack'],
    look: { body: 'angler', tall: 3.8, tint: '#5a4a7a', glow: '#a0fff0', light: [0.8, 2, 1.9], emitter: 'spark' },
    bestiary: ["Quand la mer est partie, elle dormait. Elle s'est réveillée sur le parquet.", "Sa lampe attire, sa mâchoire suit ; gardez au deuxième temps, et baissez les lampes avant d'entrer.", "Obscurite"],
    fall: ["La Lanterne s'éteint, se rallume, s'éteint. Elle regarde la petite flaque où elle dormait.", "Vous versez votre gourde dedans. Ce n'est pas grand-chose. Elle s'y couche quand même, et soupire comme une marée."] },
  prize: { slot: 'armor', name: "Cuirasse de haute mer", text: "Portez-la à l'oreille : on entend quelqu'un dire \"j'arrive\".", trait: { mana: 0.1, kindle: 0.04 } },
  chests: [
    { id: 'coffre-ancres', at: [9, 16], name: "Un coffre d'amarres", loot: { elixir: 1 }, material: 3, gold: 68 },
    { id: 'coffre-filets', at: [99, 68], name: "Une nasse pleine", loot: { tonic: 3 }, gold: 58 },
    { id: 'coffre-jardin', at: [8, 45], name: "Une huître de salon", loot: { elixir: 2 }, gold: 72 },
  ],
  keepsakes: [{ id: 'assiette', at: [97, 65], name: "Une assiette en fer-blanc", text: ["Au dos, gravé à la pointe : \"Alan. Garde-moi du dessert.\"", "Elle est propre. Une flèche de charbon, sur le mur, monte vers la surface."] }],
  camps: [{ id: 'feu-sel', at: [18, 76], name: "Un feu de bois flotté", text: "Les flammes sont vertes et bleues, à cause du sel. C'est la plus jolie chose du palais." }, { id: 'feu-nacre', at: [52, 69], name: "Le brasero de nacre", text: "La lumière tourne sur les murs. Vous dormez comme on flotte." }],
  signs: [
    { id: 'marees', at: [12, 69], name: "La leçon de marée", text: ["Une fresque, pour les enfants du palais :", "\"D'abord elle murmure. Ensuite elle roule. À la fin seulement, elle crie.\""] },
    { id: 'bulles', at: [55, 58], name: "Une plaque de nacre", text: ["\"Bulles bleues : on s'en va. Bulles roses : on revient.\"", "\"Trois hôtes indésirables : aux ancres, aux filets, aux échos.\""] },
  ],
  quest: {
    giver: 'folk0', name: "L'assiette d'Alan",
    offer: ["Yvon pose ses rames, ce qu'il ne fait jamais.", "\"Mon frère a trouvé la porte de la mer, dans la Fosse claire. Il est descendu lui demander de rentrer. Il avait emporté son assiette, au cas où le dîner serait là-bas.\"", "\"Cherchez-le. Et si la mer n'y est pas non plus, dites au moins à ce qui dort dans son lit de se pousser.\""],
    reminder: "Le Palais sans eau s'ouvre dans la Fosse claire. Alan aimait les filets : il a dû passer par là.",
    needs: [{ take: 'assiette', label: "Assiette d'Alan retrouvée" }],
    prompt: "Yvon tourne l'assiette et lit le dos. La flèche montait, dites-vous. Alan est donc remonté, d'un autre côté. \"Alors il la cherche encore. Qu'est-ce qu'on fait de l'assiette ?\"",
    options: [
      { value: 'table', label: "La remettre à sa place, à table", give: 'remede', line: "Yvon met deux couverts, le sien et l'autre, et sert le dessert dans les deux. \"Comme ça, il n'aura pas d'excuse.\"" },
      { value: 'quai', label: "L'accrocher au bout du quai", give: 'or', line: "Yvon la cloue face à l'horizon. Le soir, elle attrape le soleil et brille comme un phare. \"Il la verra. Il a toujours vu les desserts de loin.\"" },
    ],
    after: "Yvon a repris ses rames. Dans la barque, il y a maintenant deux places.",
  },
  steps: [
    { until: { slain: ['foe-5'] }, text: "Prendre les bulles bleues. À l'ouest, par le jardin : vider le Grenier aux ancres." },
    { until: { slain: ['foe-8'] }, text: "À l'est de la Grande Nacre : vider la Salle des filets." },
    { until: { slain: ['warden'] }, text: "Plus haut que les filets : faire taire l'Écho de la noyée." },
    { until: { done: ['cri'] }, text: "Le corail du nord est ouvert. Souffler dans les trois conques, dans l'ordre de la marée." },
    { until: { slain: ['boss'] }, text: "Le Lit de la mer est ouvert. Vaincre la Lanterne des grands fonds." },
  ],
};
