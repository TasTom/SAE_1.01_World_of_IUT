// The first dungeon of le Delta d'Encre: a printing house. One crank turns every
// roller: the odd doors when it runs, the even ones when it rests. Five letters of
// lead must be inked in the order of a word, and the word is the name of the world.
const wrong = ["Le plomb claque, l'encre recule. Tout le mot se défait.", "Il faut composer lettre après lettre, et le mot est le nom du monde."];
const lead = (id, step, at, name, text) => ({ id, kind: 'order', step, group: 'mot', skin: 'stele', at, name, tint: [0.72, 0.74, 0.92], text, wrong });
const crank = (id, drives, at) => ({ id, kind: 'toggle', ...(drives ? { drives } : {}), skin: 'wheel', at, name: "Une manivelle", tint: [0.9, 0.7, 0.4],
  text: ["Vous lancez la manivelle. D'un bout à l'autre, les rouleaux se mettent à tourner.", "Des portes s'ouvrent. D'autres, évidemment, se ferment."],
  off: ["Vous arrêtez la manivelle. Les rouleaux ralentissent, soupirent, se taisent.", "Les portes qui dormaient se réveillent ; les autres s'endorment."] });
export default {
  name: "L'Imprimerie muette", subtitle: "Elle ne tire plus que des traits", walls: 'block', floor: 'plank',
  door: [156, 131], size: [112, 78], out: [105, 38], entry: [102, 38], exit: [10, 30],
  sign: { name: "Une affiche à moitié imprimée", text: ["\"IMPRIMERIE. Livres, faire-part, proverbes. Silence demandé : les lettres dorment.\"", "Dessous, une seule ligne, en plomb usé : \"Le mot de passe est le nom du monde.\"", "Quelque chose, au fond, tourne ses pages en mâchant."] },
  tone: { wall: [134, 124, 128], rock: [92, 86, 104], paving: [150, 140, 136], wood: [126, 94, 72] }, light: [2, 1.4, 0.7],
  rooms: [
    { name: "La Remise des affiches", shape: [89, 28, 19, 20] },
    { name: "La Salle des casses", shape: [52, 26, 30, 25] },
    { name: "Le Séchoir", shape: [54, 5, 27, 14], floor: 'page' },
    { name: "La Fonderie", shape: [54, 58, 27, 14], floor: 'stonefloor' },
    { name: "L'Atelier des caractères", shape: [18, 5, 26, 14] },
    { name: "La Réserve de papier", shape: [18, 58, 26, 14], floor: 'page' },
    { name: "La Chambre des épreuves", shape: [5, 26, 36, 24], floor: 'linen' },
  ],
  halls: [[82, 36, 7, 5], [65, 19, 5, 7], [65, 51, 5, 7], [44, 10, 10, 4], [44, 63, 10, 4], [41, 36, 11, 5]],
  floors: [{ color: 'page', at: [{ round: [67, 38, 7, 5], even: true }] }, { color: 'page', at: [{ round: [20, 38, 11, 7], even: true }] }],
  runners: [[[105, 38], [76, 38]], [[58, 38], [32, 38]]],
  columns: [[57, 31], [76, 31], [57, 45], [76, 45], [10, 31], [34, 31], [10, 45], [34, 45]],
  monuments: [
    { model: 'letter', blocks: [2, 1], wide: 2, tall: 2.6, at: [[92, 31], [98, 44], [104, 31], [55, 48], [79, 28], [22, 8], [29, 16], [38, 8]] },
    { model: 'books', blocks: [2, 2], wide: 2, tall: 2.6, even: true, at: [[8, 28], [38, 28], [8, 47], [38, 47], [21, 61], [40, 70], [24, 69]] },
    { model: 'inkwell', blocks: [2, 2], wide: 2, tall: 2, even: true, at: [[57, 61], [78, 69], [60, 28], [73, 48]] },
    { model: 'leaf', blocks: [3, 1], wide: 3, tall: 1.8, at: [[58, 8], [66, 8], [74, 8], [60, 15], [72, 16]] },
    { model: 'shelf', wide: 3, tall: 2.4, blocks: [3, 1], at: [[96, 29], [102, 46], [92, 46], [34, 59], [28, 59]] },
    { model: 'barrel', wide: 1, tall: 1.1, at: [[56, 69], [57, 70], [79, 60], [90, 41]] },
  ],
  torches: [[91, 34], [91, 43], [106, 42], [66, 29], [54, 38], [80, 34], [80, 43], [62, 48], [56, 12], [79, 12], [56, 65], [79, 65], [20, 12], [42, 15], [20, 65], [42, 68], [22, 28], [22, 47], [7, 38], [39, 34], [39, 43]],

  devices: [
    crank('manivelle', null, [67, 34]), crank('manivelle-nord', 'manivelle', [58, 11]), crank('manivelle-sud', 'manivelle', [58, 65]), crank('manivelle-no', 'manivelle', [41, 7]), crank('manivelle-so', 'manivelle', [41, 60]),
    lead('k-1', 0, [55, 43], "Un K usé jusqu'à l'œil", ["Il est tout rond, tout lisse. Tout le monde commence par lui.", "Vous l'encrez. Il tousse. K."]),
    lead('a', 1, [77, 11], "Un À qui sèche", ["Il pend à une corde, la tête en bas. Vous le retournez. A."]),
    lead('v', 2, [22, 64], "Un V sous les rames", ["Il servait de cale-porte. Il se redresse, très digne. V."]),
    lead('o', 3, [21, 11], "Un O encore tiède", ["Le trou au milieu fume un peu. O."]),
    lead('k-2', 4, [77, 65], "Un K tout neuf", ["Il brille. Personne n'est jamais allé jusqu'au bout du mot. K.", "À l'ouest, l'encre du dernier trait se retire."]),
    { id: 'solvant', skin: 'lever', weakens: true, at: [35, 11], name: "Une bonbonne de solvant", text: ["Vous ouvrez le robinet. Ça sent le citron et la fin du monde.", "Dans la Chambre des épreuves, quelqu'un tousse quatorze tomes à la fois."] },
  ],
  gates: [
    { id: 'rouleau-nord', box: [65, 22, 5, 1], skin: 'gears', name: "Un rouleau de presse", when: { set: { manivelle: true } }, text: ["Un rouleau encreur, large comme le couloir. Il ne laisse passer que s'il tourne."] },
    { id: 'rouleau-sud', box: [65, 54, 5, 1], skin: 'gears', name: "Un rouleau de presse", when: { set: { manivelle: false } }, text: ["Un rouleau garni de dents. S'il tourne, il mâche. Il faudrait l'arrêter."] },
    { id: 'rouleau-no', box: [49, 10, 1, 4], skin: 'gears', name: "Un petit rouleau", when: { set: { manivelle: false } }, text: ["Celui-ci bloque quand la manivelle tourne. Une autre manivelle, au Séchoir, fait le même travail."] },
    { id: 'rouleau-so', box: [49, 63, 1, 4], skin: 'gears', name: "Un petit rouleau", when: { set: { manivelle: true } }, text: ["Celui-ci bloque quand la manivelle dort. Une autre manivelle, à la Fonderie, fait le même travail."] },
    { id: 'trait', box: [46, 36, 1, 5], skin: 'ink', name: "Le trait noir", when: { done: ['k-1', 'a', 'v', 'o', 'k-2'], slain: ['warden'] }, text: ["Un trait vertical, épais, très sûr de lui.", "Il cédera au nom du monde, composé dans l'ordre, et bon à tirer. Pour le bon à tirer, voir le Prote."] },
  ],
  foes: [[85, 38, 0], [62, 41, 1], [72, 41, 0], [67, 24, 1], [62, 12, 0, 1], [70, 13, 1, 1], [67, 56, 0], [62, 68, 1, 1], [71, 62, 0, 1], [30, 13, 1, 1], [26, 9, 0, 1], [32, 66, 1, 1], [27, 64, 0, 1]],
  warden: { name: "Le Prote", at: [73, 67], pattern: ['attack', 'erase', 'attack', 'heavy'], look: { body: 'scribble', tall: 3, tint: '#5a2430', glow: '#ffd070', light: [1.8, 0.7, 0.5], emitter: 'spark' },
    bestiary: ["Chef d'atelier. Il a corrigé tout le monde, puis les murs, puis lui-même. Il reste surtout les corrections.", "Il efface vos effets, puis frappe deux fois : posez-les au troisième temps.", "Feu"] },
  boss: { name: "L'Édition intégrale", at: [20, 38], art: 'veil-boss', pattern: ['attack', 'erase', 'heavy', 'sunder'], rage: ['attack', 'heavy', 'erase', 'heavy'],
    look: { body: 'book', tall: 3.6, tint: '#4a2638', glow: '#ffcf60', light: [2, 1.4, 0.6], emitter: 'spark' },
    bestiary: ["Quatorze tomes en un seul. Il lui manque toujours un exemplaire, et c'est vous.", "En colère, elle frappe lourd un temps sur deux : gardez, frappez, gardez.", "Solvant"],
    fall: ["Le livre se referme avec un bruit de porte d'église. Une à une, des histoires s'en échappent, en se tenant par la main.", "Au loin, sur le fleuve, un trait noir comme un mur se met à couler."] },
  prize: { slot: 'weapon', name: "Composteur de guerre", text: "Il imprime des proverbes. À l'envers, sur l'ennemi.", trait: { dry: 1, attack: 0.06 } },
  chests: [
    { id: 'coffre-pupitre', at: [26, 17], name: "Le pupitre du graveur", loot: { elixir: 1 }, material: 3, gold: 104 },
    { id: 'coffre-affiches', at: [104, 45], name: "Un rouleau d'affiches", loot: { tonic: 3 }, gold: 76 },
    { id: 'coffre-rames', at: [36, 69], name: "Une rame creusée", loot: { elixir: 1 }, gold: 98 },
  ],
  keepsakes: [{ id: 'points', at: [79, 16], name: "Une boîte de points sur les i", text: ["Des centaines de petits points de plomb, triés par taille. Sur le couvercle : \"Léonard, 2e étage. Ne pas secouer.\"", "Vous secouez un peu. Ça fait un bruit de pluie, très loin."] }],
  camps: [{ id: 'feu-affiches', at: [99, 34], name: "Le poêle aux épreuves", text: "On y brûle les fautes d'orthographe. Il ne s'éteint jamais." }, { id: 'feu-casses', at: [62, 34], name: "Une lampe de typographe", text: "Vous dormez la joue sur le tiroir des virgules. Vous avez de jolies marques." }],
  signs: [
    { id: 'marche', at: [98, 39], name: "La marche à suivre", text: ["\"La manivelle tourne : le nord et la Réserve s'ouvrent. La manivelle dort : le sud et l'Atelier s'ouvrent.\"", "\"Il n'y a qu'une manivelle, avec cinq poignées. Merci de ne pas se disputer.\""] },
    { id: 'casse', at: [60, 43], name: "Le bordereau de composition", text: ["\"Mot à composer : le nom du monde. Cinq lettres. Il commence comme il finit.\"", "\"Commencer par le vieux caractère, finir par le neuf. À chaque erreur, recommencer. Léonard, c'est pour toi que je l'écris.\""] },
  ],
  quest: {
    giver: 'folk0', name: "Celui qui mettait les points",
    offer: ["Fulgence attend qu'Eusébie regarde ailleurs, et vous tire par la manche.", "\"Son fils s'appelait... Voyez ? Effacé. Il travaillait au Séchoir. Elle ne peut plus dire son nom, alors elle dit : mon fils. Tous les jours, un peu plus vite.\"", "\"Un ouvrier signe toujours ses outils. L'Imprimerie muette est à l'est des Grandes Lettres. Rapportez quelque chose avec son nom dessus. N'importe quoi.\""],
    reminder: "L'Imprimerie muette s'ouvre à l'est des Grandes Lettres. Le fils d'Eusébie travaillait au Séchoir.",
    needs: [{ take: 'points', label: "Boîte de points signée" }],
    complete: ["Fulgence lit le couvercle. Il traverse la place. Il oublie son sac, son vélo, sa casquette.", "\"Léonard\", dit-il à Eusébie. \"Il s'appelle Léonard.\"", "Elle le répète. Encore. Elle ne met pas une seule virgule entre les fois."],
    after: "Eusébie a posé la boîte près de la balance. Quand il pleut, elle la secoue doucement, pour l'accompagner.",
  },
  steps: [
    { until: { done: ['k-1', 'a'] }, text: "Encrer le vieux K, puis lancer la manivelle et chercher le A au Séchoir, au nord." },
    { until: { done: ['v'] }, text: "K, A... Le V est à la Réserve de papier : par la Fonderie, manivelle arrêtée, puis relancée." },
    { until: { done: ['o'] }, text: "K, A, V... Le O est à l'Atelier : par le Séchoir, manivelle lancée, puis arrêtée." },
    { until: { done: ['k-2'], slain: ['warden'] }, text: "Il manque le K tout neuf, à la Fonderie, et l'accord du Prote." },
    { until: { slain: ['boss'] }, text: "Le trait noir s'est retiré. Refermer l'Édition intégrale." },
  ],
};
