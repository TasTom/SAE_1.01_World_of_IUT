// Le Pays à voix basse: the fifth region of the land without a name. A baby cried for twenty
// days. Her mother sat on the edge of the bed and asked for one night. Somebody very polite is
// still keeping it, twelve years later: the child sleeps, the whole country goes about in
// slippers, and the mother, who only wanted to sleep, has not closed her eyes since.
// Pure data, no code. Every field is explained in docs/REGION_FORMAT.md. Check with
//   node tools/check-region.mjs murmure
import lair from '../lairs/murmure.mjs';
import lair2 from '../lairs/murmure2.mjs';

export default {
  lair, lair2,
  land: 'third',
  story: { id: 'murmure', name: "Le Pays à voix basse", town: "Plus-Bas", theme: 'murmure', rank: 23, keeperArt: 'mira', bossArt: 'colossus',
    places: ["Les Pas feutrés", "Les Trois Bruits", "Les Dormeuses", "La Chambre"],
    keeper: "Gilberte, maire, en chaussons", main: "Il fait jour", material: "Fleur de tilleul", relic: "Un bonnet, taille trois semaines",
    weapon: "Traversin lesté", armor: "Robe de chambre molletonnée", boss: "Le Sommeil de plomb", foes: ["Oreiller de combat", "Moustique en chaussette", "Marchand de sable en gros", "Ours somnambule"],
    intro: "Chut. Bienvenue. Plus bas. Je suis la maire. Il y a une petite qui dort, à l'est, dans la Chambre. Elle fait sa nuit. C'est sa première. On ne va pas la réveiller, tout de même. Alors on a mis des chaussons aux chevaux, et une chaussette à la cloche. L'orage passe au large, il est très compréhensif. Elle s'est endormie il y a douze ans. Vous avez de grosses semelles, vous.",
    clue: "Au fond d'une carafe, sur une table de nuit oubliée, une voix d'homme est restée. Elle parle si bas qu'il faut coller l'oreille au verre. \"Toute la nuit ? Mais certainement. Vous me direz quand il fera jour.\" Et puis, plus rien. Personne ne le lui a dit.",
    question: "Qu'a-t-elle demandé ?", options: ["Que la petite ne grandisse jamais", "Que la petite dorme, toute la nuit", "Que la petite se taise"], answer: 1,
    lore: ["Madeleine avait trois semaines. Elle pleurait depuis vingt jours, et surtout depuis vingt nuits. On avait essayé le lait, la lune, l'accordéon. Au vingt et unième soir, Solange s'est assise au bord du lit. Elle a dit à la carafe, parce qu'il n'y avait personne d'autre : \"Pourvu qu'elle dorme. Juste une nuit.\"",
      "Quelqu'un a répondu, très bas : \"Toute la nuit ?\" Elle a dit : \"Toute la nuit.\" La petite a bâillé. Il s'est installé au pied du lit, et il a chassé les mouches. Il a gardé cette nuit-là comme on garde une bougie, la main autour. Le matin est venu, il a tapé au carreau. On lui a fait signe de se taire."],
    stranger: "Un réveil qui n'ose pas", dilemma: "C'est un gros réveil à deux cloches. Il est caché dans un buisson, le marteau serré contre lui. Il devait sonner à sept heures, il y a douze ans. Il est sept heures moins une. Il retient son souffle. \"J'ai été fait pour cela\", dit-il. \"Mais c'est très mal élevé.\"",
    choices: ["\"Sonne. Tout petit.\"", "\"Repose-toi. On sonnera pour toi.\""], aftermath: ["Il a fait \"dring\", une fois, dans sa manche. Un lapin s'est retourné. Depuis, il sonne tous les matins, un peu plus fort. Il en est à \"dringue\".", "Il a posé son marteau. Il s'est endormi tout de suite, le pauvre. Il fait tic, et il fait tac. Il ne savait pas que l'on avait le droit de faire seulement cela."],
    relief: "BONJOUR ! Pardon. Je m'exerce. La petite a douze ans, elle a mangé onze tartines, et elle parle très fort. Elle a de qui tenir. L'orage est revenu dire bonjour, il a cassé deux tuiles, on l'a embrassé. Et le soir, quand il y a de la lumière chez Solange, on baisse tous la voix, dans la rue. On sait très bien faire. On a gardé les chaussons." },

  // `lull`: the foe does not strike, it sings. Sleepy, one is hit harder; any technique is loud
  // enough to shake it off.
  habits: {
    foes: [['attack', 'lull', 'attack', 'heavy', 'attack'], ['attack', 'drain', 'lull', 'attack', 'venom'], ['lull', 'lull', 'attack', 'sunder', 'heavy'], ['lull', 'attack', 'heavy', 'lull', 'gather', 'crush']],
    boss: ['lull', 'attack', 'heavy', 'lull', 'attack', 'gather', 'crush'],
  },

  look: {
    biome: {
      grass: [148, 192, 122], moss: [104, 160, 152], path: [244, 208, 170], paving: [214, 204, 206], rock: [160, 152, 164], wall: [222, 204, 196], soil: [142, 126, 130], wood: [174, 132, 108],
      water: [142, 172, 196], crystal: [206, 214, 240], glow: [255, 224, 160], metal: [170, 176, 194], wheat: [232, 212, 156], sand: [246, 214, 164],
      cloth1: [112, 142, 236], cloth2: [176, 138, 224], cloth3: [252, 176, 142], cloth4: [232, 100, 136], thread: [250, 242, 230], linen: [252, 226, 200], china: [250, 246, 242],
      leaf: [140, 162, 122], leaves: [[146, 168, 126], [178, 184, 134], [204, 176, 158]], trees: ['oak', 'willow', 'birch'], far: ['oak', 'willow', 'birch', 'bush'], low: 'bush', street: ['cottage', 'townhouse', 'cottage'],
      scatter: [['tuft', 0.05], ['flowers', 0.026], ['bush', 0.005]], air: 'spores', mist: 0.3,
      set: { cloth: { check: 6, ground: ['cloth1', 'cloth2'] }, things: [['giantbed', -3, -7.2, { tall: 4.4, wide: 7 }], ['cribmobile', 4.6, -6.2, { tall: 6, wide: 4 }], ['sockbell', -8.6, -5.6, { tall: 3.8, wide: 2 }], ['pillowpile', 8.2, -5.6, { tall: 2.4, wide: 3 }], ['nightlamp', 1.6, -4.8, { tall: 2.6, wide: 1.6 }], ['wrappedmill', 13, -9, { tall: 8, wide: 6 }]] },
    },
    foes: [{ body: 'pillow', tall: 1.5, tint: '#f0e6dc', glow: '#a8d0ff' }, { body: 'mosquito', tall: 2, tint: '#6a7488', glow: '#ff9a8a' }, { body: 'sandman', tall: 2.4, tint: '#d8b478', glow: '#ffe8a0' }, { body: 'sleepbear', tall: 2.9, tint: '#8a6248', glow: '#ffe0b0' }],
    boss: { body: 'leadsleep', tall: 4.6, tint: '#5c6580', glow: '#b8c8ff', light: [0.8, 0.8, 1.1], emitter: 'spore' },
  },

  bestiary: {
    foes: [
      ["Il a servi à étouffer des cris, des rires, et une trompette. Il en est resté gonflé. Il frappe mollement, mais il frappe longtemps.", "Il chante au deuxième temps. Répondez par une technique, n'importe laquelle : c'est assez bruyant pour vous tenir éveillé.", "Terre"],
      ["On lui a mis une chaussette sur la trompe, pour le bruit. Il ne pique pas mieux, mais il pique avec du ressentiment.", "Il boit, il chante, puis il empoisonne. Gardez une technique pour le troisième temps.", "Feu"],
      ["Avant, il jetait une pincée. Maintenant, il livre par sacs de cinquante kilos. Il a mal au dos, et cela le rend irritable.", "Il chante deux fois pour commencer. Une seule technique suffit, au deuxième temps : elle secoue tout le sable d'un coup.", "Air"],
      ["Il devait hiberner. On fait tellement peu de bruit, ici, qu'il n'a jamais su quand se réveiller. Il marche en attendant.", "Il chante au quatrième temps, puis il prend son élan. Réveillez-vous au cinquième, et frappez de toutes vos forces au sixième.", "Eau"],
    ],
    boss: ["Douze ans de sommeil sur un seul oreiller. Il a commencé plume. Il pèse maintenant autant qu'une église, et il est assis au bord du lit.", "Il chante deux fois par ronde, et il écrase à la fin. Endormi, vous le sentirez passer. Faites du bruit au cinquième temps, et gardez vos forces pour l'élan.", "\"Il fait jour\""],
  },

  delve: {
    theme: { ground: 'linen', wall: 'cloth1', floor: 'cloth3', path: 'path', accent: 'gold', motif: 'crystal',
      names: ["Chambre d'amis", "Couloir des portes fermées", "Dessous de l'oreiller", "Salle des soupirs", "Palier, troisième marche", "Demi-sommeil"] },
    altar: ["Une chaise, devant une porte entrebâillée. Le siège est encore chaud. On a écouté quelqu'un respirer, d'ici, très longtemps.", "Un verre d'eau, sur une table de nuit. Il y a une ride à la surface, chaque fois que vous pensez trop fort."],
    trap: ["La troisième marche. C'est toujours la troisième marche qui grince.", "Un petit cube, en bois, avec des coins. Vous l'avez trouvé du pied. Vous n'avez pas crié. Vous êtes très fier, et très pâle."],
    echo: ["Quelqu'un chantonne, derrière la cloison. L'air s'arrête, comme on vérifie. Puis il reprend.", "\"Tu dors ?\" demande quelqu'un, tout bas. On ne sait jamais quoi répondre à cela."],
  },

  town: {
    ground: 'cloth1',
    halls: { floorColor: 'plank', wallColor: 'cloth3', accent: 'gold', litter: 'linen' },
    patches: [[13, 21, 9, 4, 'cloth2'], [50, 21, 10, 4, 'cloth3'], [24, 6, 6, 3.4, 'cloth3'], [57, 8, 5, 4, 'grass'], [40, 13, 7, 5, 'cloth2'], [6, 7, 6, 4, 'grass'], [33, 24, 8, 2.6, 'grass']],
    trees: [[3, 3, 'oak'], [3, 21, 'willow'], [59, 3, 'oak'], [60, 21, 'birch'], [37, 3, 'birch']],
    monuments: [
      { model: 'sockbell', wide: 1.7, tall: 3.4, even: true, at: [[40, 8]] },
      { model: 'pillowpile', blocks: [2, 1], wide: 2.6, tall: 2, even: true, at: [[24, 8], [57, 22], [36, 12]] },
      { model: 'nightlamp', wide: 1.3, tall: 2.4, even: true, at: [[9, 20], [46, 23], [16, 9]] },
      { model: 'yarnballs', blocks: [2, 1], wide: 2.6, tall: 2, even: true, at: [[56, 10], [10, 11]] },
      { model: 'bench', wide: 2, tall: 1, blocks: [2, 1], at: [[24, 22], [4, 10]] },
    ],
    folk: [
      { name: "Marius, crieur public", art: 'orren', at: [18, 17], text: [
        "Marius a quarante-huit ans, un tambour sous un édredon, et des épaules faites pour la grand-place. Il ouvre la bouche. Il la referme. Il sort une ardoise.",
        "\"OYEZ\", a-t-il écrit. En tout petit. Il souffle le reste : \"Le lait a augmenté. Il y a eu un mariage. C'est tout. Enfin, c'était tout en avril.\"",
        "C'est ma fille, vous savez. À l'est. Elle a douze ans. Elle ne connaît pas ma voix. C'est dommage. C'est à peu près tout ce que j'ai de bien."] },
      { name: "Télesphore, sonneur sans cloche", art: 'orren', at: [54, 18], text: [
        "Télesphore a de très gros bras et une très petite corde, au bout de laquelle il n'y a rien. Il tire quand même, à midi.",
        "Elle s'appelle Bertrande. Deux tonnes. Un la un peu bas. On lui a mis une chaussette, en laine. Je l'ai tricotée moi-même, c'était à moi de le faire.",
        "Une chaussette, cela s'enlève. Le battant, lui, on l'a porté au Dépôt. Elle le sait. Elle ne me regarde plus pareil."] },
    ],
    inn: {
      notice: ["\"Auberge de la Mie. Rien qui croustille.\"", "Les cuillères sont en feutre. La soupe est servie tiède, pour que personne ne souffle dessus.", "Au mur, un panneau : \"Jours sans éternuement : 1 460.\" Quelqu'un a dessiné un petit soleil à côté."],
      keeper: { name: "Fernande, aubergiste en chaussettes", text: ["Fernande pose l'assiette sur un napperon, le napperon sur un coussin, et le coussin sur la table.", "J'ai quarante recettes de choses molles. Ce qui me manque, c'est le pain. Une vraie croûte. On la casse, elle répond.", "Les lits ne grincent pas, je les ai tous démontés. On dort par terre. Personne ne ronfle. Ceux qui ronflent dorment chez le meunier, avec une pomme."] },
    },
    workshop: {
      notice: ["Des chaussons, par quatre. Des grands, en cuir et en laine, avec un trou pour le clou.", "\"On chausse les chevaux, les tables, les parapluies.\"", "Un marteau, dans un gant, dans un bonnet, dans une boîte. Il n'a pas servi depuis longtemps."],
      keeper: { name: "Huguette, chausseuse de chevaux", text: ["Huguette enfile une aiguille sans la regarder. \"J'étais maréchal-ferrant. On m'entendait depuis la colline.\"", "Les premiers temps, les chevaux n'osaient plus poser le pied. Ils croyaient qu'ils étaient morts. On ne s'entend plus marcher, et l'on se demande.", "Trois fleurs de tilleul, pour le rembourrage, et je vous matelasse tout cela. Aux côtes. C'est là que l'on tombe quand on dort debout."],
        service: { kind: 'upgrade', stat: 'hp', amount: 8, item: 'murmure.material', count: 3,
          label: "Faire molletonner sa tenue (+8 vie) / 3 Fleurs de tilleul",
          hint: "Huguette peut molletonner votre tenue, avec des fleurs de tilleul dans la doublure.",
          done: "Huguette donne une tape sur la doublure. On n'entend rien. \"Voilà\", dit-elle, un peu triste. \"Parfait.\"",
          result: "Votre tenue sent l'été, et elle amortit très bien. Vie +8." } },
    },
    rumors: {
      done: "On parle tout haut. Au début, on s'est fait peur. Maintenant, on ne s'arrête plus. Le soir, vers l'est, on baisse. C'est l'habitude, et c'est de bon cœur.",
      choices: ["Il y a un réveil qui sonne, le matin, dans un buisson. Tout petit. On fait semblant d'être réveillé par lui.", "On a trouvé un réveil endormi, dans un buisson. On lui a mis une couverture. Il ronfle en tic tac."],
      errand: "Sous la mairie, il y a l'endroit où va le silence quand on n'en a plus besoin. C'est très profond. Marius voudrait savoir s'il y a de l'écho.",
      finale: "L'aube est arrivée en tapant des pieds. On l'a laissée faire. On avait oublié que cela faisait du bruit, une aube.",
      usual: "Chut. Pardon. Bonjour, je veux dire. Chut.",
    },
  },

  hamlet: {
    name: "Dort-Debout", subtitle: "On veille, à tour de rôle", size: [84, 32], ground: 'cloth1',
    cloth: { check: 7, ground: ['cloth1', 'cloth2'] },
    arrive: [42, 26], exit: [42, 29], camp: [47, 21],
    rest: "On vous prête un mur. On vous montre comment s'y appuyer : les deux épaules, un talon, le menton dans le col. Au bout d'un moment, le mur a l'air content.",
    patches: [[42, 6, 5, 2.4, 'linen'], [8, 25, 5, 3, 'cloth3'], [76, 25, 5, 3, 'cloth3']],
    ways: [{ width: 1.3, points: [[42, 29], [42, 17]] }, { width: 1.7, points: [[5, 17], [79, 17]] }],
    houses: [[12, 9, 'LOGIS'], [30, 9, 'TISANERIE'], [58, 9, 'TRICOT']],
    monuments: [
      { model: 'giantbed', blocks: [4, 2], wide: 5, tall: 3.4, even: true, at: [[24, 25], [62, 25]] },
      { model: 'softscreen', blocks: [3, 1], wide: 3.8, tall: 2.8, even: true, at: [[6, 6], [25, 6], [52, 7], [72, 7], [79, 11], [12, 23], [73, 23]] },
      { model: 'yarnballs', blocks: [2, 1], wide: 2.6, tall: 2, even: true, at: [[6, 13], [44, 8], [35, 24], [51, 24]] },
      { model: 'nightlamp', wide: 1.4, tall: 2.6, even: true, at: [[36, 14], [50, 14], [19, 14], [66, 14], [31, 21], [55, 21]] },
      { model: 'cribmobile', wide: 3.4, tall: 5, even: true, at: [[70, 13]] },
    ],
    trees: [[3, 27, 'willow'], [79, 27, 'willow']],
    signs: [{ id: 'sign-turns', at: [45, 26], name: "Un tableau de garde, à la craie", text: ["\"De dix heures à minuit : Alphonse. De minuit à quatre heures : tout le monde. De quatre heures à sept heures : on est fatigué, mais on est là.\"", "En face de toutes les heures, sans exception, une seule écriture a ajouté : \"et Solange\"."] }],
    folk: [
      { name: "Solange, qui veille", art: 'mira', at: [30, 19], text: [
        "Solange a quarante-quatre ans, et des cernes qui en ont davantage. Elle tricote. Elle ne regarde ni l'aiguille ni la laine : elle écoute.",
        "Elle respire bien. Vous entendez ? Là. Et là. Au début, je comptais. Maintenant, quand je m'arrête de compter, je compte quand même.",
        "J'avais demandé une nuit. C'était pour dormir, vous comprenez. Moi."] },
      { name: "Alphonse, médecin de nuit", art: 'orren', at: [54, 19], text: [
        "Le docteur Alphonse a un stéthoscope en laine, et une montre dont il a retiré les aiguilles, parce qu'elles se frottaient.",
        "Je lui ai pris le pouls, le premier soir. Excellent. J'attends qu'elle se réveille pour le lui rendre.",
        "Il n'y a rien à soigner. Elle dort. C'est nous qui avons quelque chose."] },
      { name: "Jacinthe, onze ans, une dent en moins", art: 'bard', at: [20, 19], text: [
        "Jacinthe a de la buée sur le bout du nez. Elle vient de la fenêtre de la Chambre. Elle y va tous les jours, après la classe.",
        "C'est ma meilleure amie. On ne s'est jamais parlé. Enfin, si : moi. Je lui raconte la journée, contre le carreau. Elle écoute très bien.",
        "Je lui ai dit pour ma dent. Je lui ai dit pour le chat. Je lui ai dit des secrets. Elle n'en a répété aucun."] },
    ],
    rumors: {
      done: "Solange dort. Depuis trois jours. On passe à tour de rôle remonter la couverture. Personne ne veut laisser son tour.",
      lair: "Quelqu'un est entré dans son rêve avec de grosses semelles. Il paraît qu'elle a souri. Alphonse l'a noté, avec l'heure.",
      usual: "On dort bien, debout. On ne tombe pas, on est trop nombreux.",
    },
    master: {
      notice: ["Une salle vide, avec des matelas sur les murs. Quelqu'un a mordu dans l'un d'eux.", "\"SILENCE. Exercices : lundi, inspirer. Mardi, garder. Mercredi, garder encore.\"", "Rien n'est écrit pour le jeudi. La craie s'est cassée en appuyant."],
      keeper: { name: "Rosine, professeur de silence", text: ["Rosine respire par le nez. On sent que, derrière, il y a énormément de monde.", "J'enseigne à se taire. On croit que c'est du vide. C'est une bouilloire. Chaque tour où vous ne criez pas, cela monte d'un cran. Vous voyez où je veux en venir ?", "Un jour, il faudra bien que quelqu'un le pousse, ce cri. Moi, j'en ai un de douze ans, je n'ose plus tousser. Je vous montre comment on le garde. Et surtout, comment on le lâche."] },
    },
  },

  zone: {
    since: 10,
    size: [240, 176],
    entry: [5, 140],
    hamlet: [148, 59],

    parts: [
      { name: "La Chambre", levels: '118 à 119', box: [190, 1, 49, 60], ground: ['cloth1', 'moss', 'cloth1'], strokes: 5, growth: { kinds: ['willow'], thickets: 0.04, lone: 0.006 } },
      { name: "Les Dormeuses", levels: '115 à 118', box: [1, 1, 238, 86], ground: ['cloth2', 'moss', 'linen'], strokes: 7, growth: { kinds: ['willow', 'oak', 'willow'], thickets: 0.12, lone: 0.016 } },
      { name: "Les Trois Bruits", levels: '112 à 114', box: [100, 87, 139, 88], ground: ['grass', 'cloth2', 'sand'], strokes: 6, growth: { kinds: ['oak', 'birch'], thickets: 0.11, lone: 0.016 } },
      { name: "Les Pas feutrés", levels: '111 à 113', ground: ['grass', 'linen', 'cloth2'], strokes: 7, growth: { kinds: ['oak', 'birch', 'oak'], thickets: 0.1, lone: 0.014 } },
    ],

    // A brook that has been given moss to run on, so as not to babble.
    channels: [{ width: 2.6, points: [[238, 122], [214, 118], [196, 116], [176, 120], [158, 124], [150, 142], [152, 160], [148, 174]] }],
    ponds: [[60, 158, 6], [40, 124, 5], [70, 118, 5], [100, 160, 6], [216, 160, 7], [24, 66, 6], [58, 40, 5], [104, 34, 6], [168, 48, 5], [170, 80, 5], [222, 74, 6], [92, 74, 4]],
    fields: [[10, 152, 16, 12], [58, 142, 18, 9], [132, 96, 26, 8], [162, 150, 18, 12], [8, 8, 20, 14], [124, 34, 16, 12], [186, 66, 20, 6]],

    walls: [
      { box: [200, 12, 34, 34], floor: 'plank', gaps: [[210, 45, 14, 1]] },
    ],
    // A bolster laid right across the country, stuffed with whatever was too loud.
    ridges: [
      { width: 2.2, height: 1.1, points: [[2, 86], [30, 89], [62, 87], [92, 89], [106, 88]] },
      { width: 2.2, height: 1.1, points: [[130, 88], [152, 87], [180, 90], [210, 87], [237, 88]] },
      { width: 1.3, height: 0.6, points: [[30, 128], [44, 130], [56, 126]] },
      { width: 1.3, height: 0.6, points: [[92, 142], [106, 146], [120, 143]] },
      { width: 1.3, height: 0.7, points: [[182, 126], [200, 128]] },
      { width: 1.4, height: 0.7, points: [[56, 70], [78, 68]] },
      { width: 1.4, height: 0.7, points: [[124, 50], [138, 52]] },
      { width: 1.4, height: 0.8, points: [[160, 28], [170, 24], [182, 24]] },
    ],

    ways: [
      { width: 1.8, points: [[1, 140], [24, 140], [50, 136], [84, 132], [112, 128], [118, 108], [118, 88], [118, 72], [118, 62]] },
      { width: 1.2, points: [[24, 140], [28, 118], [20, 102], [36, 97]] },
      { width: 1.2, points: [[50, 136], [58, 116], [72, 104], [84, 98]] },
      { width: 1.2, points: [[50, 136], [46, 156], [32, 166]] },
      { width: 1.2, points: [[84, 132], [88, 152], [76, 166]] },
      { width: 1.3, points: [[118, 108], [146, 110], [176, 106], [204, 100], [224, 104], [237, 106]] },
      { width: 1.3, points: [[112, 128], [136, 134], [162, 134], [186, 144], [192, 154], [196, 154]] },
      { width: 1.1, points: [[176, 106], [174, 120], [162, 134]] },
      { width: 1.1, points: [[136, 134], [138, 154], [126, 166]] },
      { width: 1.1, points: [[186, 142], [212, 140], [226, 148]] },
      { width: 1.3, points: [[118, 62], [92, 56], [66, 58], [44, 48], [38, 32], [40, 24]] },
      { width: 1.1, points: [[66, 58], [58, 76], [40, 78]] },
      { width: 1.1, points: [[92, 56], [88, 38], [80, 20]] },
      { width: 1.1, points: [[44, 48], [24, 44], [14, 34]] },
      { width: 1.6, points: [[118, 62], [146, 60], [176, 62], [200, 64], [217, 62], [217, 46], [217, 33]] },
      { width: 1.2, points: [[146, 60], [150, 40], [146, 22], [130, 13]] },
      { width: 1.1, points: [[150, 40], [172, 36], [184, 18]] },
      { width: 1.1, points: [[176, 62], [184, 78], [206, 80]] },
      { width: 1.1, points: [[118, 62], [124, 78], [142, 78]] },
    ],

    monuments: [
      { model: 'softrug', flat: true, wide: 4, tall: 0.3, even: true, at: [[14, 140], [36, 138], [66, 134], [98, 130], [118, 98], [118, 80], [134, 61], [160, 61], [190, 63], [80, 56], [54, 53], [148, 134], [160, 108]] },
      { model: 'wrappedmill', blocks: [3, 2], wide: 5.6, tall: 8, even: true, at: [[196, 95]] },
      { model: 'giantbed', blocks: [5, 3], wide: 6.4, tall: 4.2, even: true, at: [[76, 48], [102, 66], [52, 62], [160, 70], [132, 40], [196, 56], [30, 30]] },
      { model: 'cribmobile', wide: 4, tall: 6.4, even: true, at: [[128, 57], [58, 48], [96, 46], [156, 46], [190, 72], [226, 66]] },
      { model: 'cradle', blocks: [3, 2], wide: 4, tall: 3.4, even: true, at: [[217, 20]] },
      { model: 'softscreen', blocks: [3, 1], wide: 3.8, tall: 3, even: true, at: [[205, 18], [229, 18], [205, 38], [229, 38]] },
      { model: 'nightlamp', wide: 1.6, tall: 3, even: true, at: [[208, 26], [226, 26], [211, 49], [223, 49], [112, 92], [124, 92], [12, 136], [44, 132], [142, 57], [154, 57]] },
      { model: 'sockbell', wide: 2, tall: 3.8, spread: [6, 94, 90, 74, 26, 0.7] },
      { model: 'sockbell', wide: 2, tall: 3.8, spread: [104, 94, 120, 74, 30, 0.6] },
      { model: 'pillowpile', blocks: [2, 1], wide: 3, tall: 2.4, spread: [6, 6, 180, 78, 17, 0.7] },
      { model: 'yarnballs', blocks: [2, 1], wide: 2.8, tall: 2.2, spread: [6, 94, 226, 76, 22, 0.55] },
      { model: 'bench', wide: 2.2, tall: 1.1, blocks: [2, 1], at: [[22, 136], [70, 130], [110, 58], [172, 58]] },
    ],

    clearings: [[217, 30, 11], [6, 140, 5], [118, 88, 6], [118, 62, 5], [148, 60, 4]],

    places: {
      relic: [80, 19], resources: [[35, 97], [126, 167], [40, 79]], lore: [[84, 97], [14, 33]],
      puzzle: [130, 12], stranger: [206, 81], supplies: [32, 167], foes: [[92, 130], [134, 62]], boss: [217, 32],
    },

    creatures: [
      { foe: 0, glyph: 'shade', at: [[36, 137, 111], [27, 122, 111], [54, 124, 112], [47, 150, 112], [70, 135, 111], [86, 146, 112], [80, 100, 113]] },
      { foe: 1, glyph: 'shade', at: [[128, 131, 112], [138, 148, 113], [140, 110, 113], [174, 114, 113], [196, 102, 114], [204, 140, 114]] },
      { foe: 2, glyph: 'shade', at: [[104, 60, 115], [80, 57, 115], [62, 68, 116], [52, 53, 116], [89, 42, 116], [130, 78, 116], [28, 45, 117]] },
      { foe: 3, glyph: 'shade', at: [[164, 62, 117], [149, 44, 117], [164, 38, 118], [181, 72, 118], [140, 18, 118], [198, 64, 118]] },
    ],

    camps: [
      { id: 'camp-door', at: [16, 144], name: "Un feu qui a promis de ne pas crépiter" },
      { id: 'camp-bolster', at: [122, 94], name: "La bouillotte d'Ignace" },
      { id: 'camp-window', at: [208, 60], name: "Les braises des veilleurs" },
    ],
    chests: [
      { id: 'chest-hanky', at: [76, 167], name: "Le Grand Mouchoir", loot: { tonic: 2 }, gold: 138 },
      { id: 'chest-drawer', at: [21, 102], name: "Un tiroir qui ne grince pas", loot: { elixir: 1 }, gold: 146 },
      { id: 'chest-hoof', at: [225, 103], name: "Quatre chaussons de cheval, presque neufs", loot: { tonic: 2 }, gold: 132 },
      { id: 'chest-toys', at: [227, 148], name: "Un tambour, dans trois édredons", loot: { elixir: 1 }, gold: 158 },
      { id: 'chest-dream', at: [143, 78], name: "Sous l'oreiller d'une dormeuse", loot: { elixir: 1 }, gold: 162 },
      { id: 'chest-knit', at: [184, 17], name: "Une malle de laine bleue", loot: { elixir: 1 }, gold: 170 },
    ],
    signs: [
      { id: 'sign-door', at: [10, 137], name: "Un écriteau, à hauteur de genou", text: ["\"ESSUYEZ VOS PIEDS. ENLEVEZ VOS CHAUSSURES. RESPIREZ PAR LE NEZ.\"", "Une main d'enfant a ajouté : \"si vous avez besoin de rire il y a un sac\"."] },
      { id: 'sign-shoes', at: [30, 136], name: "Un arbre à souliers", text: ["Des souliers pendent aux branches, par les lacets. Des centaines. On les a laissés en entrant, il y a douze ans, pour une nuit.", "Il y en a des petits. Ceux qui les portaient chaussent du quarante-deux."] },
      { id: 'noise-brook', at: [176, 117], name: "Le ruisseau, sous sa mousse", text: ["On lui a mis de la mousse sur chaque caillou. Il coule comme on descend un escalier la nuit.", "Mais il en reste un, au milieu, que l'on n'a pas pu atteindre. Cela fait : \"glou\". Un seul. Puis, longtemps après, encore : \"glou\"."] },
      { id: 'noise-mill', at: [194, 98], name: "Le moulin, dans son tricot", text: ["Les quatre ailes ont des manches. Elles tournent en se frottant l'une à l'autre, avec un bruit de couverture.", "Tout en haut, une girouette tourne encore sur son clou. \"Hii\", fait-elle, quand le vent vient de l'ouest. Personne n'a trouvé d'échelle assez silencieuse."] },
      { id: 'noise-frog', at: [138, 156], name: "Une très petite grenouille", text: ["Elle est grosse comme un ongle. Elle vous regarde. Elle gonfle.", "\"CÔA\", dit-elle. Tout le pays tressaille. On lui a expliqué, on lui a écrit, on lui a offert un étang ailleurs. Elle est née ici."] },
      { id: 'sign-bolster', at: [114, 93], name: "Une porte rembourrée, vue de près", text: ["\"PORTE À GRINCEMENT. Ne pas ouvrir.\"", "Elle a grincé une fois, la première année. On a entendu la petite se retourner, à une lieue. Personne n'y a plus touché."] },
      { id: 'mark-post', at: [213, 48], name: "Un montant de lit, couvert de traits", text: ["Des traits de crayon, avec des dates. Un par an. On mesure les enfants debout contre une porte. Celle-ci, on l'a mesurée couchée, avec un ruban, sans la toucher.", "Il y en a douze. Entre le cinquième et le sixième, un tout petit mot : \"Déjà.\""] },
      { id: 'mark-pane', at: [221, 48], name: "Une fenêtre, et de la buée", text: ["Le carreau est couvert de mots écrits au doigt. Ils s'effacent, on en remet. \"Aujourd'hui il a neigé.\" \"J'ai une dent qui bouge.\" \"Le chat a eu des petits, je t'en garde un.\"", "C'est écrit à l'envers, pour qu'on puisse le lire de l'intérieur."] },
      { id: 'mark-chair', at: [209, 50], name: "Une chaise, contre la porte", text: ["Le bois des pieds s'est enfoncé dans le plancher. Il y a une forme de dos dans le mur.", "Dessous, un panier. Des brassières, des gilets, des chaussettes. Un de chaque, dans toutes les tailles, de trois semaines à douze ans. Tout est plié. Rien n'a été porté."] },
      { id: 'sign-spoon', at: [172, 65], name: "Un sac de toile, solidement noué", text: ["\"SAC À RIRES. Usage collectif. Bien refermer.\"", "Il est très lourd. Il tressaute un peu. Vous ne défaites pas le nœud. Vous souriez quand même, c'est contagieux à travers."] },
    ],
    people: [
      { id: 'folk-colette', at: [20, 143], name: "Colette, piquée", text: "Ils ne font plus de bruit, alors on ne les entend plus venir. Avant, au moins, on était prévenu. On a voulu bien faire." },
      { id: 'folk-emilien', at: [66, 137], name: "Émilien, matelassier", text: "J'ai rembourré les murs, puis les arbres, puis ma femme. Elle a trouvé que j'allais trop loin. Elle me l'a dit tout bas. C'était pire." },
      { id: 'folk-raymond', at: [84, 135], name: "Raymond, qui va éternuer", text: "Cela fait... quatre ans. Il est... là. Tout en haut. Ne me... parlez pas... de poivre." },
      { id: 'folk-ignace', at: [122, 98], name: "Ignace, garde champêtre en chaussettes", text: "J'ai une porte qui grince, un pays de l'autre côté, et trente-deux paires de chaussettes. Je m'occupe surtout des chaussettes." },
      { id: 'folk-severine', at: [180, 143], name: "Séverine, herboriste du soir", text: "J'ai de quoi endormir un régiment. On ne me demande que cela, ici. Et la seule personne qui en aurait besoin n'en veut pas." },
      { id: 'folk-baptiste', at: [114, 65], name: "Baptiste, berger", text: "Les moutons, on les compte pour s'endormir. Alors on me les emprunte tous les soirs. Ils rentrent au matin, ils n'en peuvent plus d'avoir sauté." },
      { id: 'folk-irene', at: [180, 59], name: "Irène, cantatrice", text: "Je répète tous les jours. En dedans. J'ai un contre-ut magnifique, il paraît. C'est moi qui le dis, je suis la seule à l'avoir entendu." },
      { id: 'folk-madeleine', at: [220, 36], name: "Madeleine, douze ans, un doigt sur les lèvres", text: "Chut. Elle dort. Vous avez vu ? Elle a la bouche ouverte. Je ne savais pas qu'elle avait cette tête-là, quand elle n'a pas peur. Je reste un peu. C'est mon tour.", after: { finished: ['murmure.turn'] } },
      { id: 'folk-lead', at: [213, 36], name: "Le Sommeil, beaucoup plus léger", text: "Il tient maintenant dans un petit coussin, au pied du lit. Il soupire. Il a l'air de se demander s'il a mal fait. Vous lui dites que non. C'était beaucoup, voilà tout.", after: { slain: ['murmure.keep.foe'] }, gone: { finished: ['murmure.turn'] } },
    ],
    lights: [[217, 24], [208, 26], [226, 26], [142, 57], [154, 57]],

    // Towards the next region, once it is day.
    onward: { at: [236, 106], land: [233, 106], to: 'rebours', name: "Vers un pays que l'on quitte en arrivant (niveaux 119 à 127)", after: { slain: ['murmure.keep.foe'] } },
    barrier: { id: 'nightfall', y: 45, from: 210, to: 223, skin: 'nightfall', name: "Un reste de nuit", text: ["Il fait jour, ici. À un pas, il fait nuit : une nuit d'il y a douze ans, bien bordée, avec ses étoiles. Elle s'arrête net, comme un rideau.", "Vous poussez du doigt. Elle est tiède. Elle voudrait savoir ce que l'on a demandé, ce soir-là. Au nord, au bout du chemin des oreillers, on a oublié une table de nuit."] },
    passes: [{ id: 'softdoor', y: 88, from: 107, to: 129, after: 'lair.boss', skin: 'softdoor', name: "La porte capitonnée", text: ["Elle fait toute la largeur du chemin. Du cuir, des boutons, du crin. On y enfonce le bras jusqu'au coude.", "Elle n'est pas fermée à clé. Elle grince. C'est bien plus sûr."] }],
  },

  errands: [
    {
      id: 'murmure.chapter1', chapter: 1, share: 'chapter', town: 'murmure.town', giver: 'murmure.town.folk0', name: "Trois bruits",
      offer: ["Marius regarde à droite, à gauche, et il se penche. Il sent la laine et la craie.", "\"Il en reste trois\", souffle-t-il. \"Trois bruits, dans tout le pays, que l'on n'a pas réussi à faire taire. La maire est très contrariée. Moi, je dors la fenêtre ouverte.\"", "\"Je ne peux pas y aller. J'ai le pas lourd, et je crois que je répondrais. Il y en a un dans le ruisseau, un tout en haut du moulin, et un dans la mare du sud, qui est très impoli. Allez les écouter. Vous me raconterez. Vous me les raconterez bien ?\""],
      reminder: "Trois bruits à écouter dans les Trois Bruits, à l'est : le ruisseau, le moulin, et, au sud, quelqu'un de très petit.",
      complete: ["Vous faites le ruisseau. Vous faites la girouette. Pour la grenouille, vous gonflez les joues, et Marius se met les deux mains sur la bouche, les larmes aux yeux.", "\"Le matin, c'était moi\", dit-il. \"Je criais l'heure et le temps qu'il fait. On me jetait des chaussures. Et puis elle s'est endormie, et j'ai porté ma voix au Dépôt. On a tous porté quelque chose. Moi, il a fallu deux hommes.\"", "\"Je me disais : une nuit. Puis : quand elle aura un an, elle aura moins peur. À six ans, je ne savais plus quoi lui crier.\" Il range son ardoise. \"Allez la voir, s'il vous plaît. La porte est au nord. Et si vous trouvez une boîte à mon nom, ne l'ouvrez pas. Dites-moi juste si elle bouge encore.\""],
      after: "Marius s'entraîne à écrire plus gros. Il en est à des lettres de la taille d'une main. Il appuie si fort qu'il use une craie par mot.",
      needs: [
        { kind: 'event', event: 'read:murmure.noise-brook', label: "Ruisseau écouté" },
        { kind: 'event', event: 'read:murmure.noise-mill', label: "Moulin écouté" },
        { kind: 'event', event: 'read:murmure.noise-frog', label: "Grenouille écoutée" },
      ],
      reward: { gold: 222, xp: 20, item: 'tonic', count: 2 },
    },
    {
      id: 'murmure.chapter2', chapter: 2, share: 'chapter', requires: ['murmure.chapter1'], town: 'murmure.wild', giver: 'murmure.folk-ignace', name: "Une porte et son grincement",
      offer: ["Ignace pose un doigt sur la porte. Il le retire très vite, comme d'un chien.", "\"Elle n'est pas fermée\", dit-il. \"Elle grince. J'ai essayé l'huile, le savon, la conversation. C'est un grincement de famille, il vient du fond. Il faudrait le lui retirer. Il n'y a qu'un endroit où l'on garde les bruits que l'on retire.\"", "\"Le Dépôt. À l'est, au bout du chemin du sud. On y a tout mis, la première semaine : les cloches, les chiens, les assiettes. On a bien fermé. Mais tous ces bruits, serrés les uns contre les autres, cela finit par faire quelqu'un. Il vous faudra aussi une boîte vide. Et si vous voyez celle de Marius, il n'ose pas demander, mais il voudrait savoir.\""],
      reminder: "Le Dépôt des bruits s'ouvre à l'est, au bout du chemin du sud. Au fond, il y a de quoi faire taire une porte. Regarder aussi la boîte de Marius.",
      complete: ["Vous ouvrez une boîte vide au ras du gond. Le grincement hésite, il renifle, et il s'y couche. Ignace pousse la porte. Elle s'ouvre d'un côté à l'autre du chemin, sans rien dire du tout. Elle a l'air très étonnée.", "\"Et celle de Marius ?\" Vous dites qu'elle est grande comme une armoire. Qu'il y a écrit : \"VOIX, une. Grande.\" Et qu'elle ne bouge pas : elle attend, les deux mains contre le couvercle.", "\"Il y a autre chose, sur l'étiquette, au crayon\", dites-vous. \"À rendre à la petite.\" Ignace remet ses chaussettes, qu'il avait déjà. \"Douze ans\", dit-il. \"Avec une voix comme cela, et il n'a jamais demandé qu'on la lui rende à lui.\""],
      after: "Ignace garde le grincement dans une boîte à biscuits. Il l'ouvre une seconde, le soir, pour lui faire prendre l'air. Ils se sont habitués l'un à l'autre.",
      needs: [{ kind: 'event', event: 'read:murmure.lair.voix', label: "Boîte de Marius regardée" }, { kind: 'defeated', id: 'murmure.lair.boss', label: "Vacarme calmé" }],
      reward: { gold: 242, xp: 20, item: 'murmure.material', count: 3 },
    },
    {
      id: 'murmure.chapter3', chapter: 3, share: 'chapter', requires: ['murmure.chapter2'], town: 'murmure.hamlet', giver: 'murmure.hamlet.folk0', name: "Et Solange",
      offer: ["Solange lève les yeux sur vous. Elle met un moment à arriver jusqu'à votre visage.", "\"Vous n'avez pas fait grincer la porte\", dit-elle. \"C'est gentil.\" Elle finit son rang. \"Je ne suis pas entrée depuis longtemps, vous savez. Je reste devant. Quand on ouvre, il passe un courant d'air.\"", "\"Faites le tour, vous. Il y a le bois du lit, avec les traits. Il y a la fenêtre. Il y a ma chaise. Regardez-les pour moi. À force d'être tout contre, on ne voit plus rien. On entend, c'est tout.\""],
      reminder: "Trois choses à regarder devant la Chambre, tout au nord-est : le montant du lit, la fenêtre, et la chaise de Solange.",
      complete: ["Vous dites les douze traits. Vous dites la buée, les mots à l'envers. Vous dites le panier. Solange a cessé de tricoter. Cela fait un silence de plus, et l'on ne pensait pas qu'il restait de la place.", "\"J'ai fait toutes les tailles\", dit-elle. \"Au cas où elle se réveillerait pendant l'une d'elles.\" Elle regarde ce qu'elle a sur les aiguilles. Un gilet. Treize ans.", "\"J'avais demandé une nuit. J'étais fatiguée. Quand elle s'est endormie, j'ai pensé : je vais fermer les yeux. Puis j'ai pensé : et si elle s'arrête de respirer ?\" Elle vous regarde bien en face. \"Je ne les ai jamais fermés. On m'a donné le sommeil d'une petite fille, tout entier. J'ai oublié de demander le mien.\""],
      after: "Solange a défait le gilet de treize ans. Elle a dit qu'elle prendrait les mesures debout.",
      needs: [
        { kind: 'event', event: 'read:murmure.mark-post', label: "Montant du lit regardé" },
        { kind: 'event', event: 'read:murmure.mark-pane', label: "Fenêtre regardée" },
        { kind: 'event', event: 'read:murmure.mark-chair', label: "Chaise de Solange regardée" },
      ],
      reward: { gold: 262, xp: 20, item: 'elixir', count: 1 },
    },
    {
      id: 'murmure.chapter4', chapter: 4, share: 'chapter', requires: ['murmure.chapter3'], town: 'murmure.hamlet', giver: 'murmure.hamlet.folk1', name: "Demander à l'intéressée",
      offer: ["Alphonse plie son stéthoscope. \"On pourrait la réveiller\", dit-il. \"Médicalement, c'est très simple. On dit : debout.\"", "\"Seulement, elle est là-dedans depuis douze ans. Elle a peut-être des amis. Un métier. On ne tire pas les gens de chez eux sans frapper. Quelqu'un devrait lui demander si elle en a envie.\"", "\"Son rêve déborde un peu, au nord-ouest, après les Dormeuses. On voit l'entrée quand on cligne des yeux. Allez-y. Essuyez vos pieds. Et regardez bien ce qu'elle a fait des mots. On lui a tellement chuchoté dessus : cela doit être quelque part.\""],
      reminder: "Le rêve de Madeleine s'ouvre au nord-ouest, au bout des Dormeuses. Voir ce qu'elle a fait de tout ce qu'on lui a chuchoté, et trouver ce qui l'empêche de répondre.",
      complete: ["\"C'est de la neige\", dites-vous. \"Chaque mot que l'on a chuchoté près d'elle est tombé là. Elle les a tous ramassés. Elle en a fait une maison.\" Alphonse s'assied. Il n'y a pas de chaise. Il s'assied quand même.", "Vous dites qu'elle connaît tout le monde. Qu'elle sait pour la dent, et pour le chat. Qu'elle a dessiné son père en souris, parce qu'il a une toute petite voix. \"Marius ?\" dit Alphonse. \"En souris ?\"", "\"Il y avait quelqu'un devant la porte\", dites-vous. \"Très grand. Un doigt sur la bouche. Chaque fois qu'elle voulait répondre, il lui disait chut. C'était nous. C'était tous nos chuts, l'un sur l'autre.\" Alphonse regarde sa montre sans aiguilles. \"Il est l'heure\", dit-il. \"Allez chercher son père.\""],
      after: "Alphonse a remis les aiguilles à sa montre. Il l'approche de son oreille de temps en temps. Il trouve qu'elle a un très bon pouls.",
      needs: [{ kind: 'event', event: 'read:murmure.lair2.neige', label: "Neige de mots regardée" }, { kind: 'defeated', id: 'murmure.lair2.boss', label: "Grand Chut éconduit" }],
      reward: { gold: 282, xp: 20, item: 'elixir', count: 2 },
    },
    {
      id: 'murmure.turn', requires: ['murmure.chapter4'], town: 'murmure.town', giver: 'murmure.town.folk0', name: "Il fait jour",
      offer: ["Marius a posé une grande boîte devant lui. Il l'a portée tout seul, cette fois. Le couvercle se soulève un peu, et retombe.", "\"En souris\", répète-t-il. Il n'a pas l'air vexé. Il a l'air de quelqu'un à qui l'on vient de dire que sa maison brûle. \"Alors c'est à moi. C'est mon métier : je dis l'heure qu'il est.\"", "\"Mais il y a quelque chose d'assis sur le bord de son lit. Le sommeil de toute une nuit, sur douze ans, cela devient du plomb. Si je crie maintenant, elle ne pourra pas se lever. Allez le pousser. Doucement, il n'a rien fait de mal. Moi, je m'éclaircis la voix. Écartez-vous un peu.\""],
      reminder: "Le Sommeil de plomb est assis au bord du lit, dans la Chambre, derrière un reste de nuit. Il faut l'alléger.",
      complete: ["Marius est au pied du lit. Il ouvre la boîte. Il respire une fois. \"MADELEINE !\" crie-t-il. \"IL EST SEPT HEURES ! IL FAIT BEAU ! IL FAIT JOUR !\" Les vitres tremblent jusqu'à la mer. Bertrande sonne sans qu'on la touche. Tous les chiens répondent, et, très loin, Raymond éternue.", "La petite ouvre un œil. Elle a douze ans, et la marque de l'oreiller sur la joue. \"Papa\", dit-elle. \"Tu parles fort.\" Marius ne trouve plus un mot. \"C'est ma voix\", dit-il, tout bas. \"Elle est bien\", dit Madeleine. \"Remets-la.\"", "Dehors, tout le pays s'est mis à hurler de joie. Madeleine se lève, elle tangue un peu, et elle voit la chaise. Solange est dessus. Elle a la tête en arrière, la bouche ouverte, et le tricot par terre. Elle dort. Alors Madeleine va jusqu'à la porte, en chemise. Elle regarde tous ces gens. Elle met un doigt sur ses lèvres.", "\"Chut\", dit-elle. \"Maman dort.\""],
      after: "Marius crie l'heure tous les matins, sur la grand-place. On lui jette des chaussures. Il les ramasse, il pleure de bonheur, et il les rend. À midi, il baisse la voix devant une fenêtre, et il dit : \"Tout va bien.\" C'est la seule nouvelle qu'il chuchote encore.",
      needs: [{ kind: 'defeated', id: 'murmure.keep.foe', label: "Sommeil de plomb allégé" }],
      reward: { gold: 252, xp: 20, item: 'elixir', count: 1 },
    },
    {
      id: 'murmure.depths', town: 'murmure.town', giver: 'murmure.town.folk0', name: "Y a-t-il de l'écho ?",
      offer: ["Marius vous montre un escalier, derrière la mairie. Chaque marche a son petit tapis, avec son nom brodé.", "\"En bas, c'est là que l'on verse le silence en trop\", souffle-t-il. \"On en fait beaucoup plus que l'on n'en use. Il doit y en avoir des kilomètres.\"", "\"Je me demandais. S'il y a de l'écho. Vous diriez une chose, à voix normale, au fond. N'importe quoi. Votre nom. Et vous me diriez combien de temps il met à revenir.\""],
      reminder: "Terminer une expédition dans les profondeurs de Plus-Bas.",
      complete: ["\"Il est revenu sept fois\", dites-vous. Marius ferme les yeux.", "\"Sept\", dit-il. \"C'est une très belle salle. Le mien, sur la place, il faisait quatre, et il fallait un peu de vent.\" Il hésite. \"Vous avez dit quoi ?\" Vous le lui répétez, à l'oreille. Il hoche la tête, longtemps, comme on goûte un vin."],
      after: "Marius descend parfois tout en bas, avec une lanterne. Il ne crie pas. Il dit : \"Il fait jour\", à voix normale. Et il compte jusqu'à sept.",
      needs: [{ kind: 'event', event: 'rift:murmure', label: "Expédition de Plus-Bas terminée" }],
      reward: { gold: 210, xp: 20, item: 'murmure.material', count: 2 },
    },
    {
      id: 'murmure.pillows', town: 'murmure.wild', giver: 'murmure.folk-emilien', name: "Trop rembourrés",
      offer: ["Émilien a une plume sur la langue. Il n'ose pas la cracher.", "\"Je les ai faits trop fermes. On me disait : cela doit étouffer un cri. Alors j'ai bourré. Maintenant, ils cherchent des cris à étouffer. Il n'y en a plus. Ils prennent ce qu'ils trouvent.\"", "\"Il y en a un sur la grande route, un au nord de l'entrée, un vers la mare du sud. Tapez dedans. Des deux côtés, bien à plat. C'est comme cela que cela se remet. Moi, je ne peux pas : cela ferait paf.\""],
      reminder: "Trois oreillers de combat à remettre en forme : sur la grande route, sur le chemin du nord, et à l'entrée du chemin du sud.",
      complete: ["\"Paf ?\" demande Émilien. Vous confirmez : paf. Il se mord les lèvres.", "Il les regonfle, il les borde l'un contre l'autre. \"Un oreiller\", dit-il, \"ce n'est pas fait pour étouffer. C'est fait pour qu'on lui dise des choses.\" Il en prend un, il y met le visage. On n'entend rien. Quand il se relève, il va mieux."],
      after: "Émilien a organisé une bataille, le jour où l'on a pu. Trois heures. Il a neigé des plumes jusqu'au soir, et la maire a perdu un chausson.",
      needs: [{ kind: 'slain', ids: ['murmure.roam0-1', 'murmure.roam0-2', 'murmure.roam0-4'], label: "Oreillers remis en forme" }],
      reward: { gold: 200, xp: 20, item: 'tonic', count: 3 },
    },
    {
      id: 'murmure.mosquitoes', town: 'murmure.wild', giver: 'murmure.folk-colette', name: "Prévenir les gens",
      offer: ["Colette se gratte le coude, le genou, et une oreille. Elle le fait en silence, c'est très impressionnant.", "\"Un moustique, cela fait bzz. C'est horrible, on ne dort plus. On leur a mis des chaussettes. Maintenant, ils ne font plus bzz. Eh bien, c'est pire. On ne sait plus quand avoir peur, alors on a peur tout le temps.\"", "\"Il y en a trois gros, à l'est : au bord de la route, sur le chemin du sud, et dans les champs. Enlevez-leur la chaussette. Ils auront honte. Et rapportez-moi les chaussettes, elles sont à mon mari.\""],
      reminder: "Trois moustiques en chaussette, dans les Trois Bruits : au bord de la route, sur le chemin de la mare, et vers les champs du nord.",
      complete: ["\"Bzz\", fait quelque chose, au loin. Colette lève la tête. Elle sourit jusqu'aux oreilles, dont l'une est très enflée.", "\"Il est à gauche\", dit-elle. \"À vingt pas. Il s'éloigne.\" Elle s'assied, elle pose les mains sur ses genoux. \"Qu'est-ce que c'est reposant.\""],
      after: "Colette dort très bien, depuis. Elle a un moustique dans sa chambre. Quand il se tait, elle allume.",
      needs: [{ kind: 'slain', ids: ['murmure.roam1-1', 'murmure.roam1-2', 'murmure.roam1-3'], label: "Moustiques déchaussés" }],
      reward: { gold: 214, xp: 20, item: 'elixir', count: 1 },
    },
    {
      id: 'murmure.sneeze', town: 'murmure.wild', giver: 'murmure.folk-raymond', name: "À vos...",
      offer: ["Raymond a la tête un peu en arrière, les yeux mi-clos, et une main levée. Il est comme cela depuis quatre ans.", "\"Je l'ai... senti venir... un mardi\", dit-il. \"J'ai retenu. J'ai cru... qu'il partirait. Il a... grandi.\"", "\"Il existe... un mouchoir. Le Grand. Il était... au géomètre... du pays... il servait de tente. Quelqu'un l'a rangé... au sud. S'il est... assez épais... je pourrais peut-être... enfin... vous voyez.\""],
      reminder: "Le Grand Mouchoir est rangé tout au sud, au bout du chemin qui part près de Raymond.",
      complete: ["Vous dépliez le Grand Mouchoir. Il faut s'y prendre à deux, et reculer. Raymond le regarde comme on regarde la mer.", "Il y entre tout entier. On attend. Le mouchoir se gonfle, il se dégonfle. \"C'est parti\", dit une petite voix, là-dedans. Raymond ressort. Il a l'air effaré. \"Il est parti tout seul. En sens inverse. Je l'ai avalé.\"", "\"Ce n'est que partie remise\", dit-il. Il a le regard clair. Il parle d'une traite, il en a des frissons. \"Le jour où l'on pourra, vous l'entendrez. Où que vous soyez.\""],
      after: "Le jour où l'on a pu, Raymond a éternué. On a retrouvé le Grand Mouchoir sur un quai de gare, à un pays d'ici. Un chef de gare a cru que c'était quelqu'un qui disait au revoir.",
      needs: [{ kind: 'looted', id: 'murmure.chest-hanky', label: "Grand Mouchoir retrouvé" }],
      reward: { gold: 208, xp: 20 },
    },
    {
      id: 'murmure.tea', town: 'murmure.wild', giver: 'murmure.folk-severine', name: "Une tisane pour deux",
      offer: ["Séverine a des sachets plein son tablier. Elle en respire un, elle bâille, elle le remet.", "\"Tout le monde m'en demande pour la petite. Elle dort ! Moi, je pense à la mère. Elle est venue, il y a longtemps. Elle m'a dit : je n'ai besoin de rien, je veux seulement savoir si c'est dangereux, de ne pas dormir. J'ai demandé depuis quand. Elle a changé de sujet.\"", "\"Le tilleul d'ici ne fait pas dormir. Il fait que l'on veut bien. C'est différent. Quatre fleurs. J'en ferai deux tasses, pour qu'elle ne soit pas gênée de boire la sienne.\""],
      reminder: "Quatre Fleurs de tilleul : on en trouve au bout des petits chemins, et les créatures en portent.",
      complete: ["L'eau frémit. Séverine la fait taire d'un regard. Cela sent le mois de juin, à cinq heures.", "Elle porte le plateau elle-même. Elle revient sans la tasse. \"Elle ne l'a pas bue\", dit-elle. \"Elle la tenait. Elle a dit : tout à l'heure.\" Elle s'essuie les mains. \"C'est déjà bien. Avant, elle disait : non merci.\""],
      after: "Solange a bu sa tasse, le lendemain du jour où l'on a crié. Elle était froide depuis longtemps. Elle a dit que c'était la meilleure de sa vie, et elle s'est rendormie dessus.",
      needs: [{ kind: 'item', item: 'murmure.material', count: 4, take: true, label: "Quatre Fleurs de tilleul" }],
      reward: { gold: 272, xp: 20 },
    },
  ],
};
