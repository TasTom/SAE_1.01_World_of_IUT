// Le Pays où rien ne s'efface: the thirteenth region of the land without a name. A schoolmaster began
// to forget his daughter's name; that night somebody very polite asked her whether there was anything
// she wanted, and she asked that he should forget nothing again. Nothing does: not the chalk, not the
// stains, not the snow, and not the morning his wife did not come back. It has been four years.
// Pure data, no code. Every field is explained in docs/REGION_FORMAT.md. Check with
//   node tools/check-region.mjs craie
import lair from '../lairs/craie.mjs';
import lair2 from '../lairs/craie2.mjs';

export default {
  lair, lair2,
  land: 'third',
  story: { id: 'craie', name: "Le Pays où rien ne s'efface", town: "Toujours-Là", theme: 'craie', rank: 31, keeperArt: 'orren', bossArt: 'colossus',
    places: ["Les Chemins aux mille pas", "Le Marché des taches", "Les Champs de neige ancienne", "La Colline de l'Ardoise"],
    keeper: "Baptistine, lavandière", main: "Redire son nom", material: "Gomme usée", relic: "Le mot de Lucette",
    weapon: "Porte-craie du maître", armor: "Blouse d'écolier", boss: "La Grande Ardoise", foes: ["Gribouillis", "Tache tenace", "Vieille rancune", "Rengaine"],
    intro: "Essuyez vos pieds. Ça ne changera rien, vos traces resteront, mais essuyez-les quand même, ça me fait plaisir. Je suis lavandière. Depuis quatre ans je n'ai rien lavé du tout. J'ai mis des draps au savon, à la cendre, au soleil, à la lune. La nappe des noces de ma sœur a toujours le vin du curé. Le curé est mort, la tache va très bien.",
    clue: "Une cuisine, un matin. Une voix d'homme, très douce : \"Tu as bien dormi, Lucette ?\" Un long silence. Puis une jeune voix : \"C'est Colombe, papa.\" \"Colombe. C'est joli. C'est qui ?\" Cette nuit-là, une jeune femme reste assise à la table, sans bouger. Au petit jour, une voix très polie : \"Vous voulez quelque chose ?\" Elle répond, les yeux sur la bougie : \"Qu'il n'oublie plus rien.\" La voix : \"Rien ?\" Et elle : \"Rien du tout. Que plus rien ne s'efface.\"",
    question: "Qu'a demandé la fille ?", options: ["Que son père guérisse", "Que plus rien ne s'efface", "Que sa mère revienne"], answer: 1,
    lore: ["Anatole a tenu l'école de Toujours-Là pendant trente ans. Un matin d'automne, sa femme Lucette est allée au pain, et son cœur s'est arrêté devant la boulangerie. L'hiver d'après, il s'est mis à appeler ses élèves par les noms de leurs pères, puis sa fille Colombe par le nom de sa mère.",
      "La nuit même, Colombe a demandé que plus rien ne s'efface. Depuis quatre ans les ardoises restent écrites, les taches ne partent pas, la neige ne fond plus, les vexations non plus. Anatole n'oublie rien. Il se souvient que Lucette est morte, chaque matin, aussi fort que le premier : le chagrin non plus ne s'efface pas."],
    stranger: "Une fillette et sa tache", dilemma: "Le jour de sa fête, il y a deux ans, elle a renversé l'encrier sur sa plus belle robe. La tache n'est jamais partie. Toute la cour l'appelle la Tache. Elle met la robe tous les jours, par défi, et elle voudrait tellement en mettre une autre.",
    choices: ["\"Une tache, ça se brode tout autour.\"", "\"Et si vos camarades en avaient aussi ?\""], aftermath: ["Elle réfléchit, sort une aiguille et commence des pétales autour de l'encre. Le soir, il y a un gros bleuet sur sa jupe. Deux filles demandent le même.", "Elle court chercher l'encrier. Une heure plus tard, la cour entière est tachée, le directeur aussi. On ne l'appelle plus la Tache : il n'y aurait plus moyen de savoir qui."],
    relief: "Ce matin, j'ai frotté un torchon et la confiture est partie. J'ai regardé le torchon tout blanc un long moment. Puis j'ai pleuré dedans, et ça a séché sans laisser de trace. Sans laisser de trace ! J'ai recommencé pour vérifier." },

  // `brood`: the foe does not strike. It goes over what has just been done to it and gives part of it
  // back with its next blow, unless a guard says sorry.
  habits: {
    foes: [['attack', 'brood', 'attack', 'heavy', 'attack'], ['attack', 'attack', 'brood', 'attack', 'venom'], ['gather', 'crush', 'brood', 'attack', 'attack'], ['heavy', 'attack', 'brood', 'attack', 'sunder']],
    boss: ['attack', 'brood', 'attack', 'heavy', 'gather', 'crush', 'brood'],
  },

  look: {
    biome: {
      grass: [146, 180, 122], moss: [112, 148, 128], path: [214, 198, 170], paving: [208, 206, 200], rock: [118, 120, 132], wall: [238, 232, 220], soil: [132, 104, 86], wood: [150, 110, 80],
      water: [92, 148, 190], crystal: [228, 240, 255], glow: [255, 230, 166], metal: [180, 184, 196], wheat: [216, 188, 112], sand: [224, 210, 182],
      cloth1: [174, 62, 86], cloth2: [70, 94, 142], cloth3: [62, 78, 82], cloth4: [214, 172, 84], thread: [252, 250, 244], linen: [242, 246, 252], china: [250, 250, 246],
      leaf: [148, 172, 98], leaves: [[156, 178, 102], [198, 156, 92], [116, 154, 118]], trees: ['oak', 'birch', 'oak'], far: ['oak', 'birch', 'oak', 'bush'], low: 'bush', street: ['cottage', 'townhouse', 'cottage'],
      scatter: [['tuft', 0.05], ['flowers', 0.03], ['bush', 0.006]], air: 'leaves', mist: 0.02,
      set: { cloth: { check: 4, ground: ['grass', 'sand'] }, things: [['tallyslate', -3.8, -7, { tall: 3.8, wide: 3 }], ['oldsnowman', 4.6, -5.6, { tall: 3, wide: 2.4 }], ['posterwall', -9, -5.4, { tall: 3, wide: 3.6 }], ['stainedsheets', 9, -5.4, { tall: 2.8, wide: 3.8 }], ['stainedtable', 13.2, -9.4, { tall: 2, wide: 3.2 }], ['footstone', 0.6, -9.2, { tall: 1.2, wide: 3 }]] },
    },
    foes: [{ body: 'scrawl', tall: 2.4, tint: '#4c5c84', glow: '#dce8ff' }, { body: 'stainling', tall: 2.2, tint: '#a8445e', glow: '#ffc8d4' }, { body: 'grudge', tall: 2.1, tint: '#7c6c98', glow: '#e8d8ff' }, { body: 'earworm', tall: 2.3, tint: '#d8a040', glow: '#fff0c0' }],
    boss: { body: 'greatslate', tall: 4.9, tint: '#3c5054', glow: '#f4f8ff', light: [1.5, 1.6, 1.8], emitter: 'spark' },
  },

  bestiary: {
    foes: [
      ["Un gribouillage qui s'est détaché d'un cahier. Il court partout sur ses propres traits, et repasse par-dessus lui-même.", "Il ressasse au deuxième temps : gardez, et vous vous excusez. Il frappe lourd au quatrième.", "Air"],
      ["Une tache de confiture vieille de trois ans. Elle a eu le temps de prendre du caractère.", "Elle ressasse au troisième temps et empoisonne au cinquième : gardez au moment où elle rumine.", "Eau"],
      ["Une petite chose voûtée qui serre un papier contre elle. Dessus : une phrase dite un mardi de mars.", "Elle prend son élan au premier temps et écrase au second : cassez l'élan ou gardez. Elle ressasse au troisième.", "Feu"],
      ["Un air qu'on chantonne depuis quatre ans sans pouvoir s'en défaire. Il a fini par lui pousser des pattes.", "Elle frappe lourd d'entrée, ressasse au troisième temps et brise la garde au cinquième.", "Terre"],
    ],
    boss: ["Une ardoise haute comme une grange, couverte de tout ce qu'on a dit dans le pays depuis quatre ans. Il n'y a plus de place : elle écrit par-dessus.", "Elle ressasse au deuxième et au septième temps : excusez-vous d'une garde. Elle prend son élan au cinquième : c'est là qu'il faut la percer.", "\"Et si on tournait la page ?\""],
  },

  delve: {
    theme: { ground: 'paving', wall: 'cloth3', floor: 'wood', path: 'path', accent: 'gold', motif: 'crystal',
      names: ["Cave aux ardoises empilées", "Grenier des cahiers pleins", "Resserre des nappes tachées", "Salle des pas dans la cire", "Remise des affiches recouvertes", "Cellier des lettres relues"] },
    altar: ["Une feuille blanche sous une cloche de verre. Une étiquette : \"La dernière. Ne pas respirer dessus.\"", "Un morceau de savon neuf, jamais servi. On l'a posé là pour l'espoir."],
    trap: ["Vous marchez dans vos propres pas de tout à l'heure, qui ne veulent plus vous lâcher. Vous tombez deux fois au même endroit.", "Une phrase dite ici il y a quatre ans vous revient en pleine figure. Elle n'était pas pour vous. Elle fait mal quand même."],
    echo: ["\"Tu as bien dormi, Lucette ?\" dit une voix, très loin. Puis la même, plus bas : \"Colombe. Pardon. Colombe.\"", "Une craie crisse quelque part, toujours sur le même mot."],
  },

  town: {
    ground: 'grass',
    halls: { floorColor: 'plank', wallColor: 'cloth3', accent: 'gold', litter: 'thread' },
    patches: [[14, 21, 9, 4, 'wheat'], [50, 21, 10, 4, 'wheat'], [24, 6, 6, 3.4, 'cloth1'], [57, 8, 5, 4, 'cloth3'], [40, 13, 7, 5, 'paving'], [6, 7, 6, 4, 'wheat'], [33, 24, 8, 2.6, 'paving']],
    trees: [[3, 3, 'birch'], [3, 21, 'oak'], [59, 3, 'oak'], [60, 21, 'birch'], [37, 3, 'birch']],
    monuments: [
      { model: 'stainedtable', blocks: [3, 1], wide: 3.4, tall: 2, even: true, at: [[40, 8]] },
      { model: 'tallyslate', wide: 2.2, tall: 3.2, even: true, at: [[24, 8], [57, 22]] },
      { model: 'posterwall', wide: 2.2, tall: 2.6, even: true, at: [[9, 20], [46, 23], [16, 9]] },
      { model: 'oldsnowman', wide: 1.8, tall: 2.4, even: true, at: [[56, 10], [4, 10]] },
      { model: 'stainedsheets', blocks: [2, 1], wide: 3, tall: 2.4, even: true, at: [[10, 11], [36, 12]] },
      { model: 'footstone', blocks: [2, 1], wide: 2.6, tall: 1.2, even: true, at: [[24, 22], [50, 9]] },
    ],
    folk: [
      { name: "Colombe, la fille", art: 'lys', at: [18, 17], text: [
        "Colombe met le couvert pour deux, ajoute une assiette, la retire, la remet.",
        "Il en met toujours trois. Je le laisse faire. Après il se souvient pourquoi il y en a une de trop.",
        "Oui, il sait mon nom. Il me le dit dix fois par jour, très fort, comme un bon élève."] },
      { name: "Anatole, instituteur", art: 'orren', at: [54, 18], text: [
        "Anatole essuie une ardoise avec soin. Rien ne part. Il recommence.",
        "Colombe. Colombe. Colombe. Voilà, je le sais. Je le sais très bien.",
        "Vous n'avez pas vu ma femme ? Non. Pardon. Je le sais aussi."] },
    ],
    inn: {
      notice: ["\"AUBERGE DE LA TRACE. Draps propres : non.\"", "Au menu, à la craie, par-dessus dix autres menus : \"Soupe.\"", "Des traces de bottes montent l'escalier. Il y en a une paire pour chaque soir depuis quatre ans."],
      keeper: { name: "Fernande, aubergiste", text: ["Fernande vous tend un drap qui garde la forme d'une vingtaine de dormeurs.", "Je ne peux pas les ravoir. Je les ai numérotés : prenez le sept, le sept est bien, il n'a connu que des gens tranquilles.", "Ce qui me manque ? Un coup d'éponge sur une table, et on recommence. Ici on ne recommence jamais, on continue par-dessus."] },
    },
    workshop: {
      notice: ["Une papeterie dont la vitrine est couverte de vieux prix barrés, encore très lisibles.", "\"ISIDORE, PAPETIER. Gommes. Sans effet.\" Les deux derniers mots sont d'une autre encre.", "Sur le comptoir, sous un verre, une gomme rose toute neuve : \"La dernière qui n'ait pas servi.\""],
      keeper: { name: "Isidore, papetier", text: ["Isidore frotte un trait avec une gomme. Le trait reste. La gomme s'use quand même.", "J'en ai vendu trois mille. On en rachète par habitude. C'est très bon pour les affaires et très mauvais pour le moral.", "Avec des gommes usées, je peux vous enduire une blouse qui ne craindra plus grand-chose."],
        service: { kind: 'upgrade', stat: 'armor', amount: 3, item: 'craie.material', count: 3,
          label: "Faire enduire sa tenue de gomme (+3 défense) / 3 Gommes usées",
          hint: "Isidore peut doubler votre tenue.",
          done: "Il râpe les gommes, les chauffe et en enduit les coutures. La tenue grince un peu quand vous pliez le coude.",
          result: "Votre défense est reprise. Défense +3." } },
    },
    rumors: {
      done: "Isidore a gommé un trait ce matin. Le trait est parti. Isidore a fermé boutique pour fêter ça.",
      choices: ["La fillette à la robe est devenue la plus demandée pour les bleuets.", "Toute la cour est tachée. Le directeur garde la sienne avec une certaine dignité."],
      errand: "Sous l'école, il y a la cave où l'on rangeait les choses pâlies : les vieilles photos, les lettres effacées. Anatole dit qu'il aimerait en revoir une.",
      finale: "Anatole a demandé à Colombe comment elle s'appelle. Elle le lui a dit. Il a dit que c'était joli.",
      usual: "Attention où vous marchez. Ça reste.",
    },
  },

  hamlet: {
    name: "Craie-Vive", subtitle: "On a écrit dessus, et on a écrit par-dessus", size: [84, 32], ground: 'grass',
    cloth: { check: 5, ground: ['grass', 'sand'] },
    arrive: [42, 26], exit: [42, 29], camp: [47, 21],
    rest: "Le lit a gardé la forme de tous ceux d'avant. Vous vous glissez dans la plus confortable et dormez comme quatre.",
    patches: [[42, 6, 5, 2.4, 'cloth1'], [8, 25, 5, 3, 'cloth3'], [76, 25, 5, 3, 'wheat'], [20, 25, 7, 3, 'paving']],
    ways: [{ width: 1.3, points: [[42, 29], [42, 17]] }, { width: 1.7, points: [[5, 17], [79, 17]] }],
    houses: [[12, 9, 'LOGIS'], [30, 9, 'ÉPICERIE'], [58, 9, 'TAILLEUR']],
    monuments: [
      { model: 'stainedtable', blocks: [3, 1], wide: 3.2, tall: 1.9, even: true, at: [[24, 25], [62, 25]] },
      { model: 'posterwall', wide: 2, tall: 2.6, even: true, at: [[36, 24], [50, 24], [6, 13]] },
      { model: 'oldsnowman', wide: 1.7, tall: 2.2, even: true, at: [[19, 14], [66, 14]] },
      { model: 'tallyslate', wide: 2.2, tall: 3, even: true, at: [[44, 8], [12, 23], [74, 8]] },
      { model: 'stainedsheets', blocks: [2, 1], wide: 3, tall: 2.4, even: true, at: [[25, 6], [52, 7]] },
      { model: 'footstone', blocks: [2, 1], wide: 2.4, tall: 1.1, even: true, at: [[33, 21], [54, 21], [70, 13]] },
    ],
    trees: [[3, 27, 'birch'], [79, 27, 'oak']],
    signs: [{ id: 'sign-counter', at: [45, 26], name: "Le mur du hameau", text: ["Un grand mur couvert de cinq couches d'inscriptions.", "La plus récente : \"ARRÊTEZ D'ÉCRIRE ICI.\" Dessous, quelqu'un a répondu."] }],
    folk: [
      { name: "Léonie, fleuriste", art: 'mira', at: [30, 19], text: [
        "Léonie arrange un bouquet qui ne fane pas.",
        "Les fleurs durent. C'est beau une semaine. Au bout de quatre ans, on voudrait qu'elles meurent, les pauvres, qu'on en change.",
        "Mon fiancé m'a dit une méchanceté, au mois de mars. Elle est toujours aussi fraîche."] },
      { name: "Célestin, facteur", art: 'bard', at: [54, 19], text: [
        "Célestin lit l'adresse d'une carte postale vieille de quatre ans, encore humide.",
        "L'encre des cachets ne sèche pas. Je porte le courrier avec les doigts en l'air.",
        "Il y a un mot que je n'ai osé ni rendre ni jeter. Revenez quand on se connaîtra."] },
      { name: "Bertille, huit ans", art: 'mira', at: [20, 19], text: [
        "Bertille a des genoux couverts des croûtes de quatre étés.",
        "Elles partent pas. Maman dit que je les ai gagnées.",
        "La bleue, là, c'est le jour où j'ai appris à faire du vélo. Celle-là, je la garde."] },
    ],
    rumors: {
      done: "Léonie a jeté un bouquet fané. Elle l'a montré à tout le monde avant.",
      lair: "Quelqu'un est descendu au Lavoir qui ne rince pas. Célestin n'a pas fait sa tournée de la matinée.",
      usual: "Ici, on fait attention à ce qu'on dit. Ça reste.",
    },
    master: {
      notice: ["Une salle de classe avec une seule chaise, au milieu.", "Au tableau, en belles lettres repassées cent fois : \"REPASSEZ.\""],
      keeper: { name: "Maîtresse Ursule, calligraphe", text: ["Maîtresse Ursule repasse la même lettre à la craie sans lever les yeux.", "Quarante ans de pleins et de déliés. On ne réussit jamais du premier coup. Au troisième, ça commence à tenir.", "Refaites le même geste. Encore. Encore. Voyez : à chaque fois il appuie un peu plus fort."] },
    },
  },

  zone: {
    since: 13,
    size: [240, 176],
    entry: [234, 87],
    hamlet: [89, 129],
    parts: [
      { name: "La Colline de l'Ardoise", levels: '182 à 183', box: [1, 1, 69, 62], ground: ['cloth3', 'paving', 'cloth3'], strokes: 6, growth: { kinds: ['ancient'], thickets: 0.04, lone: 0.006 } },
      { name: "Les Champs de neige ancienne", levels: '179 à 182', box: [1, 66, 125, 109], ground: ['linen', 'moss', 'linen'], strokes: 7, growth: { kinds: ['birch', 'oak', 'birch'], thickets: 0.1, lone: 0.016 } },
      { name: "Le Marché des taches", levels: '177 à 179', box: [127, 1, 112, 77], ground: ['paving', 'grass', 'path'], strokes: 8, growth: { kinds: ['birch', 'oak'], thickets: 0.05, lone: 0.01 } },
      { name: "Les Chemins aux mille pas", levels: '175 à 177', ground: ['grass', 'sand', 'moss'], strokes: 7, growth: { kinds: ['oak', 'birch', 'birch'], thickets: 0.07, lone: 0.016 } },
    ],

    channels: [{ width: 3, points: [[127, 174], [121, 147], [131, 117], [127, 87], [121, 57], [131, 29], [125, 0]] }],
    ponds: [[209, 161, 5], [161, 165, 4], [219, 63, 4], [177, 11, 5], [97, 7, 4], [35, 85, 4], [7, 147, 4], [79, 167, 4], [147, 115, 4]],
    fields: [[206, 146, 24, 14], [136, 130, 18, 14], [60, 96, 24, 10], [206, 8, 24, 10], [160, 68, 20, 10]],

    walls: [
      { box: [12, 12, 40, 32], floor: 'plank', gaps: [[26, 43, 12, 1]] },
    ],
    ridges: [
      { width: 1.3, height: 0.6, points: [[213, 105], [197, 101], [189, 105]] },
      { width: 1.3, height: 0.6, points: [[183, 157], [171, 151], [159, 155]] },
      { width: 1.3, height: 0.7, points: [[173, 59], [155, 63]] },
      { width: 1.4, height: 0.7, points: [[101, 111], [87, 105], [75, 109]] },
      { width: 1.4, height: 0.7, points: [[61, 121], [47, 115]] },
      { width: 1.4, height: 0.8, points: [[103, 39], [83, 35]] },
      { width: 1.4, height: 0.8, points: [[29, 75], [11, 73]] },
    ],

    ways: [
      // The long road from the gate, on the east, over the bridge, into the snow.
      { width: 1.8, points: [[237, 87], [217, 87], [199, 93], [177, 91], [155, 87], [139, 87], [115, 87], [103, 91]] },
      // The market, up the right bank.
      { width: 1.6, points: [[187, 91], [187, 45], [187, 9]] },
      { width: 1.6, points: [[231, 45], [187, 45], [139, 45]] },
      { width: 1.3, points: [[187, 45], [173, 35], [165, 30], [155, 29], [155, 22]] },
      // The thousand footsteps.
      { width: 1.3, points: [[199, 93], [205, 117], [199, 139], [181, 149], [163, 149]] },
      { width: 1.2, points: [[177, 91], [169, 109], [183, 117]] },
      { width: 1.2, points: [[217, 87], [219, 111], [225, 139], [227, 157]] },
      { width: 1.2, points: [[163, 149], [149, 161], [149, 167]] },
      // West of the river: the hamlet, the snow and the hill.
      { width: 1.6, points: [[103, 91], [99, 115], [89, 129]] },
      { width: 1.6, points: [[103, 91], [89, 75], [69, 65], [47, 59], [31, 51], [31, 41]] },
      { width: 1.3, points: [[89, 129], [63, 141], [49, 137], [43, 130], [33, 129], [33, 122]] },
      { width: 1.2, points: [[89, 129], [99, 149], [105, 163]] },
      { width: 1.3, points: [[105, 163], [105, 168], [105, 172]] },
      { width: 1.2, points: [[63, 141], [43, 159], [21, 163]] },
      { width: 1.2, points: [[45, 135], [21, 119], [11, 99]] },
      { width: 1.2, points: [[69, 65], [89, 49], [101, 29], [89, 19]] },
      { width: 1.2, points: [[31, 39], [31, 19]] },
    ],

    monuments: [
      { model: 'tallyslate', wide: 2.4, tall: 3.6, even: true, at: [[225, 91], [209, 97], [167, 95], [107, 83], [79, 69], [55, 57]] },
      { model: 'posterwall', wide: 2.4, tall: 2.8, even: true, at: [[195, 39], [179, 39], [195, 51], [179, 51], [111, 95]] },
      { model: 'footstone', blocks: [2, 1], wide: 3, tall: 1.4, even: true, at: [[193, 111], [143, 23], [75, 29], [117, 119]] },
      { model: 'stainedtable', blocks: [3, 1], wide: 4, tall: 2.4, even: true, at: [[173, 129], [215, 127], [79, 133]] },
      { model: 'stainedsheets', blocks: [3, 1], wide: 4.2, tall: 3, even: true, at: [[21, 29], [43, 19], [15, 17]] },
      // The one of four winters, by the path to the bakery.
      { model: 'oldsnowman', wide: 2.6, tall: 3.4, even: true, at: [[66, 148]] },
      { model: 'tallyslate', wide: 2, tall: 3, spread: [136, 6, 96, 66, 14, 0.6] },
      { model: 'stainedtable', blocks: [2, 1], wide: 2.6, tall: 1.9, spread: [138, 100, 96, 72, 16, 0.6] },
      { model: 'posterwall', blocks: [2, 1], wide: 2.6, tall: 2.4, spread: [74, 6, 46, 58, 10, 0.6] },
      { model: 'oldsnowman', wide: 1.9, tall: 2.6, spread: [8, 96, 112, 76, 24, 0.5] },
    ],

    clearings: [[234, 87, 5], [89, 129, 4], [103, 91, 4], [187, 45, 8], [155, 23, 6], [155, 28, 4], [137, 87, 4], [117, 87, 4], [31, 51, 5], [31, 27, 11], [33, 123, 6], [33, 128, 4]],

    places: {
      relic: [219, 19], resources: [[227, 169], [141, 159], [7, 121]], lore: [[139, 11], [229, 159]],
      puzzle: [89, 19], stranger: [201, 29], supplies: [149, 169], foes: [[179, 123], [67, 153]], boss: [31, 21],
    },

    creatures: [
      { foe: 0, glyph: 'shade', at: [[221, 101, 175], [209, 113, 175], [193, 129, 176], [211, 139, 176], [175, 141, 176], [155, 119, 177], [151, 145, 177]] },
      { foe: 1, glyph: 'shade', at: [[209, 69, 178], [215, 35, 178], [171, 57, 178], [157, 39, 178], [203, 21, 179], [169, 19, 179], [143, 67, 179]] },
      { foe: 2, glyph: 'shade', at: [[109, 147, 179], [93, 163, 180], [75, 155, 180], [51, 149, 181], [15, 143, 181], [23, 107, 181], [55, 97, 180]] },
      { foe: 3, glyph: 'shade', at: [[99, 65, 181], [87, 53, 181], [67, 33, 182], [57, 75, 182], [65, 15, 182], [9, 63, 182]] },
    ],

    camps: [
      { id: 'camp-door', at: [229, 81], name: "Un feu sous une pancarte" },
      { id: 'camp-bridge', at: [139, 94], name: "La cabane aux mille traces" },
      { id: 'camp-square', at: [51, 53], name: "La lanterne sous la colline" },
    ],
    chests: [
      { id: 'chest-chalk', at: [225, 167], name: "Une boîte de craies neuves", loot: { tonic: 2 }, gold: 202 },
      { id: 'chest-letters', at: [143, 169], name: "Un sac de lettres jamais jetées", loot: { elixir: 1 }, gold: 212 },
      { id: 'chest-stocking', at: [139, 29], name: "Un bas de laine reprisé cent fois", loot: { elixir: 1 }, gold: 220 },
      { id: 'chest-soap', at: [9, 167], name: "Une caisse de savon inutile", loot: { tonic: 2 }, gold: 196 },
      { id: 'chest-photos', at: [7, 83], name: "Une boîte de photos collées", loot: { elixir: 1 }, gold: 228 },
      { id: 'chest-trunk', at: [115, 7], name: "Une malle d'habits tachés", loot: { elixir: 1 }, gold: 236 },
    ],
    signs: [
      { id: 'sign-door', at: [230, 91], name: "Une pancarte, à l'entrée", text: ["\"BIENVENUE. ESSUYEZ VOS PIEDS.\"", "Dessous, de la même craie : \"C'est pour le principe.\""] },
      { id: 'back-slate', at: [182, 49], name: "Le tableau des comptes", text: ["Une grande ardoise sur la place du Marché. Des additions les unes sur les autres, depuis quatre ans.", "La même, toujours, d'une main appliquée. Elle tombe juste à chaque fois."] },
      { id: 'back-tablecloth', at: [161, 151], name: "La nappe du dimanche", text: ["Une nappe sur une table dehors. Des ronds de verre par dizaines, bien rangés, un par dimanche.", "Une seule place n'a pas de rond. La chaise devant est poussée sous la table."] },
      { id: 'back-plates', at: [203, 127], name: "La table de Colombe", text: ["Trois assiettes sur une table. Deux n'ont jamais servi à midi.", "Sur la troisième, une étiquette : \"Lucette\". L'écriture est très appliquée, et toute fraîche."] },
      { id: 'sign-bridge', at: [135, 81], name: "Un panneau devant le pont", text: ["\"PONT ENCOMBRÉ. Affiches, ardoises et vieux journaux.\"", "Dessous : \"On ne peut plus les jeter. Le vent les rapporte.\""] },
      { id: 'mark-bread', at: [107, 167], name: "La dalle devant la boulangerie", text: ["Des pas dans la pierre, les mêmes, l'un dans l'autre, si profonds qu'ils l'ont creusée.", "Ils arrivent jusqu'à la porte, s'arrêtent, et repartent beaucoup plus lentement."] },
      { id: 'mark-snow', at: [19, 167], name: "Le bonhomme de neige aux lunettes", text: ["Un bonhomme de neige de quatre hivers, gris de poussière. Il porte des lunettes rondes et un foulard de femme.", "Il tient une miche dure comme la pierre. Quelqu'un la lui a mise dans les bras avec beaucoup de soin."] },
      { id: 'mark-wall', at: [13, 95], name: "Un mur couvert d'une seule phrase", text: ["Sur un mur, à la craie, cent fois la même ligne d'écolier : \"Ma fille s'appelle Colombe.\"", "Les dernières lignes penchent. La toute dernière s'arrête au milieu du nom."] },
      { id: 'sign-threshold', at: [35, 55], name: "Une ardoise au pied de la colline", text: ["\"ICI ON N'OUBLIE RIEN.\"", "Dessous, d'une écriture minuscule : \"Même pas une fois ? Même pas un petit peu ?\""] },
    ],
    people: [
      { id: 'folk-ninon', at: [135, 93], name: "Ninon, passeuse", text: "Mon sillage reste sur l'eau. Quatre ans de sillages. On traverse comme sur une carte routière." },
      { id: 'folk-gaston', at: [215, 79], name: "Gaston, colporteur", text: "Je vendais des gommes et du savon. Maintenant je vends des souvenirs. C'est la même chose, sauf que personne n'en veut." },
      { id: 'folk-perrine', at: [181, 97], name: "Perrine, balayeuse", text: "Je balaie. La trace reste sous le balai. Je balaie la trace du balai. Il y a un moment où il faut s'arrêter, et je ne sais pas lequel." },
      { id: 'folk-anselme', at: [191, 61], name: "Anselme, apiculteur", text: "Mes abeilles se souviennent de chaque fleur qui les a trompées. Elles boudent la moitié du canton." },
      { id: 'folk-rosine', at: [167, 133], name: "Rosine, horlogère", text: "La cloche de l'église sonne les anciennes heures en même temps que les nouvelles. Midi, c'est vingt-huit coups." },
      { id: 'folk-hector', at: [193, 13], name: "Hector, meunier", text: "Il y a la farine de quatre ans sur les poutres. Je vis dans un nuage blanc et je m'y suis fait." },
      { id: 'folk-adelaide', at: [83, 119], name: "Adélaïde, institutrice", text: "Mes élèves se souviennent de tout. Des leçons, oui. Aussi de la fois où j'ai éternué en classe." },
      { id: 'folk-firmin', at: [39, 147], name: "Firmin, berger", text: "Mes moutons ont encore la marque rouge de l'an passé, et celle d'avant. Ils ressemblent à des drapeaux." },
      { id: 'folk-zelie', at: [97, 55], name: "Zélie, veilleuse de nuit", text: "La nuit, tout ce qui a été dit le jour chuchote encore. Ma ronde est très instructive." },
      { id: 'folk-together', at: [39, 33], name: "Anatole et Colombe, sur le chemin", text: "\"Comment tu t'appelles, dis ?\" \"Colombe.\" \"C'est joli.\" \"C'est toi qui l'as choisi.\" Ils marchent un moment sans rien dire, bras dessus bras dessous.", after: { finished: ['craie.turn'] } },
      { id: 'folk-little', at: [33, 17], name: "Un coin d'ardoise", text: "Haut comme un chat, il vous suit en crissant. Il voudrait qu'on l'essuie. Vous passez la manche. Il devient tout noir, tout neuf, et ne sait plus quoi faire de tant de place.", after: { slain: ['craie.keep.foe'] } },
    ],
    lights: [[31, 31], [43, 23], [15, 23], [187, 45], [89, 129]],

    onward: { at: [105, 172], land: [105, 167], to: 'franc', name: "Vers un pays où l'on ne ment plus (niveaux 183 à 191)", after: { slain: ['craie.keep.foe'] } },

    barrier: { id: 'posterwall', y: 42, from: 26, to: 37, skin: 'posters', name: "Le mur d'affiches", text: ["Quatre ans d'affiches collées les unes sur les autres, plus épaisses qu'une muraille. On y lit tout à la fois.", "Il faudrait savoir ce qui a été demandé. Derrière, sur la colline, on entend une craie qui ne s'arrête pas."] },
    passes: [{ id: 'bridge', x: 127, from: 81, to: 93, after: 'lair.boss', skin: 'crossing', name: "Le pont aux journaux", text: ["\"PONT ENCOMBRÉ. Ici on empile ce qu'on ne peut plus jeter.\"", "Les vieux journaux tiennent le pont. À l'École aux tableaux pleins, au Marché, un pâté d'encre s'en est fait un lit."] }],
  },

  errands: [
    {
      id: 'craie.chapter1', chapter: 1, share: 'chapter', town: 'craie.town', giver: 'craie.town.folk0', name: "Rien à effacer",
      offer: ["Colombe essuie la table, par habitude, et regarde le rond de vin rester là.", "\"Vous voulez voir ce que c'est ? Allez au tableau des comptes, au Marché. Puis à la nappe du dimanche, et à ma table, près des chemins.\"", "\"Moi, je reste. J'ai le couvert à mettre.\""],
      reminder: "Trois choses à voir à l'est de la rivière : le tableau des comptes, la nappe du dimanche et la table de Colombe.",
      complete: ["Vous dites les additions les unes sur les autres. Colombe sourit. \"Il refait la même depuis toujours. Il la réussit à chaque fois.\"", "Vous dites les ronds de vin, un par dimanche. \"La place sans rond, c'est la sienne.\" Elle ne dit pas de qui.", "Vous dites les trois assiettes. Elle s'assoit. \"Celle de Lucette, il l'a étiquetée hier. Ça fait quatre ans que je la range.\""],
      after: "Colombe met le couvert. Deux assiettes. Anatole en ajoute une, avec soin.",
      needs: [
        { kind: 'event', event: 'read:craie.back-slate', label: "Tableau des comptes regardé" },
        { kind: 'event', event: 'read:craie.back-tablecloth', label: "Nappe du dimanche regardée" },
        { kind: 'event', event: 'read:craie.back-plates', label: "Table de Colombe regardée" },
      ],
      reward: { gold: 310, xp: 20, item: 'tonic', count: 2 },
    },
    {
      id: 'craie.chapter2', chapter: 2, share: 'chapter', requires: ['craie.chapter1'], town: 'craie.wild', giver: 'craie.folk-ninon', name: "Le cahier de Colombe",
      offer: ["Ninon regarde le pont encombré de vieux journaux.", "\"Tout ce qu'on ne peut plus jeter finit là. À l'École aux tableaux pleins, au Marché, un gros pâté d'encre s'en est fait un lit.\"", "\"Colombe a laissé son cahier là-bas, la première semaine. Lisez-le-moi, et chassez le Pâté.\""],
      reminder: "L'École aux tableaux pleins est au Marché des taches, à l'est de la rivière. Lire le cahier de Colombe et abattre le Grand Pâté.",
      complete: ["Le Pâté s'écroule en flaques. Les journaux glissent dans la rivière et descendent le courant, à plat, très dignes.", "\"Et le cahier ?\" Vous le dites. \"Ce matin papa m'a appelée Lucette. Puis il m'a demandé où était la petite. La petite, c'est moi.\"", "Ninon reste un long moment sans ramer. \"Ah\", dit-elle. \"Pauvre petite. Pauvre petite.\""],
      after: "Le pont est libre. Un seul journal s'est accroché à un pilier : il annonce un mariage d'il y a quatre ans.",
      needs: [{ kind: 'event', event: 'read:craie.lair.cahier', label: "Cahier de Colombe lu" }, { kind: 'defeated', id: 'craie.lair.boss', label: "Grand Pâté abattu" }],
      reward: { gold: 330, xp: 20, item: 'craie.material', count: 3 },
    },
    {
      id: 'craie.chapter3', chapter: 3, share: 'chapter', requires: ['craie.chapter2'], town: 'craie.hamlet', giver: 'craie.hamlet.folk0', name: "Les matins d'Anatole",
      offer: ["Léonie coupe la tige d'un bouquet qui ne veut pas mourir.", "\"Des fois, le matin, je le vois passer avec son panier. Il va vers les Champs de neige. Je n'ose pas le suivre.\"", "\"Allez voir où il va. Et dites-moi si je me fais des idées.\""],
      reminder: "Aux Champs de neige ancienne : la dalle devant la boulangerie, le bonhomme aux lunettes et le mur aux lignes.",
      complete: ["Vous dites les pas qui creusent la pierre. Léonie pose ses ciseaux.", "Le bonhomme, les lunettes, le foulard. \"C'est le foulard de Lucette. Il l'a habillé.\"", "La ligne cent fois écrite. \"Il s'exerçait, dit-elle tout bas. Avant qu'elle demande. La dernière, c'est le matin où il l'a perdue. Elle ne s'effacera jamais non plus, celle-là.\""],
      after: "Léonie pose des fleurs devant la boulangerie. Elles ne faneront pas.",
      needs: [
        { kind: 'event', event: 'read:craie.mark-bread', label: "Dalle regardée" },
        { kind: 'event', event: 'read:craie.mark-snow', label: "Bonhomme regardé" },
        { kind: 'event', event: 'read:craie.mark-wall', label: "Mur regardé" },
      ],
      reward: { gold: 350, xp: 20, item: 'elixir', count: 1 },
    },
    {
      id: 'craie.chapter4', chapter: 4, share: 'chapter', requires: ['craie.chapter3'], town: 'craie.hamlet', giver: 'craie.hamlet.folk1', name: "Le mot sur la table",
      offer: ["Célestin ouvre sa sacoche, et la referme.", "\"C'est moi qui ai porté la nouvelle, ce matin d'automne. Sur la table, il y avait un mot d'elle. Je l'ai ramassé. Je n'ai osé ni le lui rendre, ni le jeter.\"", "\"Je l'ai laissé au Lavoir qui ne rince pas, sous les linges. Depuis, la Vieille Auréole le couve. Allez le lire. Il faut que quelqu'un d'autre l'ait lu.\""],
      reminder: "Le Lavoir qui ne rince pas s'ouvre aux Champs de neige ancienne. Lire le mot de Lucette et effacer la Vieille Auréole.",
      complete: ["Vous dites les mots : \"La soupe est sur le feu. Je reviens tout de suite. L.\"", "Célestin ferme les yeux. \"Voilà. Il dit qu'elle lui a promis. Tous les matins. Il met le couvert parce qu'elle a promis.\"", "\"Il faut lui rendre ce papier. Et il faut qu'un jour il puisse le perdre.\" Il glisse le mot contre lui, sous sa veste, et lace ses souliers."],
      after: "Célestin porte le mot à Anatole en marchant très lentement, pour se donner le temps.",
      needs: [{ kind: 'event', event: 'read:craie.lair2.mot', label: "Mot de Lucette lu" }, { kind: 'defeated', id: 'craie.lair2.boss', label: "Vieille Auréole effacée" }],
      reward: { gold: 370, xp: 20, item: 'elixir', count: 2 },
    },
    {
      id: 'craie.turn', requires: ['craie.chapter4'], town: 'craie.town', giver: 'craie.town.folk0', name: "Redire son nom",
      offer: ["Colombe a le mot de sa mère dans la main. Elle le relit sans cesse, il ne s'use pas.", "\"Je voulais qu'il n'oublie pas mon nom. J'ai eu ce que j'ai demandé. Il me l'a dit dix fois ce matin, et il pleure maman depuis quatre ans.\"", "\"Je préfère le lui redire. Tous les matins, s'il le faut. La Grande Ardoise, sur la colline, garde tout ce qu'il y a. Faites-la céder.\""],
      reminder: "La Grande Ardoise est sur la colline, au nord-ouest, derrière le mur d'affiches. Il faut la vaincre.",
      complete: ["Au matin, la pluie tombe pour la première fois depuis quatre ans, la neige devient de l'eau et le mot de Lucette pâlit un peu, comme du papier. Baptistine court dehors avec tous ses draps.", "Anatole s'assoit à la table. Il regarde Colombe un long moment. \"Comment vous appelez-vous, mademoiselle ?\"", "Elle le lui dit. Il répète, pour goûter. \"C'est un très joli nom\", dit-il. \"Oui, dit Colombe. C'est toi qui l'as choisi.\""],
      after: "Colombe lui redit son nom chaque matin. Il dit chaque fois que c'est joli.",
      needs: [{ kind: 'defeated', id: 'craie.keep.foe', label: "Grande Ardoise vaincue" }],
      reward: { gold: 340, xp: 20, item: 'elixir', count: 1 },
    },
    {
      id: 'craie.depths', town: 'craie.town', giver: 'craie.town.folk1', name: "La cave des choses pâlies",
      offer: ["Anatole tient une photo si nette qu'on voit chaque cil.", "\"Sous l'école, avant, on rangeait ce qui avait pâli. Des photos, des lettres. J'aimais bien : on devinait.\"", "\"Allez voir s'il reste quelque chose d'un peu effacé. N'importe quoi. Que je sache à quoi ça ressemble.\""],
      reminder: "Terminer une expédition dans les profondeurs de Toujours-Là.",
      complete: ["\"Alors ?\" Vous dites qu'au fond, une photo a perdu son coin gauche.", "Anatole ferme les yeux. \"Un coin\", dit-il. \"Rien que de l'entendre, ça repose.\"", "Il va le dire à Colombe, puis le redit, pour être sûr."],
      after: "Anatole parle du coin de la photo à tous ceux qui passent.",
      needs: [{ kind: 'event', event: 'rift:craie', label: "Expédition de Toujours-Là terminée" }],
      reward: { gold: 290, xp: 20, item: 'craie.material', count: 2 },
    },
    {
      id: 'craie.scrawls', town: 'craie.wild', giver: 'craie.folk-perrine', name: "Les gribouillis des chemins",
      offer: ["Perrine appuie son balai contre un tronc.", "\"Les gribouillis se sont sauvés des cahiers. Ils courent sur mes chemins et les rayent.\"", "\"Trois à mettre à la corbeille. Je n'ai pas de corbeille. Couchez-les, ça ira.\""],
      reminder: "Trois gribouillis dans les Chemins aux mille pas.",
      complete: ["\"Couchés ?\" Tout raides.", "Perrine les roule en boule avec précaution.", "\"Je les garde pour allumer le feu. Ça brûle, au moins. Ça, ça s'efface.\""],
      after: "Perrine allume son feu avec des gribouillis et regarde monter la fumée, ravie.",
      needs: [{ kind: 'slain', ids: ['craie.roam0-1', 'craie.roam0-2', 'craie.roam0-3'], label: "Gribouillis couchés" }],
      reward: { gold: 274, xp: 20, item: 'tonic', count: 3 },
    },
    {
      id: 'craie.stains', town: 'craie.wild', giver: 'craie.folk-gaston', name: "Les taches qui mordent",
      offer: ["Gaston montre son mollet, orné d'une marque brune.", "\"Les vieilles taches du Marché se sont mises à mordre. Elles ont eu le temps d'apprendre.\"", "\"Trois, s'il vous plaît, avant qu'elles ne s'attaquent aux robes de noces.\""],
      reminder: "Trois taches tenaces au Marché des taches, à l'est.",
      complete: ["\"Étalées ?\" Étalées.", "Gaston en mesure une avec sa canne.", "\"On en fera un tapis\", dit-il. \"Ça ne se salira pas : c'est déjà sale.\""],
      after: "Gaston vend des tapis tachés à ceux qui ont des tables.",
      needs: [{ kind: 'slain', ids: ['craie.roam1-1', 'craie.roam1-2', 'craie.roam1-3'], label: "Taches étalées" }],
      reward: { gold: 288, xp: 20, item: 'elixir', count: 1 },
    },
    {
      id: 'craie.letters', town: 'craie.wild', giver: 'craie.folk-adelaide', name: "Les copies d'avant",
      offer: ["Adélaïde tient une pile de copies à bout de bras.", "\"Quatre années de copies, toutes à corriger, toutes encore fraîches. Et il m'en manque une, partie avec le sac des lettres jamais jetées.\"", "\"Rapportez-le.\" Elle ne dit pas laquelle."],
      reminder: "Le sac de lettres jamais jetées est au sud des Chemins aux mille pas, au bout du chemin.",
      complete: ["Adélaïde cherche, trouve, et lit à voix basse.", "\"La dictée d'Anatole, du temps où il faisait la classe. Il a écrit : les jours passe. Il y a une faute.\"", "Elle prend son crayon rouge, hésite, et le repose."],
      after: "Adélaïde a mis la dictée dans son sac. Elle la relit le dimanche.",
      needs: [{ kind: 'looted', id: 'craie.chest-letters', label: "Copies d'Adélaïde rapportées" }],
      reward: { gold: 282, xp: 20 },
    },
    {
      id: 'craie.gums', town: 'craie.wild', giver: 'craie.folk-firmin', name: "Des gommes pour Firmin",
      offer: ["Firmin montre ses moutons, peints de trois couleurs.", "\"Le jour où ça s'effacera, je voudrais les ravoir blancs. Il me faudra des gommes toutes prêtes.\"", "\"Apportez-m'en quatre. Je ferai les moutons un par un.\""],
      reminder: "Quatre Gommes usées : au bout des petits chemins, et sur les créatures.",
      complete: ["Firmin frotte une brebis. La marque reste. Il ne s'énerve pas.", "\"Pas encore\", dit-il. Il range les gommes dans sa poche, à côté de son pain.", "\"Quand ça partira, je serai prêt.\""],
      after: "Firmin attend, une gomme dans chaque poche.",
      needs: [{ kind: 'item', item: 'craie.material', count: 4, take: true, label: "Quatre Gommes usées" }],
      reward: { gold: 354, xp: 20 },
    },
  ],
};
