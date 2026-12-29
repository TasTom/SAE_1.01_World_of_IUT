// Le Pays où l'on ne ment plus: the fourteenth region of the land without a name. A joiner told his
// daughter, three Sundays running, that her mother was coming home; that night somebody very polite
// asked her whether there was anything she wanted, and she asked that nobody should lie to her again.
// Nobody does: not to be cruel, not to be kind, and not to say that it will be all right. Six years.
// Pure data, no code. Every field is explained in docs/REGION_FORMAT.md. Check with
//   node tools/check-region.mjs franc
import lair from '../lairs/franc.mjs';
import lair2 from '../lairs/franc2.mjs';

export default {
  lair, lair2,
  land: 'third',
  story: { id: 'franc', name: "Le Pays où l'on ne ment plus", town: "Pour-Tout-Vous-Dire", theme: 'franc', rank: 32, keeperArt: 'mira', bossArt: 'colossus',
    places: ["Les Allées sans détour", "Le Marché aux quatre vérités", "Les Jardins à découvert", "La Colline de la Psyché"],
    keeper: "Honorine, marchande de pommes", main: "Dire que ça ira", material: "Mot couvert", relic: "La lettre restée blanche",
    weapon: "Aiguille de la balance", armor: "Gilet à cœur ouvert", boss: "La Grande Psyché", foes: ["Quatre-Vérités", "Langue pendue", "Pavé dans la mare", "Arrière-pensée"],
    intro: "Mes pommes sont farineuses. Voilà, je préfère le dire tout de suite, de toute façon je n'ai pas le choix. Depuis six ans je n'arrive plus à en dire une seule chose gentille qui ne soit pas vraie. J'ai essayé \"croquantes\" devant ma glace : il ne sort rien. J'avais l'étal le plus couru du canton. Maintenant il vient surtout des chevaux.",
    clue: "Une chambre, un soir. Une petite voix : \"Elle rentre quand, maman ?\" Un homme, très vite : \"Dimanche.\" \"Elle va bien ?\" \"Très bien. Dors.\" Trois dimanches passent. Un matin, la même voix, toute droite : \"Tu le savais.\" Cette nuit-là, la petite reste à la table de la cuisine. Au petit jour, une voix très polie : \"Vous voulez quelque chose ?\" Elle répond sans réfléchir : \"Que plus personne ne me mente.\" La voix : \"Personne ?\" Et elle : \"Personne. Plus jamais.\"",
    question: "Qu'a demandé la petite ?", options: ["Que sa mère rentre", "Que son père demande pardon", "Que plus personne ne lui mente"], answer: 2,
    lore: ["Armand est menuisier à Pour-Tout-Vous-Dire. L'année des treize ans de sa fille Clémence, sa femme Rose est partie à l'hôpital de la ville. Tous les soirs, il a dit à la petite que maman allait bien et qu'elle rentrait dimanche. Il y a eu trois dimanches.",
      "La nuit même, Clémence a demandé que plus personne ne lui mente. Depuis six ans, personne ne ment plus, ni pour de vrai, ni pour rire, ni par gentillesse. Et personne ne peut dire ce qu'il ne sait pas : depuis six ans, on n'a plus pu dire à Clémence que ça allait aller."],
    stranger: "Un garçon et son dessin", dilemma: "Il a dessiné sa grand-mère pour sa fête. Il a demandé si c'était beau. Six personnes ont répondu non, parce qu'elle a trois bras. Il tient la feuille contre lui et vous regarde.",
    choices: ["\"Avec trois bras, elle peut porter plus de choses.\"", "\"Le chapeau, c'est exactement le sien.\""], aftermath: ["Il réfléchit. \"Elle porte toujours trois choses\", dit-il, tout content. Il ajoute un quatrième bras pour le chat.", "Il regarde le chapeau, puis sa grand-mère, qui passe. \"C'est vrai\", dit-il. Il recommence tout le reste autour du chapeau."],
    relief: "Ce matin, mon voisin m'a dit que j'avais bonne mine. J'ai une mine affreuse. Il l'a dit quand même, avec un grand sourire, et il a rougi jusqu'aux oreilles. J'ai failli l'embrasser." },

  // `candid`: the foe says how you really look. The worse you are, the harder it lands; a guard shrugs.
  habits: {
    foes: [['attack', 'candid', 'attack', 'heavy', 'attack'], ['attack', 'attack', 'candid', 'attack', 'venom'], ['gather', 'crush', 'candid', 'attack', 'attack'], ['heavy', 'attack', 'candid', 'attack', 'sunder']],
    boss: ['attack', 'candid', 'attack', 'heavy', 'gather', 'crush', 'candid'],
  },

  look: {
    biome: {
      grass: [150, 190, 128], moss: [116, 162, 142], path: [232, 222, 196], paving: [218, 222, 226], rock: [148, 158, 174], wall: [244, 244, 238], soil: [140, 108, 88], wood: [166, 124, 88],
      water: [112, 176, 222], crystal: [222, 244, 255], glow: [255, 242, 196], metal: [202, 208, 218], wheat: [232, 208, 126], sand: [236, 224, 196],
      cloth1: [208, 66, 60], cloth2: [86, 134, 188], cloth3: [86, 118, 102], cloth4: [236, 188, 88], thread: [252, 252, 250], linen: [246, 248, 250], china: [252, 252, 250],
      leaf: [128, 182, 92], leaves: [[152, 190, 90], [222, 180, 80], [100, 162, 122]], trees: ['birch', 'oak', 'oak'], far: ['birch', 'oak', 'bush', 'oak'], low: 'bush', street: ['townhouse', 'cottage', 'cottage'],
      scatter: [['flowers', 0.05], ['tuft', 0.03], ['bush', 0.005]], air: 'leaves', mist: 0.01,
      set: { cloth: { check: 6, ground: ['path', 'sand'] }, things: [['applestall', -3.8, -7, { tall: 2.8, wide: 3.4 }], ['veiledmirror', 4.6, -5.6, { tall: 3.2, wide: 2 }], ['noticeboard', -9, -5.4, { tall: 3, wide: 2.8 }], ['cuthedge', 9, -5.4, { tall: 2, wide: 3.8 }], ['mirrorstand', 13.2, -9.4, { tall: 3, wide: 2 }], ['plainbench', 0.6, -9.2, { tall: 1.2, wide: 3 }]] },
    },
    foes: [{ body: 'fourmouths', tall: 2.3, tint: '#c85a5a', glow: '#ffd8c8' }, { body: 'bigtongue', tall: 2.1, tint: '#d06880', glow: '#ffc8d8' }, { body: 'cobble', tall: 1.9, tint: '#8a94a4', glow: '#d8ecff' }, { body: 'hindthought', tall: 2.1, tint: '#64508a', glow: '#ffd870' }],
    boss: { body: 'psyche', tall: 4.8, tint: '#b8905c', glow: '#e8f4ff', light: [1.6, 1.7, 1.9], emitter: 'spark' },
  },

  bestiary: {
    foes: [
      ["Quatre bouches sur une seule tête, et chacune a son avis sur votre mine. Elles parlent toutes en même temps.", "Elle dit la vérité au deuxième temps : soignez-vous avant, ou gardez. Elle frappe lourd au quatrième.", "Air"],
      ["Une langue échappée, longue comme un bras, qui traîne partout et ne sait rien garder.", "Elle dit la vérité au troisième temps et empoisonne au cinquième : c'est une mauvaise langue.", "Eau"],
      ["Un gros pavé tombé au milieu d'une conversation. Il a gardé sa flaque autour de lui.", "Il prend son élan au premier temps et écrase au second : cassez l'élan ou gardez. Il dit la vérité au troisième.", "Terre"],
      ["Une petite ombre qui se tenait derrière les mots gentils. Elle n'a plus de mots où se cacher, et elle en est furieuse.", "Elle frappe lourd d'entrée, dit la vérité au troisième temps et brise la garde au cinquième.", "Feu"],
    ],
    boss: ["Une psyché haute comme une grange, qui tourne lentement sur ses deux pieds. Elle montre à chacun, sans retouche, ce qu'il est.", "Elle dit la vérité au deuxième et au septième temps : soyez en bonne santé à ce moment-là, ou gardez. Elle prend son élan au cinquième : percez-la.", "\"Vous avez mauvaise mine\""],
  },

  delve: {
    theme: { ground: 'paving', wall: 'cloth2', floor: 'wood', path: 'path', accent: 'gold', motif: 'crystal',
      names: ["Cave aux miroirs retournés", "Grenier des lettres blanches", "Cellier des confidences", "Salle des portes écoutées", "Resserre aux compliments passés", "Soupente des promesses"] },
    altar: ["Sous une cloche, un seul petit papier : \"Tout va bien.\" Personne n'a osé le lire à voix haute.", "Un miroir tourné contre le mur, avec une étiquette : \"Pour les jours où on a mauvaise mine.\""],
    trap: ["Une voix sous vos pieds vous dit exactement comment vous marchez. Vous marchez encore plus mal.", "Vous butez sur une vérité qu'on avait glissée sous le tapis. Elle vous mord la cheville."],
    echo: ["\"Dimanche\", dit une voix, très loin. \"Dimanche. Dimanche.\"", "Quelqu'un essaie de dire \"ça va aller\", s'arrête, recommence, s'arrête."],
  },

  town: {
    ground: 'grass',
    halls: { floorColor: 'plank', wallColor: 'cloth2', accent: 'gold', litter: 'thread' },
    patches: [[14, 21, 9, 4, 'wheat'], [50, 21, 10, 4, 'wheat'], [24, 6, 6, 3.4, 'cloth1'], [57, 8, 5, 4, 'cloth4'], [40, 13, 7, 5, 'paving'], [6, 7, 6, 4, 'sand'], [33, 24, 8, 2.6, 'paving']],
    trees: [[3, 3, 'oak'], [3, 21, 'birch'], [59, 3, 'birch'], [60, 21, 'oak'], [37, 3, 'oak']],
    monuments: [
      { model: 'applestall', blocks: [3, 1], wide: 3.4, tall: 2.4, even: true, at: [[40, 8]] },
      { model: 'noticeboard', wide: 2.2, tall: 3, even: true, at: [[24, 8], [57, 22]] },
      { model: 'mirrorstand', wide: 1.8, tall: 2.6, even: true, at: [[9, 20], [46, 23], [16, 9]] },
      { model: 'veiledmirror', wide: 1.8, tall: 2.6, even: true, at: [[56, 10], [4, 10]] },
      { model: 'cuthedge', blocks: [2, 1], wide: 3, tall: 1.6, even: true, at: [[10, 11], [36, 12]] },
      { model: 'plainbench', blocks: [2, 1], wide: 2.6, tall: 1.2, even: true, at: [[24, 22], [50, 9]] },
    ],
    folk: [
      { name: "Clémence, la fille", art: 'lys', at: [18, 17], text: [
        "Clémence repasse du doigt une lettre blanche, comme s'il y avait quelque chose écrit dessus.",
        "Oui, c'est moi qui ai demandé. Vous pouvez me le reprocher en face : je ne peux pas vous répondre autre chose.",
        "Hier soir j'avais peur sans savoir de quoi. Mon père s'est assis à côté de moi. Il a ouvert la bouche, et il l'a refermée."] },
      { name: "Armand, menuisier", art: 'orren', at: [54, 18], text: [
        "Armand rabote une planche qui n'a pas besoin d'être rabotée.",
        "Je lui ai menti trois semaines. Si c'était à refaire, je recommencerais. Voilà. Je ne peux pas le dire autrement.",
        "Elle me demande si ça va aller. Je réponds que je n'en sais rien. Chaque fois."] },
    ],
    inn: {
      notice: ["\"AUBERGE DU PAS TERRIBLE. Chambres petites, matelas durs.\"", "Le menu, écrit d'une main résignée : \"Soupe. Ratée.\"", "Sous le nom de l'auberge, une pancarte plus récente : \"On y dort bien quand même.\""],
      keeper: { name: "Hortense, aubergiste", text: ["Hortense vous sert un bol et regarde ailleurs.", "Je vous le dis tout de suite, elle est ratée. Elle est ratée tous les jours depuis six ans. Avant, personne ne me le disait.", "Ce qui me manque ? Un \"c'est délicieux\" de mon mari, la bouche pleine. Il ne le pensait pas. C'est ça qui était bien."] },
    },
    workshop: {
      notice: ["Une sellerie où les étiquettes disent exactement ce qu'elles vendent.", "\"GUSTAVE, BOURRELIER. Selles correctes, harnais moyens, prix un peu trop élevés.\"", "Sur l'établi, une pelote de ouate soigneusement emballée : des mots couverts, pour les grandes occasions."],
      keeper: { name: "Gustave, bourrelier", text: ["Gustave enroule un mot dans de la ouate. On l'entend quand même, mais de plus loin.", "On ne peut plus mentir, mais on peut parler bas. C'est le seul métier qui marche, chez moi : emballer.", "Avec des mots couverts, je vous ouate le gilet. Les coups arriveront un peu assourdis."],
        service: { kind: 'upgrade', stat: 'armor', amount: 3, item: 'franc.material', count: 3,
          label: "Faire ouater sa tenue (+3 défense) / 3 Mots couverts",
          hint: "Gustave peut doubler votre tenue.",
          done: "Il glisse les mots couverts dans la doublure et coud serré. De temps en temps, quelque chose murmure contre vos côtes.",
          result: "Votre défense est reprise. Défense +3." } },
    },
    rumors: {
      done: "Gustave a vendu un harnais en disant qu'il était superbe. Il s'est arrêté, ahuri, et l'a redit pour vérifier.",
      choices: ["Le garçon au dessin a fait le portrait de tout le marché. Tout le monde a au moins trois bras.", "Le chapeau de la grand-mère est devenu célèbre. On vient le voir de loin."],
      errand: "Sous le village, il y a la cave où l'on rangeait les petits mensonges gentils, avant. Armand dit qu'il voudrait savoir s'il en reste un.",
      finale: "Armand a dit à sa fille que ça irait. Elle a dit qu'il n'en savait rien. Ils sont restés assis là jusqu'au matin.",
      usual: "Vous avez l'air fatigué. Pardon. Vous l'avez.",
    },
  },

  hamlet: {
    name: "Entre-Nous", subtitle: "On s'est tout dit, et on ne se parle plus", size: [84, 32], ground: 'grass',
    cloth: { check: 6, ground: ['path', 'sand'] },
    arrive: [42, 26], exit: [42, 29], camp: [47, 21],
    rest: "Le lit est franchement mauvais. Le logeur vous l'a dit avant que vous vous couchiez. Vous y dormez très bien, par esprit de contradiction.",
    patches: [[42, 6, 5, 2.4, 'cloth1'], [8, 25, 5, 3, 'cloth4'], [76, 25, 5, 3, 'wheat'], [20, 25, 7, 3, 'paving']],
    ways: [{ width: 1.3, points: [[42, 29], [42, 17]] }, { width: 1.7, points: [[5, 17], [79, 17]] }],
    houses: [[12, 9, 'LOGIS'], [30, 9, 'ÉPICERIE'], [58, 9, 'BEDEAU']],
    monuments: [
      { model: 'applestall', blocks: [3, 1], wide: 3.2, tall: 2.3, even: true, at: [[24, 25], [62, 25]] },
      { model: 'mirrorstand', wide: 1.8, tall: 2.6, even: true, at: [[36, 24], [50, 24], [6, 13]] },
      { model: 'veiledmirror', wide: 1.7, tall: 2.4, even: true, at: [[19, 14], [66, 14]] },
      { model: 'noticeboard', wide: 2.2, tall: 2.8, even: true, at: [[44, 8], [12, 23], [74, 8]] },
      { model: 'cuthedge', blocks: [2, 1], wide: 3, tall: 1.6, even: true, at: [[25, 6], [52, 7]] },
      { model: 'plainbench', blocks: [2, 1], wide: 2.4, tall: 1.1, even: true, at: [[33, 21], [54, 21], [70, 13]] },
    ],
    trees: [[3, 27, 'oak'], [79, 27, 'birch']],
    signs: [{ id: 'sign-counter', at: [45, 26], name: "La planche du hameau", text: ["Une planche couverte de petits papiers cloués.", "Le plus récent : \"Je t'aime toujours, mais tes chaussettes m'insupportent.\" Dessous : \"Moi aussi.\""] }],
    folk: [
      { name: "Perline, couturière", art: 'mira', at: [29, 19], text: [
        "Perline coud un ourlet sans regarder sa cliente.",
        "Elle m'a demandé si la robe la grossissait. Elle n'est pas revenue. La robe la grossissait.",
        "Et ma mère m'a dit, le soir de mes noces, qu'elle ne l'aimait pas beaucoup, lui. Six ans qu'on se salue à peine."] },
      { name: "Nestor, bedeau", art: 'bard', at: [53, 19], text: [
        "Nestor sonne la cloche et compte les coups à voix haute, honnêtement.",
        "Les gens viennent moins. Aux enterrements il ne reste que ceux qui pleurent pour de bon. C'est très court.",
        "J'ai quelque chose pour la fille, que sa mère m'a confié. Je ne peux pas faire comme si je ne l'avais pas. Revenez."] },
      { name: "Lulu, sept ans", art: 'mira', at: [17, 19], text: [
        "Lulu a les joues rouges et les deux mains derrière le dos.",
        "Maman a demandé qui a cassé le vase. J'ai voulu dire le chat. Ma bouche a dit moi.",
        "Depuis, je casse rien. C'est fatigant."] },
    ],
    rumors: {
      done: "Perline a dit à quelqu'un que sa coiffure lui allait. C'était vrai. Elle en a été toute remuée.",
      lair: "Quelqu'un est descendu à la Fabrique de dragées. Nestor en a oublié de sonner midi.",
      usual: "Ici, on ne demande plus comment ça va. On aurait la réponse.",
    },
    master: {
      notice: ["Un cabinet d'avocat sans dossiers, avec un fauteuil pour le client et un tabouret pour l'interrompre.", "Au mur, encadré : \"Je n'ai gagné mes procès qu'en coupant la parole.\""],
      keeper: { name: "Maître Achille, avocat", text: ["Maître Achille vous laisse commencer une phrase, et la finit autrement.", "Une vérité, ça se dit à n'importe qui, n'importe quand. L'art, c'est de choisir le moment où l'autre se tait.", "Attendez qu'il ouvre la bouche. Mieux : qu'il la referme. Là, vous frappez."] },
    },
  },

  zone: {
    since: 14,
    size: [240, 176],
    entry: [234, 88],
    hamlet: [89, 46],
    parts: [
      { name: "La Colline de la Psyché", levels: '190 à 191', box: [1, 113, 69, 62], ground: ['cloth2', 'paving', 'cloth2'], strokes: 6, growth: { kinds: ['ancient'], thickets: 0.04, lone: 0.006 } },
      { name: "Les Jardins à découvert", levels: '187 à 190', box: [1, 1, 125, 109], ground: ['grass', 'moss', 'grass'], strokes: 7, growth: { kinds: ['oak', 'birch', 'birch'], thickets: 0.09, lone: 0.016 } },
      { name: "Le Marché aux quatre vérités", levels: '185 à 187', box: [127, 98, 112, 77], ground: ['paving', 'path', 'sand'], strokes: 8, growth: { kinds: ['birch', 'oak'], thickets: 0.05, lone: 0.01 } },
      { name: "Les Allées sans détour", levels: '183 à 185', ground: ['path', 'grass', 'moss'], strokes: 7, growth: { kinds: ['birch', 'birch', 'oak'], thickets: 0.07, lone: 0.016 } },
    ],

    channels: [{ width: 3, points: [[127, 1], [121, 28], [131, 58], [127, 88], [121, 118], [131, 146], [125, 175]] }],
    ponds: [[209, 14, 5], [161, 10, 4], [219, 112, 4], [177, 164, 5], [97, 168, 4], [35, 90, 4], [7, 28, 4], [79, 8, 4], [147, 60, 4]],
    fields: [[206, 16, 24, 14], [136, 32, 18, 14], [60, 70, 24, 10], [206, 158, 24, 10], [160, 98, 20, 10]],

    walls: [
      { box: [12, 132, 40, 32], floor: 'plank', gaps: [[26, 132, 12, 1]] },
    ],
    ridges: [
      { width: 1.3, height: 0.6, points: [[213, 70], [197, 74], [189, 70]] },
      { width: 1.3, height: 0.6, points: [[183, 18], [171, 24], [159, 20]] },
      { width: 1.3, height: 0.7, points: [[173, 116], [155, 112]] },
      { width: 1.4, height: 0.7, points: [[101, 64], [87, 70], [75, 66]] },
      { width: 1.4, height: 0.7, points: [[61, 54], [47, 60]] },
      { width: 1.4, height: 0.8, points: [[103, 136], [83, 140]] },
      { width: 1.4, height: 0.8, points: [[29, 100], [11, 102]] },
    ],

    ways: [
      // The straight road from the gate, on the east, over the bridge, into the gardens.
      { width: 1.8, points: [[237, 88], [217, 88], [199, 82], [177, 84], [155, 88], [139, 88], [115, 88], [103, 84]] },
      // The market, down the right bank.
      { width: 1.6, points: [[187, 84], [187, 130], [187, 166]] },
      { width: 1.6, points: [[231, 130], [187, 130], [139, 130]] },
      { width: 1.3, points: [[187, 130], [175, 142], [166, 156], [156, 160], [155, 155]] },
      // The avenues without a single bend that matters.
      { width: 1.3, points: [[199, 82], [205, 58], [199, 36], [181, 26], [163, 26]] },
      { width: 1.2, points: [[177, 84], [169, 66], [183, 58]] },
      { width: 1.2, points: [[217, 88], [219, 64], [225, 36], [227, 18]] },
      { width: 1.2, points: [[163, 26], [149, 14], [149, 8]] },
      // West of the river: the hamlet, the gardens and the hill.
      { width: 1.6, points: [[103, 84], [99, 60], [89, 46]] },
      { width: 1.6, points: [[103, 84], [89, 100], [69, 110], [47, 116], [31, 124], [31, 134]] },
      { width: 1.3, points: [[89, 46], [63, 40], [50, 58], [34, 60], [33, 55]] },
      { width: 1.2, points: [[89, 46], [99, 26], [105, 12]] },
      { width: 1.2, points: [[63, 34], [43, 16], [21, 12]] },
      { width: 1.2, points: [[45, 40], [21, 56], [11, 76]] },
      { width: 1.2, points: [[69, 110], [89, 126], [101, 146], [89, 156]] },
      { width: 1.2, points: [[31, 136], [31, 156]] },
      // Out of the country, past the bottom of the garden, toward the next one.
      { width: 1.2, points: [[89, 156], [87, 166], [87, 172]] },
    ],

    monuments: [
      { model: 'noticeboard', wide: 2.4, tall: 3.2, even: true, at: [[225, 84], [209, 78], [167, 80], [107, 92], [79, 106], [55, 118]] },
      { model: 'mirrorstand', wide: 2, tall: 2.8, even: true, at: [[195, 136], [179, 136], [195, 124], [179, 124], [111, 80]] },
      { model: 'plainbench', blocks: [2, 1], wide: 3, tall: 1.4, even: true, at: [[193, 64], [143, 152], [75, 146], [117, 56]] },
      { model: 'applestall', blocks: [3, 1], wide: 4, tall: 2.8, even: true, at: [[173, 46], [215, 48], [79, 42]] },
      { model: 'cuthedge', blocks: [3, 1], wide: 4.2, tall: 1.8, even: true, at: [[21, 146], [43, 156], [15, 158]] },
      // The covered one, by the path to the hospital bench.
      { model: 'veiledmirror', wide: 2.6, tall: 3.4, even: true, at: [[66, 27]] },
      { model: 'noticeboard', wide: 2, tall: 2.8, spread: [136, 104, 96, 66, 14, 0.6] },
      { model: 'applestall', blocks: [2, 1], wide: 2.6, tall: 2.1, spread: [138, 4, 96, 72, 16, 0.6] },
      { model: 'cuthedge', blocks: [2, 1], wide: 2.6, tall: 1.5, spread: [74, 112, 46, 58, 10, 0.6] },
      { model: 'veiledmirror', wide: 1.8, tall: 2.6, spread: [8, 4, 112, 76, 24, 0.5] },
    ],

    clearings: [[234, 88, 5], [89, 46, 4], [103, 84, 4], [187, 130, 8], [155, 152, 6], [155, 157, 4], [137, 88, 4], [117, 88, 4], [31, 124, 5], [31, 148, 11], [33, 52, 6], [33, 57, 4]],

    places: {
      relic: [219, 156], resources: [[227, 6], [141, 16], [7, 54]], lore: [[139, 164], [229, 16]],
      puzzle: [89, 156], stranger: [201, 146], supplies: [149, 6], foes: [[179, 52], [67, 22]], boss: [31, 154],
    },

    creatures: [
      { foe: 0, glyph: 'shade', at: [[221, 74, 183], [209, 62, 183], [193, 46, 184], [211, 36, 184], [175, 34, 184], [155, 56, 185], [151, 30, 185]] },
      { foe: 1, glyph: 'shade', at: [[209, 106, 186], [215, 140, 186], [171, 118, 186], [157, 136, 186], [203, 154, 187], [169, 156, 187], [143, 108, 187]] },
      { foe: 2, glyph: 'shade', at: [[109, 28, 187], [93, 12, 188], [75, 20, 188], [51, 26, 189], [15, 32, 189], [23, 68, 189], [55, 78, 188]] },
      { foe: 3, glyph: 'shade', at: [[99, 110, 189], [87, 122, 189], [67, 142, 190], [57, 100, 190], [65, 160, 190], [9, 112, 190]] },
    ],

    camps: [
      { id: 'camp-door', at: [229, 94], name: "Un réverbère qui ne flatte personne" },
      { id: 'camp-bridge', at: [139, 81], name: "La guérite du cantonnier" },
      { id: 'camp-square', at: [51, 122], name: "Le brasero sous la colline" },
    ],
    chests: [
      { id: 'chest-apples', at: [225, 8], name: "Un cageot de pommes farineuses", loot: { tonic: 2 }, gold: 208 },
      { id: 'chest-letters', at: [143, 6], name: "Un paquet de compliments jamais envoyés", loot: { elixir: 1 }, gold: 218 },
      { id: 'chest-sugar', at: [139, 146], name: "Un sac de sucre d'orge", loot: { elixir: 1 }, gold: 226 },
      { id: 'chest-cotton', at: [9, 8], name: "Une caisse de ouate", loot: { tonic: 2 }, gold: 202 },
      { id: 'chest-frames', at: [7, 92], name: "Une malle de cadres vides", loot: { elixir: 1 }, gold: 234 },
      { id: 'chest-cards', at: [115, 168], name: "Un tiroir de cartes à envoyer", loot: { elixir: 1 }, gold: 242 },
    ],
    signs: [
      { id: 'sign-door', at: [230, 84], name: "Une pancarte, à l'entrée", text: ["\"BIENVENUE. ON NE VOUS ATTENDAIT PAS.\"", "Dessous : \"Ce n'est pas méchant, c'est vrai.\""] },
      { id: 'back-stall', at: [182, 126], name: "L'étal d'Honorine", text: ["Un étal de pommes rouges, superbes à voir. Une ardoise : \"MOYENNES.\"", "Une autre, plus petite, ajoutée après : \"Les vertes sont pires.\""] },
      { id: 'back-poster', at: [161, 24], name: "L'affiche du bal", text: ["Une grande affiche pleine de couleurs : \"GRAND BAL DU SAMEDI.\"", "En dessous, en petits caractères inévitables : \"L'orchestre joue faux. On finit tôt.\""] },
      { id: 'back-box', at: [203, 48], name: "La boîte aux cartes", text: ["Des cartes toutes prêtes, bien rangées par occasions.", "\"Je ne vous souhaite rien de particulier.\" \"J'avais oublié votre anniversaire.\" \"Tu me manques un peu, moins qu'avant.\""] },
      { id: 'sign-bridge', at: [135, 94], name: "Un panneau devant le pont", text: ["\"PONT DÉCONSEILLÉ AUX SUSCEPTIBLES.\"", "Dessous : \"Le Grand Rapporteur y répète tout. Absolument tout.\""] },
      { id: 'mark-bench', at: [107, 8], name: "Le banc devant l'hôpital", text: ["Un banc usé à un seul bout, face à une fenêtre murée depuis.", "Dans le bois, au couteau, trois petites entailles. Une par dimanche."] },
      { id: 'mark-shavings', at: [19, 8], name: "Le tas de copeaux", text: ["Un tas de copeaux haut comme la hanche, gris, vieux de six ans.", "Dessous, un petit coffre à couture, fini, verni, jamais offert. Il y a un R sur le couvercle."] },
      { id: 'mark-door', at: [13, 80], name: "La porte aux toises", text: ["Un montant de porte couvert de petits traits avec des âges. Six, sept, huit...", "Le dernier dit \"13 ans\". Il est tracé de travers, et il n'y en a aucun après."] },
      { id: 'sign-threshold', at: [35, 120], name: "Une plaque au pied de la colline", text: ["\"ICI ON NE DIT QUE CE QU'ON SAIT.\"", "Dessous, gravé avec un clou : \"Alors on ne dit plus rien.\""] },
    ],
    people: [
      { id: 'folk-octave', at: [135, 82], name: "Octave, cantonnier", text: "J'ai dit à mon chef que son idée était mauvaise. Depuis, c'est moi qui creuse les trous. Elle était vraiment mauvaise." },
      { id: 'folk-bastien', at: [215, 96], name: "Bastien, colporteur", text: "Je vendais des miracles en flacon. Maintenant je vends de l'eau. Je le précise à chaque fois. Ça part très mal." },
      { id: 'folk-firmine', at: [181, 78], name: "Firmine, balayeuse", text: "La poussière est revenue le soir même. Je ne vais pas prétendre le contraire." },
      { id: 'folk-leopold', at: [191, 114], name: "Léopold, apiculteur", text: "Mes abeilles ne m'aiment pas. Elles me l'ont fait savoir. Je préférais quand elles faisaient semblant." },
      { id: 'folk-rosalie', at: [167, 42], name: "Rosalie, horlogère", text: "Ma pendule retarde de sept minutes. Avant, je la disais exacte. Ça me donnait de l'avance sur moi-même." },
      { id: 'folk-hubert', at: [193, 162], name: "Hubert, meunier", text: "Ma farine a des charançons. Voilà. Vous n'en voulez pas, personne n'en veut, et le moulin tourne quand même." },
      { id: 'folk-sidonie', at: [83, 56], name: "Sidonie, fleuriste", text: "Mon fiancé m'a offert des fleurs du cimetière, et il me l'a dit. J'ai gardé les fleurs, rendu le fiancé." },
      { id: 'folk-florent', at: [39, 28], name: "Florent, berger", text: "Mon chien m'obéit quand ça l'arrange. Je le sais, il sait que je le sais, on s'arrange." },
      { id: 'folk-zita', at: [97, 120], name: "Zita, veilleuse de nuit", text: "La nuit, personne ne parle. C'est devenu la plus belle heure du pays." },
      { id: 'folk-together', at: [39, 142], name: "Armand et Clémence, sur le banc", text: "\"Ça va aller.\" \"Tu n'en sais rien.\" \"Non.\" Elle pose la tête contre son épaule. \"Redis-le quand même.\"", after: { finished: ['franc.turn'] } },
      { id: 'folk-little', at: [33, 158], name: "Un petit mensonge", text: "Haut comme un chat, il vous suit en chuchotant des choses gentilles : vous avez l'air reposé, ce chapeau vous va à ravir. Il est très content de lui.", after: { slain: ['franc.keep.foe'] } },
    ],
    lights: [[31, 144], [43, 152], [15, 152], [187, 130], [89, 46]],

    onward: { at: [87, 172], land: [87, 167], to: 'appel', name: "Vers un pays où l'on n'appelle personne (niveaux 191 à 199)", after: { slain: ['franc.keep.foe'] } },

    barrier: { id: 'mirrorfence', y: 133, from: 26, to: 37, skin: 'mirrorwall', name: "La palissade aux miroirs", text: ["Une palissade faite de vieux miroirs cloués bord à bord. Chacun vous montre tel que vous êtes, c'est-à-dire crotté.", "On ne passe qu'en sachant ce qui a été demandé. Derrière, sur la colline, un très grand miroir tourne lentement."] },
    passes: [{ id: 'bridge', x: 127, from: 82, to: 94, after: 'lair.boss', skin: 'crossing', name: "Le pont aux rapports", text: ["\"PONT DÉCONSEILLÉ AUX SUSCEPTIBLES.\"", "Le Grand Rapporteur y crie à chacun ce qu'on a dit de lui la veille. Personne ne passe. Il niche à l'Immeuble aux murs minces, au Marché."] }],
  },

  errands: [
    {
      id: 'franc.chapter1', chapter: 1, share: 'chapter', town: 'franc.town', giver: 'franc.town.folk0', name: "Rien à cacher",
      offer: ["Clémence pose la lettre blanche sur la table, bien à plat.", "\"Vous voulez voir ce que ça donne, un pays où personne ne ment ? Au Marché, l'étal d'Honorine. Et dans les Allées, l'affiche du bal et la boîte aux cartes.\"", "\"Je vous attends ici. Je ne vais pas vous dire que j'aime attendre.\""],
      reminder: "Trois choses à voir à l'est de la rivière : l'étal d'Honorine, l'affiche du bal et la boîte aux cartes.",
      complete: ["Vous dites les pommes \"MOYENNES\". Clémence hoche la tête. \"Elles le sont. Maman les achetait quand même.\"", "\"L'orchestre joue faux.\" Elle sourit presque. \"Personne n'y va plus. Avant, on y allait quand même, et on disait que c'était bien.\"", "\"Tu me manques un peu, moins qu'avant.\" Elle se tait. Puis : \"Celle-là, je préfère ne pas savoir qui l'a envoyée.\""],
      after: "Clémence a rangé la lettre blanche dans sa poche. Elle y remet la main toutes les minutes.",
      needs: [
        { kind: 'event', event: 'read:franc.back-stall', label: "Étal d'Honorine regardé" },
        { kind: 'event', event: 'read:franc.back-poster', label: "Affiche du bal regardée" },
        { kind: 'event', event: 'read:franc.back-box', label: "Boîte aux cartes regardée" },
      ],
      reward: { gold: 318, xp: 20, item: 'tonic', count: 2 },
    },
    {
      id: 'franc.chapter2', chapter: 2, share: 'chapter', requires: ['franc.chapter1'], town: 'franc.wild', giver: 'franc.folk-octave', name: "La lettre du docteur",
      offer: ["Octave montre le pont, d'où un cri retombe toutes les minutes.", "\"Le Grand Rapporteur s'y perche. Il niche à l'Immeuble aux murs minces, au Marché : de là-haut il entend tout le monde.\"", "\"Le menuisier habitait là, avant. Allez lire la lettre restée dans la chambre, et faites taire l'oiseau.\""],
      reminder: "L'Immeuble aux murs minces est au Marché aux quatre vérités, à l'est de la rivière. Lire la lettre du docteur et faire taire le Grand Rapporteur.",
      complete: ["L'oiseau se tait. Le silence est si grand qu'Octave en a le vertige.", "\"Et la lettre ?\" Vous le dites. Le docteur écrivait à Armand : \"Je ne peux pas vous dire qu'elle ira mieux. Préparez l'enfant.\"", "Octave reste longtemps appuyé sur sa pelle. \"Préparez l'enfant, répète-t-il. Et lui, qui est-ce qui l'avait préparé ?\""],
      after: "Le pont est libre. Octave y passe deux fois par jour sans que personne lui dise qu'il a grossi.",
      needs: [{ kind: 'event', event: 'read:franc.lair.lettre', label: "Lettre du docteur lue" }, { kind: 'defeated', id: 'franc.lair.boss', label: "Grand Rapporteur réduit au silence" }],
      reward: { gold: 338, xp: 20, item: 'franc.material', count: 3 },
    },
    {
      id: 'franc.chapter3', chapter: 3, share: 'chapter', requires: ['franc.chapter2'], town: 'franc.hamlet', giver: 'franc.hamlet.folk0', name: "Les soirs d'Armand",
      offer: ["Perline casse son fil entre ses dents.", "\"Tous les soirs, le menuisier passe devant chez moi avec sa caisse à outils, et il revient les mains vides. Je ne vais pas dire que je ne regarde pas : je regarde.\"", "\"Suivez-le, dans les Jardins à découvert. Moi, on me verrait venir de loin.\""],
      reminder: "Aux Jardins à découvert : le banc devant l'hôpital, le tas de copeaux et la porte aux toises.",
      complete: ["Le banc usé d'un seul côté. Perline pose son ouvrage. \"Trois entailles. Trois dimanches.\"", "Le coffre à couture verni sous les copeaux. \"Il le faisait pour quand elle rentrerait. Il savait qu'elle ne rentrerait pas, et il le faisait.\"", "La toise arrêtée à treize ans. Perline a les yeux brillants et ne s'en cache pas : elle ne pourrait pas. \"Il ne l'a plus mesurée. Il n'ose pas lui demander de se tenir droite.\""],
      after: "Perline a invité Armand à souper. Elle l'a prévenu que ce serait moyen.",
      needs: [
        { kind: 'event', event: 'read:franc.mark-bench', label: "Banc de l'atelier vu" },
        { kind: 'event', event: 'read:franc.mark-shavings', label: "Copeaux regardés" },
        { kind: 'event', event: 'read:franc.mark-door', label: "Toises regardées" },
      ],
      reward: { gold: 358, xp: 20, item: 'elixir', count: 1 },
    },
    {
      id: 'franc.chapter4', chapter: 4, share: 'chapter', requires: ['franc.chapter3'], town: 'franc.hamlet', giver: 'franc.hamlet.folk1', name: "La page blanche",
      offer: ["Nestor retire son bonnet et le tourne entre ses doigts.", "\"Rose m'a donné une lettre, le dernier jeudi. Pour la petite, le soir où elle n'irait pas bien. Le matin du vœu, je l'ai dépliée : elle était blanche.\"", "\"Je ne savais plus où la mettre. Elle est à la Fabrique de dragées, dans la Réserve, et une grosse pilule s'est assise dessus. Allez voir s'il reste quelque chose.\""],
      reminder: "La Fabrique de dragées s'ouvre aux Jardins à découvert. Regarder la page blanche et faire fondre la Grosse Pilule.",
      complete: ["Vous dites la page blanche, avec, tout en haut, trois mots qui tiennent encore : \"Ma grande, ça\".", "Nestor se mouche. \"Elle avait écrit que ça irait. Voilà ce qui est parti. Ce n'était pas un mensonge : c'était ce qu'elle voulait très fort.\"", "\"Il faut qu'on puisse le redire. Rien que ça.\" Il remet son bonnet de travers et ne le redresse pas."],
      after: "Nestor a porté la page à Clémence. Il a dit : je ne sais pas ce qu'il y avait. Puis : si, je le sais.",
      needs: [{ kind: 'event', event: 'read:franc.lair2.page', label: "Page blanche regardée" }, { kind: 'defeated', id: 'franc.lair2.boss', label: "Grosse Pilule fondue" }],
      reward: { gold: 378, xp: 20, item: 'elixir', count: 2 },
    },
    {
      id: 'franc.turn', requires: ['franc.chapter4'], town: 'franc.town', giver: 'franc.town.folk0', name: "Dire que ça ira",
      offer: ["Clémence a la page entre les mains. Trois mots, et tout le reste blanc.", "\"Je voulais ne plus jamais être trompée. J'ai eu ce que j'ai demandé. Personne ne m'a trompée depuis six ans, et personne ne m'a rassurée.\"", "\"Je voudrais que mon père me dise que ça ira, même s'il n'en sait rien. La Grande Psyché, sur la colline, montre tout à tout le monde. Brisez-la.\""],
      reminder: "La Grande Psyché est sur la colline, au sud-ouest, derrière la palissade aux miroirs. Il faut la vaincre.",
      complete: ["Au matin, un enfant jure à sa mère qu'il n'a pas touché à la confiture. Il en a jusqu'aux oreilles. Toute la rue sort pour l'entendre.", "Armand s'assoit près de sa fille. \"Ça va aller\", dit-il. Il attend que la phrase s'arrête dans sa gorge, comme toujours. Elle passe.", "\"Tu n'en sais rien\", dit Clémence. \"Non.\" Elle pose la tête contre son épaule. \"Redis-le.\""],
      after: "Armand le dit tous les soirs. Clémence répond qu'il n'en sait rien. Ils y tiennent.",
      needs: [{ kind: 'defeated', id: 'franc.keep.foe', label: "Grande Psyché vaincue" }],
      reward: { gold: 348, xp: 20, item: 'elixir', count: 1 },
    },
    {
      id: 'franc.depths', town: 'franc.town', giver: 'franc.town.folk1', name: "La cave aux gentils mensonges",
      offer: ["Armand parle sans lever les yeux de sa planche.", "\"Sous le village, il y avait la cave où l'on rangeait les petits mensonges gentils. Ta soupe est bonne. Je n'ai pas froid.\"", "\"Allez voir s'il en reste un. Un seul. Je voudrais me rappeler comment ça sonne.\""],
      reminder: "Terminer une expédition dans les profondeurs de Pour-Tout-Vous-Dire.",
      complete: ["\"Alors ?\" Vous dites qu'au fond d'une boîte, il y avait : \"Je n'ai pas faim, prends ma part.\"", "Armand pose son rabot. Il ne bouge plus pendant longtemps.", "\"Celui-là, c'était sa mère\", dit-il."],
      after: "Armand partage son pain avec sa fille et ne dit rien du tout. Elle comprend.",
      needs: [{ kind: 'event', event: 'rift:franc', label: "Expédition de Pour-Tout-Vous-Dire terminée" }],
      reward: { gold: 296, xp: 20, item: 'franc.material', count: 2 },
    },
    {
      id: 'franc.mouths', town: 'franc.wild', giver: 'franc.folk-firmine', name: "Les Quatre-Vérités des allées",
      offer: ["Firmine appuie son balai contre un banc.", "\"Il y a des Quatre-Vérités qui courent les allées. Elles disent à chaque passant tout ce qu'il a de travers.\"", "\"Trois à coucher par terre. Hier elles ont crié mon âge.\""],
      reminder: "Trois Quatre-Vérités dans les Allées sans détour.",
      complete: ["\"Couchées ?\" Les douze bouches.", "Firmine balaie les miettes d'un seul coup, avec un plaisir visible.", "\"Voilà. Maintenant je dirai mon âge à qui je veux.\""],
      after: "Firmine balaie en sifflant. Elle siffle faux, elle le sait, elle continue.",
      needs: [{ kind: 'slain', ids: ['franc.roam0-1', 'franc.roam0-2', 'franc.roam0-3'], label: "Quatre-Vérités couchées" }],
      reward: { gold: 280, xp: 20, item: 'tonic', count: 3 },
    },
    {
      id: 'franc.tongues', town: 'franc.wild', giver: 'franc.folk-bastien', name: "Les langues du Marché",
      offer: ["Bastien se cache derrière sa charrette.", "\"Les langues pendues du Marché racontent à tous mes clients ce qu'il y a dans mes flacons. De l'eau, donc.\"", "\"Trois, s'il vous plaît. Mon commerce est assez dur comme ça.\""],
      reminder: "Trois langues pendues au Marché aux quatre vérités, au sud-est.",
      complete: ["\"Nouées ?\" Nouées, l'une à l'autre.", "Bastien examine le nœud avec respect.", "\"Je vais les vendre comme corde à linge, dit-il. En précisant.\""],
      after: "Bastien vend des cordes à linge, garanties d'occasion.",
      needs: [{ kind: 'slain', ids: ['franc.roam1-1', 'franc.roam1-2', 'franc.roam1-3'], label: "Langues nouées" }],
      reward: { gold: 292, xp: 20, item: 'elixir', count: 1 },
    },
    {
      id: 'franc.letters', town: 'franc.wild', giver: 'franc.folk-sidonie', name: "Les compliments restés",
      offer: ["Sidonie arrange des fleurs qu'elle ne trouve pas jolies.", "\"Il y avait, chez le postier, un paquet de compliments écrits et jamais envoyés. Du temps où on pouvait.\"", "\"Rapportez-le. Je voudrais en lire un qui soit pour moi. Ou pour n'importe qui.\""],
      reminder: "Le paquet de compliments est au nord des Allées sans détour, au bout du chemin.",
      complete: ["Sidonie défait la ficelle et lit le premier.", "\"Tu as de très jolies mains.\" Il n'y a pas de nom. Elle regarde les siennes, pleines de terre.", "Elle en choisit un et le glisse dans son corsage. Elle ne dit pas lequel."],
      after: "Sidonie relit son compliment les jours où elle ne se trouve rien de joli.",
      needs: [{ kind: 'looted', id: 'franc.chest-letters', label: "Compliments rapportés" }],
      reward: { gold: 286, xp: 20 },
    },
    {
      id: 'franc.cotton', town: 'franc.wild', giver: 'franc.folk-florent', name: "Des mots couverts pour Florent",
      offer: ["Florent tient une brebis par le collier.", "\"Ma mère vient dimanche. Elle va me demander comment je la trouve. Il me faut des mots couverts, de quoi tenir tout un repas.\"", "\"Apportez-m'en quatre. Je les placerai avec soin.\""],
      reminder: "Quatre Mots couverts : au bout des petits chemins, et sur les créatures.",
      complete: ["Florent en essaie un devant la brebis. \"Tu es... bien là, maman.\" Ça passe.", "\"C'est vrai, et c'est presque gentil\", dit-il, très fier.", "Il range les trois autres dans son chapeau, pour le dessert."],
      after: "La mère de Florent est repartie contente. Elle sait très bien ce qu'il voulait dire.",
      needs: [{ kind: 'item', item: 'franc.material', count: 4, take: true, label: "Quatre Mots couverts" }],
      reward: { gold: 360, xp: 20 },
    },
  ],
};
