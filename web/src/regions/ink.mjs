// Le Delta d'Encre: the second great region, walked from the south to the north.
// Pure data, no code. Every field is explained in docs/REGION_FORMAT.md. Check with
//   node tools/check-region.mjs ink
import lair from '../lairs/ink.mjs';
import lair2 from '../lairs/ink2.mjs';

export default {
  lair, lair2,
  story: { id: 'ink', name: "Le Delta d'Encre", town: "Marque-Page", theme: 'ink', rank: 17, keeperArt: 'nelle', bossArt: 'leech',
    places: ["Les Brouillons", "Les Grandes Lettres", "Les Marges", "La Dernière Page"],
    keeper: "Honorine, lectrice publique", main: "La fin qui manque", material: "Encre sèche", relic: "Le premier mot",
    weapon: "Plume de bataille", armor: "Cuirasse reliée", boss: "Le Grand Correcteur", foes: ["Tache vive", "Rature", "Plume folle", "Livre affamé"],
    intro: "Tout ce qu'on écrit et qu'on jette finit ici. L'encre coule des quatre coins du monde, elle dépose des mots, et les mots, à force, se lèvent et vont chercher du pain. Nous sommes des brouillons, si vous voulez. Très attachés à la vie. Mais nos noms s'effacent, l'un après l'autre, en commençant par la fin.",
    clue: "Une histoire ne s'arrête ni au point ni au mariage. Elle s'arrête quand plus personne ne la raconte.",
    question: "À quoi reconnaît-on la fin d'une histoire ?", options: ["Au dernier point", "Au mariage", "Au silence de celui qui racontait"], answer: 2,
    lore: ["Il avait huit bras et une seule histoire. Il la corrigeait le soir, une virgule ici, un adjectif là. Elle était déjà très belle. Il l'aimait trop pour le voir.",
      "Un soir, il est arrivé à la dernière page. Il l'a lue. Puis il a trempé ses huit plumes, et il l'a raturée tout entière, pour qu'elle ne soit jamais finie. Il recommence chaque nuit."],
    stranger: "Un personnage secondaire", dilemma: "Il attend sa scène depuis onze ans, avec un parapluie. Elle a été coupée. Il demande si vous pouvez lui écrire une entrée fracassante, ou s'il vaut mieux lui dire qu'il est libre.",
    choices: ["Lui écrire une entrée", "Lui dire qu'il est libre"], aftermath: ["Il entre partout en claquant la porte, même où il n'y en a pas. Les gens applaudissent. Il a l'air de deux personnes tant il est content.", "Il a fermé le parapluie, il a regardé le ciel, et il est parti à pied vers une histoire où personne ne l'attend. En sifflant."],
    relief: "Le pays est blanc et ligné. De loin en loin, une rivière noire passe sans un bruit. Les gens d'ici évitent les ponts mouillés : on a vite fait d'y laisser une syllabe." },

  habits: {
    foes: [['attack', 'erase', 'heavy'], ['attack', 'erase', 'sunder', 'heavy'], ['attack', 'erase', 'attack', 'heavy'], ['attack', 'drain', 'erase', 'heavy']],
    boss: ['attack', 'erase', 'heavy', 'drain', 'erase', 'sunder'],
  },

  look: {
    biome: {
      grass: [186, 178, 158], moss: [168, 164, 150], path: [138, 92, 62], paving: [156, 150, 146], rock: [92, 90, 112], wall: [186, 178, 164], soil: [150, 138, 122], wood: [128, 96, 72],
      water: [13, 13, 28], crystal: [104, 112, 196], glow: [255, 206, 120], metal: [176, 178, 190], wheat: [196, 180, 132],
      page: [240, 228, 196], linen: [255, 246, 222], script: [62, 60, 92], cloth1: [156, 58, 62], cloth2: [62, 78, 128], cloth3: [74, 108, 96], cloth4: [168, 132, 74], thread: [196, 60, 60],
      leaf: [198, 192, 180], leaves: [[220, 214, 200], [196, 190, 182], [74, 72, 104], [232, 226, 214]], trees: ['birch', 'dead', 'birch'], far: ['birch', 'dead', 'birch', 'rock'], low: 'bush', street: ['townhouse', 'cottage', 'townhouse'],
      scatter: [['tuft', 0.012], ['rubble', 0.006], ['rock', 0.004]], air: 'dust', mist: 0.24,
      set: { cloth: { lines: 3, ground: ['page', 'linen'] }, things: [['books', -8.6, -5.6, { wide: 3.4, tall: 3.2 }], ['quill', -5, -5, { tall: 6.4 }], ['letter', -1.2, -6, { wide: 3.4, tall: 3 }], ['books', 2.6, -6, { wide: 3, tall: 2.2 }], ['quill', 5.8, -5.4, { tall: 5.6 }], ['inkwell', 9, -5.6, { wide: 2.8, tall: 2.6 }]] },
    },
    foes: [{ body: 'blot', tall: 1.6, tint: '#24243f', glow: '#a8b4ff' }, { body: 'scribble', tall: 2.1, tint: '#2c2a44', glow: '#ff6a6a' }, { body: 'quillbird', tall: 1.9, tint: '#e6e0d2', glow: '#ffb050' }, { body: 'book', tall: 1.8, tint: '#8a3440', glow: '#ffd870' }],
    boss: { body: 'octopus', tall: 4.6, tint: '#34305e', glow: '#ffcf70', light: [1.1, 1, 2.2], emitter: 'spark' },
  },

  bestiary: {
    foes: [
      ["Elle est tombée d'une plume, un jour de colère. Elle n'a jamais séché.", "Elle efface vos effets au deuxième temps ; ne posez rien juste avant.", "Lumiere"],
      ["Un mot qu'on a voulu faire taire. Il a très mal pris la chose.", "Il efface, ouvre l'armure, puis frappe lourd : gardez au quatrième temps.", "Feu"],
      ["Elle a été oie, puis plume, puis poète. Elle regrette l'étang.", "Un coup, une rature, un coup, puis le lourd : soignez-vous sur la rature.", "Feu"],
      ["Il a lu tout le monde et trouve que la fin est toujours la même.", "Il boit l'aura, puis efface vos effets. La lame sèche fait l'affaire.", "Lame"],
    ],
    boss: ["Huit bras, huit plumes, et une seule page qu'il ne veut pas finir. C'est la plus longue lettre d'adieu du monde.", "Il efface deux fois par ronde : frappez à la lame, et posez vos effets juste après sa rature.", "Un point"],
  },

  delve: {
    theme: { ground: 'stonefloor', wall: 'stone', floor: 'plank', path: 'cobble', accent: 'gold', motif: 'root',
      names: ["Chapitre coupé", "Couloir des renvois", "Chambre des notes", "Salle des virgules", "Réserve de papier", "Le paragraphe perdu"] },
    altar: ["Un encrier d'or, où il ne reste qu'une goutte. Elle vous regarde.", "Des gens ont trempé un doigt et signé la pierre. Il y a beaucoup de prénoms, et une patte."],
    trap: ["Le sol porte une phrase très longue, et la phrase n'a pas de fin. Vous, peut-être.", "Une note en bas de mur : \"1. Voir piège.\""],
    echo: ["Une écriture ronde : \"Si tu lis ceci, c'est que j'ai été courageux. Peux-tu me dire la suite ?\"", "Dessous, d'autres écritures ont continué. L'histoire a l'air d'aller."],
  },

  town: {
    ground: 'page',
    halls: { floorColor: 'plank', wallColor: 'cloth2', accent: 'gold', litter: 'page' },
    patches: [[14, 20, 9, 4, 'linen'], [49, 21, 10, 4, 'linen'], [24, 6, 6, 3.4, 'grass'], [57, 8, 5, 4, 'grass']],
    trees: [[3, 3, 'birch'], [3, 21, 'dead'], [59, 3, 'birch'], [60, 21, 'birch'], [37, 3, 'birch']],
    monuments: [
      { model: 'books', blocks: [2, 2], wide: 2, tall: 2.8, even: true, at: [[24, 9], [57, 22]] },
      { model: 'quill', wide: 1, tall: 5, even: true, at: [[40, 10], [7, 20]] },
      { model: 'inkwell', blocks: [2, 2], wide: 1.8, tall: 1.8, even: true, at: [[12, 23], [46, 23]] },
      { model: 'letter', blocks: [2, 1], wide: 2, tall: 2.4, at: [[19, 11], [58, 11]] },
      { model: 'lamp', wide: 1, tall: 2.9, at: [[42, 8]] },
      { model: 'bench', wide: 2, tall: 1, blocks: [2, 1], at: [[24, 22], [4, 10]] },
    ],
    folk: [
      { name: "Fulgence, facteur sans adresses", art: 'orren', at: [18, 17], text: [
        "Fulgence tient une lettre à bout de bras et la fait tourner, au cas où.",
        "Il y avait un nom, là, hier. Je l'ai lu. Je l'ai dit tout haut. Et maintenant il n'y a plus qu'un petit nuage gris.",
        "Je distribue quand même. Je frappe et je demande : c'est vous ? Souvent, les gens disent oui, par solitude."] },
      { name: "Eusébie, vendeuse de virgules", art: 'lys', at: [54, 18], text: [
        "Eusébie pèse des virgules sur une balance de bijoutier.",
        "Une virgule, c'est du souffle. Trois au kilo pour les bavards, une seule pour les amoureux, ils font déjà trop de pauses.",
        "Mon fils travaillait à l'Imprimerie. Il mettait les points sur les i. Il était très grand."] },
    ],
    inn: {
      notice: ["Au-dessus du lit : \"Chapitre suivant demain. Éteignez la bougie.\"", "Les draps sont lignés. On dort entre deux, bien droit.", "Le menu est au conditionnel : \"Il y aurait de la soupe.\""],
      keeper: { name: "Casimir, aubergiste au passé simple", text: ["Casimir servit la soupe. Il essuya la table. Il vous sourit, au passé simple.", "Je dormis ici trente ans, et j'y fus heureux. Vous le serez aussi, si l'on me demande mon avis.", "Quand l'encre monta, on mit les livres au premier étage, et on pria. Enfin : on priera."] },
    },
    workshop: {
      notice: ["Des lettres de plomb sèchent sur une corde, comme des chaussettes.", "\"On ne forge pas à l'imparfait. Les lames cassent.\"", "Une armure relie un livre, ou l'inverse. La couture est la même."],
      keeper: { name: "Léocadie, relieuse d'armures", text: ["Léocadie presse votre plastron entre deux planches et serre la vis.", "Une bonne armure, c'est une couverture. On la juge, on a tort, et elle protège quand même ce qu'il y a dedans.", "Trois encres sèches, et je vous dore la tranche. Ça coupe mieux. Oui, l'armure aussi."],
        service: { kind: 'upgrade', stat: 'attack', amount: 4, item: 'ink.material', count: 3,
          label: "Dorer la tranche de votre arme (+4 attaque) / 3 Encre sèche",
          hint: "Léocadie peut passer votre lame à l'encre sèche, puis en dorer la tranche.",
          done: "Léocadie passe le doigt sur le fil, et se coupe. \"Voilà. C'est fini. N'y touchez plus.\"",
          result: "Léocadie chauffe l'encre, la couche au pinceau, et souffle. La lame a maintenant un titre. Attaque +4." } },
    },
    rumors: {
      done: "La dernière page est lisible. Il y a un point au bout. Un vrai. On est tous allés le toucher.",
      choices: ["Le monsieur au parapluie est entré dans mon salon en criant \"C'est donc ici !\". Il est reparti aussitôt. C'était magnifique.", "Le monsieur au parapluie envoie des cartes. Il dit que dans l'autre histoire, il a un chien."],
      errand: "Eusébie a donné ses virgules d'en bas à tout le monde. On respire mieux, dans cette ville, depuis.",
      finale: "L'aube est revenue. Honorine l'a lue sur la place, deux fois, parce qu'on le lui a demandé.",
      usual: "Si vous oubliez un mot, dites \"machin\". Machin n'a jamais été effacé. Il est trop solide.",
    },
  },

  hamlet: {
    name: "Post-Scriptum", subtitle: "Tout ce qu'on a pensé à dire après", size: [60, 42], ground: 'page',
    cloth: { lines: 4, ground: ['page', 'linen'] },
    arrive: [30, 36], exit: [30, 39], camp: [33, 22],
    rest: "On vous lit une histoire jusqu'au bout. C'est si rare, ici, que tout le hameau est venu écouter derrière la porte.",
    patches: [[49, 30, 7, 4, 'water', true], [9, 28, 5, 4, 'water', true]],
    ways: [{ width: 1.3, points: [[30, 39], [30, 28], [31, 20], [29, 12]] }, { width: 1.1, points: [[31, 20], [46, 18], [54, 20]] }, { width: 1.1, points: [[31, 20], [16, 19], [8, 16]] }, { width: 1, points: [[46, 18], [46, 12]] }],
    houses: [[42, 7, 'LOGIS'], [24, 5, 'LECTURE'], [5, 9, 'GRENIER']],
    monuments: [
      { model: 'inkwell', blocks: [5, 4], wide: 4.8, tall: 4.6, even: true, at: [[20, 32]] },
      { model: 'quill', wide: 1, tall: 9, even: true, at: [[25, 30], [38, 26]] },
      { model: 'books', blocks: [2, 2], wide: 2.2, tall: 3, even: true, at: [[38, 7], [17, 12], [54, 14], [40, 34]] },
      { model: 'letter', blocks: [2, 1], wide: 2, tall: 3, even: true, at: [[22, 24], [14, 24], [40, 22]] },
      { model: 'leaf', blocks: [3, 1], wide: 3, tall: 2, at: [[51, 24], [10, 22]] },
      { model: 'bench', wide: 2, tall: 1, blocks: [2, 1], at: [[36, 20], [26, 23]] },
    ],
    trees: [[3, 4, 'birch'], [54, 5, 'birch'], [35, 36, 'dead'], [3, 36, 'birch'], [55, 37, 'dead'], [19, 6, 'birch']],
    signs: [{ id: 'sign-ps', at: [27, 34], name: "Un panneau qui se reprend", text: ["\"Bienvenue.\"", "\"P.-S. : essuyez vos pieds. P.-P.-S. : on est contents que vous soyez là. On aurait dû commencer par ça.\""] }],
    folk: [
      { name: "Sidonie, qui a le dernier mot", art: 'mira', at: [26, 17], text: [
        "Sidonie garde la bouche fermée très fort. Puis elle n'y tient plus.",
        "J'ai le dernier mot. Pour de vrai. Il est dans ma poche. Si je le dis, tout s'arrête, alors je bavarde.",
        "Il est tout petit. On croit toujours que ce sera un grand mot."] },
      { name: "Cyprien, scaphandrier d'encrier", art: 'orren', at: [36, 17], text: [
        "Cyprien est noir jusqu'aux sourcils, sauf deux ronds autour des yeux.",
        "Je plonge dans l'Encrier sans fond. J'en ai trouvé un, de fond. Il y a quelqu'un, dessus, tout rond, qui ne dit rien.",
        "Chez nous, on ne se dit pas adieu. On se dit post-scriptum."] },
      { name: "Hector, apprenti narrateur", art: 'bard', at: [20, 21], text: [
        "\"Hector vit arriver le voyageur\", dit Hector en vous voyant arriver.",
        "\"Il lui trouva l'air fatigué mais noble.\" Ça vous va, noble ? Je peux mettre \"pratique\".",
        "\"Il espérait en secret qu'on l'emmènerait.\" Pardon. Celle-là, je ne voulais pas la dire."] },
    ],
    rumors: {
      done: "Sidonie a dit le dernier mot. C'était \"encore\". Rien ne s'est arrêté du tout.",
      lair: "Le fond de l'Encrier est vide. Cyprien y a posé une chaise. Il dit que c'est très calme et très rond.",
      usual: "On écrit nos noms sur nos mains, le soir. Le matin, on vérifie. Jusqu'ici, ça tient.",
    },
    master: {
      notice: ["Des lettres jamais envoyées, rangées par regret, du plus petit au plus grand.", "Un tiroir marqué \"Trop tard\". Il est vide. Un autre, \"Pas encore\", déborde.", "\"On peut toujours ajouter quelque chose.\" C'est écrit en bas, très petit, après la signature."],
      keeper: { name: "Barnabé, écrivain des autres", text: ["Barnabé écrit de la main droite et mange une pomme de la gauche. Les deux avancent.", "Le secret, c'est le bas de la page. Tout le monde se croit au bout. Et là, hop, on ajoute une ligne.", "J'ai écrit quatre cents lettres d'amour. Aucune à mon nom. J'ai reçu onze réponses, je les garde."] },
    },
  },

  zone: {
    since: 10,
    size: [176, 228],
    entry: [88, 224],
    back: [88, 226],
    hamlet: [22, 50],

    parts: [
      { name: "La Dernière Page", levels: '69 à 71', box: [54, 0, 72, 56], ground: ['linen', 'page'], lines: 4, growth: { kinds: ['birch'], thickets: 0, lone: 0.002 } },
      { name: "Les Marges", levels: '67 à 70', box: [0, 0, 176, 118], ground: ['page', 'grass'], lines: 4, growth: { kinds: ['birch', 'dead'], thickets: 0.1, lone: 0.016 } },
      { name: "Les Grandes Lettres", levels: '65 à 67', box: [0, 118, 176, 52], ground: ['page', 'linen'], lines: 5, growth: { kinds: ['birch', 'dead'], thickets: 0.07, lone: 0.014 } },
      { name: "Les Brouillons", levels: '63 à 65', ground: ['grass', 'page'], lines: 3, growth: { kinds: ['birch', 'birch', 'dead'], thickets: 0.12, lone: 0.02 } },
    ],

    // One great river of ink from side to side, and its arms: two up, two down.
    channels: [
      { width: 4, points: [[1, 116], [30, 121], [62, 115], [88, 118], [118, 114], [148, 120], [174, 116]] },
      { width: 2.8, points: [[38, 120], [32, 148], [43, 178], [30, 226]] },
      { width: 2.8, points: [[138, 118], [144, 146], [131, 176], [146, 226]] },
      { width: 2.8, points: [[48, 1], [54, 40], [49, 80], [56, 116]] },
      { width: 2.8, points: [[130, 1], [124, 44], [131, 84], [124, 115]] },
    ],
    ponds: [[102, 168, 5], [16, 202, 5], [160, 24, 5], [84, 72, 4]],

    walls: [{ box: [66, 8, 46, 26], floor: 'linen' }],
    ridges: [
      { width: 2, height: 0.7, points: [[4, 224], [16, 216], [26, 224]] },
      { width: 2, height: 0.7, points: [[170, 190], [166, 176], [172, 164]] },
      { width: 2, height: 0.8, points: [[2, 20], [10, 12], [24, 6], [38, 4]] },
    ],

    ways: [
      { width: 1.8, points: [[88, 226], [88, 206], [84, 182], [90, 152], [88, 130], [88, 104], [90, 84], [88, 60], [88, 34], [88, 18]] },
      { width: 1.3, points: [[84, 182], [62, 186], [42, 180], [18, 172], [13, 150], [22, 136], [36, 133], [60, 140], [90, 152]] },
      { width: 1.3, points: [[90, 152], [116, 147], [144, 150], [161, 160], [159, 186], [138, 200], [112, 198], [88, 206]] },
      { width: 1.1, points: [[161, 160], [156, 137]] },
      { width: 1, points: [[18, 172], [16, 192]] },
      { width: 1, points: [[112, 198], [110, 214]] },
      { width: 1.3, points: [[90, 84], [64, 89], [50, 88], [30, 86], [20, 68], [22, 52]] },
      { width: 1.1, points: [[22, 52], [28, 32], [40, 20]] },
      { width: 1.3, points: [[90, 84], [116, 82], [130, 85], [148, 88], [160, 68], [152, 44], [140, 24]] },
      { width: 1.1, points: [[148, 88], [158, 92], [158, 101], [151, 101]] },
      { width: 1, points: [[30, 86], [18, 102]] },
      { width: 1, points: [[160, 68], [170, 58]] },
    ],

    monuments: [
      { model: 'quill', blocks: [2, 2], wide: 2, tall: 14, even: true, at: [[80, 126], [96, 108]] },
      { model: 'letter', blocks: [4, 2], wide: 4, tall: 6.4, spread: [8, 126, 160, 44, 21, 0.85] },
      { model: 'letter', blocks: [2, 1], wide: 2, tall: 2.8, spread: [6, 172, 164, 50, 19, 0.7] },
      { model: 'quill', wide: 1, tall: 7.5, spread: [6, 6, 164, 212, 30, 0.75] },
      { model: 'inkwell', blocks: [4, 4], wide: 4, tall: 4, spread: [8, 130, 160, 90, 37, 0.8] },
      { model: 'inkwell', blocks: [3, 3], wide: 3, tall: 3, spread: [6, 12, 160, 98, 35, 0.75] },
      { model: 'books', blocks: [3, 2], wide: 3, tall: 4.4, spread: [6, 8, 164, 104, 26, 0.75] },
      { model: 'books', blocks: [2, 2], wide: 2, tall: 2, spread: [6, 126, 164, 94, 28, 0.7] },
      { model: 'leaf', blocks: [4, 1], wide: 4, tall: 2.6, spread: [8, 10, 160, 210, 25, 0.6] },
      { model: 'pillar', paint: 'metal', blocks: [2, 2], wide: 1.6, tall: 4.6, even: true, at: [[71, 13], [71, 29], [106, 13], [106, 29]] },
    ],

    clearings: [[88, 18, 11], [88, 219, 5], [90, 84, 5]],

    places: {
      relic: [110, 217], resources: [[16, 195], [164, 178], [171, 55]], lore: [[60, 144], [28, 90]],
      puzzle: [92, 80], stranger: [116, 142], supplies: [16, 105], foes: [[88, 142], [88, 94]], boss: [88, 16],
    },

    creatures: [
      { foe: 0, glyph: 'shade', at: [[88, 196, 63], [68, 185, 63], [100, 202, 63], [124, 199, 64], [30, 176, 64], [74, 146, 65], [18, 184, 64]] },
      { foe: 1, glyph: 'shade', at: [[16, 160, 65], [30, 134, 65], [126, 148, 65], [160, 174, 65], [88, 134, 66]] },
      { foe: 2, glyph: 'shade', at: [[74, 87, 67], [40, 87, 68], [22, 60, 68], [104, 83, 67], [158, 72, 68], [152, 50, 69]] },
      { foe: 3, glyph: 'shade', at: [[88, 70, 68], [88, 46, 69], [26, 38, 69], [146, 34, 70], [80, 22, 70], [96, 22, 70]] },
    ],

    camps: [
      { id: 'camp-draft', at: [80, 188], name: "Le feu du brouillon" },
      { id: 'camp-ferry', at: [94, 130], name: "Le feu de la Rature" },
      { id: 'camp-margin', at: [96, 88], name: "Le feu de la marge" },
    ],
    chests: [
      { id: 'chest-letters', at: [14, 176], name: "Un sac postal", loot: { tonic: 2 }, gold: 74 },
      { id: 'chest-caps', at: [164, 154], name: "Une casse de capitales", loot: { elixir: 1 }, gold: 80 },
      { id: 'chest-umbrella', at: [112, 210], name: "Une malle de théâtre", loot: { tonic: 2 }, gold: 60 },
      { id: 'chest-margin', at: [40, 16], name: "Une marge très large", loot: { elixir: 1 }, gold: 90 },
      { id: 'chest-pages', at: [138, 20], name: "Une rame de papier intact", loot: { elixir: 1 }, gold: 94 },
      { id: 'chest-last', at: [70, 26], name: "Le tiroir du bureau", loot: { elixir: 1 }, gold: 98 },
    ],
    signs: [
      { id: 'sign-gate', at: [84, 220], name: "Une page de garde", text: ["\"Le Delta d'Encre. Œuvre en cours. Toute ressemblance avec des personnes réelles est leur problème.\"", "La dédicace a été raturée, puis réécrite, puis raturée."] },
      { id: 'name-1', at: [44, 184], name: "Une stèle sans nom", text: ["\"Ici vécut                 , qui fut aimé.\"", "Le blanc est encore humide. On n'a pas gratté la pierre : on a repris l'encre, d'un geste sûr, comme un maître d'école."] },
      { id: 'name-2', at: [60, 136], name: "Un panneau blanc", text: ["Un carrefour. Quatre flèches. Aucune ne dit où elle va.", "Au dos, une seule marque rouge, dans la marge : \"À revoir.\""] },
      { id: 'name-3', at: [140, 146], name: "Un livre ouvert dans l'herbe", text: ["C'est un roman. Tout y est : la pluie, le train, la lettre. Il manque la dernière page.", "Les livres d'à côté, pareil. Tous. Coupée proprement, au ras de la couture."] },
      { id: 'sign-river', at: [84, 128], name: "La borne de la Rature", text: ["\"Bac supprimé. Pont barré d'un trait. Motif : phrase trop longue.\"", "Le trait est haut comme un mur, noir, et il goutte. On l'a imprimé ici d'un seul coup de presse."] },
      { id: 'proof-1', at: [44, 92], name: "Une épreuve corrigée", text: ["\"Et le vieux roi mourut.\" Rature. \"Et le vieux roi s'endormit.\" Rature.", "\"Et le vieux roi continua.\" Pas raturé. Dans la marge, une trace ronde, comme d'une goutte d'eau salée."] },
      { id: 'proof-2', at: [26, 28], name: "Une seconde épreuve", text: ["\"Ils se dirent adieu sur le quai.\" Le mot \"adieu\" est rayé huit fois, par huit plumes.", "En dessous : \"Ils se dirent. Sur le quai. Longtemps.\""] },
      { id: 'proof-3', at: [156, 40], name: "Une troisième épreuve", text: ["Une page blanche. En bas, tout petit : \"Je ne sais pas comment on fait.\"", "C'est la même écriture que les ratures. Mais elle tremble."] },
      { id: 'sign-page', at: [84, 40], name: "Un marque-page de pierre", text: ["\"On ne lit pas la dernière page avant les autres.\"", "\"On ne l'arrache pas non plus.\" C'est ajouté au couteau."] },
    ],
    people: [
      { id: 'folk-ambroise', at: [92, 132], name: "Ambroise, passeur au chômage", text: "J'avais un bac, une corde, une chanson. Ils ont tiré un trait dessus. Littéralement. Un trait, haut comme trois hommes. La chanson, je l'ai gardée." },
      { id: 'folk-mirabelle', at: [66, 182], name: "Mirabelle, chasseuse de taches", text: "Ça part au lait. Tout part au lait. Sauf celles qui ont des dents, et celles-là commencent à être nombreuses." },
      { id: 'folk-justine', at: [108, 196], name: "Justine, troisième rôle", text: "J'ai deux phrases, dans mon histoire. La première, c'est \"Le dîner est servi\". La seconde, je la garde pour quelqu'un." },
      { id: 'folk-prosper', at: [141, 83], name: "Prosper, éleveur de paragraphes", text: "Ils broutent par groupes de cinq ou six lignes. S'il y en a un tout seul, au bas d'une page, c'est qu'il est malade ou poète." },
      { id: 'folk-clarisse', at: [34, 82], name: "Clarisse, qui lit par-dessus l'épaule", text: "Ne vous retournez pas. J'aime bien votre passage. Vous hésitez beaucoup, au début, et puis vous y allez quand même." },
    ],
    lights: [],

    barrier: { id: 'margin', y: 33, from: 82, to: 94, name: "La marge rouge", text: ["Un trait rouge, vertical, tendu comme une corde de harpe. Rien ne le franchit.", "Un pupitre attend au croisement des Marges. Il veut savoir à quoi on reconnaît la fin."] },
    passes: [{ id: 'strike', y: 117, from: 80, to: 98, after: 'lair.boss', skin: 'ink', name: "La Rature", text: ["Un trait d'encre barre le pont d'un bord à l'autre, plus haut que vous. Il coule vers le haut.", "Ambroise, le passeur, tourne le dos au fleuve. L'Imprimerie muette, à l'est, l'a imprimé."] }],
  },

  errands: [
    {
      id: 'ink.chapter1', chapter: 1, share: 'chapter', town: 'ink.town', giver: 'ink.town.folk0', name: "Trois noms en moins",
      offer: ["Fulgence étale trois enveloppes. Elles sont blanches, et ça l'empêche de respirer.", "Ce sont des gens d'ici. J'ai leur courrier, j'ai leur rue, je n'ai plus leur nom. Il y avait une stèle au bout du bras ouest, un panneau au carrefour, un livre au bord du bras est.", "Allez voir si c'est écrit là-bas. Quelque part. Un nom, ça ne s'en va pas comme ça. Ça prévient."],
      reminder: "Chercher trois écrits au nord des Brouillons : près du bras ouest, au carrefour, et près du bras est.",
      complete: ["\"Repris. Pas effacé : repris.\" Fulgence s'assied sur son sac. \"C'est un correcteur, alors. Un professionnel.\"", "\"Il commence par la fin. Les fins de lettres. Les fins de livres. Les noms, c'est la fin des gens.\"", "\"Il est de l'autre côté du fleuve. Ambroise saura. C'est le passeur. C'était.\""],
      after: "Fulgence écrit les noms sur les enveloppes au crayon. Il appuie très fort. On les lit avec le doigt.",
      needs: [
        { kind: 'event', event: 'read:ink.name-1', label: "Stèle de l'ouest examinée" },
        { kind: 'event', event: 'read:ink.name-2', label: "Panneau du carrefour examiné" },
        { kind: 'event', event: 'read:ink.name-3', label: "Livre de l'est examiné" },
      ],
      reward: { gold: 130, xp: 20, item: 'tonic', count: 2 },
    },
    {
      id: 'ink.chapter2', chapter: 2, share: 'chapter', requires: ['ink.chapter1'], town: 'ink.wild', giver: 'ink.folk-ambroise', name: "Le trait sur le fleuve",
      offer: ["Ambroise jette un caillou contre la Rature. Le caillou revient, noir.", "C'est de l'encre d'imprimerie. Ça sort de l'Imprimerie muette, à l'est. Avant, elle faisait des livres. Maintenant il y en a un, dedans, qui mange les autres, et elle ne tire plus que des traits.", "Fermez-le, ce livre. Le trait partira avec. Et je vous chanterai la chanson, si vous voulez. Si vous ne voulez pas aussi."],
      reminder: "L'Imprimerie muette s'ouvre à l'est des Grandes Lettres. L'Édition intégrale y tient la Rature.",
      complete: ["Le trait pâlit, coule, et le fleuve l'avale. Ambroise ne dit rien pendant un bon moment.", "Puis il chante. C'est une chanson très longue, sur une grenouille. Elle est vraiment très longue.", "\"De l'autre côté, cherchez Post-Scriptum, à l'ouest. Il y a une dame, là-bas, qui sait comment ça finit. Elle fait tout pour ne pas le dire.\""],
      after: "Ambroise fait traverser les gens dans son bac, sous le pont. Le pont est libre. Personne n'ose le lui dire.",
      needs: [{ kind: 'defeated', id: 'ink.lair.boss', label: "Édition intégrale refermée" }],
      reward: { gold: 150, xp: 20, item: 'ink.material', count: 3 },
    },
    {
      id: 'ink.chapter3', chapter: 3, share: 'chapter', requires: ['ink.chapter2'], town: 'ink.hamlet', giver: 'ink.hamlet.folk0', name: "Ce qu'il n'arrive pas à écrire",
      offer: ["Sidonie pose un doigt sur vos lèvres, puis sur les siennes.", "On dit \"le Correcteur\", comme si c'était un monstre. Moi, je lis ses ratures. Il en laisse partout. On ne rature pas comme ça quelque chose qu'on n'aime pas.", "Trois épreuves traînent dans les Marges. Deux de ce côté du bras, une à l'est. Lisez-les. Et revenez me dire si j'ai tort d'avoir de la peine pour lui."],
      reminder: "Trois épreuves corrigées dans les Marges : près du pont de l'ouest, au nord de Post-Scriptum, et au nord-est.",
      complete: ["Vous lui dites les trois. À la dernière, elle ferme les yeux.", "\"Je ne sais pas comment on fait.\" Elle répète ça deux fois. \"Personne ne le sait. On le fait quand même, et souvent on pleure un peu.\"", "\"Il lui faut un point. Un seul. Il l'a jeté lui-même dans l'Encrier, pour ne jamais s'en servir. Demandez à Cyprien.\""],
      after: "Sidonie a sorti le dernier mot de sa poche. Elle le tient dans sa main fermée, bien au chaud.",
      needs: [
        { kind: 'event', event: 'read:ink.proof-1', label: "Épreuve du pont lue" },
        { kind: 'event', event: 'read:ink.proof-2', label: "Épreuve du nord lue" },
        { kind: 'event', event: 'read:ink.proof-3', label: "Épreuve du nord-est lue" },
      ],
      reward: { gold: 170, xp: 20, item: 'elixir', count: 1 },
    },
    {
      id: 'ink.chapter4', chapter: 4, share: 'chapter', requires: ['ink.chapter3'], town: 'ink.hamlet', giver: 'ink.hamlet.folk1', name: "Le fond de l'Encrier",
      offer: ["Cyprien vous essaie son casque. Il est beaucoup trop grand, et il y a un poisson dedans.", "Le Point final est tout au fond. Il est rond, il est noir, il est très calme, et il a mis au tapis tous ceux qui voulaient le remonter.", "L'Encrier sans fond s'ouvre à l'est, sous les Marges. Ne lui parlez pas de suite. Il déteste ça, la suite."],
      reminder: "L'Encrier sans fond s'ouvre à l'est des Marges. Le Point final attend tout en bas.",
      complete: ["Vous ouvrez la main. Une tache ronde, au creux de la paume. Elle ne part pas. Elle ne pèse rien.", "\"C'est tout petit\", souffle Cyprien. \"On se fait un monde de la fin, et c'est tout petit.\"", "\"Remontez à la Dernière Page. Ne vous battez pas trop longtemps. Il est fatigué, je crois.\""],
      after: "Cyprien a rendu le poisson au fleuve. Le poisson est revenu dans le casque. Il a ses habitudes.",
      needs: [{ kind: 'defeated', id: 'ink.lair2.boss', label: "Point final remonté de l'Encrier" }],
      reward: { gold: 190, xp: 20, item: 'elixir', count: 2 },
    },
    {
      id: 'ink.depths', town: 'ink.town', giver: 'ink.town.folk1', name: "Les virgules d'en bas",
      offer: ["Eusébie baisse la voix, et glisse un petit sac vide sur le comptoir.", "Les meilleures virgules poussent en bas, dans le noir. Sauvages. Celles d'ici sont d'élevage, elles sentent la poussière.", "Descendez jusqu'au bout. Vous saurez que vous y êtes quand vous aurez envie de reprendre votre souffle."],
      reminder: "Terminer une expédition dans les profondeurs de Marque-Page.",
      complete: ["Eusébie en pose une sur sa langue, ferme les yeux, inspire. Et expire. Longuement.", "\"Oh, celle-là, elle est pour mon fils. Il parlait sans s'arrêter. C'est l'endroit exact où il aurait dû me laisser dire au revoir.\""],
      after: "Eusébie donne ses virgules sauvages. Elle dit que ça ne se vend pas, un souffle.",
      needs: [{ kind: 'event', event: 'rift:ink', label: "Expédition de Marque-Page terminée" }],
      reward: { gold: 120, xp: 20, item: 'ink.material', count: 2 },
    },
    {
      id: 'ink.stains', town: 'ink.wild', giver: 'ink.folk-mirabelle', name: "Au lait",
      offer: ["Mirabelle porte deux seaux de lait et une éponge en bandoulière.", "Trois taches vives, entre ici et la route de l'ouest. Je les frotte, elles mordent. Je refrotte, elles mordent encore. Ce n'est plus du ménage.", "Vous tapez, moi je rince. On fait une équipe. J'ai déjà choisi le nom de l'équipe, mais je le garde pour après."],
      reminder: "Trois taches vives : au sud et à l'ouest des Brouillons, et sur la route de l'est.",
      complete: ["Mirabelle rince. Le lait devient gris, puis bleu, puis il se met à raconter une blague.", "\"Les Éponges de Justice\", dit-elle. C'est le nom de l'équipe. Vous en faites partie. C'est trop tard."],
      after: "\"Éponge numéro deux !\" crie Mirabelle en vous voyant. Les gens se retournent.",
      needs: [{ kind: 'slain', ids: ['ink.roam0-1', 'ink.roam0-2', 'ink.roam0-3'], label: "Taches vives nettoyées" }],
      reward: { gold: 116, xp: 20, item: 'tonic', count: 3 },
    },
    {
      id: 'ink.umbrella', town: 'ink.wild', giver: 'ink.folk-justine', name: "Le dîner est servi",
      offer: ["Justine lisse son tablier, prend une pose, et ne dit rien. Elle attend le décor.", "Mon costume est dans une malle, au sud, près du fleuve. Sans la coiffe, on ne croit pas au dîner. On ne croit même pas à la table.", "Rapportez-la-moi. Et asseyez-vous là. Il me faut quelqu'un à qui servir."],
      reminder: "La malle de théâtre est au sud des Brouillons, au bout du chemin de l'est.",
      complete: ["Elle met la coiffe. Elle entre, par un côté qui n'existait pas une seconde plus tôt. Vous sentez la soupe.", "\"Le dîner est servi\", dit Justine. C'est la meilleure phrase que vous ayez entendue de l'année."],
      after: "\"Merci d'être venu\", dit Justine. C'était la seconde phrase. Elle l'a gardée longtemps.",
      needs: [{ kind: 'looted', id: 'ink.chest-umbrella', label: "Malle de théâtre retrouvée" }],
      reward: { gold: 124, xp: 20 },
    },
    {
      id: 'ink.herd', town: 'ink.wild', giver: 'ink.folk-prosper', name: "Un paragraphe malade",
      offer: ["Prosper tient un paragraphe dans ses bras. Il est tout maigre : deux lignes et demie.", "Les plumes folles piquent mes bêtes. Elles leur arrachent les adjectifs. Un paragraphe sans adjectif, ça tient debout, mais ça ne chante plus.", "Il y en a trois autour des ponts. Faites-les partir. Lui, je le garde au chaud, contre moi, je lui lis des recettes."],
      reminder: "Trois plumes folles : une sur le chemin central, une près du pont de l'ouest, une au sud de Post-Scriptum.",
      complete: ["Le petit paragraphe se lève. Il fait trois pas. Il dit : \"doux\".", "Prosper se mouche dans une page blanche. \"Son premier adjectif\", dit-il. \"Vous étiez là.\""],
      after: "Le paragraphe fait maintenant onze lignes. Il parle beaucoup trop. Prosper est ravi.",
      needs: [{ kind: 'slain', ids: ['ink.roam2-1', 'ink.roam2-2', 'ink.roam2-3'], label: "Plumes folles chassées" }],
      reward: { gold: 136, xp: 20, item: 'elixir', count: 1 },
    },
    {
      id: 'ink.reader', town: 'ink.wild', giver: 'ink.folk-clarisse', name: "Par-dessus l'épaule",
      offer: ["\"Continuez, faites comme si je n'étais pas là\", dit une voix, tout près.", "J'ai lu tout le monde, dans ce pays. Sauf moi. J'aimerais m'écrire, une fois. Mais l'encre du fleuve efface au lieu de tracer.", "Il me faut de l'encre sèche. Quatre pains. Je ferai court. Une phrase. J'hésite encore sur le verbe."],
      reminder: "Quatre Encres sèches : elles se déposent au bord des bras du fleuve, et les créatures en portent.",
      complete: ["Clarisse écrit, souffle, et retourne la feuille. Vous ne voyez rien. Elle vous laisse regarder par-dessus son épaule.", "\"Clarisse lisait les autres pour ne pas être seule, et puis quelqu'un est venu.\" Le verbe, c'était \"venir\"."],
      after: "Clarisse en est à la deuxième phrase. Elle se met devant les gens, maintenant, quand elle leur parle.",
      needs: [{ kind: 'item', item: 'ink.material', count: 4, take: true, label: "Quatre Encres sèches" }],
      reward: { gold: 180, xp: 20 },
    },
  ],
};
