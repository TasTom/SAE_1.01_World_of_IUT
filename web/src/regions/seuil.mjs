// Le Pays grand ouvert: the twelfth region of the land without a name. A girl slammed the only door of
// her mother's house; that night somebody very polite asked the mother whether there was anything
// she wanted, and she asked that no door should stay closed at home. By home she meant, when asked
// again, the road as far as one can see it, and what comes after. It has been five years.
// Pure data, no code. Every field is explained in docs/REGION_FORMAT.md. Check with
//   node tools/check-region.mjs seuil
import lair from '../lairs/seuil.mjs';
import lair2 from '../lairs/seuil2.mjs';

export default {
  lair, lair2,
  land: 'third',
  story: { id: 'seuil', name: "Le Pays grand ouvert", town: "Entrez-Donc", theme: 'seuil', rank: 30, keeperArt: 'orren', bossArt: 'colossus',
    places: ["Les Prés aux portes seules", "Le Marché sans couvercles", "Le Bois aux volets", "La Côte de la Grande Porte"],
    keeper: "Eusèbe, serrurier", main: "Frapper avant d'entrer", material: "Gond tordu", relic: "Le heurtoir de Flore",
    weapon: "Sabre de portier", armor: "Manteau boutonné", boss: "La Grande Porte", foes: ["Porte en goguette", "Courant d'air", "Couvercle sauteur", "Malle béante"],
    intro: "Entrez, entrez. Je dis ça par habitude : vous êtes déjà dedans. Tout le monde est dedans. Depuis cinq ans, personne n'est resté dehors, personne n'a perdu sa clé, et je suis serrurier. La première semaine, j'ai cru à des vacances. Maintenant je graisse des serrures qui ne ferment rien. Elles n'ont jamais été aussi douces. Ça me fait de la peine.",
    clue: "Une assiette qu'on repousse, une chaise qui racle. Une jeune voix : \"Tu n'as qu'à la fermer, ta porte !\" La porte claque si fort que la vitre chante. Puis des pas sur la route, qui ne ralentissent pas. Toute la nuit, une femme reste assise devant le bois. Au matin, une voix très polie : \"Vous voulez quelque chose ?\" La femme, sans se retourner : \"Qu'aucune porte ne reste fermée. Chez moi.\" La voix : \"Chez vous, c'est-à-dire ?\" Et la femme montre la route, jusqu'où on la voit, et ce qu'il y a après.",
    question: "Qu'a demandé la mère ?", options: ["Que sa fille ne parte plus jamais", "Qu'aucune porte ne reste fermée chez elle", "Que la route soit barrée"], answer: 1,
    lore: ["Romane n'a qu'une fille, Flore, et qu'une porte d'entrée, peinte en bleu. Un soir une lettre est arrivée : Flore était prise à l'école des cartographes, à dix jours de marche. Romane a dit : \"Pas cette année.\" Flore a dit le reste, et elle a claqué la porte.",
      "La même nuit, Romane a demandé qu'aucune porte ne reste fermée. Depuis cinq ans les serrures tournent dans le vide, les couvercles sautent, les lettres se décachettent et le pain sort mou d'un four qui bâille. La porte bleue est grande ouverte, jour et nuit. Personne n'y a frappé."],
    stranger: "Un garçon et sa boîte à secrets", dilemma: "Il a une boîte en fer-blanc pour ses secrets : une bille, le mot d'une voisine de classe, une dent de renard. Depuis cinq ans le couvercle ne tient pas, et sa grande sœur sait tout. Il le maintient des deux mains, ne peut plus rien faire d'autre, et a très envie de se gratter le nez.",
    choices: ["\"Confiez-m'en un, je le garde.\"", "\"Et si tu le lui disais toi-même ?\""], aftermath: ["Il réfléchit, puis chuchote à votre oreille le nom de la voisine. Vous jurez. Il lâche le couvercle, qui saute, et se gratte le nez avec un immense soulagement.", "Il y va en traînant les pieds. On entend la sœur rire, puis ne plus rire. Elle lui en raconte un à elle, en échange. Il revient très grandi."],
    relief: "Ce matin le vent a claqué ma porte. J'étais dehors, en chaussons, sans ma clé. J'ai frappé chez moi un long moment, en sachant très bien qu'il n'y avait personne. Quel bonheur. Après, je me suis crocheté moi-même." },

  // `ajar`: the foe does not strike. It props a door open behind itself and takes strength from the
  // fresh air every turn until a guard slams it on its fingers.
  habits: {
    foes: [['attack', 'ajar', 'attack', 'heavy', 'attack'], ['attack', 'attack', 'ajar', 'attack', 'sunder'], ['gather', 'crush', 'ajar', 'attack', 'attack'], ['heavy', 'attack', 'ajar', 'attack', 'drain']],
    boss: ['attack', 'ajar', 'attack', 'heavy', 'gather', 'crush', 'ajar'],
  },

  look: {
    biome: {
      grass: [164, 196, 94], moss: [118, 160, 98], path: [226, 204, 160], paving: [222, 216, 200], rock: [136, 130, 124], wall: [252, 248, 240], soil: [140, 108, 76], wood: [168, 116, 72],
      water: [94, 166, 198], crystal: [226, 244, 255], glow: [255, 236, 170], metal: [190, 190, 196], wheat: [232, 204, 98], sand: [236, 218, 170],
      cloth1: [198, 74, 62], cloth2: [74, 130, 188], cloth3: [150, 116, 80], cloth4: [226, 166, 66], thread: [255, 250, 236], linen: [252, 250, 244], china: [252, 250, 246],
      leaf: [152, 186, 86], leaves: [[162, 194, 90], [212, 190, 82], [122, 174, 114]], trees: ['birch', 'oak', 'birch'], far: ['birch', 'oak', 'birch', 'bush'], low: 'bush', street: ['townhouse', 'cottage', 'townhouse'],
      scatter: [['tuft', 0.05], ['flowers', 0.04], ['bush', 0.006]], air: 'leaves', mist: 0.03,
      set: { cloth: { check: 4, ground: ['grass', 'wheat'] }, things: [['lonedoor', -3.8, -7, { tall: 4.4, wide: 2.6 }], ['washline', 4.6, -5.6, { tall: 3, wide: 4 }], ['opentrunk', -9, -5.4, { tall: 2.2, wide: 3.4 }], ['shutterframe', 9, -5.4, { tall: 3.4, wide: 2.8 }], ['doorpile', 13.2, -9.4, { tall: 2.6, wide: 3.2 }], ['lidstall', 0.6, -9.2, { tall: 2.4, wide: 3.2 }]] },
    },
    foes: [{ body: 'doorwalker', tall: 2.4, tint: '#5a80c4', glow: '#d0e4ff' }, { body: 'draughtling', tall: 2.4, tint: '#dce8f0', glow: '#f0fbff' }, { body: 'lidhopper', tall: 2.1, tint: '#c86a48', glow: '#ffd8b0' }, { body: 'gapingtrunk', tall: 2.3, tint: '#a46c3c', glow: '#ffe0a0' }],
    boss: { body: 'greatdoor', tall: 4.9, tint: '#4a6cac', glow: '#ffe8b0', light: [1.7, 1.6, 1.2], emitter: 'spark' },
  },

  bestiary: {
    foes: [
      ["Une porte sortie de ses gonds, qui se promène toute seule et cherche un mur. Elle claque du talon, faute de mieux.", "Au deuxième temps, elle se cale derrière elle-même et reprend des forces : gardez, et vous la claquez. Elle frappe lourd au quatrième.", "Terre"],
      ["Un courant d'air qui a emporté un rideau au passage, et qui le porte très fièrement.", "Il ouvre une porte au troisième temps et brise la garde au cinquième. Ne le laissez pas respirer.", "Air"],
      ["Un couvercle de marmite qui saute depuis cinq ans et ne retrouve plus sa marmite.", "Il prend son élan au premier temps et écrase au second : cassez cet élan ou gardez. Il ouvre une porte au troisième.", "Feu"],
      ["Une malle ouverte qui bâille. Il y reste une robe d'été et une odeur de lavande.", "Elle frappe lourd d'entrée, ouvre une porte au troisième temps et boit votre aura au cinquième.", "Eau"],
    ],
    boss: ["Une porte haute comme une maison, plantée seule sur la côte. Elle bat au vent depuis cinq ans et ne sait plus de quel côté on ferme.", "Elle se cale au deuxième et au septième temps : claquez-la d'une garde, ou elle se refait. Elle prend son élan au cinquième : c'est là qu'il faut la percer.", "\"Et si on ne frappe jamais ?\""],
  },

  delve: {
    theme: { ground: 'paving', wall: 'cloth3', floor: 'wood', path: 'path', accent: 'gold', motif: 'crystal',
      names: ["Cellier des bocaux béants", "Grenier des coffres ouverts", "Cave aux serrures inutiles", "Resserre des lettres décachetées", "Salle des tiroirs sortis", "Remise des volets"] },
    altar: ["Un cadenas ouvert sur un coussin. Une étiquette : \"Le dernier qui ait essayé.\"", "Une huître dans une coupe d'argent, bien fermée. On l'a mise là pour qu'on se souvienne comment c'est."],
    trap: ["Vous poussez une porte qui n'était pas fermée, de toute la force qu'il faudrait si elle l'était. Le mur d'en face vous attendait.", "Le courant d'air vous prend par les épaules, vous fait faire trois tours et vous rend votre chapeau, à peu près."],
    echo: ["\"Ferme, tu fais courant d'air\", dit une voix, très loin. Puis la même, plus bas : \"Non. Laisse.\"", "Trois petits coups, quelque part. Personne ne dit d'entrer. Personne ne sait plus s'il faut le dire."],
  },

  town: {
    ground: 'grass',
    halls: { floorColor: 'plank', wallColor: 'cloth3', accent: 'gold', litter: 'thread' },
    patches: [[49, 21, 9, 4, 'wheat'], [13, 21, 10, 4, 'wheat'], [39, 6, 6, 3.4, 'cloth1'], [6, 8, 5, 4, 'cloth3'], [23, 13, 7, 5, 'paving'], [57, 7, 6, 4, 'wheat'], [30, 24, 8, 2.6, 'paving']],
    trees: [[60, 3, 'birch'], [60, 21, 'oak'], [4, 3, 'oak'], [3, 21, 'birch'], [26, 3, 'birch']],
    monuments: [
      { model: 'opentrunk', blocks: [3, 1], wide: 3.6, tall: 2.2, even: true, at: [[23, 8]] },
      { model: 'lonedoor', wide: 2.2, tall: 3.4, even: true, at: [[39, 8], [6, 22]] },
      { model: 'shutterframe', wide: 2, tall: 2.8, even: true, at: [[54, 20], [17, 23], [47, 9]] },
      { model: 'doorpile', wide: 2, tall: 1.8, even: true, at: [[7, 10], [59, 10]] },
      { model: 'washline', blocks: [2, 1], wide: 3, tall: 2.4, even: true, at: [[53, 11], [27, 12]] },
      { model: 'lidstall', blocks: [2, 1], wide: 2.6, tall: 2, even: true, at: [[39, 22], [13, 9]] },
    ],
    folk: [
      { name: "Romane, la mère", art: 'lys', at: [45, 17], text: [
        "Romane est assise face à l'entrée, un châle sur les épaules à cause du courant d'air.",
        "Entrez. Vous êtes déjà entré. Pardon, je regarde par-dessus votre épaule : c'est la route.",
        "J'ai fait de la soupe pour deux. Elle est froide. Elle est toujours froide, avec tout ce qui passe."] },
      { name: "Honorin, boulanger", art: 'orren', at: [9, 18], text: [
        "Honorin pétrit, un pied contre la porte du four.",
        "Elle bâille. Il me faudrait une jambe de plus pour le reste. Mon pain sort blanc, mou, désolé.",
        "Cinq ans que je n'ai pas entendu une croûte craquer. Des fois je crois que j'ai inventé le bruit."] },
    ],
    inn: {
      notice: ["\"AUBERGE DES QUATRE VENTS. Les chambres ferment à peu près.\"", "Au menu, à la craie : \"Soupe tiède, pain mou, confiture à finir vite.\"", "Une ficelle retient la porte de la cave. Elle n'y arrive pas."],
      keeper: { name: "Azélie, aubergiste", text: ["Azélie tient la nappe d'une main et le sucrier de l'autre.", "Asseyez-vous sur la nappe, cela m'aide. Depuis cinq ans on ne peut rien poser sans que ça s'envole.", "Ce qui me manque ? Tirer le verrou le soir et me dire que dehors, c'est dehors. Une auberge sans dehors, ce n'est qu'un courant d'air avec des lits."] },
    },
    workshop: {
      notice: ["Un atelier sans porte, plein de portes.", "\"ARMEL, MENUISIER. Pose de portes. Sans garantie.\" Les deux derniers mots sont plus récents que les autres.", "Sur l'établi, sous un verre, un petit gond d'argent : \"Le dernier qui ait tenu.\""],
      keeper: { name: "Armel, menuisier", text: ["Armel remet une porte sur ses gonds. Elle s'ouvre. Il la regarde faire sans rien dire.", "Je la raboterais bien, elle n'en a pas besoin. C'est le reste du monde qui est de travers.", "Avec des gonds tordus, je peux vous faire un tranchant qui sait où il va."],
        service: { kind: 'upgrade', stat: 'attack', amount: 3, item: 'seuil.material', count: 3,
          label: "Faire forger des gonds en tranchant (+3 attaque) / 3 Gonds tordus",
          hint: "Armel peut reprendre votre tranchant.",
          done: "Il redresse, martèle, trempe, et essaie sur un courant d'air, qui se sépare en deux.",
          result: "Votre tranchant est repris. Attaque +3." } },
    },
    rumors: {
      done: "Honorin a tenu la porte du four avec son dos pendant toute une fournée. Le pain a craqué. Tout le bourg est venu l'entendre.",
      choices: ["Le garçon vous appelle \"le coffre\". C'est le plus grand titre qu'il connaisse.", "Le garçon et sa sœur ont une boîte en commun, maintenant. Le couvercle saute toujours, ils s'en moquent."],
      errand: "Sous la mairie, il y a la cave où l'on a mis tout ce qui fermait encore. Honorin dit qu'elle se vide d'année en année.",
      finale: "Trois coups à la porte bleue, hier soir. On les a entendus jusqu'au lavoir.",
      usual: "Entrez, entrez. Vous fermerez derrière vous. Je plaisante. On plaisante beaucoup, ici, là-dessus.",
    },
  },

  hamlet: {
    name: "Courant-d'Air", subtitle: "Laissez, ça rentrera tout seul", size: [84, 32], ground: 'grass',
    cloth: { check: 5, ground: ['grass', 'wheat'] },
    arrive: [41, 26], exit: [41, 29], camp: [36, 21],
    rest: "Le lit est près de la fenêtre, qui ne ferme pas. Vous rêvez d'un verrou qu'on tire, et vous vous rendormez apaisé.",
    patches: [[41, 6, 5, 2.4, 'cloth1'], [75, 25, 5, 3, 'cloth3'], [7, 25, 5, 3, 'wheat'], [63, 25, 7, 3, 'paving']],
    ways: [{ width: 1.3, points: [[41, 29], [41, 17]] }, { width: 1.7, points: [[78, 17], [4, 17]] }],
    houses: [[71, 9, 'LOGIS'], [53, 9, 'ÉPICERIE'], [25, 9, 'TAILLEUR']],
    monuments: [
      { model: 'opentrunk', blocks: [3, 1], wide: 3.4, tall: 2, even: true, at: [[59, 25], [21, 25]] },
      { model: 'shutterframe', wide: 1.8, tall: 3, even: true, at: [[47, 24], [33, 24], [77, 13]] },
      { model: 'doorpile', wide: 1.8, tall: 1.6, even: true, at: [[64, 14], [17, 14]] },
      { model: 'lonedoor', wide: 2.2, tall: 3.2, even: true, at: [[39, 8], [71, 23], [9, 8]] },
      { model: 'washline', blocks: [2, 1], wide: 3, tall: 2.4, even: true, at: [[58, 6], [31, 7]] },
      { model: 'lidstall', blocks: [2, 1], wide: 2.6, tall: 1.9, even: true, at: [[50, 21], [29, 21], [13, 13]] },
    ],
    trees: [[80, 27, 'birch'], [4, 27, 'oak']],
    signs: [{ id: 'sign-counter', at: [38, 26], name: "L'ardoise du hameau", text: ["\"COURANT-D'AIR. Portes fermées depuis le début de l'année : aucune.\"", "En dessous, tout petit : \"Personnes rentrées chez elles : voir avec Josselin.\""] }],
    folk: [
      { name: "Pernelle, lingère", art: 'mira', at: [53, 19], text: [
        "Pernelle court après une chemise.",
        "Tout sèche très vite, ici. C'est le seul avantage, et il s'envole avec le reste.",
        "Mon mari ronfle. On l'entend de chez les voisins, et les voisins de chez nous."] },
      { name: "Josselin, facteur", art: 'bard', at: [29, 19], text: [
        "Josselin trie des lettres décachetées en regardant ailleurs, par politesse.",
        "Je ne lis pas. Je ne lis pas. Des fois un mot me saute à la figure, je n'y peux rien.",
        "Il y a une chose que j'ai vue et que je n'ai pas distribuée. Revenez quand on se connaîtra."] },
      { name: "Mariette, huit ans", art: 'mira', at: [63, 19], text: [
        "Mariette serre un petit carnet contre elle.",
        "C'est mon journal. Le cadenas ne tient plus. Tout le hameau sait que j'aime le fils du meunier.",
        "Le fils du meunier aussi. Il a rougi. Les joues, ça ne ferme pas non plus."] },
    ],
    rumors: {
      done: "Mariette a refermé son journal et il est resté fermé. Elle l'a rouvert aussitôt pour l'écrire.",
      lair: "Quelqu'un est descendu à la Cave aux claquements. Pernelle dit que le linge s'est arrêté un instant.",
      usual: "Ici, tout passe. Le vent, les voisins, les poules des voisins.",
    },
    master: {
      notice: ["Une guérite au milieu d'un pré. Il n'y a ni mur ni grille de part et d'autre.", "Au mur de la guérite, une casquette et un carton : \"Une porte, ça se ferme d'un geste. Un seul.\""],
      keeper: { name: "Maître Roch, portier", text: ["Maître Roch se lève et salue une entrée qui n'existe pas.", "Trente ans de loge. J'ai ouvert à des évêques et claqué au nez des huissiers. Depuis cinq ans, rien à claquer.", "Gardez-vous d'abord. Toujours d'abord. Ensuite, d'un coup sec. Venez, je vous montre avec la guérite."] },
    },
  },

  zone: {
    since: 12,
    size: [240, 176],
    entry: [5, 87],
    onward: { at: [198, 172], land: [198, 167], to: 'craie', name: "Vers un pays où rien ne s'efface (niveaux 175 à 183)", after: { slain: ['seuil.keep.foe'] } },
    hamlet: [150, 129],
    parts: [
      { name: "La Côte de la Grande Porte", levels: '174 à 175', box: [170, 1, 69, 62], ground: ['cloth3', 'paving', 'cloth1'], strokes: 6, growth: { kinds: ['ancient'], thickets: 0.04, lone: 0.006 } },
      { name: "Le Bois aux volets", levels: '171 à 174', box: [114, 66, 125, 109], ground: ['moss', 'grass', 'cloth2'], strokes: 7, growth: { kinds: ['birch', 'oak', 'birch'], thickets: 0.12, lone: 0.018 } },
      { name: "Le Marché sans couvercles", levels: '169 à 171', box: [1, 1, 112, 77], ground: ['paving', 'grass', 'path'], strokes: 8, growth: { kinds: ['birch', 'oak'], thickets: 0.05, lone: 0.01 } },
      { name: "Les Prés aux portes seules", levels: '167 à 169', ground: ['grass', 'wheat', 'moss'], strokes: 7, growth: { kinds: ['oak', 'birch', 'birch'], thickets: 0.07, lone: 0.016 } },
    ],

    channels: [{ width: 3, points: [[112, 174], [118, 147], [108, 117], [112, 87], [118, 57], [108, 29], [114, 0]] }],
    ponds: [[30, 161, 5], [78, 165, 4], [20, 63, 4], [62, 11, 5], [142, 7, 4], [204, 85, 4], [232, 147, 4], [160, 167, 4], [92, 115, 4]],
    fields: [[10, 146, 24, 14], [86, 130, 18, 14], [156, 96, 24, 10], [10, 8, 24, 10], [60, 68, 20, 10]],

    walls: [
      { box: [188, 12, 40, 32], floor: 'plank', gaps: [[202, 43, 12, 1]] },
    ],
    ridges: [
      { width: 1.3, height: 0.6, points: [[26, 105], [42, 101], [50, 105]] },
      { width: 1.3, height: 0.6, points: [[56, 157], [68, 151], [80, 155]] },
      { width: 1.3, height: 0.7, points: [[66, 59], [84, 63]] },
      { width: 1.4, height: 0.7, points: [[138, 111], [152, 105], [164, 109]] },
      { width: 1.4, height: 0.7, points: [[178, 121], [192, 115]] },
      { width: 1.4, height: 0.8, points: [[136, 39], [156, 35]] },
      { width: 1.4, height: 0.8, points: [[210, 75], [228, 73]] },
    ],

    ways: [
      // The long road from the gate, over the bridge, into the woods.
      { width: 1.8, points: [[2, 87], [22, 87], [40, 93], [62, 91], [84, 87], [100, 87], [124, 87], [136, 91]] },
      // The market, up the left bank.
      { width: 1.6, points: [[52, 91], [52, 45], [52, 9]] },
      { width: 1.6, points: [[8, 45], [52, 45], [100, 45]] },
      { width: 1.3, points: [[52, 45], [66, 35], [74, 30], [84, 29], [84, 22]] },
      // The meadows.
      { width: 1.3, points: [[40, 93], [34, 117], [40, 139], [58, 149], [76, 149]] },
      { width: 1.2, points: [[62, 91], [70, 109], [56, 117]] },
      { width: 1.2, points: [[22, 87], [20, 111], [14, 139], [12, 157]] },
      { width: 1.2, points: [[76, 149], [90, 161], [90, 167]] },
      // East of the river: the hamlet, the woods and the coast.
      { width: 1.6, points: [[136, 91], [140, 115], [150, 129]] },
      { width: 1.6, points: [[136, 91], [150, 75], [170, 65], [192, 59], [208, 51], [208, 41]] },
      { width: 1.3, points: [[150, 129], [176, 141], [190, 137], [196, 130], [206, 129], [206, 122]] },
      { width: 1.2, points: [[150, 129], [140, 149], [134, 163]] },
      { width: 1.2, points: [[176, 141], [196, 159], [218, 163]] },
      // And on, south, to the next country.
      { width: 1.2, points: [[196, 159], [198, 168], [198, 172]] },
      { width: 1.2, points: [[194, 135], [218, 119], [228, 99]] },
      { width: 1.2, points: [[170, 65], [150, 49], [138, 29], [150, 19]] },
      { width: 1.2, points: [[208, 39], [208, 19]] },
    ],

    monuments: [
      { model: 'lonedoor', wide: 2.4, tall: 3.8, even: true, at: [[14, 91], [30, 97], [72, 95], [132, 83], [160, 69], [184, 57]] },
      { model: 'shutterframe', wide: 2.4, tall: 3.4, even: true, at: [[44, 39], [60, 39], [44, 51], [60, 51], [128, 95]] },
      { model: 'lidstall', blocks: [2, 1], wide: 3, tall: 2.4, even: true, at: [[46, 111], [96, 23], [164, 29], [122, 119]] },
      { model: 'opentrunk', blocks: [3, 1], wide: 4, tall: 2.4, even: true, at: [[66, 129], [24, 127], [160, 133]] },
      { model: 'washline', blocks: [3, 1], wide: 4.2, tall: 3.2, even: true, at: [[218, 29], [196, 19], [224, 17]] },
      { model: 'lonedoor', wide: 2, tall: 3.2, spread: [8, 6, 96, 66, 18, 0.6] },
      { model: 'doorpile', blocks: [2, 1], wide: 2.4, tall: 2, spread: [6, 100, 96, 72, 18, 0.6] },
      { model: 'lidstall', blocks: [2, 1], wide: 2.6, tall: 2.2, spread: [120, 6, 46, 58, 10, 0.6] },
      { model: 'washline', blocks: [2, 1], wide: 3, tall: 2.4, spread: [120, 96, 112, 76, 20, 0.5] },
    ],

    clearings: [[5, 87, 5], [150, 129, 4], [136, 91, 4], [52, 45, 8], [84, 23, 6], [84, 28, 4], [102, 87, 4], [122, 87, 4], [208, 51, 5], [208, 27, 11], [206, 123, 6], [206, 128, 4]],

    places: {
      relic: [20, 19], resources: [[12, 169], [98, 159], [232, 121]], lore: [[100, 11], [10, 159]],
      puzzle: [150, 19], stranger: [38, 29], supplies: [90, 169], foes: [[60, 123], [172, 153]], boss: [208, 21],
    },

    creatures: [
      { foe: 0, glyph: 'shade', at: [[18, 101, 167], [30, 113, 167], [46, 129, 168], [28, 139, 168], [64, 141, 168], [84, 119, 169], [88, 145, 169]] },
      { foe: 1, glyph: 'shade', at: [[30, 69, 170], [24, 35, 170], [68, 57, 170], [82, 39, 170], [36, 21, 171], [70, 19, 171], [96, 67, 171]] },
      { foe: 2, glyph: 'shade', at: [[130, 147, 171], [146, 163, 172], [164, 155, 172], [188, 149, 173], [224, 143, 173], [216, 107, 173], [184, 97, 172]] },
      { foe: 3, glyph: 'shade', at: [[140, 65, 173], [152, 53, 173], [172, 33, 174], [182, 75, 174], [174, 15, 174], [230, 63, 174]] },
    ],

    camps: [
      { id: 'camp-door', at: [10, 81], name: "Un feu derrière un paravent" },
      { id: 'camp-bridge', at: [100, 94], name: "La cabane sans porte" },
      { id: 'camp-square', at: [188, 53], name: "La lanterne sous la côte" },
    ],
    chests: [
      { id: 'chest-keys', at: [14, 167], name: "Un panier de clés sans serrure", loot: { tonic: 2 }, gold: 194 },
      { id: 'chest-letters', at: [96, 169], name: "Un sac de lettres envolées", loot: { elixir: 1 }, gold: 204 },
      { id: 'chest-stocking', at: [100, 29], name: "Un bas de laine sans nœud", loot: { elixir: 1 }, gold: 212 },
      { id: 'chest-bolts', at: [230, 167], name: "Une caisse de verrous neufs", loot: { tonic: 2 }, gold: 188 },
      { id: 'chest-lids', at: [232, 83], name: "Une boîte de couvercles dépareillés", loot: { elixir: 1 }, gold: 220 },
      { id: 'chest-trunk', at: [124, 7], name: "Une malle à double tour, ouverte", loot: { elixir: 1 }, gold: 228 },
    ],
    signs: [
      { id: 'sign-door', at: [9, 91], name: "Une pancarte, à l'entrée", text: ["\"BIENVENUE. ENTREZ SANS FRAPPER.\"", "Dessous, à la craie : \"De toute façon.\""] },
      { id: 'back-keys', at: [57, 49], name: "Le tableau des clés", text: ["Un tableau de bois, cent crochets, et cent clés bien rangées, chacune avec son nom.", "Un mot d'Eusèbe : \"Servez-vous. Elles n'ouvrent que ce qui est ouvert.\""] },
      { id: 'back-oven', at: [78, 151], name: "Le four d'Honorin", text: ["Un four de brique en plein air. Sa porte de fer bat doucement, comme une bouche.", "Une fournée de pains pâles. Un seul a une croûte, d'un seul côté : il était contre le mur."] },
      { id: 'back-jars', at: [36, 127], name: "L'étagère aux confitures", text: ["Des bocaux sans couvercle, rangés par année. Tous moisis, sauf ceux qu'on a mangés.", "Sur le dernier : \"Prunes. Pour quand Flore rentre.\" On l'a refait chaque été, cinq fois."] },
      { id: 'sign-bridge', at: [104, 81], name: "Un panneau devant le pont", text: ["\"PASSAGE ENCOMBRÉ. Portes dégondées du canton.\"", "Dessous : \"Elles ne servaient plus. On ne savait pas où les mettre.\""] },
      { id: 'mark-knocker', at: [132, 167], name: "La borne du vieux chemin", text: ["Sur la borne, un heurtoir de cuivre en forme de main, posé bien droit, avec ses vis à côté.", "Il est neuf sous le vert-de-gris. Quelqu'un l'a acheté pour une porte, et ne l'a pas vissé."] },
      { id: 'mark-map', at: [220, 167], name: "Une carte clouée à un volet", text: ["Une carte du canton dessinée à la main, avec grand soin, les courbes des collines et tout.", "Une seule maison est coloriée, en bleu. Dans un coin, tout petit : \"F. Deuxième année.\""] },
      { id: 'mark-step', at: [226, 95], name: "Des pas dans l'argile", text: ["Deux pas dans l'argile durcie, petite pointure, tournés vers le bourg.", "Puis deux autres, par-dessus, tournés dans l'autre sens."] },
      { id: 'sign-threshold', at: [204, 55], name: "Un écriteau au pied de la côte", text: ["\"MAISON OUVERTE. Inutile de frapper.\"", "Une autre main, qui a appuyé à crever le bois : \"Si. Utile.\""] },
    ],
    people: [
      { id: 'folk-thecle', at: [104, 93], name: "Thècle, passeuse", text: "Ma barque a une trappe au fond, pour le poisson. Elle ne ferme plus. Je suis passeuse à pied, maintenant, quand le pont le veut bien." },
      { id: 'folk-maur', at: [24, 79], name: "Maur, colporteur", text: "Je vendais des boutons. Les boutonnières s'ouvrent toutes seules. Je suis passé aux ceintures, et les boucles aussi." },
      { id: 'folk-peroline', at: [58, 97], name: "Péroline, balayeuse", text: "Je balaie ce qui entre. Ce qui entre ressort. Je balaie la même feuille depuis mardi, on s'est attachées." },
      { id: 'folk-eloi', at: [48, 61], name: "Eloi, apiculteur", text: "Les ruches bâillent, les abeilles vont et viennent. Elles ne savent plus où elles habitent. Moi non plus, des fois." },
      { id: 'folk-jeannot', at: [72, 133], name: "Jeannot, horloger", text: "Le coucou ne rentre plus. Il est dehors depuis cinq ans à crier l'heure. Il est à bout, et moi aussi." },
      { id: 'folk-sidoine', at: [46, 13], name: "Sidoine, meunier", text: "Ma vanne ne ferme plus, le moulin tourne jour et nuit. Je n'ai jamais eu autant de farine, ni aussi peu dormi." },
      { id: 'folk-zenobie', at: [156, 119], name: "Zénobie, institutrice", text: "La porte de la classe bâille. Aucun élève ne sort. Ils disent que ce n'est pas drôle de partir quand personne ne vous retient." },
      { id: 'folk-aubry', at: [200, 147], name: "Aubry, berger", text: "La barrière du parc ne ferme pas. J'ai quarante moutons quelque part. Ils reviennent le soir, par amitié." },
      { id: 'folk-basilide', at: [142, 55], name: "Basilide, veilleur de nuit", text: "Je fais ma ronde. Je vérifie que tout est bien ouvert. Ça l'est. Je continue, c'est mon métier." },
      { id: 'folk-together', at: [200, 33], name: "Romane et Flore, sur la route", text: "\"Tu as mis un heurtoir.\" \"C'est le tien.\" Elles descendent vers le bourg sans se toucher, puis en se touchant.", after: { finished: ['seuil.turn'] } },
      { id: 'folk-little', at: [206, 17], name: "Une petite porte", text: "Haute comme un chat, elle vous suit en grinçant. Elle voudrait qu'on frappe. Vous frappez du bout du doigt. Elle est très émue.", after: { slain: ['seuil.keep.foe'] } },
    ],
    lights: [[208, 31], [196, 23], [224, 23], [52, 45], [150, 129]],

    barrier: { id: 'doorwall', y: 42, from: 202, to: 213, skin: 'doors', name: "Le mur de portes", text: ["Des portes serrées d'un mur à l'autre, toutes entrouvertes. On ne peut ni les ouvrir davantage ni les fermer.", "Il faudrait savoir ce qui a été demandé. Derrière, dans la pièce de la côte, quelqu'un a laissé une chandelle allumée."] },
    passes: [{ id: 'bridge', x: 112, from: 81, to: 93, after: 'lair.boss', skin: 'crossing', name: "Le pont encombré", text: ["\"PASSAGE ENCOMBRÉ. Le vent empile tout ici.\"", "Les portes du canton tiennent le pont. À la Maison aux cent portes, au Marché, quelque chose souffle sans arrêt."] }],
  },

  errands: [
    {
      id: 'seuil.chapter1', chapter: 1, share: 'chapter', town: 'seuil.town', giver: 'seuil.town.folk0', name: "Rien à fermer",
      offer: ["Romane tire son châle sans quitter la route des yeux.", "\"Vous voulez voir ce que c'est ? Allez au tableau d'Eusèbe, au four d'Honorin et à mon étagère de confitures. Regardez bien : rien n'y ferme.\"", "\"Moi, je reste. Des fois que quelqu'un passe.\""],
      reminder: "Trois choses à voir à l'ouest de la rivière : le tableau des clés, le four d'Honorin et l'étagère aux confitures.",
      complete: ["Vous dites les cent clés, chacune avec son nom. Romane hoche la tête. \"Eusèbe les astique le dimanche.\"", "Vous dites le pain qui n'a de croûte que d'un côté. \"Celui qui était contre le mur. Il a eu un moment à lui.\"", "Vous dites le bocal de prunes. Elle ne répond pas tout de suite. \"Elle les aimait fermes, dit-elle. Il faudrait que je les cuise moins, cet été.\""],
      after: "Romane a remis un couvercle sur un bocal. Il a sauté. Elle l'a remis.",
      needs: [
        { kind: 'event', event: 'read:seuil.back-keys', label: "Tableau des clés regardé" },
        { kind: 'event', event: 'read:seuil.back-oven', label: "Four d'Honorin regardé" },
        { kind: 'event', event: 'read:seuil.back-jars', label: "Étagère aux confitures regardée" },
      ],
      reward: { gold: 300, xp: 20, item: 'tonic', count: 2 },
    },
    {
      id: 'seuil.chapter2', chapter: 2, share: 'chapter', requires: ['seuil.chapter1'], town: 'seuil.wild', giver: 'seuil.folk-thecle', name: "Le billet jamais envoyé",
      offer: ["Thècle, les jupes retroussées, regarde le pont encombré.", "\"Tout ce que le vent décroche finit là. À la Maison aux cent portes, au Marché, quelque chose souffle sans arrêt.\"", "\"On dit que Romane y a porté des papiers, le lendemain de ce soir-là. Lisez-les-moi, et faites taire le vent.\""],
      reminder: "La Maison aux cent portes est au Marché sans couvercles, à l'ouest de la rivière. Lire le billet de Romane et abattre le Grand Courant d'air.",
      complete: ["Le vent tombe d'un coup. Les portes glissent l'une après l'autre dans la rivière et s'en vont à plat, très dignes.", "\"Et les papiers ?\" Vous les dites. \"Flore. Pour l'école, c'est oui. Il me fallait une nuit. Reviens chercher ton oui.\"", "Thècle s'assoit au bord du pont. \"Elle a dit oui\", répète-t-elle. \"Le lendemain matin. À une porte ouverte.\""],
      after: "Le pont est libre. Une seule porte est restée coincée sous une arche : elle claque quand elle veut.",
      needs: [{ kind: 'event', event: 'read:seuil.lair.billet', label: "Billet de Romane déplié" }, { kind: 'defeated', id: 'seuil.lair.boss', label: "Grand Courant d'air abattu" }],
      reward: { gold: 320, xp: 20, item: 'seuil.material', count: 3 },
    },
    {
      id: 'seuil.chapter3', chapter: 3, share: 'chapter', requires: ['seuil.chapter2'], town: 'seuil.hamlet', giver: 'seuil.hamlet.folk0', name: "Ce qu'on a laissé",
      offer: ["Pernelle plie un drap contre le vent, avec les dents.", "\"Il y a des choses, au Bois aux volets, qui ne sont à personne d'ici. Je lave tout ce qui traîne : je sais ce qui est à qui.\"", "\"Une borne, une carte, des pas. Allez voir, et dites-moi si je me raconte des histoires.\""],
      reminder: "Au Bois aux volets : la borne du vieux chemin, la carte clouée à un volet et les pas dans l'argile.",
      complete: ["Vous dites le heurtoir en forme de main. Pernelle lâche un coin du drap. \"Acheté à la ville. Ici on n'en fait pas.\"", "La carte, la maison bleue, \"F. Deuxième année\". \"Elle y est donc allée, à son école. Elle y est allée quand même.\"", "Les pas dans un sens, puis dans l'autre. Pernelle ne plie plus rien. \"Elle est venue\", dit-elle tout bas. \"Elle est venue, et elle est repartie.\""],
      after: "Pernelle a mis la carte à l'abri, sous une pierre, à l'intérieur.",
      needs: [
        { kind: 'event', event: 'read:seuil.mark-knocker', label: "Borne regardée" },
        { kind: 'event', event: 'read:seuil.mark-map', label: "Carte regardée" },
        { kind: 'event', event: 'read:seuil.mark-step', label: "Pas regardés" },
      ],
      reward: { gold: 340, xp: 20, item: 'elixir', count: 1 },
    },
    {
      id: 'seuil.chapter4', chapter: 4, share: 'chapter', requires: ['seuil.chapter3'], town: 'seuil.hamlet', giver: 'seuil.hamlet.folk1', name: "La main levée",
      offer: ["Josselin pose sa sacoche et regarde ses souliers.", "\"Un soir de décembre. Je finissais ma tournée. Une jeune femme devant la porte bleue. Elle a levé la main pour frapper. Il n'y avait rien sous sa main.\"", "\"La porte était grande ouverte, la mère dormait dans son fauteuil. La petite est restée la main en l'air. Puis elle a dit : je n'ai pas le droit. Et moi je n'ai rien dit.\"", "\"Le claquement de ce soir-là tourne encore, à la Cave du Bois aux volets. Tant qu'il tourne, rien ne fermera. Allez l'arrêter.\""],
      reminder: "La Cave aux claquements s'ouvre au Bois aux volets. Lire les derniers mots et arrêter le Claquement.",
      complete: ["Vous dites les derniers mots : \"Tu n'as qu'à la fermer, ta porte.\" Josselin ferme les yeux.", "\"La mère n'a rien répondu, dit-il. Elle a fermé la bouche, toute la nuit. C'est ça qu'elle n'a pas pu garder fermé après.\"", "Il prend le billet de Romane, qui ne se décachette plus. \"Une lettre qui reste fermée\", dit-il, et il lace ses souliers."],
      after: "Josselin est parti porter une lettre à dix jours d'ici. Sa tournée attendra : elle a l'habitude.",
      needs: [{ kind: 'event', event: 'read:seuil.lair2.mots', label: "Derniers mots lus" }, { kind: 'defeated', id: 'seuil.lair2.boss', label: "Claquement arrêté" }],
      reward: { gold: 360, xp: 20, item: 'elixir', count: 2 },
    },
    {
      id: 'seuil.turn', requires: ['seuil.chapter4'], town: 'seuil.town', giver: 'seuil.town.folk0', name: "Frapper avant d'entrer",
      offer: ["Romane a quitté sa chaise. Elle tient le heurtoir de cuivre dans son tablier.", "\"Je voulais qu'elle trouve la porte ouverte. Elle cherchait où frapper.\"", "\"Il me faut une porte qui ferme. La Grande, sur la côte, les tient toutes ouvertes. Faites-la céder. Moi, j'attendrai derrière.\""],
      reminder: "La Grande Porte est sur la côte, au nord-est, derrière le mur de portes. Il faut la vaincre.",
      complete: ["Au soir, Eusèbe remet la porte bleue sur ses gonds. Armel visse le heurtoir. Romane la ferme elle-même, la serrure fait son petit bruit, et elle en a le souffle coupé.", "Elle s'assoit derrière. Elle attend. La soupe reste chaude, pour la première fois depuis cinq ans, et cela suffit à la faire pleurer.", "Un soir, bien après la soupe, on frappe trois coups. Romane les écoute jusqu'au dernier, la joue contre le bois, avant d'ouvrir."],
      after: "La porte bleue est fermée. De temps en temps on y frappe, et c'est chaque fois quelque chose.",
      needs: [{ kind: 'defeated', id: 'seuil.keep.foe', label: "Grande Porte vaincue" }],
      reward: { gold: 330, xp: 20, item: 'elixir', count: 1 },
    },
    {
      id: 'seuil.depths', town: 'seuil.town', giver: 'seuil.town.folk1', name: "La cave aux choses fermées",
      offer: ["Honorin désigne la porte du four avec sa pelle, sans la regarder.", "\"Sous la mairie, on a descendu tout ce qui fermait encore la première année : des huîtres, des tabatières, une valise.\"", "\"Allez voir s'il reste quelque chose de fermé. N'importe quoi. Que je sache si c'est encore possible.\""],
      reminder: "Terminer une expédition dans les profondeurs d'Entrez-Donc.",
      complete: ["\"Alors ?\" Vous dites que tout au fond, vous avez vu une huître, bien close.", "Honorin pose sa pelle. \"Close\", dit-il. \"Tout à fait ?\" Tout à fait.", "Il va le dire à son four."],
      after: "Honorin parle à son four à mi-voix, avec patience, d'une huître qu'il connaît.",
      needs: [{ kind: 'event', event: 'rift:seuil', label: "Expédition d'Entrez-Donc terminée" }],
      reward: { gold: 282, xp: 20, item: 'seuil.material', count: 2 },
    },
    {
      id: 'seuil.doors', town: 'seuil.wild', giver: 'seuil.folk-peroline', name: "Les portes en goguette",
      offer: ["Péroline tient son balai en travers.", "\"Des portes se promènent dans les Prés. Elles cherchent un mur. Quand elles n'en trouvent pas, elles se rabattent sur les gens.\"", "\"Trois grandes. Couchez-les-moi.\""],
      reminder: "Trois portes en goguette dans les Prés aux portes seules.",
      complete: ["\"Couchées ?\" À plat.", "Péroline passe le balai dessus, par politesse.", "\"Elles dorment mieux comme ça\", dit-elle. \"Debout sans mur, ça ne sert à rien d'être une porte.\""],
      after: "Péroline balaie autour des portes couchées, sans les réveiller.",
      needs: [{ kind: 'slain', ids: ['seuil.roam0-1', 'seuil.roam0-2', 'seuil.roam0-3'], label: "Portes couchées" }],
      reward: { gold: 266, xp: 20, item: 'tonic', count: 3 },
    },
    {
      id: 'seuil.gusts', town: 'seuil.wild', giver: 'seuil.folk-maur', name: "Les courants d'air habillés",
      offer: ["Maur tient son chapeau à deux mains.", "\"Au Marché, les courants d'air se sont mis à porter des rideaux. Ils se prennent pour quelqu'un.\"", "\"Arrêtez-en trois avant qu'ils ne se mettent à porter des pantalons.\""],
      reminder: "Trois courants d'air au Marché sans couvercles, à l'ouest.",
      complete: ["\"Tombés ?\" Tombés, avec les rideaux.", "Maur en ramasse un et le plie. Il est à sa voisine.", "\"Elle va être contente. C'est celui de son lit.\""],
      after: "Maur rend les rideaux maison par maison, et reste prendre le café.",
      needs: [{ kind: 'slain', ids: ['seuil.roam1-1', 'seuil.roam1-2', 'seuil.roam1-3'], label: "Courants d'air arrêtés" }],
      reward: { gold: 280, xp: 20, item: 'elixir', count: 1 },
    },
    {
      id: 'seuil.letters', town: 'seuil.wild', giver: 'seuil.folk-zenobie', name: "Les rédactions envolées",
      offer: ["Zénobie regarde le ciel, où passent des papiers.", "\"Les rédactions de mes élèves se sont envolées avec tout le courrier du canton. On a tout ramassé dans un sac, au sud des Prés.\"", "\"Rapportez-le. Il y a dedans une poésie que je veux relire.\""],
      reminder: "Le sac de lettres envolées est au sud des Prés aux portes seules, près du bout du chemin.",
      complete: ["Zénobie feuillette, s'arrête, relit.", "\"La voilà. C'est sur une porte. Il l'a écrite avant, quand il y en avait.\"", "Elle la lit deux fois et la garde à la main, faute d'une poche qui ferme."],
      after: "Zénobie lit la poésie à la classe chaque vendredi. La porte bâille, personne ne sort.",
      needs: [{ kind: 'looted', id: 'seuil.chest-letters', label: "Sac de lettres rapporté" }],
      reward: { gold: 274, xp: 20 },
    },
    {
      id: 'seuil.hinges', town: 'seuil.wild', giver: 'seuil.folk-aubry', name: "Une barrière pour Aubry",
      offer: ["Aubry compte sur ses doigts et s'arrête à trente-neuf.", "\"Le jour où ça refermera, il me faudra une barrière prête. La mienne s'est usée à battre.\"", "\"Apportez-moi quatre gonds tordus. Je les redresserai à la veillée.\""],
      reminder: "Quatre Gonds tordus : au bout des petits chemins, et sur les créatures.",
      complete: ["Aubry redresse le premier gond sur son genou, puis les trois autres.", "Il pose la barrière contre un piquet et la regarde longtemps.", "\"Elle n'a pas encore fermé\", dit-il. \"Mais on voit qu'elle en a envie.\""],
      after: "Aubry dort à côté de sa barrière, pour être là quand elle fermera.",
      needs: [{ kind: 'item', item: 'seuil.material', count: 4, take: true, label: "Quatre Gonds tordus" }],
      reward: { gold: 346, xp: 20 },
    },
  ],
};
