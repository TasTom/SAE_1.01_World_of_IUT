// La Mer partie: a whole region in one file, village included. Pure data,
// no code. Every field is explained in docs/REGION_FORMAT.md. Check with
//   node tools/check-region.mjs reef
import lair from '../lairs/reef.mjs';

export default {
  lair,
  story: { id: 'reef', name: "La Mer partie", town: "Basse-Attente", theme: 'reef', rank: 14, keeperArt: 'nelle', bossArt: 'colossus',
    places: ["Le Quai sans eau", "Le Jardin de corail", "La Fosse claire", "Le Lit de la marée"],
    keeper: "Marjolaine, gardienne du quai sec", main: "Le retour de la marée", material: "Branche de corail", relic: "Une goutte de la première mer",
    weapon: "Harpon de nacre", armor: "Cotte d'écailles roses", boss: "Le Crabe-chapelle", foes: ["Crabe des mâts", "Noyé au sec"],
    intro: "La mer est partie un mardi, sans claquer la porte. Les bateaux sont restés debout, les filets aussi, et Marjolaine note chaque matin : \"toujours pas\". Un très gros crabe s'est installé dans le lit de la marée. Depuis, elle n'ose plus rentrer.",
    clue: "La mer n'est pas dans le coquillage qui gronde. Elle est dans celui qui attend votre réponse.",
    question: "Quel coquillage porter à l'oreille ?", options: ["Celui qui gronde", "Celui qui chante", "Celui qui se tait"], answer: 2,
    lore: ["On lui jetait tout : les ancres, les disputes, les cendres. Un jour elle a eu le ventre plein, et elle est allée marcher un peu.",
      "Le crabe a trouvé une chapelle engloutie et l'a mise sur son dos, pour avoir moins peur. À présent il se croit église, et il attend qu'on lui parle bas."],
    stranger: "Un capitaine qui n'a pas levé l'ancre", dilemma: "Son équipage dort à bord depuis onze ans, prêt à partir au premier flot. Les enfants des matelots grandissent à quai. Faut-il donner congé à l'équipage, ou garder le navire prêt ?",
    choices: ["Donner congé à l'équipage", "Garder le navire prêt"], aftermath: ["Onze matelots ont appris onze métiers. Le capitaine arrose des tomates sur le pont, et il salue quand on passe.", "Ils répètent la manœuvre chaque soir. Les enfants la connaissent par cœur, et la font mieux."],
    relief: "Le corail craque doucement en séchant. De loin, on dirait des applaudissements très polis." },

  look: {
    biome: {
      grass: [96, 128, 116], moss: [84, 118, 118], sand: [204, 170, 148], path: [222, 196, 164], paving: [176, 150, 146], rock: [142, 108, 124], wall: [190, 152, 152], soil: [150, 118, 112], wood: [128, 92, 70],
      water: [18, 116, 138], crystal: [150, 110, 214], glow: [110, 232, 220], bone: [238, 218, 204],
      pink: [236, 104, 122], orange: [240, 146, 76], violet: [146, 100, 202], teal: [64, 186, 178],
      corals: [[236, 104, 122], [240, 146, 76], [146, 100, 202], [64, 186, 178], [226, 84, 96], [238, 190, 96]],
      trees: ['coral', 'coral', 'rock'], far: ['coral', 'rock', 'coral', 'coral'], low: 'coral',
      scatter: [['coral', 0.028], ['conch', 0.01], ['rock', 0.012], ['tuft', 0.012]], air: 'bubbles', mist: 0.24,
    },
    foes: [{ body: 'wreckcrab', tall: 1.5, tint: '#e06a4a', glow: '#ffe090' }, { model: 'skeleton', tall: 2.1, tint: '#7ad0c8' }],
    boss: { body: 'wreckcrab', tall: 4, tint: '#d85a6a', glow: '#8affea', light: [0.7, 1.7, 1.6], emitter: 'spark' },
  },

  bestiary: {
    foes: [
      ["Il vit en haut des mâts, faute de mieux. La vue l'a rendu prétentieux.", "Il pince, puis serre ; frappez avant que la seconde pince ne se ferme.", "Lame"],
      ["Il s'est noyé il y a longtemps. Sans eau autour, il ne sait plus quoi en penser.", "Il draine la chaleur ; gardez de la braise pour lui en couper l'envie.", "Feu"],
    ],
    boss: ["Il porte une chapelle, son autel et sa cloche. La cloche sonne quand il a peur.", "Sa carapace use les lames ; brisez le rythme quand la cloche se tait.", "Chuchoter"],
  },

  delve: {
    theme: { ground: 'sand', wall: 'stone', floor: 'sand', path: 'cobble', accent: 'magic', motif: 'echo',
      names: ["Trou d'eau vide", "Cale retournée", "Salle des coquilles", "Réserve de sel", "Grotte aux perles", "Le dernier fond"] },
    altar: ["Une huître grande comme un lit est ouverte. Dedans, un creux rond, tiède.", "Elle se referme à demi quand vous approchez, comme on plisse les yeux."],
    trap: ["Des oursins secs couvrent le sol, piquants en l'air, rangés avec beaucoup de soin.", "Quelqu'un les a tournés un par un. C'est presque un compliment."],
    echo: ["Une ligne d'eau est tracée sur le mur, très haut au-dessus de votre tête.", "\"Ici, le lundi.\" Et tout en bas, au ras du sol : \"Ici, le mardi.\""],
  },

  town: {
    ground: 'sand',
    halls: { floorColor: 'plank', wallColor: 'wood', accent: 'crystal', litter: 'sand' },
    patches: [[14, 20, 9, 3.5, 'moss'], [49, 21, 10, 3, 'moss'], [24, 7, 5, 3, 'moss'], [57, 9, 4, 3, 'moss'], [40, 21, 4, 2, 'wood']],
    trees: [[3, 3, 'coral'], [3, 21, 'coral'], [59, 3, 'rock'], [60, 21, 'coral'], [37, 3, 'coral'], [25, 22, 'coral'], [21, 4, 'rock']],
    monuments: [
      { model: 'conch', paint: 'bone', blocks: [2, 2], wide: 2.6, tall: 1.8, at: [[4, 10], [58, 12]] },
      { model: 'coral', paint: 'pink', blocks: [2, 2], wide: 2.6, tall: 2.6, at: [[26, 10], [47, 23]] },
      { model: 'coral', paint: 'orange', blocks: [2, 2], wide: 2.4, tall: 2.3, at: [[12, 23], [56, 23]] },
      { model: 'coral', paint: 'teal', blocks: [2, 2], wide: 2.2, tall: 2, at: [[36, 9], [6, 18]] },
      { model: 'anchor', wide: 1, tall: 2.6, even: true, at: [[24, 18], [40, 11]] },
      { model: 'barrel', wide: 1, tall: 1, at: [[19, 11], [42, 9], [20, 11]] },
    ],
    folk: [
      { name: "Yvon, pêcheur en attente", art: 'orren', at: [18, 17], text: [
        "Yvon est assis dans sa barque, rames levées, au beau milieu de la rue.",
        "Si elle revient d'un coup, je serai le premier dehors. C'est de l'organisation.",
        "Mon frère Alan est parti la chercher. Il a dit : \"Je la ramène pour le dîner.\" On garde son assiette."] },
      { name: "Rozenn, remailleuse", art: 'lys', at: [54, 18], text: [
        "Rozenn noue un filet dont le bout se perd derrière la maison.",
        "Un filet, c'est des trous qu'on attache ensemble. La patience aussi, remarquez.",
        "Rapportez-moi de quoi teindre les nœuds, et vous verrez : elle le reconnaîtra de loin."] },
    ],
    inn: {
      notice: ["Un tableau de marées couvre le mur. Onze ans de zéros, bien alignés.", "Les clefs des chambres pendent à des bouées.", "\"En cas de retour de la mer, montez à l'étage et félicitez-vous.\""],
      keeper: { name: "Goulven, aubergiste à marée basse", text: ["Goulven verse un verre d'eau et le regarde un moment avant de vous le donner.", "Le poisson ? Fumé, salé, séché, raconté. Surtout raconté.", "La chambre à vue donne sur l'horizon. On a gardé le nom."] },
    },
    workshop: {
      notice: ["Des branches roses, orange et violettes trempent dans des seaux, triées par humeur.", "Une ardoise : \"Ne coupez jamais une branche vive. Celles-ci sont tombées seules.\"", "Un grand hameçon sert de porte-manteau."],
      keeper: { name: "Bleuenn, tailleuse de corail", text: ["Bleuenn fait tourner une perle de corail sous sa lime, à peine plus fort qu'un murmure.", "C'est vivant, puis c'est de la pierre, puis c'est à vous. Trois vies, c'est bien.", "Trois branches, et je vous fais un porte-bonheur qui bat."],
        service: { kind: 'upgrade', stat: 'hp', amount: 4, item: 'reef.material', count: 3,
          label: "Tailler un porte-bonheur de corail (+4 vie max) / 3 Branche de corail",
          hint: "Bleuenn peut tailler pour vous un petit cœur de corail.",
          done: "Bleuenn écoute votre porte-bonheur : \"Il bat bien. Il a pris votre rythme.\"",
          result: "Bleuenn vous passe au cou un petit cœur rose. Au bout d'une minute, il bat avec le vôtre. Vie max +4." } },
    },
    rumors: {
      done: "Une flaque ! Au bout du quai ! Marjolaine a barré \"toujours pas\" et a écrit \"presque\".",
      choices: ["Le capitaine vend des tomates de pont. Elles ont un petit goût de sel. On ne lui dit pas d'où ça vient.", "Hier soir ils ont hissé la grand-voile en dix-neuf secondes. On a applaudi, tout le quai."],
      errand: "Le filet de Rozenn est teint. De loin, on dirait que quelqu'un a posé un coucher de soleil par terre.",
      finale: "On dit qu'une aube est revenue, à l'ouest. Si même l'aube revient, alors.",
      usual: "Essuyez vos pieds en entrant. C'est du sable, pas de l'eau. On fait semblant.",
    },
  },

  zone: {
    since: 9,
    size: [188, 122],
    entry: [3, 30],
    cragPlant: 'coral',

    parts: [
      { name: "Le Lit de la marée", levels: '51 à 52', box: [128, 66, 60, 56], ground: ['sand', 'moss'], growth: { kinds: ['coral', 'rock'], thickets: 0.12, lone: 0.02 } },
      { name: "Le Jardin de corail", levels: '50 à 51', box: [56, 36, 70, 48], ground: ['moss', 'sand'], growth: { kinds: ['coral', 'coral', 'coral', 'rock'], thickets: 0.4, lone: 0.06 } },
      { name: "La Fosse claire", levels: '50 à 51', box: [94, 0, 94, 66], ground: ['sand', 'moss'], growth: { kinds: ['rock', 'coral', 'rock'], thickets: 0.2, lone: 0.03 } },
      { name: "Le Quai sans eau", levels: '49 à 50', ground: ['sand', 'sand'], growth: { kinds: ['coral', 'rock'], thickets: 0.12, lone: 0.022 } },
    ],

    // What the sea forgot when it left.
    ponds: [[170, 42, 10], [128, 36, 5], [106, 7, 4], [22, 74, 4], [84, 76, 3.4], [172, 60, 3]],
    channels: [{ width: 1.3, points: [[162, 46], [150, 58], [122, 65], [106, 84], [98, 104], [92, 121]] }],
    decks: [[20, 52, 10, 3.6], [74, 88, 10, 3.8], [108, 40, 9, 3.4], [54, 16, 9, 3.4], [146, 8, 8, 3]],

    ridges: [
      { width: 2.4, points: [[1, 14], [16, 12], [34, 4]] },
      { width: 2, points: [[96, 36], [98, 48]] },
      { width: 2.2, points: [[150, 34], [156, 26], [176, 27], [184, 40]] },
      // Round the bed of the tide.
      { width: 2.4, points: [[140, 94], [137, 108], [150, 116], [170, 114], [183, 101], [181, 83], [167, 73], [149, 73], [140, 80]] },
      { width: 2, points: [[1, 104], [20, 108], [36, 118]] },
    ],

    ways: [
      { width: 1.5, points: [[1, 30], [20, 32], [40, 42], [58, 54], [78, 60], [92, 60]] },
      { width: 1.3, points: [[92, 60], [110, 68], [124, 78], [134, 85], [148, 90], [160, 93]] },
      { width: 1, points: [[58, 54], [70, 36], [90, 22], [116, 18], [140, 22], [166, 16]] },
      { width: 0.9, points: [[140, 22], [140, 42], [118, 54], [92, 60]] },
      { width: 1, points: [[40, 42], [36, 64], [44, 84], [62, 98], [88, 102], [110, 94], [124, 78]] },
      { width: 0.9, points: [[44, 84], [18, 92]] },
      { width: 0.9, points: [[20, 32], [22, 42], [20, 52]] },
      { width: 0.9, points: [[62, 98], [74, 88]] },
      { width: 0.8, points: [[70, 36], [54, 16]] },
    ],

    monuments: [
      { model: 'coral', paint: 'pink', blocks: [2, 2], wide: 3.6, tall: 3.8, at: [[14, 24], [48, 40], [64, 48], [80, 52], [100, 58], [88, 44], [68, 66], [116, 74], [146, 100], [170, 104], [30, 82], [82, 28], [150, 18]] },
      { model: 'coral', paint: 'orange', blocks: [2, 2], wide: 3.4, tall: 3.4, at: [[28, 26], [54, 60], [72, 42], [84, 66], [104, 72], [96, 54], [76, 72], [132, 90], [152, 82], [174, 90], [50, 92], [104, 26], [124, 26]] },
      { model: 'coral', paint: 'violet', blocks: [2, 2], wide: 3.6, tall: 4, at: [[34, 48], [66, 58], [78, 48], [90, 68], [110, 60], [84, 38], [60, 72], [120, 86], [166, 80], [148, 108], [24, 98], [128, 14], [176, 20]] },
      { model: 'coral', paint: 'teal', blocks: [2, 2], wide: 3.2, tall: 3, at: [[10, 38], [44, 54], [70, 52], [86, 56], [94, 72], [106, 50], [72, 74], [138, 72], [160, 106], [40, 74], [96, 94], [158, 12]] },
      { model: 'conch', paint: 'bone', blocks: [3, 2], wide: 4.4, tall: 3, even: true, at: [[87, 64], [97, 64], [92, 51], [30, 40], [112, 102], [160, 58]] },
      { model: 'anchor', wide: 1, tall: 3.4, even: true, at: [[9, 27], [33, 36], [64, 92], [98, 40], [134, 18], [28, 58], [122, 72]] },
      // The masts and the bones of the stranded ships.
      { model: 'pillar', paint: 'wood', wide: 0.6, tall: 5, even: true, at: [[14, 51], [25, 51], [69, 87], [80, 87], [104, 39], [112, 39], [50, 15], [58, 15], [143, 7], [150, 7]] },
      { model: 'rib', paint: 'wood', turn: 1, wide: 1.8, tall: 2.6, even: true, at: [[13, 56], [17, 56], [23, 56], [27, 56], [67, 92], [71, 92], [77, 92], [81, 92], [103, 44], [107, 44], [111, 44], [49, 20], [58, 20]] },
      { model: 'rib', paint: 'wood', turn: 3, wide: 1.8, tall: 2.6, even: true, at: [[13, 48], [17, 48], [27, 48], [67, 84], [71, 84], [77, 84], [103, 36], [107, 36], [111, 36], [49, 12], [54, 12], [58, 12]] },
      { model: 'barrel', wide: 1, tall: 1, at: [[16, 54], [78, 90], [105, 42], [51, 18], [148, 9]] },
      { model: 'crate', wide: 1, tall: 0.9, at: [[24, 54], [70, 90], [110, 42], [56, 18], [144, 9]] },
    ],

    clearings: [[92, 58, 6], [160, 93, 13], [12, 31, 5], [40, 42, 4], [140, 22, 4], [124, 78, 4]],

    places: {
      relic: [15, 94], resources: [[50, 17], [168, 13], [78, 87]], lore: [[92, 56], [136, 45]],
      puzzle: [92, 58], stranger: [22, 50], supplies: [163, 56], foes: [[48, 49], [114, 90]], boss: [161, 92],
    },

    creatures: [
      { foe: 0, glyph: 'shade', at: [[31, 37, 49], [35, 56, 49], [64, 44, 50], [76, 32, 50], [126, 48, 51], [100, 97, 50], [70, 58, 50], [150, 88, 52]] },
      { foe: 1, glyph: 'shade', at: [[41, 78, 49], [56, 94, 50], [104, 20, 50], [152, 20, 51], [118, 73, 51], [28, 88, 49]] },
    ],

    camps: [
      { id: 'camp-hull', at: [44, 46], name: "Le feu sous la coque" },
      { id: 'camp-creek', at: [121, 82], name: "Le feu du dernier ruisseau" },
    ],
    chests: [
      { id: 'chest-oyster', at: [146, 7], name: "Une huître complaisante", loot: { tonic: 2 }, gold: 40 },
      { id: 'chest-hold', at: [72, 89], name: "Une cale bien rangée", loot: { tonic: 1 }, gold: 46 },
      { id: 'chest-chapel', at: [173, 97], name: "Le tronc de la chapelle", loot: { elixir: 1 }, gold: 54 },
      { id: 'chest-bell', at: [84, 98], name: "Une cloche de brume", loot: { tonic: 1 }, gold: 18 },
    ],
    signs: [
      { id: 'sign-quay', at: [8, 33], name: "Le bout du quai", text: ["\"Baignade surveillée.\"", "Un maître-nageur a gravé dessous, chaque année, une petite barre. Il y en a onze."] },
      { id: 'sign-garden', at: [55, 57], name: "Une bouée plantée", text: ["À l'est : le Jardin de corail. Au nord : la Fosse claire, la seule qui ait encore de l'eau.", "Au sud : le chemin des épaves, plus long, mieux fréquenté."] },
      { id: 'sign-bed', at: [131, 81], name: "Une cloche fendue", text: ["Elle tinte toute seule, trois petits coups. Quelque chose d'énorme change de patte, derrière.", "Un mur de corail ferme le lit. Le Jardin, à l'ouest, garde le coquillage qui lui répond."] },
      { id: 'log-1', at: [104, 41], name: "Un journal de bord", text: ["\"Mardi. La mer est partie. Avons jeté l'ancre par habitude. Elle est tombée sur le pied du second.\""] },
      { id: 'log-2', at: [58, 17], name: "Un autre journal de bord", text: ["\"Mercredi. Toujours pas de mer. Le cuisinier propose de descendre. Nous refusons par principe.\"", "\"Jeudi. Nous descendons.\""] },
    ],
    people: [
      { id: 'folk-malo', at: [14, 34], name: "Malo, maître-nageur", text: "Interdit de courir sur le bord. Oui, même maintenant. Surtout maintenant : ça glisse moins, on va plus vite." },
      { id: 'folk-soizic', at: [72, 63], name: "Soizic, jardinière de corail", text: "Je les arrose à l'eau salée, une larme chacun. Certains jours, j'ai de quoi faire tout le jardin." },
      { id: 'folk-tanguy', at: [66, 95], name: "Tanguy, mousse à quai", text: "Je suis mousse depuis onze ans. À ce stade, je crois que je suis écume." },
    ],
    lights: [[92, 48], [114, 64], [130, 78], [152, 96], [168, 88]],

    barrier: { id: 'reefwall', x: 140, from: 78, to: 96, name: "Le mur de corail", text: ["Il a poussé en une nuit, branche contre branche, et il tremble un peu.", "Le Jardin de corail, à l'ouest, garde un coquillage qui attend une réponse."] },
  },

  errands: [
    {
      id: 'reef.dye', town: 'reef.town', giver: 'reef.town.folk1', name: "De quoi teindre les nœuds",
      offer: ["Rozenn tend une maille devant l'horizon et ferme un œil.", "Gris sur gris, elle ne le verra pas. Il me faut du corail, trois branches, un peu de chaque couleur.", "Et ne cassez rien de vivant. Il en tombe assez tout seul."],
      reminder: "Trois branches de corail : la Fosse claire et les épaves en gardent des tas.",
      complete: ["Rozenn écrase, trempe, tord, et le filet se met à rougir d'un bout à l'autre.", "\"Là. Si elle ne voit pas ça, c'est qu'elle fait exprès.\""],
      after: "Rozenn a étendu le filet sur trois toits. Elle guette, l'air de rien.",
      needs: [{ kind: 'item', item: 'reef.material', count: 3, take: true, label: "Trois branches de corail" }],
      reward: { gold: 76, xp: 20, item: 'elixir', count: 1 },
    },
    {
      id: 'reef.crabs', town: 'reef.wild', giver: 'reef.folk-soizic', name: "Ils mangent les boutons",
      offer: ["Soizic compte ses coraux du doigt et s'arrête trop tôt.", "Les crabes descendent des mâts la nuit et croquent les pousses. Trois gros. Je les connais par leur démarche.", "Un corail met cent ans à faire un doigt. Eux, dix secondes."],
      reminder: "Trois crabes des mâts : deux dans le nord du jardin, un au milieu.",
      complete: ["Soizic pose une goutte sur chaque branche mordue, avec le petit doigt.", "\"Dans cent ans, on n'y verra plus rien. Merci pour dans cent ans.\""],
      after: "Soizic a donné votre nom à une pousse. Elle est orange, et assez têtue.",
      needs: [{ kind: 'slain', ids: ['reef.roam0-3', 'reef.roam0-4', 'reef.roam0-7'], label: "Crabes des mâts chassés" }],
      reward: { gold: 74, xp: 20, item: 'tonic', count: 3 },
    },
    {
      id: 'reef.bell', town: 'reef.wild', giver: 'reef.folk-tanguy', name: "La cloche de brume",
      offer: ["Tanguy souffle dans ses mains pour imiter la brume. C'est assez réussi.", "Quand elle reviendra, il y aura du brouillard. Il y en a toujours. Et notre cloche a roulé dans le sable.", "Elle est sur le chemin des épaves, vers l'est. Je l'ai entendue sonner un jour de vent."],
      reminder: "La cloche de brume est au sud, sur le chemin des épaves.",
      complete: ["Tanguy accroche la cloche au mât et n'ose pas la toucher.", "\"On la gardera pour la bonne fois.\" Il tient quatre secondes, puis il sonne."],
      after: "Tanguy a briqué la cloche. On s'y voit. Il s'y regarde devenir marin.",
      needs: [{ kind: 'looted', id: 'reef.chest-bell', label: "Cloche de brume retrouvée" }],
      reward: { gold: 78, xp: 20 },
    },
    {
      id: 'reef.logs', town: 'reef.wild', giver: 'reef.folk-malo', name: "Onze ans de journaux",
      offer: ["Malo siffle un coup, puis vous fait signe d'approcher sans courir.", "Pour le rapport d'incident, il me faut l'heure exacte du départ. Deux navires tenaient leur journal.", "Lisez-les. L'administration est très stricte, quand elle existe."],
      reminder: "Deux journaux de bord : une épave au nord-ouest, une autre entre le jardin et la fosse.",
      complete: ["Malo écrit : \"Mardi. Sans prévenir.\" Il souligne \"sans prévenir\" deux fois.", "\"Bien. Elle aura un avertissement à son retour. Un petit.\""],
      after: "Malo a préparé le rapport en double. Un pour lui, un pour la mer.",
      needs: [
        { kind: 'event', event: 'read:reef.log-1', label: "Journal de l'épave de l'est lu" },
        { kind: 'event', event: 'read:reef.log-2', label: "Journal de l'épave du nord lu" },
      ],
      reward: { gold: 76, xp: 20 },
    },
  ],
};
