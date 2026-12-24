// The second dungeon of le Delta d'Encre: an inkwell with a bottom. One flame for
// three lamps, blue, red and gold, and each one shows its own way through the ink.
// What they show, read together, is the last sentence.
const lamp = (id, drives, at, name, tint, text) => ({ id, kind: 'flame', group: 'lampes', ...(drives ? { drives } : {}), skin: 'brazier', at, name, tint, text });
const blue = ["La flamme saute, bleue. L'encre bleue se retire des murs ; les autres reviennent."], red = ["La flamme saute, rouge. L'encre rouge recule ; les autres reviennent."], gold = ["La flamme saute, et devient de l'or. Au sud, une encre lourde s'écarte."];
const bubble = (id, at, to, text) => ({ id, at, to, skin: 'bubble', name: "Une bulle qui remonte", tint: [0.7, 0.75, 1], text });
const word = (id, at, name, tint, text) => ({ id, group: 'phrase', skin: 'book', at, name, tint, text, done: ["Vous avez les trois morceaux de la phrase. En bas, un pupitre attend la fin."] });
const wrong = ["L'encre frémit. \"Non. Relisez les trois morceaux.\"", "Ce n'est ni un adieu, ni un mariage."];
export default {
  part: 'lair2',
  name: "L'Encrier sans fond", subtitle: "Il y en a un, mais il faut le mériter", walls: 'rock', floor: 'stonefloor',
  door: [150, 96], size: [104, 102], out: [52, 5], entry: [52, 9], exit: [40, 90],
  sign: { name: "Un bouchon de liège", text: ["Un bouchon grand comme une table est posé à côté du trou.", "\"Refermer après usage. Ça sèche.\"", "Une main plus jeune : \"Cyprien est dessous. Ne refermez pas !\""] },
  tone: { wall: [58, 58, 92], rock: [48, 48, 80], paving: [84, 84, 118], water: [10, 10, 24] }, light: [0.9, 1, 2],
  rooms: [
    { name: "Le Goulot", shape: { round: [52, 11, 15, 8] } },
    { name: "La Nappe haute", shape: { round: [52, 35, 20, 11] } },
    { name: "La Crique des mots doux", shape: { round: [17, 35, 13, 10] } },
    { name: "La Crique des injures", shape: { round: [87, 35, 13, 10] } },
    { name: "La Nappe basse", shape: { round: [52, 64, 19, 10] } },
    { name: "Le Lit de la plume", shape: { round: [17, 65, 13, 10] } },
    { name: "La Grotte du relieur", shape: { round: [87, 65, 13, 10] } },
    { name: "Le Fond", shape: { round: [52, 89, 17, 9] }, floor: 'page' },
  ],
  halls: [{ points: [[52, 18], [52, 25]], width: 1.6 }, { points: [[29, 35], [33, 35]], width: 1.6 }, { points: [[71, 35], [75, 35]], width: 1.6 }, { points: [[52, 45], [52, 55]], width: 1.6 }, { points: [[29, 65], [34, 65]], width: 1.6 }, { points: [[70, 65], [75, 65]], width: 1.6 }, { points: [[52, 73], [52, 81]], width: 1.6 }],
  floors: [{ color: 'linen', at: [{ round: [52, 89, 6, 4], even: true }] }],
  pools: [{ at: [{ round: [12, 30, 3, 2] }, { round: [93, 30, 3, 2] }, { round: [40, 30, 3, 2] }, { round: [64, 41, 3, 2] }, { round: [41, 68, 3, 2] }, { round: [64, 60, 3, 2] }, { round: [11, 70, 3, 2] }, { round: [94, 70, 3, 2] }] }],
  runners: [[[52, 6], [52, 30]], [[52, 40], [52, 58]], [[52, 70], [52, 84]]],
  monuments: [
    { model: 'inkwell', blocks: [2, 2], wide: 2.2, tall: 2.2, even: true, at: [[42, 9], [64, 13], [58, 42], [44, 60]] },
    { model: 'quill', wide: 1, tall: 6, at: [[10, 63], [15, 72], [23, 60], [38, 38], [65, 30], [42, 93], [63, 86]] },
    { model: 'books', blocks: [2, 2], wide: 2, tall: 2.4, even: true, at: [[80, 60], [91, 60], [94, 65], [82, 71]] },
    { model: 'letter', blocks: [2, 1], wide: 2, tall: 2.4, at: [[10, 37], [22, 29], [92, 40], [82, 29], [61, 7]] },
    { model: 'crystal', paint: 'crystal', wide: 0.9, tall: 1.8, at: [[44, 14], [66, 37], [38, 31], [60, 70], [24, 40], [80, 41], [40, 86]] },
  ],
  torches: [[42, 13], [62, 9], [44, 27], [60, 27], [36, 35], [68, 35], [46, 43], [12, 41], [20, 28], [84, 42], [90, 28], [44, 71], [60, 57], [22, 72], [12, 60], [82, 74], [90, 58], [42, 84], [62, 94]],

  passages: [
    bubble('bulle-ouest', [8, 34], [48, 34], "Une bulle se décolle du mur et vous avale. Dedans, ça sent la lettre d'amour, celle qu'on n'envoie pas."),
    bubble('bulle-est', [96, 34], [56, 34], "La bulle tremble, jure comme un charretier, et vous dépose à l'étage du milieu."),
    bubble('bulle-plume', [8, 66], [47, 63], "Une bulle ronde, un peu grave. Elle éclate avec beaucoup de tact."),
    bubble('bulle-relieur', [97, 67], [57, 66], "La bulle a des coutures. Quelqu'un l'a réparée."),
    bubble('bulle-haut', [66, 65], [52, 27], "Vous remontez un étage, les genoux dans le menton. En bas, une lampe s'éloigne."),
  ],
  devices: [
    lamp('bleue', null, [44, 36], "Une lampe à verre bleu", [0.4, 0.6, 1], blue), lamp('rouge', null, [60, 36], "Une lampe à verre rouge", [1, 0.35, 0.35], red),
    lamp('doree', null, [90, 36], "Une lampe à verre d'or", [1, 0.8, 0.35], gold),
    lamp('bleue-bas', 'bleue', [46, 66], "Une lampe à verre bleu", [0.4, 0.6, 1], blue), lamp('rouge-bas', 'rouge', [58, 63], "Une lampe à verre rouge", [1, 0.35, 0.35], red), lamp('doree-bas', 'doree', [54, 69], "Une lampe à verre d'or", [1, 0.8, 0.35], gold),
    word('mot-bleu', [15, 33], "Une phrase à l'encre bleue", [0.4, 0.6, 1], ["Sous la lumière bleue, un mot tremble puis se tient : \"Ce n'est pas un adieu...\""]),
    word('mot-rouge', [85, 67], "Une phrase à l'encre rouge", [1, 0.4, 0.4], ["Sous la lumière rouge, on lit : \"...ni même un mariage...\""]),
    word('mot-pale', [15, 66], "Une phrase très pâle", [0.9, 0.9, 1], ["Presque rien. Vous penchez la tête : \"...c'est une porte qu'on ne claque pas.\""]),
    { id: 'pupitre', kind: 'riddle', skin: 'stele', at: [49, 72], name: "Le dernier pupitre", options: ["Adieu", "À suivre", "Ils furent heureux"], answer: 1, text: ["Le pupitre porte une ligne vide, très propre, et une plume qui attend.", "\"Quel est le dernier mot, si ce n'est pas la fin ?\""], wrong },
    { id: 'eponge', skin: 'conch', weakens: true, at: [84, 32], name: "Une éponge de mer", tint: [0.95, 0.75, 0.5], text: ["Vous la pressez au-dessus du vide. Elle boit, elle gonfle, elle soupire.", "Tout en bas, quelque chose de rond a un peu rétréci."] },
  ],
  gates: [
    { id: 'encre-bleue', box: [31, 33, 1, 5], skin: 'ink', name: "Un mur d'encre bleue", when: { set: { bleue: true } }, text: ["L'encre est bleue, épaisse, et elle ronronne.", "Elle ne s'écarte que devant sa propre couleur."] },
    { id: 'encre-rouge', box: [73, 33, 1, 5], skin: 'ink', name: "Un mur d'encre rouge", when: { set: { rouge: true } }, text: ["L'encre est rouge, et elle a l'air de mauvaise humeur.", "Elle ne s'écarte que devant sa propre couleur."] },
    { id: 'encre-doree', box: [50, 49, 5, 1], skin: 'ink', name: "Un mur d'encre lourde", when: { set: { doree: true } }, text: ["Une encre noire, pailletée d'or, lourde comme un secret.", "Il faudrait une lampe d'or. Les gens fâchés cachent toujours leurs trésors."] },
    { id: 'encre-plume', box: [32, 63, 1, 5], skin: 'ink', name: "Un mur d'encre bleue", when: { set: { bleue: true } }, text: ["De l'encre bleue. Vous connaissez le principe."] },
    { id: 'encre-relieur', box: [72, 63, 1, 5], skin: 'ink', name: "Un mur d'encre rouge", when: { set: { rouge: true } }, text: ["De l'encre rouge. Elle vous reconnaît, et elle n'est pas contente."] },
    { id: 'fond', box: [50, 77, 5, 1], skin: 'veil', name: "La dernière ligne", when: { done: ['mot-bleu', 'mot-rouge', 'mot-pale', 'pupitre'], slain: ['warden'] }, text: ["Une ligne blanche, vide, en travers du passage.", "Trois morceaux de phrase, un pupitre, et le Plongeur, qui garde la plume : après, seulement, le fond."] },
  ],
  foes: [[52, 21, 2], [47, 40, 2], [62, 33, 3], [20, 39, 3, 1], [18, 28, 2, 1], [82, 37, 3, 1], [91, 32, 2, 1], [52, 53, 2], [58, 59, 3, 1], [40, 63, 2, 1], [21, 62, 3, 1], [14, 61, 2, 1], [88, 71, 3, 1]],
  warden: { name: "Le Plongeur", at: [22, 67], pattern: ['attack', 'drain', 'erase', 'heavy'], look: { body: 'octopus', tall: 2.8, tint: '#2c4a6a', glow: '#ffe0a0', light: [0.7, 1.1, 1.9], emitter: 'spark' },
    bestiary: ["Il est descendu chercher un mot. Il a oublié lequel, puis pourquoi, puis de remonter.", "Il boit la braise avant d'effacer vos effets, puis frappe lourd. Gardez au dernier temps.", "Lumiere"] },
  boss: { name: "Le Point final", at: [52, 90], art: 'leech', pattern: ['attack', 'erase', 'heavy', 'erase', 'mend'], rage: ['heavy', 'attack', 'heavy', 'erase'],
    look: { body: 'blot', tall: 3.8, tint: '#16162c', glow: '#f0f0ff', hover: 0.2, light: [1.4, 1.5, 2.6], emitter: 'spark' },
    bestiary: ["Rond, noir, sans rancune. Il a terminé onze mille phrases et n'en a commencé aucune.", "Il se reforme au cinquième temps ; à mi-vie il frappe lourd un temps sur deux.", "Une majuscule"],
    fall: ["Le Point final devient tout petit. Il roule jusqu'à vos pieds, et il attend, comme un chien qui a fini de jouer.", "Vous le ramassez. Autour de vous, l'encre s'arrête de couler. Elle a l'air soulagée."] },
  prize: { slot: 'armor', name: "Cuir pleine peau, dos à cinq nerfs", text: "Relié main. On ne vous ouvre plus par hasard.", trait: { firm: 1, regen: 0.012 } },
  chests: [
    { id: 'coffre-relieur', at: [90, 72], name: "Le cartable du relieur", loot: { elixir: 1 }, material: 3, gold: 116 },
    { id: 'coffre-doux', at: [20, 32], name: "Un paquet de lettres", loot: { tonic: 3 }, gold: 88 },
    { id: 'coffre-injures', at: [94, 38], name: "Une tirelire à gros mots", loot: { elixir: 1 }, gold: 124 },
  ],
  keepsakes: [{ id: 'chapitre', at: [12, 34], name: "Un début de chapitre", text: ["\"Chapitre un. Hector\". Le reste de la page est blanc, mais d'un blanc de bonne qualité.", "Au dos, au crayon : \"Lui, je n'ai pas su quoi lui faire faire. Il avait l'air de vouloir partir.\""] }],
  camps: [{ id: 'feu-goulot', at: [48, 8], name: "Une bougie sur le goulot", text: "La cire a coulé jusqu'en bas. On pourrait s'y asseoir, et d'ailleurs, vous y dormez." }, { id: 'feu-nappe', at: [48, 58], name: "Un feu bleu, sans chaleur", text: "Il ne chauffe rien. Mais il écoute très bien, et ça revient presque au même." }],
  signs: [
    { id: 'lampes', at: [56, 11], name: "La consigne des lampes", text: ["\"Une seule flamme pour trois lampes. L'allumer ici, c'est l'éteindre là-bas.\"", "\"Chaque encre recule devant sa couleur. Si vous êtes perdu, prenez une bulle. Elles remontent toujours quelque part.\""] },
    { id: 'plume', at: [25, 63], name: "Une ardoise de plongée", text: ["\"Jour 1 : je cherche le mot. Jour 9 : quel mot ? Jour 40 : j'ai huit bras, maintenant. C'est pratique.\""] },
  ],
  quest: {
    place: 'hamlet', giver: 'folk2', name: "Le premier chapitre d'Hector",
    offer: ["\"Hector prit son courage à deux mains\", dit Hector. Il a les mains dans les poches.", "\"Je n'ai pas de début. Tout le monde en a un, ici, même tout petit. Cyprien dit qu'il y a des chapitres perdus dans l'Encrier sans fond, sous les Marges, du côté des mots doux.\"", "\"Hector ajouta que ce n'était pas gravé.\" C'est gravé."],
    reminder: "L'Encrier sans fond s'ouvre à l'est des Marges. Le chapitre est sûrement dans la Crique des mots doux.",
    needs: [{ take: 'chapitre', label: "Début de chapitre retrouvé" }],
    complete: ["Hector lit la ligne. Une seule. Puis le dos. Il lit le dos très longtemps.", "\"'Il avait l'air de vouloir partir.' C'est vrai. C'est exactement ça. Il me connaissait.\"", "Il prend un crayon, et sous son nom, il écrit : \"partit\". Puis il gomme, et il écrit : \"partit, mais revint pour le dîner\"."],
    after: "\"Hector fit un signe de la main\", dit Hector, en faisant un signe de la main. Il a un sac à dos.",
  },
  steps: [
    { until: { done: ['mot-bleu'] }, text: "Allumer la lampe bleue, et lire ce qu'elle montre dans la Crique des mots doux, à l'ouest." },
    { until: { slain: ['warden'], done: ['mot-pale', 'mot-rouge'] }, text: "La lampe rouge ouvre l'est, ou brûle la lampe d'or ; l'or ouvre le sud. En bas, d'autres lampes : bleu pour le Plongeur, rouge pour le relieur." },
    { until: { done: ['pupitre'] }, text: "Les trois morceaux font une phrase. Donner le dernier mot au pupitre, au sud de la Nappe basse." },
    { until: { slain: ['boss'] }, text: "La dernière ligne est ouverte. Affronter le Point final." },
  ],
};
