// Le Pays où rien ne casse: the eleventh region of the land without a name. A boy fell out of the
// only walnut tree and broke his arm; that night somebody very polite asked his father whether
// there was anything he wanted, and he asked that nothing should break at home. By home he meant,
// when asked again, everything he could see from the window. It has been eight years.
// Pure data, no code. Every field is explained in docs/REGION_FORMAT.md. Check with
//   node tools/check-region.mjs coque
import lair from '../lairs/coque.mjs';
import lair2 from '../lairs/coque2.mjs';

export default {
  lair, lair2,
  land: 'third',
  story: { id: 'coque', name: "Le Pays où rien ne casse", town: "Tient-Bon", theme: 'coque', rank: 29, keeperArt: 'orren', bossArt: 'colossus',
    places: ["Les Vergers aux noix", "Le Marché des œufs", "Le Bois des Nids pleins", "La Colline de la Coquille"],
    keeper: "Prosper, vitrier", main: "On ne fait pas d'omelette", material: "Touffe de bourre", relic: "Le plâtre signé",
    weapon: "Masse de carrier", armor: "Gilet capitonné", boss: "La Grande Coquille", foes: ["Assiette rebondisseuse", "Noix blindée", "Oreiller de ronde", "Œuf entêté"],
    intro: "Bonjour. Vous n'auriez pas un carreau cassé, par hasard ? Non. Personne. Huit ans que mes vitres sont entières, et les vôtres aussi. La première semaine, je ne demandais pas mieux. Maintenant je nettoie. Je nettoie tout. Cela fait une vie de vitrier bien propre et bien vide.",
    clue: "Une tache de terre sur une manche, et un noyer. Un petit garçon crie : \"Papa, mon bras !\" Des pas qui courent sur les cailloux. Puis la nuit, une chandelle, et un homme qui répète \"c'est fini, c'est fini\" à un enfant qui dort. Une voix très polie : \"Vous voulez quelque chose ?\" L'homme, sans hésiter : \"Que plus rien ne se casse. Chez nous.\" La voix : \"Chez nous, c'est-à-dire ?\" Et l'homme montre la fenêtre, le noyer, la vallée, le ciel.",
    question: "Qu'a demandé le père ?", options: ["Que son fils guérisse avant l'hiver", "Que plus rien ne se casse chez lui", "Que le noyer soit abattu"], answer: 1,
    lore: ["Basile n'a qu'un fils, Lucien, et qu'un arbre, un noyer. À neuf ans, Lucien est tombé de l'un et s'est cassé le bras. Basile a couru jusqu'au rebouteux sans mettre ses sabots. Il dit qu'il a entendu le craquement jusque dans ses dents.",
      "La même nuit, il a demandé que plus rien ne casse. Depuis huit ans, les assiettes rebondissent, les noix restent fermées, les œufs ne s'ouvrent pas. Les bourgeons non plus, et il n'y a plus de noix nouvelles. Lucien a dix-sept ans. Son bras est guéri depuis longtemps. Son plâtre, lui, n'a jamais cassé."],
    stranger: "Une fillette et sa tirelire", dilemma: "Elle a une tirelire en terre, pleine des sous gagnés à balayer. Depuis huit ans, on ne peut plus la casser. Elle la secoue contre son oreille, écoute, et pleure un peu, sans colère. Elle voulait acheter un ruban à sa mère, qui est partie à la ville au printemps.",
    choices: ["\"Je te prête deux sous.\"", "\"Raconte-moi ce ruban.\""], aftermath: ["Elle les prend très sérieusement et trace votre nom dans la poussière. Elle remboursera quand la tirelire cassera. Elle a confiance.", "Il est rouge, avec un liseré jaune, large comme deux doigts. Elle en parle une heure. Puis elle range la tirelire et dit qu'il attendra bien encore un peu."],
    relief: "Ce matin j'ai lâché la soupière. Elle s'est cassée en trente-deux morceaux. Je les ai comptés, je les ai gardés dans mon tablier, et j'ai pleuré de joie. Asseyez-vous. Attention à la chaise : elle est fragile, à présent. Quel bonheur." },

  // `harden`: the foe does not strike. A simple blow glances off it, three quarters lost, and
  // stings the hand that gave it; a technique goes through whole.
  habits: {
    foes: [['attack', 'harden', 'attack', 'heavy', 'attack'], ['attack', 'attack', 'harden', 'attack', 'sunder'], ['gather', 'crush', 'harden', 'attack', 'attack'], ['heavy', 'attack', 'harden', 'attack', 'mend']],
    boss: ['attack', 'harden', 'attack', 'heavy', 'gather', 'crush', 'harden'],
  },

  look: {
    biome: {
      grass: [150, 176, 96], moss: [108, 140, 92], path: [214, 188, 140], paving: [204, 196, 172], rock: [128, 120, 108], wall: [246, 236, 212], soil: [134, 102, 70], wood: [150, 108, 64],
      water: [86, 154, 170], crystal: [236, 240, 255], glow: [255, 224, 150], metal: [186, 180, 164], wheat: [222, 188, 88], sand: [230, 208, 162],
      cloth1: [216, 164, 60], cloth2: [72, 132, 128], cloth3: [140, 104, 72], cloth4: [180, 84, 64], thread: [252, 240, 214], linen: [248, 240, 222], china: [252, 248, 238],
      leaf: [140, 166, 80], leaves: [[152, 172, 80], [206, 160, 60], [116, 146, 92]], trees: ['oak', 'ancient', 'birch'], far: ['oak', 'ancient', 'birch', 'bush'], low: 'bush', street: ['townhouse', 'cottage', 'townhouse'],
      scatter: [['tuft', 0.045], ['flowers', 0.022], ['bush', 0.008]], air: 'leaves', mist: 0.08,
      set: { cloth: { check: 4, ground: ['grass', 'wheat'] }, things: [['paddedtree', -3.8, -7, { tall: 4.6, wide: 3.4 }], ['eggstall', 4.6, -5.6, { tall: 2.6, wide: 3.4 }], ['nutpile', -9, -5.4, { tall: 2.4, wide: 2.8 }], ['incubator', 9, -5.4, { tall: 2.6, wide: 3.8 }], ['panerack', 13.2, -9.4, { tall: 4, wide: 3.2 }], ['bales', 0.6, -9.2, { tall: 2.6, wide: 3.2 }]] },
    },
    foes: [{ body: 'bouncer', tall: 2.2, tint: '#d8e4f0', glow: '#e0f0ff' }, { body: 'ironnut', tall: 2.3, tint: '#a0743c', glow: '#ffd890' }, { body: 'pillowguard', tall: 2.4, tint: '#c8b888', glow: '#fff0c0' }, { body: 'stubbornegg', tall: 2.2, tint: '#f0e0b8', glow: '#ffe8a0' }],
    boss: { body: 'bigshell', tall: 4.8, tint: '#e8d4a8', glow: '#fff0b0', light: [1.8, 1.5, 0.9], emitter: 'spark' },
  },

  bestiary: {
    foes: [
      ["Une assiette de faïence bleue, grande comme une table, qui saute d'un bord sur l'autre sans jamais s'ébrécher. Elle en a assez d'être intacte.", "Au deuxième temps, elle durcit : un coup simple rebondit, une technique passe entière. Elle frappe lourd au quatrième.", "Air"],
      ["Une noix grosse comme un tonneau, fermée depuis huit ans. On devine à l'intérieur quelque chose qui s'ennuie.", "Elle durcit au troisième temps et brise l'armure au cinquième. Gardez une technique pour le moment où elle se ferme.", "Terre"],
      ["Un oreiller rembourré jusqu'à la nuque, qui fait sa ronde autour de tout ce qui est précieux.", "Il prend son élan au premier temps et écrase au second : cassez cet élan ou gardez. Il durcit au troisième.", "Eau"],
      ["Un œuf couvé trop longtemps. Il a un avis sur tout, et ne l'a jamais dit à personne.", "Il frappe lourd d'entrée, durcit au troisième temps et se répare au cinquième : finissez-le avant.", "Feu"],
    ],
    boss: ["Un œuf grand comme une chapelle, posé sur la colline, entouré de bandages pour le protéger encore. Il ne veut plus éclore : il a trop peur de se casser.", "Il durcit au deuxième et au septième temps : réservez vos techniques pour ces tours-là. Il prend son élan au cinquième : c'est là qu'il faut le percer.", "\"Et si je casse ?\""],
  },

  delve: {
    theme: { ground: 'paving', wall: 'cloth3', floor: 'wood', path: 'path', accent: 'gold', motif: 'crystal',
      names: ["Cellier des intacts", "Grenier des jamais-ouverts", "Cave aux tirelires", "Resserre des bocaux soudés", "Salle des coquilles", "Remise des noix closes"] },
    altar: ["Une tirelire posée sur un coussin, très lourde. Elle tinte quand on la soulève, sans espoir.", "Une noix dans une coupe d'argent : \"La dernière qui ait résisté.\" En dessous, on a ajouté : \"Toutes les autres aussi.\""],
    trap: ["Vous marchez sur un matelas. Il vous renvoie au plafond, qui vous renvoie au matelas.", "Une porte refuse de s'ouvrir : ni la poignée, ni la serrure, ni votre patience ne cassent. Enfin, presque."],
    echo: ["\"Fais attention\", dit une voix, très loin. Puis la même, plus près : \"Fais attention, fais attention.\"", "Une petite voix demande : \"Je peux monter ?\" Personne ne répond. Personne n'a répondu oui depuis huit ans."],
  },

  town: {
    ground: 'grass',
    halls: { floorColor: 'plank', wallColor: 'cloth3', accent: 'gold', litter: 'thread' },
    patches: [[14, 21, 9, 4, 'wheat'], [50, 21, 10, 4, 'wheat'], [24, 6, 6, 3.4, 'cloth1'], [57, 8, 5, 4, 'cloth3'], [40, 13, 7, 5, 'paving'], [6, 7, 6, 4, 'wheat'], [33, 24, 8, 2.6, 'paving']],
    trees: [[3, 3, 'oak'], [3, 21, 'ancient'], [59, 3, 'birch'], [60, 21, 'oak'], [37, 3, 'oak']],
    monuments: [
      { model: 'incubator', blocks: [3, 1], wide: 4, tall: 2.4, even: true, at: [[40, 8]] },
      { model: 'paddedtree', wide: 2.6, tall: 3.6, even: true, at: [[24, 8], [57, 22]] },
      { model: 'panerack', wide: 2, tall: 3, even: true, at: [[9, 20], [46, 23], [16, 9]] },
      { model: 'nutpile', wide: 2, tall: 1.8, even: true, at: [[56, 10], [4, 10]] },
      { model: 'bales', blocks: [2, 1], wide: 2.8, tall: 2.2, even: true, at: [[10, 11], [36, 12]] },
      { model: 'eggstall', blocks: [2, 1], wide: 2.6, tall: 2, even: true, at: [[24, 22], [50, 9]] },
    ],
    folk: [
      { name: "Basile, le père", art: 'orren', at: [18, 17], text: [
        "Basile glisse un coussin sous la chaise avant de s'y asseoir, sans y penser.",
        "Bonjour. Attention à la marche. Non, elle ne cassera rien. L'habitude.",
        "Mon fils est grand, maintenant. Il a le plâtre. Ne le regardez pas trop, ça le gratte."] },
      { name: "Mauricette, fermière", art: 'lys', at: [54, 18], text: [
        "Mauricette tient un panier d'œufs et le secoue, sans précaution aucune.",
        "Huit ans que je n'en perds pas un. Huit ans que je n'en mange pas un non plus. Allez faire une omelette avec ça.",
        "Ma Grisette couve toujours. Elle ne se lève même plus pour manger : on lui porte."] },
    ],
    inn: {
      notice: ["\"AUBERGE DE L'OMELETTE. Omelette suspendue jusqu'à nouvel ordre.\"", "Au menu, à la craie : \"Soupe, pain entier, noix fermées.\"", "Le pain est posé sur la table, intact, avec une scie à côté."],
      keeper: { name: "Aubin, aubergiste", text: ["Aubin scie un pain depuis votre arrivée.", "Je peux vous servir une tranche. Comptez une heure. Et des miettes, n'y comptez pas : elles ne se détachent pas.", "Ce que je voudrais ? Un bol fêlé, qui goutte. Ma mère en avait un, et il me manque plus qu'elle ne le croirait."] },
    },
    workshop: {
      notice: ["Un atelier plein de matelas, de coussins et de bandes de toile, jusqu'au plafond.", "\"COLOMBE, REMBOURREUSE. Rien sans son coussin.\" Dessous, une date vieille de huit ans et un prénom d'enfant.", "Au mur, sous verre, une aiguille à matelas tordue : \"La dernière à avoir plié.\""],
      keeper: { name: "Colombe, rembourreuse", text: ["Colombe coud un coussin autour d'un pied de table.", "Je rembourrais les coins avant qu'on sache que rien ne cassait. Depuis, je continue. On ne sait jamais, et c'est la seule chose qu'on sache encore.", "Avec des touffes de bourre, je peux capitonner votre protection."],
        service: { kind: 'upgrade', stat: 'armor', amount: 3, item: 'coque.material', count: 3,
          label: "Faire capitonner sa protection (+3 défense) / 3 Touffes de bourre",
          hint: "Colombe peut capitonner votre protection.",
          done: "Elle pique, tire et noue, trois fois, très vite, puis tape dessus du poing. Le poing rebondit.",
          result: "Vos coutures sont doublées de bourre. Défense +3." } },
    },
    rumors: {
      done: "Hier, Basile a laissé Lucien monter sur un tabouret. Tout le bourg a retenu son souffle, puis applaudi quand il est redescendu.",
      choices: ["La fillette vous a inscrit à son registre des dettes, sous le nom de Grand Prêteur. Elle attend le printemps.", "La fillette décrit le ruban à qui veut l'entendre. Tout le bourg connaît le liseré par coeur."],
      errand: "Sous la mairie, il y a la cave aux choses entières. Mauricette dit qu'on y a rangé tout ce qu'on voulait casser sans oser.",
      finale: "Lucien chantait à la messe. Au milieu du couplet, sa voix a craqué. Le curé a pleuré.",
      usual: "Vous avez fait bon voyage ? Rien de cassé ? Moi non plus. Moi non plus, hélas.",
    },
  },

  hamlet: {
    name: "Rien-de-Grave", subtitle: "Tout va bien, tout tient", size: [84, 32], ground: 'grass',
    cloth: { check: 5, ground: ['grass', 'wheat'] },
    arrive: [42, 26], exit: [42, 29], camp: [47, 21],
    rest: "Le lit ne grince pas, ne plie pas, ne craque pas. Vous rêvez d'une vitre qui vole en éclats et vous vous réveillez attendri.",
    patches: [[42, 6, 5, 2.4, 'cloth1'], [8, 25, 5, 3, 'cloth3'], [76, 25, 5, 3, 'wheat'], [20, 25, 7, 3, 'paving']],
    ways: [{ width: 1.3, points: [[42, 29], [42, 17]] }, { width: 1.7, points: [[5, 17], [79, 17]] }],
    houses: [[12, 9, 'LOGIS'], [30, 9, 'ÉPICERIE'], [58, 9, 'TAILLEUR']],
    monuments: [
      { model: 'incubator', blocks: [3, 1], wide: 3.8, tall: 2.2, even: true, at: [[24, 25], [62, 25]] },
      { model: 'panerack', wide: 1.8, tall: 3.4, even: true, at: [[36, 24], [50, 24], [6, 13]] },
      { model: 'nutpile', wide: 1.8, tall: 1.6, even: true, at: [[19, 14], [66, 14]] },
      { model: 'paddedtree', wide: 2.6, tall: 3.4, even: true, at: [[44, 8], [12, 23], [74, 8]] },
      { model: 'bales', blocks: [2, 1], wide: 2.8, tall: 2.4, even: true, at: [[25, 6], [52, 7]] },
      { model: 'eggstall', blocks: [2, 1], wide: 2.6, tall: 1.9, even: true, at: [[33, 21], [54, 21], [70, 13]] },
    ],
    trees: [[3, 27, 'birch'], [79, 27, 'oak']],
    signs: [{ id: 'sign-counter', at: [45, 26], name: "L'ardoise du hameau", text: ["\"RIEN-DE-GRAVE. Choses cassées depuis le début de l'année : aucune.\"", "En dessous, tout petit : \"Choses ouvertes : aucune non plus. Voir les noix, les œufs, le courrier de Rosalie.\""] }],
    folk: [
      { name: "Rosalie, veuve depuis l'hiver", art: 'mira', at: [30, 19], text: [
        "Rosalie tricote une chaussette qu'elle ne finit jamais.",
        "Mon mari est mort en février. J'ai attendu que mon coeur se brise. Il n'a rien fait. Il bat. Il bat. Il bat.",
        "Je ne peux pas pleurer pour de bon. Alors je tricote, et je compte les mailles."] },
      { name: "Lucien, dix-sept ans", art: 'bard', at: [54, 19], text: [
        "Lucien se gratte sous le plâtre avec une aiguille à tricoter.",
        "Mon bras est guéri depuis sept ans. Le plâtre, non. J'ai appris à tout faire de la main gauche, même à me fâcher.",
        "Et ma voix. Écoutez. Dix-sept ans, et je chante toujours les dessus à l'église."] },
      { name: "Nine, neuf ans", art: 'mira', at: [20, 19], text: [
        "Nine remue une dent du bout de la langue.",
        "Elle bouge depuis mes sept ans. Elle ne tombe pas. La petite souris m'a sûrement oubliée.",
        "Maman dit qu'elle tiendra bien encore. Moi, je ne veux pas qu'elle tienne."] },
    ],
    rumors: {
      done: "Nine a perdu une dent. Elle l'a montrée à tout le hameau, par rang d'âge, puis à la poule.",
      lair: "Quelqu'un est descendu à la Citerne des sanglots. Rosalie a dit qu'il faisait humide, et s'est mouchée.",
      usual: "Ici, tout tient. C'est ce qu'on dit quand on n'a rien d'autre à raconter.",
    },
    master: {
      notice: ["Des blocs entiers, alignés dans la cour, tous marqués à la craie là où ils auraient dû se fendre.", "Au mur, un ciseau émoussé et un carton : \"La pierre a une veine. Il faut la trouver, pas la forcer.\""],
      keeper: { name: "Maître Gaspard, tailleur de pierre", text: ["Maître Gaspard tâte un bloc du plat de la main, longtemps.", "Depuis huit ans, je frappe des pierres qui ne veulent rien savoir. J'ai appris des choses sur la patience, et une sur l'endroit.", "Il y a toujours une veine. Venez, je vous montre à la sentir sous le coup."] },
    },
  },

  zone: {
    since: 11,
    size: [240, 176],
    entry: [5, 88],
    onward: { at: [42, 172], land: [42, 167], to: 'seuil', name: "Vers un pays grand ouvert (niveaux 167 à 175)", after: { slain: ['coque.keep.foe'] } },
    hamlet: [150, 46],
    parts: [
      { name: "La Colline de la Coquille", levels: '166 à 167', box: [170, 113, 69, 62], ground: ['cloth3', 'paving', 'cloth1'], strokes: 6, growth: { kinds: ['ancient'], thickets: 0.04, lone: 0.006 } },
      { name: "Le Bois des Nids pleins", levels: '163 à 166', box: [114, 1, 125, 109], ground: ['moss', 'grass', 'cloth2'], strokes: 7, growth: { kinds: ['oak', 'ancient', 'oak'], thickets: 0.12, lone: 0.018 } },
      { name: "Le Marché des œufs", levels: '161 à 163', box: [1, 98, 112, 77], ground: ['paving', 'grass', 'path'], strokes: 8, growth: { kinds: ['birch', 'oak'], thickets: 0.05, lone: 0.01 } },
      { name: "Les Vergers aux noix", levels: '159 à 161', ground: ['grass', 'wheat', 'moss'], strokes: 7, growth: { kinds: ['oak', 'oak', 'birch'], thickets: 0.09, lone: 0.016 } },
    ],

    channels: [{ width: 3, points: [[112, 1], [118, 28], [108, 58], [112, 88], [118, 118], [108, 146], [114, 175]] }],
    ponds: [[30, 14, 5], [78, 10, 4], [20, 112, 4], [62, 164, 5], [142, 168, 4], [204, 90, 4], [232, 28, 4], [160, 8, 4], [92, 60, 4]],
    fields: [[10, 16, 24, 14], [86, 32, 18, 14], [156, 70, 24, 10], [10, 158, 24, 10], [60, 98, 20, 10]],

    walls: [
      { box: [188, 132, 40, 32], floor: 'plank', gaps: [[202, 132, 12, 1]] },
    ],
    ridges: [
      { width: 1.3, height: 0.6, points: [[26, 70], [42, 74], [50, 70]] },
      { width: 1.3, height: 0.6, points: [[56, 18], [68, 24], [80, 20]] },
      { width: 1.3, height: 0.7, points: [[66, 116], [84, 112]] },
      { width: 1.4, height: 0.7, points: [[138, 64], [152, 70], [164, 66]] },
      { width: 1.4, height: 0.7, points: [[178, 54], [192, 60]] },
      { width: 1.4, height: 0.8, points: [[136, 136], [156, 140]] },
      { width: 1.4, height: 0.8, points: [[210, 100], [228, 102]] },
    ],

    ways: [
      // The long road from the gate, over the bridge, into the woods.
      { width: 1.8, points: [[2, 88], [22, 88], [40, 82], [62, 84], [84, 88], [100, 88], [124, 88], [136, 84]] },
      // The market, down the left bank.
      { width: 1.6, points: [[52, 84], [52, 130], [52, 166]] },
      { width: 1.6, points: [[8, 130], [52, 130], [100, 130]] },
      { width: 1.3, points: [[52, 130], [66, 146], [72, 160], [84, 160], [84, 155]] },
      // The orchards.
      { width: 1.3, points: [[40, 82], [34, 58], [40, 36], [58, 26], [76, 26]] },
      { width: 1.2, points: [[62, 84], [70, 66], [56, 58]] },
      { width: 1.2, points: [[22, 88], [20, 64], [14, 36], [12, 18]] },
      { width: 1.2, points: [[76, 26], [90, 14], [90, 8]] },
      // East of the river: the hamlet, the woods and the hill.
      { width: 1.6, points: [[136, 84], [140, 60], [150, 46]] },
      { width: 1.6, points: [[136, 84], [150, 100], [170, 110], [192, 116], [208, 124], [208, 134]] },
      { width: 1.3, points: [[150, 46], [176, 34], [192, 50], [196, 62], [206, 61], [206, 55]] },
      { width: 1.2, points: [[150, 46], [140, 26], [134, 12]] },
      { width: 1.2, points: [[176, 34], [196, 16], [218, 12]] },
      { width: 1.2, points: [[194, 40], [218, 56], [228, 76]] },
      { width: 1.2, points: [[170, 110], [150, 126], [138, 146], [150, 156]] },
      { width: 1.2, points: [[208, 136], [208, 156]] },
      // And on, south, to the next country.
      { width: 1.2, points: [[52, 166], [42, 168], [42, 172]] },
    ],

    monuments: [
      { model: 'paddedtree', wide: 3, tall: 4.6, even: true, at: [[14, 84], [30, 78], [72, 80], [132, 92], [160, 106], [184, 118]] },
      { model: 'panerack', wide: 2.6, tall: 3.8, even: true, at: [[44, 136], [60, 136], [44, 124], [60, 124], [128, 80]] },
      { model: 'eggstall', blocks: [2, 1], wide: 3, tall: 2.6, even: true, at: [[46, 64], [96, 152], [164, 146], [122, 56]] },
      { model: 'incubator', blocks: [3, 1], wide: 4.4, tall: 2.8, even: true, at: [[66, 46], [24, 48], [160, 42]] },
      { model: 'bales', blocks: [3, 1], wide: 4, tall: 3.4, even: true, at: [[218, 146], [196, 156], [224, 158]] },
      { model: 'paddedtree', wide: 2.4, tall: 3.6, spread: [8, 104, 96, 66, 18, 0.6] },
      { model: 'nutpile', blocks: [2, 1], wide: 2.4, tall: 2, spread: [6, 4, 96, 72, 18, 0.6] },
      { model: 'eggstall', blocks: [2, 1], wide: 2.6, tall: 2.2, spread: [120, 112, 46, 58, 10, 0.6] },
      { model: 'bales', blocks: [2, 1], wide: 2.6, tall: 2.2, spread: [120, 4, 112, 76, 20, 0.5] },
    ],

    clearings: [[5, 88, 5], [150, 46, 4], [136, 84, 4], [52, 130, 8], [84, 152, 6], [84, 159, 4], [102, 88, 4], [122, 88, 4], [208, 124, 5], [208, 148, 11], [206, 52, 6], [206, 60, 4]],

    places: {
      relic: [20, 156], resources: [[12, 6], [98, 16], [232, 54]], lore: [[100, 164], [10, 16]],
      puzzle: [150, 156], stranger: [38, 146], supplies: [90, 6], foes: [[60, 52], [172, 22]], boss: [208, 154],
    },

    creatures: [
      { foe: 0, glyph: 'shade', at: [[18, 74, 159], [30, 62, 159], [46, 46, 160], [28, 36, 160], [64, 34, 160], [84, 56, 161], [88, 30, 161]] },
      { foe: 1, glyph: 'shade', at: [[30, 106, 162], [24, 140, 162], [68, 118, 162], [82, 136, 162], [36, 154, 163], [70, 156, 163], [96, 108, 163]] },
      { foe: 2, glyph: 'shade', at: [[130, 28, 163], [146, 12, 164], [164, 20, 164], [188, 26, 165], [224, 32, 165], [216, 68, 165], [184, 78, 164]] },
      { foe: 3, glyph: 'shade', at: [[140, 110, 165], [152, 122, 165], [172, 142, 166], [182, 100, 166], [174, 160, 166], [230, 112, 166]] },
    ],

    camps: [
      { id: 'camp-door', at: [10, 94], name: "Un feu sous un parapluie" },
      { id: 'camp-bridge', at: [100, 81], name: "La cabane du gué" },
      { id: 'camp-square', at: [188, 122], name: "La lanterne sous la colline" },
    ],
    chests: [
      { id: 'chest-walnuts', at: [14, 8], name: "Un sac de noix fermées", loot: { tonic: 2 }, gold: 184 },
      { id: 'chest-letters', at: [96, 6], name: "Un sac de lettres jamais décachetées", loot: { elixir: 1 }, gold: 194 },
      { id: 'chest-piggy', at: [100, 146], name: "Une tirelire oubliée", loot: { elixir: 1 }, gold: 202 },
      { id: 'chest-stones', at: [230, 8], name: "Une caisse de pierres entières", loot: { tonic: 2 }, gold: 178 },
      { id: 'chest-needles', at: [232, 92], name: "Une boîte d'aiguilles tordues", loot: { elixir: 1 }, gold: 210 },
      { id: 'chest-bandages', at: [124, 168], name: "Une malle de bandes de toile", loot: { elixir: 1 }, gold: 218 },
    ],
    signs: [
      { id: 'sign-door', at: [9, 84], name: "Une pancarte, à l'entrée", text: ["\"BIENVENUE. ICI, VOUS NE RISQUEZ RIEN.\"", "Dessous, d'une petite écriture : \"C'est bien ce qu'on craint.\""] },
      { id: 'back-glazier', at: [57, 126], name: "Le cadre du vitrier", text: ["Un cadre de bois plein de carreaux, posé contre un puits. Pas une fêlure.", "À côté, un mot : \"Monsieur Prosper, ma vitre va très bien. Voulez-vous quand même passer boire quelque chose ?\""] },
      { id: 'back-eggs', at: [78, 24], name: "L'étal des œufs", text: ["Des œufs en pyramide, avec une ardoise : FRAIS DE L'AUTRE PRINTEMPS.", "Vous en faites tomber un. Il rebondit jusque sous le banc, et personne ne se baisse pour le ramasser."] },
      { id: 'back-walnuts', at: [36, 48], name: "Le tas de noix", text: ["Un tas de noix plus haut que vous. Dessus, un marteau sans manche, et un autre avec.", "Sur une noix, une petite marque de dent, très ancienne."] },
      { id: 'sign-bridge', at: [104, 94], name: "Un panneau devant le pont", text: ["\"PASSEZ SANS CRAINTE. Rien ne cédera.\"", "Dessous, au couteau : \"Et c'est bien le problème.\""] },
      { id: 'mark-nest', at: [132, 8], name: "Un nid plein", text: ["Cinq œufs bleus, dans un nid de l'an passé. La mère s'est lassée depuis longtemps.", "Ils sont tièdes quand même, au soleil. On ne sait pas si c'est une chance."] },
      { id: 'mark-acorn', at: [220, 8], name: "Un gland dans la mousse", text: ["Un gland posé depuis huit automnes sur la mousse. Il n'a pas ôté son bonnet.", "Il n'y aura pas de chêne ici tant qu'il ne l'aura pas fait."] },
      { id: 'mark-walnuttree', at: [226, 80], name: "Le noyer de Basile", text: ["Un grand noyer. Une branche basse, rompue à moitié, est restée ainsi : huit ans, et pas un brin de plus.", "Au pied, des planches, des coussins, de la paille. Tout ce qu'on a pu empiler pour amortir une chute."] },
      { id: 'sign-threshold', at: [204, 120], name: "Un écriteau au pied de la colline", text: ["\"ICI, TOUT EST SOLIDE. Poussez sans crainte.\"", "Une petite main a ajouté : \"Alors pourquoi j'ai peur ?\""] },
    ],
    people: [
      { id: 'folk-faustine', at: [104, 82], name: "Faustine, passeuse", text: "Ma barque n'a pas pris l'eau depuis huit ans. Je ne l'ai pas sortie non plus. On a plus peur de traverser quand rien ne peut arriver, allez comprendre." },
      { id: 'folk-tobie', at: [24, 96], name: "Tobie, colporteur", text: "Je vendais des lacets. Ils ne cassent plus. J'en ai vendu un à chacun, une fois, et c'est fini." },
      { id: 'folk-gervaise', at: [58, 78], name: "Gervaise, balayeuse", text: "J'avais un tas de tessons à ramasser chaque matin. Maintenant je balaie des plumes. Il n'y en a pas beaucoup." },
      { id: 'folk-octave', at: [48, 114], name: "Octave, facteur", text: "Les cachets de cire ne cassent plus. J'ai des lettres que personne n'a pu ouvrir. Beaucoup sont des lettres d'amour, cela se voit à l'écriture." },
      { id: 'folk-sidonie', at: [72, 42], name: "Sidonie, apicultrice", text: "La cire ne casse pas non plus. Les abeilles ont dû déménager : on n'ouvrait plus les ruches." },
      { id: 'folk-bertin', at: [46, 162], name: "Bertin, horloger", text: "Les ressorts ne cassent jamais. Les montres ne s'arrêtent plus. Je n'ai que des clients à l'heure." },
      { id: 'folk-adele', at: [156, 56], name: "Adèle, institutrice", text: "Mes élèves ont des genoux en parfait état. C'est assez triste, un genou sans croûte." },
      { id: 'folk-evariste', at: [200, 28], name: "Évariste, bûcheron", text: "Je scie, je ne fends plus. La bûche reste entière, toute ronde, comme une chose qui se moque." },
      { id: 'folk-celeste', at: [142, 120], name: "Céleste, près de la poule", text: "Je reste près de la poule. Il faut quelqu'un, le jour où." },
      { id: 'folk-together', at: [200, 142], name: "Basile et Lucien, au pied de la colline", text: "\"Monte.\" \"Tu es sûr ?\" \"Non. Monte quand même.\" La branche plie, craque un peu, et tient. Aucun des deux ne respire.", after: { finished: ['coque.turn'] } },
      { id: 'folk-little', at: [206, 158], name: "Un poussin mouillé", text: "Il marche de travers et vous prend pour sa mère. Il est très fâché que vous ne sachiez pas glousser.", after: { slain: ['coque.keep.foe'] } },
    ],
    lights: [[208, 144], [196, 152], [224, 152], [52, 130], [150, 46]],

    barrier: { id: 'padding', y: 133, from: 202, to: 213, skin: 'fluff', name: "Le rempart de matelas", text: ["Des matelas empilés jusqu'au ciel, tendus d'un mur à l'autre. On a voulu protéger la colline de toutes les chutes.", "Vous poussez : cela cède, revient, et cède encore. Il faudrait savoir ce qui a été demandé. Au sud, dans la pièce de la colline, quelqu'un a laissé une chandelle allumée."] },
    passes: [{ id: 'bridge', x: 112, from: 82, to: 94, after: 'lair.boss', skin: 'crossing', name: "Le pont fermé par précaution", text: ["\"PONT FERMÉ. On ne fait pas de bruit tant que la Poule couve.\"", "Une chaîne neuve barre le passage. À la Grande Couveuse, au Marché des œufs, quelqu'un doit se lever."] }],
  },

  errands: [
    {
      id: 'coque.chapter1', chapter: 1, share: 'chapter', town: 'coque.town', giver: 'coque.town.folk0', name: "Rien de cassé",
      offer: ["Basile cale un coussin derrière son dos.", "\"Vous voulez voir ce que c'est ? Allez au cadre du vitrier, à l'étal des œufs et au tas de noix. Regardez bien : rien n'y manque.\"", "\"Moi, je n'y vais plus. Je regarde par terre pour voir s'il n'y a rien de tombé.\""],
      reminder: "Trois choses à voir à l'ouest de la rivière : le cadre du vitrier, l'étal des œufs et le tas de noix.",
      complete: ["Vous dites le cadre de carreaux, et l'invitation à boire. Basile sourit. \"Prosper est seul. Il n'y a plus de vitres à changer, alors on le fait venir pour rien.\"", "Vous dites les œufs. \"Il a rebondi ?\" Il a rebondi. Basile frissonne comme si c'était une bonne nouvelle, puis se reprend.", "Vous dites la marque de dent sur une noix. Il se tait longtemps. \"C'est celle de mon fils\", dit-il. \"Il avait sept ans. Il a perdu sa dent sur cette noix-là.\""],
      after: "Basile a ramassé un caillou et l'a lâché, plusieurs fois, pour écouter.",
      needs: [
        { kind: 'event', event: 'read:coque.back-glazier', label: "Cadre du vitrier regardé" },
        { kind: 'event', event: 'read:coque.back-eggs', label: "Œufs de l'étal regardés" },
        { kind: 'event', event: 'read:coque.back-walnuts', label: "Tas de noix regardé" },
      ],
      reward: { gold: 290, xp: 20, item: 'tonic', count: 2 },
    },
    {
      id: 'coque.chapter2', chapter: 2, share: 'chapter', requires: ['coque.chapter1'], town: 'coque.wild', giver: 'coque.folk-faustine', name: "Le billet sous la paille",
      offer: ["Faustine écope sa barque sèche, par réflexe.", "\"Le pont est fermé parce que la Poule couve, à la Grande Couveuse. Elle couve depuis huit ans. Personne n'ose la déranger.\"", "\"On dit qu'on a mis là-bas les papiers de ce soir-là. Lisez-les-moi, et faites-la se lever.\""],
      reminder: "La Grande Couveuse est au Marché des œufs, à l'ouest de la rivière. Lire le billet du père et faire se lever la Poule.",
      complete: ["La chaîne tombe. Sur le pont, quelqu'un saute à pieds joints, pour la première fois depuis huit ans, et recommence.", "\"Et les papiers ?\" Vous les dites. \"Si tu remontes dans le noyer, je serai dessous. Avec les bras.\"", "Faustine pose son écope. \"Il voulait être en bas\", dit-elle. \"Il n'a pas voulu que l'arbre ne casse plus. Il a voulu être là. Et il s'est trompé de chose.\""],
      after: "Le pont est ouvert. Des enfants y sautent, sous l'oeil d'un adulte qui se retient de les arrêter.",
      needs: [{ kind: 'event', event: 'read:coque.lair.billet', label: "Billet déplié" }, { kind: 'defeated', id: 'coque.lair.boss', label: "Poule levée" }],
      reward: { gold: 310, xp: 20, item: 'coque.material', count: 3 },
    },
    {
      id: 'coque.chapter3', chapter: 3, share: 'chapter', requires: ['coque.chapter2'], town: 'coque.hamlet', giver: 'coque.hamlet.folk0', name: "Ce qui devrait s'ouvrir",
      offer: ["Rosalie pose son tricot à l'envers sur ses genoux.", "\"Mon mari disait qu'il y a trois choses au monde qui doivent casser : la coquille, la graine et la branche. Sans ça, rien ne pousse.\"", "\"Elles sont au Bois des Nids pleins. Allez voir si elles attendent toujours.\""],
      reminder: "Au Bois des Nids pleins : un nid plein, un gland dans la mousse et le noyer de Basile.",
      complete: ["Vous dites les cinq œufs bleus, tièdes et sans mère. Rosalie ferme les yeux. \"Il les aurait couvés lui-même. Il était comme ça.\"", "Le gland au bonnet. \"Huit automnes\", compte-t-elle. \"Huit.\"", "Le noyer et sa branche à moitié rompue. Rosalie reste très droite. \"Elle n'est ni cassée ni entière\", dit-elle. \"Comme moi.\""],
      after: "Rosalie a fini une chaussette. Elle en a commencé une autre pour quelqu'un de vivant.",
      needs: [
        { kind: 'event', event: 'read:coque.mark-nest', label: "Nid plein regardé" },
        { kind: 'event', event: 'read:coque.mark-acorn', label: "Gland regardé" },
        { kind: 'event', event: 'read:coque.mark-walnuttree', label: "Noyer regardé" },
      ],
      reward: { gold: 330, xp: 20, item: 'elixir', count: 1 },
    },
    {
      id: 'coque.chapter4', chapter: 4, share: 'chapter', requires: ['coque.chapter3'], town: 'coque.hamlet', giver: 'coque.hamlet.folk1', name: "La voix qui ne mue pas",
      offer: ["Lucien chante une note très haute et s'arrête, rouge jusqu'aux oreilles.", "\"Mon père n'a pas pleuré ce soir-là. Ni après. Je crois que c'est resté quelque part, avec ma voix.\"", "\"La Citerne des sanglots, au Bois des Nids pleins. Lisez ce qu'il y a à son nom, et faites éclater ce qui est au fond.\""],
      reminder: "La Citerne des sanglots retenus s'ouvre au Bois des Nids pleins. Lire la bouteille de Basile et faire éclater le Sanglot.",
      complete: ["Vous dites la bouteille : \"Retenu parce que le petit venait de s'endormir.\" Lucien ne bouge plus.", "\"Il a attendu que je dorme.\" Sa voix monte d'un ton, redescend de deux, et reste en bas. Il met la main sur sa gorge.", "\"Oh\", dit-il, d'une voix d'homme, et il rit, et il rit."],
      after: "Lucien ne chante plus les dessus. Le curé le place avec les basses et il se trompe de partition avec bonheur.",
      needs: [{ kind: 'event', event: 'read:coque.lair2.sanglot', label: "Bouteille de Basile lue" }, { kind: 'defeated', id: 'coque.lair2.boss', label: "Sanglot éclaté" }],
      reward: { gold: 350, xp: 20, item: 'elixir', count: 2 },
    },
    {
      id: 'coque.turn', requires: ['coque.chapter4'], town: 'coque.town', giver: 'coque.town.folk0', name: "On ne fait pas d'omelette",
      offer: ["Basile a posé le billet et la bouteille sur la table, et il les regarde sans les toucher.", "\"Je voulais qu'il ne tombe plus. J'ai demandé que rien ne casse, parce que je n'ai pas osé demander d'être là à temps à chaque fois.\"", "\"Personne n'y arrive. Allez à la colline. Qu'il casse, ce qui doit casser. Je serai en bas.\""],
      reminder: "La Grande Coquille est sur la colline, au sud-est, derrière le rempart de matelas. Il faut la vaincre.",
      complete: ["Au matin, sous le noyer. Basile est debout au pied, les bras ouverts. Lucien, là-haut, lève son plâtre et le frappe contre le tronc.", "Il se fend. Les prénoms de ses camarades, devenus grands, se séparent. La branche à moitié rompue finit de rompre, et le garçon tombe de la hauteur d'un tabouret.", "Son père l'attrape mal, et ils roulent ensemble dans les coussins. Basile se met à pleurer, comme un homme qui a huit ans de retard."],
      after: "Il y a des noix sous le noyer. Basile les casse à la main et les donne à qui passe.",
      needs: [{ kind: 'defeated', id: 'coque.keep.foe', label: "Grande Coquille ouverte" }],
      reward: { gold: 320, xp: 20, item: 'elixir', count: 1 },
    },
    {
      id: 'coque.depths', town: 'coque.town', giver: 'coque.town.folk1', name: "La cave aux choses entières",
      offer: ["Mauricette tient un œuf dans chaque main et les cogne l'un contre l'autre. Rien.", "\"Sous la mairie, on a descendu tout ce qu'on voulait casser sans oser. Des tirelires, des noix, des cachets.\"", "\"Allez voir s'il y a quelque chose de fendu. Même un tout petit peu.\""],
      reminder: "Terminer une expédition dans les profondeurs de Tient-Bon.",
      complete: ["\"Alors ?\" Vous dites que vous avez cru voir une fêlure, au fond, sur un bol.", "Mauricette ouvre de grands yeux. \"Une fêlure\", répète-t-elle, très bas.", "Elle va dire cela à sa poule."],
      after: "Mauricette examine ses œufs un à un, à la chandelle, avec beaucoup d'espoir.",
      needs: [{ kind: 'event', event: 'rift:coque', label: "Expédition de Tient-Bon terminée" }],
      reward: { gold: 272, xp: 20, item: 'coque.material', count: 2 },
    },
    {
      id: 'coque.plates', town: 'coque.wild', giver: 'coque.folk-gervaise', name: "Les assiettes sauteuses",
      offer: ["Gervaise tient son balai à deux mains, en garde.", "\"Il y a des assiettes, dans les Vergers, qui rebondissent sur les gens. Elles ne se font rien. Les gens, si.\"", "\"Trois grosses. Calmez-les-moi.\""],
      reminder: "Trois assiettes rebondisseuses dans les Vergers aux noix.",
      complete: ["\"Elles ne rebondissent plus ?\" Plus du tout.", "Gervaise s'assoit sur la première marche venue et souffle longtemps.", "\"Je n'ai pas dit que je voulais qu'elles se cassent\", dit-elle. \"Mais j'y ai pensé.\""],
      after: "Gervaise balaie les plumes en cherchant parmi elles un petit bout de quelque chose.",
      needs: [{ kind: 'slain', ids: ['coque.roam0-1', 'coque.roam0-2', 'coque.roam0-3'], label: "Assiettes calmées" }],
      reward: { gold: 256, xp: 20, item: 'tonic', count: 3 },
    },
    {
      id: 'coque.nuts', town: 'coque.wild', giver: 'coque.folk-tobie', name: "Les noix qui roulent",
      offer: ["Tobie frotte son mollet, avec une grimace.", "\"Au Marché, des noix grosses comme des tonneaux roulent sur les étals. Elles sont mécontentes de ne pas être mangées.\"", "\"Arrêtez-en trois, avant qu'elles n'aient roulé sur tout le monde.\""],
      reminder: "Trois noix blindées au Marché des œufs, à l'ouest.",
      complete: ["\"À l'arrêt ?\" À l'arrêt.", "Tobie remet son lacet, qui ne s'est pas cassé, et s'arrête pour le regarder.", "\"Je regrette presque qu'il tienne\", dit-il."],
      after: "Tobie vend des noix. Personne ne les ouvre, mais elles font de très bons presse-papiers.",
      needs: [{ kind: 'slain', ids: ['coque.roam1-1', 'coque.roam1-2', 'coque.roam1-3'], label: "Noix arrêtées" }],
      reward: { gold: 270, xp: 20, item: 'elixir', count: 1 },
    },
    {
      id: 'coque.letters', town: 'coque.wild', giver: 'coque.folk-octave', name: "Le courrier cacheté",
      offer: ["Octave soupèse sa sacoche vide.", "\"Les lettres cachetées qu'on n'a jamais ouvertes, on les a mises dans un sac, au fond des Vergers. Il y en a peut-être une à vous.\"", "\"Rapportez le sac. Quand les cachets céderont, je veux que ce soit moi qui les distribue.\""],
      reminder: "Le sac de lettres cachetées est au fond des Vergers aux noix, près du bout du chemin.",
      complete: ["Octave tâte les lettres une à une, sans les ouvrir, comme un aveugle.", "\"Celle-ci est lourde. Elle doit contenir une fleur.\"", "Il les remet dans sa sacoche et la serre contre lui jusqu'au soir."],
      after: "Octave fait sa tournée avec le sac, au cas où un cachet céderait en route.",
      needs: [{ kind: 'looted', id: 'coque.chest-letters', label: "Sac de courrier rapporté" }],
      reward: { gold: 264, xp: 20 },
    },
    {
      id: 'coque.stuffing', town: 'coque.wild', giver: 'coque.folk-celeste', name: "Un nid pour la Poule",
      offer: ["Céleste parle à voix basse, pour ne pas la réveiller.", "\"Quand la Poule se lèvera, il lui faudra un vrai nid. Pas celui qu'elle a usé jusqu'à l'os.\"", "\"Apportez-moi quatre touffes de bourre. Je les tresserai avec de la paille neuve.\""],
      reminder: "Quatre Touffes de bourre : au bout des petits chemins, et sur les créatures.",
      complete: ["Céleste tasse la bourre, tourne trois fois, et s'agenouille pour vérifier avec la paume.", "\"Il est mou\", dit-elle. \"Il est vraiment mou.\"", "La Poule descend y voir, et s'y couche en soupirant."],
      after: "La Poule dort dans le nid neuf. Elle n'y couve rien, pour la première fois.",
      needs: [{ kind: 'item', item: 'coque.material', count: 4, take: true, label: "Quatre Touffes de bourre" }],
      reward: { gold: 336, xp: 20 },
    },
  ],
};
