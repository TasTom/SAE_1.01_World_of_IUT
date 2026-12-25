// The second dungeon of les À-Peu-Près: where the land keeps everything it got wrong.
// Three skies hang in it, one at a time: a square sun melts the ice, a blue moon puts
// the roots to sleep, a rain that rises puts out the fires.
const sky = (id, drives, at, name, tint, text) => ({ id, kind: 'flame', group: 'ciel', ...(drives ? { drives } : {}), skin: 'glowcap', at, name, tint, text });
const bubble = (id, at, to, text) => ({ id, at, to, skin: 'bubble', name: "Une bulle d'essai", tint: [0.7, 0.95, 1], text });
const label = (id, at, name, tint, text) => ({ id, group: 'cartons', skin: 'book', at, name, tint, text, done: ["Trois cartons sont remplis. Au nord, une vieille porte de terre se souvient qu'elle est une porte."] });
const sun = ["Le soleil carré s'allume. Il fait des ombres à quatre coins.", "Au sud-est, quelque chose goutte."], moon = ["La lune bleue monte d'un cran. On entend bâiller des racines.", "Au nord-ouest, un passage s'endort."], rain = ["La pluie monte. Elle part du sol, bien droite, et mouille le plafond.", "Au nord-est, des flammes font : pschht."];
export default {
  part: 'lair2',
  name: "La Réserve des essais", subtitle: "Elle n'a rien jeté", walls: 'rock', floor: 'path',
  door: [160, 81], size: [112, 88], out: [55, 82], entry: [55, 79], exit: [70, 13],
  sign: { name: "Une pancarte à l'envers", text: ["\"NE PAS REGARDER. PAS FINI.\"", "Puis, d'une autre écriture, plus ronde, la même mais plus vieille : \"Bon. Vous pouvez regarder.\"", "L'escalier descend. Il y a une marche en trop, et elle est rembourrée."] },
  tone: { wall: [176, 142, 158], rock: [160, 126, 146], paving: [206, 178, 166], wood: [172, 122, 108] }, light: [1.9, 1.5, 1.4],
  rooms: [
    { name: "La Descente", shape: [44, 68, 23, 15], floor: 'path' },
    { name: "Le Rond des brouillons", shape: { round: [55, 46, 18, 13] }, floor: 'cloth3' },
    { name: "Les Soleils", shape: { round: [18, 61, 14, 10] }, floor: 'sand' },
    { name: "Les Pommes carrées", shape: { round: [18, 25, 14, 11] }, floor: 'moss' },
    { name: "Les Chiens, d'un à douze", shape: { round: [93, 25, 14, 11] }, floor: 'cloth4' },
    { name: "Les Lunes", shape: { round: [93, 61, 14, 10] }, floor: 'cloth2' },
    { name: "Le Premier Essai", shape: { round: [55, 14, 20, 9] }, floor: 'linen' },
  ],
  halls: [[52, 57, 7, 12], { points: [[28, 58], [42, 51]], width: 1.8 }, { points: [[28, 31], [42, 40]], width: 1.8 }, { points: [[83, 31], [69, 40]], width: 1.8 }, { points: [[83, 58], [69, 51]], width: 1.8 }, [51, 21, 9, 13]],
  floors: [{ color: 'cloth4', at: [{ round: [55, 46, 10, 7], even: true }] }, { color: 'cloth3', at: [{ round: [55, 46, 7, 4.8], even: true }] }, { color: 'cloth1', at: [{ round: [55, 13, 9, 5], even: true }] }],
  runners: [[[55, 82], [55, 60]], [[55, 32], [55, 18]]],
  monuments: [
    { model: 'wrongmoon', wide: 1.8, tall: 4.6, even: true, at: [[86, 56], [100, 57], [87, 66], [99, 66], [93, 54]] },
    { model: 'lampflower', wide: 1, tall: 3.6, even: true, at: [[45, 71], [64, 71], [45, 80], [64, 80], [43, 42], [67, 42], [43, 51], [67, 51]] },
    { model: 'straydoor', paint: 'cloth1', wide: 1.4, tall: 2.8, even: true, at: [[49, 36], [61, 36], [49, 72], [61, 72]] },
    { model: 'upturned', blocks: [3, 2], wide: 3, tall: 3.2, even: true, at: [[10, 59], [24, 67]] },
    { model: 'nostairs', blocks: [2, 2], wide: 2.4, tall: 3.4, even: true, at: [[42, 12], [69, 17], [66, 10]] },
    { model: 'petalmill', blocks: [2, 2], wide: 3.4, tall: 5, even: true, at: [[12, 20], [25, 20]] },
    { model: 'button', paint: 'cloth1', wide: 1.4, tall: 1.4, at: [[9, 27], [27, 28], [15, 32], [22, 17]] },
    { model: 'rockB', paint: 'wheat', wide: 1.2, tall: 0.9, at: [[14, 55], [24, 56], [84, 20], [101, 20], [85, 31], [102, 30], [93, 17]] },
  ],
  torches: [[46, 76], [63, 76], [53, 61], [57, 61], [40, 46], [70, 46], [55, 37], [8, 61], [18, 53], [28, 63], [8, 23], [18, 34], [27, 24], [84, 25], [93, 34], [103, 25], [84, 62], [93, 69], [103, 62], [38, 14], [72, 14], [52, 27], [58, 27]],

  passages: [
    bubble('bulle-lunes', [102, 63], [50, 49], "La bulle vous pose au centre, essaie de rebondir, n'y arrive pas, et vous salue."),
    bubble('bulle-pommes', [9, 23], [50, 43], "Vous flottez. La bulle est un peu cubique. On s'y fait."),
    bubble('bulle-chiens', [102, 23], [60, 43], "Un chien vous accompagne dans la bulle. Au milieu, il descend. C'était son arrêt."),
  ],
  devices: [
    sky('soleil', null, [18, 60], "Essai de soleil, numéro 12", [1, 0.8, 0.35], sun),
    sky('lune', null, [93, 61], "Essai de lune, numéro 4", [0.5, 0.65, 1], moon),
    sky('pluie', null, [18, 24], "Essai de pluie", [0.55, 0.9, 0.95], rain),
    label('carton-lune', [88, 60], "Un carton sans titre", [0.7, 0.75, 1], ["Une lune à moitié faite. Vous écrivez sur le carton : \"Celle-ci éclaire les chats.\"", "Elle s'allume un peu, sur le côté."]),
    label('carton-pomme', [23, 27], "Un carton sans titre", [1, 0.6, 0.55], ["Une pomme carrée. Vous écrivez : \"Ne roule pas de la table.\" C'est vrai, et c'est très pratique.", "La pomme rougit, sur ses six faces."]),
    { id: 'carton-chien', kind: 'riddle', group: 'cartons', skin: 'stele', at: [93, 23], name: "Douze chiens, et un carton",
      options: ["Au douzième. Il est parfait, et il ne bouge pas", "Au premier. Il a une patte, et il tient debout", "Au septième. Il remue la queue"], answer: 2,
      text: ["Douze essais de chien, assis en rang, du plus raté au plus juste.", "Un carton : \"LE BON\". À qui le donner ?"],
      done: ["Le septième prend le carton dans sa gueule, et le range avec ses autres trésors. Il remue tout, y compris ce qui ne se remue pas.", "Derrière vous, le douzième se lève. Il n'est pas content. Il n'a jamais été autre chose que parfait."],
      wrong: ["Le chien regarde le carton, puis vous. Il ne sait pas quoi en faire.", "Au milieu du rang, une queue s'arrête de remuer."] },
    { id: 'eponge', skin: 'lever', weakens: true, at: [87, 28], name: "Une éponge mouillée", text: ["Vous la pressez dans la rigole. L'eau file vers le nord, sous la porte.", "Quelque chose de très ancien, et de très sec, pousse un soupir."] },
  ],
  gates: [
    { id: 'glace', box: [75, 51, 1, 8], skin: 'ice', name: "Un hiver d'essai", when: { set: { soleil: true } }, text: ["Un petit hiver, serré entre deux rochers. Les flocons ont cinq branches, ou neuf.", "Un peu de soleil en viendrait à bout. Même un soleil raté."] },
    { id: 'racines', box: [35, 32, 1, 8], skin: 'roots', name: "Des racines réveillées", when: { set: { lune: true } }, text: ["Des racines qui poussent dans tous les sens, y compris le temps. Elles ne dorment que la nuit.", "Il faudrait une lune."] },
    { id: 'feux', box: [75, 32, 1, 8], skin: 'fire', name: "Des feux trop réussis", when: { set: { pluie: true } }, text: ["Ceux-là, elle les a réussis du premier coup. Elle en a eu peur, et elle les a rangés ici.", "De la pluie, dans n'importe quel sens, ferait l'affaire."] },
    { id: 'premiere', box: [51, 24, 9, 1], skin: 'slab', name: "La première porte", when: { done: ['carton-lune', 'carton-pomme', 'carton-chien'], slain: ['warden'] }, text: ["Une plaque de terre cuite, avec une bosse au milieu. C'était la première porte. Elle ne savait pas encore qu'il fallait un trou.", "Elle s'ouvre à ceux qui ont bien regardé les essais : une lune, une pomme, un chien. Et le chien parfait n'est pas d'accord."] },
  ],
  foes: [[55, 65, 2], [47, 46, 2], [63, 47, 3], [22, 58, 2, 1], [12, 64, 3, 1], [89, 64, 2, 1], [98, 59, 3, 1], [13, 28, 3, 1], [22, 21, 2, 1], [88, 21, 3, 1], [99, 28, 2, 1]],
  warden: { name: "Le Douzième Chien", at: [55, 31], pattern: ['attack', 'heavy', 'copy', 'sunder'], look: { body: 'hound', tall: 2.7, tint: '#f4ece0', glow: '#ffe8b0', light: [1.6, 1.4, 1.1], emitter: 'spark' },
    bestiary: ["Quatre pattes, une queue, un nez. Rien à redire. Personne ne l'a jamais caressé.", "Il frappe fort au deuxième temps, puis il vous copie. Gardez, et il se lèchera la patte.", "Une caresse"] },
  boss: { name: "Le Premier Essai", at: [55, 13], art: 'sentinel', pattern: ['attack', 'copy', 'drain', 'copy', 'heavy'], rage: ['copy', 'heavy', 'copy', 'gather', 'crush'],
    look: { body: 'firsttry', tall: 3.8, tint: '#d08a64', glow: '#ffe0b0', light: [1.7, 1.3, 1], emitter: 'spark' },
    bestiary: ["Un bonhomme de terre cuite, très grand, très poli. Il ressemble à quelqu'un que vous connaissez. Il a les fentes au même endroit.", "Il vous copie souvent, même en colère. Ne lui montrez pas vos techniques : montrez-lui votre garde.", "Un peu d'eau"],
    fall: ["Il s'assied. Il lève la main, comme on le lui a montré une fois, il y a trois mille ans. \"À bientôt\", dit-il.", "C'est la seule chose qu'il ait jamais entendue. Il la dit très bien."] },
  prize: { slot: 'armor', name: "Manteau du premier venu", text: "Coupé d'après quelqu'un qui repartait. Le dos est magnifique.", trait: { calm: 0.15, hp: 0.08 } },
  chests: [
    { id: 'coffre-trouvailles', at: [99, 31], name: "Le trésor du septième chien", loot: { elixir: 1 }, material: 3, gold: 152 },
    { id: 'coffre-nuages', at: [25, 63], name: "Une boîte à nuages", loot: { elixir: 1 }, gold: 144 },
    { id: 'coffre-noyaux', at: [12, 30], name: "Des noyaux carrés", loot: { tonic: 3 }, gold: 116 },
  ],
  keepsakes: [{ id: 'un', at: [26, 30], name: "Un petit bonhomme de terre", text: ["Il a trois bras, et il sourit de travers. Il est posé sur le meilleur coussin de la salle.", "Sur le carton : \"Un\". Le carton a été dépoussiéré ce matin."] }],
  camps: [{ id: 'feu-descente', at: [49, 76], name: "Un feu, essai réussi", text: "Il chauffe d'un seul côté, le vôtre. C'est une erreur. Vous la trouvez très bien." }, { id: 'feu-rond', at: [60, 52], name: "Un tas de brouillons tièdes", text: "Vous dormez sur mille dessins de vous. Dans le dernier, vous dormez." }],
  signs: [
    { id: 'ciels', at: [60, 75], name: "Un mode d'emploi du ciel", text: ["\"Soleil : fond la glace. Lune : endort les racines. Pluie : éteint les feux. Un seul à la fois, sinon ça se dispute.\"", "\"Pour revenir : les bulles.\""] },
    { id: 'page', at: [98, 26], name: "Une page d'écriture", text: ["\"Au revoir\", trois mille fois, de mieux en mieux. Les dernières lignes sont superbes.", "Tout en bas, un mot commencé : \"Bon\". Elle l'a entendu à travers une porte. Il y avait une suite. La porte s'est refermée."] },
  ],
  quest: {
    place: 'hamlet', giver: 'folk2', name: "Le numéro un",
    offer: ["Bis vous tire par la manche, très fort, puis regarde ailleurs.", "\"Moi, je suis le deuxième. Le premier, il avait un truc pas bien, alors elle a recommencé, et c'est moi. Je voudrais savoir ce qu'elle en a fait.\"", "\"Monsieur Untel dit qu'elle range tout dans la Réserve des essais, au nord-est du pli. Si on l'a jeté, vous me le dites pas. Vous dites que vous avez pas trouvé.\""],
    reminder: "La Réserve des essais s'ouvre dans l'est du Presque-Pareil, derrière le pli. Le premier bonhomme doit être du côté des pommes carrées.",
    needs: [{ take: 'un', label: "Premier bonhomme retrouvé" }],
    complete: ["Bis compte les bras. Trois. Il se compte les doigts. Onze. Il a l'air soulagé.", "\"Il était sur un coussin ?\" Vous dites oui. \"Le meilleur ?\" Vous dites oui.", "\"Alors il était pas jeté.\" Il le met dans sa poche, la tête dehors, pour qu'il voie. \"Alors on jette personne\", dit-il, et il s'en va le dire à tout le monde."],
    after: "Bis a présenté le numéro un à tout le hameau. On lui a trouvé une chaise. Elle a un accoudoir en plus.",
  },
  steps: [
    { until: { done: ['carton-lune'] }, text: "Allumer le soleil carré, au sud-ouest, pour fondre la glace, et remplir le carton des lunes, au sud-est." },
    { until: { done: ['carton-pomme'] }, text: "Allumer la lune pour endormir les racines du nord-ouest, et remplir le carton des pommes." },
    { until: { done: ['carton-chien'] }, text: "Faire monter la pluie contre les feux du nord-est, et donner le carton au bon chien." },
    { until: { slain: ['warden'] }, text: "Le Douzième Chien garde le nord du Rond. Il n'est pas d'accord." },
    { until: { slain: ['boss'] }, text: "La première porte s'est ouverte. Rencontrer le Premier Essai." },
  ],
};
