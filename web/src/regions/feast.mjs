// La Table des Geants: the third great region, walked from the east to the west.
// Pure data, no code. Every field is explained in docs/REGION_FORMAT.md. Check with
//   node tools/check-region.mjs feast
import lair from '../lairs/feast.mjs';
import lair2 from '../lairs/feast2.mjs';

export default {
  lair, lair2,
  story: { id: 'feast', name: "La Table des Géants", town: "Soupière", theme: 'feast', rank: 18, keeperArt: 'nelle', bossArt: 'colossus',
    places: ["Les Miettes", "Les Assiettes creuses", "Le Surtout", "La Place d'honneur"],
    keeper: "Pulcherie, maîtresse de louche", main: "Le dernier convive", material: "Cristal de sel", relic: "Le grain de poivre d'or",
    weapon: "Fourchette de siège", armor: "Cuirasse d'étain battu", boss: "Le Dernier Convive", foes: ["Fourmi charretière", "Couteau à pain", "Flan furieux", "Théière bouillante"],
    intro: "Les géants dînaient. On a frappé à la porte, le jour où le monde s'est brisé, et ils se sont levés pour aller voir. Ils ne sont pas revenus. Nous, on est montés sur la table, par les pieds. Il y avait de quoi tenir mille ans. Sauf qu'il en reste un, au bout. Il attendait sagement. Il n'attend plus : il a pris une cuillère.",
    clue: "Un géant bien élevé ne se lève jamais tout seul. Il pose une question, et il attend qu'on lui réponde oui.",
    question: "Quelle phrase attend-il depuis mille ans ?", options: ["\"Encore un peu ?\"", "\"C'est l'heure du dessert\"", "\"Tu peux sortir de table\""], answer: 2,
    lore: ["Il était le plus jeune de la tablée. On lui a dit : \"Reste assis, finis ton assiette, on revient.\" Alors il est resté assis. Il a fini son assiette. Sa barbe a poussé, et elle est tombée dans la soupe.",
      "Au bout de huit cents ans, il a commencé à avoir faim. Au bout de neuf cents, il a commencé à avoir peur. Il s'est dit que si l'assiette n'était pas vraiment finie, on ne reviendrait pas. Alors il finit. Tout."],
    stranger: "Une olive et son noyau", dilemma: "Ils vivent ensemble depuis toujours, et ne se supportent plus. L'olive veut voir le bord de la table. Le noyau veut qu'on le plante. Vous avez un couteau, ce qui, à leurs yeux, fait de vous un juge.",
    choices: ["Les séparer", "Les réconcilier"], aftermath: ["L'olive roule vers le bord en chantant. Le noyau a poussé de deux feuilles. Il en envoie une par la poste.", "Ils roulent ensemble vers le bord. Le noyau dit que le terrain a l'air bon, en bas. L'olive dit qu'on verra."],
    relief: "La nappe est à carreaux, et chaque carreau est un champ. Les assiettes font des lacs, les bougies font des phares. Quand quelqu'un renverse du sel, tout le monde sort jeter une pincée par-dessus son épaule." },

  habits: {
    foes: [['attack', 'gather', 'crush', 'attack'], ['sunder', 'gather', 'crush', 'attack'], ['attack', 'gather', 'crush', 'mend'], ['venom', 'gather', 'crush', 'attack']],
    boss: ['attack', 'gather', 'crush', 'sunder', 'drain', 'gather', 'crush'],
  },

  look: {
    biome: {
      grass: [148, 168, 108], moss: [124, 148, 98], path: [196, 132, 66], paving: [206, 190, 170], rock: [176, 134, 88], wall: [214, 206, 200], soil: [178, 132, 84], wood: [158, 108, 66],
      water: [122, 54, 26], crystal: [240, 156, 70], glow: [255, 200, 104], metal: [198, 202, 214], wheat: [222, 178, 104],
      cloth1: [186, 66, 66], cloth2: [82, 116, 168], cloth3: [106, 146, 92], cloth4: [208, 160, 72], thread: [240, 230, 210], linen: [240, 228, 204], china: [234, 236, 244],
      leaf: [96, 152, 78], leaves: [[88, 148, 72], [112, 168, 82], [70, 128, 74]], trees: ['oak', 'oak', 'ancient'], far: ['oak', 'ancient', 'oak', 'rock'], low: 'bush', street: ['cottage', 'cottage', 'townhouse'],
      scatter: [['rubble', 0.014], ['rock', 0.01], ['tuft', 0.004]], air: 'dust', mist: 0.12,
      set: { cloth: { check: 5, ground: ['cloth1', 'linen'] }, things: [['cup', -8.4, -6, { wide: 3.6, tall: 2.8 }], ['candle', -4.4, -6, { wide: 1.3, tall: 5 }], ['fork', -1.2, -6.4, { tall: 6.4 }], ['cake', 3, -7.4, { wide: 3.8, tall: 3.2 }], ['candle', 6.4, -5.4, { wide: 1.2, tall: 4 }], ['cup', 9.6, -6, { wide: 3.4, tall: 2.6 }]] },
    },
    foes: [{ body: 'ant', tall: 1.6, tint: '#6a3424', glow: '#ffe060' }, { body: 'cutlery', tall: 2.3, tint: '#c8ccd8', glow: '#ff6a50' }, { body: 'pudding', tall: 1.8, tint: '#f0cc78', glow: '#fff4d0' }, { body: 'teapot', tall: 1.9, tint: '#5a84b8', glow: '#ffd870' }],
    boss: { human: { variant: 'guard', hood: false, cape: true, colors: ['#e8b890', '#e8e4dc', '#8a5a40', '#c84848', '#4a3a48', '#a83440', '#e8c070', '#fff0c0'] }, tall: 5.4, wears: ['crown'], glow: '#ffd890', light: [2.2, 1.5, 0.8], emitter: 'spark' },
  },

  bestiary: {
    foes: [
      ["Elle porte dix fois son poids. Elle vous a pesé du regard.", "Un coup, un élan, puis l'écrasement : frappez fort pendant l'élan, ou gardez.", "Feu"],
      ["Personne ne le tient. C'est justement ce qui l'inquiète.", "Il ouvre l'armure avant son élan : un seul coup puissant l'arrête net.", "Lame"],
      ["Il tremble. Ce n'est pas de peur, c'est de la rage à la vanille.", "Il prend son élan au deuxième temps et se refait au quatrième. Un coup lourd au bon moment règle les deux.", "Feu"],
      ["Elle siffle quand elle est prête. Elle est toujours prête.", "Le poison d'abord, l'élan ensuite. Gardez votre meilleur coup pour le sifflet.", "Lame"],
    ],
    boss: ["On lui a dit de finir son assiette. Il a fini l'assiette. Il en est aux villages.", "Il prend deux fois son élan par ronde ; un coup puissant l'interrompt à chaque fois, et la garde sauve le reste.", "La politesse"],
  },

  delve: {
    theme: { ground: 'plank', wall: 'wood', floor: 'plank', path: 'cobble', accent: 'gold', motif: 'root',
      names: ["Dessous de nappe", "Couloir des miettes", "Cave à pain", "Office des oublies", "Poche de serviette", "Le quignon"] },
    altar: ["Une salière renversée, et une pincée de sel dans chaque coin. Quelqu'un prend ses précautions.", "Un rond de cire garde l'empreinte d'un pouce. On y tiendrait à trois."],
    trap: ["Le sol est une croûte. On entend du vide, dessous, et le vide a une odeur de beurre.", "Un écriteau de cure-dents : \"Attention, chaud. Attention, mou. Attention.\""],
    echo: ["Une voix énorme et très lointaine, qui compte : \"... huit cent mille, huit cent mille un...\"", "Elle s'arrête. Elle renifle. Elle recommence à un."],
  },

  town: {
    ground: 'china',
    halls: { floorColor: 'plank', wallColor: 'cloth1', accent: 'gold', litter: 'linen' },
    patches: [[14, 20, 9, 4, 'cloth1'], [49, 21, 10, 4, 'cloth1'], [24, 6, 6, 3.4, 'linen'], [57, 8, 5, 4, 'grass']],
    trees: [[3, 3, 'oak'], [3, 21, 'oak'], [59, 3, 'ancient'], [60, 21, 'oak'], [37, 3, 'oak']],
    monuments: [
      { model: 'cup', blocks: [2, 2], wide: 1.9, tall: 2.2, even: true, at: [[24, 9], [57, 22]] },
      { model: 'candle', wide: 0.9, tall: 3.6, even: true, at: [[40, 10], [7, 20], [42, 8]] },
      { model: 'cake', paint: 'cloth1', blocks: [2, 2], wide: 2.2, tall: 2, even: true, at: [[46, 23]] },
      { model: 'fork', wide: 1, tall: 4, even: true, at: [[19, 11], [58, 11]] },
      { model: 'barrel', wide: 1, tall: 1.1, at: [[12, 23], [13, 23]] },
      { model: 'bench', wide: 2, tall: 1, blocks: [2, 1], at: [[24, 22], [4, 10]] },
    ],
    folk: [
      { name: "Melchior, guetteur de cuillère", art: 'orren', at: [18, 17], text: [
        "Melchior a une longue-vue, un tambour et des cernes.",
        "Un coup de tambour, c'est la cuillère. Deux coups, c'est la fourchette. Trois coups, c'est moi qui me suis endormi dessus.",
        "La dernière fois, elle a pris le quartier des oignons. Délicatement. Il a même dit merci."] },
      { name: "Rosemonde, saunière", art: 'lys', at: [54, 18], text: [
        "Rosemonde taille un cristal de sel gros comme un agneau.",
        "Un grain par semaine pour tout le monde. Deux si on pleure, ça compense.",
        "Ma mère cuisinait au Garde-Manger. Elle notait tout. Sauf l'endroit où elle rangeait ses notes."] },
    ],
    inn: {
      notice: ["Les lits sont des petites cuillères. On dort dans le creux, chacun la sienne.", "\"Petit déjeuner compris. Grand déjeuner incompris.\"", "Une serviette brodée sert de plafond. Le monogramme est grand comme une charrette."],
      keeper: { name: "Fernand, aubergiste à point", text: ["Fernand vous tâte le bras, hoche la tête, puis se souvient que vous êtes un client.", "Ici, on se couche quand la bougie est à moitié. Quand elle sera finie, on avisera. Mon grand-père disait déjà ça.", "Si vous sentez une odeur de soupe très forte, au milieu de la nuit, c'est une haleine. Couchez-vous à plat."] },
    },
    workshop: {
      notice: ["Une fourchette coupée en quatre fait quatre lances. Le manche fait une poutre.", "\"On ne travaille pas l'argenterie le dimanche. Elle se vexe.\"", "Une petite cuillère retournée sert d'enclume. Elle sonne en si bémol."],
      keeper: { name: "Bertille, chaudronnière d'étain", text: ["Bertille martèle une assiette creuse. C'est un bouclier. C'était un bouclier depuis le début, dit-elle, il suffisait de lui dire.", "Vous êtes maigre. Pas du ventre. De la carcasse.", "Trois cristaux de sel, et je vous sale. Mais si. Ce qui est salé se conserve."],
        service: { kind: 'upgrade', stat: 'hp', amount: 8, item: 'feast.material', count: 3,
          label: "Vous faire saler (+8 vie) / 3 Cristal de sel",
          hint: "Bertille peut vous passer au gros sel : on en sort plus solide, et un peu assoiffé.",
          done: "Bertille vous goûte un doigt. \"Assez salé. Plus, ce serait un crime.\"",
          result: "Bertille frotte, tape, retourne, frotte. Vous craquez de partout, puis vous ne craquez plus. Vie +8." } },
    },
    rumors: {
      done: "Il est sorti de table. Il a plié sa serviette, il a dit pardon à la soupe, et il est parti voir s'il restait quelqu'un dehors.",
      choices: ["L'olive est arrivée au bord. Elle dit que c'est haut, que c'est grand, et qu'elle a un peu envie de rentrer.", "L'olive et le noyau tiennent une buvette, au bord. On les entend se disputer jusqu'ici. Ça va très bien."],
      errand: "Rosemonde a retrouvé l'écriture de sa mère, en bas, sur un pot. C'était marqué \"cornichons\". Elle l'a encadré.",
      finale: "L'aube est revenue. Sur la nappe, ça fait des ombres de salières longues comme des routes.",
      usual: "Si la table tremble, ne courez pas. Il ne vise que ce qui bouge. Et ce qui est saucé.",
    },
  },

  hamlet: {
    name: "Dessous-de-Plat", subtitle: "Au chaud sous ce qui reste du rôti", size: [60, 42], ground: 'cloth3',
    cloth: { check: 5, ground: ['cloth3', 'linen'] },
    arrive: [53, 22], exit: [57, 22], camp: [31, 24],
    rest: "Un plat tiède au-dessus de la tête, une croûte sous le dos. On vous met une mie en guise d'oreiller.",
    patches: [[14, 31, 7, 4, 'china'], [14, 31, 5, 2.6, 'water', true]],
    ways: [{ width: 1.3, points: [[57, 22], [44, 21], [30, 21], [16, 20], [6, 22]] }, { width: 1.1, points: [[30, 21], [29, 12]] }, { width: 1.1, points: [[30, 21], [32, 32], [42, 35]] }, { width: 1, points: [[44, 21], [45, 13]] }],
    houses: [[41, 8, 'LOGIS'], [25, 7, 'FOURNIL'], [43, 27, 'REMISE']],
    monuments: [
      { model: 'cup', blocks: [5, 4], wide: 4.6, tall: 5, even: true, at: [[12, 11]] },
      { model: 'candle', blocks: [2, 2], wide: 1.6, tall: 8, even: true, at: [[36, 16], [22, 26]] },
      { model: 'cake', paint: 'cloth1', blocks: [4, 3], wide: 4, tall: 3.6, even: true, at: [[50, 35]] },
      { model: 'fork', wide: 1, tall: 7, even: true, at: [[21, 9], [54, 15]] },
      { model: 'rockB', paint: 'wheat', wide: 1.4, tall: 1, at: [[24, 30], [26, 35], [40, 26], [8, 25], [38, 13]] },
      { model: 'bench', wide: 2, tall: 1, blocks: [2, 1], at: [[36, 24], [25, 24]] },
    ],
    trees: [[3, 4, 'oak'], [55, 5, 'oak'], [4, 36, 'ancient'], [55, 38, 'oak'], [33, 5, 'oak']],
    signs: [{ id: 'sign-dish', at: [48, 24], name: "Une étiquette de chaud", text: ["\"Attention, le plat est chaud.\" Quelqu'un a ajouté : \"Il l'était. Il est tiède. Profitez.\"", "Une trace de doigt géant barre la porte du hameau. Il a hésité, puis il ne l'a pas prise."] }],
    folk: [
      { name: "Valentine, placeuse", art: 'mira', at: [26, 18], text: [
        "Valentine vous regarde, regarde la nappe, et vous décale de deux pas vers la gauche.",
        "Tout le monde a une place. C'est juste qu'on ne dit pas toujours laquelle, et que les gens s'asseyent n'importe où, et qu'ils sont malheureux.",
        "Lui, au bout, il est à la sienne. C'est tout le drame."] },
      { name: "Césaire, sommelier de rosée", art: 'orren', at: [40, 18], text: [
        "Césaire fait tourner une goutte au fond d'un dé à coudre. \"Mardi\", dit-il. \"Plutôt l'aube.\"",
        "Le Buffet, c'est là où les géants gardaient ce qui ne sert qu'une fois. L'argenterie, le cristal, les grandes phrases.",
        "On ne l'ouvre jamais. \"Pour une occasion\", qu'ils disaient. L'occasion est morte de vieillesse."] },
      { name: "Pom, six ans, presque sept", art: 'bard', at: [20, 17], text: [
        "Pom vous tend une miette, très solennellement. Elle est à moitié sucée.",
        "Le grand monsieur, il m'a vue. Il a fait coucou avec un doigt. Le vent a emporté notre linge.",
        "Il a pas l'air méchant. Il a l'air qu'on l'a oublié à l'école."] },
    ],
    rumors: {
      done: "Pom a fait coucou au bord de la nappe, toute la soirée. Vers minuit, le vent a emporté notre linge. Il a répondu !",
      lair: "Le Buffet est ouvert. Césaire a sorti les beaux verres. C'était mercredi. Il dit que mercredi est une occasion.",
      usual: "Finissez votre assiette. Non, je plaisante. Ne dites jamais ça ici.",
    },
    master: {
      notice: ["Des louches, des tamis, des épées. Rangées par taille, sans distinction.", "Une ardoise : \"Aujourd'hui : l'art de piquer. Demain : l'art de laisser refroidir.\"", "Une chaise de géant, coupée aux quatre pieds, sert de salle d'armes."],
      keeper: { name: "Gudule, qui tient bien sa fourchette", text: ["Gudule vous corrige la prise d'un petit coup de louche sur les doigts.", "Il prend son élan ? Tant mieux. Quelqu'un qui prend son élan ne regarde pas ses pieds.", "J'ai désarmé un géant, une fois. Avec une olive. Il en a ri pendant un mois, on a eu des tempêtes."] },
    },
  },

  zone: {
    since: 10,
    size: [262, 150],
    entry: [257, 74],
    back: [260, 74],
    hamlet: [24, 21],

    parts: [
      { name: "La Place d'honneur", levels: '77 à 79', box: [0, 40, 58, 58], ground: ['cloth4', 'linen'], check: 6, growth: { kinds: ['oak'], thickets: 0, lone: 0.002 } },
      { name: "Le Surtout", levels: '75 à 78', box: [0, 0, 128, 150], ground: ['cloth3', 'linen'], check: 5, growth: { kinds: ['oak', 'ancient'], thickets: 0.08, lone: 0.01 } },
      { name: "Les Assiettes creuses", levels: '73 à 75', box: [128, 0, 62, 150], ground: ['cloth2', 'linen'], check: 5, growth: { kinds: ['oak'], thickets: 0.05, lone: 0.008 } },
      { name: "Les Miettes", levels: '71 à 73', ground: ['cloth1', 'linen'], check: 4, growth: { kinds: ['oak', 'oak', 'ancient'], thickets: 0.07, lone: 0.01 } },
    ],

    // The soup, upset from one side of the table to the other.
    channels: [{ width: 3.6, points: [[128, 1], [123, 28], [130, 56], [126, 76], [130, 100], [122, 124], [127, 148]] }],
    dishes: [[238, 54, 8], [181, 50, 10], [168, 101, 8], [66, 48, 8], [62, 103, 7], [110, 108, 7], [232, 96, 6], [150, 136, 5], [100, 52, 5]],
    fields: [[196, 126, 22, 10], [140, 14, 14, 10], [82, 132, 18, 9]],

    walls: [{ box: [8, 50, 42, 40], floor: 'linen' }],
    ridges: [
      { width: 2, height: 0.7, points: [[206, 146], [228, 142], [250, 146]] },
      { width: 2, height: 0.7, points: [[196, 4], [222, 8], [248, 4]] },
      { width: 2, height: 0.7, points: [[58, 146], [36, 142], [14, 146]] },
    ],

    ways: [
      { width: 1.8, points: [[260, 74], [236, 77], [212, 72], [184, 76], [156, 73], [140, 74], [126, 75], [108, 73], [84, 76], [62, 70], [44, 70], [22, 70]] },
      { width: 1.3, points: [[212, 72], [216, 48], [204, 28], [178, 24], [158, 38], [156, 73]] },
      { width: 1.3, points: [[184, 76], [192, 98], [180, 121], [154, 122], [146, 100], [156, 73]] },
      { width: 1.1, points: [[216, 48], [238, 34]] },
      { width: 1.1, points: [[192, 98], [212, 108], [226, 119]] },
      { width: 1, points: [[180, 121], [188, 140]] },
      { width: 1.3, points: [[84, 76], [86, 50], [78, 26], [50, 20], [26, 23]] },
      { width: 1.1, points: [[86, 50], [96, 36], [108, 28]] },
      { width: 1.3, points: [[84, 76], [88, 100], [76, 124], [46, 128], [22, 120]] },
      { width: 1, points: [[78, 26], [92, 10]] },
      { width: 1, points: [[22, 120], [14, 104]] },
    ],

    monuments: [
      { model: 'candle', blocks: [4, 4], wide: 3.4, tall: 15, even: true, at: [[142, 62], [112, 86]] },
      { model: 'candle', blocks: [2, 2], wide: 1.8, tall: 7.5, spread: [6, 8, 250, 134, 34, 0.7] },
      { model: 'cup', blocks: [5, 4], wide: 4.8, tall: 5.4, spread: [8, 10, 246, 132, 42, 0.75] },
      { model: 'fork', wide: 1, tall: 9, spread: [6, 8, 250, 134, 37, 0.65] },
      { model: 'knife', wide: 1, tall: 8.5, spread: [10, 6, 246, 136, 41, 0.6] },
      { model: 'cake', paint: 'cloth1', blocks: [5, 4], wide: 5, tall: 4.6, spread: [6, 6, 250, 138, 49, 0.75] },
      { model: 'rockA', paint: 'wheat', blocks: [3, 2], wide: 3.2, tall: 2, spread: [132, 6, 124, 138, 21, 0.8] },
      { model: 'rockB', paint: 'wheat', wide: 1.4, tall: 1, spread: [6, 6, 250, 138, 13, 0.4] },
      { model: 'candle', blocks: [2, 2], wide: 1.6, tall: 6, even: true, at: [[14, 56], [14, 84], [42, 56], [42, 84]] },
    ],

    clearings: [[24, 70, 11], [252, 74, 5], [156, 73, 5]],

    places: {
      relic: [187, 137], resources: [[236, 30], [148, 118], [15, 106]], lore: [[206, 34], [42, 26]],
      puzzle: [82, 70], stranger: [162, 40], supplies: [94, 12], foes: [[170, 78], [106, 77]], boss: [22, 70],
    },

    creatures: [
      { foe: 0, glyph: 'shade', at: [[232, 80, 71], [214, 60, 71], [222, 74, 71], [200, 26, 72], [196, 78, 72], [204, 106, 73], [172, 24, 73]] },
      { foe: 1, glyph: 'shade', at: [[156, 52, 73], [186, 110, 73], [166, 124, 74], [147, 108, 74], [140, 78, 74]] },
      { foe: 2, glyph: 'shade', at: [[88, 62, 75], [90, 92, 75], [82, 38, 76], [64, 21, 76], [80, 116, 76], [94, 77, 75]] },
      { foe: 3, glyph: 'shade', at: [[70, 74, 77], [98, 32, 77], [58, 128, 77], [32, 125, 78], [30, 62, 78], [30, 78, 78]] },
    ],

    camps: [
      { id: 'camp-crumb', at: [218, 78], name: "Le feu d'allumettes" },
      { id: 'camp-bridge', at: [146, 78], name: "Le feu de la cuillère" },
      { id: 'camp-candle', at: [80, 80], name: "Le feu du candélabre" },
    ],
    chests: [
      { id: 'chest-napkin', at: [240, 36], name: "Un pli de serviette", loot: { tonic: 2 }, gold: 90 },
      { id: 'chest-bread', at: [198, 32], name: "Une croûte creuse", loot: { elixir: 1 }, gold: 98 },
      { id: 'chest-pepper', at: [160, 126], name: "Un moulin renversé", loot: { tonic: 2 }, gold: 70 },
      { id: 'card-1', at: [90, 42], name: "Un marque-place doré", loot: { tonic: 1 }, gold: 0 },
      { id: 'card-2', at: [68, 122], name: "Un marque-place fleuri", loot: { tonic: 1 }, gold: 0 },
      { id: 'card-3', at: [18, 112], name: "Un marque-place tout taché", loot: { tonic: 1 }, gold: 0 },
      { id: 'chest-sugar', at: [104, 24], name: "Une boîte à sucre", loot: { elixir: 1 }, gold: 106 },
      { id: 'chest-honor', at: [12, 54], name: "Le rond de serviette du convive", loot: { elixir: 1 }, gold: 116 },
    ],
    signs: [
      { id: 'sign-gate', at: [252, 70], name: "Un menu grand comme une façade", text: ["\"Entrée. Plat. Fromage. Dessert. Conversation.\"", "Quelqu'un de très petit a coché \"Conversation\", avec un crayon de très petite taille."] },
      { id: 'dish-1', at: [234, 66], name: "Une assiette raclée", text: ["Il y avait un hameau, au bord de cette assiette. Il y a des traces de cuillère, bien parallèles.", "Les habitants campent sur le rebord. Aucun blessé. \"Il nous a posés à côté, avant\", dit un vieux, encore vexé."] },
      { id: 'dish-2', at: [190, 38], name: "Une seconde assiette raclée", text: ["Propre comme un miroir. On a même saucé.", "Au centre, dans le reflet, on voit le plafond. Il est à une distance qu'il vaut mieux ne pas calculer."] },
      { id: 'dish-3', at: [178, 112], name: "Une troisième assiette raclée", text: ["Le pain a été rompu, trempé, reposé. Il y a une goutte ronde sur le rebord, grosse comme un étang. Elle est salée.", "Ce n'est pas du bouillon."] },
      { id: 'sign-bridge', at: [138, 70], name: "La borne de la Cuillère", text: ["\"Pont de la Cuillère. Un géant l'a laissée là. Elle a bien servi. Ne pas lécher.\"", "Au milieu, un mur de caramel dur comme du verre. Il fait chaud, tout à coup, vers l'est."] },
      { id: 'sign-chair', at: [56, 66], name: "Une ombre sur la nappe", text: ["L'ombre couvre trois champs. Elle respire. Elle a une serviette autour du cou.", "Elle renifle. Une salière tombe, loin, et tout le monde se couche."] },
    ],
    people: [
      { id: 'folk-nestor', at: [136, 78], name: "Nestor, gardien de la Cuillère", text: "Mon grand-père gardait la Fourchette. Quatre ponts en un. On nous a beaucoup jalousés. Moi j'ai la Cuillère. C'est plus large et on glisse moins." },
      { id: 'folk-suzon', at: [206, 68], name: "Suzon, bergère de miettes", text: "Il faut les tourner chaque matin, sinon elles rassissent d'un côté et elles deviennent amères. Comme les gens." },
      { id: 'folk-gontran', at: [188, 72], name: "Gontran, sculpteur sur beurre", text: "Je travaille l'hiver. L'été, je pleure. C'est un art qui apprend à ne pas s'attacher." },
      { id: 'folk-odette', at: [150, 68], name: "Odette, qui sale la route", text: "Une pincée à gauche, une pincée à droite. Il ne m'est jamais rien arrivé. Donc ça marche." },
      { id: 'folk-zephyrin', at: [152, 98], name: "Zéphyrin, éteigneur de bougies", text: "Je n'en ai jamais éteint une seule. Vous avez vu la taille ? Je monte, je souffle, je redescends. C'est surtout du sport." },
    ],
    lights: [],

    barrier: { id: 'manners', x: 49, from: 64, to: 76, name: "Le rond de serviette", text: ["Un anneau d'argent haut comme une tour, couché en travers de l'allée. Il est gravé : \"On ne se lève pas.\"", "Au croisement du Surtout, un carton pose une question. On ne passe pas sans la politesse."] },
    passes: [{ id: 'caramel', x: 126, from: 69, to: 81, after: 'lair.boss', skin: 'sugar', name: "Le mur de caramel", text: ["Du caramel, dur, doré, haut comme deux hommes. On voit la nappe au travers, et elle est orange.", "Tant que le four du Garde-Manger chauffera, au sud-est, il coulera du caramel sur la Cuillère."] }],
  },

  errands: [
    {
      id: 'feast.chapter1', chapter: 1, share: 'chapter', town: 'feast.town', giver: 'feast.town.folk0', name: "Trois assiettes propres",
      offer: ["Melchior abaisse sa longue-vue. Il a un rond noir autour de l'œil, comme toujours, et cette fois ça ne le fait pas rire.", "Trois assiettes vidées en une semaine. À l'est, au nord, au sud. Avant, il ne touchait qu'à la sienne.", "Allez voir s'il reste quelqu'un. Et regardez bien les bords. Un géant, ça laisse toujours quelque chose au bord."],
      reminder: "Trois assiettes raclées : près de la route de l'est, sur le chemin du nord, et sur celui du sud.",
      complete: ["\"Il les pose à côté avant de manger. Et il pleure dans l'assiette.\" Melchior relit ses notes, deux fois.", "\"On a peur de lui depuis mille ans, et il fait attention à nous. Ça me ferait presque honte, si je n'avais pas aussi peur.\"", "\"Il faut aller lui parler. Nestor garde le pont. Il y a un problème de caramel. Oui. De caramel.\""],
      after: "Melchior a ajouté un signal : quatre coups de tambour. Ça veut dire \"il pleure\". On sort les parapluies.",
      needs: [
        { kind: 'event', event: 'read:feast.dish-1', label: "Assiette de l'est examinée" },
        { kind: 'event', event: 'read:feast.dish-2', label: "Assiette du nord examinée" },
        { kind: 'event', event: 'read:feast.dish-3', label: "Assiette du sud examinée" },
      ],
      reward: { gold: 150, xp: 20, item: 'tonic', count: 2 },
    },
    {
      id: 'feast.chapter2', chapter: 2, share: 'chapter', requires: ['feast.chapter1'], town: 'feast.wild', giver: 'feast.folk-nestor', name: "Le four qui ne s'arrête plus",
      offer: ["Nestor gratte le mur de caramel avec une petite cuillère. Il en est à un trou grand comme un pouce. Il a commencé en mars.", "Ça vient du Garde-Manger. Le four est resté allumé, et il y a une pâte, là-dedans, qui lève depuis mille ans. Elle a levé jusqu'à avoir des idées.", "Calmez la pâte, le four s'éteindra. Et rapportez-moi un bout de croûte, si vous y pensez. Non ? Tant pis."],
      reminder: "Le Garde-Manger s'ouvre au sud-est des Miettes. Le Bonhomme de pâte y tient le four.",
      complete: ["Le mur fond d'un coup, avec un grand floc, et le pont devient l'endroit le plus sucré du monde.", "Nestor s'assied. Il lance sa petite cuillère dans la soupe. Il la regrette aussitôt.", "\"En face, sous le plat, tout au nord-ouest, il y a des gens. Valentine sait où chacun doit s'asseoir. Même lui.\""],
      after: "Nestor lave le pont. Il y a dix mille fourmis derrière lui, très intéressées, très polies.",
      needs: [{ kind: 'defeated', id: 'feast.lair.boss', label: "Bonhomme de pâte calmé" }],
      reward: { gold: 170, xp: 20, item: 'feast.material', count: 3 },
    },
    {
      id: 'feast.chapter3', chapter: 3, share: 'chapter', requires: ['feast.chapter2'], town: 'feast.hamlet', giver: 'feast.hamlet.folk0', name: "Les marque-places",
      offer: ["Valentine déplie un plan de table. Il est immense, et il y a un trou au bout.", "Il y avait un carton devant chaque assiette, avec un nom. Le vent les a emportés quand la porte s'est ouverte. Je veux savoir qui était assis à côté de lui.", "Trois cartons sont restés dans le Surtout. Un au nord, un au sud, et un tout au bout du chemin du sud. Le dernier est taché. Je crois que c'est le sien."],
      reminder: "Trois marque-places dans le Surtout : sur la route du nord, sur celle du sud, et à l'ouest, au bout du chemin.",
      complete: ["\"Maman.\" \"Papa.\" Et le troisième, en grosses lettres tordues, avec un N à l'envers : \"Anatole\".", "Valentine pose le doigt au bout du plan de table, et elle écrit le nom. Elle appuie très peu.", "\"On ne va pas se battre contre un géant\", dit-elle. \"On va aller chercher quelqu'un qu'on a oublié. Césaire a la clé de rien du tout, mais il sait par où on entre dans le Buffet.\""],
      after: "Valentine a refait tout le plan de table. Il y a une place de plus. Elle vous montre laquelle est la vôtre.",
      needs: [{ kind: 'looted', ids: ['feast.card-1', 'feast.card-2', 'feast.card-3'], label: "Marque-places ramassés" }],
      reward: { gold: 190, xp: 20, item: 'elixir', count: 1 },
    },
    {
      id: 'feast.chapter4', chapter: 4, share: 'chapter', requires: ['feast.chapter3'], town: 'feast.hamlet', giver: 'feast.hamlet.folk1', name: "Pour une grande occasion",
      offer: ["Césaire se redresse, tire sur son gilet, et parle comme on débouche une bouteille.", "Avant de se lever, sa mère a écrit un mot. Elle l'a rangé au Buffet, avec le beau linge. \"Pour plus tard.\" Dans cette famille, on range tout pour plus tard.", "Le Buffet des grands jours, au nord du Surtout. Le dessert y monte la garde. Je sais ce que je dis : le dessert."],
      reminder: "Le Buffet des grands jours s'ouvre au nord du Surtout. Un mot y attend, dans le beau linge.",
      complete: ["Vous dites le mot. Césaire pose son dé à coudre. Il ne fait plus tourner la goutte.", "\"Elle l'avait écrit. Elle avait même prévu qu'elle ne reviendrait pas. Et on l'a rangé dans un tiroir.\"", "\"Allez-y. La Place d'honneur est droit à l'ouest. Il a une cuillère et mille ans de chagrin. Parlez fort. Il est très haut.\""],
      after: "Césaire a sorti les verres de cristal. Il sert de la rosée du matin même. \"C'est la plus rare\", dit-il.",
      needs: [{ kind: 'event', event: 'read:feast.lair2.mot', label: "Mot de la géante lu" }, { kind: 'defeated', id: 'feast.lair2.boss', label: "Pièce montée démontée" }],
      reward: { gold: 210, xp: 20, item: 'elixir', count: 2 },
    },
    {
      id: 'feast.depths', town: 'feast.town', giver: 'feast.town.folk0', name: "Ce qu'il y a sous la nappe",
      offer: ["Melchior ne regarde jamais en bas. Il vous le dit en regardant en bas.", "Du haut, je vois tout. Mais il y a des bruits, dessous. Des petits pas. Quelqu'un compte. Je tape du pied, ça s'arrête, ça recommence.", "Descendez jusqu'au bout. Dites-moi que c'est le bois qui travaille. Même si ce n'est pas vrai."],
      reminder: "Terminer une expédition dans les profondeurs de Soupière.",
      complete: ["\"C'est le bois qui travaille ?\" Vous dites oui. Il vous remercie, longuement.", "Puis il tape du pied. En bas, quelqu'un répond, deux coups, très gais. \"Il travaille bien\", dit Melchior."],
      after: "Melchior tape du pied tous les soirs avant de dormir. On lui répond. Il dit bonne nuit au bois.",
      needs: [{ kind: 'event', event: 'rift:feast', label: "Expédition de Soupière terminée" }],
      reward: { gold: 140, xp: 20, item: 'feast.material', count: 2 },
    },
    {
      id: 'feast.ants', town: 'feast.wild', giver: 'feast.folk-suzon', name: "Le troupeau s'en va",
      offer: ["Suzon regarde passer une de ses miettes. Elle marche, sur six pattes, vers l'horizon.", "Les fourmis m'en ont pris onze. Je les avais élevées au beurre. Il y avait Croustille. Il y avait Mie.", "Trois fourmis charretières, entre ici et la route de l'est. Reprenez-leur mes bêtes. Doucement avec Mie, elle s'émiette."],
      reminder: "Trois fourmis charretières : deux sur la route de l'est, une au début du chemin du nord.",
      complete: ["Suzon recompte. Onze. Elle les tourne toutes du côté moelleux.", "\"Mie va bien. Croustille a pris de la mâche.\" Elle vous en offre une. Vous n'osez pas."],
      after: "Suzon a appris aux fourmis à garder le troupeau. Elles sont excellentes, et elles se paient en croûtes.",
      needs: [{ kind: 'slain', ids: ['feast.roam0-1', 'feast.roam0-2', 'feast.roam0-3'], label: "Fourmis charretières chassées" }],
      reward: { gold: 136, xp: 20, item: 'tonic', count: 3 },
    },
    {
      id: 'feast.pepper', town: 'feast.wild', giver: 'feast.folk-odette', name: "De l'autre épaule",
      offer: ["Odette jette du sel par-dessus son épaule gauche, puis vous regarde avec inquiétude.", "Il me manque le poivre. Le sel protège du malheur, d'accord. Mais du bonheur, qui nous protège ? Ça arrive d'un coup, on n'est pas prêt, on pleure partout.", "Il y a un moulin renversé au sud. Ramenez-m'en une pincée. Pour l'épaule droite."],
      reminder: "Le moulin renversé est au sud des Assiettes creuses, près du chemin.",
      complete: ["Une pincée à gauche. Une pincée à droite. Odette attend, très droite, les yeux fermés.", "Elle éternue. \"Voilà\", dit-elle, ravie. \"Il m'est arrivé quelque chose.\""],
      after: "Odette a rencontré quelqu'un. Il éternue aussi. Elle a jeté tout le poivre qui restait.",
      needs: [{ kind: 'looted', id: 'feast.chest-pepper', label: "Moulin à poivre retrouvé" }],
      reward: { gold: 144, xp: 20 },
    },
    {
      id: 'feast.knives', town: 'feast.wild', giver: 'feast.folk-gontran', name: "La tartine et l'artiste",
      offer: ["Gontran pose un drap sur une forme molle et jaune. Le drap colle.", "Les couteaux à pain me suivent. Ils voient du beurre, ils ne voient pas l'œuvre. Hier, ils ont tartiné ma Vénus. Sur un champ entier.", "Trois couteaux, au nord et au sud des grandes assiettes. Faites-leur comprendre la différence entre un art et un goûter."],
      reminder: "Trois couteaux à pain : un sur le chemin du nord des Assiettes creuses, deux sur celui du sud.",
      complete: ["Gontran lève le drap. C'est vous. En beurre. Très ressemblant. Un peu brillant.", "\"Ne restez pas près des bougies\", dit-il. Vous ne savez pas auquel des deux il parle."],
      after: "Votre statue a fondu du nez. Gontran dit que ça lui donne de l'expérience.",
      needs: [{ kind: 'slain', ids: ['feast.roam1-1', 'feast.roam1-2', 'feast.roam1-3'], label: "Couteaux à pain chassés" }],
      reward: { gold: 156, xp: 20, item: 'elixir', count: 1 },
    },
    {
      id: 'feast.candle', town: 'feast.wild', giver: 'feast.folk-zephyrin', name: "Une bougie à sa taille",
      offer: ["Zéphyrin a les joues rouges et les genoux usés.", "Trente ans que je souffle. Trente ans qu'elle s'en moque. Je voudrais en éteindre une. Une seule. Une petite, que j'aurais faite moi-même.", "Il me faut du sel pour la mèche, ça la fait durer. Quatre cristaux. Je veux qu'elle dure un peu, avant."],
      reminder: "Quatre Cristaux de sel : ils poussent au bord des plats, et les créatures en portent.",
      complete: ["La bougie est haute comme la main. Zéphyrin l'allume. Il gonfle les joues. Il la regarde.", "Il la regarde encore. Il dégonfle les joues. \"Demain\", dit-il. Et il s'assied à côté, pour se chauffer les mains."],
      after: "La petite bougie brûle toujours. Zéphyrin la protège du vent avec son chapeau.",
      needs: [{ kind: 'item', item: 'feast.material', count: 4, take: true, label: "Quatre Cristaux de sel" }],
      reward: { gold: 200, xp: 20 },
    },
  ],
};
