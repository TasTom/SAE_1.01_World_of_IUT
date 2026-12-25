// Les Terrasses blondes: a whole region in one file, village included. Pure
// data, no code. Every field is explained in docs/REGION_FORMAT.md. Check with
//   node tools/check-region.mjs gold
import lair from '../lairs/gold.mjs';

export default {
  lair,
  tale: "Le mot qui commence par mer",
  story: { id: 'gold', name: 'Les Terrasses blondes', town: 'Grangeclaire', theme: 'harvest', rank: 10, keeperArt: 'nelle', bossArt: 'colossus',
    places: ['Les Champs hauts', 'Le Moulin sans vent', 'Les Caves à grain', 'Le Grand Grenier'],
    keeper: 'Solène, intendante des semailles', main: 'Le grain qui ne germe plus', material: 'Épi d\'or', relic: 'La première graine',
    weapon: 'Fléau des aires', armor: 'Gilet de paille tressée', boss: 'Le Régisseur des greniers', foes: ['Épouvantail errant', 'Corbeau des moissons'],
    intro: 'Les blés sont hauts toute l\'année, et personne n\'a le droit d\'y toucher. Le Régisseur garde chaque récolte pour un hiver qu\'il est seul à voir venir. Solène, elle, n\'a plus une graine à semer.',
    clue: 'Un moulin ne réclame pas ce qu\'il a fait. Il réclame ce qu\'on lui a pris.',
    question: 'Que poser sur la meule pour que le moulin reparte ?', options: ['Un sac de farine blanche', 'Une poignée de grain entier', 'Une pierre plus lourde'], answer: 1,
    lore: ['La première année, on laissa un sac sur dix au bord du chemin, pour qui passait. La récolte suivante fut la plus belle.', 'Le Régisseur a connu une famine, une seule, il avait six ans. Depuis, il compte. Il n\'a jamais appris à s\'arrêter.'],
    stranger: 'Un fils du Régisseur', dilemma: 'Il connaît le compte exact des greniers. Le lire sur la place ferait honte à son père ; le brûler ferait oublier la faim de l\'enfant qu\'il était.',
    choices: ['Lire le compte sur la place', 'Rendre le compte à la famille'], aftermath: ['Tout le monde a entendu les chiffres. Personne n\'a crié. On a ouvert les portes, et compté ensemble.', 'Le registre dort sous un oreiller. Les greniers sont ouverts, et nul ne demande pourquoi ils étaient fermés.'],
    relief: 'Les terrasses ondulent jusqu\'à l\'horizon. Quand le vent passe, on dirait que la colline respire.' },

  // How the place looks: colours, trees, small growth, creatures.
  look: {
    biome: {
      grass: [150, 136, 62], moss: [122, 124, 58], path: [166, 128, 84], paving: [160, 138, 104], rock: [150, 128, 100], wall: [196, 176, 138],
      water: [36, 84, 112], soil: [122, 94, 58], wood: [150, 104, 62], wheat: [204, 160, 62], leaf: [206, 124, 46],
      trees: ['oak', 'birch', 'oak'], far: ['oak', 'birch', 'oak', 'bush'],
      scatter: [['tuft', 0.06], ['flowers', 0.022], ['bush', 0.006], ['rock', 0.006]], air: 'dust', mist: 0.18,
    },
    foes: [{ model: 'skeleton', tall: 2.3, tint: '#e0b050' }, { model: 'bat', tall: 1.5, tint: '#5a4a62' }],
    boss: { human: { variant: 'guard', hood: false, cape: true, colors: ['#e0b080', '#8a5a24', '#7a5228', '#f0d488', '#5a4028', '#a8702c', '#ffd060', '#fff0a8'] }, tall: 3.4, wears: ['shears', 'crown'], glow: '#ffe080', light: [2, 1.4, 0.5], emitter: 'spark' },
  },

  bestiary: {
    foes: [
      ['Un épouvantail qu\'on a laissé seul trop longtemps, et qui a fini par faire son travail.', 'Il brise la garde à grands coups de bras ; frappez pendant qu\'il se redresse.', 'Feu'],
      ['Un corbeau gras comme une oie, qui n\'a plus peur de rien ni de personne.', 'Il pique puis draine ; ne laissez pas l\'aura tomber à zéro.', 'Lame'],
    ],
    boss: ['Un vieil homme en armure de clefs, qui compte à voix haute même quand il se bat.', 'Il se soigne sur ses réserves ; gardez vos meilleurs coups pour ce moment.', 'Partage'],
  },

  delve: {
    theme: { ground: 'stonefloor', wall: 'stone', floor: 'stonefloor', path: 'wood', accent: 'gold', motif: 'vein',
      names: ['Trappe à grain', 'Silo bas', 'Salle des balances', 'Réserve scellée', 'Chambre des comptes', 'Le dernier silo'] },
    altar: ['Une balance de cuivre attend, un plateau chargé de poussière, l\'autre vide.', 'Quand vous approchez la main, le plateau vide descend un peu, par politesse.'],
    trap: ['Une trappe à grain s\'ouvre dans le sol, masquée par de la paille fraîche.', 'Elle servait à remplir les silos. Elle ne sait pas distinguer un sac d\'un voyageur.'],
    echo: ['Des barres de compte couvrent le mur, par paquets de cinq, jusqu\'au plafond.', 'Tout en bas, d\'une main d\'enfant : "encore faim".'],
  },

  town: {
    ground: 'grass',
    halls: { floorColor: 'plank', wallColor: 'wheat', accent: 'gold', litter: 'wheat' },
    patches: [[22, 20, 7, 3.4, 'wheat'], [45, 21, 9, 3.2, 'wheat'], [57, 8, 5, 3, 'wheat'], [24, 9, 5, 2, 'moss']],
    trees: [[3, 3, 'oak'], [4, 9, 'birch'], [3, 21, 'oak'], [11, 22, 'birch'], [38, 3, 'oak'], [58, 22, 'oak'], [59, 3, 'birch'], [36, 9, 'bush'], [38, 18, 'birch']],
    monuments: [
      { model: 'mill', blocks: [4, 4], wide: 3.2, tall: 4.4, even: true, at: [[23, 6]] },
      { model: 'rockB', paint: 'wheat', blocks: [2, 2], wide: 2.2, tall: 1.5, at: [[9, 18], [49, 23], [56, 12]] },
      { model: 'crate', wide: 1, tall: 0.9, at: [[19, 11], [41, 10], [55, 21]] },
      { model: 'barrel', wide: 1, tall: 1, at: [[18, 11], [40, 10]] },
    ],
    folk: [
      { name: 'Basile, faucheur sans travail', art: 'orren', at: [18, 17], text: [
        'Basile aiguise une faux qui n\'a pas servi depuis trois ans.',
        'Le blé est mur, vous le voyez comme moi. Et nous, on achète notre pain.',
        'Si le moulin tourne un jour, je veux l\'entendre le premier.'] },
      { name: 'Clémence, boulangère patiente', art: 'lys', at: [54, 18], text: [
        'Clémence pétrit une pâte presque vide, par habitude du geste.',
        'La farine du Régisseur a dix ans. Elle a le goût de la cave et du silence.',
        'Rapportez-moi trois épis frais, et la place sentira enfin quelque chose.'] },
    ],
    inn: {
      notice: ['Un tableau noir, avec le plat du jour écrit une fois pour toutes.', '"Soupe." En dessous, une autre main : "encore ?"', 'Et plus bas, une troisième : "oui, mais ensemble".'],
      keeper: { name: 'Gildas, aubergiste des moissons', text: ['Gildas remplit votre bol jusqu\'au bord, puis hésite et ajoute une louche.', 'On n\'a jamais refusé une table ici. Même les années où il n\'y avait que la table.', 'La passe des Confins est à l\'ouest, par la route. Tiphaine vous dira que je cuisine mal.'] },
    },
    workshop: {
      notice: ['Des gerbes sèches pendent aux poutres, nouées de fil rouge.', 'Chaque nœud porte le nom d\'un champ qu\'on ne fauche plus.', '"Tresser, c\'est faire tenir du léger", dit l\'enseigne.'],
      keeper: { name: 'Ondine, tresseuse de paille', text: ['Ondine tresse sans regarder ses doigts, les yeux sur les collines.', 'La paille arrête mieux un coup que le cuir, si on lui laisse de la place.', 'Apportez-moi des épis d\'or, je vous montrerai.'],
        service: { kind: 'upgrade', stat: 'hp', amount: 4, item: 'gold.material', count: 3,
          label: 'Tresser une doublure de paille (+4 vie max) / 3 Épi d\'or',
          hint: 'Ondine peut tresser une doublure légère sous votre protection.',
          done: 'Ondine tire sur la tresse : elle tient. Une seconde vous ferait transpirer pour rien.',
          result: 'Ondine glisse une tresse dorée sous votre protection. Vous respirez plus large. Vie max +4.' } },
    },
    rumors: {
      done: 'On a semé hier. Tout le village est venu regarder la terre, comme si elle allait parler.',
      choices: ['Le compte est cloué sur la porte du grenier. Les enfants apprennent à lire dessus.', 'Le fils du Régisseur porte les sacs lui-même. On ne lui demande rien, on lui fait de la place.'],
      errand: 'Clémence a fait trois pains. Il en reste un quart, et il est gardé par le chat.',
      finale: 'Il paraît que Clairval a une aube toute neuve. Nous, on aimerait surtout une averse.',
      usual: 'Les corbeaux mangent mieux que nous. Ils n\'ont pas de clef, eux, ils ont des ailes.',
    },
  },

  zone: {
    since: 7,
    size: [188, 120],
    entry: [3, 60],

    parts: [
      { name: "Le Grand Grenier", levels: '39 à 40', box: [132, 60, 56, 60], ground: ['grass', 'moss'], growth: { kinds: ['oak', 'birch'], thickets: 0.12, lone: 0.012 } },
      { name: "Le Moulin sans vent", levels: '38 à 39', box: [84, 0, 104, 46], ground: ['grass', 'moss'], growth: { kinds: ['birch', 'oak', 'bush'], thickets: 0.18, lone: 0.016 } },
      { name: "Les Caves à grain", levels: '38 à 39', box: [44, 72, 84, 48], ground: ['moss', 'grass'], growth: { kinds: ['oak', 'rock', 'birch'], thickets: 0.24, lone: 0.02 } },
      { name: "Les Champs hauts", levels: '37 à 38', ground: ['grass', 'moss'], growth: { kinds: ['oak', 'birch', 'bush'], thickets: 0.16, lone: 0.014 } },
    ],

    channels: [{ width: 1.4, points: [[126, 1], [122, 14], [126, 32], [120, 46], [124, 62], [118, 90], [124, 118]] }],
    ponds: [[70, 18, 4], [40, 110, 4], [168, 48, 4]],

    // Dry-stone terraces, low enough to look over.
    ridges: [
      { width: 1, height: 0.42, points: [[6, 40], [22, 42], [44, 32], [70, 28], [92, 18]] },
      { width: 1, height: 0.42, points: [[40, 54], [58, 50], [84, 48], [108, 46]] },
      { width: 1, height: 0.42, points: [[6, 72], [30, 70], [52, 68], [72, 72]] },
      { width: 1, height: 0.42, points: [[134, 36], [152, 34], [174, 30]] },
      { width: 1.8, points: [[84, 114], [98, 110], [116, 112]] },
    ],

    ways: [
      { width: 1.3, points: [[1, 60], [18, 58], [34, 46], [54, 40], [76, 38], [96, 28], [114, 22]] },
      { width: 1.2, points: [[54, 40], [62, 58], [84, 62], [108, 70], [130, 80], [142, 80], [156, 84]] },
      { width: 0.9, points: [[84, 62], [80, 80], [66, 92], [44, 98], [24, 92], [16, 76], [18, 58]] },
      { width: 0.9, points: [[80, 80], [92, 92], [108, 98]] },
      { width: 0.9, points: [[34, 46], [26, 32], [38, 16], [58, 12]] },
      { width: 0.9, points: [[114, 22], [136, 26], [158, 20], [172, 22]] },
      { width: 0.9, points: [[136, 26], [142, 46], [134, 60], [130, 80]] },
    ],

    walls: [
      { box: [136, 66, 46, 38], floor: 'flagstone' },
      { box: [97, 88, 21, 17], floor: 'stonefloor' },
      { box: [56, 85, 17, 13], floor: 'stonefloor' },
    ],

    fields: [
      [6, 46, 18, 9], [40, 44, 13, 7], [60, 40, 20, 6], [66, 52, 18, 8], [90, 52, 24, 12], [30, 74, 24, 14],
      [46, 18, 20, 12], [84, 6, 24, 10], [142, 8, 24, 9], [146, 50, 16, 9], [6, 100, 26, 12],
    ],

    monuments: [
      { model: 'mill', blocks: [4, 4], wide: 3.6, tall: 5.2, even: true, at: [[115, 15], [59, 7], [150, 40], [20, 26]] },
      { model: 'scarecrow', wide: 1, tall: 2.3, at: [[12, 50], [46, 47], [71, 43], [74, 56], [98, 58], [108, 55], [40, 80], [55, 24], [94, 10], [152, 12], [17, 106]] },
      { model: 'rockB', paint: 'wheat', blocks: [2, 2], wide: 2.4, tall: 1.7,
        at: [[28, 55], [58, 47], [88, 57], [116, 60], [36, 90], [70, 34], [103, 20], [140, 30], [166, 26], [148, 72], [154, 72], [160, 72], [166, 72], [172, 72], [148, 98], [154, 98], [160, 98], [166, 98], [176, 80], [176, 88]] },
      { model: 'column', paint: 'wall', blocks: [1, 1], wide: 1.4, tall: 3, even: true, at: [[144, 74], [144, 92], [170, 76], [170, 94], [157, 75], [157, 94]] },
      // Hoarded grain, heaped around the keeper of the barn.
      { model: 'rockB', paint: 'wheat', blocks: [3, 2], wide: 3.4, tall: 2.1, at: [[149, 79], [152, 90], [167, 79], [166, 91], [159, 77]] },
      { model: 'crate', wide: 1, tall: 0.9, at: [[153, 78], [163, 92], [170, 88], [100, 91], [102, 91], [100, 102], [115, 102], [60, 88], [62, 88], [70, 95], [140, 70], [141, 70], [140, 100], [179, 70]] },
      { model: 'barrel', wide: 1, tall: 1, at: [[104, 91], [114, 91], [115, 91], [59, 95], [142, 100], [179, 100], [178, 100]] },
      { model: 'fence', blocks: [4, 1], wide: 4, tall: 0.9, even: true, at: [[10, 56], [22, 53], [66, 48], [94, 50], [104, 66], [146, 60], [90, 18]] },
      // Ferréol's pen, open to the east: fences to the north and the south, straw to the west.
      { model: 'fence', blocks: [4, 1], wide: 4, tall: 0.9, even: true, at: [[58, 61], [58, 66]] },
      { model: 'fence', blocks: [3, 1], wide: 3, tall: 0.9, even: true, at: [[61, 61], [61, 66]] },
      { model: 'rockB', paint: 'wheat', blocks: [1, 2], wide: 1.3, tall: 1, at: [[56, 63], [56, 65]] },
    ],

    clearings: [[114, 22, 7], [158, 84, 9], [12, 61, 5], [84, 63, 4], [130, 79, 4]],

    places: {
      relic: [61, 14], resources: [[25, 35], [168, 19], [12, 96]], lore: [[107, 25], [112, 94]],
      puzzle: [114, 19], stranger: [80, 42], supplies: [47, 101], foes: [[42, 41], [88, 90]], boss: [160, 85],
    },

    creatures: [
      { foe: 0, glyph: 'shade', at: [[14, 56, 37], [30, 28, 37], [66, 55, 38], [74, 86, 38], [20, 84, 38], [104, 99, 39], [136, 43, 39], [150, 82, 40]] },
      { foe: 1, glyph: 'shade', at: [[46, 14, 37], [68, 38, 38], [102, 66, 38], [132, 27, 38], [154, 23, 39], [34, 97, 38]] },
    ],

    camps: [
      { id: 'camp-reapers', at: [57, 36], name: "Le feu des faucheurs" },
      { id: 'camp-gate', at: [126, 84], name: "Le feu devant les portes" },
    ],
    chests: [
      { id: 'chest-hay', at: [17, 111], name: "Une botte trop lourde", loot: { tonic: 2 }, gold: 26 },
      { id: 'chest-cellar', at: [101, 101], name: "Un silo oublie", loot: { tonic: 1 }, gold: 32 },
      { id: 'chest-ledger', at: [174, 85], name: "Le coffre des comptes", loot: { elixir: 1 }, gold: 40 },
      { id: 'chest-seed', at: [160, 45], name: "Un sac de semence", loot: { tonic: 1 }, gold: 12 },
    ],
    signs: [
      { id: 'sign-field', at: [9, 63], name: "La borne des champs", text: ["Défense de faucher. Défense de glaner.", "Dessous, au couteau : \"Défense d'avoir faim ?\""] },
      { id: 'sign-fork', at: [57, 44], name: "Le poteau des terrasses", text: ["Au nord-est : le Moulin sans vent.", "Au sud-est : les caves, puis le Grand Grenier."] },
      { id: 'sign-gate', at: [134, 73], name: "L'écriteau du grenier", text: ["\"Fermé jusqu'à l'hiver.\"", "L'année n'est pas précisée. Les portes suivent la meule du moulin."] },
      { id: 'tally-1', at: [36, 20], name: "La première encoche", text: ["\"An un. Un sac sur dix au bord du chemin.\"", "L'encoche est large, faite sans se presser."] },
      { id: 'tally-2', at: [62, 95], name: "La deuxième encoche", text: ["\"An douze. Un sac sur cent. On verra.\"", "Le couteau a tremblé."] },
      { id: 'tally-3', at: [165, 16], name: "La dernière encoche", text: ["\"An vingt. Rien au bord du chemin. Personne n'est passé, de toute façon.\"", "Il y a pourtant des traces de pas."] },
      // The tale: twenty years of small repairs, and nobody who can say the word.
      { id: 'tale-fence', at: [77, 41], name: "Une barrière trop bien réparée", look: 'gold-fence', gone: { chose: { 'gold.tale5': ['whole', 'change', 'field'] } }, text: ["On l'a réparée vingt fois. La première année, avec un clou. La dernière, avec onze clous, de la paille tressée et une couche de vernis.", "Un papier est plié entre deux planches : \"Elle grinçait un peu. C'était ça ?\""] },
      { id: 'tale-sheaf', at: [58, 52], name: "Une gerbe au bord du sentier", look: 'gold-sheaf', gone: { chose: { 'gold.tale5': ['whole', 'change', 'field'] } }, text: ["Du blé coupé cette nuit. La gerbe est liée si droit qu'elle pourrait servir de règle. Les tiges sont longues : on a coupé très haut.", "Un papier est passé sous le lien : \"Pas trop court, cette fois. C'était ça ?\""] },
      { id: 'tale-soup', at: [54, 45], name: "Une soupe sous trois torchons", look: 'gold-soup', gone: { chose: { 'gold.tale5': ['whole', 'change', 'field'] } }, text: ["Elle est encore chaude. Il y a une cuillère, et une deuxième cuillère, au cas où la première ne plairait pas.", "Un papier est collé au couvercle : \"Moins de sel que l'an dernier. C'était le sel ?\""] },
      { id: 'tale-pig-1', at: [73, 64], name: "Lundi, porcelet", look: 'gold-piglet', verb: 'Regarder', trial: 'gold.tale3', after: { asked: 'gold.tale3' }, gone: { told: ['trial:gold.tale3'] }, text: ["Il ne veut pas y aller. Il ne veut jamais y aller.", "Ferréol donnera le départ, au nord."] },
      { id: 'tale-pig-2', at: [75, 63], name: "Mardi, porcelet", look: 'gold-piglet', verb: 'Regarder', trial: 'gold.tale3', after: { asked: 'gold.tale3' }, gone: { told: ['trial:gold.tale3'] }, text: ["Il suit Lundi, faute de mieux.", "Ferréol donnera le départ, au nord."] },
      { id: 'tale-pig-3', at: [79, 59], name: "Mercredi, porcelet", look: 'gold-piglet', verb: 'Regarder', trial: 'gold.tale3', after: { asked: 'gold.tale3' }, gone: { told: ['trial:gold.tale3'] }, text: ["Il est plus rond que les autres. On l'appelle beaucoup, et il croit que c'est pour lui.", "Ferréol donnera le départ, au nord."] },
      { id: 'tale-pig-4', at: [84, 64], name: "Jeudi, porcelet", look: 'gold-piglet', verb: 'Regarder', trial: 'gold.tale3', after: { asked: 'gold.tale3' }, gone: { told: ['trial:gold.tale3'] }, text: ["Il se prend déjà pour Vendredi.", "Ferréol donnera le départ, au nord."] },
      { id: 'tale-pig-5', at: [70, 58], name: "Vendredi, porcelet", look: 'gold-piglet', verb: 'Regarder', trial: 'gold.tale3', after: { asked: 'gold.tale3' }, gone: { told: ['trial:gold.tale3'] }, text: ["Il sent le poisson. Personne ne sait où il en trouve.", "Ferréol donnera le départ, au nord."] },
      { id: 'tale-pig-6', at: [85, 59], name: "Samedi, porcelet", look: 'gold-piglet', verb: 'Regarder', trial: 'gold.tale3', after: { asked: 'gold.tale3' }, gone: { told: ['trial:gold.tale3'] }, text: ["Il s'est roulé dans quelque chose. Il en est très fier.", "Ferréol donnera le départ, au nord."] },
      { id: 'tale-litter', at: [59, 64], name: "Six porcelets en rang", look: 'gold-litter', verb: 'Regarder', after: { told: ['trial:gold.tale3'] }, gone: { chose: { 'gold.tale5': ['whole', 'change', 'field'] } }, text: ["Lundi, Mardi, Mercredi, Jeudi, Vendredi, Samedi. Ils dorment dans l'ordre.", "Quelqu'un, au loin, dit \"mer...\". Une oreille se lève."] },
      { id: 'tale-litter-after', at: [59, 63], name: "Cinq porcelets en rang, et un debout", look: 'gold-waiting', verb: 'Regarder', after: { chose: { 'gold.tale5': ['whole', 'change', 'field'] } }, text: ["Mercredi attend à l'entrée. Depuis que l'on finit le mot, plus personne ne l'appelle par erreur.", "Alors Ferréol l'appelle exprès, tous les soirs. Il a prévu de quoi le recevoir."] },
      { id: 'tale-trough', at: [76, 33], name: "L'abreuvoir aux chevaux", look: 'gold-trough', wide: 1, text: ["Une auge de pierre, longue comme une barque. L'eau est très lisse. On dirait qu'elle attend la fin d'une phrase.", "Le bord est usé à deux endroits : là où l'on boit, et là où l'on s'accoude."] },
      { id: 'tale-chair', at: [11, 66], name: "Une chaise en plein champ", look: 'gold-chair', after: { chose: { 'gold.tale5': ['whole'] } }, text: ["Elle est tournée vers le couchant. On y a mis un coussin, puis un deuxième coussin.", "Un papier est épinglé au dossier. C'est l'écriture de Ferréol : \"Restez assise. Je m'occupe du reste. Mal, mais je m'en occupe.\""] },
      { id: 'tale-fence-whole', at: [76, 41], name: "Une barrière très mal réparée", look: 'gold-crooked', after: { chose: { 'gold.tale5': ['whole'] } }, text: ["Une planche est à l'envers, et les clous dépassent. Ferréol l'a réparée lui-même. Elle tient par amour-propre.", "Un papier est coincé dessous. L'autre écriture : \"Elle est très bien comme ça.\""] },
      { id: 'tale-jar', at: [54, 42], name: "Le pot aux petits mercis", look: 'gold-jar', after: { chose: { 'gold.tale5': ['change'] } }, text: ["Un pot de grès, au bord du chemin, plein de papiers pliés. \"Prenez-en un. Laissez-en un.\" Il est plus plein qu'hier.", "Vous en ouvrez un. \"Merci d'avoir tenu la porte. C'était en mars.\""] },
      { id: 'tale-hammers', at: [37, 50], name: "Deux marteaux sur un poteau", look: 'gold-hammers', after: { chose: { 'gold.tale5': ['field'] } }, text: ["Le poteau est planté juste à mi-chemin entre chez lui et chez elle. Ferréol a mesuré. Deux marteaux y pendent, manche contre manche.", "En dessous, des encoches, toujours par deux. Personne n'a noté qui avait commencé."] },
    ],
    duels: [{ id: 'tale-mule', at: [79, 32], foe: 0, name: "Brave, mulet reconnaissant", level: 38, after: { asked: 'gold.tale4' }, hold: 7, wait: ["\"Merci d'être là !\" Brave aura fini de remercier", "Brave aura fini", "Il cherche s'il n'a oublié personne."],
      says: ["\"Merci pour la pluie d'avant-hier !\" Il s'incline. Vous aussi, mais c'est le choc.", "\"Merci à ce caillou ! Il n'a jamais dit un mot plus haut que l'autre !\"", "\"Merci à vos chaussures ! Elles sont venues jusqu'ici, et sur des jambes !\"", "\"Merci à la mouche ! Elle est revenue !\"", "\"Merci pour l'avoine d'hier ! Et pour celle de demain, on ne sait jamais !\"", "\"Et merci...\" Il s'arrête. Il reste quelque chose au fond. \"Ah. Celui-là n'est pas à moi.\""],
      own: { key: 'brave', pattern: ['attack', 'heavy', 'attack', 'drain'], element: 'terre', bestiary: ["Un mulet de labour qui a bu un merci. Il était têtu. Il est devenu reconnaissant, avec la même énergie.", "Il ne vous veut que du bien, et il pèse une tonne. Gardez au deuxième temps, pour l'accolade. Restez sept tours : il aura remercié tout le monde.", 'Air'] },
      dawn: "Brave a remercié la pluie, un caillou, une mouche et vos chaussures. Il ne lui en reste qu'un, coincé en travers depuis vingt ans. Il tousse. Quelque chose de tiède et de très lourd tombe dans votre sac, et le mulet redevient un mulet." }],
    people: [
      { id: 'folk-ysee', at: [14, 64], name: "Ysée, glaneuse de nuit", text: "Ce que le vent couche n'est à personne. J'aide un peu le vent.", gone: { during: 'gold.tale3' } },
      { id: 'folk-ferreol', at: [62, 44], name: "Ferréol, arpenteur des terrasses", text: "Il y a onze champs. Le Régisseur en compte douze. Je cherche encore l'autre." },
      { id: 'folk-amance', at: [108, 28], name: "Amance, meunière sans farine", text: "Il ne manque pas de vent. Il lui manque une raison de tourner." },
      { id: 'folk-ysee-asleep', at: [59, 60], name: "Ysée, qui dort debout", like: 'gold.folk-ysee', text: "Elle a la joue contre la barrière et le marteau dans la main. De temps en temps, elle plante un clou en rêve.", after: { during: 'gold.tale3' } },
      { id: 'folk-tally', at: [73, 33], name: "Un greffier au bord de l'eau", text: "\"Six cent onze gorgées depuis ce matin. Ne le faites pas rire, je perds le compte.\"", after: { asked: 'gold.tale4' }, gone: { chose: { 'gold.tale5': ['whole', 'change', 'field'] } } },
      { id: 'folk-brave', at: [78, 32], name: "Brave, mulet", beast: 'gold.brave', text: "\"Je ne remercie plus que sur demande. Cela repose.\" Il souffle quand même un mot gentil à l'herbe, avant de la manger.", after: { slain: ['gold.tale-mule'] } },
    ],
    lights: [[118, 21], [100, 95], [112, 101], [148, 80], [148, 88], [166, 84]],

    barrier: { id: 'doors', x: 136, from: 74, to: 86, name: "Les portes du grenier", text: ["Trois barres de chêne, et pas une serrure.", "Elles sont liées à la meule du Moulin sans vent, au nord : qu'il tourne, et elles se lèvent."] },
  },

  errands: [
    {
      id: 'gold.bread', town: 'gold.town', giver: 'gold.town.folk1', name: "Trois épis pour un pain",
      offer: ["Clémence souffle sur une farine grise qui ne s'envole même plus.", "Avec trois épis frais, je refais un levain. Avec un levain, je refais une boulangerie.", "Ils poussent partout, dehors. Il suffit d'oser."],
      reminder: "Trois épis d'or, à cueillir dans les Terrasses blondes.",
      complete: ["Clémence écrase le grain dans sa paume et ferme les yeux.", "\"Voilà. C'est cette odeur-là que je cherchais.\""],
      after: "Le four de Clémence fume. Quelqu'un a déjà volé la croûte.",
      needs: [{ kind: 'item', item: 'gold.material', count: 3, take: true, label: "Trois épis d'or cueillis" }],
      reward: { gold: 50, xp: 20, item: 'elixir', count: 1 },
    },
    {
      id: 'gold.tally', town: 'gold.wild', giver: 'gold.folk-ferreol', name: "Le douzième champ",
      offer: ["Ferréol déroule un plan plus long que lui.", "Trois encoches racontent comment on est passé du partage à la serrure. Je n'en ai lu aucune en entier.", "Trouvez-les. Je crois que le douzième champ, c'est le bord du chemin."],
      reminder: "Trois encoches : au nord-ouest, dans la petite cave du sud, et tout à l'est des terrasses.",
      complete: ["Ferréol raye le chiffre onze et écrit douze, bien appuyé.", "\"Il n'a jamais disparu. On a juste cessé d'y poser des sacs.\""],
      after: "Ferréol pose un sac au bord du chemin, puis se cache pour voir qui passe.",
      needs: [
        { kind: 'event', event: 'read:gold.tally-1', label: "Première encoche lue" },
        { kind: 'event', event: 'read:gold.tally-2', label: "Deuxième encoche lue" },
        { kind: 'event', event: 'read:gold.tally-3', label: "Dernière encoche lue" },
      ],
      reward: { gold: 62, xp: 20 },
    },
    {
      id: 'gold.crows', town: 'gold.wild', giver: 'gold.folk-ysee', name: "Plus gras que des oies",
      offer: ["Ysée montre trois corbeaux du menton, sans lever la main.", "Ils me suivent. Je glane un épi, ils en prennent deux, et ils rient. Si, si, ils rient.", "Trois de moins, et j'aurai de quoi remplir un bol."],
      reminder: "Trois corbeaux : au nord-ouest, près du chemin du moulin, et sur la route du grenier.",
      complete: ["Ysée tend l'oreille. Rien ne rit.", "\"C'est beau, un champ poli.\""],
      after: "Ysée glane à la lune, un panier à chaque bras.",
      needs: [{ kind: 'slain', ids: ['gold.roam1-1', 'gold.roam1-2', 'gold.roam1-3'], label: "Corbeaux des moissons chassés" }],
      reward: { gold: 56, xp: 20, item: 'tonic', count: 3 },
    },
    {
      id: 'gold.seed', town: 'gold.wild', giver: 'gold.folk-amance', name: "La semence cachée",
      offer: ["Amance passe la main sur une meule froide.", "Ma mère avait caché un sac de semence avant que les portes ferment. À l'est, près d'un petit moulin.", "Je ne peux pas quitter celui-ci. S'il repart et que je ne suis pas là, il m'en voudra."],
      reminder: "Le sac est à l'est de la rivière, au sud du petit moulin.",
      complete: ["Amance ouvre le sac, prend une graine, une seule, et referme.", "\"Le reste, c'est pour la terre. Celle-ci, c'est pour me souvenir.\""],
      after: "Amance parle à la meule. La meule grince, ce qui est déjà une réponse.",
      needs: [{ kind: 'looted', id: 'gold.chest-seed', label: "Sac de semence retrouvé" }],
      reward: { gold: 58, xp: 20, item: 'gold.material', count: 2 },
    },
    // --- Le mot qui commence par mer: he wanted to say it better, later. Later went on for twenty years.
    {
      id: 'gold.tale1', tale: 1, share: 'tale', requires: ['gold.tally'], town: 'gold.wild', giver: 'gold.folk-ferreol', name: "On m'a encore rendu service",
      offer: ["\"Vous savez garder un secret ? On me rend service.\" Ferréol regarde derrière lui. \"La nuit. Depuis vingt ans. Je me couche avec une barrière cassée, je me lève avec une barrière neuve. La semaine dernière, on m'a reprisé une chaussette. Je dormais dedans.\"",
        "\"Et chaque année, c'est pire. Au début, c'était une bûche ou deux. Maintenant, on me range les pommes par taille. L'hiver dernier, on a déneigé mon toit. Il n'avait pas neigé.\"",
        "\"Je suis arpenteur. Ce qui me dépasse, je le mesure. Mais là, je ne sais pas par quel bout le prendre. Allez voir, vous : la barrière, la gerbe et la soupe. C'est tout frais de cette nuit.\""],
      reminder: "Examiner ce qu'on a laissé cette nuit chez Ferréol : une barrière, à l'est, une gerbe, au sud, sur le sentier, et une soupe, à l'ouest.",
      needs: [
        { kind: 'event', event: 'read:gold.tale-fence', label: "Barrière examinée, à l'est de Ferréol" },
        { kind: 'event', event: 'read:gold.tale-sheaf', label: "Gerbe examinée, au sud, sur le sentier" },
        { kind: 'event', event: 'read:gold.tale-soup', label: "Soupe examinée, à l'ouest de Ferréol" },
      ],
      prompt: ["Vous racontez les onze clous, les tiges longues, la deuxième cuillère. À chaque fois, Ferréol rentre un peu la tête, comme si on lui lisait une facture.", "\"Bon. Et qu'est-ce qu'on me veut, à la fin ?\""],
      options: [
        { value: 'paid', label: "Être payé", wrong: "\"En vingt ans, pas une note. J'ai regardé sous la soupe.\" Ferréol soupire. \"J'aurais préféré. Une note, cela se mesure. Relisez-moi ces papiers. On n'y demande pas combien. On y demande autre chose.\"" },
        { value: 'mock', label: "Se moquer de vous", wrong: "\"Avec une soupe aussi bonne ?\" Il y pense quand même. \"Quand on se moque, on ne change pas le sel d'une année sur l'autre. On garde ce qui marche. Relisez les trois papiers. C'est trois fois la même question.\"" },
        { value: 'fault', label: "Savoir ce qui n'allait pas", line: ["\"'C'était ça ?'\" relit Ferréol. \"'C'était le sel ?'\" Il pose les papiers l'un à côté de l'autre, bien droits. \"Quelqu'un croit m'avoir fait du tort, et cherche lequel. Depuis vingt ans. Il n'y en a pas. Il n'y en a jamais eu.\"",
          "\"Alors pourquoi je n'ai rien dit ? On dit quelque chose, dans ces cas-là. Il y a un mot. Je l'ai sur la langue. Mer... Mer...\" Il lève un doigt. \"Mercredi !\"", "Un porcelet arrive au galop et s'assoit devant lui, ravi. \"Non\", dit Ferréol. \"Pas toi.\""], reward: { gold: 56, xp: 20, item: 'tonic', count: 2 } },
      ],
      after: "Ferréol a mis un mot sur sa barrière : \"Elle était très bien.\" Au matin, on l'avait repeinte.",
    },
    {
      id: 'gold.tale2', tale: 2, share: 'tale', requires: ['gold.tale1'], town: 'gold.wild', giver: 'gold.folk-ferreol', name: "Mercredi n'y est pour rien",
      offer: ["\"C'est Mercredi. J'en ai six, un par jour de la semaine. Le septième est une longue histoire.\" Le porcelet attend la suite. \"Ici, tout le monde cherche ce mot-là, et tout le monde finit par appeler mon cochon. Il est devenu très sociable.\"",
        "\"On rend service aux autres aussi, la nuit. Je l'ai bien vu à leurs volets. Demandez-leur ce qu'on leur a fait. Et surtout, écoutez l'endroit où ils s'arrêtent.\"",
        "\"Moi, je note. À nous tous, on aura peut-être le mot entier.\""],
      reminder: "Interroger Ysée, à l'entrée des Champs hauts, Basile et Clémence, à Grangeclaire, puis Amance, au Moulin sans vent. Écouter où leurs phrases s'arrêtent.",
      hears: {
        'gold.folk-ysee': ["\"À moi ? Non. On ne me rend pas service, à moi. Tiens. Je n'y avais jamais pensé.\" Ysée parle du coin de la bouche. Dans l'autre coin, il y a un clou.", "\"Et Ferréol, il va bien ? Il n'a rien dit, pour la soupe ? Non. Il m'a dit qu'il faisait beau. Il me dit toujours qu'il fait beau.\" Elle frotte ses mains sur son tablier. Il lui manque de la peau aux deux pouces."],
        'gold.town.folk0': ["\"On m'a affûté ma faux. MA faux. Mieux que moi.\" Basile n'en est pas remis. \"J'étais si content que je suis sorti en chemise. Je voulais dire mer... La mer, c'est loin, il paraît.\"", "\"On dit que c'est plat.\" Il aiguise très fort. \"De quoi est-ce qu'on parlait ?\""],
        'gold.town.folk1': ["\"Un matin, j'ai trouvé du bois devant le four. Coupé, sec, de quoi passer l'hiver. J'ai fait un gâteau, et j'ai voulu écrire un mot dessus, en sucre.\" Clémence dessine dans la farine. \"M, E, R. Après, ma main est partie toute seule.\"", "\"Cela a donné : 'Merveilleux temps pour la saison.' Il a fallu un très grand gâteau.\""],
        'gold.folk-amance': ["\"On m'a graissé la meule, la nuit la plus froide de l'année. J'ai ouvert la porte et j'ai crié dans le noir : mer...\" Amance rougit. \"Rien. Le trou. Alors j'ai crié : 'Merle !' Il fallait bien finir.\"", "\"Il y en a un qui a répondu. Pas la personne. Le merle.\""],
      },
      needs: [
        { kind: 'event', event: 'hear:gold.tale2:gold.folk-ysee', label: "Ysée entendue, à l'entrée des Champs hauts" },
        { kind: 'event', event: 'hear:gold.tale2:gold.town.folk0', label: "Basile entendu, à Grangeclaire" },
        { kind: 'event', event: 'hear:gold.tale2:gold.town.folk1', label: "Clémence entendue, à Grangeclaire" },
        { kind: 'event', event: 'hear:gold.tale2:gold.folk-amance', label: "Amance entendue, au Moulin sans vent" },
      ],
      prompt: ["Ferréol a fait une colonne : la mer, merveilleux temps, merle. Mercredi est assis dessus.", "\"Chacun a reçu quelque chose, et chacun a déraillé au même endroit. Alors ? Quel est le mot ?\""],
      options: [
        { value: 'wednesday', label: "Mercredi", wrong: "Le porcelet se lève, salue, et se rassoit. \"Vous voyez ?\" dit Ferréol. \"On y tombe tous. Mais personne ne court dehors en chemise pour annoncer le jour de la semaine. Reprenez. Qu'est-ce qu'on crie à quelqu'un qui vous a graissé la meule ?\"" },
        { value: 'sorry', label: "Pardon", wrong: "\"Cela ne commence pas par mer.\" Ferréol vérifie, lettre par lettre. \"Et pardon, c'est l'autre qui nous le demande, toutes les nuits, avec des clous. Nous, on lui doit le contraire.\"" },
        { value: 'thanks', label: "Merci", line: ["\"Merci\", dites-vous. Le mot fait un drôle de bruit, ici. \"Mer...\" répète Ferréol. \"Et après, vous faites comment ?\" Vous le redites. Il regarde votre bouche, comme on regarde un tour de cartes.",
          "\"C'était donc cela.\" Il s'assoit. \"Vingt ans de barrières, et pas un de nous ne l'a dit. Moi non plus. J'ai dû parler d'autre chose.\"", "\"Et à qui faut-il le dire ? Je n'ai jamais vu que ses clous.\" Vous pensez à un clou, au coin d'une bouche. \"Ce soir, je ne dors pas\", décide Ferréol. \"Je laisse la porte ouverte, et je regarde.\""], reward: { gold: 60, xp: 20, item: 'gold.material', count: 2 } },
      ],
      after: "Ferréol s'entraîne devant sa barrière. Il a trouvé \"mercerie\". Mercredi l'encourage.",
    },
    {
      id: 'gold.tale3', tale: 3, share: 'tale', requires: ['gold.tale2'], town: 'gold.wild', giver: 'gold.folk-ferreol', name: "Une nuit de congé",
      offer: ["\"Moins fort. Elle dort.\" Ferréol montre l'enclos, au bout du sentier du sud. \"Je l'ai trouvée debout contre la barrière, le marteau à la main. C'est Ysée. Ysée ! En vingt ans, on n'a parlé que du temps qu'il fait.\"",
        "\"J'ai voulu lui mettre ma veste sur les épaules. Elle l'avait déjà reprisée.\"",
        "\"Elle venait rentrer mes six cochons. C'était donc elle. Je les croyais bien élevés.\" Il tape sur sa jambe raide. \"Moi, je ne peux pas leur courir après. Faites-le. Que ce soit fait une fois sans elle.\""],
      reminder: "Demander le départ à Ferréol, puis rentrer les six porcelets dans l'enclos, au sud, sans les serrer de trop près. L'entrée est à l'est.",
      trial: { label: "Rentrer les cochons sans la réveiller", text: ["\"Un cochon va toujours là où vous n'êtes pas. Passez derrière eux et marchez vers l'enclos : ils croiront que l'idée vient d'eux. L'entrée est du côté de l'est.\"", "\"De loin, ils s'arrêtent. De trop près, ils crient. Au quatrième cri, elle se réveille et elle finit le travail. Je la connais.\" Ferréol réfléchit. \"Non. Justement.\"", "Les six porcelets sont au sud, dans le blé, à l'est de l'enclos."] },
      needs: [{ kind: 'event', event: 'trial:gold.tale3', label: "Six porcelets rentrés, et Ysée endormie" }],
      complete: ["Ysée arrive en courant, le marteau à la main. \"Les cochons !\" Ils sont rentrés. \"Qui a fait ça ?\" Vous dites que c'est vous. Elle cherche ce qu'on répond, dans ces cas-là. Elle n'en a aucune idée. On ne lui en a jamais donné l'occasion. Elle repart chez elle en se retournant trois fois.",
        "\"J'avais la jambe cassée\", dit Ferréol. \"Il y a vingt ans. Mon blé était debout, et tout ce qui restait dehors au matin partait au Grand Grenier. Elle a fait mon champ en une nuit, seule, à la faucille. Au lever du jour, elle était assise sur le mur. Elle attendait. Je suis sorti, j'ai ouvert la bouche, et j'ai dit : 'Il fait beau.'\"",
        "\"Je voulais mieux que ça. J'ai cherché mes mots toute la journée. Le soir, je les avais. Je les répétais au bord de l'abreuvoir, là-haut. Et puis je suis rentré me coucher, très soulagé.\" Il fronce les sourcils. \"Soulagé de quoi ?\""],
      after: "Ferréol n'a rien trouvé à réparer, ce matin. Il a attendu un peu devant la barrière, au cas où.",
      reward: { gold: 64, xp: 20, item: 'elixir', count: 1 },
    },
    {
      id: 'gold.tale4', tale: 4, share: 'tale', requires: ['gold.tale3'], town: 'gold.wild', giver: 'gold.folk-ferreol', ends: 'gold.folk-brave', name: "Le mulet reconnaissant",
      offer: ["\"L'abreuvoir est au nord-est, de l'autre côté du chemin. Je n'y vais plus. C'est à cause de Brave.\" Ferréol se frotte les côtes. \"Mon mulet. Il a bu ce soir-là, juste après moi. Avant, il était têtu. Depuis, il est reconnaissant.\"",
        "\"Il salue les poteaux. Il embrasse les gens. Il grandit un peu tous les ans, et il est toujours plus content. On en revient très ému, avec deux côtes cassées.\"",
        "\"Il y a aussi un monsieur, avec un gros livre. Il essaie de poser une question depuis trois jours. Brave le remercie de l'avoir posée, et il doit recommencer.\""],
      reminder: "Trouver l'abreuvoir, au nord-est de Ferréol. Écouter l'homme au registre, puis vaincre Brave, ou le laisser remercier jusqu'au bout.",
      hears: { 'gold.folk-tally': ["\"On m'a muté aux abreuvoirs. Je compte les gorgées.\" Derrière lui, un mulet remercie une mouche. \"Ligne 4 126. Un merci. Donné à cette auge-ci, il y a vingt ans, le soir. Motif : 'Je le dirai mieux plus tard.' Il était beaucoup trop grand. Il a débordé, et toutes les terrasses ont bu.\"", "\"Le mulet a eu le fond.\" Il a un bras en écharpe, et il écrit de l'autre. \"Surtout, ne lui répondez pas 'de rien'. Je l'ai fait, par politesse. Il l'a très mal pris. Un champ coupé en une nuit, ce n'est pas rien. Tenez-vous droit, et recevez. C'est le plus difficile, il paraît.\""] },
      needs: [
        { kind: 'event', event: 'hear:gold.tale4:gold.folk-tally', label: "Homme au registre écouté, à l'abreuvoir" },
        { kind: 'defeated', id: 'gold.tale-mule', label: "Brave affronté, ou écouté jusqu'au bout" },
      ],
      complete: ["Brave boit une gorgée. Une seule, normale. \"C'est celui de Ferréol\", dit-il en regardant votre sac. \"Il l'a répété toute la soirée, le coude juste là. C'était très beau. Il faisait les gestes. Et puis un vieux monsieur est passé, les mains vides, et il lui a dit que l'eau écoutait.\"",
        "\"Un autre lui courait après, avec un parapluie, parce que le temps était à la pluie, et un livre énorme qu'on lui avait mis dans les bras en disant : 'Juste une minute.' Il n'était pas greffier. Il passait.\"",
        "Près de l'auge, l'homme au registre a cessé d'écrire. Il regarde le ciel. \"Il n'a même pas plu\", dit-il.",
        "\"Rapportez-le à Ferréol\", dit Brave. \"Et n'ouvrez pas le sac en chemin. Il prend de la place.\""],
      after: "\"Brave est passé ce matin\", dit Ferréol. \"Il a refusé d'avancer pendant une heure. Je l'aurais embrassé.\"",
      reward: { gold: 68, xp: 20, item: 'tonic', count: 3 },
    },
    {
      id: 'gold.tale5', tale: 5, share: 'tale', requires: ['gold.tale4'], town: 'gold.wild', giver: 'gold.folk-ferreol', name: "Je le dirai mieux plus tard",
      offer: ["Vous ouvrez le sac. Ferréol fait trois pas en arrière, puis dix. Il prend sa chaîne, et il fait le tour du merci. \"Onze perches sur quatre. C'est exactement mon champ.\"",
        "\"Il est là tout entier. Je reconnais le début, j'en étais assez content.\" Il ne sourit pas. \"Elle est chez elle, à réparer une chose qui n'est pas cassée. Elle cherche encore ce qu'elle a fait de travers.\"",
        "\"Si je lui donne tout, elle saura d'un coup que ces vingt ans, c'était pour un mot. Si je ne dis rien, elle continue. Vous, vous savez le dire, ce mot. Qu'est-ce que vous en feriez ?\""],
      reminder: "Ferréol attend votre avis, à côté de son merci.",
      needs: [],
      prompt: ["Le merci est couché dans l'herbe, onze perches sur quatre. Mercredi en a fait le tour. Il a compris que ce n'était pas lui."],
      options: [
        { value: 'whole', label: "Le dire en entier, ce soir, devant elle", line: ["Il faut une charrette. Tout Grangeclaire suit, sans savoir pourquoi. Ferréol traverse les Champs hauts en boitant et se plante devant Ysée. \"Il fait...\" Il secoue la tête. \"Non. Merci.\"",
          "Cela dure jusqu'à la nuit. Il y a le champ, la faucille, les vingt hivers, la soupe, la chaussette. Ysée ne bouge pas. À la fin, elle demande : \"Alors, je n'avais pas coupé trop court ?\"",
          "Elle s'assoit. Personne ne l'avait jamais vue assise. Elle vous donne sa faucille, celle de cette nuit-là. \"Qu'elle se repose, elle aussi. Il y a un papier autour du manche. C'est pour que cela ne glisse pas.\""],
          after: "\"J'ai réparé ma barrière moi-même. Elle est affreuse\", dit Ferréol. \"Ysée est venue la voir. Elle a mis ses mains dans ses poches, et elle a tenu bon.\"", reward: { gold: 78, xp: 20, item: 'faucille', count: 1 } },
        { value: 'change', label: "En faire de la petite monnaie, un merci par jour", line: ["Ferréol tend son cordeau et découpe. Cela fait sept mille trois cents petits mercis, un par nuit. Il en met un dans sa poche, traverse les Champs hauts, et dit : \"Merci pour la barrière.\" Ysée attend la suite. \"À demain\", dit Ferréol.",
          "Elle reste debout un bon moment. Puis elle va se coucher, et elle dort jusqu'à midi. Le lendemain, c'est pour les pommes. Les chutes, on les met dans un pot, au bord du chemin, pour qui en manque.",
          "Le troisième soir, elle vous donne sa faucille. \"Elle a fait un champ en une nuit. Je n'en fais plus, je suis attendue le soir. Il y a un papier autour du manche. C'est pour que cela ne glisse pas.\""],
          after: "\"Hier, c'était pour la chaussette. Elle a rougi\", dit Ferréol. \"J'en ai pour vingt ans. J'ai refait le calcul, dans l'espoir d'en trouver plus.\"", reward: { gold: 78, xp: 20, item: 'faucille', count: 1 } },
        { value: 'field', label: "Ne rien dire, et lui faire son champ cette nuit", line: ["Ferréol porte son merci sur la place de Grangeclaire, où chacun vient en couper un morceau. Il n'en garde pas. Il emprunte la faux de Basile, et il part à la tombée du jour, avec sa jambe raide.",
          "À l'aube, Ysée ouvre sa porte. Le talus est tondu, plus ou moins. Le bois est rentré. Ferréol est assis sur le mur, avec du foin jusque dans les oreilles. Elle le regarde longtemps. \"Il fait beau\", dit-elle. \"Oui\", dit-il. Il pleut un peu.",
          "Elle vous donne sa faucille. \"Elle m'a servi une nuit. Maintenant, on est deux, et il a sa propre faux. Enfin, celle de Basile. Il y a un papier autour du manche. C'est pour que cela ne glisse pas.\""],
          after: "\"Cette nuit, j'allais réparer sa barrière, et elle venait réparer la mienne\", dit Ferréol. \"On s'est croisés à mi-chemin, avec nos marteaux. On a dit qu'il faisait beau.\"", reward: { gold: 78, xp: 20, item: 'faucille', count: 1 } },
      ],
      echo: {
        'gold.folk-ysee': { whole: ["Ysée est assise. Elle regarde ses mains, qui ne font rien. \"Je dors, la nuit, maintenant. C'est très long, une nuit. Je ne savais pas.\""], change: ["\"Il vient tous les soirs avec le sien. Hier, c'était la chaussette.\" Ysée secoue la tête. \"La chaussette ! Moi qui croyais que c'était elle qui l'avait fâché.\""], field: ["\"On m'a reprisé un bas, cette nuit. Avec du fil de fer.\" Ysée le porte. \"Je lui ai laissé une soupe. Il paraît qu'il l'aimait salée. Il aurait pu le dire.\""] },
        'gold.folk-amance': { whole: ["\"J'ai rouvert ma porte, et j'ai crié MERCI dans le noir. Entier.\" Amance baisse la voix. \"Le merle a répondu. Le même. Je crois qu'il attendait la fin.\""], change: ["\"J'ai pris un petit merci dans le pot, et je l'ai essayé sur la meule. Elle a fait un quart de tour.\" Amance se penche. \"Il n'y avait pas de vent. Ne le répétez pas, elle est timide.\""], field: ["\"On a graissé ma meule deux fois, la même nuit. Il y en a un qui met de la graisse partout.\" Amance a l'air enchantée. \"J'ai laissé deux parts de tarte, et un mot. Cinq lettres. Je l'ai relu dix fois.\""] },
        'gold.town.folk0': { whole: ["\"Moi aussi, je lui ai dit merci. Pour la faux.\" Basile fait la moue. \"Elle m'a montré comment elle s'y prend. Elle est bien meilleure que moi. J'aurais dû m'en tenir à la mer.\""], change: ["\"Un merci pour le pain, un pour la monnaie, un pour la porte qu'on vous tient.\" Basile compte sur ses doigts. \"Je suis sorti à huit heures acheter une miche. Il est midi. Très bonne matinée.\""], field: ["\"J'ai prêté ma faux à Ferréol pour une nuit. Il me l'a rendue en point d'interrogation.\" Basile la redresse sur son genou. \"Il m'a dit merci. Je l'ai fait répéter. Trois fois.\""] },
        'gold.town.folk1': { whole: ["\"J'ai refait le gâteau. M, E, R, C, I.\" Clémence est un peu déçue. \"C'est tout petit, finalement. 'Merveilleux temps pour la saison', au moins, on en reprenait.\""], change: ["\"On me remercie pour le pain. Je remercie qu'on me remercie. La file va jusqu'au bout de la rue.\" Clémence s'essuie le front. \"Et personne ne se plaint. C'est bien ce qui m'inquiète.\""], field: ["\"Ferréol a pris deux pains, ce matin. Deux ! Il en a posé un sur le mur d'Ysée, et il s'est sauvé en courant.\" Clémence sourit à son four. \"Avec sa jambe.\""] },
        'gold.folk-brave': { whole: ["\"Je l'ai entendu d'ici, son merci. Mot pour mot. Il n'avait oublié que les gestes.\" Brave mâche un moment. \"C'est dommage. Il y en avait un très beau, avec le chapeau.\""], change: ["\"Il passe le soir, avant d'aller chez elle, et il me répète celui du jour.\" Brave incline la tête, en connaisseur. \"Celui des pommes était un peu sec. Je le lui ai dit. Je suis redevenu têtu, mais pas menteur.\""], field: ["\"'Il fait beau.' Et c'est tout ? Moi qui remerciais les mouches !\" Brave réfléchit longtemps. \"Remarquez, elle est rentrée chez elle en chantant. Les mouches n'ont jamais chanté.\""] },
      },
    },
  ],
};
