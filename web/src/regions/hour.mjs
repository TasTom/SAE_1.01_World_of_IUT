// La Ville arretee: a whole region in one file, village included. Pure data,
// no code. Every field is explained in docs/REGION_FORMAT.md. Check with
//   node tools/check-region.mjs hour
import lair from '../lairs/hour.mjs';

export default {
  lair,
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
    boss: ["Il a arrêté une ville entière pour finir une phrase.", "Il se soigne en remontant sa montre ; gardez de la braise pour ce tour-là.", "Un adieu"],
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
    ],
    people: [
      { id: 'folk-augustin', at: [14, 66], name: "Augustin, cocher sans chevaux", text: "La diligence partait à quatre heures onze. Je suis prêt. Les chevaux aussi. C'est quatre heures onze qui traîne." },
      { id: 'folk-philomene', at: [70, 66], name: "Philomène, qui époussette les gens", text: "Je fais la rue des Tanneurs le lundi, la place le mardi. Le boulanger prend très mal la poussière." },
      { id: 'folk-octave', at: [151, 57], name: "Octave, facteur obstiné", text: "J'ai une lettre pour chacun d'eux. Je la glisse dans leur poche. Ils auront de quoi lire, en se réveillant." },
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
  ],
};
