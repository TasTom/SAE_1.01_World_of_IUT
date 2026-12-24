// Le Pays Cousu: the first great region, two dungeons and a second refuge included.
// Pure data, no code. Every field is explained in docs/REGION_FORMAT.md. Check with
//   node tools/check-region.mjs quilt
import lair from '../lairs/quilt.mjs';
import lair2 from '../lairs/quilt2.mjs';

export default {
  lair, lair2,
  story: { id: 'quilt', name: "Le Pays Cousu", town: "Ourlebourg", theme: 'quilt', rank: 16, keeperArt: 'nelle', bossArt: 'colossus',
    places: ["Les Champs ravaudés", "La Grande Couture", "Les Ourlets", "La Table de coupe"],
    keeper: "Eulalie, ravaudeuse en chef", main: "Le pays sans couture", material: "Fil d'argent", relic: "La première aiguille",
    weapon: "Ciseaux de tailleur", armor: "Manteau de mille pièces", boss: "Le Grand Patron", foes: ["Mite goulue", "Ciseaux errants", "Pelote hérissée", "Mannequin sans tête"],
    intro: "Quand les royaumes se sont brisés, cette terre s'est déchirée pour de bon. Une couturière a ramassé les morceaux et les a recousus : un champ d'ici, un bout de colline d'ailleurs, un carré de ciel tombé là. Ça tenait très bien. Mais depuis l'hiver, quelqu'un défait les points, la nuit, proprement.",
    clue: "Le bon point ne court pas devant. Il avance, il revient d'un pas, et il repart plus loin.",
    question: "Quel point tiendra la Grande Couture ?", options: ["Le point de croix", "Le point invisible", "Le point arrière"], answer: 2,
    lore: ["Avant de coudre, elle avait dessiné un patron : un pays parfait, d'une seule pièce, sans raccord. Il était très beau. Il n'y avait personne dedans.",
      "Elle a plié le patron et l'a jeté. Puis elle a pris les morceaux qui restaient, avec les gens encore accrochés aux bords. Le patron, lui, n'a jamais digéré d'être jeté."],
    stranger: "Un épouvantail aux deux manches", dilemma: "On l'a fait avec deux vestes de soldats, une de chaque camp. Les manches se battent toute la journée. Faut-il les découdre l'une de l'autre, ou leur boutonner les poignets ensemble ?",
    choices: ["Découdre les deux vestes", "Boutonner les poignets"], aftermath: ["Deux petits épouvantails gardent maintenant deux champs. Ils se tournent le dos, mais ils ont choisi des champs voisins.", "Il se tient la main à lui-même. Les corbeaux trouvent ça très impressionnant, et un peu triste."],
    relief: "D'un champ à l'autre, l'herbe change de couleur d'un coup, le long d'un gros fil clair. Les habitants marchent sur les coutures. Ça porte chance, et ça évite de les user ailleurs." },

  habits: {
    foes: [['attack', 'bind', 'attack'], ['attack', 'sunder', 'heavy'], ['attack', 'bind', 'heavy'], ['attack', 'drain', 'bind', 'heavy']],
    boss: ['attack', 'bind', 'heavy', 'sunder', 'bind', 'mend'],
  },

  look: {
    biome: {
      grass: [112, 134, 92], moss: [96, 122, 98], path: [206, 178, 134], paving: [168, 140, 124], rock: [150, 122, 118], wall: [196, 164, 138], soil: [128, 98, 82], wood: [150, 104, 70],
      water: [34, 44, 74], crystal: [214, 108, 120], glow: [255, 214, 140], metal: [188, 196, 210], wheat: [206, 170, 92],
      cloth1: [204, 78, 84], cloth2: [76, 122, 190], cloth3: [112, 164, 78], cloth4: [226, 172, 84], thread: [250, 232, 190], seam: [92, 62, 60],
      leaf: [140, 160, 96], leaves: [[196, 104, 96], [112, 146, 168], [146, 166, 96], [214, 170, 104]], trees: ['oak', 'birch', 'oak'], far: ['oak', 'birch', 'bush', 'oak'], low: 'bush', street: ['cottage', 'townhouse', 'cottage'],
      scatter: [['tuft', 0.02], ['flowers', 0.02], ['bush', 0.004]], air: 'dust', mist: 0.14,
      // Behind a duel: the cloth underfoot, and what stands on the horizon.
      set: { cloth: { quilt: [9, 6], ground: ['cloth1', 'cloth2', 'cloth4', 'cloth3'] }, things: [['spool', -8.4, -5.6, { wide: 3, tall: 3.8, paint: 'cloth1' }], ['needle', -4.6, -4.6, { tall: 6 }], ['spool', -1.4, -7, { wide: 3.4, tall: 3.2, paint: 'cloth4' }], ['button', 2.2, -5.4, { wide: 2.4, tall: 0.8, paint: 'cloth4' }], ['spool', 5, -6.4, { wide: 3, tall: 4.6, paint: 'cloth3' }], ['needle', 8.8, -5, { tall: 5.4, paint: 'cloth4' }], ['spool', 11, -7, { wide: 3, tall: 3, paint: 'cloth2' }]] },
    },
    foes: [{ model: 'bat', tall: 1.5, tint: '#d8c090' }, { body: 'scissors', tall: 2, tint: '#b8c0cc', glow: '#ff8a70' }, { body: 'pincushion', tall: 1.7, tint: '#c84858', glow: '#ffe890' }, { body: 'mannequin', tall: 2.2, tint: '#c8a888', glow: '#ff7a88' }],
    boss: { body: 'mannequin', tall: 4.4, tint: '#e8dcc0', glow: '#ff5a5a', light: [2, 0.9, 0.7], emitter: 'spark' },
  },

  bestiary: {
    foes: [
      ["Elle a mangé trois champs, une étable et la moitié d'un discours.", "Elle recoud une technique au deuxième temps ; jouez la bonne avant elle.", "Feu"],
      ["Ils cherchent la main qui les a perdus. Ils essaient toutes celles qu'ils croisent.", "Ils ouvrent l'armure avant le coup lourd ; gardez au troisième temps.", "Lame"],
      ["Chaque épingle est un conseil qu'on lui a donné.", "Elle coud, puis frappe lourd ; gardez une technique de côté pour le pas d'après.", "Feu"],
      ["Il a porté cent robes et n'est jamais allé au bal.", "Il boit la braise puis vous coud : dépensez avant qu'il ne prenne.", "Lame"],
    ],
    boss: ["Un pays dessiné d'un seul trait, sans raccord et sans personne. On l'a jeté. Il est revenu avec des ciseaux.", "Deux coutures par ronde et un seul soin, tout à la fin : gardez votre plus gros coup pour ce tour-là.", "Une main qui tremble"],
  },

  delve: {
    theme: { ground: 'plank', wall: 'stone', floor: 'plank', path: 'cobble', accent: 'gold', motif: 'root',
      names: ["Poche trouée", "Couloir des ourlets", "Chambre aux bobines", "Atelier du dessous", "Grenier à chutes", "Le nœud"] },
    altar: ["Un dé à coudre retourné, plein d'huile. Une mèche de laine y brûle bien droit.", "Autour, des boutons, un par voyageur. Il y en a de très petits."],
    trap: ["Le sol est faufilé, pas cousu. On voit le jour entre deux points.", "Une étiquette : \"Essayage en cours. Ne pas s'appuyer.\""],
    echo: ["Quelqu'un a brodé sur la pierre, avec du vrai fil : \"J'ai oublié ce que je reparais.\"", "Et dessous, d'un autre fil : \"Continue. Ça reviendra.\""],
  },

  town: {
    ground: 'cloth4',
    halls: { floorColor: 'plank', wallColor: 'cloth1', accent: 'gold', litter: 'cloth2' },
    patches: [[14, 20, 9, 4, 'cloth3'], [49, 21, 10, 4, 'cloth2'], [24, 6, 6, 3.4, 'cloth1'], [57, 8, 5, 4, 'cloth3'], [39, 9, 4, 3, 'cloth1']],
    trees: [[3, 3, 'oak'], [3, 21, 'birch'], [59, 3, 'birch'], [60, 21, 'oak'], [37, 3, 'oak']],
    monuments: [
      { model: 'spool', paint: 'cloth1', blocks: [2, 2], wide: 2.2, tall: 2.8, even: true, at: [[24, 9]] },
      { model: 'spool', paint: 'cloth2', blocks: [2, 2], wide: 1.8, tall: 2, even: true, at: [[57, 22]] },
      { model: 'needle', paint: 'cloth1', wide: 1, tall: 5, even: true, at: [[40, 10], [7, 20]] },
      { model: 'button', paint: 'cloth2', blocks: [2, 1], wide: 1.8, tall: 0.6, at: [[12, 23], [46, 23]] },
      { model: 'crate', wide: 1, tall: 0.9, at: [[19, 11], [42, 8], [58, 11]] },
      { model: 'bench', wide: 2, tall: 1, blocks: [2, 1], at: [[24, 22], [4, 10]] },
    ],
    folk: [
      { name: "Anselme, arpenteur au mètre-ruban", art: 'orren', at: [18, 17], text: [
        "Anselme mesure la place, note, efface, mesure encore.",
        "Hier, le pays faisait quatre lieues et deux ourlets. Ce matin, il manque une largeur de main. Une main de quoi, voilà la question.",
        "Marchez sur les coutures, s'il vous plaît. Ça les tasse."] },
      { name: "Colombe, repasseuse", art: 'lys', at: [54, 18], text: [
        "Colombe repasse un champ de lin. Le champ entier, avec un fer gros comme une charrette.",
        "Un pli, c'est un endroit où deux choses se touchent sans se connaître. Je suis contre, professionnellement.",
        "Mon frère Basile ne plie rien. Il roule tout en boule et il dit que c'est rangé."] },
    ],
    inn: {
      notice: ["Les draps sont des cartes : on dort dans un coin du pays, au choix.", "Le registre est brodé. Les mauvais payeurs sont au point de croix rouge.", "\"Bouton perdu, bouton remplacé\", dit l'écriteau. \"Honneur perdu, voir le patron.\""],
      keeper: { name: "Ghislain, aubergiste doublé de laine", text: ["Ghislain secoue une couverture. Il en tombe un mouton, vexé.", "Ici on vous borde. Ce n'est pas en option. Votre mère peut dormir tranquille.", "Si vous entendez découdre, la nuit, ne sortez pas. Tapez au mur, ça les dérange."] },
    },
    workshop: {
      notice: ["Des centaines de ciseaux pendent au mur, chacun a son clou, chacun avec son prénom.", "Trois clous sont vides. Dessous, des bougies.", "Une règle au crayon : \"Mesurer deux fois. Couper une fois. Pleurer zéro fois.\""],
      keeper: { name: "Mathurin, coutelier de robes", text: ["Mathurin ferme un œil, vous regarde, et note votre tour de poitrine.", "Une armure, ça se taille dans le biais. Sinon, ça tire aux épaules, et on meurt de mauvaise humeur.", "Trois fils d'argent et je vous renforce les coudes. Tout le monde oublie les coudes."],
        service: { kind: 'upgrade', stat: 'armor', amount: 4, item: 'quilt.material', count: 3,
          label: "Renforcer les coutures de votre armure (+4 défense) / 3 Fil d'argent",
          hint: "Mathurin peut repasser au fil d'argent toutes les coutures de votre armure.",
          done: "Mathurin tire sur votre manche. Rien ne vient. Il a l'air presque déçu.",
          result: "Mathurin pique, tire, coupe le fil avec les dents. L'armure tombe enfin droit. Défense +4." } },
    },
    rumors: {
      done: "La Grande Couture est refaite ! Au point arrière. C'est solide, c'est moche, et on en est très fiers.",
      choices: ["Les deux épouvantails se sont fait un signe, ce matin. Une manche chacun. On ne leur a rien demandé.", "L'épouvantail a fait un nœud avec ses deux mains. On croit que c'est une prière, ou une menace pour les corbeaux."],
      errand: "Anselme a mesuré le dessous du pays. Il dit que c'est plus grand que le dessus. Il n'a plus dormi depuis, de joie.",
      finale: "L'aube est revenue à l'ouest, à ce qu'on dit. Ici, elle arrive par morceaux, un champ après l'autre.",
      usual: "Si vous trouvez un fil qui dépasse, surtout, surtout, ne tirez pas dessus.",
    },
  },

  hamlet: {
    name: "Boutonnière", subtitle: "Quinze âmes, un puits, et le plus gros bouton du monde", size: [58, 44], ground: 'cloth2',
    cloth: { quilt: [11, 8], ground: ['cloth2', 'cloth3', 'cloth4', 'cloth1'] },
    arrive: [5, 25], exit: [2, 25], camp: [28, 26],
    rest: "La couverture qu'on vous prête est faite de trente manteaux. Chacun a gardé un peu de la chaleur de quelqu'un.",
    patches: [[45, 32, 7, 4, 'water', true]],
    ways: [{ width: 1.3, points: [[2, 25], [16, 24], [28, 23], [42, 24], [52, 20]] }, { width: 1.1, points: [[28, 23], [28, 14], [20, 10]] }, { width: 1.1, points: [[28, 23], [27, 33], [18, 37]] }, { width: 1, points: [[42, 24], [43, 14]] }],
    houses: [[39, 9, 'LOGIS'], [15, 5, 'GRANGE'], [9, 32, 'REMISE']],
    monuments: [
      { model: 'button', paint: 'cloth1', blocks: [7, 5], wide: 7.4, tall: 1.8, even: true, at: [[35, 34]] },
      { model: 'needle', paint: 'cloth4', wide: 1, tall: 7, even: true, at: [[24, 18], [34, 18], [51, 26]] },
      { model: 'spool', paint: 'cloth3', blocks: [3, 3], wide: 2.8, tall: 3.4, even: true, at: [[8, 14], [51, 7]] },
      { model: 'crate', wide: 1, tall: 0.9, at: [[37, 14], [24, 8], [18, 32], [19, 33]] },
      { model: 'bench', wide: 2, tall: 1, blocks: [2, 1], at: [[31, 29], [24, 28]] },
    ],
    trees: [[4, 5, 'oak'], [31, 5, 'birch'], [53, 38, 'oak'], [4, 38, 'birch'], [28, 39, 'oak'], [53, 13, 'birch']],
    signs: [{ id: 'sign-button', at: [31, 38], name: "Une plaque au pied du bouton", text: ["\"Ici commence et finit le Pays Cousu. Ne pas déboutonner.\"", "Le bouton est usé sur un bord. On s'est assis là, souvent, pour réfléchir."] }],
    folk: [
      { name: "Doriane, qui garde le bouton", art: 'mira', at: [22, 26], text: [
        "Doriane est assise, bien droite, une main posée à plat sur le vide.",
        "Je le sens d'ici. Quand il tire, c'est que quelqu'un, là-bas, a coupé un point.",
        "On nous a mis tout au bord. Il en faut bien, des gens, au bord. Sinon ce n'est plus un bord, c'est un trou."] },
      { name: "Lazare, retourneur de vestes", art: 'orren', at: [36, 21], text: [
        "Lazare porte sa veste à l'envers, et ça lui va mieux.",
        "Tout a une doublure : les manteaux, les gens, le pays. C'est toujours là qu'on cache ce qui compte.",
        "J'ai été soldat des deux côtés. La soupe était la même."] },
      { name: "Apolline, dix ans et demi", art: 'bard', at: [17, 21], text: [
        "Apolline saute d'un carré à l'autre sans toucher les fils.",
        "Le rouge, c'est la lave. Le bleu, c'est la mer. Le jaune, c'est chez moi. On peut aller sur le jaune, mais il faut demander.",
        "Mamie disait qu'elle avait fait tout ça avec des restes. C'est ma mamie. C'est vrai."] },
    ],
    rumors: {
      done: "Le bouton ne tire plus. Doriane s'est levée, hier. Elle a fait trois pas pour voir, puis dix.",
      lair: "Le fond de la malle est fermé. Lazare a remis sa veste à l'endroit une journée, par respect.",
      usual: "On ne ferme rien à clé, ici. On boutonne. C'est plus poli.",
    },
    master: {
      notice: ["Des mouchoirs encadrés, tous troués, tous recousus. Aucun nom, mais des dates.", "La plus ancienne reprise a cent ans. Le mouchoir autour n'existe plus.", "Un mot épinglé à la lampe : \"Ce qui est réparé est à nous deux.\""],
      keeper: { name: "Philiberte, mains d'or", text: ["Philiberte coud sans regarder. Elle vous regarde, vous, et c'est assez inquiétant.", "Vous avez des accrocs partout. Non, pas la veste. Asseyez-vous.", "On m'apporte des robes, des voiles, des cœurs. Les cœurs, je demande un acompte."] },
    },
  },

  zone: {
    since: 10,
    size: [250, 156],
    entry: [3, 78],
    hamlet: [226, 118],

    parts: [
      { name: "La Table de coupe", levels: '61 à 63', box: [176, 0, 74, 52], ground: ['linen', 'cloth4', 'cloth1'], quilt: [15, 10], growth: { kinds: ['birch'], thickets: 0, lone: 0.004 } },
      { name: "Les Ourlets", levels: '59 à 62', box: [134, 0, 116, 156], ground: ['cloth2', 'cloth1', 'cloth4', 'cloth3', 'cloth2'], quilt: [9, 6], growth: { kinds: ['oak', 'birch'], thickets: 0.12, lone: 0.02 } },
      { name: "La Grande Couture", levels: '57 à 59', box: [88, 0, 46, 156], ground: ['cloth4', 'cloth1', 'cloth2'], quilt: [7, 9], growth: { kinds: ['birch', 'oak'], thickets: 0.08, lone: 0.018 } },
      { name: "Les Champs ravaudés", levels: '55 à 57', ground: ['cloth3', 'cloth4', 'grass', 'cloth1', 'cloth2'], quilt: [11, 8], growth: { kinds: ['oak', 'birch', 'oak'], thickets: 0.12, lone: 0.022 } },
    ],

    // The great tear, from one edge of the country to the other. One bridge.
    channels: [{ width: 3.4, points: [[126, 1], [131, 26], [124, 52], [130, 80], [125, 108], [132, 134], [128, 154]] }],
    ponds: [[48, 30, 5], [212, 88, 6], [28, 128, 4], [166, 138, 5]],
    fields: [[14, 92, 20, 11], [52, 104, 18, 12], [70, 22, 13, 10], [152, 96, 18, 11]],

    walls: [{ box: [190, 8, 48, 28], floor: 'linen' }],
    ridges: [
      { width: 2, height: 0.7, points: [[1, 14], [22, 9], [50, 4]] },
      { width: 2, height: 0.7, points: [[34, 152], [66, 149], [98, 153]] },
      { width: 2, height: 0.8, points: [[248, 58], [234, 62], [222, 58]] },
    ],

    ways: [
      { width: 1.8, points: [[1, 78], [24, 81], [50, 76], [78, 80], [104, 78], [128, 79], [150, 77], [178, 80]] },
      { width: 1.4, points: [[178, 80], [200, 74], [214, 64], [214, 46], [214, 30], [214, 18]] },
      { width: 1.4, points: [[178, 80], [196, 96], [212, 112], [226, 120]] },
      { width: 1.2, points: [[50, 76], [44, 52], [58, 34], [80, 38], [92, 56], [78, 80]] },
      { width: 1.2, points: [[24, 81], [18, 56], [28, 34], [58, 34]] },
      { width: 1.2, points: [[50, 76], [42, 98], [46, 122], [72, 130], [98, 122], [104, 98], [104, 78]] },
      { width: 1, points: [[46, 122], [24, 142]] },
      { width: 1, points: [[80, 38], [104, 28], [112, 12]] },
      { width: 1, points: [[98, 122], [114, 136]] },
      { width: 1.2, points: [[150, 77], [152, 50], [162, 28], [180, 18]] },
      { width: 1.2, points: [[150, 77], [146, 102], [156, 124], [182, 134], [206, 136], [226, 120]] },
      { width: 1, points: [[182, 134], [184, 148]] },
      { width: 1, points: [[212, 112], [232, 98], [242, 82]] },
    ],

    monuments: [
      // The needle that holds the tear, and those that were left.
      { model: 'needle', paint: 'cloth1', blocks: [2, 2], wide: 2, tall: 13, even: true, at: [[118, 72], [139, 86]] },
      { model: 'needle', paint: 'cloth4', wide: 1, tall: 7.5, spread: [6, 6, 112, 142, 27, 0.75] },
      { model: 'needle', paint: 'cloth2', wide: 1, tall: 8.5, spread: [140, 6, 104, 142, 29, 0.75] },
      { model: 'spool', paint: 'cloth1', blocks: [4, 4], wide: 4, tall: 4.8, spread: [8, 8, 106, 138, 36, 0.8] },
      { model: 'spool', paint: 'cloth2', blocks: [3, 3], wide: 3, tall: 3.6, spread: [20, 22, 92, 120, 31, 0.7] },
      { model: 'spool', paint: 'cloth3', blocks: [5, 4], wide: 4.6, tall: 5.4, spread: [140, 10, 100, 136, 38, 0.8] },
      { model: 'spool', paint: 'cloth4', blocks: [3, 3], wide: 3, tall: 3.4, spread: [146, 24, 94, 120, 32, 0.7] },
      { model: 'button', paint: 'cloth1', blocks: [3, 2], wide: 3, tall: 0.9, spread: [8, 12, 108, 136, 23, 0.6] },
      { model: 'button', paint: 'cloth4', blocks: [3, 2], wide: 3.2, tall: 0.9, spread: [140, 40, 104, 110, 24, 0.6] },
      { model: 'pillar', paint: 'metal', blocks: [2, 2], wide: 1.6, tall: 4.2, even: true, at: [[196, 13], [196, 30], [232, 13], [232, 30]] },
      { model: 'scarecrow', wide: 1, tall: 2.6, at: [[24, 96], [60, 109], [76, 27], [160, 101]] },
    ],

    clearings: [[214, 18, 11], [10, 78, 5], [150, 77, 5]],

    places: {
      relic: [26, 139], resources: [[110, 15], [30, 38], [240, 84]], lore: [[90, 60], [206, 133]],
      puzzle: [155, 73], stranger: [98, 84], supplies: [184, 145], foes: [[66, 80], [168, 74]], boss: [214, 16],
    },

    creatures: [
      { foe: 0, glyph: 'shade', at: [[38, 80, 55], [30, 60, 55], [46, 88, 55], [62, 126, 56], [96, 48, 57], [88, 36, 57], [102, 110, 58]] },
      { foe: 1, glyph: 'shade', at: [[48, 44, 56], [70, 36, 56], [84, 126, 57], [92, 80, 57], [116, 80, 58]] },
      { foe: 2, glyph: 'shade', at: [[152, 60, 59], [148, 94, 59], [158, 36, 60], [188, 88, 60], [170, 130, 61], [204, 104, 61]] },
      { foe: 3, glyph: 'shade', at: [[190, 77, 60], [212, 56, 61], [196, 135, 61], [226, 103, 62], [208, 24, 62], [222, 24, 62]] },
    ],

    camps: [
      { id: 'camp-loom', at: [54, 71], name: "Le feu du métier cassé" },
      { id: 'camp-bridge', at: [112, 73], name: "Le feu du pont" },
      { id: 'camp-hem', at: [174, 86], name: "Le feu de l'ourlet" },
    ],
    chests: [
      { id: 'chest-basket', at: [16, 52], name: "Un panier à ouvrage", loot: { tonic: 2 }, gold: 60 },
      { id: 'chest-pocket', at: [108, 24], name: "Une poche cousue dans le talus", loot: { elixir: 1 }, gold: 66 },
      { id: 'chest-shears', at: [100, 126], name: "Un étui de velours", loot: { tonic: 1 }, gold: 30 },
      { id: 'piece-1', at: [164, 24], name: "Un rouleau de papier bistre", loot: { tonic: 1 }, gold: 0 },
      { id: 'piece-2', at: [159, 128], name: "Une feuille pliée en huit", loot: { tonic: 1 }, gold: 0 },
      { id: 'piece-3', at: [236, 94], name: "Un coin de papier de soie", loot: { tonic: 1 }, gold: 0 },
      { id: 'chest-hem', at: [204, 139], name: "Un ourlet trop épais", loot: { elixir: 1 }, gold: 80 },
      { id: 'chest-table', at: [194, 32], name: "Le tiroir de la Table de coupe", loot: { elixir: 1 }, gold: 88 },
    ],
    signs: [
      { id: 'sign-gate', at: [9, 74], name: "Une étiquette de tissu", text: ["\"Pays Cousu. Cent pour cent restes. Laver à l'eau de pluie. Ne pas essorer.\"", "L'étiquette est grande comme une voile, et elle gratte."] },
      { id: 'seam-1', at: [47, 48], name: "Une couture ouverte", text: ["Le champ rouge bâille du champ bleu. Entre les deux, on voit du noir, et le noir vous voit.", "Les fils sont coupés net. Une mite aurait mangé. Ça, c'est du travail de ciseaux."] },
      { id: 'seam-2', at: [38, 102], name: "Une couture rongée", text: ["Des trous partout, et de la poussière de laine.", "Au milieu, une épingle plantée bien droite, avec une petite tête rouge. Quelqu'un a marqué l'endroit."] },
      { id: 'seam-3', at: [100, 92], name: "Une couture épinglée", text: ["Encore une épingle rouge. Une ligne d'épingles, qui file droit vers le nord, à travers les champs, les murs et une vache.", "Ce n'est pas une déchirure. C'est un tracé. Quelqu'un va couper."] },
      { id: 'sign-tear', at: [118, 83], name: "La borne de la Déchirure", text: ["\"De l'autre côté : les Ourlets. Passage par la Fermeture, si elle veut bien.\"", "En dessous, une main lasse : \"Elle ne veut pas. Voir la Mercerie, au nord. Elle tient les dents.\""] },
      { id: 'sign-table', at: [218, 40], name: "Une craie de tailleur", text: ["Des mesures écrites à même le sol, en chiffres hauts comme des portes.", "\"Longueur du pays : juste. Largeur : juste. Habitants : à retirer.\""] },
      { id: 'word-1', at: [60, 38], name: "Un point de marque", text: ["Brodé dans un coin de champ, en rouge : \"P. aime les restes.\"", "C'est la signature. Elle signait toujours là où personne ne regarde."] },
      { id: 'word-2', at: [148, 106], name: "Un second point de marque", text: ["\"P. pense que ça tiendra.\"", "Le fil a été passé trois fois. Elle n'en était pas sûre, donc."] },
    ],
    people: [
      { id: 'folk-garance', at: [120, 76], name: "Garance, chef de gare de la Fermeture", text: "Quarante paires de dents, et pas une qui morde quand il faut. Je tire, elle coince. Je pousse, elle coince. Je pleure : elle coince, mais avec tact." },
      { id: 'folk-basile', at: [40, 74], name: "Basile, qui roule tout en boule", text: "Ma sœur repasse, moi je chiffonne. Un pays sans plis, ça n'a nulle part où se mettre à l'abri." },
      { id: 'folk-ursule', at: [72, 84], name: "Ursule, bergère de moutons décousus", text: "Ils perdent leur laine par poignées, et la laine continue de brouter. J'ai plus de troupeau qu'au départ, techniquement." },
      { id: 'folk-ignace', at: [182, 76], name: "Ignace, collectionneur de boutons", text: "J'en ai six mille quatre cent onze. Je cherche le six mille quatre cent douzième. Après, j'arrête. Je l'ai déjà dit à ma femme six mille fois." },
      { id: 'folk-sabine', at: [160, 72], name: "Sabine, qui suit les coutures", text: "Je marche sur le fil depuis trois ans. Un jour je retrouverai le nœud. Il y a toujours un nœud, à la fin." },
    ],
    lights: [],

    barrier: { id: 'cutting', y: 35, from: 208, to: 220, name: "Le rideau de fils", text: ["Mille fils tendus, de l'herbe jusqu'au ciel. Ils chantent quand on les frôle.", "Le métier est au bout du pont, sur la Grande Couture. Il attend qu'on lui dise quel point."] },
    passes: [{ id: 'zip', x: 128, from: 72, to: 86, after: 'lair.boss', skin: 'gears', name: "La Fermeture", text: ["Une fermeture de laiton barre le pont, dents serrées.", "Garance, au bord, a une burette d'huile et plus beaucoup d'espoir. La Mercerie, au nord-ouest, commande le curseur."] }],
  },

  errands: [
    {
      id: 'quilt.chapter1', chapter: 1, share: 'chapter', town: 'quilt.town', giver: 'quilt.town.folk0', name: "Un fil qui dépasse",
      offer: ["Anselme déroule son mètre jusqu'à vos pieds. Il y a un trou dedans.", "Trois coutures ont lâché dans les Champs ravaudés. Usure, dit le conseil. Moi je dis que l'usure ne travaille pas de nuit.", "Allez les voir de près. Une au nord, une au sud, une à l'est. Dites-moi si c'est mangé, usé, ou coupé."],
      reminder: "Trois coutures ouvertes dans les Champs ravaudés : au nord, au sud, puis à l'est vers la Déchirure.",
      complete: ["Anselme trace les trois points sur sa carte. Puis il pose la règle dessus, et il ne parle plus.", "\"C'est une ligne. Une ligne de coupe. Quelqu'un veut retailler le pays, et le trait passe au milieu de ma cuisine.\"", "\"Le trait continue de l'autre côté. Trouvez Garance, au pont. Il faut passer.\""],
      after: "Anselme a mis une chaise au milieu de sa cuisine, pile sur le trait. Il s'assied dessus, les bras croisés.",
      needs: [
        { kind: 'event', event: 'read:quilt.seam-1', label: "Couture du nord examinée" },
        { kind: 'event', event: 'read:quilt.seam-2', label: "Couture du sud examinée" },
        { kind: 'event', event: 'read:quilt.seam-3', label: "Couture de l'est examinée" },
      ],
      reward: { gold: 110, xp: 20, item: 'tonic', count: 2 },
    },
    {
      id: 'quilt.chapter2', chapter: 2, share: 'chapter', requires: ['quilt.chapter1'], town: 'quilt.wild', giver: 'quilt.folk-garance', name: "Quarante paires de dents",
      offer: ["Garance vous tend la burette, comme on passe un flambeau.", "La Fermeture n'est pas cassée, elle est tenue. Le curseur est à la Mercerie, tout en bas. Et quelqu'un, là-dedans, coud la nuit avec une machine grosse comme une grange.", "Arrêtez la machine. Quand elle lâchera le fil, ma Fermeture s'ouvrira. Elle est gentille, au fond."],
      reminder: "La Mercerie s'ouvre au nord-ouest des Champs ravaudés. Son gardien tient la Fermeture.",
      complete: ["Un long bruit de laiton descend la Déchirure : zzzzzip. Garance se bouche les oreilles en riant.", "\"Quarante paires ! Toutes ouvertes ! Allez-y avant qu'elle ne change d'avis.\"", "\"Au bout des Ourlets, il y a Boutonnière. Demandez Doriane. Elle sent des choses que je n'entends pas.\""],
      after: "Garance ouvre et ferme la Fermeture pour le plaisir. Elle met de l'huile même les jours où il n'en faut pas.",
      needs: [{ kind: 'defeated', id: 'quilt.lair.boss', label: "Machine de la Mercerie arrêtée" }],
      reward: { gold: 130, xp: 20, item: 'quilt.material', count: 3 },
    },
    {
      id: 'quilt.chapter3', chapter: 3, share: 'chapter', requires: ['quilt.chapter2'], town: 'quilt.hamlet', giver: 'quilt.hamlet.folk0', name: "Le patron du pays",
      offer: ["Doriane ferme les yeux. Sa main se crispe sur rien du tout.", "La grand-mère d'Apolline avait dessiné un pays, avant celui-ci. Un beau. Sans couture. Elle l'a déchiré en trois et l'a jeté aux Ourlets, parce qu'il n'y avait de place pour personne.", "Quelqu'un ramasse les morceaux pour s'en refaire un corps. Trouvez-les avant lui. Au nord, au sud, à l'est."],
      reminder: "Trois morceaux de papier dans les Ourlets : près de la route du nord, près du champ du sud, et tout à l'est.",
      complete: ["Vous posez les trois feuilles bord à bord. Elles se recollent toutes seules, avec un petit soupir.", "C'est un pays magnifique. Vous cherchez Ourlebourg dessus. Vous cherchez Boutonnière. Vous ne trouvez que des angles droits.", "\"Il n'a pas besoin du papier, au fond\", dit Doriane. \"Il se connaît par cœur. Parlez à Lazare. Lui sait où elle rangeait ses regrets.\""],
      after: "Doriane a plié le patron en cocotte. Elle dit que c'est la seule façon de le rendre inoffensif.",
      needs: [{ kind: 'looted', ids: ['quilt.piece-1', 'quilt.piece-2', 'quilt.piece-3'], label: "Morceaux du patron" }],
      reward: { gold: 150, xp: 20, item: 'elixir', count: 1 },
    },
    {
      id: 'quilt.chapter4', chapter: 4, share: 'chapter', requires: ['quilt.chapter3'], town: 'quilt.hamlet', giver: 'quilt.hamlet.folk1', name: "L'envers du pays",
      offer: ["Lazare retourne sa manche. Dedans, c'est un ciel d'étoiles, cousu très petit.", "Le pays a une doublure. On y entre par la malle de la couturière, au sud des Ourlets. Elle y a rangé tout ce qu'elle n'a pas su réparer.", "Il y a là-dessous une robe qui ne pardonne pas. Et une lettre, je crois. Lisez la lettre. Pour la robe, faites au mieux."],
      reminder: "La Doublure s'ouvre au sud des Ourlets. Une lettre y attend, et quelqu'un qui la garde.",
      complete: ["Vous répétez la lettre à Lazare, mot pour mot. Il remet sa veste à l'endroit. Dessous, elle est rapiécée de partout.", "\"Elle savait. Elle savait qu'il reviendrait, son beau pays vide. Et elle a écrit ce qu'il fallait lui dire.\"", "\"Allez le lui dire, alors. La Table de coupe est au nord. Prenez des ciseaux, au cas où il n'écouterait pas.\""],
      after: "Lazare apprend à coudre à Apolline. Elle fait des points énormes. Il les trouve parfaits.",
      needs: [{ kind: 'event', event: 'read:quilt.lair2.lettre', label: "Lettre de la couturière lue" }, { kind: 'defeated', id: 'quilt.lair2.boss', label: "Robe de la Doublure apaisée" }],
      reward: { gold: 170, xp: 20, item: 'elixir', count: 2 },
    },
    {
      id: 'quilt.depths', town: 'quilt.town', giver: 'quilt.town.folk0', name: "Mesurer le dessous",
      offer: ["Anselme déroule un second mètre, noir, qu'il gardait pour une grande occasion.", "Le dessus, je le connais. Personne n'a mesuré le dessous. Descendez jusqu'au bout, comptez vos pas, et remontez avant d'oublier le nombre.", "Si vous oubliez, inventez. Mais inventez un nombre rond."],
      reminder: "Terminer une expédition dans les profondeurs d'Ourlebourg.",
      complete: ["\"Combien ?\" Vous lui dites. Il l'écrit, le souligne, et l'encadre.", "\"Plus grand que le dessus. Je le savais. Je le savais ! Personne ne m'a jamais cru au sujet du dessous.\""],
      after: "Anselme a commandé un troisième mètre. Il refuse de dire pour mesurer quoi.",
      needs: [{ kind: 'event', event: 'rift:quilt', label: "Expédition d'Ourlebourg terminée" }],
      reward: { gold: 100, xp: 20, item: 'quilt.material', count: 2 },
    },
    {
      id: 'quilt.moths', town: 'quilt.wild', giver: 'quilt.folk-ursule', name: "Celles qui broutent la laine",
      offer: ["Ursule tient un mouton d'une main et sa laine de l'autre. Les deux tirent.", "Les mites mangent le troupeau plus vite qu'il ne mange le pré. Trois surtout, sur la route de l'ouest, au nord et au sud.", "Je n'ai rien contre elles. Mais elles, elles ont clairement quelque chose contre mes moutons."],
      reminder: "Trois mites goulues : sur la route de l'ouest, sur le chemin du nord, et au début de celui du sud.",
      complete: ["Le mouton rejoint sa laine. Ils se tournent autour, un peu gênés, puis se remettent ensemble.", "\"C'est beau, une réconciliation\", dit Ursule. Elle se mouche dans le mouton."],
      after: "Le troupeau est au complet. Il manque un mouton, mais il y a une chèvre en trop, alors ça va.",
      needs: [{ kind: 'slain', ids: ['quilt.roam0-1', 'quilt.roam0-2', 'quilt.roam0-3'], label: "Mites goulues chassées" }],
      reward: { gold: 96, xp: 20, item: 'tonic', count: 3 },
    },
    {
      id: 'quilt.shears', town: 'quilt.wild', giver: 'quilt.folk-basile', name: "Les ciseaux de Colombe",
      offer: ["Basile sort d'un tas de linge. Il était dedans, ou il était le tas.", "J'ai perdu les ciseaux de ma sœur. Les beaux. J'ai dit que c'était un voleur. C'était moi, avec un trou dans la poche.", "Un étui de velours, au sud-est des champs. Rapportez-le-moi, que je puisse être un héros à sa place."],
      reminder: "L'étui de velours est au sud-est des Champs ravaudés, près du chemin.",
      complete: ["Basile range l'étui dans la même poche. Il tombe aussitôt par le trou.", "Vous le ramassez. Il regarde la poche, l'étui, la poche. \"Ah\", dit-il. C'est une grande journée."],
      after: "Basile a recousu sa poche. Tout seul. Il a cousu la main dedans, mais il est content.",
      needs: [{ kind: 'looted', id: 'quilt.chest-shears', label: "Étui de velours retrouvé" }],
      reward: { gold: 104, xp: 20 },
    },
    {
      id: 'quilt.marks', town: 'quilt.wild', giver: 'quilt.folk-sabine', name: "La signature",
      offer: ["Sabine marche en équilibre sur une couture, bras écartés, au ras du sol.", "La couturière signait. Toujours à l'envers, toujours dans un coin. J'ai trouvé le nœud du début, je voudrais ses mots à elle.", "Il y en a un dans les champs du nord, et un ici, au sud du pont. Je n'ose pas y aller. Si c'était une facture ?"],
      reminder: "Un point de marque dans les champs du nord, avant la Déchirure ; un autre au sud, juste après.",
      complete: ["Vous lui répétez les deux phrases. Elle les dit après vous, tout bas, sans quitter le fil.", "\"Elle n'en était pas sûre. Et elle l'a fait quand même.\" Sabine descend de la couture. C'est la première fois en trois ans."],
      after: "Sabine marche à côté de la couture, maintenant. Elle dit qu'elles s'entendent mieux.",
      needs: [
        { kind: 'event', event: 'read:quilt.word-1', label: "Point de marque du nord lu" },
        { kind: 'event', event: 'read:quilt.word-2', label: "Point de marque du sud lu" },
      ],
      reward: { gold: 108, xp: 20, item: 'elixir', count: 1 },
    },
    {
      id: 'quilt.thread', town: 'quilt.wild', giver: 'quilt.folk-ignace', name: "Le six mille quatre cent douzième",
      offer: ["Ignace ouvre son manteau. Il est couvert de boutons, dehors, dedans, et sur les paupières.", "J'ai trouvé le bouton. Le dernier. Mais je n'ai plus de fil assez solide pour le coudre, et il pèse comme une enclume.", "Quatre bobines de fil d'argent. Après, promis, je rentre à la maison. Ma femme a gardé la soupe. Depuis onze ans."],
      reminder: "Quatre Fils d'argent : ils poussent dans les plis du pays, et les créatures en portent.",
      complete: ["Ignace coud le bouton. Il tire sur le fil. Il recule. Il vacille sous le poids, radieux.", "\"Fini ! Je peux rentrer.\" Il fait trois pas, se baisse, et ramasse un bouton. Vous regardez ailleurs, par charité."],
      after: "\"Six mille quatre cent treize\", dit Ignace, sans oser vous regarder.",
      needs: [{ kind: 'item', item: 'quilt.material', count: 4, take: true, label: "Quatre Fils d'argent" }],
      reward: { gold: 160, xp: 20 },
    },
  ],
};
