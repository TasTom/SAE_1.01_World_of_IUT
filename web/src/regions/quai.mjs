// Le Long Au revoir: the fourth region of the land without a name. A girl of seventeen took
// the 8.12 to learn how bridges are built. Her father, the station master, had to blow the
// whistle, and asked for five minutes. That was twenty-six years ago. The train creeps on by
// a hand's width a day, and they are still waving to each other.
// Pure data, no code. Every field is explained in docs/REGION_FORMAT.md. Check with
//   node tools/check-region.mjs quai
import lair from '../lairs/quai.mjs';
import lair2 from '../lairs/quai2.mjs';

export default {
  lair, lair2,
  land: 'third',
  story: { id: 'quai', name: "Le Long Au revoir", town: "Sur-le-Quai", theme: 'quai', rank: 22, keeperArt: 'orren', bossArt: 'sentinel',
    places: ["Le Quai", "La Plaine aux valises", "Les Neuf Voitures", "La Tête du train"],
    keeper: "Raoul, sous-chef de gare", main: "Attention au départ", material: "Coquelicot de ballast", relic: "Un mouchoir plié en quatre",
    weapon: "Marteau du tapeur de roues", armor: "Cache-poussière de voyage", boss: "La Huit-Heures-Douze", foes: ["Valise qui mord", "Parapluie oublié", "Mouchoir qui n'en finit pas", "Contrôleur sans visage"],
    intro: "Le train de huit heures douze est à quai. Enfin, il l'était. Il avance d'une main par jour. On voit encore la dernière voiture, au bout du plat, quand il fait clair. Le chef de gare n'a pas sifflé. Il a dit : cinq minutes. J'étais son adjoint, j'avais quarante-cinq ans. J'en ai soixante et onze. Vous partez, vous, ou vous accompagnez quelqu'un ?",
    clue: "Dans une guérite vide, une petite horloge a gardé une voix d'homme, très polie, un peu enrouée. \"Pas plus, je vous promets. Je ne demande pas la lune.\" L'aiguille fait cinq petits bonds, et elle revient.",
    question: "Qu'a-t-il demandé ?", options: ["Que le train ne parte jamais", "Qu'elle change d'avis", "Cinq minutes"], answer: 2,
    lore: ["Constance avait dix-sept ans, une valise neuve, et une place près de la fenêtre. Elle partait apprendre à construire des ponts. Son père lui a dit de bien se couvrir. Il lui a dit de manger. Il lui a redit de se couvrir. Il n'a pas trouvé comment dire le reste. Il avait le sifflet dans la main, et c'était à lui de siffler.",
      "Il a levé les yeux vers la grande horloge. Dans le verre, quelqu'un de très poli a demandé : \"Il vous faudrait combien ?\" Edmond a répondu : \"Cinq minutes.\" L'aiguille s'est arrêtée, on ne peut plus aimablement. Cinq minutes après, la voix a redemandé. Elle redemande toutes les cinq minutes. Edmond n'a pas encore dit non."],
    stranger: "Une aiguille qui a dû choisir", dilemma: "C'est une aiguille de chemin de fer, avec son grand levier. À gauche, la voie va à la mer. À droite, elle va à la montagne. Un jour, un train est arrivé, et elle n'a pas su. Il est passé tout droit, par les champs. Depuis, elle reste entre les deux. Elle a très mal au dos.",
    choices: ["La pousser vers la mer", "La pousser vers la montagne"], aftermath: ["On sent le sel jusque dans la salle d'attente. Elle dit que la montagne devait être très belle aussi. Elle le dit en regardant la mer.", "Il a neigé un peu sur la voie de droite. Elle dit que la mer devait être très belle aussi. Elle le dit en regardant la montagne."],
    relief: "Il part tous les matins à huit heures douze. Il revient à dix-huit heures. Il y a du monde sur le quai, dans les deux sens, et des gens qui s'embrassent mal, trop vite, avec un sac dans chaque main. C'est moi qui siffle. J'ai attendu ce coup de sifflet toute ma carrière. Le premier, je l'ai raté : j'avais de l'eau dans le sifflet. Enfin, de l'eau." },

  // `load`: the foe hands over a suitcase; blows weigh less until the next guard puts it down.
  habits: {
    foes: [['attack', 'load', 'attack', 'heavy', 'attack'], ['load', 'attack', 'sunder', 'heavy'], ['attack', 'load', 'drain', 'attack', 'load', 'heavy'], ['load', 'attack', 'bind', 'load', 'gather', 'crush']],
    boss: ['attack', 'load', 'heavy', 'attack', 'load', 'gather', 'crush'],
  },

  look: {
    biome: {
      grass: [158, 176, 116], moss: [124, 150, 120], path: [222, 208, 184], paving: [206, 196, 184], rock: [150, 142, 144], wall: [198, 176, 156], soil: [126, 114, 112], wood: [156, 108, 78],
      water: [108, 150, 176], crystal: [186, 214, 236], glow: [255, 214, 140], metal: [150, 162, 180], wheat: [230, 200, 116], sand: [226, 206, 158],
      cloth1: [104, 130, 172], cloth2: [176, 184, 142], cloth3: [236, 192, 112], cloth4: [208, 78, 66], thread: [246, 238, 220], linen: [234, 226, 210], china: [244, 240, 232],
      leaf: [128, 160, 100], leaves: [[128, 164, 104], [168, 176, 96], [206, 172, 98]], trees: ['birch', 'oak', 'birch'], far: ['birch', 'oak', 'birch', 'bush'], low: 'bush', street: ['townhouse', 'cottage', 'townhouse'],
      scatter: [['tuft', 0.05], ['flowers', 0.03], ['bush', 0.004]], air: 'dust', mist: 0.22,
      set: { cloth: { strokes: 7, ground: ['cloth2', 'sand', 'grass'] }, things: [['track', -4, -4.6, { tall: 0.4, wide: 4 }], ['track', 0, -4.6, { tall: 0.4, wide: 4 }], ['track', 4, -4.6, { tall: 0.4, wide: 4 }], ['semaphore', -8.4, -5.6, { tall: 6, wide: 1.6 }], ['carriage', -2.2, -7.4, { tall: 4.2, wide: 8.6 }], ['stationclock', 4.6, -6.4, { tall: 5, wide: 1.8 }], ['luggage', 7.8, -5.8, { tall: 2.6, wide: 2.8 }], ['watertower', 11.4, -7.6, { tall: 6.4, wide: 3.4 }]] },
    },
    foes: [{ body: 'snapcase', tall: 1.5, tint: '#a86a3c', glow: '#ffd890' }, { body: 'brolly', tall: 2.2, tint: '#46587c', glow: '#ffe2a0' }, { body: 'waver', tall: 2.4, tint: '#f2eee4', glow: '#a8d4ff' }, { body: 'ticketman', tall: 2.4, tint: '#34466e', glow: '#ffcf70' }],
    boss: { body: 'locomotive', tall: 4.6, tint: '#3c4a5c', glow: '#ffb060', light: [0.9, 0.6, 0.34], emitter: 'spark' },
  },

  bestiary: {
    foes: [
      ["Elle a été faite, défaite, et refaite. À force, elle a pris un caractère. Elle ne supporte plus qu'on s'assoie dessus.", "Au deuxième temps, elle vous met un bagage dans les bras. Gardez ce tour-là : vous le refusez poliment.", "Feu"],
      ["On l'a laissé dans un filet, un jour de beau temps. Depuis, il ouvre à l'intérieur, exprès.", "Il commence toujours par vous charger. Si vous êtes encombré, gardez avant son coup lourd : vous lui rendez tout d'un coup.", "Terre"],
      ["Il a été agité si longtemps qu'il ne sait plus à qui. Il fait plusieurs mètres. Il est un peu humide à un bout.", "Deux bagages par ronde, et il boit l'aura entre les deux. Posez tout avant son coup lourd.", "Feu"],
      ["Une casquette, un uniforme, une pince. Entre la casquette et le col, rien. Il a déjà vu votre billet. Il voudrait le revoir.", "Il charge, il coud, il charge encore, puis il prend son élan. Gardez au quatrième temps, et frappez de toutes vos forces au cinquième.", "Air"],
    ],
    boss: ["Cent vingt tonnes, six roues motrices, et vingt-six ans de vapeur qu'elle retient par politesse. Elle voudrait juste souffler un bon coup.", "Elle vous donne deux bagages par ronde, et le second annonce son élan. Rendez-les-lui en gardant, puis frappez quand elle s'élance : c'est là qu'on la freine.", "Un coup de sifflet, un seul"],
  },

  delve: {
    theme: { ground: 'stonefloor', wall: 'slate', floor: 'linen', path: 'path', accent: 'gold', motif: 'crystal',
      names: ["Salle des pas perdus", "Couloir des correspondances", "Souterrain du quai B", "Guichet fermé", "Passage sous les voies", "Dernière marche"] },
    altar: ["Des pas perdus, rangés par paires. Certains sont tout petits. On voit que quelqu'un courait à côté.", "Un guichet, avec un hygiaphone. On parle dedans, et on s'entend soi-même, plus jeune, demander un aller simple."],
    trap: ["La dernière marche n'était pas la dernière.", "Une annonce éclate juste au-dessus de votre tête. On n'a pas compris un mot, et c'était important."],
    echo: ["\"Le train en provenance de...\" La voix cherche. Elle ne sait plus. Elle recommence.", "Quelqu'un court, au-dessus, avec des talons et une valise. Il s'arrête. Il ne court plus."],
  },

  town: {
    ground: 'cobble',
    halls: { floorColor: 'plank', wallColor: 'cloth1', accent: 'gold', litter: 'linen' },
    patches: [[13, 21, 9, 4, 'cloth2'], [50, 21, 10, 4, 'grass'], [24, 6, 6, 3.4, 'cloth3'], [57, 8, 5, 4, 'moss']],
    trees: [[3, 3, 'birch'], [3, 21, 'oak'], [59, 3, 'birch'], [60, 21, 'oak'], [37, 3, 'birch']],
    monuments: [
      { model: 'luggage', blocks: [2, 1], wide: 2.6, tall: 2.4, even: true, at: [[24, 8], [57, 22]] },
      { model: 'stationclock', wide: 1.5, tall: 4.4, even: true, at: [[40, 8]] },
      { model: 'luggage', blocks: [2, 1], wide: 2.4, tall: 1.8, even: true, at: [[36, 12]] },
      { model: 'semaphore', wide: 1.4, tall: 5, even: true, at: [[9, 20], [46, 23]] },
      { model: 'awning', blocks: [3, 1], wide: 4, tall: 3.4, even: true, at: [[56, 10]] },
      { model: 'bench', wide: 2, tall: 1, blocks: [2, 1], at: [[24, 22], [4, 10]] },
    ],
    folk: [
      { name: "Edmond, chef de gare", art: 'orren', at: [18, 17], text: [
        "Edmond a soixante-neuf ans, une casquette à galon, et un mouchoir. Il agite le mouchoir vers l'est. Il ne vous a pas entendu.",
        "Elle est à la fenêtre. Vous la voyez ? Le petit point blanc. Les premiers jours, on se tenait la main par la vitre. Après, le bout des doigts. Après, on a crié. Maintenant, on fait signe. On est très au point.",
        "Je sais siffler, vous savez. J'ai sifflé onze mille trains."] },
      { name: "Florentin, qui n'a posé son accordéon qu'une heure", art: 'bard', at: [54, 18], text: [
        "Florentin a une chaise pliante, un ticket de consigne, et les doigts qui jouent tout seuls sur ses genoux.",
        "Je l'ai laissé une heure, le temps de manger un morceau. C'était en juin. Ne me demandez pas quel juin.",
        "Le guichet ferme à midi. J'y vais tous les jours à midi cinq."] },
    ],
    inn: {
      notice: ["\"Buffet de la Gare. Le plat du jour est servi en vingt minutes. Vous avez le temps.\"", "Au mur, vingt-six calendriers, l'un sur l'autre. Celui du dessus est de cette année. Personne ne l'a ouvert.", "Une horloge avance de cinq minutes. Un petit carton dit : \"C'est exprès.\""],
      keeper: { name: "Paulette, du buffet de la gare", text: ["Paulette pose une assiette devant vous, puis une cloche dessus. \"Pour si vous devez courir.\"", "J'ai ouvert pour une semaine. Un train en retard, cela donne faim. Je n'ai jamais eu une table vide depuis. Je ne sais pas ce que je lui souhaite, à ce train.", "Chambres au-dessus des voies. On entend la locomotive respirer. Vous verrez, au bout d'un moment, on respire avec."] },
    },
    workshop: {
      notice: ["Des valises ouvertes, sur trois étages. On dirait une ville avec les fenêtres levées.", "\"Coins renforcés. Poignées remises. On ne demande pas ce qu'il y a dedans.\"", "Une petite valise d'enfant, dans la vitrine. Étiquette : \"Prête depuis longtemps.\""],
      keeper: { name: "Séverin, malletier", text: ["Séverin tire sur une couture, écoute, et tire encore. \"Elle dit la vérité, celle-ci.\"", "Une valise, on croit que c'est fait pour partir. C'est fait pour tenir. La moitié de celles que je répare n'ont jamais dépassé le quai.", "Trois coquelicots, pour la teinture, et je vous couds des coins en laiton. Aux épaules. C'est là que l'on se cogne en montant."],
        service: { kind: 'upgrade', stat: 'attack', amount: 4, item: 'quai.material', count: 3,
          label: "Faire remettre la poignée (+4 attaque) / 3 Coquelicots de ballast",
          hint: "Séverin peut refaire la poignée de votre arme, en cuir de valise, avec des coquelicots pour la teinture.",
          done: "Séverin tire sur la poignée, deux fois. \"Avec cela, on ne lâche pas. Même quand il faudrait.\"",
          result: "La poignée est rouge, et elle a déjà la forme de votre main. Attaque +4." } },
    },
    rumors: {
      done: "Il part à huit heures douze. À huit heures treize, il n'y a plus personne sur le quai, et c'est la première fois que l'on trouve cela normal.",
      choices: ["Le vent sent le sel, le matin. Quelqu'un a poussé l'aiguille vers la mer. On a sorti les seaux.", "Il fait plus frais, le soir. Quelqu'un a poussé l'aiguille vers la montagne. On a sorti les bonnets."],
      errand: "Sous la gare, il y a une salle des pas perdus. On y retrouve les siens, il paraît. Edmond n'aime pas que l'on y descende sans lumière.",
      finale: "L'aube est arrivée avec deux minutes d'avance. Le chef de gare lui a fait une remarque, puis il l'a embrassée.",
      usual: "Le train de huit heures douze est annoncé avec un léger retard. On vous remercie de votre patience. On vous remercie depuis vingt-six ans.",
    },
  },

  hamlet: {
    name: "Côté-Fenêtre", subtitle: "Neuf voitures, une seule rue", size: [84, 32], ground: 'plank',
    cloth: { check: 5, ground: ['cloth4', 'cloth3'] },
    arrive: [42, 26], exit: [42, 29], camp: [47, 21],
    rest: "On vous rabat une couchette. On vous prête un plaid qui gratte. Cela bouge un tout petit peu, si l'on fait très attention. Une main par jour.",
    patches: [[42, 6, 5, 2.4, 'linen'], [8, 25, 5, 3, 'cloth1'], [76, 25, 5, 3, 'cloth1']],
    ways: [{ width: 1.3, points: [[42, 29], [42, 17]] }, { width: 1.7, points: [[5, 17], [79, 17]] }],
    houses: [[12, 9, 'LOGIS'], [30, 9, 'GARDE-ROBE'], [58, 9, 'VOITURE-BAR']],
    monuments: [
      { model: 'compartment', blocks: [3, 1], wide: 3.8, tall: 3.2, even: true, at: [[6, 6], [25, 6], [52, 7], [72, 7], [79, 11]] },
      { model: 'compartment', blocks: [3, 1], wide: 3.8, tall: 3.2, even: true, at: [[12, 23], [22, 25], [32, 23], [54, 24], [64, 25], [73, 23]] },
      { model: 'luggage', blocks: [2, 1], wide: 2.6, tall: 2.2, even: true, at: [[6, 13], [44, 8], [27, 21], [69, 21]] },
      { model: 'hankyline', blocks: [3, 1], wide: 4, tall: 2.8, even: true, at: [[43, 4], [60, 5]] },
      { model: 'bench', wide: 2, tall: 1, blocks: [2, 1], at: [[36, 21], [51, 21]] },
    ],
    trees: [[3, 27, 'birch'], [79, 27, 'birch']],
    signs: [{ id: 'sign-rules', at: [45, 26], name: "Une plaque émaillée, dans les quatre langues du pays", text: ["\"Il est dangereux de se pencher au-dehors.\"", "Dessous, au crayon, d'une écriture de dix-sept ans : \"Mais on voit mieux.\""] }],
    folk: [
      { name: "Constance, place quatorze", art: 'mira', at: [30, 19], text: [
        "Constance a quarante-trois ans, une règle dans les cheveux, et un manteau posé sur le siège d'à côté. Elle agite un mouchoir vers l'ouest, sans regarder. Elle dessine de l'autre main.",
        "Je partais pour trois ans. J'ai appris toute seule, dans le train, avec les livres de la valise. Je sais faire quarante sortes de ponts. Je n'en ai jamais posé un.",
        "La place quinze ? C'est pris."] },
      { name: "Armand, mécanicien", art: 'orren', at: [54, 19], text: [
        "Armand a de la suie jusqu'aux coudes, et la main droite à moitié fermée, comme sur un levier.",
        "J'attends le coup de sifflet. J'ai la main dessus. Je dors avec la main dessus. Ma femme dit que je freine la nuit.",
        "On n'a pas le droit de partir sans. On a le droit de laisser glisser un peu. Une main par jour, ce n'est pas partir."] },
      { name: "Zoé, dix ans, née voiture six", art: 'bard', at: [20, 19], text: [
        "Zoé a dix ans. Elle marche en écartant les pieds, pour l'équilibre. Le sol ne bouge pas.",
        "Je suis née ici, entre deux gares. Sur mes papiers, il y a écrit : en voyage. Je connais tous les arbres. Il y en a un nouveau par mois.",
        "Il paraît qu'à l'arrivée il y a des gens qui vous attendent avec votre nom écrit sur un carton. C'est vrai, cela ?"] },
    ],
    rumors: {
      done: "On a rouvert les rideaux. Cela défile ! Zoé a eu mal au cœur, puis elle a demandé si l'on pouvait recommencer.",
      lair: "On a entendu une fanfare, cette nuit, par le tunnel. Elle jouait doucement. On aurait dit qu'elle rentrait chez elle.",
      usual: "On ne descend pas en marche. On n'est pas en marche. On ne descend pas quand même. Imaginez que ce soit le moment.",
    },
    master: {
      notice: ["Une rame de porte-bagages, vide, bien astiquée. On s'y pend par les mains, un peu, le matin.", "\"PRIÈRE DE MONTER TOUS ENSEMBLE.\"", "Une ardoise : \"Départ prévu\", et rien d'écrit après. Elle a été essuyée souvent."],
      keeper: { name: "Viviane, chef de train", text: ["Viviane tape dans ses mains. Trois voyageurs montent sur leur siège, par réflexe.", "Un convoi, cela ne part pas parce qu'il est fort. Cela part parce que tout le monde est prêt. Vous avez des techniques qui se reposent, là, assises sur leur valise. Vous croyez qu'elles ne servent à rien ?", "Quand elles sont toutes en train d'attendre, on crie une chose, et tout s'ébranle d'un coup. Je vous l'apprends. Je n'ai jamais pu la crier pour de vrai."] },
    },
  },

  zone: {
    since: 10,
    size: [240, 176],
    entry: [5, 96],
    hamlet: [154, 94],

    parts: [
      { name: "La Tête du train", levels: '110 à 111', box: [198, 62, 41, 62], ground: ['cloth2', 'moss', 'sand'], strokes: 5, growth: { kinds: ['birch'], thickets: 0.05, lone: 0.008 } },
      { name: "Les Neuf Voitures", levels: '107 à 110', box: [97, 1, 142, 174], ground: ['grass', 'cloth2', 'wheat'], strokes: 7, growth: { kinds: ['birch', 'oak', 'birch'], thickets: 0.12, lone: 0.016 } },
      { name: "La Plaine aux valises", levels: '104 à 106', box: [1, 1, 96, 68], ground: ['sand', 'cloth2', 'grass'], strokes: 6, growth: { kinds: ['birch', 'oak'], thickets: 0.09, lone: 0.014 } },
      { name: "Le Quai", levels: '103 à 105', ground: ['cloth2', 'moss', 'sand'], strokes: 7, growth: { kinds: ['birch', 'oak'], thickets: 0.11, lone: 0.016 } },
    ],

    ponds: [[74, 156, 6], [28, 74, 5], [132, 30, 6], [118, 150, 6], [214, 154, 7], [170, 132, 5], [84, 62, 4], [156, 160, 5]],
    fields: [[8, 26, 22, 14], [112, 60, 26, 12], [158, 56, 24, 12], [130, 116, 24, 10], [186, 104, 12, 8], [66, 112, 14, 8]],

    walls: [
      { box: [202, 72, 34, 34], floor: 'stonefloor', gaps: [[202, 87, 1, 3]] },
      // The platform, long enough for nine coaches.
      { box: [12, 79, 62, 7], floor: 'stonefloor', gaps: [[12, 79, 62, 7]] },
    ],
    // The embankment, and what the diggers left on each side of the line.
    ridges: [
      { width: 2.2, height: 0.9, points: [[96, 3], [97, 40], [96, 78], [96, 108], [98, 140], [96, 173]] },
      { width: 1.3, height: 0.6, points: [[36, 58], [62, 60], [76, 54]] },
      { width: 1.3, height: 0.6, points: [[34, 108], [56, 110], [72, 104]] },
      { width: 1.3, height: 0.7, points: [[112, 76], [146, 78]] },
      { width: 1.3, height: 0.7, points: [[158, 78], [188, 74]] },
      { width: 1.4, height: 0.8, points: [[112, 108], [140, 110]] },
      { width: 1.4, height: 0.8, points: [[164, 112], [186, 122]] },
      { width: 1.8, height: 1.5, points: [[204, 34], [212, 30], [220, 28], [228, 31], [236, 36]] },
      { width: 1.3, height: 0.6, points: [[24, 148], [48, 164]] },
    ],

    ways: [
      { width: 1.8, points: [[1, 96], [24, 96], [48, 94], [84, 92], [96, 92], [106, 94]] },
      { width: 1, points: [[88, 88], [104, 88]] },
      { width: 1.3, points: [[48, 94], [50, 76], [50, 60], [44, 40], [56, 24]] },
      { width: 1.1, points: [[56, 24], [56, 20]] },
      { width: 1.1, points: [[222, 134], [235, 134]] },
      { width: 1.1, points: [[44, 40], [24, 48], [18, 58]] },
      { width: 1.1, points: [[56, 24], [76, 18], [84, 12]] },
      { width: 1.2, points: [[50, 60], [70, 44], [84, 36]] },
      { width: 1.3, points: [[48, 94], [46, 116], [58, 134], [60, 148], [42, 156], [24, 158]] },
      { width: 1.1, points: [[46, 116], [26, 124], [14, 144]] },
      { width: 1.1, points: [[58, 134], [84, 124]] },
      { width: 1.6, points: [[106, 94], [130, 95], [154, 95], [190, 96], [198, 112], [214, 114], [214, 104], [214, 92]] },
      { width: 1.3, points: [[106, 94], [105, 72], [124, 50], [150, 46], [180, 46], [200, 52], [220, 44]] },
      { width: 1.1, points: [[220, 44], [220, 40]] },
      { width: 1.1, points: [[124, 50], [118, 28], [120, 18]] },
      { width: 1.1, points: [[180, 46], [184, 26], [198, 18]] },
      { width: 1.1, points: [[150, 46], [152, 64]] },
      { width: 1.1, points: [[200, 52], [194, 66], [180, 82], [174, 84]] },
      { width: 1.3, points: [[106, 94], [108, 118], [126, 136], [160, 144], [186, 146]] },
      { width: 1.1, points: [[186, 146], [208, 138], [222, 134]] },
      { width: 1.1, points: [[214, 114], [222, 134]] },
      { width: 1.1, points: [[126, 136], [132, 160]] },
      { width: 1.1, points: [[154, 95], [156, 122], [160, 144]] },
    ],

    monuments: [
      // The line, from the buffers to the shed, then the sidings. One walks on them.
      { model: 'track', flat: true, wide: 4, tall: 0.4, even: true, row: [[16, 88], [234, 88], 4] },
      { model: 'track', flat: true, wide: 4, tall: 0.4, even: true, row: [[16, 128], [76, 128], 4] },
      { model: 'track', flat: true, wide: 4, tall: 0.4, even: true, row: [[16, 138], [76, 138], 4] },
      { model: 'track', flat: true, wide: 4, tall: 0.4, even: true, row: [[204, 124], [236, 124], 4] },
      { model: 'bufferstop', blocks: [2, 3], wide: 2, tall: 1.8, even: true, at: [[13, 88], [13, 128], [13, 138], [80, 128], [80, 138]] },
      { model: 'carriage', blocks: [9, 3], wide: 9.6, tall: 4.4, even: true, at: [[114, 88], [124, 88], [134, 88], [144, 88], [154, 88], [164, 88], [174, 88], [184, 88], [194, 88]] },
      { model: 'tender', blocks: [5, 3], wide: 5, tall: 3.4, even: true, at: [[202, 88]] },
      { model: 'carriage', blocks: [9, 3], wide: 9.6, tall: 4.2, even: true, at: [[28, 128], [38, 138], [70, 138]] },
      { model: 'tender', blocks: [5, 3], wide: 5, tall: 3, even: true, at: [[36, 128]] },
      { model: 'awning', blocks: [4, 1], wide: 5.4, tall: 3.8, even: true, at: [[18, 81], [28, 81], [38, 81], [58, 81], [68, 81]] },
      { model: 'stationclock', wide: 1.8, tall: 5.2, even: true, at: [[23, 82], [63, 82], [100, 98]] },
      { model: 'watertower', blocks: [3, 2], wide: 3.8, tall: 7, even: true, at: [[84, 80], [66, 122], [108, 80], [196, 82], [232, 118]] },
      { model: 'hankyline', blocks: [3, 1], wide: 4.2, tall: 3, even: true, at: [[34, 92], [112, 98], [124, 99], [144, 99], [168, 99], [180, 100]] },
      { model: 'luggage', blocks: [2, 1], wide: 2.8, tall: 2.6, spread: [6, 6, 86, 60, 15, 0.8] },
      { model: 'luggage', blocks: [2, 1], wide: 2.6, tall: 2.2, spread: [8, 100, 84, 68, 25, 0.5] },
      { model: 'luggage', blocks: [2, 1], wide: 2.6, tall: 2.2, spread: [102, 8, 130, 160, 29, 0.5] },
      { model: 'semaphore', wide: 1.6, tall: 6.2, spread: [8, 8, 224, 160, 33, 0.6] },
      { model: 'awning', blocks: [4, 1], wide: 5, tall: 3.4, even: true, at: [[90, 100], [122, 104]] },
      { model: 'bench', wide: 2.2, tall: 1.1, blocks: [2, 1], at: [[25, 84], [43, 84], [61, 84], [118, 98], [160, 98]] },
      { model: 'luggage', blocks: [2, 1], wide: 2.6, tall: 2, even: true, at: [[206, 75], [232, 75], [206, 102], [231, 102]] },
      { model: 'watertower', blocks: [3, 2], wide: 3.4, tall: 6, even: true, at: [[226, 76]] },
    ],

    clearings: [[217, 90, 12], [6, 96, 5], [88, 94, 5], [106, 94, 5], [154, 96, 4]],

    places: {
      relic: [199, 17], resources: [[17, 59], [23, 159], [152, 65]], lore: [[85, 11], [120, 17]],
      puzzle: [187, 147], stranger: [223, 135], supplies: [13, 145], foes: [[60, 93], [110, 95]], boss: [214, 91],
    },

    creatures: [
      { foe: 0, glyph: 'shade', at: [[30, 95, 103], [50, 70, 103], [46, 112, 104], [46, 46, 104], [59, 142, 104], [24, 99, 103], [70, 90, 104]] },
      { foe: 1, glyph: 'shade', at: [[62, 50, 105], [36, 121, 105], [70, 20, 106], [72, 129, 106], [33, 44, 105], [50, 153, 105]] },
      { foe: 2, glyph: 'shade', at: [[105, 78, 107], [128, 95, 107], [136, 48, 108], [109, 112, 108], [144, 140, 108], [156, 112, 109]] },
      { foe: 3, glyph: 'shade', at: [[176, 95, 109], [168, 46, 109], [190, 48, 110], [174, 145, 110], [198, 141, 110], [206, 113, 111]] },
    ],

    camps: [
      { id: 'camp-quai', at: [44, 98], name: "Le poêle de la salle d'attente" },
      { id: 'camp-gate', at: [88, 97], name: "La marmite de Bernadette" },
      { id: 'camp-train', at: [148, 98], name: "Un feu au pied de la voiture cinq" },
    ],
    chests: [
      { id: 'chest-hat', at: [119, 30], name: "Un carton à chapeau, bien fermé", loot: { tonic: 2 }, gold: 128 },
      { id: 'chest-lunch', at: [85, 35], name: "Un casse-croûte pour la route", loot: { elixir: 1 }, gold: 136 },
      { id: 'chest-mail', at: [85, 123], name: "Un sac postal, en souffrance", loot: { tonic: 2 }, gold: 122 },
      { id: 'chest-toys', at: [133, 160], name: "Une malle de jouets de voyage", loot: { elixir: 1 }, gold: 148 },
      { id: 'chest-coal', at: [183, 27], name: "Sous le tas de charbon", loot: { elixir: 1 }, gold: 152 },
      { id: 'chest-cab', at: [228, 98], name: "Le coffre du mécanicien", loot: { elixir: 1 }, gold: 160 },
    ],
    signs: [
      { id: 'sign-door', at: [10, 93], name: "Un panneau d'affichage à lamelles", text: ["\"8 h 12. DÉPART. Voie A.\" Les lamelles tournent, cliquettent, et retombent sur la même chose.", "\"RETARD : 5 MIN.\""] },
      { id: 'sign-platform', at: [40, 90], name: "Une ligne jaune, au bord du quai", text: ["\"Ne pas dépasser.\" La peinture est usée à un seul endroit, de la largeur de deux semelles.", "Il s'est arrêté juste derrière, tous les jours. Il est très à cheval sur le règlement."] },
      { id: 'signal-1', at: [66, 89], name: "Le signal de la grande voie", text: ["Le bras est levé. La lampe est verte.", "Elle a brûlé si longtemps que le verre a coulé un peu, vers le bas, comme une larme de menthe. Il n'a jamais été rouge."] },
      { id: 'signal-2', at: [53, 42], name: "Le signal de la plaine", text: ["Vert. Une pie y a fait son nid, juste sur l'axe. Vingt-six printemps de brindilles.", "Si le bras avait bougé une seule fois, le nid serait tombé."] },
      { id: 'signal-3', at: [63, 139], name: "Le signal des voies de garage", text: ["Vert. Quelqu'un vient le nettoyer. Le chiffon est encore là, plié.", "Il y a une broderie dans le coin du chiffon : un E, une casquette."] },
      { id: 'sign-gate', at: [91, 95], name: "\"Un train peut en cacher un autre\"", text: ["Dessous, à la craie : \"Celui-ci n'a rien à cacher. On le voit depuis vingt-six ans.\"", "Et plus bas, d'une autre main : \"Raison de plus.\""] },
      { id: 'mark-basket', at: [109, 90], name: "Un panier, au bout d'une longue corde", text: ["La corde vient de la gare, posée tout droit entre les rails. Elle fait plusieurs centaines de mètres. On y a ajouté des bouts, de toutes les couleurs, un par saison.", "Dans le panier : un sandwich au fromage, encore tiède. Un mot : \"Couvre-toi.\" Dessous, neuf mille quatre cents autres mots, attachés par paquets de cent. Le même."] },
      { id: 'mark-seat', at: [134, 91], name: "Une vitre baissée, voiture trois", text: ["Un compartiment. Place quatorze : des crayons, une couverture, un creux. Place quinze : un manteau, plié, et une pancarte sur le manteau. \"C'EST PRIS.\"", "Le velours de la quatorze est usé jusqu'à la corde. Celui de la quinze est neuf. Personne ne s'y est jamais assis. Pas une seule fois, même debout, même par erreur."] },
      { id: 'mark-bridges', at: [174, 85], name: "Une vitre couverte de dessins", text: ["Du côté où l'on ne voit pas la gare, elle a dessiné des ponts, au savon, sur toute la fenêtre. En arc, en corde, à bascule. Un pour les oies.", "Ils sont tous très beaux, et tous pareils sur un point : il n'y a jamais personne au milieu. Il y a quelqu'un à chaque bout."] },
      { id: 'sign-steam', at: [218, 111], name: "Une plaque de cuivre, brûlante", text: ["\"8 h 12. Mise en service : il y a longtemps. Pression : trop.\"", "La remise a été construite autour d'elle, pour qu'elle n'ait pas froid en attendant. Elle n'a jamais eu froid. Elle a eu très, très chaud."] },
    ],
    people: [
      { id: 'folk-emile', at: [14, 100], name: "Émile, qui attend la correspondance", text: "Elle est à huit heures vingt. Je ne m'inquiète pas. Si le premier est en retard, le second l'est aussi. C'est comme cela que l'on garde espoir : on est deux." },
      { id: 'folk-maurice', at: [36, 99], name: "Maurice, porteur", text: "Je les pose, elles me suivent. Il y en a une qui m'a eu à la fesse. En trente ans de métier, je n'avais jamais été porté par un bagage." },
      { id: 'folk-ulysse', at: [55, 124], name: "Ulysse, trempé", text: "J'en ai eu trois. Trois ! Le premier dans le train de Bourg, le deuxième au café, le troisième chez une dame. Dès qu'il pleut, ils viennent me regarder." },
      { id: 'folk-gisele', at: [122, 47], name: "Gisèle, nu-tête", text: "Je l'avais acheté pour l'arrivée. Pas pour le voyage : pour l'arrivée. On ne me reconnaîtra jamais sans mon chapeau. On ne m'a pas vue depuis si longtemps." },
      { id: 'folk-bernadette', at: [86, 95], name: "Bernadette, garde-barrière", text: "Je l'ai baissée quand il est parti. Il n'a pas fini de passer. On ne lève pas une barrière sous le nez d'un train." },
      { id: 'folk-josephine', at: [136, 98], name: "Joséphine, un vase vide", text: "On m'attend, là-bas. Enfin, on m'attendait. Je voudrais arriver avec des fleurs. C'est idiot, c'est à eux d'en avoir. Mais au cas où ils n'y auraient pas pensé." },
      { id: 'folk-marcel', at: [172, 98], name: "Marcel, contrôleur, avec un visage", text: "Je suis le seul qui a gardé sa tête. J'ai demandé un billet, un jour, à quelqu'un qui pleurait. Il me l'a tendu. Je l'ai poinçonné. Les collègues, eux, ont préféré ne plus rien voir." },
      { id: 'folk-boarded', at: [210, 94], name: "Edmond, place quinze", text: "J'ai mis mon manteau dans le filet. Elle m'a donné la fenêtre. Je lui ai demandé s'il y en avait pour longtemps. Elle a dit : \"Trois ans, papa.\" J'ai pris un livre.", after: { finished: ['quai.turn'] } },
      { id: 'folk-engine', at: [211, 95], name: "La Huit-Heures-Douze, soulagée", text: "Elle a tout soufflé. Il y a de la buée sur vos lunettes, si vous en avez, et sur celles du voisin, sinon. Elle fait un tout petit bruit régulier. Elle est prête. Il manque juste le sifflet.", after: { slain: ['quai.keep.foe'] }, gone: { finished: ['quai.turn'] } },
    ],
    lights: [[214, 88], [134, 91], [174, 85], [63, 82], [23, 82]],

    // Towards the next region, once the train has whistled.
    onward: { at: [234, 134], land: [231, 134], to: 'murmure', name: "Vers un pays où l'on chuchote (niveaux 111 à 119)", after: { slain: ['quai.keep.foe'] } },
    barrier: { id: 'steam', y: 105, from: 204, to: 224, skin: 'steam', name: "Un mur de vapeur", text: ["De la vapeur, blanche, épaisse, retenue depuis vingt-six ans. Elle sort par la grande porte, elle tourne, elle rentre. On ne voit pas sa propre main.", "Il faudrait savoir ce qu'il a demandé, ce matin-là. Au sud, derrière les champs, il y a une guérite que l'on a oublié de fermer."] },
    passes: [{ id: 'crossing', x: 96, from: 80, to: 102, after: 'lair.boss', skin: 'crossing', name: "Une barrière de passage à niveau", text: ["Rouge, blanche, et baissée. Une petite cloche tinte sans se presser. Il n'y a rien à droite. À gauche, tout au bout, il y a un train qui n'a pas fini de passer.", "La manivelle n'est plus là. Quelqu'un l'a mise à la Consigne, au nord, pour ne pas la perdre."] }],
  },

  errands: [
    {
      id: 'quai.chapter1', chapter: 1, share: 'chapter', town: 'quai.town', giver: 'quai.town.folk0', name: "Le signal est rouge",
      offer: ["Edmond baisse son mouchoir. Il en prend un sec.", "\"Je ne peux pas siffler\", dit-il. \"Le signal est rouge. Un chef de gare ne siffle pas au rouge. C'est dans le règlement, page une.\" Il ne regarde pas les signaux en le disant. Il regarde ses souliers.", "\"Il y en a trois. Un sur la grande voie, un dans la plaine, au nord, un aux voies de garage, au sud. Vous pouvez vérifier. Prenez votre temps. Prenez-en beaucoup.\""],
      reminder: "Trois signaux à regarder : sur la grande voie, au nord dans la Plaine aux valises, et au sud vers les voies de garage.",
      complete: ["\"Vert\", dites-vous. \"Vert. Et vert.\" Edmond hoche la tête à chaque fois, comme on compte les marches d'un escalier que l'on connaît.", "\"C'est moi qui les nettoie\", dit-il enfin. \"J'ai dit : il est rouge. Le premier matin. J'ai une casquette, on m'a cru. Personne n'a levé la tête. Raoul, lui, l'a levée. Il n'a rien dit. Il est très bien élevé.\"", "Il replie le mouchoir en quatre. \"Je lui avais juste demandé de se couvrir. Ce n'est pas une chose que l'on dit en dernier. Allez la voir. La barrière est par là. Dites-lui que c'est rouge.\""],
      after: "Edmond nettoie les signaux le dimanche. Il a cessé de dire qu'ils étaient rouges. Il dit : \"On verra.\"",
      needs: [
        { kind: 'event', event: 'read:quai.signal-1', label: "Signal de la grande voie regardé" },
        { kind: 'event', event: 'read:quai.signal-2', label: "Signal de la plaine regardé" },
        { kind: 'event', event: 'read:quai.signal-3', label: "Signal des voies de garage regardé" },
      ],
      reward: { gold: 212, xp: 20, item: 'tonic', count: 2 },
    },
    {
      id: 'quai.chapter2', chapter: 2, share: 'chapter', requires: ['quai.chapter1'], town: 'quai.wild', giver: 'quai.folk-bernadette', name: "Le train n'a pas fini de passer",
      offer: ["Bernadette épluche des pommes de terre au pied de sa barrière. Il y a un tas d'épluchures très ancien, avec des pommes de terre qui ont repoussé dedans.", "\"J'ai baissé pour le huit heures douze. Le règlement dit : on relève quand le dernier wagon est passé. Il est passé il y a deux ans, remarquez. Mais la manivelle, je l'avais portée à la Consigne. Pour ne pas la perdre.\"", "\"C'est au nord. Un grand trou plein d'étagères. J'y suis retournée. Il y a quelque chose, là-dedans, qui a pris beaucoup de poids. Tout ce que l'on n'est jamais revenu chercher. Rapportez-moi ma manivelle. Et si vous voyez une valise brune, avec un galon, regardez l'étiquette. Moi, je n'ai pas osé.\""],
      reminder: "La Consigne s'ouvre au nord de la Plaine aux valises. La manivelle est tout au fond. Bernadette a parlé d'une valise brune, avec un galon.",
      complete: ["Bernadette tourne la manivelle. La barrière monte en grinçant. En haut, elle tremble un peu. Elle ne s'était jamais vue debout.", "\"Et la valise ?\" Vous lui dites : une chemise repassée, un rasoir, un guide des ponts. Et un billet, un aller, place quinze. Bernadette pose son couteau. \"Je me souviens du matin\", dit-elle. \"Il est arrivé avec. Il l'a déposée en disant : je la reprendrai dans cinq minutes.\"", "\"Il avait acheté sa place, cet imbécile\", dit Bernadette. \"Il voulait lui demander s'il pouvait venir. Il ne l'a pas demandé. Alors il l'a gardée.\" Elle essuie ses yeux avec une épluchure. \"Ne lui dites pas que je l'ai traité d'imbécile. Dites-le-lui un peu.\""],
      after: "Bernadette lève la barrière pour tout le monde, maintenant. Même quand elle est déjà levée. Elle dit qu'elle a des bras à rattraper.",
      needs: [{ kind: 'event', event: 'read:quai.lair.case', label: "Valise brune ouverte" }, { kind: 'defeated', id: 'quai.lair.boss', label: "Excédent de bagages allégé" }],
      reward: { gold: 232, xp: 20, item: 'quai.material', count: 3 },
    },
    {
      id: 'quai.chapter3', chapter: 3, share: 'chapter', requires: ['quai.chapter2'], town: 'quai.hamlet', giver: 'quai.hamlet.folk0', name: "C'est pris",
      offer: ["Constance vous écoute dire que le signal est rouge. Elle sourit. Elle continue son trait.", "\"Il est vert\", dit-elle. \"Je suis à la fenêtre, je le vois. Le deuxième jour, j'ai compris que c'était lui. J'aurais pu descendre et le lui dire. J'ai pensé : cela lui fait plaisir, on peut bien attendre un jour de plus.\"", "\"Faites le tour du train. Regardez le panier, tout derrière. Regardez ma fenêtre, du côté de la gare, puis l'autre, de l'autre côté. Vous me direz ce que l'on voit du dehors. Moi, je suis dedans depuis trop longtemps.\""],
      reminder: "Trois choses à regarder autour du train : le panier au bout de sa corde, derrière la dernière voiture, la vitre de la voiture trois, et la vitre aux dessins, de l'autre côté.",
      complete: ["Vous dites les neuf mille quatre cents mots. Vous dites le velours tout neuf. Vous dites les ponts, avec quelqu'un à chaque bout.", "\"Il n'est pas venu s'asseoir\", dit Constance. \"J'ai gardé la place tous les jours. J'ai dit non à une dame enceinte. Zoé est née par terre, dans le couloir, parce que j'avais mis un manteau.\"", "\"On s'est fait signe pendant vingt-six ans. Et on ne s'est rien dit. Si j'avais crié : monte, il serait monté. J'attendais qu'il le demande.\" Vous lui parlez alors de la valise brune, et du billet. Elle ne dit rien. Elle pose son crayon. C'est la première fois que vous voyez ses deux mains vides."],
      after: "Constance a dessiné un pont de plus. Il y a quelqu'un au milieu. Il a une casquette, et il est très mal dessiné : elle avait les yeux mouillés.",
      needs: [
        { kind: 'event', event: 'read:quai.mark-basket', label: "Panier au bout de la corde regardé" },
        { kind: 'event', event: 'read:quai.mark-seat', label: "Place quinze regardée" },
        { kind: 'event', event: 'read:quai.mark-bridges', label: "Vitre aux ponts regardée" },
      ],
      reward: { gold: 252, xp: 20, item: 'elixir', count: 1 },
    },
    {
      id: 'quai.chapter4', chapter: 4, share: 'chapter', requires: ['quai.chapter3'], town: 'quai.hamlet', giver: 'quai.hamlet.folk1', name: "Quelqu'un à l'arrivée",
      offer: ["Armand regarde sa main. Il essaie de l'ouvrir. Elle se referme.", "\"Admettons qu'il siffle. Admettons que je pousse. On passe le tunnel, on arrive. Et là ? On devait nous attendre à midi. Il y avait une fanfare de prévue. Cela fait vingt-six ans. Moi, je ne suis pas sûr de vouloir voir un quai vide.\"", "\"Le Tunnel est au nord-est. Allez au bout, à pied. Regardez s'il reste quelqu'un. S'il n'y a personne, ne me le dites pas tout de suite. Dites-moi d'abord autre chose.\""],
      reminder: "Le Tunnel s'ouvre au nord-est. Au bout, il y a peut-être encore quelqu'un : trouver la date sur la banderole, puis le Comité d'accueil.",
      complete: ["\"Il fait beau, de l'autre côté\", dites-vous d'abord. Armand devient très pâle.", "Alors vous dites la banderole : \"Bienvenue\", et la date dessous. Celle d'aujourd'hui. Il y a neuf mille quatre cents dates, collées l'une sur l'autre, épaisses comme un oreiller. Et tous les matins, à onze heures et demie, on met les fleurs dans l'eau et on accorde le tuba.", "\"Tous les matins\", dit Armand. Il regarde encore sa main. Les doigts s'ouvrent, l'un après l'autre. \"On les a fait attendre\", dit-il. \"Eux aussi.\" Puis il remet son mouchoir autour du cou. \"Allez chercher le vieux. Je mets du charbon.\""],
      after: "Armand salue la fanfare d'un petit coup de vapeur, tous les jours, à midi. Il l'a réglé en si bémol, à la demande du tuba.",
      needs: [{ kind: 'event', event: 'read:quai.lair2.date', label: "Date de la banderole lue" }, { kind: 'defeated', id: 'quai.lair2.boss', label: "Comité d'accueil rassuré" }],
      reward: { gold: 272, xp: 20, item: 'elixir', count: 2 },
    },
    {
      id: 'quai.turn', requires: ['quai.chapter4'], town: 'quai.town', giver: 'quai.town.folk0', name: "Huit heures douze",
      offer: ["Edmond est debout derrière la ligne jaune. Il a vu la fumée. Elle n'avait pas cette couleur-là, d'habitude.", "\"On m'a demandé si je voulais encore cinq minutes\", dit-il. \"À l'instant. Dans l'horloge. J'ai ouvert la bouche. J'ai pensé à la valise. J'ai dit : non merci, cela ira.\" Il a l'air de quelqu'un qui vient de sauter d'un mur.", "\"Mais la machine n'en peut plus. Elle retient sa vapeur depuis vingt-six ans. Si l'on siffle maintenant, elle saute. Il faut la faire souffler d'abord. Allez-y. Moi, je cherche mon sifflet. Je l'ai dans la main. Je le cherche quand même.\""],
      reminder: "La Huit-Heures-Douze retient sa vapeur dans sa remise, tout à l'est, derrière un mur blanc. Il faut la faire souffler.",
      complete: ["Le train est revenu en marche arrière, tout doucement, jusqu'au bord du quai. Constance est à la fenêtre. Ils se regardent. De près, ils n'ont pas l'habitude : ils ont encore chacun le mouchoir levé. \"Tu es couverte ?\" dit Edmond.", "Il porte le sifflet à sa bouche. Rien ne sort. Alors il se tourne vers Raoul, qui attend depuis vingt-six ans, un pas derrière, et il le lui met dans la main. \"C'est à vous, chef\", dit Edmond. Il prend la valise brune. Il monte. Il s'arrête devant la place quinze. \"C'est pris ?\" demande-t-il. \"Oui\", dit Constance, et elle enlève le manteau.", "Il est huit heures douze. Raoul siffle. C'est faux, mouillé, magnifique, et beaucoup trop long. Le train part. Il part vraiment. Sur le quai, tout le monde agite un mouchoir pendant une minute à peu près. Puis on les range, et l'on va prendre un café, parce que c'est ainsi que cela se passe, normalement, un départ."],
      after: "Edmond est rentré par le dix-huit heures. Il a mangé là-bas. Il s'était mal couvert. Il repart demain. Il dit que l'on apprend des choses très intéressantes sur les ponts, et surtout qu'il faut deux bords.",
      needs: [{ kind: 'defeated', id: 'quai.keep.foe', label: "Huit-Heures-Douze soulagée" }],
      reward: { gold: 242, xp: 20, item: 'elixir', count: 1 },
    },
    {
      id: 'quai.depths', town: 'quai.town', giver: 'quai.town.folk0', name: "Les pas perdus",
      offer: ["Edmond vous montre une trappe, au bout du quai. \"Salle des pas perdus\", dit la plaque.", "\"On marche beaucoup, dans une gare. En rond, surtout. Tous ces pas-là, il faut bien qu'ils tombent quelque part. Les miens font un trou, là où je me tiens. Ils sont passés à travers.\"", "\"J'aimerais savoir combien j'en ai fait. Descendez. Si vous reconnaissez les miens, ils sont en quarante-deux, et ils n'avancent pas.\""],
      reminder: "Terminer une expédition dans les profondeurs de Sur-le-Quai.",
      complete: ["\"Il y en a assez pour faire onze fois le tour du pays\", dites-vous. Edmond siffle entre ses dents. Cela, il sait encore le faire.", "\"Onze fois\", dit-il. \"J'aurais pu y aller à pied.\" Il regarde vers l'est. \"Elle était à quarante mètres, la première année.\""],
      after: "Edmond a demandé que l'on rebouche le trou, sur le quai. On a mis une petite plaque de verre. On voit ses pas, dessous. Ils sont très bien rangés.",
      needs: [{ kind: 'event', event: 'rift:quai', label: "Expédition de Sur-le-Quai terminée" }],
      reward: { gold: 200, xp: 20, item: 'quai.material', count: 2 },
    },
    {
      id: 'quai.cases', town: 'quai.wild', giver: 'quai.folk-maurice', name: "Bagages accompagnés",
      offer: ["Maurice est assis sur une valise. Elle grogne. Il se relève.", "\"Il y en a trois qui font la loi. Une sur la route, une au nord de la grande voie, une au sud. Elles attrapent les gens par la manche et elles ne lâchent plus. Elles ont vu partir trop de monde sans elles, je les comprends.\"", "\"Bouclez-les. La sangle dans la boucle, un genou dessus, et l'on parle gentiment. C'est comme cela que l'on fait. Avec les gens aussi, remarquez.\""],
      reminder: "Trois valises à boucler : sur la grande route, au nord de la grande voie, et au départ du chemin du sud.",
      complete: ["\"Les trois ?\" Maurice les aligne contre le mur. Il leur gratte la poignée. Elles se laissent faire.", "\"Vous savez ce qu'il y a dedans ? Rien. Les vides sont les pires. Une valise pleine sait où elle va.\" Il ouvre la plus petite, et il y met son sandwich. Elle se calme tout de suite."],
      after: "Maurice a mis quelque chose dans chaque valise vide : un caillou, une carte postale, une pomme. Elles dorment au pied de son lit.",
      needs: [{ kind: 'slain', ids: ['quai.roam0-1', 'quai.roam0-2', 'quai.roam0-3'], label: "Valises bouclées" }],
      reward: { gold: 190, xp: 20, item: 'tonic', count: 3 },
    },
    {
      id: 'quai.umbrellas', town: 'quai.wild', giver: 'quai.folk-ulysse', name: "Ils viennent me regarder",
      offer: ["Il fait grand soleil. Ulysse est trempé. Il y a un nuage, tout petit, juste au-dessus de lui.", "\"Je les ai oubliés. Voilà. C'est dit. J'étais pressé, ou distrait, ou il ne pleuvait plus. On ne pense à son parapluie que quand il pleut. Ils l'ont remarqué.\"", "\"Il y en a un dans la plaine, un vers les voies de garage, un tout au nord. Ils tournent. Refermez-les. Doucement, si vous pouvez. Le deuxième était un cadeau.\""],
      reminder: "Trois parapluies à refermer : dans la Plaine aux valises, près des voies de garage, et sur le chemin du nord.",
      complete: ["Vous les lui tendez tous les trois. Il ne sait pas lequel prendre. Il prend le deuxième.", "Il l'ouvre. La pluie s'arrête aussitôt, partout, comme si elle n'avait attendu que cela. Ulysse reste dessous un bon moment, au sec, au soleil. \"Il fait beau, là-dessous\", dit-il."],
      after: "Ulysse se promène avec trois parapluies ouverts. On ne voit plus Ulysse. On dit : tiens, voilà un beau temps qui passe.",
      needs: [{ kind: 'slain', ids: ['quai.roam1-1', 'quai.roam1-2', 'quai.roam1-3'], label: "Parapluies refermés" }],
      reward: { gold: 204, xp: 20, item: 'elixir', count: 1 },
    },
    {
      id: 'quai.hat', town: 'quai.wild', giver: 'quai.folk-gisele', name: "Pour l'arrivée",
      offer: ["Gisèle a une main sur la tête, pour retenir un chapeau qui n'y est pas.", "\"Je l'ai fait descendre de la voiture deux, une nuit, pour l'aérer. Un coup de vent. Il est parti vers le nord, avec son carton. Je n'ai pas couru : le train allait partir.\"", "\"Je l'ai choisi il y a vingt-six ans, avec une plume. On m'a dit : je serai sous l'horloge, je chercherai la plume. Vous comprenez que je ne peux pas arriver sans.\""],
      reminder: "Le carton à chapeau s'est envolé vers le nord, dans les Neuf Voitures, avant la mare.",
      complete: ["Elle l'ouvre. La plume est mitée, le ruban a passé, et un mulot a mangé un bord. Gisèle le pose sur ses cheveux blancs. Elle l'incline un peu.", "\"Il est démodé\", dit-elle. Elle se regarde dans la vitre. \"Moi aussi. Tant mieux. On ira ensemble.\" Puis, plus bas : \"Il ne cherchera peut-être plus une plume. Mais moi, je saurai que j'en ai une.\""],
      after: "Gisèle a pris le premier train. Sous l'horloge, il y avait un vieux monsieur, avec une plume à son chapeau. Il s'était dit : au cas où elle aurait perdu la sienne.",
      needs: [{ kind: 'looted', id: 'quai.chest-hat', label: "Carton à chapeau retrouvé" }],
      reward: { gold: 198, xp: 20 },
    },
    {
      id: 'quai.bouquet', town: 'quai.wild', giver: 'quai.folk-josephine', name: "Au cas où",
      offer: ["Joséphine tient un vase vide à deux mains, comme on tient un volant.", "\"Je l'ai rempli tous les printemps. Cela fane avant l'été. J'ai compris que je m'y prenais mal : il faut une fleur qui a l'habitude des trains.\"", "\"Il y a des coquelicots qui poussent dans le ballast, entre les cailloux, là où rien ne pousse. Quatre. Ils sont laids quand on les cueille, et ils se redressent quand on les oublie. C'est ce qu'il me faut.\""],
      reminder: "Quatre Coquelicots de ballast : on en trouve au bout des petits chemins, et les créatures en portent.",
      complete: ["Elle les met dans le vase. Ils penchent tous du même côté : vers l'est.", "\"Ils savent où l'on va\", dit Joséphine. Elle en retire un, le plus petit, et elle vous le tend. \"Celui-là, c'est pour vous. Au cas où il n'y aurait personne à votre arrivée. On en a toujours une à soi, comme cela.\""],
      after: "Joséphine est arrivée avec des fleurs. On l'attendait avec des fleurs. Ils se sont retrouvés les bras pris, tous les deux, à ne pas savoir comment s'embrasser.",
      needs: [{ kind: 'item', item: 'quai.material', count: 4, take: true, label: "Quatre Coquelicots de ballast" }],
      reward: { gold: 262, xp: 20 },
    },
  ],
};
