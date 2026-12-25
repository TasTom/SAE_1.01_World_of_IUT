// La Ville arretee: a whole region in one file, village included. Pure data,
// no code. Every field is explained in docs/REGION_FORMAT.md. Check with
//   node tools/check-region.mjs hour
import lair from '../lairs/hour.mjs';

export default {
  lair,
  tale: "Le rendez-vous de cinq heures",
  story: { id: 'hour', name: "La Ville arrêtée", town: "Faubourg-Vivant", theme: 'city', rank: 15, keeperArt: 'nelle', bossArt: 'colossus',
    places: ["Les Rues figées", "La Place du cadran", "Le Quartier des lampes", "L'Hôtel de ville"],
    keeper: "Honorine, remonteuse de pendules", main: "Quatre heures dix", material: "Rouage de laiton", relic: "Une seconde entière",
    weapon: "Aiguille des heures", armor: "Redingote de ressorts", boss: "Le Maire de quatre heures", foes: ["Automate de ronde", "Minute perdue"],
    intro: "Il est quatre heures dix. Il est quatre heures dix depuis vingt ans. La pluie est restée en l'air, les gens sont restés au milieu d'un pas. Seul le faubourg a été oublié, et Honorine remonte chaque soir des pendules qui ne repartent pas.",
    clue: "Ne demandez au cadran ni l'heure qu'il est, ni celle qu'il aimait. Demandez-lui la suivante.",
    question: "Quelle heure souffler au grand cadran ?", options: ["Quatre heures dix", "Quatre heures onze", "Midi, pour recommencer"], answer: 1,
    lore: ["À quatre heures onze, la diligence partait. La fille du maire était dedans, avec sa malle et un très beau chapeau.",
      "Il n'a pas voulu l'empêcher de partir. Il voulait une minute de plus pour trouver quoi lui dire. Il cherche encore."],
    stranger: "Un homme arrêté à moitié", dilemma: "Son bras droit est resté à quatre heures dix, le reste de lui a vieilli de vingt ans. Ce bras tient encore la main de sa femme, figée. Faut-il l'aider à lâcher, ou lui apporter une chaise ?",
    choices: ["L'aider à lâcher prise", "Lui apporter une chaise"], aftermath: ["Il passe la voir chaque matin. Il lui raconte ce qu'elle rate, et il commence à rire aux bons endroits.", "La chaise est confortable. On lui porte la soupe. Il dit qu'elle a serré les doigts, une fois."],
    relief: "La pluie tient en l'air, goutte par goutte. Quand on marche dedans, elle fait un petit bruit de rideau de perles." },

  look: {
    biome: {
      grass: [98, 98, 108], moss: [90, 96, 104], path: [168, 146, 124], paving: [126, 112, 120], rock: [118, 108, 122], wall: [176, 156, 142], soil: [98, 86, 88], wood: [122, 88, 70],
      water: [26, 50, 88], crystal: [92, 104, 142], glow: [255, 206, 118], metal: [186, 140, 76],
      leaf: [172, 148, 96], leaves: [[176, 150, 98], [150, 128, 96], [188, 166, 122], [138, 112, 92]], trees: ['oak', 'birch', 'dead'], far: ['oak', 'rock', 'dead', 'birch'], low: 'bush', street: ['townhouse', 'cottage', 'townhouse'],
      scatter: [['tuft', 0.02], ['rubble', 0.006], ['rock', 0.006]], air: 'still', mist: 0.38,
    },
    foes: [{ body: 'golem', tall: 2, tint: '#b88a50', glow: '#ffd070' }, { model: 'bat', tall: 1.5, tint: '#c8c0f0' }],
    boss: { human: { variant: 'guard', hood: false, cape: true, colors: ['#e0c0a0', '#d8d0d8', '#c89a50', '#7a3048', '#3a3448', '#5a2436', '#c89a50', '#ffd870'] }, tall: 3.8, wears: ['crown', 'chains'], glow: '#ffd880', light: [1.9, 1.3, 0.6], emitter: 'spark' },
  },

  bestiary: {
    foes: [
      ["Il fait sa ronde de quatre heures dix. Vous n'étiez pas prévu à quatre heures dix.", "Lent et lourd ; gardez quand il lève le marteau, puis visez le remontoir.", "Eau"],
      ["Personne ne l'a utilisée. Elle en est devenue méchante, comme toutes les minutes perdues.", "Elle pique puis draine ; ne lui laissez pas le temps, elle n'attend que ça.", "Lame"],
    ],
    boss: ["Il a arrêté une ville entière pour finir une phrase.", "Il se soigne en remontant sa montre ; gardez de l'aura pour ce tour-là.", "Un adieu"],
  },

  delve: {
    theme: { ground: 'cobble', wall: 'stone', floor: 'stonefloor', path: 'cobble', accent: 'gold', motif: 'vein',
      names: ["Égout sec", "Cave aux horloges", "Salle des carillons", "Réserve de ressorts", "Archives en retard", "La dernière seconde"] },
    altar: ["Une montre à gousset est posée sur un coussin de velours, ouverte.", "L'aiguille tremble. Elle voudrait tellement."],
    trap: ["Des dizaines de réveils sont alignés au sol, tous réglés sur le prochain pas.", "Un mot : \"Ne réveillez pas les réveils.\""],
    echo: ["Une phrase commence sur le mur : \"Ma chérie, avant que tu partes, je voulais te\"", "La suite est blanche. On voit où la craie a attendu."],
  },

  town: {
    ground: 'cobble',
    halls: { floorColor: 'plank', wallColor: 'stone', accent: 'gold', litter: 'cobble' },
    patches: [[14, 20, 9, 3.5, 'grass'], [48, 21, 10, 3, 'grass'], [24, 7, 5, 3, 'grass'], [57, 9, 4, 3, 'grass']],
    trees: [[3, 3, 'oak'], [3, 21, 'birch'], [59, 3, 'oak'], [60, 21, 'birch'], [37, 3, 'birch'], [25, 22, 'oak']],
    monuments: [
      { model: 'clocktower', blocks: [3, 3], wide: 2.6, tall: 5, even: true, at: [[24, 9]] },
      { model: 'lamp', wide: 1, tall: 2.8, even: true, at: [[6, 18], [24, 18], [40, 11], [47, 23], [58, 12], [12, 23], [36, 9]] },
      { model: 'barrel', wide: 1, tall: 1, at: [[19, 11], [42, 9]] },
      { model: 'bench', wide: 2, tall: 1, blocks: [2, 1], at: [[56, 23], [4, 10]] },
    ],
    folk: [
      { name: "Théophile, crieur public", art: 'bard', at: [18, 17], text: [
        "Théophile gonfle la poitrine, regarde la grande horloge, et dégonfle.",
        "Oyez, oyez, il est... Bon. Vous savez l'heure qu'il est.",
        "Avant, j'annonçais les mariages, les naissances, les arrivages de harengs. Maintenant j'annonce la pluie. Elle est là, regardez, juste là."] },
      { name: "Lucette, allumeuse de réverbères", art: 'lys', at: [54, 18], text: [
        "Lucette astique une vitre de lampe qui brille déjà.",
        "Elles brûlent depuis vingt ans sans une goutte d'huile. Je n'ai plus de travail, alors je les félicite.",
        "Baptistin est rue du Beffroi. Il avait un genou à terre et une boîte à la main. Vingt ans que j'ai la réponse prête."] },
    ],
    inn: {
      notice: ["Le registre des arrivées s'arrête à quatre heures neuf.", "Une cliente figée tient la porte de la chambre deux. On la salue en passant.", "\"Petit déjeuner servi à toute heure\", promet l'ardoise. C'est la même."],
      keeper: { name: "Ferdinand, aubergiste ponctuel", text: ["Ferdinand vous tend une clef, puis une montre, puis reprend la montre.", "On dort très bien ici. On ne sait jamais combien de temps, mais très bien.", "La dame de la chambre deux ? Elle allait dire bonjour. On lui répond d'avance."] },
    },
    workshop: {
      notice: ["Mille montres sont pendues au plafond. Aucune ne fait de bruit, et c'est assourdissant.", "Des ressorts triés par caractère : doux, vifs, susceptibles.", "Un écriteau : \"Réparations dans la minute.\" Quelqu'un a ajouté : \"Laquelle ?\""],
      keeper: { name: "Célestine, horlogère", text: ["Célestine a une loupe à chaque œil et vous regarde avec les deux.", "Une arme, c'est comme une montre : tout se joue dans l'échappement.", "Trois rouages, et la vôtre frappera une seconde plus tôt que prévu."],
        service: { kind: 'upgrade', stat: 'attack', amount: 4, item: 'hour.material', count: 3,
          label: "Monter un échappement sur votre arme (+4 attaque) / 3 Rouage de laiton",
          hint: "Célestine peut monter un échappement de laiton sur la garde de votre arme.",
          done: "Célestine écoute votre arme : \"Tic. Et tac. Rien à redire.\"",
          result: "Célestine visse trois rouages, remonte, écoute. Votre arme a l'air pressée, tout à coup. Attaque +4." } },
    },
    rumors: {
      done: "Quatre heures onze ! On l'a tous vue ! Les gens ont fait un pas, un seul, et on a dansé jusqu'à je ne sais quelle heure.",
      choices: ["L'homme au bras arrêté a ri tout seul, hier. Il racontait une histoire à sa femme. Une bonne.", "On se relaie pour la soupe. La chaise a maintenant un coussin, et le coussin a un nom."],
      errand: "Théophile a crié une heure exacte, ce matin. Fausse, mais exacte. On a applaudi.",
      finale: "Il paraît que l'aube est revenue, à l'ouest. Ici, on attend d'abord le soir.",
      usual: "Si vous croisez un passant figé, contournez-le par la gauche. C'est plus poli.",
    },
  },

  zone: {
    since: 9,
    size: [190, 124],
    entry: [3, 62],

    parts: [
      { name: "L'Hôtel de ville", levels: '54 à 55', box: [72, 0, 52, 34], ground: ['cobble', 'stonefloor'], growth: { kinds: ['oak'], thickets: 0, lone: 0.004 } },
      { name: "La Place du cadran", levels: '53 à 54', box: [70, 34, 56, 54], ground: ['cobble', 'stonefloor'], growth: { kinds: ['birch'], thickets: 0, lone: 0.006 } },
      { name: "Le Quartier des lampes", levels: '53 à 54', box: [126, 0, 64, 124], ground: ['cobble', 'moss'], growth: { kinds: ['oak', 'birch'], thickets: 0.1, lone: 0.02 } },
      { name: "Les Rues figées", levels: '52 à 53', ground: ['cobble', 'grass'], growth: { kinds: ['oak', 'birch', 'dead'], thickets: 0.1, lone: 0.02 } },
    ],

    channels: [{ width: 2.4, points: [[134, 1], [138, 28], [131, 60], [138, 92], [134, 122]] }],
    ponds: [[40, 100, 5], [172, 84, 4]],

    // The yard of the town hall.
    walls: [{ box: [74, 6, 48, 22], floor: 'stonefloor' }],
    ridges: [
      { width: 2, height: 0.7, points: [[1, 8], [20, 5], [44, 3]] },
      { width: 2, height: 0.7, points: [[60, 121], [84, 119], [112, 121]] },
    ],

    ways: [
      { width: 1.8, points: [[1, 62], [22, 64], [46, 61], [72, 62], [98, 62]] },
      { width: 1.8, points: [[98, 62], [98, 44], [98, 28], [98, 18]] },
      { width: 1.5, points: [[98, 62], [124, 62], [146, 60], [166, 64], [183, 60]] },
      { width: 1.3, points: [[98, 62], [98, 84], [96, 108]] },
      // Two streets run round the dial.
      { width: 1.2, points: [[98, 41], [111, 44], [121, 52], [124, 62], [121, 73], [111, 81], [98, 84], [85, 81], [75, 73], [72, 62], [75, 52], [85, 44], [98, 41]] },
      { width: 1.1, points: [[60, 40], [53, 50], [51, 62], [57, 80], [74, 95], [97, 101], [121, 96], [138, 82], [146, 60], [142, 42]] },
      { width: 1.1, points: [[146, 60], [156, 40], [170, 20]] },
      { width: 1.1, points: [[146, 60], [158, 84], [150, 106], [172, 108]] },
      { width: 1.1, points: [[46, 61], [36, 82], [24, 104]] },
      { width: 1.1, points: [[46, 61], [38, 38], [26, 19]] },
      { width: 0.9, points: [[38, 38], [60, 40], [75, 52]] },
    ],

    monuments: [
      { model: 'clocktower', blocks: [5, 4], wide: 4.6, tall: 7.4, even: true, light: [2.4, 1.6, 0.7], at: [[104, 54]] },
      { model: 'clocktower', blocks: [4, 3], wide: 3.4, tall: 6, even: true, at: [[86, 10], [110, 10], [154, 34], [32, 34]] },
      { model: 'townhouse', blocks: [5, 3], wide: 5, tall: 5, even: true, at: [[98, 9], [92, 9], [104, 9]] },
      { model: ['townhouse', 'cottage', 'townhouse'], blocks: [4, 3], wide: 4, tall: 4.3, at: [[7, 69], [8, 49], [11, 19], [11, 96], [11, 103], [11, 111], [12, 27], [12, 56], [12, 74], [15, 90], [16, 11], [16, 48], [16, 116], [17, 108], [18, 32], [18, 57], [18, 84], [18, 102], [20, 20], [21, 71], [21, 77], [21, 96], [23, 6], [23, 24], [23, 115], [24, 41], [25, 30], [25, 48], [27, 87], [27, 109], [28, 57], [28, 70], [30, 81], [31, 103], [31, 117], [32, 18], [33, 11], [33, 76], [34, 43], [34, 69], [35, 50], [35, 56], [37, 24], [37, 110], [39, 89], [40, 12], [41, 19], [41, 33], [41, 84], [44, 78], [45, 24], [46, 45], [47, 72], [50, 78], [50, 86], [50, 95], [52, 24], [52, 34], [58, 27], [58, 54], [58, 89], [60, 35], [60, 49], [60, 70], [63, 92], [63, 101], [65, 51], [66, 28], [66, 38], [66, 56], [67, 106], [68, 70], [70, 33], [70, 98], [71, 77], [71, 84], [74, 45], [74, 107], [75, 101], [76, 39], [76, 80], [77, 32], [78, 91], [79, 84], [79, 112], [80, 56], [80, 103], [83, 38], [83, 52], [83, 68], [84, 31], [84, 87], [84, 92], [86, 103], [87, 75], [88, 117], [90, 111], [91, 90], [92, 31], [92, 36], [92, 50], [92, 77], [95, 117], [99, 112], [103, 90], [103, 106], [103, 117], [105, 36], [105, 76], [106, 49], [107, 112], [108, 104], [109, 92], [110, 32], [111, 68], [111, 86], [112, 38], [114, 53], [114, 72], [116, 84], [116, 102], [116, 110], [118, 43], [120, 90], [121, 34], [122, 79], [122, 102], [124, 47], [125, 86], [126, 40], [127, 53], [127, 71], [127, 76], [128, 97], [128, 109], [129, 103], [130, 82], [131, 31], [132, 93], [138, 66], [139, 53], [141, 114], [142, 37], [143, 86], [145, 80], [145, 104], [146, 97], [147, 39], [147, 75], [147, 111], [148, 44], [149, 30], [149, 90], [150, 83], [151, 19], [151, 116], [156, 56], [158, 14], [158, 51], [159, 27], [159, 97], [160, 44], [160, 68], [160, 73], [160, 112], [161, 78], [162, 20], [162, 91], [164, 40], [164, 83], [164, 101], [165, 6], [166, 35], [166, 50], [167, 57], [168, 69], [168, 78], [169, 14], [169, 114], [170, 102], [171, 30], [171, 92], [173, 41], [174, 49], [175, 10], [175, 22], [175, 72], [176, 56], [177, 95], [177, 105], [179, 32], [179, 67], [179, 115], [181, 13], [181, 19], [182, 44], [182, 77], [183, 26], [183, 54], [183, 98]] },
      { model: 'lamp', wide: 1, tall: 2.9, even: true, at: [[5, 59], [18, 66], [27, 25], [29, 99], [31, 85], [32, 59], [38, 71], [44, 36], [45, 51], [48, 64], [54, 43], [57, 83], [58, 58], [66, 42], [68, 93], [72, 72], [77, 53], [81, 81], [85, 95], [90, 45], [93, 108], [95, 77], [102, 59], [103, 85], [104, 101], [109, 46], [116, 79], [117, 94], [118, 59], [124, 69], [127, 58], [133, 88], [138, 57], [140, 46], [142, 63], [142, 77], [144, 70], [146, 51], [151, 43], [151, 66], [151, 94], [153, 102], [155, 73], [156, 59], [158, 32], [158, 40], [158, 90], [159, 82], [161, 104], [163, 24], [163, 66], [167, 60], [170, 105], [172, 20], [173, 65], [184, 62]] },
      // People caught in the middle of a step.
      { model: 'human', wide: 1, tall: 2.3, even: true, at: [[7, 66], [22, 17], [22, 68], [22, 101], [28, 29], [31, 58], [41, 78], [43, 42], [49, 35], [49, 52], [55, 68], [60, 44], [66, 85], [71, 74], [75, 98], [77, 57], [78, 44], [81, 74], [84, 57], [85, 84], [85, 100], [86, 66], [89, 39], [91, 54], [92, 74], [98, 108], [100, 97], [101, 45], [104, 73], [105, 79], [106, 65], [110, 95], [112, 59], [118, 57], [119, 69], [123, 97], [150, 77], [152, 53], [153, 87], [156, 43], [156, 96], [160, 59], [166, 31], [168, 17], [169, 111], [174, 65]] },
      { model: 'column', paint: 'wall', blocks: [1, 1], wide: 1.1, tall: 3.2, even: true, at: [[80, 15], [80, 21], [116, 15], [116, 21], [88, 24], [108, 24]] },
      { model: 'bench', wide: 2, tall: 1, blocks: [2, 1], even: true, at: [[90, 57], [90, 68], [106, 68], [110, 57]] },
      { model: 'barrel', wide: 1, tall: 1, at: [[62, 44], [148, 64], [160, 88], [34, 86]] },
    ],

    clearings: [[98, 62, 13], [98, 18, 10], [12, 62, 5]],

    places: {
      relic: [23, 107], resources: [[25, 16], [172, 17], [174, 111]], lore: [[94, 59], [181, 63]],
      puzzle: [101, 65], stranger: [57, 64], supplies: [152, 109], foes: [[60, 60], [147, 70]], boss: [98, 16],
    },

    creatures: [
      { foe: 0, glyph: 'shade', at: [[34, 62, 52], [38, 76, 52], [54, 74, 52], [85, 46, 53], [112, 80, 53], [156, 62, 53], [154, 98, 54], [90, 98, 53]] },
      { foe: 1, glyph: 'shade', at: [[34, 30, 52], [48, 39, 52], [122, 56, 53], [160, 34, 54], [108, 97, 53], [174, 62, 54]] },
    ],

    camps: [
      { id: 'camp-cart', at: [50, 66], name: "Le feu du charretier" },
      { id: 'camp-canal', at: [143, 55], name: "Le feu du canal" },
    ],
    chests: [
      { id: 'chest-post', at: [28, 22], name: "Une boîte aux lettres pleine", loot: { tonic: 2 }, gold: 44 },
      { id: 'chest-shop', at: [92, 105], name: "Une vitrine entrouverte", loot: { tonic: 1 }, gold: 50 },
      { id: 'chest-hall', at: [80, 18], name: "Le coffre de la mairie", loot: { elixir: 1 }, gold: 58 },
      { id: 'chest-trunk', at: [168, 23], name: "Une malle de voyage", loot: { tonic: 1 }, gold: 20 },
    ],
    signs: [
      { id: 'sign-gate', at: [8, 59], name: "La borne de l'octroi", text: ["\"Ville à cinq minutes.\"", "C'est gravé dans la pierre. On ne peut même pas lui en vouloir."] },
      { id: 'sign-square', at: [92, 65], name: "Une plaque de rue", text: ["Au nord : l'Hôtel de ville. À l'est, passé le canal : le Quartier des lampes.", "Sous la plaque, un passant figé vous indique une troisième direction, avec conviction."] },
      { id: 'sign-hall', at: [102, 33], name: "Un avis placardé", text: ["\"M. le Maire reçoit à quatre heures onze.\"", "La grille est fermée. Le grand cadran, au sud, commande la serrure."] },
      { id: 'word-1', at: [54, 83], name: "Une lettre jamais postée", text: ["\"Je passe te voir à cinq heures. Ne bouge pas.\"", "L'encre est encore humide."] },
      { id: 'word-2', at: [155, 80], name: "Une ardoise d'écolier", text: ["\"Je conjugue : je pars, je partirai, je\"", "L'enfant est à côté, la craie en l'air, la langue tirée."] },
      // The tale: what waits on the square, and who passed there in the last hour.
      { id: 'tale-scarf', at: [78, 63], look: 'hour-scarf', name: "Le bout d'une écharpe", gone: { chose: { 'hour.tale5': ['five', 'early', 'now'] } }, text: ["Elle part du monsieur au tricot, traverse le trottoir, tourne au coin et revient. Vous la suivez d'un bout à l'autre. Elle fait trente-neuf pas.", "Au début, les mailles sont serrées et tout de travers. Vers le dixième pas, cela s'arrange. La dernière maille est encore tiède."] },
      { id: 'tale-statue', at: [95, 70], look: 'hour-statue', trial: 'hour.tale4', name: "La statue de l'Exactitude", text: ["\"À l'Exactitude, la ville reconnaissante.\" Elle a un doigt levé, et une petite horloge à elle, que l'on n'a jamais reliée au grand cadran. Elle en a gardé un air vexé.", "Sur le socle, à l'ouest, on a gravé au canif : \"En avance.\" À l'est, au canif aussi, mais d'une autre écriture : \"En avance.\""] },
      { id: 'tale-cart', at: [113, 76], look: 'hour-cart', name: "La voiture du glacier", text: ["Le glacier est parti livrer un sorbet. Son ardoise garde la dernière vente : \"Une fraise, une vanille, pour la dame. Elle ne sait pas ce que l'autre aime.\"", "Rien n'a fondu. À côté, les pavés sont creusés à deux endroits, sous deux pieds : un peu à gauche, un peu à droite. Quelqu'un change de jambe depuis vingt ans."] },
      { id: 'tale-fountain', at: [116, 62], look: 'hour-fountain', name: "La fontaine de la place", text: ["L'eau est restée en l'air, en forme de parapluie. En dessous, on est au sec.", "Au fond, des pièces, un gant, et un petit rectangle propre, de la taille d'une carte de visite."] },
      { id: 'tale-basket', at: [79, 65], look: 'hour-basket', trial: 'hour.tale4', name: "Le panier d'Isidore", after: { asked: 'hour.tale4' }, gone: { chose: { 'hour.tale5': ['five', 'early', 'now'] } }, text: ["Des pelotes, un mètre, deux aiguilles de rechange. Sur le bord, une grosse épingle, pour les choses qu'il ne faut pas perdre."] },
      { id: 'tale-kid', at: [82, 64], look: 'hour-kid', trial: 'hour.tale4', name: "L'enfant au cerceau", text: ["Quelqu'un de six ans, arrêté au milieu d'une question. Le cerceau tient debout tout seul.", "C'est sûrement : \"C'est encore long ?\""] },
      { id: 'tale-nurse', at: [109, 74], look: 'hour-nurse', trial: 'hour.tale4', name: "La nourrice au landau", text: ["Elle s'est arrêtée au milieu d'un pas, la main tendue, avec l'air de quelqu'un qui vient de rendre service.", "Dans le landau, un bébé regarde deux glaces. Il n'a pas cligné des yeux depuis vingt ans."] },
      { id: 'tale-sweep', at: [106, 73], look: 'hour-sweep', trial: 'hour.tale4', name: "Le ramoneur", text: ["Il marchait vers la voiture du glacier. Il a déjà sorti sa pièce.", "Philomène ne l'époussette pas. Elle dit qu'il faut savoir s'arrêter."] },
      { id: 'tale-bread', at: [104, 70], look: 'hour-bread', trial: 'hour.tale4', name: "La porteuse de pain", text: ["Elle a fini sa tournée. Elle a enlevé un soulier, et elle a fermé les yeux.", "C'est la seule de toute la ville qui a l'air contente de l'heure."] },
      { id: 'tale-dog', at: [89, 72], look: 'hour-dog', trial: 'hour.tale4', name: "Un chien couché", text: ["Il est couché sur un petit tas de terre fraîche, l'air de rien.", "Une ficelle de saucisse dépasse. Vous n'avez rien vu."] },
      { id: 'tale-pump', at: [107, 70], look: 'hour-pump', name: "La pompe", text: ["Il y a de l'eau dans le seau. Elle penche.", "Quelqu'un avait fini de pomper. L'eau, elle, n'avait pas fini de tomber."] },
      { id: 'tale-dusk', at: [98, 69], look: 'hour-dusk', name: "Un bout de soir", after: { chose: { 'hour.tale5': ['five'] } }, text: ["Deux cornets vides, l'un dans l'autre, au pied d'un réverbère. Il fait sombre sur deux mètres carrés. On y entend un grillon.", "En se baissant, on voit une étoile. Elle n'est pas très bien placée, mais elle y est."] },
      { id: 'tale-bench', at: [93, 67], look: 'hour-bench', name: "Un banc occupé", after: { chose: { 'hour.tale5': ['early'] } }, text: ["Une pancarte est pendue au dossier : \"Nous arrivons.\"", "Le panier est posé dessous, avec des pelotes neuves. La nouvelle écharpe fait déjà le tour des deux accoudoirs."] },
      { id: 'tale-chalk', at: [98, 73], look: 'hour-chalk', name: "Un cadran à la craie", after: { chose: { 'hour.tale5': ['now'] } }, text: ["Quelqu'un a dessiné une horloge par terre, sans aiguilles. À la place de chaque heure, on a écrit : \"Maintenant.\"", "Au milieu, deux paires de talons ont usé la craie. Ils freinent toujours au même endroit."] },
    ],
    duels: [{ id: 'tale-rabbit', at: [114, 64], foe: 1, name: "Le Lapin", level: 55, after: { asked: 'hour.tale3' }, hold: 7, wait: ["\"Vous êtes venu ? Mais personne ne vient.\" Le Lapin sera à court d'excuses", "Le Lapin sera à court d'excuses", "Il cherche. Il ne trouve plus rien."],
      says: ["\"J'avais une rage de dents.\" Il montre ses dents. Elles sont magnifiques.", "\"On m'avait dit jeudi.\"", "\"C'est mon oreille. L'autre. Elle était souffrante.\"", "\"Il y avait du monde sur la route. Dans les deux sens.\"", "\"Je croyais que c'était vous qui deviez venir.\"", "\"J'étais là.\" C'est dit tout bas. \"Je n'ai pas osé.\""],
      own: { key: 'lapin', pattern: ['attack', 'bind', 'attack', 'heavy'], element: 'air', bestiary: ["Quelqu'un l'a posé là il y a vingt ans, et personne n'est venu le reprendre. Il dit qu'il n'y est pour rien. C'est vrai.", "Il saute au quatrième temps, de tout son poids : gardez. Restez sept tours. Il n'a que six excuses, et la dernière n'en est pas une.", 'Feu'] },
      dawn: "Le Lapin n'a plus d'excuse. Il s'assoit, et ses oreilles descendent. \"D'habitude, à la deuxième, les gens s'en vont.\" Il soulève une patte. Dessous, bien au sec, il y a une petite carte : \"Cinq heures.\"" }],
    people: [
      { id: 'folk-augustin', at: [14, 66], name: "Augustin, cocher sans chevaux", text: "La diligence partait à quatre heures onze. Je suis prêt. Les chevaux aussi. C'est quatre heures onze qui traîne." },
      { id: 'folk-philomene', at: [70, 66], name: "Philomène, qui époussette les gens", text: "Je fais la rue des Tanneurs le lundi, la place le mardi. Le boulanger prend très mal la poussière." },
      { id: 'folk-octave', at: [151, 57], name: "Octave, facteur obstiné", text: "J'ai une lettre pour chacun d'eux. Je la glisse dans leur poche. Ils auront de quoi lire, en se réveillant." },
      { id: 'folk-knitter', at: [81, 66], name: "Un monsieur figé, avec un tricot", like: 'hour.tricot-1300', text: "Il ne bouge pas. Vous non plus, par politesse. Au bout d'un long moment, il finit son rang.", gone: { asked: 'hour.tale2' } },
      { id: 'folk-cones', at: [110, 76], name: "Une dame figée, avec deux glaces", like: 'hour.rosalie-110', text: "Une fraise, une vanille. Elle ne bouge pas. Quand vous tournez le dos, vous l'entendez changer de jambe.", gone: { asked: 'hour.tale2' } },
      { id: 'folk-isidore', at: [81, 65], name: "Isidore, qui est en avance", like: 'hour.tricot-1300', text: "\"Quatre heures dix. Parfait. J'ai cinquante minutes, et il me reste de la laine.\"", after: { asked: 'hour.tale2' }, gone: { chose: { 'hour.tale5': ['five', 'early', 'now'] } } },
      { id: 'folk-rosalie', at: [110, 75], name: "Rosalie, une glace dans chaque main", like: 'hour.rosalie-110', text: "\"Vous ne pourriez pas me gratter le nez ? Merci. Un peu plus à gauche. J'attends quelqu'un.\"", after: { asked: 'hour.tale2' }, gone: { chose: { 'hour.tale5': ['five', 'early', 'now'] } } },
      { id: 'folk-tally', at: [111, 64], name: "Un greffier à l'heure exacte", text: "\"Au quatrième top, il sera quatre heures dix. Top. Top. Top.\" Il attend. \"Je n'ai jamais donné le quatrième.\"", after: { asked: 'hour.tale3' } },
      { id: 'folk-lapin', at: [115, 66], name: "Le Lapin, à court d'excuses", beast: 'hour.lapin', text: "\"Je reste encore un peu. Je voudrais voir qui viendra.\"", after: { slain: ['hour.tale-rabbit'] } },
      { id: 'folk-isidore-five', at: [97, 71], name: "Isidore, à l'heure", like: 'hour.tricot-1300', text: "\"Hier soir, nous avons regardé les lampes. Hier soir ! Vous vous rendez compte ? Cela nous fait déjà un hier.\"", after: { chose: { 'hour.tale5': ['five'] } } },
      { id: 'folk-rosalie-five', at: [99, 71], name: "Rosalie, les mains vides", like: 'hour.rosalie-110', text: "\"Je ne savais plus quoi faire de mes mains.\" Isidore en tient une. \"Pour l'autre, on réfléchit.\"", after: { chose: { 'hour.tale5': ['five'] } } },
      { id: 'folk-isidore-early', at: [92, 68], name: "Isidore, toujours en avance", like: 'hour.tricot-1300', text: "\"Chut. Elle doit arriver d'une minute à l'autre.\" Rosalie, contre lui, fait oui de la tête.", after: { chose: { 'hour.tale5': ['early'] } } },
      { id: 'folk-rosalie-early', at: [94, 68], name: "Rosalie, en avance aussi", like: 'hour.rosalie-110', text: "\"Je lui garde la vanille.\" C'est Isidore qui la tient. \"Monsieur a la gentillesse de m'aider, en attendant.\"", after: { chose: { 'hour.tale5': ['early'] } } },
      { id: 'folk-isidore-now', at: [97, 75], name: "Isidore, une bosse au front", like: 'hour.tricot-1300', text: "\"Bonjour ! Excusez-moi, j'ai un rendez-vous. Maintenant. Et maintenant.\"", after: { chose: { 'hour.tale5': ['now'] } } },
      { id: 'folk-rosalie-now', at: [99, 75], name: "Rosalie, une bosse au front", like: 'hour.rosalie-110', text: "\"Il est arrivé pile ! Encore !\" Elle remet une mèche en place. Elle l'avait déjà remise.", after: { chose: { 'hour.tale5': ['now'] } } },
    ],
    lights: [],

    barrier: { id: 'cityhall', y: 27, from: 93, to: 103, name: "La grille de l'Hôtel de ville", text: ["Une serrure en forme d'horloge. Ses deux aiguilles tremblent sur quatre heures dix.", "La Place du cadran, au sud, donne l'heure à toute la ville. À celle-ci aussi."] },
  },

  errands: [
    {
      id: 'hour.depths', town: 'hour.town', giver: 'hour.town.folk0', name: "L'heure exacte",
      offer: ["Théophile baisse la voix, ce qui le rend presque inaudible, pour un crieur.", "Sous la ville, il paraît qu'une horloge marche encore. Tout au fond. Elle doit donner la vraie heure.", "Descendez jusqu'au bout, regardez-la, et remontez vite. Je crierai à votre retour."],
      reminder: "Terminer une expédition dans les profondeurs de Faubourg-Vivant.",
      complete: ["Vous la lui dites à l'oreille. Il devient rouge, puis très droit.", "\"OYEZ ! IL EST SEPT HEURES VINGT-DEUX !\" Une fenêtre s'ouvre. Quelqu'un pleure de joie."],
      after: "Théophile crie l'heure toutes les heures. Il se trompe de plus en plus, et il s'en moque.",
      needs: [{ kind: 'event', event: 'rift:hour', label: "Expédition de Faubourg-Vivant terminée" }],
      reward: { gold: 82, xp: 20, item: 'hour.material', count: 2 },
    },
    {
      id: 'hour.patrol', town: 'hour.wild', giver: 'hour.folk-philomene', name: "Ils bousculent",
      offer: ["Philomène passe un plumeau sur l'épaule d'un notaire immobile.", "Les automates de ronde ne contournent personne. Hier, ils ont renversé la fleuriste. Elle n'a rien senti, mais tout de même.", "Trois font leur ronde dans les rues de l'ouest. Arrêtez-les. Eux, au moins, ça se fait."],
      reminder: "Trois automates : sur la grand-rue de l'ouest et dans les deux rues du sud-ouest.",
      complete: ["Philomène relève la fleuriste, lui remet une mèche, recule, revient, remet l'autre.", "\"Voilà. Elle ne saura jamais. C'est le mieux.\""],
      after: "Philomène fredonne en époussetant. Elle jure que le notaire bat la mesure.",
      needs: [{ kind: 'slain', ids: ['hour.roam0-1', 'hour.roam0-2', 'hour.roam0-3'], label: "Automates de ronde arrêtés" }],
      reward: { gold: 78, xp: 20, item: 'tonic', count: 3 },
    },
    {
      id: 'hour.trunk', town: 'hour.wild', giver: 'hour.folk-augustin', name: "La malle de quatre heures",
      offer: ["Augustin tient des rênes au bout desquelles il n'y a rien.", "Il me manque un bagage. La malle de la demoiselle du maire. Un automate l'a rangée au Quartier des lampes, tout au nord.", "Je ne pars jamais sans tous les bagages. C'est une question d'honneur, et aussi de règlement."],
      reminder: "La malle est au nord-est, au bout du Quartier des lampes.",
      complete: ["Augustin charge la malle, serre deux sangles et vérifie sa montre.", "\"Parfait. Nous sommes exactement à l'heure.\" Il a l'air un peu triste d'avoir raison."],
      after: "Augustin a gardé une place près de la fenêtre. Il dit qu'elle est pour vous, un de ces jours.",
      needs: [{ kind: 'looted', id: 'hour.chest-trunk', label: "Malle de voyage retrouvée" }],
      reward: { gold: 82, xp: 20 },
    },
    {
      id: 'hour.words', town: 'hour.wild', giver: 'hour.folk-octave', name: "Courrier en attente",
      offer: ["Octave trie des lettres dans un ordre connu de lui seul.", "Deux messages n'ont pas été finis à temps : une lettre au sud-ouest, une ardoise au sud-est. Je ne peux pas livrer une phrase coupée.", "Lisez-les, retenez-les. Je noterai la suite quand elle viendra."],
      reminder: "Une lettre dans la rue du sud-ouest, une ardoise dans celle du sud-est.",
      complete: ["Octave écoute, écrit, et laisse chaque fois une demi-ligne blanche.", "\"C'est la place pour la fin. Il faut toujours laisser la place pour la fin.\""],
      after: "Octave a une sacoche spéciale pour les phrases inachevées. Elle est très légère, et il la porte très droit.",
      needs: [
        { kind: 'event', event: 'read:hour.word-1', label: "Lettre jamais postée lue" },
        { kind: 'event', event: 'read:hour.word-2', label: "Ardoise d'écolier lue" },
      ],
      reward: { gold: 80, xp: 20 },
    },

    // --- Le rendez-vous de cinq heures: two people, both early, on the two sides of a statue.
    {
      id: 'hour.tale1', tale: 1, share: 'tale', requires: ['hour.patrol'], town: 'hour.wild', giver: 'hour.folk-philomene', name: "Deux figés qui éternuent",
      offer: ["\"Vous savez arrêter ce qui bouge. Moi, j'ai le problème inverse.\" Philomène regarde à droite, à gauche, et baisse son plumeau. \"Sur la place, j'ai deux figés qui éternuent.\"",
        "\"Un monsieur à l'ouest de la statue, une dame à l'est. Je les fais le mardi, depuis vingt ans. Ils lèvent un peu le menton, pour que je passe dessous. Les autres ne m'aident pas.\"",
        "\"Je n'ose pas leur demander. S'ils font semblant, ce serait gênant pour tout le monde. Regardez autour d'eux, discrètement. Moi, je finis mon notaire.\""],
      reminder: "Sur la Place du cadran, à l'est de Philomène : l'écharpe, près du monsieur, le socle de la statue, au milieu, et la voiture du glacier, près de la dame.",
      needs: [
        { kind: 'event', event: 'read:hour.tale-scarf', label: "Écharpe suivie jusqu'au bout, à l'ouest de la place" },
        { kind: 'event', event: 'read:hour.tale-statue', label: "Socle de la statue examiné" },
        { kind: 'event', event: 'read:hour.tale-cart', label: "Voiture du glacier examinée, à l'est de la place" },
      ],
      prompt: ["Vous racontez la maille tiède, les deux \"En avance\", les pavés creusés. Philomène époussette son plumeau, ce qui est chez elle un signe de grande réflexion.", "\"Alors, qu'est-ce qu'ils ont, mes deux figés ?\""],
      options: [
        { value: 'badly', label: "On les a mal arrêtés", wrong: "\"Comme une pendule de travers ?\" Philomène y pense. \"Non. Une pendule mal arrêtée ne tricote pas. Et elle ne change pas de jambe. Retournez voir.\"" },
        { value: 'duster', label: "Ils font semblant, pour le plumeau", wrong: "\"J'ai un très bon coup de poignet\", admet Philomène, un peu rose. \"Mais on n'achète pas deux glaces pour se faire épousseter. La deuxième est pour quelqu'un. Regardez encore.\"" },
        { value: 'wait', label: "Ils attendent quelqu'un", line: ["\"Ils attendent.\" Philomène pose son plumeau, ce qui n'arrive jamais. \"Ce n'est pas la même chose qu'être arrêté. De loin, on confond.\"", "\"À quatre heures dix, la ville a arrêté tous ceux qui bougeaient. Eux ne bougeaient pas. Il n'y avait rien à leur arrêter.\" Elle regarde la place. \"Vingt ans que je leur passe le plumeau sous le nez. Ils devaient me trouver bien familière.\""], reward: { gold: 84, xp: 20, item: 'tonic', count: 2 } },
      ],
      after: "Philomène dit bonjour aux gens, maintenant, avant de les épousseter. On ne sait jamais.",
    },
    {
      id: 'hour.tale2', tale: 2, share: 'tale', requires: ['hour.tale1'], town: 'hour.wild', giver: 'hour.folk-philomene', name: "Quelqu'un sera en avance",
      offer: ["\"Je leur ai dit bonjour. Ils ont sursauté tous les deux. Le monsieur s'appelle Isidore. La dame s'appelle Rosalie.\" Philomène en est encore toute rouge.",
        "\"Ils ont rendez-vous. Chacun le sien. À cinq heures, sous la statue. Je leur ai dit qu'il était quatre heures dix. Ils ont dit : 'Alors j'ai le temps.' Avec un bon sourire.\" Elle tord son plumeau. \"Il y a quarante pas entre les deux, et ils ne se sont jamais parlé.\"",
        "\"Demandez-leur qui ils attendent. Demandez aussi à Octave, il a porté toutes les lettres de la ville. Et à Théophile, au faubourg. L'heure, c'est toujours à lui qu'on la demande.\""],
      reminder: "Interroger Isidore et Rosalie, des deux côtés de la statue, Octave, au Quartier des lampes, et Théophile, à Faubourg-Vivant.",
      hears: {
        'hour.folk-isidore': ["\"Une personne à qui j'écris depuis six ans. Je lui avais réclamé un parapluie, par erreur. Elle m'a répondu qu'elle n'avait pas mon parapluie, mais qu'elle aimait bien ma lettre.\" Isidore compte ses mailles. \"Je n'ai jamais vu son visage. Ce n'est pas grave. On s'est donné un signe.\"", "\"En face ? Il y a deux glaces qui dépassent de la statue. C'est un marchand. Il n'en a pas vendu une seule, le pauvre.\""],
        'hour.folk-rosalie': ["\"Quelqu'un qui écrit très bien, et qui perd ses parapluies.\" Rosalie montre ses cornets. \"J'ai oublié de demander le parfum. À quatre heures dix, ça ne fond pas, c'est l'avantage. À cinq heures, il faudra faire vite.\"", "\"En face ? Il y a une écharpe qui dépasse de la statue. Elle s'allonge tous les ans. C'est une mercerie. Elle a l'air de bien marcher.\""],
        'hour.folk-octave': ["\"Isidore et Rosalie ? Trois cent douze lettres en six ans, dont une avec un noyau de cerise.\" Octave n'a même pas besoin de chercher. \"Les deux dernières sont parties le même matin. L'une disait : 'Vous me reconnaîtrez, je serai en avance.' L'autre répondait : 'Moi aussi.'\"", "\"Je ne lis jamais le courrier. Mais c'étaient des cartes postales.\""],
        'hour.town.folk0': ["\"Deux personnes viennent me demander l'heure, chacune de son côté, jamais ensemble.\" Théophile gonfle la poitrine. \"Je crie : quatre heures dix ! Elles crient : 'Parfait !' Et elles repartent en courant, pour ne manquer personne.\"", "\"Vingt ans que je fais plaisir à deux personnes avec la même heure. C'est mon plus grand succès.\""],
      },
      needs: [
        { kind: 'event', event: 'hear:hour.tale2:hour.folk-isidore', label: "Isidore entendu, à l'ouest de la statue" },
        { kind: 'event', event: 'hear:hour.tale2:hour.folk-rosalie', label: "Rosalie entendue, à l'est de la statue" },
        { kind: 'event', event: 'hear:hour.tale2:hour.folk-octave', label: "Octave entendu, au Quartier des lampes" },
        { kind: 'event', event: 'hear:hour.tale2:hour.town.folk0', label: "Théophile entendu, à Faubourg-Vivant" },
      ],
      prompt: ["Philomène a planté deux épingles sur un banc, et posé un dé à coudre au milieu, pour la statue.", "\"Alors. Qui est-ce qu'ils attendent, chacun de son côté ?\""],
      options: [
        { value: 'same', label: "La même personne, qui les a oubliés", wrong: "\"Quelqu'un qui aurait donné deux rendez-vous à la même heure, au même endroit ? Ce serait très mal élevé.\" Philomène secoue la tête. \"Et Octave a porté deux cartes, pas trois. Comptez les gens.\"" },
        { value: 'coach', label: "La diligence de quatre heures onze", wrong: "\"Avec deux glaces ? Augustin ne laisse monter personne avec des glaces.\" Elle est formelle. \"Et puis ils ont dit cinq heures. Réécoutez-les bien. Surtout quand ils parlent de celui d'en face.\"" },
        { value: 'other', label: "L'un l'autre", line: ["\"Le marchand de glaces et la mercerie.\" Philomène met les deux épingles côte à côte. Puis elle part, très droite. Vous la voyez parler à l'un, contourner la statue, parler à l'autre.", "Ils partent en même temps. Ils font le tour de la statue. Par la gauche, tous les deux : c'est plus poli. Isidore arrive devant une voiture de glacier. Rosalie arrive devant une écharpe. Ils attendent un peu. Puis chacun retourne à sa place, par la gauche.", "\"Quatre fois ! Ils l'ont fait quatre fois !\" Philomène revient, essoufflée. \"Je tenais Isidore par la manche. La manche est partie sans moi. Ce n'est plus de la politesse, ça. Allez lui parler, vous.\""], reward: { gold: 88, xp: 20, item: 'hour.material', count: 2 } },
      ],
      after: "Philomène ne quitte plus les deux épingles des yeux. Elle ne les époussette pas, de peur de les déplacer.",
    },
    {
      id: 'hour.tale3', tale: 3, share: 'tale', requires: ['hour.tale2'], town: 'hour.wild', giver: 'hour.folk-isidore', name: "On a posé un lapin",
      offer: ["\"J'ai fait le tour. Personne. C'est normal, je suis en avance.\" Isidore reprend son rang. \"Je ne m'inquiète pas. Ce rendez-vous, je l'ai mis en lieu sûr. C'était le premier soir.\"",
        "\"Il y a eu un soir, oui. Un seul. Il est arrivé par le faubourg, comme d'habitude. Il s'est arrêté au bout de la rue. Il a vu l'heure qu'il était ici, et il n'est pas entré. J'ai eu peur que mon rendez-vous passe de l'autre côté, sans moi.\"",
        "\"On venait de me dire que l'eau écoutait. J'ai donné le rendez-vous à la fontaine, là-bas, à l'est. Pour être sûr de ne pas le manquer.\" Il baisse la voix. \"Il paraît que quelqu'un y a posé un lapin. Un très gros.\""],
      reminder: "La fontaine est à l'est de la place. Le Lapin est devant : le vaincre, ou rester jusqu'à sa dernière excuse. L'homme au registre donne l'heure, juste à côté.",
      hears: { 'hour.folk-tally': ["\"Quatre heures dix\", dit l'homme au registre, avant toute question. \"On m'a muté à l'heure exacte. Un poste sans surprise.\" Il tourne les pages jusqu'à la dernière. \"Ligne 4 131. Un rendez-vous. L'encre est encore mouillée : j'écrivais assis au bout de la rue, les pieds dans le soir, la plume dans l'après-midi. En dessous, il n'y a rien.\"",
        "\"Alors j'ai tout relu, depuis le début. C'est là que je m'en suis aperçu. Juste avant ma première page, on en a arraché une. Très proprement. Le papier gondole, au bord : on pleurait, ou on avait les mains mouillées. La ligne 4 117 n'est pas perdue. On l'a emportée.\"",
        "Il s'essuie les doigts. \"Un rendez-vous gardé ne peut pas avoir lieu, vous comprenez. À force d'attendre, celui-ci est devenu ce que l'on pose dans ces cas-là. Restez avec lui. D'habitude, les gens s'en vont.\""] },
      needs: [
        { kind: 'event', event: 'hear:hour.tale3:hour.folk-tally', label: "Homme au registre écouté, près de la fontaine" },
        { kind: 'defeated', id: 'hour.tale-rabbit', label: "Lapin affronté, ou écouté jusqu'à sa dernière excuse" },
      ],
      complete: ["Isidore prend la petite carte que le Lapin gardait sous sa patte. \"Cinq heures. C'est bien mon écriture.\" Il regarde la statue. Deux glaces dépassent.",
        "\"Vous savez, je les ai vues dès le premier jour. Je me suis dit : c'est peut-être elle.\" Il défait une maille. Il la refait. \"Et puis je me suis dit : c'est un marchand. On est plus tranquille, avec un marchand.\""],
      after: "Isidore tricote plus vite. \"Elle est peut-être frileuse\", dit-il.",
      reward: { gold: 92, xp: 20, item: 'elixir', count: 1 },
    },
    {
      id: 'hour.tale4', tale: 4, share: 'tale', requires: ['hour.tale3'], town: 'hour.wild', giver: 'hour.folk-isidore', ends: 'hour.folk-rosalie', name: "L'emploi du temps",
      offer: ["\"J'ai demandé au monsieur du registre. Un rendez-vous se rend aux deux parties, contre un reçu : un mot de moi, remis à elle, avant quatre heures dix. Après, cela ne compte pas. La ville était fermée.\"",
        "\"J'ai écrit le mot. 'Je suis de l'autre côté de la statue.' Moi, je n'y suis pas allé. Vous, vous n'étiez pas là. Mais il passait du monde sur la place, cet après-midi-là. Ils y sont encore.\"",
        "\"La petite horloge de la statue n'obéit pas au grand cadran. Quand on la recule, la place refait sa dernière heure, dix minutes par dix minutes. Célestine dit que c'est un défaut.\""],
      reminder: "Reculer l'horloge de la statue, regarder qui touche qui, puis épingler le mot au panier d'Isidore, à la bonne minute. Isidore peut tout remettre à quatre heures dix.",
      needs: [{ kind: 'event', event: 'trial:hour.tale4', label: "Mot d'Isidore passé de main en main jusqu'à Rosalie" }],
      trial: { label: "Prendre le mot, et le faire passer", text: ["Isidore vous donne le mot, plié en deux. \"Épinglez-le à mon panier. La personne qui sera contre moi le prendra.\"",
        "\"Un mot qui n'est pas pour soi, on ne le garde pas : on le donne à la première personne que l'on touche. C'est l'usage, ici.\" Il réfléchit. \"Le chien, je ne sais pas.\"",
        "\"Allez à la statue, reculez l'horloge, et regardez bien. Qui touche qui, et à quelle heure ? Il faut qu'à quatre heures dix le mot soit contre Rosalie. Il n'y a qu'une bonne minute pour partir.\""] },
      complete: ["\"Dans ma poche ? Tenez-moi ça.\" Vous tenez deux glaces. Elles sont lourdes. Rosalie secoue ses bras, pour la première fois depuis vingt ans, et fouille dans son manteau.",
        "Elle lit. Elle relit. \"La nourrice m'a glissé un papier, je me souviens. J'ai cru que c'était une réclame.\" Elle le replie exactement dans les mêmes plis. \"Vingt ans que je l'ai sur moi.\"",
        "\"'De l'autre côté de la statue.' Alors la mercerie...\" Elle regarde l'écharpe qui dépasse. Elle reprend ses glaces, et elle se tient très droite. \"Est-ce que je suis bien coiffée ?\""],
      after: "Isidore a rangé ses aiguilles. Il les ressort. Il les range. \"Je ne voudrais pas avoir l'air d'attendre\", dit-il.",
      reward: { gold: 96, xp: 20, item: 'tonic', count: 3 },
    },
    {
      id: 'hour.tale5', tale: 5, share: 'tale', requires: ['hour.tale4'], town: 'hour.wild', giver: 'hour.folk-philomene', name: "La carte de cinq heures",
      offer: ["\"Le monsieur au registre a pris le reçu. Il a dit que c'était à vous de voir.\" Philomène vous met la petite carte dans la main. \"Cinq heures.\" Elle est tiède, et elle fait tic.",
        "\"Ils savent, maintenant. Ils se regardent, un œil chacun, de chaque côté de la statue. Et ils n'avancent pas. Vingt ans qu'ils sont en avance. Ils ont peur d'arriver.\"",
        "\"Si vous leur rendez cinq heures, il sera cinq heures. Pour eux deux, et pour de bon. Après, il sera six heures. Moi, je ne sais pas, j'époussette. Qu'est-ce que vous en feriez, vous, de cette carte ?\""],
      reminder: "Philomène attend votre avis. La carte de cinq heures est dans votre main.",
      needs: [],
      prompt: ["Sur la place, personne ne bouge. Pour deux d'entre eux, cela se voit."],
      options: [
        { value: 'five', label: "La leur rendre : qu'il soit enfin cinq heures", line: ["Vous posez la carte au pied de la statue. Cinq petits coups sonnent. Une goutte de fraise tombe sur un soulier. \"Vite !\" crie Rosalie, et elle fait le tour en courant. Par la droite.", "Ils mangent les deux glaces en quatre bouchées, debout, sans se dire bonjour. Il aime la vanille. Elle aussi. \"Vous êtes en avance\", dit-elle enfin. \"Non\", dit Isidore. \"Je suis à l'heure. C'est affreux. Qu'est-ce qu'on fait, après ?\"", "Un bout de soir est entré avec les cinq coups. Il n'est pas plus grand qu'une table, et il s'est posé à leurs pieds. Isidore vous passe l'écharpe autour du cou. Il faut onze tours. \"Prenez-la. Elle était faite pour attendre.\""],
          after: "\"Je ne les époussette plus, ils bougent trop\", dit Philomène. \"Hier, ils m'ont dit bonsoir. Bonsoir ! J'ai cherché ce qu'on répond.\"", reward: { gold: 104, xp: 20, item: 'echarpe', count: 1 } },
        { value: 'early', label: "La garder : qu'ils attendent, mais sur le même banc", line: ["Vous rangez la carte. Vous prenez Isidore par le coude, avec son panier, et vous l'asseyez à côté de Rosalie. Un rendez-vous gardé ne peut pas avoir lieu. Rien n'interdit de l'attendre du même côté.", "\"Vous attendez quelqu'un ?\" demande Rosalie. \"Oui. Quelqu'un qui écrit très bien\", dit Isidore. \"Moi aussi.\" Ils savent parfaitement. Ils ont décidé de ne pas le savoir tout de suite. \"Vous me tiendriez la vanille ? C'est pour lui.\"", "Philomène s'en va sur la pointe des pieds. Ils ont cinquante minutes devant eux, et ils n'ont pas l'intention d'en dépenser une. Isidore vous donne l'écharpe. \"J'en recommence une. Celle-ci n'était pas prévue assez large.\""],
          after: "\"Ils se parlent l'un de l'autre toute la journée\", dit Philomène. \"Lui : 'Il paraît qu'elle est charmante.' Elle : 'Vous me la présenterez.' Je suis restée une heure à faire le même réverbère.\"", reward: { gold: 104, xp: 20, item: 'echarpe', count: 1 } },
        { value: 'now', label: "La déchirer : rendez-vous à quatre heures dix", line: ["Vous déchirez la carte. L'homme au registre pousse un petit cri, au loin. Au dos de chaque moitié, vous écrivez : \"Quatre heures dix.\" Une pour lui, une pour elle. Ils lisent. Ils lèvent la tête vers le grand cadran.", "\"Mais c'est maintenant !\" Ils courent, un de chaque côté. Ils se cognent le front juste devant l'Exactitude, et ils se disent bonjour en se tenant la tête. C'est le plus beau bonjour de toute la ville. Il dure une minute.", "Et comme il est toujours quatre heures dix, ils y retournent. Ils n'iront jamais plus loin que bonjour. Ils disent que c'est le meilleur morceau. Isidore vous laisse l'écharpe : il se prenait les pieds dedans."],
          after: "\"Ils viennent encore de se rencontrer\", dit Philomène. \"Ils sont ravis. Je tiens le compte, sur mon tablier. Il va me falloir un autre tablier.\"", reward: { gold: 104, xp: 20, item: 'echarpe', count: 1 } },
      ],
      echo: {
        'hour.folk-octave': { five: ["\"Elle m'a donné une lettre pour lui. J'ai fait dix pas, et je la lui ai remise. Il m'a donné la réponse.\" Octave regarde ses souliers. \"La plus belle tournée de ma vie.\""], early: ["\"J'ai porté une carte à chacun. Ils se les lisent tout haut. Chacun trouve que l'autre a de la chance de recevoir un si joli courrier.\""], now: ["\"Ils n'ont plus le temps de s'écrire. J'ai juste une carte qui dit : 'Bonj'.\" Octave l'a mise dans la sacoche des phrases inachevées. \"Elle n'a pas l'air malheureuse, là-dedans.\""] },
        'hour.folk-augustin': { five: ["\"Ils m'ont demandé deux places. J'ai dit : départ quatre heures onze. Ils ont dit : 'Ah, dommage, il est six heures et demie.'\" Augustin serre ses rênes. \"Je n'avais jamais raté des voyageurs dans ce sens-là.\""], early: ["\"Je suis allé les voir attendre. Le dos droit, pas un soupir.\" Augustin hoche la tête, en homme du métier. \"On ne voit plus ça, chez les jeunes.\""], now: ["\"Eux, ils n'arrêtent pas d'arriver. Moi, je n'arrête pas de partir.\" Augustin soulève son chapeau vers la place. \"On se salue, entre gens pressés.\""] },
        'hour.town.folk0': { five: ["\"OYEZ ! IL EST CINQ HEURES !\" Théophile se penche. \"Pour deux personnes. J'ai dû préciser. Mais je l'ai crié.\""], early: ["\"Ils ne viennent plus me demander l'heure\", dit Théophile. \"Alors je la leur porte. Ils me disent : 'Déjà ?' C'est très aimable à eux, c'est toujours la même.\""], now: ["\"Je crie quatre heures dix, et là-bas, sur la place, on applaudit. Deux personnes, toujours les mêmes.\" Théophile salue de très loin. \"Quel public.\""] },
        'hour.town.folk1': { five: ["\"J'ai vu passer un petit bout de soir, avec deux personnes dedans.\" Lucette fait tourner son briquet. \"Je leur ai allumé une lampe. Et pour une fois, on a vu la différence.\""], early: ["\"Je leur ai mis une lampe derrière le banc. Ils disent qu'elle est très bien, mais qu'ils ne restent pas.\" Lucette sourit. \"J'ai dit la même chose, moi, il y a vingt ans.\""], now: ["\"À force de se cogner, ils ont fait bouger la statue de deux doigts.\" Lucette ne dit rien à personne. \"Je lui ai mis un coussin de chaque côté.\""] },
        'hour.folk-lapin': { five: ["\"Ils sont venus me dire merci. Cinq heures, c'était moi.\" Le Lapin lisse une oreille. \"Ils m'ont trouvé grand, pour une heure de goûter.\""], early: ["\"Ils ne m'ont pas repris. Ils m'ont dit : 'Pas tout de suite.'\" Le Lapin a l'air content. \"C'est la première fois qu'on me pose gentiment.\""], now: ["\"Je n'ai plus de carte sous la patte. Me voilà un lapin ordinaire.\" Il regarde la fontaine, d'en haut. \"À peu près.\""] },
      },
    },
  ],
};
