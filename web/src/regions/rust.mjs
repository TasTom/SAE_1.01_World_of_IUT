// La Futaie rousse: a whole region in one file, village included. Pure data,
// no code. Every field is explained in docs/REGION_FORMAT.md. Check with
//   node tools/check-region.mjs rust
import lair from '../lairs/rust.mjs';

export default {
  lair,
  tale: "La question du tonneau",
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
      // The tale: a woman who answers, a barrel where a question was put away, the leaves the wind has mixed.
      { id: 'tale-slate', at: [122, 104], name: "L'ardoise du verger", look: 'rust-slate', text: ["\"Lundi, à une échelle : oui. Mercredi, au sanglier : oui, quand tu veux. Jeudi, à la soupe : mais oui.\" Il y en a comme cela des deux côtés.", "La craie est tassée au bout de chaque phrase. Toinette plante ses points comme des clous. L'ardoise est fendue à trois endroits."] },
      { id: 'tale-knees', at: [116, 108], name: "Deux creux dans l'herbe", look: 'rust-knees', text: ["Deux creux, côte à côte, à la taille de deux genoux. L'herbe n'y pousse plus. On s'agenouille ici tous les soirs, à la même place.", "En face, l'herbe est intacte. Il n'y a personne, et personne n'est jamais venu."] },
      { id: 'tale-low', at: [126, 111], name: "La branche du bas", look: 'rust-low', gone: { chose: { 'rust.tale5': ['ask', 'turn', 'keep'] } }, text: ["Toinette a tout cueilli, sauf la branche du bas. Il y reste huit pommes, frottées une par une. On se voit dedans.", "Pour les prendre, il faudrait mesurer un mètre vingt."] },
      { id: 'tale-heap-sign', at: [5, 62], name: "Le tas de la pancarte", look: 'rust-heap', trial: 'rust.tale3', after: { during: 'rust.tale3' }, text: ["Un tas bien rond. Quelques feuilles sont écrites. Le vent les regarde.", "Léopold vous dira quand commencer."] },
      { id: 'tale-heap-bank', at: [11, 61], name: "Le tas du talus", look: 'rust-heap', trial: 'rust.tale3', after: { during: 'rust.tale3' }, text: ["Léopold l'a fait trois fois ce matin. Il en est à la quatrième.", "Il vous dira quand commencer."] },
      { id: 'tale-heap-middle', at: [16, 61], name: "Le tas du milieu", look: 'rust-heap', trial: 'rust.tale3', after: { during: 'rust.tale3' }, text: ["Il n'est au milieu de rien. Léopold y tient beaucoup.", "Il vous dira quand commencer."] },
      { id: 'tale-heap-road', at: [21, 59], name: "Le tas du bord de la route", look: 'rust-heap', trial: 'rust.tale3', after: { during: 'rust.tale3' }, text: ["Des feuilles rousses, et quelques mots qui dépassent.", "Léopold vous dira quand commencer."] },
      { id: 'tale-basket-toinette', at: [11, 55], name: "Le panier de Toinette", look: 'rust-basket', tint: [0.62, 0.8, 0.3], trial: 'rust.tale3', after: { during: 'rust.tale3' }, text: ["Son nom est écrit dessus. Le point, derrière, a percé l'osier."] },
      { id: 'tale-basket-ursule', at: [14, 55], name: "Le panier d'Ursule", look: 'rust-basket', tint: [0.95, 0.45, 0.55], trial: 'rust.tale3', after: { during: 'rust.tale3' }, text: ["L'anse colle, et elle garde la trace d'un pouce rose."] },
      { id: 'tale-basket-firmin', at: [17, 55], name: "Le panier de Firmin", look: 'rust-basket', tint: [0.4, 0.55, 0.9], trial: 'rust.tale3', after: { during: 'rust.tale3' }, text: ["Un crayon pend à une ficelle. Sur l'étiquette, les lettres sont couchées."] },
      { id: 'tale-basket-evariste', at: [20, 55], name: "Le panier d'Évariste", look: 'rust-basket', tint: [1, 0.86, 0.5], trial: 'rust.tale3', after: { during: 'rust.tale3' }, text: ["On a collé l'étiquette avec de la cire."] },
      { id: 'tale-basket-leopold', at: [23, 55], name: "Le panier de Léopold", look: 'rust-basket', tint: [0.62, 0.42, 0.3], trial: 'rust.tale3', after: { during: 'rust.tale3' }, text: ["L'étiquette est vide. Il faut la retourner pour lire son nom."] },
      { id: 'tale-leaf', at: [16, 64], name: "Une feuille écrite", look: 'rust-leaf', after: { during: 'rust.tale3' }, gone: { told: ['trial:rust.tale3'] }, text: ["On a écrit dessus, puis on a marché dessus. Léopold l'a mise de côté, pour montrer ce que c'est.", "\"Il y en a dix comme cela. Celle-là ne compte pas. C'est une liste de courses.\""] },
      { id: 'tale-barrel', at: [34, 62], name: "Le tonneau de pluie", look: 'rust-barrel', text: ["Il est au bord de l'allée, sous une gouttière qui ne tient plus à rien. L'eau est noire, et très calme.", "Vous vous penchez. Vous avez l'impression d'interrompre quelqu'un."] },
      { id: 'tale-bench', at: [124, 108], name: "Un banc pour deux", look: 'rust-bench', after: { chose: { 'rust.tale5': ['ask'] } }, text: ["Deux places usées, une assiette de quartiers de pomme, et une ardoise neuve. \"Questions d'aujourd'hui : 41.\"", "En dessous, avec un point comme un clou : \"Réponses : 41.\""] },
      { id: 'tale-board', at: [122, 110], name: "La pancarte du verger", look: 'rust-board', after: { chose: { 'rust.tale5': ['turn'] } }, text: ["\"TOINETTE ET FILS.\" La peinture des deux derniers mots est encore fraîche.", "Le point a traversé la planche. On en a mis deux autres, à côté, pour le plaisir."] },
      { id: 'tale-bloom', at: [112, 106], name: "Le troisième pommier", look: 'rust-bloom', after: { chose: { 'rust.tale5': ['keep'] } }, text: ["Il a une fleur. Une seule, blanche, en plein automne. C'est la première en trente récoltes.", "Tout le monde l'a vue. Personne n'a demandé comment."] },
    ],
    duels: [{ id: 'tale-question', at: [36, 63], foe: 0, name: "La Question", level: 48, after: { asked: 'rust.tale4' }, hold: 7, wait: ["Elle va se décider. Elle osera", "La Question osera", "Elle a pris une grande respiration."],
      says: ["\"Dis...\" Puis plus rien. Elle goutte.", "\"C'est juste pour savoir...\" Elle regarde ses pieds. Elle n'en a pas.", "\"Est-ce que...\" Elle s'arrête au bord, comme on s'arrête devant une eau froide.", "\"Est-ce qu'il reste de la soupe ?\" Ce n'était pas cela. Vous le savez tous les deux.", "\"Vous n'allez pas rire ?\" Vous ne riez pas. Elle vérifie.", "\"Est-ce que je peux...\" Elle n'était jamais allée aussi loin."],
      own: { key: 'question', pattern: ['attack', 'gather', 'heavy', 'drain'], element: 'eau', bestiary: ["Un enfant l'a mise à l'abri dans un tonneau, pour le lendemain. Elle a eu vingt ans pour grandir, et aucun pour se lancer.", "Elle n'est pas méchante, elle a le trac. Gardez au troisième temps. Restez sept tours, avec l'air d'avoir tout le vôtre.", 'Terre'] },
      dawn: "Elle se penche à votre oreille. C'est froid, et cela sent la pluie. Elle ne pose pas la question. Elle demande : \"Elle a répondu quoi ?\" Vous dites que c'était oui. Que c'est oui tous les jours, depuis vingt ans. Alors elle rapetisse, elle rapetisse, et il n'en reste que de quoi remplir un bocal à confiture." }],
    people: [
      { id: 'folk-leopold', at: [14, 63], name: "Léopold, apprenti ratisseur", text: "Je ratisse vers vous. C'est la direction qui change, jamais le travail.", gone: { asked: 'rust.tale5' } },
      { id: 'folk-toinette', at: [120, 106], name: "Toinette, pomiculteuse", text: "Trente récoltes de suite sans une fleur. Ne me demandez pas comment. Croquez." },
      { id: 'folk-gaspard', at: [121, 55], name: "Gaspard, qui attend la neige", text: "J'ai les moufles depuis l'an un. Elles ne me vont plus. J'en ai retricoté de plus grandes." },
      // The boy who never asked, and the lamplighter who saw him turn back.
      { id: 'folk-evariste', at: [33, 56], name: "Évariste, allumeur de lampes", text: "J'allume pour la nuit. Personne ne m'a dit quand elle commence. Vous avez l'heure, vous ?" },
      { id: 'folk-tally', at: [31, 62], name: "Un greffier sous les feuilles", text: "\"Je dois les classer par ordre d'arrivée. Il en est arrivé onze pendant que je vous le disais.\"", after: { asked: 'rust.tale4' }, gone: { asked: 'rust.tale5' } },
      { id: 'folk-leopold-tree', at: [114, 105], name: "Léopold, derrière un pommier", like: 'rust.folk-leopold', text: "Il tousse. Il essaie une toux, puis une autre. Aucune ne va.", after: { during: 'rust.tale5' } },
      { id: 'folk-leopold-ask', at: [122, 107], name: "Léopold, qui demande", like: 'rust.folk-leopold', text: "\"Pourquoi vous avez un sac ? Il y a quoi dedans ? C'est lourd ? Vous restez manger ?\" Il reprend son souffle. \"J'ai vingt ans de retard.\"", after: { chose: { 'rust.tale5': ['ask'] } } },
      { id: 'folk-leopold-turn', at: [118, 108], name: "Léopold, qui répond", like: 'rust.folk-leopold', text: "\"Oui\", dit Léopold. Vous n'aviez rien demandé. \"Pardon. C'est de famille.\"", after: { chose: { 'rust.tale5': ['turn'] } } },
      { id: 'folk-leopold-keep', at: [15, 64], name: "Léopold, ratisseur", like: 'rust.folk-leopold', text: "\"Il y a de la soupe au verger, ce soir. Maman en fait toujours trop.\" Il regarde la route, puis vous, puis la route. C'est une invitation. Vous commencez à savoir l'entendre.", after: { chose: { 'rust.tale5': ['keep'] } } },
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
    // --- La question du tonneau: he would ask tomorrow, and she has been answering ever since.
    {
      id: 'rust.tale1', tale: 1, share: 'tale', requires: ['rust.boars', 'rust.rake'], town: 'rust.wild', giver: 'rust.folk-toinette', name: "À qui dites-vous oui ?",
      offer: ["\"Oui\", dit Toinette. Vous n'aviez rien demandé. Elle pose son panier. \"Voilà. Ça recommence.\"",
        "\"Vous avez chassé mes sangliers, et vous avez rendu service au grand dadais qui ratisse là-bas. Alors je vous le dis : je réponds. Ça me prend sur l'échelle, ou en pleine soupe. 'Oui.' 'Mais oui, quand tu veux.' À qui ? Je me retourne, il n'y a personne.\"",
        "\"Vingt ans que ça dure. Au marché, on me trouve un peu fêlée. Je veux bien l'être, mais je voudrais savoir la question.\" Elle montre le verger. \"Je note tout sur l'ardoise. Et regardez par terre, là où ça me prend le soir. Et ma branche du bas : je n'arrive pas à la cueillir. J'approche la main, et je n'y arrive pas.\""],
      reminder: "Examiner l'ardoise, au nord du verger, les creux dans l'herbe, au sud-ouest de Toinette, et la branche du bas, au sud-est.",
      needs: [
        { kind: 'event', event: 'read:rust.tale-slate', label: "Ardoise lue, au nord du verger" },
        { kind: 'event', event: 'read:rust.tale-knees', label: "Creux examinés, au sud-ouest" },
        { kind: 'event', event: 'read:rust.tale-low', label: "Branche du bas examinée, au sud-est" },
      ],
      prompt: ["Vous racontez les \"oui\" de l'ardoise, les deux creux, et les huit pommes qui brillent à un mètre vingt du sol. Toinette frotte son tablier, à la hauteur des genoux.", "\"Alors ? À qui est-ce que je parle, moi, tous les soirs ?\""],
      options: [
        { value: 'tree', label: "Aux pommiers", wrong: "\"À un pommier, on parle le nez en l'air.\" Toinette lève la tête, pour vérifier. \"Et je ne me mets pas à genoux devant un pommier. Il se croirait. Regardez encore à quelle hauteur ça se passe.\"" },
        { value: 'self', label: "À vous-même", wrong: "\"À moi ? Je ne me dis jamais oui.\" Elle a l'air sincère. \"Je me dis 'dépêche-toi', surtout. Et si c'était pour moi, ces pommes, je les aurais mangées. Pour qui est-ce qu'on laisse la branche du bas ?\"" },
        { value: 'child', label: "À quelqu'un de petit", line: ["\"Un petit.\" Toinette regarde ses genoux. Ils sont verts. \"Vingt ans que je lave ces taches en me demandant d'où elles viennent.\"", "\"Un petit m'aurait demandé quelque chose, et il se serait sauvé avant la réponse ?\" Elle réfléchit. \"Non. Je l'aurais entendu. Il ne l'a pas demandé. Et moi, comme une dinde, je réponds quand même.\"", "\"Des petits, il en est passé dix, à ma table. Allez voir Évariste, celui des lampes, sur l'allée. Il en était. Et il a de la mémoire, à force de rester debout dans le noir.\""], reward: { gold: 74, xp: 20, item: 'tonic', count: 2 } },
      ],
      after: "Toinette frotte une pomme de la branche du bas. Elle la remet à sa place. \"Oui\", dit-elle.",
    },
    {
      id: 'rust.tale2', tale: 2, share: 'tale', requires: ['rust.tale1'], town: 'rust.wild', giver: 'rust.folk-evariste', name: "Trois bonnets pareils",
      offer: ["\"Toinette ? Elle me l'a dit aussi : 'La première fois, ça te fera drôle. Après, tu n'y penseras plus.' J'étais sur mon échelle, avec la bougie qui me coulait dans la manche. Je mets de la cire partout, même sur mes lettres. Mais de quoi est-ce qu'elle parlait ? Vous le savez ?\"",
        "\"On était trois à traîner dans ses jambes. Il y a vingt ans, à l'automne. Enfin, à l'automne. Firmin, Léopold et moi. Elle nous avait tricoté le même bonnet. De dos, on ne savait jamais lequel on grondait.\"",
        "\"Et un soir, un vieux monsieur est passé. Il marchait très vite. Il nous a parlé, un par un. À moi, il a dit que l'eau écoutait. Il avait dans sa poche une toute petite chaussette, propre, reprisée deux fois. Chaque fois qu'il avait parlé à quelqu'un, il vérifiait qu'elle y était encore.\"",
        "\"C'est depuis ce soir-là qu'elle répond. Alors, l'un de nous trois lui doit une question, non ? Vous iriez écouter les deux autres ? Et Ursule ? Elle entend tout, surtout ce qui ne la regarde pas. Et regardez comment ils font les choses, tant que vous y êtes.\""],
      reminder: "Écouter Firmin et Ursule, à Rousseval, et Léopold, à l'entrée de la forêt. Puis revenir voir Évariste, sur l'allée.",
      hears: {
        'rust.town.folk0': ["\"Toinette ? Elle m'a dit : 'Oui, même devant le monde.' En plein marché ! Qu'est-ce que je devais répondre ? J'ai noté : une réponse, zéro question. Vous y comprenez quelque chose, vous ? Il m'en manque une. Où est-ce qu'elle est passée ?\"",
          "\"Vous arrivez à me lire ? Non ? J'écris debout, contre le vent. Alors mes lettres se couchent, toutes du même côté. Au fait, vous avez combien de boutons ?\""],
        'rust.town.folk1': ["\"Toinette ? Elle m'a dit oui hier, pendant que je comptais ma monnaie. 'Oui, même quand je serai de mauvaise humeur.'\" Ursule vous prend le bras. Il reste dessus un pouce rose, bien net. \"C'est le coing. J'en laisse partout, ne cherchez pas.\"",
          "\"Ces trois petits, je leur faisais des tartines. Il y en avait un qui me demandait combien il en restait. Un autre, si c'était l'heure. Le troisième regardait le pot. J'ai mis des années à comprendre qu'il en voulait.\""],
        'rust.folk-leopold': ["\"Elle me l'a dit aussi, une fois. 'Oui.' J'étais dans l'arbre. J'ai failli en tomber.\" Léopold ratisse un endroit propre. \"Elle m'a nourri sept ans. Quand je veux qu'elle se retourne, je tousse. J'ai une toux pour la soupe, et une toux pour l'échelle.\"",
          "\"J'avais quelque chose à lui dire, un jour. C'est passé. Je ne sais plus quoi.\" Il hausse les épaules. \"Je suis apprenti depuis vingt ans. Quelqu'un me préviendra quand ce sera fini. Des fois, j'écris des mots, au dos des feuilles. Devant, je laisse vide. Comme ça, personne n'est obligé de lire.\""],
      },
      needs: [
        { kind: 'event', event: 'hear:rust.tale2:rust.town.folk0', label: "Firmin écouté, à Rousseval" },
        { kind: 'event', event: 'hear:rust.tale2:rust.town.folk1', label: "Ursule écoutée, à Rousseval" },
        { kind: 'event', event: 'hear:rust.tale2:rust.folk-leopold', label: "Léopold écouté, à l'entrée de la forêt" },
      ],
      prompt: ["Évariste a aligné trois bouts de bougie sur la borne, un par bonnet. Il les a allumés tous les trois, pour ne vexer personne.", "\"Alors ? Lequel de nous trois a perdu une question ?\""],
      options: [
        { value: 'firmin', label: "Firmin", wrong: "\"Firmin ? Il m'en a posé onze ce matin, dont une sur l'épaisseur de la mèche.\" Évariste secoue la tête. \"À lui, est-ce qu'il en manque ? On pourrait en revendre. Repensez à nous trois. Pas à ce qu'on vous a dit. À la façon dont on vous l'a dit.\"" },
        { value: 'evariste', label: "Vous", wrong: "\"Moi ?\" Évariste cherche honnêtement. \"J'aurais perdu une question ? Laquelle ? Depuis quand ? Et ça se retrouve ?\" Il s'arrête. \"Non. J'ai l'air de les avoir toutes. Est-ce qu'il n'y en a pas un qui ne vous a rien demandé ? Mais rien du tout ?\"" },
        { value: 'leopold', label: "Léopold", line: ["\"Léopold.\" Évariste souffle les deux autres bougies. \"Il ne demande jamais. Même pas le sel. Il dit : 'Il y a du sel, là-bas.' Et il attend. Comment est-ce qu'on n'a rien vu ?\"", "\"Apprenti depuis vingt ans ! Il n'a jamais demandé quand ça s'arrêtait. Nous, on croyait que ça lui plaisait.\"", "\"Il n'en a perdu qu'une, et toutes les autres sont parties avec. Vous iriez le voir ? Il a sûrement besoin d'aide. Il ne vous le demandera pas, forcément.\""], reward: { gold: 78, xp: 20, item: 'rust.material', count: 2 } },
      ],
      after: "Évariste a posé une salière au pied de sa lampe. \"Au cas où. Vous croyez qu'il la verra ?\"",
    },
    {
      id: 'rust.tale3', tale: 3, share: 'tale', requires: ['rust.tale2'], town: 'rust.wild', giver: 'rust.folk-leopold', name: "Le tri des feuilles",
      offer: ["\"Il y a des feuilles écrites, dans mes tas.\" Léopold regarde ses pieds. \"Le papier est cher, ici. On écrit sur ce qui tombe. Puis le vent passe, et chacun reçoit le courrier des autres.\"",
        "\"J'ai sorti cinq paniers. Un pour Firmin, un pour Ursule, un pour Évariste, un pour la dame des pommes. Le dernier est pour moi. Il y a dix feuilles. Deux pour chacun.\"",
        "\"Moi, je reconnais les râteaux. Les écritures, non. Vous, vous avez écouté les gens.\" Il rougit jusqu'au bonnet. \"Ce serait bien, que vous le fassiez. Voilà. C'est dit.\""],
      reminder: "Demander à Léopold de lancer le tri. Les tas sont autour de lui, les cinq paniers au nord de la route. Regarder comment c'est écrit, plutôt que ce qui est écrit.",
      trial: { label: "Commencer le tri des feuilles", text: ["Léopold vous met trois pierres plates dans la main. \"Le vent repasse tous les quarante pas. Il reprend toujours la dernière feuille posée. Une pierre dessus, et il ne peut plus.\"", "Prenez une feuille dans un tas, lisez-la, portez-la au bon panier. Deux par panier. La tache et l'écriture disent à qui elle est. Les mots, eux, racontent n'importe quoi.", "\"Au douzième coup de vent, tout s'envole, et on recommence. Ce n'est pas grave. Je le fais tous les jours.\""] },
      needs: [{ kind: 'event', event: 'trial:rust.tale3', label: "Dix feuilles rendues à leurs cinq paniers" }],
      complete: ["Léopold lit les feuilles de Toinette. Il lit lentement. \"'Oui. Et tu gardes ton nom. C'est le mien qui change.' C'est gentil. C'est pour quelqu'un.\"",
        "Il prend la vieille, dans son panier à lui, celle où il ne reste qu'un crochet. \"C'est mon écriture. J'avais huit ans.\" Il suit le crochet du doigt, puis le point dessous. \"Je ne sais pas ce que c'est, ce signe. On dirait une oreille.\"",
        "\"Je l'avais apprise par cœur, pour ne pas me tromper. Et puis un vieux monsieur m'a dit que l'eau écoutait. Je me suis dit que ça ferait une répétition. C'était au tonneau de l'allée, sous la lampe d'Évariste.\" Il tousse. Ce n'est ni la soupe, ni l'échelle. \"Après, je ne sais plus.\""],
      after: "Léopold ratisse autour de son panier, en faisant bien attention de ne pas regarder dedans.",
      reward: { gold: 82, xp: 20, item: 'tonic', count: 3 },
    },
    {
      id: 'rust.tale4', tale: 4, share: 'tale', requires: ['rust.tale3'], town: 'rust.wild', giver: 'rust.folk-evariste', name: "Je la poserai demain",
      offer: ["\"Le tonneau ? Ce tonneau-là ?\" Évariste recule d'un pas. \"Tous les soirs, quand j'allume, la flamme se penche vers lui. Comme quelqu'un qui tend l'oreille. Je me disais : un courant d'air. Vous y croyez, vous, à un courant d'air de vingt ans ?\"",
        "\"C'était donc Léopold. Il a fait trois fois l'aller et retour, une feuille à la main. Il s'est arrêté là. Il a mis la tête dans le tonneau, il a dit quelque chose, et il est reparti en courant. Sans se retourner, il a crié : 'Je la poserai demain.' J'ai cru qu'il parlait d'une étagère.\"",
        "L'eau fait un rond, puis un autre. Quelque chose monte, qui n'a pas du tout la taille du tonneau. À côté, un homme classe des feuilles mortes dans un gros registre. Il ne lève pas la tête. \"C'est pour la 4 129 ?\""],
      reminder: "La Question est sortie du tonneau, sur l'allée, juste au sud d'Évariste. La vaincre, ou lui laisser le temps d'oser. Le greffier, à côté, connaît son dossier.",
      hears: { 'rust.folk-tally': ["\"On m'a muté aux feuilles mortes. J'avais demandé un poste où rien ne tombe.\" Il en ôte une de son encrier. \"Ligne 4 129. Une question. Donnée à un tonneau, par un enfant de huit ans. Motif : 'Je la poserai demain.' On la lui a gardée au frais. Il n'a pas dit quel demain.\"",
        "\"L'ennui, c'est que les réponses, c'est un autre service. Ils ont répondu le soir même, sans attendre l'original. Ils n'ont jamais reçu d'accusé de réception. Alors ils renvoient. Tous les jours.\"",
        "\"Et tant qu'une question est en cours, on ne peut pas en ouvrir une autre. C'est le règlement.\" Il baisse la voix. \"Ne la brusquez pas. Elle est énorme, et elle est timide. Moi, je ne suis que timide, et c'est déjà beaucoup.\""] },
      needs: [
        { kind: 'event', event: 'hear:rust.tale4:rust.folk-tally', label: "Greffier écouté, près du tonneau" },
        { kind: 'defeated', id: 'rust.tale-question', label: "Question calmée, ou attendue jusqu'au bout" },
      ],
      prompt: ["La Question tient dans un bocal à confiture. Évariste la lève devant sa bougie. \"Elle est courte. Je vois sept mots. Mais l'eau a tout brouillé, sauf le crochet.\" Il fronce les sourcils. \"Et si on partait de la réponse ? On l'a, la réponse, non ?\"",
        "Vous mettez bout à bout ce que Toinette a dit à tout le monde. \"Oui. Quand tu veux. Même devant le monde. Même quand je serai de mauvaise humeur. La première fois, ça te fera drôle, après, tu n'y penseras plus. Tu gardes ton nom, c'est le mien qui change. Et ça ne lui enlève rien, à elle.\"",
        "\"Alors ?\" dit Évariste. \"Qu'est-ce qu'il voulait lui demander ?\""],
      options: [
        { value: 'dog', label: "\"Est-ce que je peux avoir un chien ?\"", wrong: "\"'La première fois, ça te fera drôle.' Pour un chien, je ne dis pas.\" Évariste compte sur ses doigts. \"Mais 'c'est mon nom qui change' ? C'est le chien qu'on baptise, d'habitude. Qui est-ce qui changerait de nom, là-dedans ?\"" },
        { value: 'leave', label: "\"Est-ce que je peux m'en aller d'ici ?\"", wrong: "\"'Même quand je serai de mauvaise humeur' ? Pour s'en aller, c'est plutôt le bon moment.\" Évariste secoue la tête, et sa cire avec. \"Et puis il n'est jamais allé plus loin que le bout de l'allée. Non. C'est la question de quelqu'un qui voudrait s'approcher.\"" },
        { value: 'mum', label: "\"Est-ce que je peux vous appeler maman ?\"", line: ["Évariste ne dit rien. Il redresse sa bougie, qui était droite.", "\"Sa mère cueillait chez Toinette. Un automne, il n'est plus resté que lui. Toinette a mis une assiette de plus, et personne n'en a parlé. On aurait dû ?\" Il regarde le bocal. \"'Ça ne lui enlève rien, à elle.' Elle y avait pensé, à ça aussi.\"", "\"Vingt ans qu'il tousse pour qu'elle se retourne. Et vingt ans qu'elle lui dit oui.\" Il visse le couvercle, sans serrer. \"Portez-la au verger. Je vais envoyer Léopold. Je lui dirai que quelqu'un a besoin d'une échelle.\""], reward: { gold: 86, xp: 20, item: 'elixir', count: 1 } },
      ],
      after: "Évariste laisse son échelle dehors, contre la lampe. \"Des fois que quelqu'un voudrait me l'emprunter.\"",
    },
    {
      id: 'rust.tale5', tale: 5, share: 'tale', requires: ['rust.tale4'], town: 'rust.wild', giver: 'rust.folk-toinette', name: "Le bocal",
      offer: ["\"Oui\", dit Toinette. Puis : \"Ah, non. Pour une fois, c'est à vous que je parle.\" Elle a vu le bocal. Elle s'essuie les mains très longtemps.",
        "\"C'est la question, hein ? C'est à lui ? Ne me dites pas ce qu'il y a dedans. Vingt ans que je réponds, alors je dois être d'accord. Mais ne me le dites pas comme ça.\"",
        "\"Il est à l'ouest du verger, derrière le troisième pommier. Il est arrivé avec une échelle. Il tousse. Je connais toutes ses toux. Celle-là, non.\" Elle ne quitte pas l'arbre des yeux. \"Bon. Votre bocal. Qu'est-ce qu'on en fait ?\""],
      reminder: "Toinette attend votre avis, dans les vergers. Léopold aussi, derrière son arbre.",
      needs: [],
      prompt: ["Dans le bocal, la Question s'est faite toute petite. Derrière le pommier, un bonnet dépasse, puis ne dépasse plus."],
      options: [
        { value: 'ask', label: "Le rendre à Léopold : c'est sa question, qu'il la pose", line: ["Léopold boit le bocal d'un trait, comme un médicament. Il fait la grimace. Puis sa voix monte toute seule, au bout de la phrase, à un endroit qui ne servait plus. \"Est-ce que ?\" Il s'arrête, stupéfait.", "\"Est-ce que je peux vous appeler maman ?\" Toinette répond à cela depuis vingt ans, à des échelles, à des clients, à un sanglier. Et là, rien ne vient. Elle ouvre la bouche, elle la referme. Elle fait oui de la tête, beaucoup trop de fois.", "\"Essuie tes pieds\", dit-elle enfin. Ils sont dehors. Elle vous donne le petit cueilloir qui pendait au troisième pommier. Elle l'avait taillé pour un enfant de huit ans, et elle attendait qu'il le demande."],
          after: "\"Il demande tout\", dit Toinette. \"Pourquoi les pommes sont rondes. Si j'ai bien dormi. Je n'ai plus une minute à moi.\" Elle a fait de la place sur le banc.", reward: { gold: 96, xp: 20, item: 'cueilloir', count: 1 } },
        { value: 'turn', label: "Le donner à Toinette : c'est elle qui demandera", line: ["Toinette colle l'oreille au bocal. Elle écoute longtemps. C'est court, pourtant. Puis elle marche droit vers le troisième pommier, avec la figure qu'elle a pour les sangliers.", "\"Toi, là-derrière. Est-ce que ça te dirait, de m'appeler maman ?\" Léopold ne sait pas poser une question. Personne n'avait pensé à vérifier s'il savait répondre. \"Oui\", dit-il. Il devait l'avoir prêt, lui aussi.", "Ils restent là, tous les deux, avec chacun son oui, à ne pas savoir où le poser. Elle vous donne le petit cueilloir qui pendait au troisième pommier. Elle l'avait taillé pour un enfant de huit ans, et elle attendait qu'il le demande."],
          after: "\"C'est lui qui répond tout seul, maintenant\", dit Toinette. \"Hier, il a dit oui à une brouette. Je lui ai dit que ça passait, au bout de vingt ans.\"", reward: { gold: 96, xp: 20, item: 'cueilloir', count: 1 } },
        { value: 'keep', label: "Le vider au pied de l'arbre : la réponse suffit", line: ["Vous videz le bocal entre les racines. La terre boit, sans faire de commentaire. \"Et alors ?\" dit Toinette. Vous dites que tout le monde connaît la réponse, et que ce n'est peut-être pas la peine de déranger la question.", "Derrière l'arbre, Léopold prend son souffle pour tousser. C'est la toux de l'échelle, vous la reconnaissez. Elle ne vient pas. \"Tenez-moi l'échelle, maman\", dit-il.", "Toinette tient l'échelle. Personne ne fait de remarque. Elle la tient encore quand il est redescendu. Elle vous donne le petit cueilloir qui pendait à la branche. Elle l'avait taillé pour un enfant de huit ans, et elle attendait qu'il le demande."],
          after: "\"Il ne demande toujours rien\", dit Toinette. \"Et moi, le soir, je dis encore oui. Il s'arrange pour passer à cette heure-là.\"", reward: { gold: 96, xp: 20, item: 'cueilloir', count: 1 } },
      ],
      echo: {
        'rust.town.folk0': { ask: ["\"Léopold m'a posé dix-neuf questions ce matin. J'en avais préparé dix-huit.\" Firmin est très pâle. \"C'est ça que ça fait, d'habitude ? Aux gens ?\""], turn: ["\"J'ai pu remplir la ligne. Une réponse, une question, et encore une réponse. Dans cet ordre-là.\" Firmin tourne son carnet dans tous les sens. \"Est-ce que je compte un, ou deux ?\""], keep: ["\"Dans mon carnet, il y a toujours une réponse sans question. J'ai proposé à Toinette de la rayer. Elle m'a dit non.\" Firmin referme le carnet. \"C'est la première fois qu'elle me dit non, vous savez ?\""] },
        'rust.town.folk1': { ask: ["\"Il m'a demandé le sel ! 'Est-ce que je peux avoir le sel ?' En entier !\" Ursule en rit encore. \"J'étais si contente que j'en ai mis dans la confiture. Douze pots. Il faudra bien les manger.\""], turn: ["\"J'ai voulu lui faire goûter le coing. Il a dit oui avant que je lève la cuillère.\" Ursule hoche la tête. \"Quand sa mère viendra prendre sa monnaie, je ferai attention. À eux deux, ils accepteraient n'importe quoi.\""], keep: ["\"Au marché, il a dit 'maman', comme ça, en portant les cageots. Toute la place s'est tue. Toinette a dit : 'Quoi ?' Et on s'est tous remis à parler très fort de coings.\""] },
        'rust.folk-evariste': { ask: ["\"Il m'a demandé s'il pouvait prendre l'échelle. Demandé !\" Évariste n'en revient pas. \"J'ai failli dire non, rien que pour l'entendre recommencer. Vous croyez que c'est mal ?\""], turn: ["\"Elle a posé la question, et c'est elle qui avait peur. Après vingt ans de oui !\" Évariste gratte la cire de sa manche. \"Ça ne rassure donc jamais, d'avoir la réponse ?\""], keep: ["\"La flamme se tient toute droite, maintenant. Elle n'a plus rien à écouter.\" Évariste regarde le tonneau. \"L'échelle, il la prend toujours sans demander. Mais il dit : 'C'est pour maman.' Qu'est-ce que vous voulez répondre à ça ?\""] },
        'rust.folk-gaspard': { ask: ["\"Il est venu me demander ce que j'attendais. J'ai dit : la neige. Il a dit : et si elle ne vient pas ?\" Gaspard tricote un peu plus vite. \"Personne n'avait jamais osé. Je lui fais un bonnet.\""], turn: ["\"Elle a traversé tout le verger pour aller lui demander.\" Gaspard regarde le ciel, puis ses jambes. \"Moi, j'attends que la neige vienne. Je n'avais jamais pensé qu'on pouvait faire un bout du chemin.\""], keep: ["\"Ils ne se sont rien dit, et tout le monde est au courant.\" Gaspard lisse une moufle. \"Il paraît que la neige fait pareil. On se lève un matin, et c'est là.\""] },
      },
    },
  ],
};
