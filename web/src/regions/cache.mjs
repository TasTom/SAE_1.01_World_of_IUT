// Le Grand Cache-cache: the third region of the land without a name. The night his sister
// was born, a boy of seven hid, to see whether anybody would look for him. Everybody did.
// He thought "a little longer". That was thirty-four years ago. The land is a target, as in
// the game: cold outside, then warm, then hot, and burning in the middle.
// Pure data, no code. Every field is explained in docs/REGION_FORMAT.md. Check with
//   node tools/check-region.mjs cache
import lair from '../lairs/cache.mjs';
import lair2 from '../lairs/cache2.mjs';

export default {
  lair, lair2,
  land: 'third',
  story: { id: 'cache', name: "Le Grand Cache-cache", town: "Tout-Près", theme: 'cache', rank: 21, keeperArt: 'orren', bossArt: 'sentinel',
    places: ["C'est froid", "C'est tiède", "C'est chaud", "Tu brûles"],
    keeper: "Raymond, garde champêtre", main: "Prêt ou pas, j'arrive", material: "Bille perdue", relic: "Un chausson bleu",
    weapon: "Bâton de colin-maillard", armor: "Paletot à trente poches", boss: "Marceau, très bien caché", foes: ["Drap qui fait hou", "Carton qui avance", "Rideau à souliers", "Mouton de poussière"],
    intro: "On cherche un petit garçon. Sept ans, un épi, un chausson bleu. L'autre, il l'a perdu en courant. C'était le soir où sa petite sœur est née. On a monté le camp ici parce qu'on avait trouvé une miette. On a dit : il est tout près. On a donc appelé le village Tout-Près. Cela fait trente-quatre ans. Vous avez de bons yeux ? Moi, j'en avais.",
    clue: "Un arbre creux a gardé un souffle. Quelqu'un, tout petit, qui se retient de rire. Puis de tousser. Puis de dire : \"Je suis là.\"",
    question: "Que voulait-il, ce soir-là ?", options: ["Disparaître", "Gagner", "Qu'on le cherche"], answer: 2,
    lore: ["Ce soir-là, toute la maison regardait un berceau. On marchait sur la pointe des pieds. On disait : \"Pas maintenant, Marceau.\" Il s'est caché dans l'armoire. Il n'a prévenu personne que le jeu avait commencé.",
      "L'armoire avait une glace, à l'intérieur de la porte. Quelqu'un de très poli y a dit : \"On vous cherche. Vous entendez ? C'est un beau bruit.\" C'était vrai. Des pas, des lanternes, et son prénom, partout. \"Voulez-vous sortir ?\" Marceau a dit : \"Encore un peu.\""],
    stranger: "Une cachette où personne n'est venu", dilemma: "C'est un creux, sous un buisson, avec de la mousse. On y tient à un et demi. Elle est parfaite. Elle le sait. Le problème, avec une cachette parfaite, c'est qu'on ne l'a jamais trouvée. Elle voudrait savoir ce qu'il faut en faire.",
    choices: ["Vous y cacher un moment", "Le dire à tout le monde"], aftermath: ["Vous y êtes resté le temps de compter jusqu'à cent. Il faisait bon. En partant, vous avez laissé la mousse un peu tassée. Elle n'y touche pas. Elle dit que c'est votre place.", "Il y a la queue, le dimanche. Elle n'est plus du tout secrète. Elle a un banc, un pot de fleurs, et elle connaît tous les prénoms."],
    relief: "On a rangé les lanternes. On ne savait plus quoi faire de nos soirées, alors on joue. Marceau compte, le front contre un arbre. Il triche. Ce matin, il a perdu une dent, la première depuis trente-quatre ans. On l'a cherchée partout, et on l'a trouvée tout de suite." },

  // `hide`: the foe hides, and leaps out at the next turn; a guard finds it first.
  habits: {
    foes: [['attack', 'hide', 'attack', 'attack', 'heavy'], ['hide', 'heavy', 'attack', 'sunder'], ['attack', 'drain', 'hide', 'heavy', 'attack'], ['attack', 'hide', 'attack', 'gather', 'crush']],
    boss: ['attack', 'hide', 'heavy', 'attack', 'drain', 'hide', 'attack'],
  },

  look: {
    biome: {
      grass: [166, 204, 112], moss: [128, 186, 148], path: [250, 214, 146], paving: [232, 204, 158], rock: [206, 158, 112], wall: [236, 176, 118], soil: [156, 120, 88], wood: [186, 130, 84],
      water: [112, 176, 196], crystal: [255, 210, 120], glow: [255, 206, 120], metal: [208, 176, 104], wheat: [240, 200, 110], sand: [255, 214, 140],
      cloth1: [134, 180, 226], cloth2: [184, 212, 126], cloth3: [255, 200, 104], cloth4: [244, 122, 88], thread: [252, 238, 206], linen: [240, 230, 210], china: [250, 244, 232],
      leaf: [140, 196, 104], leaves: [[134, 196, 120], [186, 208, 98], [244, 186, 88]], trees: ['oak', 'birch', 'oak'], far: ['oak', 'birch', 'bush', 'oak'], low: 'bush', street: ['cottage', 'cottage', 'townhouse'],
      scatter: [['tuft', 0.05], ['flowers', 0.02], ['bush', 0.006]], air: 'dust', mist: 0.1,
      set: { cloth: { strokes: 6, ground: ['cloth2', 'grass', 'cloth3'] }, things: [['wardrobe', -8, -6.4, { tall: 5.6, wide: 3.4 }], ['sheetline', -3.6, -7, { tall: 3.6, wide: 4.6 }], ['blanketfort', 1, -7.4, { tall: 3.8, wide: 4.8 }], ['searchlamp', 4.4, -6, { tall: 3.8, wide: 1.4 }], ['keytree', 7.6, -7, { tall: 6.2, wide: 4.4 }], ['giftpile', 11, -6.2, { tall: 2.6, wide: 3 }]] },
    },
    foes: [{ body: 'hoosheet', tall: 1.8, tint: '#eef2f6', glow: '#ffe2a0' }, { body: 'sneakbox', tall: 1.5, tint: '#c89a62', glow: '#ffe08a' }, { body: 'shoecurtain', tall: 2.3, tint: '#c04c56', glow: '#ffd890' }, { body: 'dustram', tall: 1.9, tint: '#a8a4b4', glow: '#9ad8ff' }],
    boss: { body: 'hideout', tall: 4.2, tint: '#a8683c', glow: '#ffe2a0', light: [2.2, 1.7, 1], emitter: 'spark' },
  },

  bestiary: {
    foes: [
      ["Un drap, deux trous, deux pieds. Il dit \"hou\". Il attend de voir si cela vous a fait quelque chose.", "Au deuxième temps, il se cache. Gardez ce tour-là : vous le trouvez, et il en reste tout bête.", "Feu"],
      ["Un carton comme les autres, au milieu d'un pré, qui n'était pas là tout à l'heure.", "Il commence par se cacher, puis il surgit de toutes ses forces. Commencez donc par garder.", "Eau"],
      ["On voit très bien ses souliers. On n'a jamais osé le lui dire.", "Il boit l'aura, il se cache, et il surgit avec son coup lourd. Trouvez-le au troisième temps.", "Terre"],
      ["Il vit sous les lits, là où l'on ne passe pas le balai. Il a la taille de ce qu'on a remis à plus tard.", "Il se cache au deuxième temps, puis il prend son élan au quatrième. Gardez au deuxième, et frappez au cinquième pour le briser.", "Air"],
    ],
    boss: ["Une armoire, avec deux chaussettes qui dépassent. C'est elle qui se bat. Lui, à l'intérieur, il se retient de rire.", "Elle se cache deux fois par ronde, et la première fois elle surgit avec son coup lourd. Gardez au deuxième temps : une armoire trouvée ne frappe plus que de moitié.", "Un prénom, dit sans crier"],
  },

  delve: {
    theme: { ground: 'soil', wall: 'wood', floor: 'linen', path: 'path', accent: 'gold', motif: 'crystal',
      names: ["Fond de poche", "Couloir des tickets", "Réserve des boutons seuls", "Trou dans la poche", "Salle des clés sans porte", "Dessous de la doublure"] },
    altar: ["Un noyau de cerise, tout poli. Quelqu'un l'a gardé pour le planter. C'était dans un autre manteau.", "Un ticket de manège, valable un tour. Il n'y a pas de date de fin."],
    trap: ["Une punaise. Les poches en ont toujours une.", "Un bonbon a fondu ici, il y a longtemps. Le sol s'en souvient."],
    echo: ["Quelque chose roule, très loin, dans la doublure. Une pièce. Elle ne s'arrête jamais de tomber.", "Des clés tintent. Quelqu'un, là-haut, se tape sur les poches, l'une après l'autre."],
  },

  town: {
    ground: 'cloth2',
    halls: { floorColor: 'plank', wallColor: 'cloth1', accent: 'gold', litter: 'linen' },
    patches: [[13, 21, 9, 4, 'grass'], [50, 21, 10, 4, 'moss'], [24, 6, 6, 3.4, 'cloth3'], [57, 8, 5, 4, 'cloth1']],
    trees: [[3, 3, 'oak'], [3, 21, 'birch'], [59, 3, 'oak'], [60, 21, 'birch'], [37, 3, 'oak']],
    monuments: [
      { model: 'cartons', blocks: [2, 1], wide: 2.6, tall: 2.4, even: true, at: [[24, 8], [57, 22]] },
      { model: 'searchlamp', wide: 1.2, tall: 3.4, even: true, at: [[40, 8]] },
      { model: 'giftpile', blocks: [2, 1], wide: 2.4, tall: 1.8, even: true, at: [[36, 12]] },
      { model: 'searchlamp', wide: 1.2, tall: 3.2, even: true, at: [[9, 20], [46, 23]] },
      { model: 'sheetline', blocks: [3, 1], wide: 3.4, tall: 2.6, even: true, at: [[56, 10]] },
      { model: 'bench', wide: 2, tall: 1, blocks: [2, 1], at: [[24, 22], [4, 10]] },
    ],
    folk: [
      { name: "Adèle, la petite sœur", art: 'mira', at: [18, 17], text: [
        "Adèle a trente-quatre ans, des bottes, et une carte couverte de croix. Il y en a tellement que la carte est noire.",
        "Je suis née le soir où il s'est caché. C'est moi qu'on fêtait, si vous voulez. Pendant une heure à peu près.",
        "Toute ma vie, on a cherché mon frère. Moi, on savait où j'étais."] },
      { name: "Gustave, qui n'a pas peur du noir", art: 'orren', at: [54, 18], text: [
        "Gustave a des épaules de bûcheron, et une petite lampe allumée. Il est midi.",
        "C'est moi qui fouille les caves. Quelqu'un doit bien le faire. La lampe, c'est pour les autres. S'ils ont peur.",
        "On m'appelle quand il y a un placard à ouvrir. J'ouvre. Je ferme les yeux d'abord, à cause de la poussière."] },
    ],
    inn: {
      notice: ["\"Chambres avec vue. Merci de bien vouloir regarder sous le lit en arrivant.\"", "Un registre : nom, prénom, et une colonne \"Avez-vous regardé derrière ?\"", "Toutes les portes sont ouvertes, même les placards. Surtout les placards."],
      keeper: { name: "Germaine, aubergiste aux aguets", text: ["Germaine se penche derrière vous, regarde, puis se redresse. \"Pardon. L'habitude.\"", "On est venus pour une nuit. On a pris une brosse à dents, et des lanternes. On n'a jamais défait les valises. Cela aurait voulu dire quelque chose.", "Le lit est bon. Si vous entendez rire dessous, ne bougez pas, et appelez-nous. On viendra tous."] },
    },
    workshop: {
      notice: ["Des tiroirs dans des tiroirs. Le dernier est grand comme un ongle. Il y a une graine dedans.", "\"Doubles fonds, sur mesure. Prière de noter où vous les avez mis.\"", "Une planche, percée de trous, à hauteur d'enfant. C'est pour voir à travers."],
      keeper: { name: "Aristide, menuisier de cachettes", text: ["Aristide tape sur une planche, colle l'oreille, sourit. Il y a un autre côté.", "J'ai fait son armoire. Un très bon meuble. Le fond coulisse, c'était pour les confitures. Je l'ai dit au premier jour. On m'a répondu : on a regardé, merci.", "Trois billes, et je vous mets un double fond dans le paletot. Les coups entrent, ils ne trouvent personne, et ils ressortent."],
        service: { kind: 'upgrade', stat: 'armor', amount: 4, item: 'cache.material', count: 3,
          label: "Faire poser un double fond (+4 défense) / 3 Billes perdues",
          hint: "Aristide peut poser un double fond dans votre armure, avec des billes pour le faire glisser.",
          done: "Aristide referme la doublure. \"Il y a quelque chose dedans. Je ne vous dis pas quoi.\"",
          result: "Cela roule un peu, sous le bras, puis cela se tait. Défense +4." } },
    },
    rumors: {
      done: "Marceau est à l'école. Dans la classe des petits. Sa sœur vient le chercher à quatre heures et demie. Il dit \"ma petite sœur\", et tout le monde se retourne.",
      choices: ["La cachette au buisson a gardé la place de quelqu'un. On ne sait pas qui. Il fait bon à côté.", "On fait la queue, le dimanche, pour se cacher au même endroit. On s'y retrouve tous. C'est très gai."],
      errand: "On a trouvé un trou au fond du village. C'est la poche de quelque chose. Adèle y a laissé tomber ses gants, exprès, pour voir.",
      finale: "L'aube est rentrée ce matin, de l'autre côté. Elle était derrière la colline. On avait regardé, pourtant.",
      usual: "Si vous perdez quelque chose, ne le dites pas trop fort. Ici, tout le monde se lève.",
    },
  },

  hamlet: {
    name: "Tu-Chauffes", subtitle: "Des cabanes en draps, et toutes les lampes allumées", size: [62, 42], ground: 'cloth3',
    cloth: { strokes: 5, ground: ['cloth3', 'grass', 'sand'] },
    arrive: [31, 36], exit: [31, 39], camp: [31, 21],
    rest: "On vous prête une cabane : deux chaises, un drap, une lampe dessous. On vous borde. Quelqu'un dit \"bonne nuit\" un peu plus fort qu'il ne faut, pour que cela s'entende dehors.",
    patches: [[14, 30, 7, 4, 'linen'], [14, 30, 4, 2.2, 'water', true], [48, 12, 7, 4, 'moss']],
    ways: [{ width: 1.3, points: [[31, 39], [31, 30], [31, 22], [30, 12]] }, { width: 1.1, points: [[31, 22], [18, 21], [8, 18]] }, { width: 1.1, points: [[31, 22], [44, 22], [54, 20]] }, { width: 1, points: [[31, 30], [42, 33], [48, 32]] }],
    houses: [[12, 11, 'LOGIS'], [38, 8, 'GARDE-ROBE'], [45, 25, 'LAMPISTERIE']],
    monuments: [
      { model: 'blanketfort', blocks: [5, 2], wide: 7, tall: 4.6, even: true, at: [[28, 6]] },
      { model: 'blanketfort', blocks: [3, 1], wide: 3.8, tall: 2.8, even: true, at: [[22, 26], [40, 17]] },
      { model: 'searchlamp', wide: 1.3, tall: 3.4, even: true, at: [[8, 25], [55, 13]] },
      { model: 'searchlamp', wide: 1.2, tall: 3, even: true, at: [[25, 16], [38, 28]] },
      { model: 'cartons', blocks: [2, 1], wide: 2.6, tall: 2.2, even: true, at: [[52, 35]] },
      { model: 'wardrobe', blocks: [2, 1], wide: 2.6, tall: 4, even: true, at: [[6, 13]] },
      { model: 'bench', wide: 2, tall: 1, blocks: [2, 1], at: [[35, 24], [25, 24]] },
    ],
    trees: [[3, 4, 'oak'], [57, 5, 'birch'], [4, 37, 'oak'], [57, 38, 'birch'], [22, 36, 'oak']],
    signs: [{ id: 'sign-rules', at: [34, 34], name: "Une ardoise, pour les nouveaux", text: ["\"Ici on ne crie pas. On ne court pas. On ne dit pas : sors de là tout de suite.\"", "\"On laisse une lampe, une tartine, et la porte ouverte. Puis on parle d'autre chose, assez fort.\""] }],
    folk: [
      { name: "Hortense, qui laisse la lampe", art: 'mira', at: [26, 20], text: [
        "Hortense a soixante-huit ans. Elle beurre une tartine. Elle l'enveloppe. Elle en beurre une autre.",
        "Au début, je criais. Toutes les mères crient. Un soir, j'ai entendu ma voix comme il devait l'entendre. Je me serais cachée aussi.",
        "Je lui ai dit : pas maintenant. Trois fois, ce jour-là. J'avais les mains prises. J'ai toujours les mains prises, mais je ne le dis plus."] },
      { name: "Célestin, premier de cordée", art: 'orren', at: [40, 20], text: [
        "Célestin a un sifflet, une boussole, et une corde à laquelle personne n'est plus attaché.",
        "J'étais le voisin. Je menais la battue. Trois cents personnes, le premier soir. On a retourné chaque pierre. On les a même remises.",
        "Au bout d'un moment, on ne cherche plus un enfant. On cherche ce qu'on a oublié de regarder."] },
      { name: "Simone, sept ans et championne", art: 'bard', at: [20, 19], text: [
        "Simone a sept ans, les genoux verts, et un air de professionnelle.",
        "Je suis la meilleure à cache-cache. Personne ne me trouve. Je suis restée deux heures dans le coffre à linge. J'ai gagné. Il n'y avait plus personne.",
        "C'est nul, quand on gagne. Il ne faut pas le répéter."] },
    ],
    rumors: {
      done: "On a éteint les lampes, une par une. Hortense en a gardé une. Pas pour lui : elle s'est habituée à lire la nuit.",
      lair: "Le grenier est ouvert. On y a retrouvé tous les cadeaux trop bien cachés. Il y a eu quarante Noëls dans la même semaine. On est très fatigués.",
      usual: "On ne regarde pas dans les armoires, ici. On frappe, et on dit : c'est l'heure du goûter. On ne sait jamais.",
    },
    master: {
      notice: ["Trois épées au mur. La première est petite, la troisième est absurde.", "\"UN, on prévient. DEUX, on insiste. TROIS.\" Il n'y a rien après trois. Il y a un trou dans le mur.", "Un tableau : \"Ne jamais dire deux et demi.\""],
      keeper: { name: "Mathilde, maîtresse d'armes et mère de cinq", text: ["Mathilde vous regarde poser vos bottes. Elle dit : \"Un.\" Vous les rangez.", "J'ai cinq enfants. J'ai découvert une chose. Au premier coup, on ne vous croit pas. Au deuxième, on lève la tête. Au troisième, on est déjà en train de ranger sa chambre.", "Il faut les donner de suite. Si vous vous arrêtez pour réfléchir, tout le monde retourne jouer."] },
    },
  },

  zone: {
    since: 10,
    size: [216, 200],
    entry: [5, 100],
    hamlet: [96, 147],

    // A target: each part holds the next one.
    parts: [
      { name: "Tu brûles", levels: '102 à 103', box: [106, 78, 45, 45], ground: ['cloth4', 'cloth3'], strokes: 4, growth: { kinds: ['oak'], thickets: 0.02, lone: 0.004 } },
      { name: "C'est chaud", levels: '99 à 102', box: [76, 44, 106, 113], ground: ['cloth3', 'sand', 'cloth2'], strokes: 6, growth: { kinds: ['oak', 'birch'], thickets: 0.1, lone: 0.016 } },
      { name: "C'est tiède", levels: '97 à 99', box: [40, 20, 154, 160], ground: ['cloth2', 'grass', 'cloth3'], strokes: 6, growth: { kinds: ['oak', 'birch', 'oak'], thickets: 0.12, lone: 0.018 } },
      { name: "C'est froid", levels: '95 à 97', ground: ['cloth1', 'moss', 'grass'], strokes: 6, growth: { kinds: ['birch', 'oak'], thickets: 0.14, lone: 0.02 } },
    ],

    ponds: [[22, 74, 6], [70, 152, 5], [186, 100, 5], [108, 187, 6], [152, 187, 5], [18, 126, 6], [205, 150, 5], [152, 90, 4], [84, 112, 4], [14, 24, 6]],
    fields: [[60, 58, 9, 16], [186, 118, 6, 20], [66, 178, 18, 8]],

    walls: [{ box: [112, 84, 33, 33], floor: 'plank' }],
    // Hedges. There is nothing like a hedge.
    ridges: [
      { width: 2.2, height: 0.9, hedge: true, points: [[75, 100], [75, 62], [90, 46], [128, 42], [166, 46], [181, 60], [183, 100], [181, 140], [166, 154], [128, 159], [90, 155], [75, 140], [75, 100]] },
      { width: 1.4, height: 0.7, hedge: true, points: [[22, 34], [48, 34], [48, 52]] },
      { width: 1.4, height: 0.7, hedge: true, points: [[24, 166], [48, 166], [48, 148]] },
      { width: 1.4, height: 0.7, hedge: true, points: [[196, 58], [196, 84]] },
      { width: 1.4, height: 0.7, hedge: true, points: [[196, 114], [196, 142]] },
      { width: 1.4, height: 0.7, hedge: true, points: [[74, 18], [112, 18]] },
      { width: 1.4, height: 0.7, hedge: true, points: [[86, 183], [122, 183]] },
      { width: 1.4, height: 0.7, hedge: true, points: [[56, 72], [56, 90], [66, 90]] },
      { width: 1.2, height: 0.6, hedge: true, points: [[104, 72], [104, 104]] },
      { width: 1.2, height: 0.6, hedge: true, points: [[152, 98], [152, 124]] },
      { width: 1.2, height: 0.6, hedge: true, points: [[112, 128], [122, 128]] },
      { width: 1.2, height: 0.6, hedge: true, points: [[120, 72], [150, 72]] },
    ],

    ways: [
      { width: 1.8, points: [[1, 100], [24, 100], [44, 96], [60, 100], [75, 100], [92, 100]] },
      { width: 1.3, points: [[44, 96], [40, 62], [56, 34], [96, 28], [130, 30], [160, 28], [188, 44], [204, 72], [202, 100]] },
      { width: 1.3, points: [[44, 96], [38, 136], [56, 164], [96, 172], [130, 170], [164, 172], [190, 156], [204, 128], [202, 100]] },
      { width: 1, points: [[40, 62], [20, 50]] },
      { width: 1, points: [[56, 34], [44, 14]] },
      { width: 1, points: [[130, 30], [128, 12]] },
      { width: 1.1, points: [[152, 28], [152, 23]] },
      { width: 1, points: [[188, 44], [207, 28]] },
      { width: 1.1, points: [[202, 100], [212, 100]] },
      { width: 1, points: [[38, 136], [16, 148]] },
      { width: 1, points: [[56, 164], [40, 186]] },
      { width: 1, points: [[130, 170], [128, 189]] },
      { width: 1, points: [[190, 156], [207, 174]] },
      { width: 1.6, points: [[92, 100], [94, 76], [110, 62], [138, 60], [160, 76], [164, 100], [160, 128], [144, 140], [128, 138], [128, 118], [128, 108]] },
      { width: 1.3, points: [[92, 100], [94, 126], [106, 140], [128, 138]] },
      { width: 1.1, points: [[106, 140], [96, 147]] },
      { width: 1.1, points: [[160, 76], [160, 64]] },
      { width: 1, points: [[164, 100], [174, 100]] },
      { width: 1, points: [[110, 62], [104, 52]] },
      { width: 1, points: [[144, 140], [154, 148]] },
    ],

    monuments: [
      { model: 'wardrobe', blocks: [2, 1], wide: 3, tall: 4.4, spread: [6, 8, 206, 184, 25, 0.6] },
      { model: 'cartons', blocks: [2, 1], wide: 2.8, tall: 2.6, spread: [8, 6, 202, 188, 23, 0.6] },
      { model: 'sheetline', blocks: [3, 1], wide: 4, tall: 3, spread: [10, 14, 196, 176, 31, 0.6] },
      { model: 'searchlamp', wide: 1.3, tall: 3.8, spread: [12, 10, 194, 182, 21, 0.6] },
      { model: 'keytree', blocks: [2, 1], wide: 4.4, tall: 6.4, even: true, at: [[62, 44], [170, 38], [60, 128], [174, 160], [98, 86], [150, 66], [172, 122]] },
      { model: 'blanketfort', blocks: [4, 2], wide: 5.4, tall: 3.6, even: true, at: [[84, 66], [116, 52], [168, 88], [104, 116], [148, 130], [122, 148]] },
      { model: 'bigbed', blocks: [5, 3], wide: 7, tall: 5, even: true, at: [[108, 36], [178, 22], [26, 84], [80, 160], [188, 182]] },
      { model: 'giftpile', blocks: [2, 1], wide: 2.8, tall: 2, even: true, at: [[136, 52], [90, 92], [156, 144], [118, 134], [170, 70]] },
      { model: 'cartons', blocks: [2, 1], wide: 2.4, tall: 2.2, even: true, at: [[115, 87], [138, 87]] },
      { model: 'giftpile', blocks: [2, 1], wide: 2.4, tall: 1.8, even: true, at: [[115, 108], [139, 108]] },
      { model: 'searchlamp', wide: 1.2, tall: 3.4, even: true, at: [[120, 88], [136, 88], [120, 110], [136, 110]] },
    ],

    clearings: [[128, 98, 11], [6, 100, 5], [66, 100, 5], [90, 100, 5]],

    places: {
      relic: [206, 28], resources: [[19, 50], [39, 187], [173, 100]], lore: [[43, 13], [103, 51]],
      puzzle: [155, 149], stranger: [208, 174], supplies: [15, 148], foes: [[54, 98], [93, 86]], boss: [128, 97],
    },

    creatures: [
      { foe: 0, glyph: 'shade', at: [[30, 98, 95], [42, 76, 95], [41, 116, 96], [48, 46, 96], [47, 150, 96], [22, 101, 95], [70, 32, 96]] },
      { foe: 1, glyph: 'shade', at: [[114, 29, 97], [82, 169, 97], [176, 37, 98], [178, 164, 98], [203, 86, 98], [203, 114, 98]] },
      { foe: 2, glyph: 'shade', at: [[96, 73, 99], [101, 69, 100], [124, 61, 100], [148, 67, 100], [94, 116, 100], [114, 139, 101]] },
      { foe: 3, glyph: 'shade', at: [[162, 86, 101], [163, 112, 102], [157, 131, 102], [139, 140, 102], [169, 100, 102], [128, 126, 103]] },
    ],

    camps: [
      { id: 'camp-search', at: [36, 104], name: "Un feu de battue" },
      { id: 'camp-gate', at: [66, 105], name: "Le feu de Lucien" },
      { id: 'camp-warm', at: [89, 104], name: "Une bouillotte géante" },
    ],
    chests: [
      { id: 'chest-keys', at: [128, 11], name: "Le bol aux clés de tout le monde", loot: { tonic: 2 }, gold: 118 },
      { id: 'chest-sock', at: [74, 36], name: "Un tiroir à chaussettes seules", loot: { elixir: 1 }, gold: 128 },
      { id: 'chest-biscuit', at: [128, 190], name: "La boîte à biscuits, qui ne contient pas de biscuits", loot: { tonic: 2 }, gold: 106 },
      { id: 'chest-pillow', at: [116, 65], name: "Sous un oreiller", loot: { elixir: 1 }, gold: 138 },
      { id: 'chest-vase', at: [148, 141], name: "Un vase, avec quelque chose au fond", loot: { elixir: 1 }, gold: 142 },
      { id: 'chest-shelf', at: [140, 98], name: "Le haut de l'armoire", loot: { elixir: 1 }, gold: 150 },
    ],
    signs: [
      { id: 'sign-cold', at: [10, 96], name: "Un poteau, avec une voix d'enfant", text: ["\"Froid.\"", "Vous faites un pas de côté. \"Très froid.\" Quelqu'un est ravi."] },
      { id: 'sign-notice', at: [28, 104], name: "Un avis, recollé souvent", text: ["\"RECHERCHÉ. Marceau, sept ans. Un mètre douze. Un épi. Rit quand on dit saucisson.\"", "En dessous, année après année, on a corrigé l'âge. Trente-quatre fois. Puis quelqu'un a tout barré, et remis : \"sept\"."] },
      { id: 'hide-1', at: [62, 95], name: "Un creux dans la haie", text: ["Des miettes de tartine. Un rond d'herbe couchée, grand comme un chat, ou comme un garçon roulé en boule.", "Au crayon, sur une feuille : \"Papa est passé. Il a dit mon nom. Il l'a dit très bien.\""] },
      { id: 'hide-2', at: [100, 25], name: "Un tonneau, avec un trou pour l'œil", text: ["Dedans, on voit toute la plaine. On devait voir toutes les lanternes.", "Gravé avec un clou : \"Cent douze. Cent treize. Il y en a encore qui arrivent. C'est tout pour moi.\""] },
      { id: 'hide-3', at: [100, 175], name: "Une cabane de branches, très basse", text: ["Il faut se mettre à genoux. Au plafond, au charbon, il a dessiné ceux qui cherchaient. On reconnaît les bottes.", "\"Le monsieur au sifflet pleure. Je vais sortir. Encore un peu.\""] },
      { id: 'sign-hedge', at: [70, 95], name: "Un trou dans la haie, à hauteur d'œil", text: ["De l'autre côté, il fait meilleur. On sent le beurre, et la lampe à huile.", "\"Tiède\", dit la voix. \"Tièèède.\""] },
      { id: 'mark-tree', at: [118, 57], name: "Un arbre avec des traits", text: ["Sur un côté du tronc, une mère a gravé des tailles. Six ans. Sept ans. Puis huit, neuf, dix, onze : elle ne le voyait plus, alors elle a deviné. Cela monte jusqu'aux branches.", "Sur l'autre côté, tout en bas, il y a trente-quatre petits traits. Ils sont tous à la même hauteur. Un mètre douze. Il est venu se mesurer, chaque année, pour voir."] },
      { id: 'mark-window', at: [170, 104], name: "Une fenêtre, toute seule dans l'herbe", text: ["Hortense l'a plantée là, avec une lampe derrière. C'est la fenêtre de la cuisine. La vraie.", "Sur la vitre, du côté du dehors, il y a la marque d'un nez. Elle est fraîche."] },
      { id: 'mark-cake', at: [100, 136], name: "Une table basse, trente-quatre assiettes", text: ["Un gâteau par an, le jour où il est né. Elle le pose, elle s'en va, elle ne se retourne pas.", "Toutes les assiettes sont vides, et rangées par taille. Dans la dernière, il a laissé la cerise. Il y a un mot : \"C'est pour le bébé.\""] },
      { id: 'sign-burn', at: [132, 121], name: "Une pancarte à l'envers", text: ["\"IL N'Y A PERSONNE ICI.\"", "C'est écrit au crayon rouge. Le N est à l'envers. L'encre du mot \"personne\" a bavé, comme si l'on avait pouffé dessus."] },
    ],
    people: [
      { id: 'folk-norbert', at: [18, 105], name: "Norbert, gardien des gants seuls", text: "J'en ai mille deux cents. Tous des gauches. Quelqu'un, quelque part, en a mille deux cents droits. On s'écrira." },
      { id: 'folk-emilie', at: [54, 40], name: "Émilie, qui cherche ses clés", text: "Je les avais en main. J'ai dit : je les pose là, comme cela je les retrouverai. Je me rappelle très bien la phrase." },
      { id: 'folk-jules', at: [64, 161], name: "Jules, qui compte jusqu'à mille", text: "Neuf cent quatre-vingt-dix-sept. Neuf cent quatre-vingt-dix-huit. Bonjour. Oh non. Un." },
      { id: 'folk-lucien', at: [68, 96], name: "Lucien, qui repasse où il est passé", text: "J'ai déjà cherché ici, oui. Tous les jours. Mais il a pu revenir. Ce serait bête de l'avoir raté à cause de cela." },
      { id: 'folk-henriette', at: [102, 144], name: "Henriette, soixante-dix ans, joueuse de billes", text: "On me les avait confisquées en mille huit cent quelque chose. J'attends la récréation. Vous avez une agate ?" },
      { id: 'folk-philippine', at: [156, 80], name: "Philippine, qui s'est assise pour souffler", text: "J'étais de la première battue. J'ai dit : je m'assieds une minute. Les autres sont passés. Personne ne m'a cherchée, moi. J'étais juste assise." },
      { id: 'folk-marceau', at: [124, 95], name: "Marceau, sept ans, trouvé", text: "Vous m'avez vu comment ? C'est les chaussettes ? J'ai entendu tout le monde. Tout le temps. C'était tellement bien que je n'ai pas vu que c'était triste. Elle est grande comment, le bébé ?", after: { slain: ['cache.keep.foe'] }, gone: { finished: ['cache.turn'] } },
      { id: 'folk-players', at: [124, 96], name: "Marceau, le front contre un arbre", text: "Quatre-vingt-dix-huit. Quatre-vingt-dix-neuf. Je ne regarde pas. Bon, j'ai regardé. Papa est derrière la lampe. Il est très mauvais. Ne le lui dites pas, je fais durer.", after: { finished: ['cache.turn'] } },
    ],
    lights: [[128, 98], [118, 57], [170, 104]],

    // Towards the next region, once somebody has been found.
    onward: { at: [210, 100], land: [207, 100], to: 'quai', name: "Vers un train à quai (niveaux 103 à 111)", after: { slain: ['cache.keep.foe'] } },
    barrier: { id: 'whisper', y: 116, from: 120, to: 136, skin: 'sheet', name: "Un drap tendu, qui respire", text: ["Un grand drap blanc, en travers. Il se gonfle et se creuse, tout doucement, à hauteur d'enfant.", "On ne tire pas un drap comme cela. Il faudrait savoir ce qu'il voulait. Au sud-est, un arbre creux a retenu son souffle."] },
    passes: [{ id: 'hedge', x: 75, from: 92, to: 108, after: 'lair.boss', skin: 'leaves', name: "Une haie qui se serre", text: ["La haie s'est refermée. Elle tremble. Derrière, quelqu'un tient les branches, de toutes ses forces, avec beaucoup trop de mains.", "Cela souffle sous les feuilles : \"Est-ce qu'il est parti, le monsieur ?\" Cela vient du nord, du Dessous du lit."] }],
  },

  errands: [
    {
      id: 'cache.chapter1', chapter: 1, share: 'chapter', town: 'cache.town', giver: 'cache.town.folk0', name: "Trois croix de moins",
      offer: ["Adèle étale sa carte. Chaque croix est un endroit où l'on a regardé. Il n'y a plus de blanc.", "Une croix, cela veut dire : il n'y est pas. Moi, j'ai toujours lu : quelqu'un est passé vite. Il y en a trois où l'on m'a juré qu'il n'y avait que des miettes.", "Un creux dans la haie, sur la grande route. Un tonneau, au nord. Une cabane de branches, au sud. Regardez-les. Pas comme les grands. Baissez-vous."],
      reminder: "Trois cachettes à regarder de près : dans la haie de la grande route, au bout de la plaine du nord, et au sud.",
      complete: ["Adèle vous fait répéter. \"Il l'a dit très bien.\" \"C'est tout pour moi.\" \"Encore un peu.\"", "Elle gomme trois croix. Dessous, le papier est tout neuf. \"Il n'était pas perdu\", dit-elle. \"Il écoutait. Ils sont passés à trois pas, et il écoutait.\"", "Elle roule la carte. \"Quand j'étais petite, je criais son nom moi aussi. Je ne l'avais jamais vu. Je le faisais pour qu'on me trouve gentille.\" Puis : \"Mon père est à la grande haie. Dites-lui que c'est tiède. Il ne me croit pas, moi.\""],
      after: "Adèle gomme une croix par jour. Elle dit que cela fait de la place.",
      needs: [
        { kind: 'event', event: 'read:cache.hide-1', label: "Creux dans la haie regardé" },
        { kind: 'event', event: 'read:cache.hide-2', label: "Tonneau du nord regardé" },
        { kind: 'event', event: 'read:cache.hide-3', label: "Cabane du sud regardée" },
      ],
      reward: { gold: 200, xp: 20, item: 'tonic', count: 2 },
    },
    {
      id: 'cache.chapter2', chapter: 2, share: 'chapter', requires: ['cache.chapter1'], town: 'cache.wild', giver: 'cache.folk-lucien', name: "Quelqu'un tient les branches",
      offer: ["Lucien a une lanterne, usée à l'endroit du pouce. Il regarde dans un buisson, le referme, fait un pas, et regarde dans le même.", "La haie s'est serrée hier. Ce n'est pas lui, il est trop petit. C'est l'autre, là : celui de dessous le lit. Un gros. Il a peur des enfants. On crie un prénom d'enfant depuis trente-quatre ans, alors il ferme tout.", "Il est au nord, au Dessous du lit. Ne le grondez pas. Dites-lui qu'on n'en cherche qu'un. Et que celui-là, normalement, est très bien élevé."],
      reminder: "Le Dessous du lit s'ouvre au nord, derrière la plaine. Le Monstre qui y vit tient la haie fermée.",
      complete: ["La haie se desserre, avec un long soupir de feuilles. Il sort un air tiède, et une odeur de tartine.", "\"Hortense\", dit Lucien. Il ne bouge pas. \"Elle est par là. Elle a dit : moi, je ne cherche plus, j'attends. J'ai dit des choses. On ne s'est pas revus depuis onze ans.\"", "Il regarde sa lanterne. \"Allez-y devant. Il faut que je finisse ici.\" Il n'y a plus rien à finir. Il ouvre le buisson, et il le referme."],
      after: "Lucien a passé la haie, un matin. Il est revenu chercher sa lanterne. Puis il est reparti sans.",
      needs: [{ kind: 'defeated', id: 'cache.lair.boss', label: "Monstre de dessous le lit rassuré" }],
      reward: { gold: 220, xp: 20, item: 'cache.material', count: 3 },
    },
    {
      id: 'cache.chapter3', chapter: 3, share: 'chapter', requires: ['cache.chapter2'], town: 'cache.hamlet', giver: 'cache.hamlet.folk0', name: "On parle d'autre chose",
      offer: ["Hortense ne vous demande pas si vous l'avez trouvé. Elle vous demande si vous avez faim.", "Je fais trois choses. Je le mesure, sur un arbre, au nord. Je laisse la fenêtre de la cuisine allumée, à l'est. Et le jour de sa naissance, je pose un gâteau, ici, à côté. Je ne regarde jamais ce que cela devient.", "Mon mari disait : tu nourris des hérissons. Peut-être. Allez voir. Dites-moi seulement si les hérissons vont bien."],
      reminder: "Trois choses qu'Hortense a laissées pour lui, au chaud : l'arbre aux traits, au nord, la fenêtre, à l'est, et la table basse, près du hameau.",
      complete: ["Vous dites l'arbre, et les trente-quatre petits traits. Vous dites le nez sur la vitre. Vous dites la cerise.", "Hortense pose son couteau. Elle s'essuie les mains, longtemps, sur un tablier propre. \"Un mètre douze\", dit-elle. \"J'ai tricoté des pulls d'homme.\"", "Et après un moment : \"Il est venu tous les ans, et il n'a pas osé déranger. C'est moi qui lui ai appris cela.\" Elle appelle Célestin. \"Dis-leur, pour le grenier.\""],
      after: "Hortense a défait un pull d'homme. Elle en fait un petit, avec, dans la même laine. Il lui en restera beaucoup. Elle a dit : \"Pour quand il grandira.\"",
      needs: [
        { kind: 'event', event: 'read:cache.mark-tree', label: "Arbre aux traits regardé" },
        { kind: 'event', event: 'read:cache.mark-window', label: "Fenêtre allumée regardée" },
        { kind: 'event', event: 'read:cache.mark-cake', label: "Trente-quatre assiettes comptées" },
      ],
      reward: { gold: 240, xp: 20, item: 'elixir', count: 1 },
    },
    {
      id: 'cache.chapter4', chapter: 4, share: 'chapter', requires: ['cache.chapter3'], town: 'cache.hamlet', giver: 'cache.hamlet.folk1', name: "Ce qu'on lui avait caché",
      offer: ["Célestin enroule sa corde. Il la déroule.", "Ce soir-là, les parents avaient caché quelque chose. Un paquet. Pour lui. Ils voulaient le lui donner après la soupe. Quand on a vu qu'il n'était plus là, plus personne n'a pensé au paquet.", "Tout ce qu'on cache trop bien finit au même endroit : au Grenier des surprises, au nord-est. J'y suis monté une fois. Il y a un cadeau, là-haut, qui n'a jamais été donné. Il est devenu énorme, et il n'est pas content. Trouvez l'étiquette."],
      reminder: "Le Grenier des surprises est au nord-est, dans les terres chaudes. Le paquet de Marceau y a son étiquette, et le Cadeau jamais donné le garde.",
      complete: ["\"Pour Marceau. De la part de sa petite sœur.\" Célestin lit l'étiquette, puis il la tient loin de ses yeux, comme si elle était écrite trop petit.", "\"Ils voulaient qu'il ne soit pas jaloux\", dit-il. \"Ils l'ont caché pour lui faire la surprise. Et lui, il s'est caché avant.\"", "\"Il est au milieu. On l'a toujours su, je crois. On tournait autour. Personne ne voulait être celui qui ouvre, et qui trouve autre chose.\" Il vous donne son sifflet. \"Ne sifflez pas. C'est juste pour m'en débarrasser.\""],
      after: "Célestin a détaché sa corde. Simone en a fait une corde à sauter. Il la fait tourner. Il a un très bon poignet.",
      needs: [{ kind: 'event', event: 'read:cache.lair2.label', label: "Étiquette du paquet lue" }, { kind: 'defeated', id: 'cache.lair2.boss', label: "Cadeau jamais donné ouvert" }],
      reward: { gold: 260, xp: 20, item: 'elixir', count: 2 },
    },
    {
      id: 'cache.turn', requires: ['cache.chapter4'], town: 'cache.town', giver: 'cache.town.folk0', name: "À mon tour",
      offer: ["Adèle a mis une robe. Elle a gardé les bottes. \"Il est au milieu\", dit-elle. \"Dans une armoire. J'aurais pu y aller. J'ai fait toutes les croix autour.\"", "J'ai peur qu'il soit gentil. Vous comprenez ? Je lui en ai voulu toute ma vie. J'avais un mal fou à le faire, avec un trou à la place.", "Trouvez-le, vous. Puis dites-lui que le bébé arrive."],
      reminder: "Marceau est au centre de tout, là où l'on brûle, derrière le drap. Il faut le trouver.",
      complete: ["Il la regarde de bas en haut. Cela prend du temps. \"C'est toi, le bébé ?\" dit Marceau. \"C'est moi, la petite\", dit Adèle. Il réfléchit. \"Plus maintenant\", dit-il.", "Elle lui donne le paquet. Dedans, il y a un sifflet, et une carte : \"Pour que ta petite sœur sache toujours où tu es.\" Il l'essaie. Derrière la haie, Lucien et Hortense se lèvent au même instant.", "\"Bon\", dit Marceau en reniflant. \"C'est à toi de te cacher.\" Adèle a trente-quatre ans. Personne ne le lui avait jamais proposé. Elle choisit un endroit très facile, derrière une lampe, et elle laisse dépasser un pied. Tout le village la cherche. Cela prend une heure. Elle rit tellement qu'on l'entend depuis Tout-Près."],
      after: "Adèle a plié la carte. Il restait un blanc, au dos. Marceau y a dessiné une maison, avec quatre personnes dedans, et une cinquième derrière le rideau. \"C'est toi\", a-t-il dit. \"On t'a déjà vue.\"",
      needs: [{ kind: 'defeated', id: 'cache.keep.foe', label: "Marceau trouvé" }],
      reward: { gold: 230, xp: 20, item: 'elixir', count: 1 },
    },
    {
      id: 'cache.depths', town: 'cache.town', giver: 'cache.town.folk0', name: "Un trou dans la poche",
      offer: ["Adèle retourne sa poche gauche. Il y a un trou. Elle y passe la main, le poignet, puis tout le bras.", "J'y ai perdu une clé, deux pièces et un gant. Je me suis penchée. En bas, il y a une lumière, et des couloirs. Tout ce qui passe par le trou d'une poche tombe dans la doublure. Il fallait bien que cela aille quelque part.", "Il y a une entrée au fond du village, plus commode que mon manteau. Allez voir si l'on peut remonter ce qui est tombé."],
      reminder: "Terminer une expédition dans les profondeurs de Tout-Près.",
      complete: ["Vous posez sur la table une clé, deux pièces, un gant, et trois cents noyaux de cerise.", "Adèle prend la clé. \"C'est celle de ma chambre\", dit-elle. \"Je l'avais fermée, un soir, à neuf ans. Pour voir. On a frappé une fois. On avait autre chose à faire.\" Elle la remet dans sa poche. Du bon côté."],
      after: "Adèle n'a pas recousu sa poche. Elle dit que si l'on doit perdre quelque chose, autant savoir où.",
      needs: [{ kind: 'event', event: 'rift:cache', label: "Expédition de Tout-Près terminée" }],
      reward: { gold: 190, xp: 20, item: 'cache.material', count: 2 },
    },
    {
      id: 'cache.sheets', town: 'cache.wild', giver: 'cache.folk-norbert', name: "Hou",
      offer: ["Norbert a enfilé quatre gants l'un sur l'autre, pour qu'ils se tiennent compagnie.", "Il y a trois draps, par ici, qui font hou. Un sur la route, un au nord, un au sud. Ils arrivent par derrière. Je lâche mes gants. Cela fait quatre fois que je les trie.", "Faites-leur hou vous-même, un bon coup. C'est tout ce qu'ils demandent, je crois. On ne leur a jamais répondu."],
      reminder: "Trois draps à surprendre : sur la grande route, au départ de la boucle du nord, et au départ de celle du sud.",
      complete: ["\"Ils se sont pliés ?\" demande Norbert. En quatre, dites-vous, bien proprement, et ils sentaient la lavande.", "\"Sous le drap, il y avait quelqu'un ?\" Vous dites que non. Norbert regarde ses gants, un par un. \"C'est ce que je me disais aussi\", dit-il. \"Et pourtant, on les entend.\""],
      after: "Norbert a reçu une lettre : \"J'ai mille deux cents gants droits. Que faites-vous dimanche ?\" Il s'est coiffé.",
      needs: [{ kind: 'slain', ids: ['cache.roam0-1', 'cache.roam0-2', 'cache.roam0-3'], label: "Draps surpris" }],
      reward: { gold: 180, xp: 20, item: 'tonic', count: 3 },
    },
    {
      id: 'cache.keys', town: 'cache.wild', giver: 'cache.folk-emilie', name: "Je les pose là",
      offer: ["Émilie a retourné son sac, ses poches, et une vache.", "Ma maison est là, derrière vous. Je dors devant depuis octobre. Le serrurier est venu. Il a perdu ses clés aussi.", "Il paraît qu'il y a un endroit où l'on met les clés pour ne pas les perdre. Un bol. Tout au nord, après la plaine. Personne ne se rappelle l'y avoir posé."],
      reminder: "Le bol aux clés est au bout du petit chemin, tout au nord de la plaine.",
      complete: ["Il y en a deux cent six. Émilie les essaie toutes. La deux cent sixième tourne.", "Elle entre. Vous l'entendez poser le bol quelque part, et dire bien haut : \"Là, comme cela je saurai.\" Un silence. \"Où est-ce que j'ai mis ma maison ?\""],
      after: "Émilie laisse la porte ouverte, et la clé dessus. On lui a volé une chaise. On la lui a rapportée le lendemain, avec un gâteau.",
      needs: [{ kind: 'looted', id: 'cache.chest-keys', label: "Bol aux clés retrouvé" }],
      reward: { gold: 188, xp: 20 },
    },
    {
      id: 'cache.count', town: 'cache.wild', giver: 'cache.folk-jules', name: "Neuf cent quatre-vingt-dix-neuf",
      offer: ["Jules lève un doigt pour vous faire taire. Trop tard. Il baisse la tête.", "J'étais chargé de compter. On a dit : compte jusqu'à mille, puis viens nous aider. Je suis consciencieux. Mais on me parle. Et il y a des cartons, qui avancent quand je ferme les yeux. Je les entends. Je perds le fil.", "Il y en a trois : un au nord, un au sud, un au nord-est. Arrêtez-les. Et ne revenez pas me le dire avant un petit quart d'heure."],
      reminder: "Trois cartons à arrêter : dans la plaine du nord, sur la boucle du sud, et au nord-est.",
      complete: ["Vous attendez. Vous regardez vos bottes. Il murmure : \"... neuf cent quatre-vingt-dix-neuf.\" Il ouvre un œil.", "\"Mille.\" Il l'a dit tout bas. Il se lève. Il a des fourmis dans les deux jambes. \"Prêt ou pas, j'arrive\", dit Jules. Il regarde autour de lui. \"Où sont-ils tous ?\"", "Vous lui dites que cela fait trente-quatre ans. \"Ah\", dit Jules. \"J'ai dû sauter un cent.\""],
      after: "Jules cherche tout le monde, maintenant, avec trente-quatre ans de retard. Il est très bon. Il en a déjà retrouvé onze, qui étaient rentrés chez eux.",
      needs: [{ kind: 'slain', ids: ['cache.roam1-1', 'cache.roam1-2', 'cache.roam1-3'], label: "Cartons arrêtés" }],
      reward: { gold: 202, xp: 20, item: 'elixir', count: 1 },
    },
    {
      id: 'cache.marbles', town: 'cache.wild', giver: 'cache.folk-henriette', name: "La récréation",
      offer: ["Henriette est à quatre pattes, un œil fermé, le pouce armé. Elle vise une motte.", "La maîtresse m'a pris mes billes. Elle a dit : je te les rendrai à la fin de l'année. Quelle année, elle ne l'a pas précisé. J'y pense quand je ne dors pas.", "Il en traîne partout, dans ce pays, de toutes les poches trouées du monde. Il m'en faut quatre. On ne joue pas à moins. Et il me faut quelqu'un contre qui jouer, mais cela, je m'en occupe."],
      reminder: "Quatre Billes perdues : on en trouve au bout des petits chemins, et les créatures en portent.",
      complete: ["Henriette les fait rouler dans sa paume. Elle en garde une contre la lumière. Dedans, il y a une petite flamme verte. \"Celle-là était à moi\", dit-elle.", "Elle trace un rond. Simone arrive, les mains dans le dos. \"Tu triches ?\" demande Simone. \"Bien sûr\", dit Henriette. Simone s'accroupit.", "Elles ont joué jusqu'à la nuit. Quelqu'un a crié : \"À table !\" Elles ont répondu ensemble : \"Encore un peu !\""],
      after: "Henriette a perdu ses quatre billes en deux jours. Elle est aux anges. \"À la loyale\", dit-elle. \"Enfin, presque.\"",
      needs: [{ kind: 'item', item: 'cache.material', count: 4, take: true, label: "Quatre Billes perdues" }],
      reward: { gold: 250, xp: 20 },
    },
  ],
};
