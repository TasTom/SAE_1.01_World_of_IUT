// La Mer partie: a whole region in one file, village included. Pure data,
// no code. Every field is explained in docs/REGION_FORMAT.md. Check with
//   node tools/check-region.mjs reef
import lair from '../lairs/reef.mjs';

export default {
  lair,
  tale: "Le port qui ne ment plus",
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
      ["Il s'est noyé il y a longtemps. Sans eau autour, il ne sait plus quoi en penser.", "Il draine la chaleur ; gardez de l'aura pour lui en couper l'envie.", "Feu"],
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
      // The tale: a quay where nobody can say a false thing, and a child who asked a question.
      { id: 'tale-reel', at: [11, 36], name: "Un dévidoir", look: 'reef-reel', gone: { chose: { 'reef.tale5': ['hold'] } }, text: ["Un dévidoir en bois, grand comme une roue de brouette. La manivelle est usée jusqu'au blanc.", "Le tambour est neuf. Pas une rayure, pas un brin. Rien ne s'y est jamais enroulé."] },
      { id: 'tale-belt', at: [15, 39], name: "Une toute petite ceinture de liège", look: 'reef-belt', gone: { chose: { 'reef.tale5': ['thread', 'truth', 'hold'] } }, text: ["Taille six ans, pendue à un clou. Elle a séché il y a longtemps.", "Au dos, au crayon gras, une écriture qui tire la langue : \"Je l'ai plus besoin. J'ai mieux.\""] },
      { id: 'tale-board', at: [9, 36], name: "Une planche et des traits de craie", look: 'reef-board', gone: { chose: { 'reef.tale5': ['truth'] } }, text: ["\"KATELL. Brasses, jusqu'à la bouée et retour. Premier jour : 103. Deuxième jour : 103. Troisième jour : 103.\"", "\"Quatrième jour : 51.\" La craie s'est arrêtée là. C'est juste la distance de la bouée."] },
      { id: 'tale-anchor', at: [47, 60], name: "Une ancre, et quarante brasses de corde", look: 'reef-anchor', gone: { chose: { 'reef.tale5': ['thread', 'truth', 'hold'] } }, text: ["L'ancre a tenu un trois-mâts pendant trente ans. Elle trouve que Katell tire davantage.", "Le nœud a été refait si souvent que la corde est neuve à cet endroit."] },
      { id: 'tale-anchor-free', at: [47, 61], name: "Une ancre sans personne", look: 'reef-anchor-free', after: { chose: { 'reef.tale5': ['thread', 'truth', 'hold'] } }, text: ["Il n'y a plus de corde. Le fer garde une rainure, là où elle passait. On peut y poser le doigt.", "Un crabe a essayé l'ancre, puis il est reparti. Il n'avait rien à retenir."] },
      // The trial: three questions in the sand, three answers in the shells.
      { id: 'tale-step', at: [19, 35], name: "La dernière marche du quai", look: 'reef-step', trial: 'reef.tale4', text: ["Trois marches descendent vers rien. La dernière est creusée au milieu, par des gens qui attendaient.", "C'est d'ici qu'on plongeait. C'est d'ici qu'on donnait."] },
      { id: 'tale-pole1', at: [26, 45], name: "Un piquet de marée", look: 'reef-pole', trial: 'reef.tale4', after: { during: 'reef.tale4' }, gone: { told: ['trial:reef.tale4'] }, text: ["Un piquet peint de bandes bleues. Personne n'y a touché depuis onze ans.", "La dernière bande est mouillée. Malo peut siffler la marée, depuis le quai."] },
      { id: 'tale-pole2', at: [35, 46], name: "Un piquet de marée", look: 'reef-pole', trial: 'reef.tale4', after: { during: 'reef.tale4' }, gone: { told: ['trial:reef.tale4'] }, text: ["Un anneau de cuivre coulisse le long du piquet. Il montre où en est la marée.", "Il n'a pas l'air au courant, pour la mer. Malo peut siffler, depuis le quai."] },
      { id: 'tale-pole3', at: [44, 50], name: "Un piquet de marée", look: 'reef-pole', trial: 'reef.tale4', after: { during: 'reef.tale4' }, gone: { told: ['trial:reef.tale4'] }, text: ["\"Au-delà de ce piquet, sachez nager.\"", "Un enfant a ajouté : \"ou tenez quelqu'un\"."] },
      { id: 'tale-pole4', at: [29, 56], name: "Un piquet de marée", look: 'reef-pole', trial: 'reef.tale4', after: { during: 'reef.tale4' }, gone: { told: ['trial:reef.tale4'] }, text: ["Il est un peu de travers. Une barque s'y amarrait. On voit encore la barque, à dix pas, qui l'attend.", "Malo peut siffler la marée, depuis le quai."] },
      { id: 'tale-print1', at: [29, 42], name: "Deux petites empreintes", look: 'reef-print', trial: 'reef.tale4', after: { during: 'reef.tale4' }, gone: { told: ['trial:reef.tale4'] }, text: ["Deux pieds nus, pointure six ans. Les orteils sont tournés vers le quai.", "Vous tendez l'oreille. Rien. Il leur manque la marée de ce jour-là. Malo sait la siffler."] },
      { id: 'tale-print2', at: [32, 54], name: "Deux petites empreintes", look: 'reef-print', trial: 'reef.tale4', after: { during: 'reef.tale4' }, gone: { told: ['trial:reef.tale4'] }, text: ["Les mêmes pieds, un peu plus loin. Ils se sont retournés encore une fois.", "Le sable est muet pour l'instant. Il faut d'abord que Malo siffle."] },
      { id: 'tale-print3', at: [46, 54], name: "Deux petites empreintes", look: 'reef-print', trial: 'reef.tale4', after: { during: 'reef.tale4' }, gone: { told: ['trial:reef.tale4'] }, text: ["On ne voit plus que la pointe des pieds. Ici, elle nageait presque.", "Le sable est muet pour l'instant. Il faut d'abord que Malo siffle."] },
      { id: 'tale-shell1', at: [23, 39], name: "Un gros coquillage", look: 'reef-shell', trial: 'reef.tale4', after: { during: 'reef.tale4' }, gone: { told: ['trial:reef.tale4'] }, text: ["Il est fermé. Vous frappez. Quelqu'un, à l'intérieur, attend que ce soit l'heure.", "Il lui faut de l'eau. Malo sait la siffler, depuis le quai."] },
      { id: 'tale-shell2', at: [36, 54], name: "Un gros coquillage", look: 'reef-shell', trial: 'reef.tale4', after: { during: 'reef.tale4' }, gone: { told: ['trial:reef.tale4'] }, text: ["Il est fermé, et il fait la tête.", "Il lui faut de l'eau. Malo sait la siffler, depuis le quai."] },
      { id: 'tale-shell3', at: [49, 51], name: "Un gros coquillage", look: 'reef-shell', trial: 'reef.tale4', after: { during: 'reef.tale4' }, gone: { told: ['trial:reef.tale4'] }, text: ["Il est fermé à double tour. Vous ne saviez pas qu'un coquillage avait deux tours.", "Il lui faut de l'eau. Malo sait la siffler, depuis le quai."] },
      // What each answer leaves on the quay.
      { id: 'tale-gap', at: [18, 37], name: "Deux piquets, et rien entre les deux", look: 'reef-gap', after: { chose: { 'reef.tale5': ['thread'] } }, text: ["Une pancarte toute neuve : \"Attention au fil.\"", "Vous levez le pied, bien haut, et vous le reposez de l'autre côté. Derrière vous, quelqu'un dit merci."] },
      { id: 'tale-sum', at: [10, 37], name: "Une addition à la craie", look: 'reef-sum', after: { chose: { 'reef.tale5': ['truth'] } }, text: ["\"KATELL. 103, et 103, et 103, et 51. Total : 360 brasses.\"", "Dessous, d'une autre écriture, souligné trois fois : \"TOUTE SEULE.\""] },
      { id: 'tale-reel-full', at: [12, 37], name: "Un dévidoir bien rempli", look: 'reef-reel-full', after: { chose: { 'reef.tale5': ['hold'] } }, text: ["Quarante brasses de chanvre, onze de fil rose, orange et violet, et une épissure grosse comme le poing.", "La corde tire deux petits coups. Au bout du quai, quelqu'un répond."] },
    ],
    duels: [{ id: 'tale-fish', at: [45, 65], foe: 0, name: "Le Poisson grand comme ça", level: 50, after: { asked: 'reef.tale3' }, hold: 7, wait: ["\"J'étais grand comment ?\" Le Poisson aura sa taille", "Le Poisson aura sa taille", "Encore un tout petit peu."],
      says: ["Vous écartez deux doigts. Il devient minuscule, et très triste. Vous écartez davantage.", "\"Comme un pain ?\" Vous faites oui. Il lui vient une croûte.", "\"Comme une barque ?\" Il lui pousse deux rames. Il ne sait pas où les mettre.", "\"Comme le quai ?\" Vous hésitez. Il retient son souffle. Bon, comme le quai.", "\"Comme un dimanche ?\" Cela ne se mesure pas. Il essaie quand même.", "\"Et je me suis échappé comment ?\" De justesse. Il en tremble de fierté."],
      own: { key: 'poisson', pattern: ['attack', 'attack', 'heavy', 'drain'], element: 'eau', bestiary: ["Yvon l'a laissé au milieu d'une phrase, il y a vingt ans. Depuis, il change de taille selon la personne qui le regarde.", "Il se fait plus gros au troisième temps, puis il tombe à plat. Gardez ce tour-là. Restez sept tours, et il saura enfin sa taille.", 'Terre'] },
      dawn: "Vous avez les bras écartés à vous en faire mal. Le Poisson vient se placer entre vos deux mains, et il y tient tout juste. \"Grand comme ça\", dit-il. Il le répète, pour l'apprendre. Puis il s'échappe. Il fait cela très bien." }],
    people: [
      { id: 'folk-malo', at: [14, 34], name: "Malo, maître-nageur", text: "Interdit de courir sur le bord. Oui, même maintenant. Surtout maintenant : ça glisse moins, on va plus vite." },
      { id: 'folk-soizic', at: [72, 63], name: "Soizic, jardinière de corail", text: "Je les arrose à l'eau salée, une larme chacun. Certains jours, j'ai de quoi faire tout le jardin." },
      { id: 'folk-tanguy', at: [66, 95], name: "Tanguy, mousse à quai", text: "Je suis mousse depuis onze ans. À ce stade, je crois que je suis écume." },
      { id: 'folk-katell', at: [51, 60], name: "Katell, au bout de sa corde", text: "\"N'allez pas trop vite, je vous prie. Moi, j'arrive au bout.\" Une corde lui serre la taille. L'autre extrémité est nouée à une ancre.", gone: { chose: { 'reef.tale5': ['thread', 'truth', 'hold'] } } },
      { id: 'folk-tally', at: [17, 33], name: "Un greffier de vestiaire", text: "\"Vestiaires, bonjour. Le comptoir est commandé, les cintres aussi.\" Il vous montre un clou. \"Je n'ai pas eu de baigneurs. J'ai tout de même distribué les numéros.\"", after: { asked: 'reef.tale4' } },
      { id: 'folk-katell-far', at: [112, 64], name: "Katell, à neuf cents brasses", text: "\"J'ai demandé s'il tenait, pour voir. J'ai très bien entendu oui.\" Le quai est beaucoup trop loin pour cela. Elle lève le poignet, et vous faites oui de la tête.", after: { chose: { 'reef.tale5': ['thread'] } } },
      { id: 'folk-katell-teach', at: [17, 39], name: "Katell, maîtresse-nageuse", text: "\"Et un, et deux. Non, je ne te tiens pas. Regarde mes mains.\" Elle répète sa leçon de demain, toute seule, face au sable. Il y a déjà trois inscrits.", after: { chose: { 'reef.tale5': ['truth'] } } },
      { id: 'folk-katell-line', at: [51, 58], name: "Katell, au bout du fil", text: "\"Il tient pour de vrai. Ce n'est pas très pratique, pour les portes.\" Elle tire deux petits coups. La corde en rend deux. \"Je m'en moque bien.\"", after: { chose: { 'reef.tale5': ['hold'] } } },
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
    // --- Le port qui ne ment plus: he no longer wanted to lie, and was taken at his word.
    {
      id: 'reef.tale1', tale: 1, share: 'tale', requires: ['reef.logs'], town: 'reef.wild', giver: 'reef.folk-malo', name: "Cause inconnue",
      offer: ["\"Vous lisez bien les journaux de bord. Lisez celui-ci.\" Malo tire une feuille jaunie de sous sa chaise. \"Rapport d'incident. Il a vingt ans. C'est le seul que je n'ai jamais pu finir.\"",
        "\"Une petite nageait jusqu'à la bouée. Ce matin-là, à mi-chemin, elle s'est retournée, et elle a crié : 'Tu tiens ?' J'ai regardé mes mains. Elles étaient vides. J'ai répondu : 'Non.'\"",
        "\"Elle a coulé comme une clef. Je l'ai sortie, elle a craché une crevette, on lui a fait des crêpes. Mais depuis ce matin-là, plus personne sur ce quai ne peut dire une chose fausse. Même une petite. Demandez aux autres ce qu'ils faisaient ici, le soir, cet été-là. Ils vous diront la vérité. Ils n'ont pas le choix.\""],
      reminder: "Interroger Yvon et Rozenn, à Basse-Attente, puis Tanguy, au sud, sur le chemin des épaves, et Soizic, à l'est, au Jardin de corail.",
      hears: {
        'reef.town.folk0': ["\"Le plus gros de ma vie ? Onze centimètres.\" Yvon a l'air de souffrir. \"Avant, je vous aurais dit un mètre dix. Maintenant j'ouvre la bouche, et il en sort onze. Je ne vais plus à l'auberge.\"", "\"Le soir, cet été-là ? Je rentrais, comme tout le monde. Devant la chaise de Malo, je levais le pied, bien haut, et je le reposais de l'autre côté. Je le fais encore. Je ne sais pas ce que j'enjambe.\""],
        'reef.town.folk1': ["\"Cet été-là, j'ai fait le plus petit nœud de ma vie. Sur un poignet d'enfant, gros comme un goulot.\" Rozenn refait le geste, dans le vide. \"Je me souviens du nœud. Je ne me souviens pas du fil.\"", "\"J'avais demandé à Malo de quelle couleur il était. Il m'avait répondu : 'Exactement.'\" Elle regarde ses doigts. \"Et ne me demandez pas si votre tenue vous va. S'il vous plaît.\""],
        'reef.folk-tanguy': ["\"Demain, c'est l'anniversaire du capitaine. Le gâteau est dans la cale.\" Tanguy se plaque les deux mains sur la bouche. \"Tous les ans ! Il me demande ce que je fais, et je réponds ! Et le soir, il voudrait bien avoir l'air surpris. Il n'y arrive pas non plus.\"", "\"La petite ? Moi, j'avais cinq ans et une ceinture. Elle, avant de plonger, elle levait le poignet, comme pour montrer une montre. Il n'y avait pas de montre. Et tout le quai faisait oui de la tête.\""],
        'reef.folk-soizic': ["\"J'ai voulu dire à Bleuenn que son ragoût était bon. J'ai dit : 'Il est chaud.' Elle a très bien compris.\" Soizic arrose un corail. \"On s'adore. On parle surtout du temps.\"", "\"Le soir, je tenais la lanterne pour Malo. Il enroulait. Coude, main, coude, main, pendant une heure. Je vérifiais qu'il n'en laissait pas traîner. Il n'y avait rien sur le dévidoir. Je le voyais très bien, et cela ne me gênait pas du tout.\""],
      },
      needs: [
        { kind: 'event', event: 'hear:reef.tale1:reef.town.folk0', label: "Yvon entendu, à Basse-Attente" },
        { kind: 'event', event: 'hear:reef.tale1:reef.town.folk1', label: "Rozenn entendue, à Basse-Attente" },
        { kind: 'event', event: 'hear:reef.tale1:reef.folk-tanguy', label: "Tanguy entendu, sur le chemin des épaves" },
        { kind: 'event', event: 'hear:reef.tale1:reef.folk-soizic', label: "Soizic entendue, au Jardin de corail" },
      ],
      prompt: ["Malo note tout, sans lever la tête. On enjambait. On nouait. On levait le poignet. On enroulait.", "\"Alors, dans la case 'Objet', je mets quoi ? Qu'est-ce qu'il y avait, au poignet de cette petite ?\""],
      options: [
        { value: 'rope', label: "Une corde", wrong: "\"Une corde, on se prend les pieds dedans, et on s'en souvient.\" Malo raye. \"Et Rozenn n'en aurait pas demandé la couleur. Une corde, c'est couleur corde.\"" },
        { value: 'nothing', label: "Rien du tout", wrong: "\"Rien.\" Malo l'écrit, puis il s'arrête. \"C'est exact. Mais on ne lève pas le pied pour rien. Pas trente personnes. Pas tout un été. Il n'y avait rien, et tout le monde le voyait. Comment est-ce que j'écris ça ?\"" },
        { value: 'thread', label: "Un fil qui n'existait pas", line: ["\"Un fil qui n'existait pas.\" Malo pose son crayon. Ses deux mains se lèvent toutes seules, et elles se mettent à tourner. Coude, main. Coude, main. Elles n'ont pas oublié, elles.", "\"Tout un port a enjambé du vide pendant un été, sans se tromper une seule fois.\" Il regarde ses mains faire. \"On devait avoir une très bonne raison. J'ai gardé les affaires de la petite. Elles sont là, au bord. Je ne les ai jamais jointes au dossier.\""], reward: { gold: 80, xp: 20, item: 'tonic', count: 2 } },
      ],
      after: "Malo a rempli la case 'Objet'. Il a laissé un blanc au milieu, pour le fil.",
    },
    {
      id: 'reef.tale2', tale: 2, share: 'tale', requires: ['reef.tale1'], town: 'reef.wild', giver: 'reef.folk-malo', name: "Trois pièces à joindre",
      offer: ["\"Un dévidoir, une ceinture, une planche. Je les époussette tous les matins, et je ne les regarde pas.\" Malo siffle tout bas, pour se donner du courage.",
        "\"Elle savait nager, vous comprenez ? C'est moi qui lui avais appris. Alors la case 'Cause' est restée vide. Allez voir. Vous, vous n'étiez pas là. C'est un gros avantage.\""],
      reminder: "Trois objets au bord du quai, juste au sud de Malo : un dévidoir, une petite ceinture de liège, une planche marquée à la craie.",
      needs: [
        { kind: 'event', event: 'read:reef.tale-reel', label: "Dévidoir examiné" },
        { kind: 'event', event: 'read:reef.tale-belt', label: "Ceinture de liège examinée" },
        { kind: 'event', event: 'read:reef.tale-board', label: "Planche à la craie examinée" },
      ],
      prompt: ["\"Cent trois brasses, trois jours de suite, sans ceinture.\" Malo tient son crayon au-dessus de la case. \"Le quatrième jour, la mer était plate. Elle m'a posé une question. J'avais les mains vides, j'ai dit non.\"", "\"Pourquoi est-ce qu'elle a coulé ?\""],
      options: [
        { value: 'tired', label: "Elle était fatiguée", wrong: "\"À la moitié ? La veille, elle avait fait le double, et elle avait couru après une mouette.\" Malo secoue la tête. \"Elle n'a pas ralenti. Elle a coulé d'un coup, juste après ma réponse.\"" },
        { value: 'swim', label: "Elle ne savait pas vraiment nager", wrong: "\"Trois cent neuf brasses en trois jours ! On n'apprend pas cela à une enclume.\" Il a l'air vexé. Puis il ne l'a plus. \"Elle savait. Mais est-ce qu'elle savait qu'elle savait ?\"" },
        { value: 'held', label: "Elle croyait que vous la teniez", line: ["Malo ne bouge plus. \"Elle avait peur. Je lui ai dit que je la tenais. Par un fil si fin qu'on ne le voit pas, et si long qu'il n'a pas de bout. Et tout le port a levé le pied, pour m'aider.\"", "\"Il fallait l'enrouler le soir, devant elle. J'en ai eu assez de mentir. J'ai dû le poser quelque part.\" Il essaie de redire les trois mots. Il ouvre la bouche. Il en sort : \"Je ne te tenais pas.\" Il recommence. Il en sort la même chose.", "Il finit d'écrire. \"Cause : moi.\" Il souffle sur l'encre. \"Un mensonge perdu, c'est l'affaire d'un menteur. Voyez Yvon. Il en avait un très gros, autrefois.\""], reward: { gold: 84, xp: 20, item: 'reef.material', count: 2 } },
      ],
      after: "\"Elle s'appelle Katell. Elle est à la bouée. Elle n'a plus jamais nagé.\" Malo range son crayon. \"La mer est partie. Personne n'a rien remarqué.\"",
    },
    {
      id: 'reef.tale3', tale: 3, share: 'tale', requires: ['reef.tale2'], town: 'reef.town', giver: 'reef.town.folk0', name: "Grand comme ça",
      offer: ["\"Un menteur ? J'étais le meilleur.\" Yvon pose ses rames. \"J'avais un poisson. Celui qui m'a échappé. Tous les soirs, à l'auberge, il était un peu plus grand. Cet été-là, il venait de dépasser la barque.\"",
        "\"Et un soir, j'écarte les bras, je dis : 'Il était grand comme...' Et plus rien. Je n'ai jamais pu finir. Il est resté là, au milieu de la phrase.\"",
        "\"Il tourne au sud de la bouée. Il n'a jamais existé, alors le manque d'eau ne le gêne pas. Il demande sa taille à tout le monde. Ici, personne ne peut la lui donner. Vous, vous n'êtes pas du quai. Vous pouvez encore exagérer. Et si vous passez chez Katell, écoutez-la. Moi, j'ai peur de ce que je répondrais.\""],
      reminder: "À la bouée, au bout du chemin qui part du quai : écouter Katell, puis donner sa taille au poisson, un peu plus au sud, ou le vaincre.",
      hears: { 'reef.folk-katell': ["\"Quarante brasses, de la bonne corde. Avant, j'avais mieux. J'avais un fil qui n'avait pas de bout.\" Katell tire sur le nœud, par habitude. \"Un vrai fil, ça en a un. J'ai mesuré. Il me manque onze brasses pour arriver au quai.\"", "\"Je sais bien qu'il n'y a plus d'eau. Ce n'est pas l'eau. C'est de demander à quelqu'un s'il tient, et qu'il réponde non.\" Elle refait un nœud qui n'en avait pas besoin. \"Je n'en ai jamais reparlé à Malo. On ne demande pas deux fois.\""] },
      needs: [
        { kind: 'event', event: 'hear:reef.tale3:reef.folk-katell', label: "Katell entendue, près de la bouée" },
        { kind: 'defeated', id: 'reef.tale-fish', label: "Poisson vaincu, ou mesuré avec patience" },
      ],
      complete: ["Yvon se lève dans sa barque. \"Vous l'avez vu ? Il était grand comment ?\" Vous écartez les bras, tant que vous pouvez. Yvon écarte les siens. Vous restez ainsi un moment, au beau milieu de la rue.",
        "\"Cela me revient. Le mensonge de Malo, il l'a donné à la mer, un soir, sur la dernière marche. J'étais juste dessous, dans la barque. Et après lui, il est venu un vieux monsieur. Il a demandé à la mer de lui rendre quelque chose. Elle a répondu, très poliment, qu'on l'avait seulement priée de garder.\"",
        "\"Il est resté là jusqu'à ce que ses souliers soient pleins. Puis il est parti, en marchant vite. Floc, floc.\" Yvon baisse la voix. \"Je ne peux pas mentir, vous le savez. Donc c'est arrivé, et cela m'ennuie beaucoup.\""],
      after: "Yvon garde les bras écartés. Il ne dit rien, il ne peut pas. Mais il ne les baisse pas.",
      reward: { gold: 88, xp: 20, item: 'elixir', count: 1 },
    },
    {
      id: 'reef.tale4', tale: 4, share: 'tale', requires: ['reef.tale3'], town: 'reef.wild', giver: 'reef.folk-malo', name: "La marée fantôme",
      offer: ["\"À la mer. Je l'ai donné à la mer. Et elle est partie avec tout.\" Malo regarde le sable. \"Pourtant, au bord, j'ai les pieds froids. Puis plus. Puis de nouveau. J'avais mis cela sur le compte de l'âge.\"",
        "\"Il y a un monsieur aux vestiaires, depuis ce matin. Nous n'avions pas de vestiaires. Il dit que c'est une marée, et qu'on l'a oubliée ici. Allez l'écouter.\"",
        "\"Moi, je peux l'appeler. C'est à peu près tout ce que je sais faire. Je siffle, elle vient. Aucune vague n'a jamais discuté ce sifflet.\""],
      reminder: "Écouter l'homme des vestiaires, puis demander à Malo de siffler la marée. Les empreintes parlent à marée basse, les coquillages à marée haute. Le chemin et l'épave restent toujours au sec.",
      hears: { 'reef.folk-tally': ["\"On m'a muté aux vestiaires. J'avais demandé un poste sec.\" Il vous tend un jeton. Vous avez le numéro un. \"Je suis ravi de vous voir. Non. Je suis inquiet. Excusez-moi, c'est ce quai, on n'y peut rien arrondir.\"", "\"Ligne 4 130. Un mensonge, trois mots. Donné par un maître-nageur, à qui l'on venait d'apprendre que l'eau écoute. Motif : 'Pour ne plus avoir à mentir.' Tout le quai avait aidé au mensonge. Tout le quai a été servi.\"", "\"Quand la mer est partie, la marée de ce soir-là est restée de garde. Personne ne l'a relevée. Elle tient le dépôt en six morceaux. Trois questions, dans de petites empreintes : quand l'eau n'y est pas. Trois réponses, dans des coquillages : quand elle y est. C'est très bien rangé. C'est seulement impossible à reprendre en une fois.\""] },
      trial: { label: "Demander à Malo de siffler la marée",
        text: ["Malo siffle. Au bout du sable, quelque chose répond. Une eau très pâle s'avance, vous passe entre les bottes, et se retire. Elle sera basse pendant 26 pas, puis haute pendant 18. Puis cela recommence.",
          "\"Trois empreintes, à marée basse. Trois coquillages, à marée haute. Quand elle monte, soyez sur le chemin ou sur l'épave. Sinon, vous reviendrez vider vos bottes à la dernière marche : on n'entend rien avec des bottes pleines.\"",
          "\"Elle reviendra quatre fois. Tant que vous ne marchez pas, elle attend. Regardez donc bien avant de partir. Et interdit de courir.\" Il hésite. \"Enfin. Je ne vous regarde pas.\""] },
      needs: [
        { kind: 'event', event: 'hear:reef.tale4:reef.folk-tally', label: "Greffier écouté, aux vestiaires" },
        { kind: 'event', event: 'trial:reef.tale4', label: "Trois questions et trois réponses reprises à la marée" },
      ],
      complete: ["Vous posez les six morceaux sur la chaise de Malo. Ils se rangent tout seuls, deux par deux. \"Tu tiens ?\" demande une toute petite voix. \"Je te tiens\", répond Malo. Celui d'il y a vingt ans. Celui d'aujourd'hui a la bouche fermée.",
        "Un coquillage se referme sur le tout, avec un bruit de boîte. Il ne pèse rien. Il est tiède.",
        "Très loin, au bout d'une corde, quelqu'un s'est levé. Sans la mer pour les couvrir, les voix portent."],
      after: "Malo a remis le sifflet dans sa poche. \"Elle a fini son service\", dit-il. \"Je lui ai dit merci. Elle est partie sur la pointe des pieds.\"",
      reward: { gold: 92, xp: 20, item: 'tonic', count: 3 },
    },
    {
      id: 'reef.tale5', tale: 5, share: 'tale', requires: ['reef.tale4'], town: 'reef.wild', giver: 'reef.folk-malo', name: "Tu tiens ?",
      offer: ["\"Elle est toujours debout. Elle ne s'est pas rassise.\" Malo a le coquillage dans les deux mains. \"C'était un beau mensonge. J'en ai eu mal au bras tout l'été.\"",
        "\"Je peux le reprendre, et le lui redire. Je peux lui dire la vérité : elle est moins jolie, mais elle est à elle. Et puis Rozenn est descendue, avec onze brasses de fil sur l'épaule. Elle n'a rien expliqué. Elle a dit : 'Au cas où.'\"",
        "\"J'ai répondu trop vite, une fois. Ce coup-ci, je demande.\""],
      reminder: "Malo attend votre avis, au bout du quai, avec le coquillage.",
      needs: [],
      prompt: ["Malo a posé le coquillage sur sa chaise. Il s'est mis debout, à côté. Dedans, la petite voix recommence, très patiente. \"Tu tiens ?\""],
      options: [
        { value: 'thread', label: "Lui rendre le mensonge, et qu'il le redise", line: ["Malo ouvre le coquillage contre son oreille. Ses épaules descendent d'un coup. Il prend le dévidoir vide, et il marche jusqu'à la bouée, cinquante et une brasses, sans courir. Rozenn suit, et refait son plus petit nœud, autour d'un poignet qui a beaucoup grandi.", "\"Tu tiens ?\" demande Katell. \"Je te tiens.\" Il ment très mal. Il manque d'entraînement. Elle a vingt-six ans, elle voit bien qu'il n'y a rien dans ses mains. \"Serre un peu plus\", dit-elle, et elle défait la vraie corde.", "Le soir, tout le quai lève le pied. Malo décroche la ceinture de liège et vous la donne. \"Elle avait raison, elle n'en a plus besoin. Il y a un papier entre deux plaques. Je ne l'avais jamais senti.\""],
          after: "\"Elle est partie voir jusqu'où cela va. Cela va très loin.\" Malo déroule du vide, à petits gestes. \"Ne restez pas là. Vous êtes dessus.\"", reward: { gold: 100, xp: 20, item: 'liege', count: 1 } },
        { value: 'truth', label: "Garder le coquillage fermé, et lui dire la vérité", line: ["Malo marche jusqu'à la bouée, et il dit tout, d'un trait. \"Je ne te tenais pas. Ni le quatrième jour, ni les trois autres. Il n'y a jamais eu de fil. Le deuxième jour, je mangeais une pomme.\"", "Katell le regarde longtemps. \"Il y avait des vagues, le deuxième jour.\" \"Oui. Et toi dedans.\" Elle compte sur ses doigts. Trois cent soixante brasses. Elle regarde ses bras, comme s'ils lui avaient caché quelque chose. Puis elle traite Malo de menteur, deux fois, et elle défait le nœud.", "Elle est fâchée jusqu'au soir. Le lendemain, elle vous apporte la ceinture de liège. \"Je n'en avais pas besoin. Je n'en avais jamais eu besoin. Prenez-la. Il y a un papier entre deux plaques.\""],
          after: "\"Elle m'a traité de menteur. Cela m'a fait plaisir : c'est au passé.\" Malo regarde la planche. \"Elle a refait l'addition elle-même. Trois fois.\"", reward: { gold: 100, xp: 20, item: 'liege', count: 1 } },
        { value: 'hold', label: "Mettre le bout de la vraie corde dans sa main", line: ["Vous détachez la corde de l'ancre, et vous mettez le bout dans la main de Malo. Rozenn y noue ses onze brasses. Cela fait cinquante et une, juste de quoi atteindre le quai. Personne n'a encore rien dit.", "\"Tu tiens ?\" demande Katell. Malo regarde sa main. Il y a quelque chose dedans. \"Oui\", dit-il. Dans sa poche, le coquillage s'ouvre, et il est vide. Un mensonge qui devient vrai n'a plus nulle part où se mettre.", "Elle marche jusqu'au quai, pour la première fois en vingt ans. Elle touche la marche, décroche la ceinture de liège, et vous la donne. \"J'ai mieux\", dit-elle. \"Regardez dedans, il y a un papier entre deux plaques.\""],
          after: "Malo mange d'une seule main. L'autre tient la corde. \"Aujourd'hui, elle n'a pas demandé si je tenais\", dit-il. \"Pas une fois.\"", reward: { gold: 100, xp: 20, item: 'liege', count: 1 } },
      ],
      echo: {
        'reef.town.folk0': { thread: ["\"Un mètre dix !\" crie Yvon, dès qu'il vous voit. \"Un mètre trente ! Et il m'a parlé !\" Il s'essuie les yeux avec sa manche. \"Que cela fait du bien.\""], truth: ["\"Onze centimètres, toujours\", dit Yvon. \"Mais maintenant, on vient de loin pour l'entendre. Un pêcheur qui dit onze, cela ne s'était jamais vu. Goulven a mis une pancarte.\""], hold: ["\"On peut mentir, à nouveau. J'ai essayé ce matin. J'ai dit : 'Douze centimètres.'\" Yvon en tremble encore. \"Il en faisait onze. Personne n'a rien dit.\""] },
        'reef.town.folk1': { thread: ["\"J'ai serré le nœud autour de rien, bien fort.\" Rozenn sourit à ses doigts. \"Je lui ai demandé si la couleur lui plaisait. Elle a dit : 'C'est la même.'\""], truth: ["\"Elle m'a rapporté sa corde. J'en fais un hamac.\" Rozenn compte ses mailles. \"Quarante brasses de peur. Cela fera deux places, et on y dormira très bien.\""], hold: ["\"Elle veut aller jusqu'à la Fosse, maintenant. Alors je file.\" Rozenn ne lève pas la tête. \"Tous les mois, une pelote de plus. Je n'avais jamais eu une cliente qui allait quelque part.\""] },
        'reef.folk-soizic': { thread: ["\"Je tiens de nouveau la lanterne. Hier soir, il m'a dit : 'Attention, vous marchez dessus.' J'ai sauté en l'air.\" Soizic rit encore. \"Et le ragoût de Bleuenn est délicieux. Délicieux ! Vous m'entendez ?\""], truth: ["\"Elle m'a demandé si je savais, pour le fil. J'ai dit oui.\" Soizic redresse une pousse. \"Elle m'a pris l'arrosoir des mains, et elle a arrosé deux rangs sans un mot. Le lendemain, elle est revenue faire le troisième.\""], hold: ["\"Elle est venue jusqu'au premier corail. La corde a tiré deux petits coups. C'est Malo, pour savoir si tout va bien. Elle a tiré deux coups aussi.\" Soizic arrose à côté. \"Ils font cela toute la journée. C'est très bavard, une corde.\""] },
        'reef.folk-tanguy': { thread: ["\"J'ai réussi ma surprise ! Le capitaine m'a demandé ce qu'il y avait dans la cale. J'ai dit : 'Un cordage.' Il m'a cru !\" Tanguy se rembrunit. \"Il s'est assis dessus. C'était un gâteau à la crème.\""], truth: ["\"Elle m'apprend à nager, sur un tabouret. Elle m'a prévenu : 'Je ne te tiens pas.' Je n'ai jamais eu aussi peur.\" Tanguy bombe le torse. \"Douze brasses.\""], hold: ["\"Le capitaine voulait que je grimpe au mât. J'ai dit que j'avais la rougeole.\" Tanguy rayonne. \"Je ne l'ai pas ! Il m'a mis au lit, avec une soupe. C'est merveilleux. Ma conscience me gratte. C'est peut-être la rougeole.\""] },
      },
    },
  ],
};
