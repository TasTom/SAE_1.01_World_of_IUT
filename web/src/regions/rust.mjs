// La Futaie rousse: a whole region in one file, village included. Pure data,
// no code. Every field is explained in docs/REGION_FORMAT.md. Check with
//   node tools/check-region.mjs rust
import lair from '../lairs/rust.mjs';

export default {
  lair,
  story: { id: 'rust', name: "La Futaie rousse", town: "Rousseval", theme: 'autumn', rank: 13, keeperArt: 'nelle', bossArt: 'colossus',
    places: ["L'Allée des feuilles", "L'Étang cuivré", "Les Vergers en pente", "La Clairière du dernier arbre"],
    keeper: "Perrine, maîtresse des râteaux", main: "L'automne qui ne finit pas", material: "Feuille de cuivre", relic: "Un bourgeon très en retard",
    weapon: "Croissant des bûcherons", armor: "Cape de feuilles cousues", boss: "Le Grand Cerf roux", foes: ["Sanglier des glands", "Ratisseur oublié"],
    intro: "L'automne est arrivé ici il y a trente ans, et il s'est trouvé bien. Les feuilles tombent sans jamais manquer. Perrine ratisse depuis l'enfance. Elle voudrait voir la neige une fois, juste pour s'asseoir.",
    clue: "L'étang montre chaque arbre comme il voudrait être. Touchez celui qui a déjà tout donné.",
    question: "Quel reflet toucher dans l'étang ?", options: ["L'arbre nu", "L'arbre rouge", "L'arbre vert"], answer: 0,
    lore: ["Une année, les feuilles sont tombées jusqu'à la dernière, et l'hiver a pris les vieux du village. Quelqu'un a juré qu'il n'y aurait plus de dernière feuille.",
      "Le Cerf porte cette feuille-là dans ses bois. Tant qu'elle tient, l'année ne finit pas. Il est très fatigué, et il n'ose pas baisser la tête."],
    stranger: "Une fillette née en automne", dilemma: "Elle a trente ans d'histoires d'automne et n'a jamais vu un bourgeon. Elle a trouvé une graine d'hiver. Faut-il la planter au milieu du village, ou la laisser choisir plus tard ?",
    choices: ["Planter la graine ensemble", "Lui laisser la graine"], aftermath: ["Il gèle un petit rond, au milieu de la place. Les enfants font la queue pour y glisser, chacun son tour.", "Elle garde la graine dans sa poche. Elle dit qu'elle attend d'avoir vraiment chaud."],
    relief: "Les feuilles tombent sans se presser. Au bout d'une heure, on s'aperçoit qu'on respire à la même vitesse qu'elles." },

  look: {
    biome: {
      grass: [122, 82, 50], moss: [136, 66, 42], path: [168, 134, 98], paving: [142, 116, 98], rock: [124, 106, 104], wall: [156, 130, 116], soil: [92, 62, 48], wood: [134, 88, 56],
      water: [34, 56, 82], crystal: [170, 60, 52], glow: [255, 196, 96], crimson: [206, 54, 38], gilt: [236, 174, 54], ember: [230, 116, 38],
      // Four trees out of five have turned; no two neighbours the same way.
      leaves: [[208, 54, 36], [232, 118, 36], [236, 176, 54], [150, 40, 58], [222, 92, 40], [190, 66, 44]],
      trees: ['oak', 'birch', 'ancient', 'oak'], far: ['oak', 'ancient', 'birch', 'oak', 'oak'],
      scatter: [['leafpile', 0.075], ['tuft', 0.02], ['mushrooms', 0.012], ['stump', 0.005]], air: 'leaves', mist: 0.34,
    },
    foes: [{ model: 'wolf', tall: 1.7, tint: '#a8583a' }, { model: 'skeleton', tall: 2.2, tint: '#f0a050' }],
    boss: { body: 'stag', tall: 4.2, tint: '#a8502c', glow: '#ffd060', light: [1.9, 1, 0.35], emitter: 'spark' },
  },

  bestiary: {
    foes: [
      ["Trente ans de glands tous les jours. Il est devenu large, et de très mauvaise humeur.", "Il charge tout droit ; gardez au moment où il gratte le sol.", "Lame"],
      ["Il ratisse encore, sans se souvenir de quoi. Il vous a pris pour un tas.", "Il brise la garde du plat du râteau ; répondez dès qu'il se redresse.", "Feu"],
    ],
    boss: ["Il porte la dernière feuille dans ses bois, et trente automnes sur le dos.", "Il frappe lourd, puis se soigne ; gardez, et rendez tout pendant qu'il souffle.", "Repos"],
  },

  delve: {
    theme: { ground: 'forestfloor', wall: 'stone', floor: 'forestfloor', path: 'path', accent: 'leaf', motif: 'roots',
      names: ["Terrier roux", "Cave à pommes", "Salle des râteaux", "Réserve de glands", "Souche creuse", "Le dernier humus"] },
    altar: ["Un tas de feuilles parfaitement rond fume un peu, sans brûler.", "Quelqu'un a planté un râteau devant, comme on plante un drapeau."],
    trap: ["Un tapis de feuilles couvre le passage, trop plat pour être honnête.", "Dessous, un trou. Les ratisseurs du village appellent ça un vestiaire."],
    echo: ["Des encoches dans la racine : une par automne. Il y en a trente, puis un point d'interrogation.", "À côté, d'une écriture plus jeune : \"trente et un\"."],
  },

  town: {
    ground: 'grass',
    halls: { floorColor: 'plank', wallColor: 'wood', accent: 'gold', litter: 'leaf' },
    patches: [[14, 20, 9, 3.5, 'moss'], [48, 21, 10, 3, 'moss'], [24, 7, 6, 3, 'moss'], [57, 9, 4, 3, 'moss']],
    trees: [[3, 3, 'oak'], [3, 21, 'ancient'], [59, 3, 'birch'], [60, 21, 'oak'], [37, 3, 'birch'], [25, 22, 'oak'], [38, 22, 'ancient'], [21, 4, 'oak']],
    monuments: [
      // Raked, and to be raked again.
      { model: 'rockB', paint: 'crimson', blocks: [2, 2], wide: 2.4, tall: 1.2, at: [[4, 10], [47, 23], [12, 23]] },
      { model: 'rockA', paint: 'gilt', blocks: [2, 2], wide: 2.2, tall: 1.1, at: [[26, 10], [58, 12], [6, 18]] },
      { model: 'rockB', paint: 'ember', blocks: [2, 2], wide: 2.2, tall: 1.1, at: [[36, 9], [56, 23]] },
      { model: 'barrel', wide: 1, tall: 1, at: [[19, 11], [42, 9]] },
      { model: 'lamp', wide: 1, tall: 2.6, even: true, at: [[24, 18], [40, 11]] },
    ],
    folk: [
      { name: "Firmin, compteur de feuilles", art: 'orren', at: [18, 17], text: [
        "Firmin lève la main, attend qu'une feuille s'y pose, et note quelque chose.",
        "Neuf cent mille aujourd'hui. Hier aussi. C'est louche, un chiffre aussi rond.",
        "J'ai deux carnets dans la forêt. Je les ai posés sous une feuille. Vous voyez le problème."] },
      { name: "Ursule, faiseuse de confitures", art: 'lys', at: [54, 18], text: [
        "Ursule remue une marmite grande comme une barque.",
        "Pomme, coing, châtaigne. Trente ans que je n'ai pas vu une fraise.",
        "Ma mère en faisait, de la confiture de fraises. Elle disait qu'il suffisait d'ouvrir la bonne porte."] },
    ],
    inn: {
      notice: ["Les couettes sont bourrées de feuilles sèches. On dort dans un bruit de papier.", "Un écriteau : \"Prix d'automne\". Il n'a jamais été changé.", "Au-dessus de la cheminée, un traîneau tout neuf attend sous une housse."],
      keeper: { name: "Clovis, aubergiste au coin du feu", text: ["Clovis pousse vers vous une soupe de potiron, puis une deuxième.", "On n'a que ça. On l'a sous quarante formes, remarquez.", "Le traîneau ? Mon père l'a acheté l'année où l'hiver devait venir. On le cire le dimanche."] },
    },
    workshop: {
      notice: ["Des feuilles larges comme des tabliers trempent dans des cuves brunes.", "Séchées, battues, cousues : elles ne craquent plus, elles plient.", "Une pancarte : \"On accepte les feuilles. Évidemment.\""],
      keeper: { name: "Albane, tanneuse de feuilles", text: ["Albane étire une feuille rousse entre deux doigts et regarde la lumière au travers.", "Une bonne feuille, ça a dit au revoir à l'arbre. Les autres se déchirent.", "Trois feuilles de cuivre, et je vous double cette cuirasse."],
        service: { kind: 'upgrade', stat: 'armor', amount: 3, item: 'rust.material', count: 3,
          label: "Doubler votre armure de feuilles (+3 défense) / 3 Feuille de cuivre",
          hint: "Albane peut coudre des feuilles de cuivre dans la doublure de votre armure.",
          done: "Albane tapote la doublure : \"Elle tient. Elle roussit un peu, c'est normal.\"",
          result: "Albane coud trois feuilles de cuivre bord à bord. On dirait que l'armure a enfin un automne à elle. Défense +3." } },
    },
    rumors: {
      done: "Il a neigé. Un flocon. Perrine l'a regardé fondre, elle s'est assise, et elle n'a pas bougé jusqu'au soir.",
      choices: ["La petite patinoire a un gardien, maintenant. Il a six ans et il est intraitable.", "La fillette a encore sa graine. Elle nous l'a montrée, puis elle a refermé la main."],
      errand: "Firmin a retrouvé ses carnets. Il manque trois feuilles au total. Il est retourné les chercher.",
      finale: "On raconte qu'à l'ouest une aube est revenue. Ici, la lumière est orange depuis trente ans, on n'a rien remarqué.",
      usual: "Ne donnez jamais un coup de pied dans un tas. Quelqu'un l'a fait, ce tas. Et ce quelqu'un vous regarde.",
    },
  },

  zone: {
    since: 9,
    size: [188, 122],
    entry: [3, 60],

    parts: [
      { name: "La Clairière du dernier arbre", levels: '48 à 49', box: [130, 2, 58, 54], ground: ['moss', 'grass'], growth: { kinds: ['oak', 'ancient', 'dead'], thickets: 0.2, lone: 0.02 } },
      { name: "L'Étang cuivré", levels: '47 à 48', box: [62, 34, 66, 48], ground: ['grass', 'moss'], growth: { kinds: ['birch', 'willow', 'birch'], thickets: 0.24, lone: 0.03 } },
      { name: "Les Vergers en pente", levels: '47 à 48', box: [80, 82, 108, 40], ground: ['grass', 'moss'], growth: { kinds: ['oak', 'oak', 'birch'], thickets: 0.12, lone: 0.075 } },
      { name: "L'Allée des feuilles", levels: '46 à 47', ground: ['grass', 'moss'], growth: { kinds: ['oak', 'ancient', 'birch', 'oak'], thickets: 0.42, lone: 0.05 } },
    ],

    seas: [[72, 42, 46, 32]],
    isles: [[96, 58, 7], [80, 68, 4]],
    channels: [
      { width: 1.4, points: [[94, 72], [90, 88], [72, 96], [66, 121]] },
      { width: 1.2, points: [[106, 44], [108, 30], [96, 6], [98, 1]] },
    ],
    ponds: [[20, 34, 3.6], [156, 76, 4]],

    ridges: [
      { width: 2.2, points: [[1, 22], [18, 18], [30, 6]] },
      // Round the clearing of the stag.
      { width: 2.4, points: [[142, 40], [139, 24], [146, 11], [160, 6], [176, 11], [182, 26], [176, 41], [160, 47], [146, 48], [142, 48]] },
      // The terraces of the orchards: low walls one walks around.
      { width: 1.2, height: 0.42, points: [[102, 90], [118, 87], [134, 90]] },
      { width: 1.2, height: 0.42, points: [[138, 108], [156, 112], [174, 110]] },
      { width: 1.2, height: 0.42, points: [[150, 90], [166, 87], [182, 92]] },
      { width: 2, points: [[1, 112], [22, 116], [44, 114]] },
    ],

    ways: [
      { width: 1.6, points: [[1, 60], [18, 57], [36, 61], [54, 57], [70, 58], [84, 58], [96, 58]] },
      { width: 1.3, points: [[96, 58], [112, 58], [126, 52], [136, 46], [144, 41], [152, 34], [161, 29]] },
      { width: 1, points: [[36, 61], [40, 42], [52, 24], [74, 17], [100, 19], [120, 15]] },
      { width: 0.9, points: [[120, 15], [128, 32], [126, 52]] },
      { width: 1, points: [[36, 61], [33, 82], [48, 99], [74, 104], [100, 99], [124, 103], [148, 99], [174, 102]] },
      { width: 0.9, points: [[126, 52], [132, 74], [124, 103]] },
      { width: 0.9, points: [[33, 82], [15, 96]] },
      { width: 0.9, points: [[132, 74], [152, 68], [172, 72]] },
      { width: 0.8, points: [[40, 42], [22, 44]] },
      { width: 0.9, points: [[84, 58], [80, 68]] },
    ],

    monuments: [
      // The great trees of the avenue, on both sides of the road.
      { model: ['ancient', 'ancient2'], paint: 'crimson', giant: true, blocks: [3, 3], wide: 6.4, tall: 5.4, at: [[12, 52], [26, 66], [46, 66], [60, 50]] },
      { model: ['ancient2', 'oak3'], paint: 'gilt', giant: true, blocks: [3, 3], wide: 6.2, tall: 5.2, at: [[28, 53], [12, 66], [62, 65], [46, 51]] },
      { model: ['ancient', 'oak3'], paint: 'ember', giant: true, blocks: [3, 3], wide: 6, tall: 5, at: [[66, 24], [90, 26], [56, 108], [110, 108], [138, 66], [116, 92]] },
      // The last tree: bare, and enormous.
      { model: 'dead2', giant: true, blocks: [3, 3], wide: 7.5, tall: 6.4, even: true, at: [[161, 20]] },
      // Heaps, raked and forgotten.
      { model: 'rockB', paint: 'crimson', blocks: [2, 2], wide: 3, tall: 1.5, at: [[22, 62], [66, 62], [48, 30], [30, 90], [90, 106], [140, 94], [166, 98]] },
      { model: 'rockA', paint: 'gilt', blocks: [2, 2], wide: 2.8, tall: 1.4, at: [[40, 55], [54, 18], [84, 13], [62, 98], [108, 96], [132, 108], [158, 104], [120, 60]] },
      { model: 'rockB', paint: 'ember', blocks: [2, 2], wide: 2.8, tall: 1.4, at: [[8, 63], [36, 48], [112, 21], [42, 88], [78, 108], [150, 95], [132, 58]] },
      { model: 'crate', wide: 1, tall: 0.9, at: [[104, 95], [106, 94], [128, 99], [144, 103], [168, 106], [169, 105]] },
      { model: 'barrel', wide: 1, tall: 1, at: [[121, 99], [122, 98], [152, 95], [176, 98]] },
      { model: 'lamp', wide: 1, tall: 2.6, even: true, at: [[10, 56], [32, 57], [50, 60], [68, 55], [79, 61], [102, 55], [122, 57]] },
    ],

    clearings: [[96, 58, 5], [161, 29, 12], [12, 60, 4], [36, 61, 4], [126, 52, 4], [124, 103, 4]],

    places: {
      relic: [18, 43], resources: [[77, 21], [170, 75], [80, 67]], lore: [[92, 55], [151, 65]],
      puzzle: [98, 60], stranger: [64, 55], supplies: [177, 99], foes: [[43, 60], [146, 99]], boss: [161, 27],
    },

    creatures: [
      { foe: 0, glyph: 'shade', at: [[27, 60, 46], [44, 34, 46], [64, 20, 46], [37, 90, 47], [60, 102, 47], [114, 101, 47], [130, 66, 48], [150, 36, 49]] },
      { foe: 1, glyph: 'shade', at: [[35, 73, 46], [88, 18, 47], [124, 24, 47], [136, 101, 48], [160, 70, 48], [128, 82, 48]] },
    ],

    camps: [
      { id: 'camp-rakes', at: [39, 65], name: "Le feu des ratisseurs" },
      { id: 'camp-orchard', at: [128, 106], name: "Le feu du verger" },
    ],
    chests: [
      { id: 'chest-hollow', at: [84, 69], name: "Un nid de feuilles sèches", loot: { tonic: 2 }, gold: 36 },
      { id: 'chest-press', at: [162, 100], name: "Un panier de pommes d'or", loot: { tonic: 1 }, gold: 42 },
      { id: 'chest-stag', at: [173, 20], name: "Une couronne de glands", loot: { elixir: 1 }, gold: 50 },
      { id: 'chest-rake', at: [118, 11], name: "Un râteau à manche d'argent", loot: { tonic: 1 }, gold: 18 },
    ],
    signs: [
      { id: 'sign-gate', at: [8, 57], name: "La pancarte de l'allée", text: ["\"Feuilles : à gauche. Autres feuilles : à droite.\"", "Tout droit : l'Étang cuivré."] },
      { id: 'sign-pond', at: [70, 61], name: "Le ponton", text: ["À l'est, par le pont : l'île, puis la Clairière du dernier arbre.", "Au sud : les Vergers en pente. Goûtez les pommes, elles insistent."] },
      { id: 'sign-stag', at: [132, 51], name: "Un tronc frotté", text: ["L'écorce est usée à hauteur de bois. Quelque chose de grand passe par ici.", "Un rideau de feuilles ferme le passage. L'étang, à l'ouest, sait comment le faire tomber."] },
      { id: 'count-1', at: [24, 47], name: "Un carnet sous une feuille", text: ["\"Neuf cent mille deux. Neuf cent mille trois. Tiens, une coccinelle.\"", "La page suivante est entièrement consacrée à la coccinelle."] },
      { id: 'count-2', at: [18, 99], name: "Un carnet sous une autre feuille", text: ["\"Une feuille est tombée vers le haut. Je ne note pas. On ne me croirait pas.\""] },
    ],
    people: [
      { id: 'folk-leopold', at: [14, 63], name: "Léopold, apprenti ratisseur", text: "Je ratisse vers vous. C'est la direction qui change, jamais le travail." },
      { id: 'folk-toinette', at: [120, 106], name: "Toinette, pomiculteuse", text: "Trente récoltes de suite sans une fleur. Ne me demandez pas comment. Croquez." },
      { id: 'folk-gaspard', at: [121, 55], name: "Gaspard, qui attend la neige", text: "J'ai les moufles depuis l'an un. Elles ne me vont plus. J'en ai retricoté de plus grandes." },
    ],
    lights: [],

    barrier: { id: 'curtain', x: 142, from: 36, to: 48, name: "Le rideau de feuilles", text: ["Elles tombent si serré qu'on ne voit pas derrière. Chaque feuille écartée est remplacée.", "L'Étang cuivré, à l'ouest, garde le reflet de l'arbre qui a fini."] },
  },

  errands: [
    {
      id: 'rust.counts', town: 'rust.town', giver: 'rust.town.folk0', name: "Neuf cent mille et quelques",
      offer: ["Firmin fouille ses poches, trouve onze feuilles, pas un carnet.", "J'ai compté dans l'Allée des feuilles, une fois au nord, une fois au sud. J'ai posé les carnets. Sous une feuille.", "Lisez-moi seulement la dernière page de chacun. Je ferai l'addition de tête."],
      reminder: "Un carnet au nord-ouest de l'allée, un autre tout au sud-ouest.",
      complete: ["Firmin ferme les yeux, compte sur ses doigts, puis sur les vôtres.", "\"Il en manque trois. Et une qui est montée ? Je le savais. Je le savais !\""],
      after: "Firmin regarde le ciel, très concentré. Il attend qu'une feuille remonte.",
      needs: [
        { kind: 'event', event: 'read:rust.count-1', label: "Carnet du nord lu" },
        { kind: 'event', event: 'read:rust.count-2', label: "Carnet du sud lu" },
      ],
      reward: { gold: 72, xp: 20, item: 'rust.material', count: 2 },
    },
    {
      id: 'rust.boars', town: 'rust.wild', giver: 'rust.folk-toinette', name: "Des pommes et des groins",
      offer: ["Toinette montre une rangée de pommiers mordus à hauteur de sanglier.", "Ils en ont assez des glands, et je les comprends. Mais mes pommes ont trente ans de suite dans les jambes.", "Chassez les trois qui rôdent sur le chemin du sud et vers la clairière. Les autres comprendront."],
      reminder: "Trois sangliers : deux sur le chemin du sud, un sur le sentier entre l'étang et les vergers.",
      complete: ["Toinette croque une pomme avec le bruit d'une porte qu'on ferme.", "\"Voilà. Prenez-en une aussi. Prenez-en douze.\""],
      after: "Toinette a mis un panier de glands à l'entrée du verger, avec un petit mot poli.",
      needs: [{ kind: 'slain', ids: ['rust.roam0-5', 'rust.roam0-6', 'rust.roam0-7'], label: "Sangliers des glands chassés" }],
      reward: { gold: 70, xp: 20, item: 'tonic', count: 3 },
    },
    {
      id: 'rust.rake', town: 'rust.wild', giver: 'rust.folk-leopold', name: "Le râteau d'argent",
      offer: ["Léopold s'appuie sur un râteau auquel il reste quatre dents.", "Celui de Perrine a un manche d'argent. Je l'ai emprunté pour m'entraîner. Je l'ai posé dans la forêt du nord, le temps d'éternuer.", "Depuis, il est tombé dessus environ neuf cent mille feuilles."],
      reminder: "Le râteau est au nord-est de la forêt, au bout du chemin haut.",
      complete: ["Léopold embrasse le râteau, puis regrette, à cause des dents.", "\"Je vais le remettre avant qu'elle s'en aperçoive.\" Perrine est derrière lui depuis le début."],
      after: "Léopold ratisse avec un entrain que rien n'explique, sauf Perrine, à trois pas.",
      needs: [{ kind: 'looted', id: 'rust.chest-rake', label: "Râteau d'argent retrouvé" }],
      reward: { gold: 74, xp: 20 },
    },
    {
      id: 'rust.reflection', town: 'rust.wild', giver: 'rust.folk-gaspard', name: "Ce que dit l'île",
      offer: ["Gaspard tend ses moufles vers le ciel. Une feuille s'y pose. Il soupire.", "Sur l'île de l'étang, il y a une vieille mémoire. On dit qu'elle raconte la dernière neige.", "Je n'ose pas la lire. Si elle était triste ? Lisez-la, et racontez-moi seulement la neige."],
      reminder: "La première mémoire de la Futaie rousse se lit sur l'île de l'Étang cuivré.",
      complete: ["Vous racontez la neige. Vous laissez le reste de côté. Gaspard écoute, les moufles sur les genoux.", "\"Alors elle est venue, et elle a fait mal. Bon. On sera prêts, cette fois.\""],
      after: "Gaspard tricote des moufles pour tout le village. Il a commencé par les plus vieux.",
      needs: [{ kind: 'discovery', id: 'rust.lore1', label: "Mémoire de l'étang lue" }],
      reward: { gold: 72, xp: 20 },
    },
  ],
};
