// Les Terrasses blondes: a whole region in one file, village included. Pure
// data, no code. Every field is explained in docs/REGION_FORMAT.md. Check with
//   node tools/check-region.mjs gold
import lair from '../lairs/gold.mjs';

export default {
  lair,
  story: { id: 'gold', name: 'Les Terrasses blondes', town: 'Grangeclaire', theme: 'harvest', rank: 10, keeperArt: 'nelle', bossArt: 'colossus',
    places: ['Les Champs hauts', 'Le Moulin sans vent', 'Les Caves à grain', 'Le Grand Grenier'],
    keeper: 'Solène, intendante des semailles', main: 'Le grain qui ne germe plus', material: 'Épi d\'or', relic: 'La première graine',
    weapon: 'Fléau des aires', armor: 'Gilet de paille tressée', boss: 'Le Régisseur des greniers', foes: ['Épouvantail errant', 'Corbeau des moissons'],
    intro: 'Les blés sont hauts toute l\'année, et personne n\'a le droit d\'y toucher. Le Régisseur garde chaque récolte pour un hiver qu\'il est seul à voir venir. Solène, elle, n\'a plus une graine à semer.',
    clue: 'Un moulin ne réclame pas ce qu\'il a fait. Il réclame ce qu\'on lui a pris.',
    question: 'Que poser sur la meule pour que le moulin reparte ?', options: ['Un sac de farine blanche', 'Une poignée de grain entier', 'Une pierre plus lourde'], answer: 1,
    lore: ['La première année, on laissa un sac sur dix au bord du chemin, pour qui passait. La récolte suivante fut la plus belle.', 'Le Régisseur a connu une famine, une seule, il avait six ans. Depuis, il compte. Il n\'a jamais appris à s\'arrêter.'],
    stranger: 'Un fils du Régisseur', dilemma: 'Il connaît le compte exact des greniers. Le lire sur la place ferait honte à son père ; le brûler ferait oublier la faim de l\'enfant qu\'il était.',
    choices: ['Lire le compte sur la place', 'Rendre le compte à la famille'], aftermath: ['Tout le monde a entendu les chiffres. Personne n\'a crié. On a ouvert les portes, et compté ensemble.', 'Le registre dort sous un oreiller. Les greniers sont ouverts, et nul ne demande pourquoi ils étaient fermés.'],
    relief: 'Les terrasses ondulent jusqu\'à l\'horizon. Quand le vent passe, on dirait que la colline respire.' },

  // How the place looks: colours, trees, small growth, creatures.
  look: {
    biome: {
      grass: [150, 136, 62], moss: [122, 124, 58], path: [166, 128, 84], paving: [160, 138, 104], rock: [150, 128, 100], wall: [196, 176, 138],
      water: [36, 84, 112], soil: [122, 94, 58], wood: [150, 104, 62], wheat: [204, 160, 62], leaf: [206, 124, 46],
      trees: ['oak', 'birch', 'oak'], far: ['oak', 'birch', 'oak', 'bush'],
      scatter: [['tuft', 0.06], ['flowers', 0.022], ['bush', 0.006], ['rock', 0.006]], air: 'dust', mist: 0.18,
    },
    foes: [{ model: 'skeleton', tall: 2.3, tint: '#e0b050' }, { model: 'bat', tall: 1.5, tint: '#5a4a62' }],
    boss: { human: { variant: 'guard', hood: false, cape: true, colors: ['#e0b080', '#8a5a24', '#7a5228', '#f0d488', '#5a4028', '#a8702c', '#ffd060', '#fff0a8'] }, tall: 3.4, wears: ['shears', 'crown'], glow: '#ffe080', light: [2, 1.4, 0.5], emitter: 'spark' },
  },

  bestiary: {
    foes: [
      ['Un épouvantail qu\'on a laissé seul trop longtemps, et qui a fini par faire son travail.', 'Il brise la garde à grands coups de bras ; frappez pendant qu\'il se redresse.', 'Feu'],
      ['Un corbeau gras comme une oie, qui n\'a plus peur de rien ni de personne.', 'Il pique puis draine ; ne laissez pas la braise tomber à zéro.', 'Lame'],
    ],
    boss: ['Un vieil homme en armure de clefs, qui compte à voix haute même quand il se bat.', 'Il se soigne sur ses réserves ; gardez vos meilleurs coups pour ce moment.', 'Partage'],
  },

  delve: {
    theme: { ground: 'stonefloor', wall: 'stone', floor: 'stonefloor', path: 'wood', accent: 'gold', motif: 'vein',
      names: ['Trappe à grain', 'Silo bas', 'Salle des balances', 'Réserve scellée', 'Chambre des comptes', 'Le dernier silo'] },
    altar: ['Une balance de cuivre attend, un plateau chargé de poussière, l\'autre vide.', 'Quand vous approchez la main, le plateau vide descend un peu, par politesse.'],
    trap: ['Une trappe à grain s\'ouvre dans le sol, masquée par de la paille fraîche.', 'Elle servait à remplir les silos. Elle ne sait pas distinguer un sac d\'un voyageur.'],
    echo: ['Des barres de compte couvrent le mur, par paquets de cinq, jusqu\'au plafond.', 'Tout en bas, d\'une main d\'enfant : "encore faim".'],
  },

  town: {
    ground: 'grass',
    halls: { floorColor: 'plank', wallColor: 'wheat', accent: 'gold', litter: 'wheat' },
    patches: [[22, 20, 7, 3.4, 'wheat'], [45, 21, 9, 3.2, 'wheat'], [57, 8, 5, 3, 'wheat'], [24, 9, 5, 2, 'moss']],
    trees: [[3, 3, 'oak'], [4, 9, 'birch'], [3, 21, 'oak'], [11, 22, 'birch'], [38, 3, 'oak'], [58, 22, 'oak'], [59, 3, 'birch'], [36, 9, 'bush'], [38, 18, 'birch']],
    monuments: [
      { model: 'mill', blocks: [4, 4], wide: 3.2, tall: 4.4, even: true, at: [[23, 6]] },
      { model: 'rockB', paint: 'wheat', blocks: [2, 2], wide: 2.2, tall: 1.5, at: [[9, 18], [49, 23], [56, 12]] },
      { model: 'crate', wide: 1, tall: 0.9, at: [[19, 11], [41, 10], [55, 21]] },
      { model: 'barrel', wide: 1, tall: 1, at: [[18, 11], [40, 10]] },
    ],
    folk: [
      { name: 'Basile, faucheur sans travail', art: 'orren', at: [18, 17], text: [
        'Basile aiguise une faux qui n\'a pas servi depuis trois ans.',
        'Le blé est mur, vous le voyez comme moi. Et nous, on achète notre pain.',
        'Si le moulin tourne un jour, je veux l\'entendre le premier.'] },
      { name: 'Clémence, boulangère patiente', art: 'lys', at: [54, 18], text: [
        'Clémence pétrit une pâte presque vide, par habitude du geste.',
        'La farine du Régisseur a dix ans. Elle a le goût de la cave et du silence.',
        'Rapportez-moi trois épis frais, et la place sentira enfin quelque chose.'] },
    ],
    inn: {
      notice: ['Un tableau noir, avec le plat du jour écrit une fois pour toutes.', '"Soupe." En dessous, une autre main : "encore ?"', 'Et plus bas, une troisième : "oui, mais ensemble".'],
      keeper: { name: 'Gildas, aubergiste des moissons', text: ['Gildas remplit votre bol jusqu\'au bord, puis hésite et ajoute une louche.', 'On n\'a jamais refusé une table ici. Même les années où il n\'y avait que la table.', 'La passe des Confins est à l\'ouest, par la route. Tiphaine vous dira que je cuisine mal.'] },
    },
    workshop: {
      notice: ['Des gerbes sèches pendent aux poutres, nouées de fil rouge.', 'Chaque nœud porte le nom d\'un champ qu\'on ne fauche plus.', '"Tresser, c\'est faire tenir du léger", dit l\'enseigne.'],
      keeper: { name: 'Ondine, tresseuse de paille', text: ['Ondine tresse sans regarder ses doigts, les yeux sur les collines.', 'La paille arrête mieux un coup que le cuir, si on lui laisse de la place.', 'Apportez-moi des épis d\'or, je vous montrerai.'],
        service: { kind: 'upgrade', stat: 'hp', amount: 4, item: 'gold.material', count: 3,
          label: 'Tresser une doublure de paille (+4 vie max) / 3 Épi d\'or',
          hint: 'Ondine peut tresser une doublure légère sous votre protection.',
          done: 'Ondine tire sur la tresse : elle tient. Une seconde vous ferait transpirer pour rien.',
          result: 'Ondine glisse une tresse dorée sous votre protection. Vous respirez plus large. Vie max +4.' } },
    },
    rumors: {
      done: 'On a semé hier. Tout le village est venu regarder la terre, comme si elle allait parler.',
      choices: ['Le compte est cloué sur la porte du grenier. Les enfants apprennent à lire dessus.', 'Le fils du Régisseur porte les sacs lui-même. On ne lui demande rien, on lui fait de la place.'],
      errand: 'Clémence a fait trois pains. Il en reste un quart, et il est gardé par le chat.',
      finale: 'Il paraît que Clairval a une aube toute neuve. Nous, on aimerait surtout une averse.',
      usual: 'Les corbeaux mangent mieux que nous. Ils n\'ont pas de clef, eux, ils ont des ailes.',
    },
  },

  zone: {
    since: 7,
    size: [188, 120],
    entry: [3, 60],

    parts: [
      { name: "Le Grand Grenier", levels: '39 à 40', box: [132, 60, 56, 60], ground: ['grass', 'moss'], growth: { kinds: ['oak', 'birch'], thickets: 0.12, lone: 0.012 } },
      { name: "Le Moulin sans vent", levels: '38 à 39', box: [84, 0, 104, 46], ground: ['grass', 'moss'], growth: { kinds: ['birch', 'oak', 'bush'], thickets: 0.18, lone: 0.016 } },
      { name: "Les Caves à grain", levels: '38 à 39', box: [44, 72, 84, 48], ground: ['moss', 'grass'], growth: { kinds: ['oak', 'rock', 'birch'], thickets: 0.24, lone: 0.02 } },
      { name: "Les Champs hauts", levels: '37 à 38', ground: ['grass', 'moss'], growth: { kinds: ['oak', 'birch', 'bush'], thickets: 0.16, lone: 0.014 } },
    ],

    channels: [{ width: 1.4, points: [[126, 1], [122, 14], [126, 32], [120, 46], [124, 62], [118, 90], [124, 118]] }],
    ponds: [[70, 18, 4], [40, 110, 4], [168, 48, 4]],

    // Dry-stone terraces, low enough to look over.
    ridges: [
      { width: 1, height: 0.42, points: [[6, 40], [22, 42], [44, 32], [70, 28], [92, 18]] },
      { width: 1, height: 0.42, points: [[40, 54], [58, 50], [84, 48], [108, 46]] },
      { width: 1, height: 0.42, points: [[6, 72], [30, 70], [52, 68], [72, 72]] },
      { width: 1, height: 0.42, points: [[134, 36], [152, 34], [174, 30]] },
      { width: 1.8, points: [[84, 114], [98, 110], [116, 112]] },
    ],

    ways: [
      { width: 1.3, points: [[1, 60], [18, 58], [34, 46], [54, 40], [76, 38], [96, 28], [114, 22]] },
      { width: 1.2, points: [[54, 40], [62, 58], [84, 62], [108, 70], [130, 80], [142, 80], [156, 84]] },
      { width: 0.9, points: [[84, 62], [80, 80], [66, 92], [44, 98], [24, 92], [16, 76], [18, 58]] },
      { width: 0.9, points: [[80, 80], [92, 92], [108, 98]] },
      { width: 0.9, points: [[34, 46], [26, 32], [38, 16], [58, 12]] },
      { width: 0.9, points: [[114, 22], [136, 26], [158, 20], [172, 22]] },
      { width: 0.9, points: [[136, 26], [142, 46], [134, 60], [130, 80]] },
    ],

    walls: [
      { box: [136, 66, 46, 38], floor: 'flagstone' },
      { box: [97, 88, 21, 17], floor: 'stonefloor' },
      { box: [56, 85, 17, 13], floor: 'stonefloor' },
    ],

    fields: [
      [6, 46, 18, 9], [40, 44, 13, 7], [60, 40, 20, 6], [66, 52, 18, 8], [90, 52, 24, 12], [30, 74, 24, 14],
      [46, 18, 20, 12], [84, 6, 24, 10], [142, 8, 24, 9], [146, 50, 16, 9], [6, 100, 26, 12],
    ],

    monuments: [
      { model: 'mill', blocks: [4, 4], wide: 3.6, tall: 5.2, even: true, at: [[115, 15], [59, 7], [150, 40], [20, 26]] },
      { model: 'scarecrow', wide: 1, tall: 2.3, at: [[12, 50], [46, 47], [71, 43], [74, 56], [98, 58], [108, 55], [40, 80], [55, 24], [94, 10], [152, 12], [17, 106]] },
      { model: 'rockB', paint: 'wheat', blocks: [2, 2], wide: 2.4, tall: 1.7,
        at: [[28, 55], [58, 47], [88, 57], [116, 60], [36, 90], [70, 34], [103, 20], [140, 30], [166, 26], [148, 72], [154, 72], [160, 72], [166, 72], [172, 72], [148, 98], [154, 98], [160, 98], [166, 98], [176, 80], [176, 88]] },
      { model: 'column', paint: 'wall', blocks: [1, 1], wide: 1.4, tall: 3, even: true, at: [[144, 74], [144, 92], [170, 76], [170, 94], [157, 75], [157, 94]] },
      // Hoarded grain, heaped around the keeper of the barn.
      { model: 'rockB', paint: 'wheat', blocks: [3, 2], wide: 3.4, tall: 2.1, at: [[149, 79], [152, 90], [167, 79], [166, 91], [159, 77]] },
      { model: 'crate', wide: 1, tall: 0.9, at: [[153, 78], [163, 92], [170, 88], [100, 91], [102, 91], [100, 102], [115, 102], [60, 88], [62, 88], [70, 95], [140, 70], [141, 70], [140, 100], [179, 70]] },
      { model: 'barrel', wide: 1, tall: 1, at: [[104, 91], [114, 91], [115, 91], [59, 95], [142, 100], [179, 100], [178, 100]] },
      { model: 'fence', blocks: [4, 1], wide: 4, tall: 0.9, even: true, at: [[10, 56], [22, 53], [66, 48], [94, 50], [104, 66], [146, 60], [90, 18]] },
    ],

    clearings: [[114, 22, 7], [158, 84, 9], [12, 61, 5], [84, 63, 4], [130, 79, 4]],

    places: {
      relic: [61, 14], resources: [[25, 35], [168, 19], [12, 96]], lore: [[107, 25], [112, 94]],
      puzzle: [114, 19], stranger: [80, 42], supplies: [47, 101], foes: [[42, 41], [88, 90]], boss: [160, 85],
    },

    creatures: [
      { foe: 0, glyph: 'shade', at: [[14, 56, 37], [30, 28, 37], [66, 55, 38], [74, 86, 38], [20, 84, 38], [104, 99, 39], [136, 43, 39], [150, 82, 40]] },
      { foe: 1, glyph: 'shade', at: [[46, 14, 37], [68, 38, 38], [102, 66, 38], [132, 27, 38], [154, 23, 39], [34, 97, 38]] },
    ],

    camps: [
      { id: 'camp-reapers', at: [57, 36], name: "Le feu des faucheurs" },
      { id: 'camp-gate', at: [126, 84], name: "Le feu devant les portes" },
    ],
    chests: [
      { id: 'chest-hay', at: [17, 111], name: "Une botte trop lourde", loot: { tonic: 2 }, gold: 26 },
      { id: 'chest-cellar', at: [101, 101], name: "Un silo oublie", loot: { tonic: 1 }, gold: 32 },
      { id: 'chest-ledger', at: [174, 85], name: "Le coffre des comptes", loot: { elixir: 1 }, gold: 40 },
      { id: 'chest-seed', at: [160, 45], name: "Un sac de semence", loot: { tonic: 1 }, gold: 12 },
    ],
    signs: [
      { id: 'sign-field', at: [9, 63], name: "La borne des champs", text: ["Défense de faucher. Défense de glaner.", "Dessous, au couteau : \"Défense d'avoir faim ?\""] },
      { id: 'sign-fork', at: [57, 44], name: "Le poteau des terrasses", text: ["Au nord-est : le Moulin sans vent.", "Au sud-est : les caves, puis le Grand Grenier."] },
      { id: 'sign-gate', at: [134, 73], name: "L'écriteau du grenier", text: ["\"Fermé jusqu'à l'hiver.\"", "L'année n'est pas précisée. Les portes suivent la meule du moulin."] },
      { id: 'tally-1', at: [36, 20], name: "La première encoche", text: ["\"An un. Un sac sur dix au bord du chemin.\"", "L'encoche est large, faite sans se presser."] },
      { id: 'tally-2', at: [62, 95], name: "La deuxième encoche", text: ["\"An douze. Un sac sur cent. On verra.\"", "Le couteau a tremblé."] },
      { id: 'tally-3', at: [165, 16], name: "La dernière encoche", text: ["\"An vingt. Rien au bord du chemin. Personne n'est passé, de toute façon.\"", "Il y a pourtant des traces de pas."] },
    ],
    people: [
      { id: 'folk-ysee', at: [14, 64], name: "Ysée, glaneuse de nuit", text: "Ce que le vent couche n'est à personne. J'aide un peu le vent." },
      { id: 'folk-ferreol', at: [62, 44], name: "Ferréol, arpenteur des terrasses", text: "Il y a onze champs. Le Régisseur en compte douze. Je cherche encore l'autre." },
      { id: 'folk-amance', at: [108, 28], name: "Amance, meunière sans farine", text: "Il ne manque pas de vent. Il lui manque une raison de tourner." },
    ],
    lights: [[118, 21], [100, 95], [112, 101], [148, 80], [148, 88], [166, 84]],

    barrier: { id: 'doors', x: 136, from: 74, to: 86, name: "Les portes du grenier", text: ["Trois barres de chêne, et pas une serrure.", "Elles sont liées à la meule du Moulin sans vent, au nord : qu'il tourne, et elles se lèvent."] },
  },

  errands: [
    {
      id: 'gold.bread', town: 'gold.town', giver: 'gold.town.folk1', name: "Trois épis pour un pain",
      offer: ["Clémence souffle sur une farine grise qui ne s'envole même plus.", "Avec trois épis frais, je refais un levain. Avec un levain, je refais une boulangerie.", "Ils poussent partout, dehors. Il suffit d'oser."],
      reminder: "Trois épis d'or, à cueillir dans les Terrasses blondes.",
      complete: ["Clémence écrase le grain dans sa paume et ferme les yeux.", "\"Voilà. C'est cette odeur-là que je cherchais.\""],
      after: "Le four de Clémence fume. Quelqu'un a déjà volé la croûte.",
      needs: [{ kind: 'item', item: 'gold.material', count: 3, take: true, label: "Trois épis d'or cueillis" }],
      reward: { gold: 50, xp: 20, item: 'elixir', count: 1 },
    },
    {
      id: 'gold.tally', town: 'gold.wild', giver: 'gold.folk-ferreol', name: "Le douzième champ",
      offer: ["Ferréol déroule un plan plus long que lui.", "Trois encoches racontent comment on est passé du partage à la serrure. Je n'en ai lu aucune en entier.", "Trouvez-les. Je crois que le douzième champ, c'est le bord du chemin."],
      reminder: "Trois encoches : au nord-ouest, dans la petite cave du sud, et tout à l'est des terrasses.",
      complete: ["Ferréol raye le chiffre onze et écrit douze, bien appuyé.", "\"Il n'a jamais disparu. On a juste cessé d'y poser des sacs.\""],
      after: "Ferréol pose un sac au bord du chemin, puis se cache pour voir qui passe.",
      needs: [
        { kind: 'event', event: 'read:gold.tally-1', label: "Première encoche lue" },
        { kind: 'event', event: 'read:gold.tally-2', label: "Deuxième encoche lue" },
        { kind: 'event', event: 'read:gold.tally-3', label: "Dernière encoche lue" },
      ],
      reward: { gold: 62, xp: 20 },
    },
    {
      id: 'gold.crows', town: 'gold.wild', giver: 'gold.folk-ysee', name: "Plus gras que des oies",
      offer: ["Ysée montre trois corbeaux du menton, sans lever la main.", "Ils me suivent. Je glane un épi, ils en prennent deux, et ils rient. Si, si, ils rient.", "Trois de moins, et j'aurai de quoi remplir un bol."],
      reminder: "Trois corbeaux : au nord-ouest, près du chemin du moulin, et sur la route du grenier.",
      complete: ["Ysée tend l'oreille. Rien ne rit.", "\"C'est beau, un champ poli.\""],
      after: "Ysée glane à la lune, un panier à chaque bras.",
      needs: [{ kind: 'slain', ids: ['gold.roam1-1', 'gold.roam1-2', 'gold.roam1-3'], label: "Corbeaux des moissons chassés" }],
      reward: { gold: 56, xp: 20, item: 'tonic', count: 3 },
    },
    {
      id: 'gold.seed', town: 'gold.wild', giver: 'gold.folk-amance', name: "La semence cachée",
      offer: ["Amance passe la main sur une meule froide.", "Ma mère avait caché un sac de semence avant que les portes ferment. À l'est, près d'un petit moulin.", "Je ne peux pas quitter celui-ci. S'il repart et que je ne suis pas là, il m'en voudra."],
      reminder: "Le sac est à l'est de la rivière, au sud du petit moulin.",
      complete: ["Amance ouvre le sac, prend une graine, une seule, et referme.", "\"Le reste, c'est pour la terre. Celle-ci, c'est pour me souvenir.\""],
      after: "Amance parle à la meule. La meule grince, ce qui est déjà une réponse.",
      needs: [{ kind: 'looted', id: 'gold.chest-seed', label: "Sac de semence retrouvé" }],
      reward: { gold: 58, xp: 20, item: 'gold.material', count: 2 },
    },
  ],
};
