// Le Pays où l'on n'appelle personne: the fifteenth and last region of the land without a name. A
// washerwoman had a daughter born too small on a night of frost, and did not name her yet, because her
// grandmother said that nothing knows how to claim a child without a name. Somebody very polite asked
// whether there was anything she wanted, and she asked that nothing should ever come calling for the
// child. Nothing has, for eleven years; and nobody can call anybody, and nothing has a name, down to
// the land itself. At the end the girl is called to the table, and the traveller names the country.
// Pure data, no code. Every field is explained in docs/REGION_FORMAT.md. Check with
//   node tools/check-region.mjs appel
import lair from '../lairs/appel.mjs';
import lair2 from '../lairs/appel2.mjs';

export default {
  lair, lair2,
  land: 'third',
  story: { id: 'appel', name: "Le Pays où l'on n'appelle personne", town: "Machin-sur-Chose", theme: 'appel', rank: 33, keeperArt: 'orren', bossArt: 'colossus',
    places: ["Le Chemin des Trucs", "Le Marché du Comment-Déjà", "Les Prés à Personne", "La Colline du Je-ne-sais-quoi"],
    keeper: "Aimé, garde champêtre", main: "Appeler à table", material: "Syllabe perdue", relic: "Le bracelet sans prénom",
    weapon: "Clochette du crieur", armor: "Capote à étiquette", boss: "Le Grand Je-ne-sais-quoi", foes: ["Machin", "Trucmuche", "Bidule", "Chose"],
    intro: "Avis à la population ! Avis à... enfin, à ceux que ça concerne. Voilà onze ans que je tambourine et que je ne finis plus une annonce. \"Monsieur...\" et plus rien. \"La veuve du...\" et plus rien. La semaine dernière, on a perdu un chien. J'ai crié \"Perdu, un chien !\" Il en est venu douze.",
    clue: "Une chambre, une nuit de gel. Un nouveau-né respire par petits coups. La sage-femme demande : \"Vous l'appelez comment ?\" La mère : \"Pas encore. Ma grand-mère disait qu'un enfant sans nom, rien ne sait le réclamer.\" La sage-femme s'en va. Au creux de la nuit, une voix très polie : \"Vous voulez quelque chose ?\" La mère ne lève pas les yeux du berceau. \"Que rien ne vienne jamais l'appeler.\" La voix : \"Rien ?\" Et elle : \"Rien. Ni personne.\" Au matin, l'enfant respirait.",
    question: "Qu'a demandé la mère ?", options: ["Que sa fille guérisse", "Que rien ne vienne jamais l'appeler", "Que la nuit passe vite"], answer: 1,
    lore: ["Séraphine est lavandière à Machin-sur-Chose. Sa fille est née une nuit de gel, trop petite pour crier. La mère n'a pas voulu lui donner de nom avant le printemps, pour que rien ne sache la réclamer.",
      "La nuit même, quelqu'un de très poli lui a demandé ce qu'elle voulait. Depuis onze ans, rien n'est venu appeler la petite : ni le froid, ni la fièvre, ni sa mère. Et plus rien ne s'appelle : ni les gens, ni les rues, ni le pays."],
    stranger: "Un facteur qui hésite", dilemma: "Il tient une lettre dont l'adresse est restée blanche. Elle sent la lavande. Il la tourne, la retourne, et vous la tend : \"Vous, vous sauriez pour qui c'est ?\"",
    choices: ["\"Pour quelqu'un qui aime la lavande.\"", "\"Pour vous. Vous la gardez depuis assez longtemps.\""], aftermath: ["Il fait le tour des portes et fait sentir l'enveloppe à chacun. À la septième, une vieille femme se met à pleurer. C'était pour elle.", "Il rougit, s'assoit sur la borne et l'ouvre. Dedans : \"Viens manger dimanche.\" Il y va."],
    relief: "Ce matin, j'ai annoncé la foire. En entier. \"Monsieur Dupont vend sa vache !\" Monsieur Dupont ne veut pas la vendre. Peu importe. C'était beau à entendre." },

  // `tip`: the foe leaves a word on the tip of your tongue; next turn no technique comes when called,
  // unless you stood your guard.
  habits: {
    foes: [['attack', 'tip', 'attack', 'heavy', 'attack'], ['attack', 'attack', 'tip', 'attack', 'venom'], ['gather', 'crush', 'tip', 'attack', 'attack'], ['heavy', 'attack', 'tip', 'attack', 'sunder']],
    boss: ['attack', 'tip', 'attack', 'heavy', 'gather', 'crush', 'tip'],
  },

  look: {
    biome: {
      grass: [164, 184, 150], moss: [126, 154, 150], path: [238, 218, 190], paving: [214, 210, 224], rock: [150, 144, 166], wall: [240, 234, 244], soil: [136, 110, 104], wood: [156, 122, 96],
      water: [122, 164, 214], crystal: [230, 232, 255], glow: [255, 230, 208], metal: [196, 200, 216], wheat: [224, 204, 142], sand: [238, 214, 186],
      cloth1: [150, 116, 190], cloth2: [216, 116, 94], cloth3: [96, 120, 150], cloth4: [232, 196, 116], thread: [250, 248, 252], linen: [244, 242, 250], china: [250, 248, 254],
      leaf: [140, 168, 124], leaves: [[170, 148, 204], [196, 176, 218], [116, 150, 130]], trees: ['birch', 'birch', 'oak'], far: ['birch', 'oak', 'bush', 'birch'], low: 'bush', street: ['cottage', 'cottage', 'townhouse'],
      scatter: [['flowers', 0.06], ['tuft', 0.03], ['bush', 0.005]], air: 'leaves', mist: 0.012,
      set: { cloth: { check: 6, ground: ['path', 'sand'] }, things: [['criersdrum', -3.8, -7, { tall: 2.6, wide: 2.4 }], ['blankpost', 4.6, -5.6, { tall: 3.2, wide: 2.4 }], ['washline', -9, -5.4, { tall: 2.8, wide: 3.8 }], ['emptycradle', 9, -5.4, { tall: 1.8, wide: 2.6 }], ['blankbell', 13.2, -9.4, { tall: 3.2, wide: 2.4 }], ['bigbook', 0.6, -9.2, { tall: 2, wide: 2.2 }]] },
    },
    foes: [{ body: 'whatsit', tall: 2.1, tint: '#a878b8', glow: '#ffe0f4' }, { body: 'thingum', tall: 2.4, tint: '#c8845c', glow: '#ffe4c0' }, { body: 'gadget', tall: 1.9, tint: '#6c94a8', glow: '#d0f4ff' }, { body: 'whatsername', tall: 2.2, tint: '#d8d4e8', glow: '#fff0d8' }],
    boss: { body: 'nobodyknows', tall: 4.9, tint: '#6c5c9c', glow: '#ffe8c0', light: [1.6, 1.4, 2.0], emitter: 'spark' },
  },

  bestiary: {
    foes: [
      ["Un paquet de chiffons avec deux boutons dépareillés. Personne ne sait ce que c'est, lui non plus.", "Au deuxième temps, il vous laisse un mot sur le bout de la langue : gardez, ou pas de technique au tour suivant. Il frappe lourd au quatrième.", "Air"],
      ["Une pile d'objets oubliés qui tient debout par politesse : une théière, une botte, un moulin à café.", "Il vous embrouille au troisième temps et empoisonne au cinquième : le café du moulin a tourné.", "Eau"],
      ["Un petit appareil à trois pattes avec une manivelle. À quoi sert-il ? À quelque chose, sûrement.", "Il prend son élan au premier temps et écrase au second : cassez l'élan ou gardez. Il vous embrouille au troisième.", "Terre"],
      ["Un drap qui marche, avec une étiquette blanche qui lui pend à l'oreille. Elle attend qu'on écrive dessus.", "Il frappe lourd d'entrée, vous embrouille au troisième temps et brise la garde au cinquième.", "Feu"],
    ],
    boss: ["Un géant assis qui dépasse le clocher, vaguement fait comme tout le monde. Sur sa colline, aucun mot ne tombe juste.", "Il vous embrouille au deuxième et au septième temps : gardez, ou préparez un coup simple. Il prend son élan au cinquième : percez-la.", "\"Comment tu t'appelles, déjà ?\""],
  },

  delve: {
    theme: { ground: 'paving', wall: 'cloth3', floor: 'wood', path: 'path', accent: 'gold', motif: 'crystal',
      names: ["Cave aux prénoms rangés", "Grenier des étiquettes", "Lavoir des draps muets", "Salle des berceaux vides", "Resserre aux surnoms", "Soupente aux faire-part"] },
    altar: ["Une boîte de faire-part de naissance. Tous les prénoms sont restés en blanc.", "Un tambour crevé. On y lit encore \"AVIS\", et rien après."],
    trap: ["Une ficelle tendue fait tomber un drap sur vous. Vous ne savez plus par où vous êtes venu.", "Vous trébuchez sur un truc. Impossible de dire lequel."],
    echo: ["\"Psst !\" dit quelqu'un, très loin. Personne ne se retourne.", "Une voix commence un prénom, et s'arrête à la première lettre."],
  },

  town: {
    ground: 'grass',
    halls: { floorColor: 'plank', wallColor: 'cloth3', accent: 'gold', litter: 'thread' },
    patches: [[49, 21, 9, 4, 'wheat'], [13, 21, 10, 4, 'wheat'], [39, 6, 6, 3.4, 'cloth1'], [6, 8, 5, 4, 'cloth4'], [23, 13, 7, 5, 'paving'], [57, 7, 6, 4, 'sand'], [30, 24, 8, 2.6, 'paving']],
    trees: [[60, 3, 'birch'], [60, 21, 'oak'], [4, 3, 'oak'], [3, 21, 'birch'], [26, 3, 'birch']],
    monuments: [
      { model: 'criersdrum', wide: 2.4, tall: 2.6, even: true, at: [[23, 8]] },
      { model: 'blankpost', wide: 2.2, tall: 3, even: true, at: [[39, 8], [6, 22]] },
      { model: 'washline', blocks: [3, 1], wide: 3.6, tall: 2.4, even: true, at: [[53, 11], [27, 12]] },
      { model: 'blankbell', wide: 2, tall: 2.8, even: true, at: [[54, 20], [17, 23], [47, 9]] },
      { model: 'emptycradle', wide: 2, tall: 1.6, even: true, at: [[7, 10], [59, 10]] },
      { model: 'bigbook', wide: 1.8, tall: 2, even: true, at: [[39, 22], [13, 9]] },
    ],
    folk: [
      { name: "La petite, onze ans", art: 'lys', at: [45, 17], text: [
        "La petite plie des draps en comptant les plis.",
        "On ne m'appelle pas. Quand maman veut que je rentre, elle vient me chercher par la manche.",
        "L'autre soir, elle s'est mise à la fenêtre pour crier que la soupe était prête. Elle est restée la bouche ouverte, et puis elle est descendue."] },
      { name: "Séraphine, lavandière", art: 'mira', at: [9, 18], text: [
        "Séraphine essore un drap jusqu'à ce qu'il n'en sorte plus rien.",
        "Elle a respiré jusqu'au matin. Je referais le même vœu cette nuit-là. Cette nuit-là.",
        "Des fois, la nuit, je me redis le prénom que j'avais choisi. Il ne sort pas non plus."] },
    ],
    inn: {
      notice: ["\"AUBERGE DU... Chambres, soupe, et autres choses.\"", "Sur la porte, une ardoise : \"Celui qui ronfle dort à la grange.\" Personne ne sait à qui elle s'adresse.", "Les clefs pendent à des clous, chacune avec une étiquette blanche."],
      keeper: { name: "Zéphyrine, aubergiste", text: ["Zéphyrine essuie un verre et le repose à côté de l'évier.", "Les gens, je les reconnais à leur soupe. Celui-là la veut chaude. Celle-là sans poireaux. Je n'ai pas besoin de plus.", "Si. Quand mon vieux est à la cave, je voudrais pouvoir crier après lui. Alors je descends. J'ai les genoux usés."] },
    },
    workshop: {
      notice: ["Une mercerie où les bobines sont rangées par couleurs, faute de mieux.", "\"BRODERIE D'INITIALES\" : le panneau est barré d'une croix.", "Dans une boîte, des étiquettes blanches, par centaines, toutes prêtes."],
      keeper: { name: "Sosthène, mercier", text: ["Sosthène mouille un fil entre ses lèvres.", "Je ne peux plus broder un nom sur rien. Alors je brode des choses : un poisson, une clef, une cerise. Les mères s'y retrouvent.", "Avec trois syllabes perdues dans le col, vous aurez une capote qui répond quand vous la cherchez."],
        service: { kind: 'upgrade', stat: 'armor', amount: 3, item: 'appel.material', count: 3,
          label: "Faire broder sa tenue (+3 défense) / 3 Syllabes perdues",
          hint: "Sosthène peut broder votre tenue.",
          done: "Il coud les syllabes en travers du col, à points serrés. La capote a l'air contente.",
          result: "Votre défense est reprise. Défense +3." } },
    },
    rumors: {
      done: "Sosthène a brodé un prénom sur un torchon, pour voir. Il l'a montré à tout le monde. Personne n'avait jamais vu plus beau torchon.",
      choices: ["Le facteur distribue maintenant à l'odeur. Les gens parfument leurs boîtes aux lettres.", "Le facteur a une invitation à dîner. Il y va tous les dimanches, pour ne pas risquer d'en manquer un."],
      errand: "Au fond de la cave aux prénoms, il resterait des petits noms qu'on donnait aux enfants, avant. Séraphine voudrait savoir s'il en reste un.",
      finale: "La mère a crié par la fenêtre. La petite s'est retournée pour voir à qui on parlait.",
      usual: "Bonjour, euh... bonjour, vous.",
    },
  },

  hamlet: {
    name: "Chez-Truc", subtitle: "Trois maisons et personne à héler", size: [84, 32], ground: 'grass',
    cloth: { check: 5, ground: ['grass', 'sand'] },
    arrive: [41, 26], exit: [41, 29], camp: [36, 21],
    rest: "Le logeur ne vous demande pas votre nom. Il vous tire la manche quand la soupe est prête. Vous dormez d'un bloc.",
    patches: [[41, 6, 5, 2.4, 'cloth1'], [75, 25, 5, 3, 'cloth4'], [7, 25, 5, 3, 'wheat'], [63, 25, 7, 3, 'paving']],
    ways: [{ width: 1.3, points: [[41, 29], [41, 17]] }, { width: 1.7, points: [[78, 17], [4, 17]] }],
    houses: [[71, 9, 'LOGIS'], [53, 9, 'ÉPICERIE'], [25, 9, 'ÉCOLE']],
    monuments: [
      { model: 'washline', blocks: [3, 1], wide: 3.4, tall: 2.3, even: true, at: [[59, 25], [21, 25]] },
      { model: 'blankbell', wide: 1.8, tall: 2.6, even: true, at: [[47, 24], [33, 24], [77, 13]] },
      { model: 'emptycradle', wide: 1.8, tall: 1.6, even: true, at: [[64, 14], [17, 14]] },
      { model: 'blankpost', wide: 2.2, tall: 2.8, even: true, at: [[39, 8], [71, 23], [9, 8]] },
      { model: 'criersdrum', wide: 1.8, tall: 2, even: true, at: [[58, 6], [31, 7]] },
      { model: 'bigbook', wide: 1.8, tall: 2, even: true, at: [[50, 21], [29, 21], [13, 13]] },
    ],
    trees: [[80, 27, 'birch'], [4, 27, 'oak']],
    signs: [{ id: 'sign-counter', at: [38, 26], name: "La planche du hameau", text: ["Des avis cloués en désordre : \"Rendre la brouette à celui qui l'a prêtée.\"", "Dessous : \"C'est moi.\" Et plus bas : \"Laquelle ?\""] }],
    folk: [
      { name: "Louison, crémière", art: 'mira', at: [52, 19], text: [
        "Louison sert le lait à la louche, au jugé.",
        "Avant, je criais le tour : au suivant, la veuve Untel. Maintenant c'est la bousculade, tous les matins.",
        "Il y en a une qui attend au bout sans rien dire. Elle repart souvent sans lait. Je ne m'en aperçois qu'après."] },
      { name: "Hilaire, pêcheur", art: 'bard', at: [28, 19], text: [
        "Hilaire répare un filet et parle à son chien sans le regarder.",
        "Dans le brouillard, pour ramener une barque, on crie le nom du gars. Moi je crie \"Ohé !\". Il y en a trois qui arrivent.",
        "J'ai quelque chose que la lavandière m'a confié. Elle ne voulait plus l'avoir sous les yeux. Revenez."] },
      { name: "Manon, sept ans", art: 'mira', at: [64, 19], text: [
        "Manon a un caillou dans chaque poing.",
        "Moi j'ai un nom, il est dans mon col. Mais si personne le crie, c'est comme s'il était pas là.",
        "À cache-cache, on peut plus dire qui on a trouvé."] },
    ],
    rumors: {
      done: "Louison a servi tout le monde dans l'ordre, avec des cailloux numérotés. Elle en a pleuré de fierté.",
      lair: "Quelqu'un est monté au Clocher sans baptême. Hilaire a tendu l'oreille toute la nuit.",
      usual: "Ici, on se hèle au sifflet. Il y a trois sifflets et vingt habitants.",
    },
    master: {
      notice: ["Une salle de classe aux bancs trop petits, et un tableau noir où il ne reste que des croix.", "Sur le bureau, un cahier d'appel : des lignes, des croix, pas un nom."],
      keeper: { name: "Maîtresse Euphrasie, institutrice", text: ["Euphrasie ouvre son cahier d'appel, le feuillette, et le referme.", "Depuis onze ans, je compte les têtes. Vingt-deux. S'il en manque une, je ne sais pas laquelle.", "Avant, faire l'appel, c'était un art : chaque nom poussait le suivant. Je n'ai rien oublié. Venez."] },
    },
  },

  zone: {
    since: 15,
    size: [240, 176],
    entry: [5, 88],
    hamlet: [150, 46],
    parts: [
      { name: "La Colline du Je-ne-sais-quoi", levels: '198 à 199', box: [170, 113, 69, 62], ground: ['moss', 'paving', 'moss'], strokes: 6, growth: { kinds: ['ancient'], thickets: 0.04, lone: 0.006 } },
      { name: "Les Prés à Personne", levels: '195 à 198', box: [114, 1, 125, 109], ground: ['grass', 'moss', 'grass'], strokes: 7, growth: { kinds: ['birch', 'birch', 'oak'], thickets: 0.09, lone: 0.016 } },
      { name: "Le Marché du Comment-Déjà", levels: '193 à 195', box: [1, 98, 112, 77], ground: ['paving', 'path', 'sand'], strokes: 8, growth: { kinds: ['birch', 'oak'], thickets: 0.05, lone: 0.01 } },
      { name: "Le Chemin des Trucs", levels: '191 à 193', ground: ['path', 'grass', 'moss'], strokes: 7, growth: { kinds: ['oak', 'birch', 'birch'], thickets: 0.07, lone: 0.016 } },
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
      // The road from the gate, on the west, over the bridge, into the meadows.
      { width: 1.8, points: [[2, 88], [22, 88], [40, 82], [62, 84], [84, 88], [100, 88], [124, 88], [136, 84]] },
      // The market, down the left bank.
      { width: 1.6, points: [[52, 84], [52, 130], [52, 166]] },
      { width: 1.6, points: [[8, 130], [52, 130], [100, 130]] },
      { width: 1.3, points: [[52, 130], [64, 142], [73, 156], [83, 160], [84, 155]] },
      // The lanes whose signposts have nothing on them.
      { width: 1.3, points: [[40, 82], [34, 58], [40, 36], [58, 26], [76, 26]] },
      { width: 1.2, points: [[62, 84], [70, 66], [56, 58]] },
      { width: 1.2, points: [[22, 88], [20, 64], [14, 36], [12, 18]] },
      { width: 1.2, points: [[76, 26], [90, 14], [90, 8]] },
      // East of the river: the hamlet, the meadows and the hill.
      { width: 1.6, points: [[136, 84], [140, 60], [150, 46]] },
      { width: 1.6, points: [[136, 84], [150, 100], [170, 110], [192, 116], [208, 124], [208, 134]] },
      { width: 1.3, points: [[150, 46], [176, 40], [189, 58], [205, 60], [206, 55]] },
      { width: 1.2, points: [[150, 46], [140, 26], [134, 12]] },
      { width: 1.2, points: [[176, 34], [196, 16], [218, 12]] },
      { width: 1.2, points: [[194, 40], [218, 56], [228, 76]] },
      { width: 1.2, points: [[170, 110], [150, 126], [138, 146], [150, 156]] },
      { width: 1.2, points: [[208, 136], [208, 156]] },
    ],

    monuments: [
      { model: 'blankpost', wide: 2.4, tall: 3.2, even: true, at: [[14, 84], [30, 78], [72, 80], [132, 92], [160, 106], [184, 118]] },
      { model: 'blankbell', wide: 2, tall: 2.8, even: true, at: [[44, 136], [60, 136], [44, 124], [60, 124], [128, 80]] },
      { model: 'bigbook', wide: 2, tall: 2.2, even: true, at: [[46, 64], [96, 152], [164, 146], [122, 56]] },
      { model: 'washline', blocks: [3, 1], wide: 4, tall: 2.6, even: true, at: [[66, 46], [24, 48], [160, 42]] },
      { model: 'criersdrum', wide: 2.4, tall: 2.6, even: true, at: [[218, 146], [196, 156], [224, 158]] },
      // The one the mother keeps, by the path to her window.
      { model: 'emptycradle', wide: 2.6, tall: 2.2, even: true, at: [[173, 27]] },
      { model: 'blankpost', wide: 2, tall: 2.8, spread: [8, 104, 96, 66, 14, 0.6] },
      { model: 'washline', blocks: [2, 1], wide: 2.6, tall: 2.1, spread: [6, 4, 96, 72, 16, 0.6] },
      { model: 'emptycradle', wide: 2, tall: 1.7, spread: [120, 112, 46, 58, 10, 0.6] },
      { model: 'bigbook', wide: 1.8, tall: 2, spread: [120, 4, 112, 76, 24, 0.5] },
    ],

    clearings: [[5, 88, 5], [150, 46, 4], [136, 84, 4], [52, 130, 8], [84, 152, 6], [84, 157, 4], [102, 88, 4], [122, 88, 4], [208, 124, 5], [208, 148, 11], [206, 52, 6], [206, 57, 4]],

    places: {
      relic: [20, 156], resources: [[12, 6], [98, 16], [232, 54]], lore: [[100, 164], [10, 16]],
      puzzle: [150, 156], stranger: [38, 146], supplies: [90, 6], foes: [[60, 52], [172, 22]], boss: [208, 154],
    },

    creatures: [
      { foe: 0, glyph: 'shade', at: [[18, 74, 191], [30, 62, 191], [46, 46, 192], [28, 36, 192], [64, 34, 192], [84, 56, 193], [88, 30, 193]] },
      { foe: 1, glyph: 'shade', at: [[30, 106, 194], [24, 140, 194], [68, 118, 194], [82, 136, 194], [36, 154, 195], [70, 156, 195], [96, 108, 195]] },
      { foe: 2, glyph: 'shade', at: [[130, 28, 195], [146, 12, 196], [164, 20, 196], [188, 26, 197], [224, 32, 197], [216, 68, 197], [184, 78, 196]] },
      { foe: 3, glyph: 'shade', at: [[140, 110, 197], [152, 122, 197], [172, 142, 198], [182, 100, 198], [174, 160, 198], [230, 112, 198]] },
    ],

    camps: [
      { id: 'camp-door', at: [10, 94], name: "Un réverbère sans plaque de rue" },
      { id: 'camp-bridge', at: [100, 81], name: "La cabane du préposé" },
      { id: 'camp-square', at: [188, 122], name: "Le brasero sous la colline" },
    ],
    chests: [
      { id: 'chest-washing', at: [14, 8], name: "Un panier de linge sans marque", loot: { tonic: 2 }, gold: 216 },
      { id: 'chest-letters', at: [96, 6], name: "Un sac de lettres sans adresse", loot: { elixir: 1 }, gold: 226 },
      { id: 'chest-ribbons', at: [100, 146], name: "Une boîte de rubans de baptême", loot: { elixir: 1 }, gold: 234 },
      { id: 'chest-bibs', at: [230, 8], name: "Une caisse de bavoirs", loot: { tonic: 2 }, gold: 210 },
      { id: 'chest-plates', at: [232, 92], name: "Des plaques de porte effacées", loot: { elixir: 1 }, gold: 242 },
      { id: 'chest-slates', at: [124, 168], name: "Un tas d'ardoises d'école", loot: { elixir: 1 }, gold: 250 },
    ],
    signs: [
      { id: 'sign-door', at: [9, 84], name: "Un panneau, à l'entrée", text: ["\"BIENVENUE À\"", "La planche s'arrête là. Quelqu'un a dessiné une petite maison à côté, pour dépanner."] },
      { id: 'back-post', at: [57, 126], name: "Le carrefour aux planches blanches", text: ["Quatre planches pointent dans quatre directions. Rien n'est écrit dessus.", "Sur l'une d'elles, au charbon : \"PAR LÀ, C'EST LA SOUPE.\""] },
      { id: 'back-mail', at: [78, 24], name: "La boîte des envois", text: ["La boîte aux lettres du bourg, pleine à craquer d'enveloppes aux adresses blanches.", "Sur le dessus, une carte : \"Je pense à toi, toi qui sais.\""] },
      { id: 'back-roll', at: [36, 48], name: "La liste du marché", text: ["Une liste d'inscription pour les étals. Il n'y a que des dessins : une carotte, un fromage, un œuf.", "Au bas, une ligne vide, soulignée deux fois."] },
      { id: 'sign-bridge', at: [104, 94], name: "Un écriteau devant le pont", text: ["\"PONT. DÉCLINEZ VOTRE NOM.\"", "Dessous, à la craie : \"On ne peut pas, justement.\""] },
      { id: 'mark-line', at: [132, 8], name: "L'étendoir aux brassières", text: ["Une corde à linge avec onze brassières, de la plus petite à la plus grande, une par année.", "Chacune porte une étiquette cousue. Toutes les étiquettes sont blanches."] },
      { id: 'mark-cradle', at: [220, 8], name: "Le berceau sous l'appentis", text: ["Un berceau de bois, poli par une main, à force de le balancer.", "Sur le côté, au couteau, un début de lettre. Un V, ou le commencement d'un V. La suite n'a pas été taillée."] },
      { id: 'mark-window', at: [226, 80], name: "La fenêtre au rebord usé", text: ["Une maison vide avec une seule fenêtre. Le rebord est usé par des coudes.", "Sous la fenêtre, une petite marche. De là, on voit tout le pré jusqu'à la rivière."] },
      { id: 'sign-threshold', at: [204, 120], name: "Une borne au pied de la colline", text: ["\"ICI ON N'APPELLE PAS.\"", "Dessous, gravé avec un clou : \"Ça ne viendrait pas.\""] },
    ],
    people: [
      { id: 'folk-victorin', at: [104, 82], name: "Victorin, préposé", text: "Je ne peux plus demander les noms. Alors je regarde les gens dans les yeux, très longtemps. Ils n'aiment pas ça." },
      { id: 'folk-albin', at: [24, 96], name: "Albin, colporteur", text: "Je ne crie plus ma marchandise : je la promène. Il y a des jours où je la promène jusqu'à la nuit." },
      { id: 'folk-arthemise', at: [58, 78], name: "Arthémise, balayeuse", text: "Je balaie devant la porte de tout le monde. Je ne sais plus laquelle est la mienne, je balaie les trois." },
      { id: 'folk-celimene', at: [48, 114], name: "Célimène, chanteuse", text: "Mes chansons avaient toutes un prénom au refrain. Maintenant je fais la la la. Le public trouve ça profond." },
      { id: 'folk-pervenche', at: [72, 42], name: "Pervenche, tisserande", text: "Ma voisine, je l'appelais en tapant au mur. Trois coups, c'est le thé. Elle n'a jamais compris le code." },
      { id: 'folk-modeste', at: [46, 162], name: "Modeste, meunier", text: "Mes sacs, je les marquais au nom des clients. Maintenant je leur mets un nez. Ça ne les aide pas beaucoup." },
      { id: 'folk-lazarine', at: [156, 56], name: "Lazarine, fleuriste", text: "On ne peut plus dire \"c'est pour Rose\" ou \"c'est pour Lise\". On dit \"pour la brune\". Il y en a sept." },
      { id: 'folk-ursin', at: [200, 28], name: "Ursin, berger", text: "Mon mouton noir venait quand je l'appelais. C'était le seul. Depuis, il ne vient plus, et il a l'air soulagé." },
      { id: 'folk-nicaise', at: [142, 120], name: "Nicaise, veilleur", text: "La nuit, quand ça tambourine à la porte, je ne demande pas qui c'est. J'ouvre. Ça m'a donné des amis." },
      { id: 'folk-called', at: [200, 142], name: "Séraphine et Violette, sur le banc", text: "\"Violette ?\" \"Oui ?\" \"Rien.\" \"Alors pourquoi tu m'appelles ?\" La mère ne répond pas. Elle recommence.", after: { finished: ['appel.turn'] } },
      { id: 'folk-firstname', at: [206, 158], name: "Un nom tout neuf", text: "Un petit papier roulé, qui trotte sur la colline en criant son nom à tue-tête. Il n'en a qu'un, et il en profite.", after: { slain: ['appel.keep.foe'] } },
    ],
    lights: [[208, 144], [196, 152], [224, 152], [52, 130], [150, 46]],

    barrier: { id: 'sheetfence', y: 133, from: 202, to: 213, skin: 'sheetwall', name: "Le rideau de draps", text: ["Des draps tendus bord à bord, chacun brodé d'une étiquette blanche. Le vent ne les soulève pas.", "On ne passe qu'en sachant ce qui a été demandé. Derrière, sur la colline, quelqu'un de très grand cherche un mot."] },
    passes: [{ id: 'bridge', x: 112, from: 82, to: 94, after: 'lair.boss', skin: 'crossing', name: "Le pont du préposé", text: ["\"PONT. DÉCLINEZ VOTRE NOM.\"", "L'Officier de l'état civil a fait baisser la barre : sans nom, personne ne passe. Il siège à la Mairie aux cases vides, au Marché."] }],
  },

  errands: [
    {
      id: 'appel.chapter1', chapter: 1, share: 'chapter', town: 'appel.town', giver: 'appel.town.folk0', name: "Sans dire qui",
      offer: ["La petite pose sa pile de draps et vous regarde longtemps.", "\"Vous voulez voir ce que ça fait, un pays où on n'appelle personne ? Au Marché, le carrefour. Dans les Chemins, la boîte des envois et la liste des étals.\"", "\"Moi, je vous attends ici. Vous ne pourrez pas me crier que vous rentrez.\""],
      reminder: "Trois choses à voir à l'ouest de la rivière : le carrefour aux planches blanches, la boîte des envois et la liste du marché.",
      complete: ["Les planches blanches, et la soupe au charbon. La petite hoche la tête. \"C'est le seul endroit qu'on sait toujours.\"", "\"Je pense à toi, toi qui sais.\" Elle relit la phrase dans votre bouche. \"Elle doit être pour quelqu'un. Il ne le saura pas.\"", "La ligne vide, soulignée deux fois. Elle regarde ses pieds. \"C'est la mienne\", dit-elle."],
      after: "La petite a recopié la ligne vide sur son ardoise et l'a soulignée deux fois, elle aussi.",
      needs: [
        { kind: 'event', event: 'read:appel.back-post', label: "Carrefour aux planches vu" },
        { kind: 'event', event: 'read:appel.back-mail', label: "Boîte des envois vue" },
        { kind: 'event', event: 'read:appel.back-roll', label: "Liste du marché lue" },
      ],
      reward: { gold: 332, xp: 20, item: 'tonic', count: 2 },
    },
    {
      id: 'appel.chapter2', chapter: 2, share: 'chapter', requires: ['appel.chapter1'], town: 'appel.wild', giver: 'appel.folk-victorin', name: "La ligne en blanc",
      offer: ["Victorin montre le pont et la barre baissée.", "\"L'Officier d'état civil ne laisse passer personne sans nom. Il tient la Mairie aux cases vides, au Marché : là, il garde tous les registres.\"", "\"Allez regarder la page de l'année où tout s'est arrêté. Et puis faites-lui lever la barre.\""],
      reminder: "La Mairie aux cases vides est au Marché du Comment-Déjà, à l'ouest de la rivière. Lire la page des naissances et faire taire l'Officier.",
      complete: ["La barre se lève toute seule, en grinçant de soulagement.", "\"Et la page ?\" Vous le dites. Au milieu des naissances de cette année-là, une case est restée ouverte. La date y est : une nuit de gel.", "Victorin ôte sa casquette. \"On l'a enregistrée, dit-il. Elle est venue. Il manque juste le mot.\""],
      after: "Victorin a rouvert le pont et demande maintenant aux gens comment ils vont, à défaut de leur nom.",
      needs: [{ kind: 'event', event: 'read:appel.lair.registre', label: "Page des naissances lue" }, { kind: 'defeated', id: 'appel.lair.boss', label: "Officier d'état civil défait" }],
      reward: { gold: 352, xp: 20, item: 'appel.material', count: 3 },
    },
    {
      id: 'appel.chapter3', chapter: 3, share: 'chapter', requires: ['appel.chapter2'], town: 'appel.hamlet', giver: 'appel.hamlet.folk0', name: "Ce que garde la mère",
      offer: ["Louison repose sa louche sur le bord du pot.", "\"La lavandière passe devant chez moi le soir, avec un panier qu'elle ne pose jamais. Elle monte vers les Prés.\"", "\"Suivez-la, moi elle me reconnaît. Vous, elle ne sait pas qui vous êtes : c'est bien le seul avantage.\""],
      reminder: "Aux Prés à Personne : l'étendoir aux brassières, le berceau sous l'appentis et la fenêtre au rebord usé.",
      complete: ["Onze brassières, une par année. Louison compte sur ses doigts, et recompte. \"Elle les a toutes gardées.\"", "Le berceau au V à demi taillé. La crémière se tait un moment. \"Elle avait choisi. Elle n'a jamais fini de l'écrire.\"", "La fenêtre au rebord usé. \"C'est de là qu'elle l'appelle, dans sa tête, à l'heure du souper.\""],
      after: "Louison a fait un fromage en forme de V pour la petite. Elle n'a pas dit à qui il était.",
      needs: [
        { kind: 'event', event: 'read:appel.mark-line', label: "Étendoir regardé" },
        { kind: 'event', event: 'read:appel.mark-cradle', label: "Berceau examiné" },
        { kind: 'event', event: 'read:appel.mark-window', label: "Chaise à la fenêtre vue" },
      ],
      reward: { gold: 372, xp: 20, item: 'elixir', count: 1 },
    },
    {
      id: 'appel.chapter4', chapter: 4, share: 'chapter', requires: ['appel.chapter3'], town: 'appel.hamlet', giver: 'appel.hamlet.folk1', name: "La cloche de baptême",
      offer: ["Hilaire sort de sous son banc un paquet de toile cirée.", "\"Elle m'a donné ça, un soir de brouillard : un grelot d'argent. Il devait sonner au baptême. Elle ne voulait plus l'entendre.\"", "\"Mais il ne sonne pas, personne ne l'a baptisée. Allez voir au Clocher, dans les Prés, si les cloches en savent plus que moi.\""],
      reminder: "Le Clocher sans baptême s'ouvre aux Prés à Personne. Lire le livre des cloches et faire sonner la Cloche jamais baptisée.",
      complete: ["Vous dites ce qui est gravé sur la dernière cloche : une date, et \"Pour toi, petite\", puis un espace.", "Hilaire tient le grelot dans le creux de sa main, sans le secouer.", "\"La fondeuse a laissé la place. Elle attendait le mot. Il faut que la mère puisse le dire, une fois.\""],
      after: "Hilaire a rendu le grelot à la lavandière. Elle l'a pris sans le regarder, et l'a mis dans sa poche.",
      needs: [{ kind: 'event', event: 'read:appel.lair2.livre', label: "Livre des cloches lu" }, { kind: 'defeated', id: 'appel.lair2.boss', label: "Cloche jamais baptisée abattue" }],
      reward: { gold: 392, xp: 20, item: 'elixir', count: 2 },
    },
    {
      id: 'appel.turn', requires: ['appel.chapter4'], town: 'appel.town', giver: 'appel.town.folk0', name: "Appeler à table",
      offer: ["La petite a le grelot dans la main et le serre.", "\"Maman a demandé que rien ne vienne m'appeler. Ça a marché : rien ne vient. Je voudrais savoir ce que ça fait, qu'on m'appelle.\"", "\"Le Grand Je-ne-sais-quoi est assis sur la colline et mange tous les mots avant qu'ils arrivent. Allez le chasser.\""],
      reminder: "Le Grand Je-ne-sais-quoi est sur la colline, au sud-est, derrière le rideau de draps. Il faut le vaincre.",
      prompt: ["Le soir tombe sur Machin-sur-Chose. La lavandière se met à la fenêtre. Sa bouche s'ouvre, comme onze ans durant.", "\"Violette ! À table !\"", "La petite regarde derrière elle, pour voir à qui on parle. Sa mère le redit. Elle comprend, et elle pleure, et elle vient.", "Après la soupe, Violette vous demande : \"Et le pays ? Il n'a jamais eu de nom, lui non plus. Comment on l'appelle ?\""],
      options: [
        { value: 'called', label: "\"Les Terres Appelées\"", line: "Violette répète les mots. Elle va à la fenêtre et les crie vers le pré. Une porte s'ouvre, puis une autre, puis toutes. On se demande qui appelle. C'est le pays.", after: "La carte porte désormais \"Les Terres Appelées\". Violette l'écrit sur toutes les planches qu'elle trouve.", reward: { gold: 364, xp: 20, item: 'elixir', count: 1 } },
        { value: 'supper', label: "\"La Terre d'À-Table\"", line: "Violette rit la bouche pleine. Sa mère aussi. Toute la rue répète le nom à l'heure de la soupe, et tout le monde rentre, sauf un chien, qui était déjà là.", after: "La carte porte désormais \"La Terre d'À-Table\". À huit heures, on le crie de fenêtre en fenêtre.", reward: { gold: 364, xp: 20, item: 'elixir', count: 1 } },
        { value: 'violet', label: "\"La Violette\"", line: "Violette ne dit rien. Sa mère lui prend la main. \"Tu le porteras à deux\", dit-elle. La petite hoche la tête : elle a onze ans de retard à rattraper.", after: "La carte porte désormais \"La Violette\". La petite se retourne chaque fois qu'on parle du pays.", reward: { gold: 364, xp: 20, item: 'elixir', count: 1 } },
      ],
      complete: [],
      after: "Violette répond quand on l'appelle, et même quand on ne l'appelle pas.",
      needs: [{ kind: 'defeated', id: 'appel.keep.foe', label: "Grand Je-ne-sais-quoi vaincu" }],
      reward: { gold: 364, xp: 20, item: 'elixir', count: 1 },
    },
    {
      id: 'appel.depths', town: 'appel.town', giver: 'appel.town.folk1', name: "La cave aux petits noms",
      offer: ["La lavandière parle au drap plus qu'à vous.", "\"Sous le bourg, il y avait la cave aux petits noms. Mon poussin, mon pain d'épice, ma puce. Les mères les rangeaient là, pour l'âge d'après.\"", "\"Allez voir s'il en reste un. Un seul. Je voudrais me rappeler le son.\""],
      reminder: "Terminer une expédition dans les profondeurs de Machin-sur-Chose.",
      complete: ["\"Alors ?\" Vous dites qu'au fond d'une boîte à sucre, il y avait : \"ma petite nuit\".", "Elle arrête d'essorer. Le drap coule sur ses sabots.", "\"Celui-là, c'est le mien, dit-elle. C'est ma mère qui m'appelait comme ça.\""],
      after: "Séraphine fredonne en pliant le linge. La petite fait semblant de ne pas écouter.",
      needs: [{ kind: 'event', event: 'rift:appel', label: "Expédition de Machin-sur-Chose terminée" }],
      reward: { gold: 308, xp: 20, item: 'appel.material', count: 2 },
    },
    {
      id: 'appel.whatsits', town: 'appel.wild', giver: 'appel.folk-arthemise', name: "Les Machins des chemins",
      offer: ["Arthémise appuie son balai contre une planche blanche.", "\"Il y a des Machins qui traînent sur les chemins. Ils vous laissent le mot au bout de la langue et ils s'en vont avec.\"", "\"Trois à balayer. Hier j'ai cherché le nom de mon balai pendant une heure.\""],
      reminder: "Trois Machins dans le Chemin des Trucs.",
      complete: ["\"Trois ?\" Trois tas de chiffons, les boutons en l'air.", "Arthémise les pousse dans le fossé avec un plaisir évident.", "\"Voilà. Maintenant je peux appeler mon balai mon balai.\""],
      after: "Arthémise parle à son balai, le soir. Il ne répond pas, c'est normal.",
      needs: [{ kind: 'slain', ids: ['appel.roam0-1', 'appel.roam0-2', 'appel.roam0-3'], label: "Machins balayés" }],
      reward: { gold: 294, xp: 20, item: 'tonic', count: 3 },
    },
    {
      id: 'appel.thingums', town: 'appel.wild', giver: 'appel.folk-albin', name: "La pile qui dévalise",
      offer: ["Albin se cache derrière sa hotte.", "\"Les Trucmuches du Marché prennent mes casseroles pour s'agrandir. Ils sont de plus en plus hauts, et moi de plus en plus léger.\"", "\"Trois, s'il vous plaît. Je veux ma louche.\""],
      reminder: "Trois Trucmuches au Marché du Comment-Déjà, au sud-ouest.",
      complete: ["\"Démontés ?\" Démontés, pièce par pièce.", "Albin retrouve sa louche, puis une botte qui n'est pas à lui, qu'il garde.", "\"Je la vendrai seule, dit-il. Il y a des unijambistes.\""],
      after: "Albin vend des bottes à l'unité, et ça marche mieux qu'on ne croit.",
      needs: [{ kind: 'slain', ids: ['appel.roam1-1', 'appel.roam1-2', 'appel.roam1-3'], label: "Trucmuches démontés" }],
      reward: { gold: 306, xp: 20, item: 'elixir', count: 1 },
    },
    {
      id: 'appel.envelopes', town: 'appel.wild', giver: 'appel.folk-lazarine', name: "Le sac sans adresse",
      offer: ["Lazarine arrange un bouquet pour elle ne sait qui.", "\"Il y a au nord des Chemins un sac de lettres qui ne sont allées nulle part. Il paraît qu'elles sentent encore quelque chose.\"", "\"Rapportez-le. J'en reconnaîtrai peut-être une au parfum.\""],
      reminder: "Le sac de lettres est au nord du Chemin des Trucs, au bout du sentier.",
      complete: ["Lazarine renifle les enveloppes une par une, les yeux fermés.", "À la neuvième, elle s'arrête. \"Jasmin. C'était le savon de mon frère.\"", "Elle la glisse dans son tablier et ne l'ouvre pas tout de suite."],
      after: "Lazarine a mis un bouquet de jasmin à sa fenêtre. Elle attend qu'on le reconnaisse.",
      needs: [{ kind: 'looted', id: 'appel.chest-letters', label: "Sac de lettres retrouvé" }],
      reward: { gold: 298, xp: 20 },
    },
    {
      id: 'appel.syllables', town: 'appel.wild', giver: 'appel.folk-ursin', name: "Des syllabes pour le mouton",
      offer: ["Ursin tient un mouton noir par le collier.", "\"Si j'ai quatre syllabes, je lui refais un nom. Il viendra peut-être. Ou il fera semblant.\"", "\"Apportez-m'en quatre. Je les essaierai dans tous les ordres.\""],
      reminder: "Quatre Syllabes perdues : au bout des petits chemins, et sur les créatures.",
      complete: ["Ursin essaie \"Ba\" puis \"Bou\" puis \"Ni\" puis \"Zou\". Le mouton tourne une oreille à \"Zou\".", "\"Zou !\" crie Ursin. Le mouton s'éloigne aussitôt.", "\"Il a compris, dit Ursin, très ému. C'est le premier qui comprend.\""],
      after: "Le mouton s'appelle Zou. Il fuit dès qu'on le dit, ce qui est déjà beaucoup.",
      needs: [{ kind: 'item', item: 'appel.material', count: 4, take: true, label: "Quatre Syllabes perdues" }],
      reward: { gold: 374, xp: 20 },
    },
  ],
};
