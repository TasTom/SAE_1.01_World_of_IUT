// The second dungeon of le Pays Cousu: its lining. The rooms do not touch; one goes
// from one to the next through pockets, always downwards, and the dress on the last
// stand is only done up in the right order, from the hem to the collar.
const wrong = ["L'agrafe refuse, et toutes les autres sautent avec elle. Une robe, ça se ferme de bas en haut.", "L'ourlet, la taille, le cœur, le col. Il faut tout reprendre."];
const pocket = (id, at, to, name, text, tint) => ({ id, at, to, skin: 'pit', name, text, tint });
const clasp = (id, step, at, name, tint, text) => ({ id, kind: 'order', step, group: 'agrafes', skin: 'shard', at, name, tint, text, wrong });
export default {
  part: 'lair2',
  name: "La Doublure", subtitle: "L'envers du pays, où elle rangeait ses regrets", walls: 'rock', soft: true, floor: 'cloth2',
  door: [170, 146], size: [112, 84], out: [12, 41], entry: [15, 41], exit: [99, 48],
  sign: { name: "Une malle ouverte dans le talus", text: ["Une malle de voyage, grande comme une grange. Le fond est fait de tissu étoilé, et il respire.", "Sur le couvercle, à la craie : \"À réparer. Un jour. Pardon.\"", "Dedans, on marche sur du doux. C'est pire."] },
  tone: { wall: [78, 74, 124], rock: [70, 64, 112], cloth2: [74, 78, 132], paving: [98, 92, 148] }, light: [1.1, 1, 2],
  rooms: [
    { name: "Le Bord de la malle", shape: { round: [18, 41, 13, 11] } },
    { name: "La Poche des gants seuls", shape: { round: [20, 14, 15, 10] }, floor: 'cloth1' },
    { name: "La Poche des lettres", shape: { round: [20, 69, 15, 10] }, floor: 'linen' },
    { name: "Le Grand Pli", shape: { round: [56, 41, 18, 13] } },
    { name: "La Poche des habits d'enfants", shape: { round: [56, 13, 16, 9] }, floor: 'cloth4' },
    { name: "La Poche des uniformes", shape: { round: [56, 71, 16, 9] }, floor: 'cloth3' },
    { name: "La Cabine d'essayage", shape: { round: [92, 41, 15, 14] }, floor: 'cloth1' },
  ],
  halls: [{ points: [[20, 31], [20, 24]], width: 1.6 }, { points: [[20, 51], [20, 60]], width: 1.6 }, { points: [[56, 28], [56, 22]], width: 1.6 }, { points: [[56, 54], [56, 63]], width: 1.6 }, { points: [[73, 41], [79, 41]], width: 2 }],
  floors: [{ color: 'cloth4', at: [{ round: [92, 41, 7, 5], even: true }] }, { color: 'linen', at: [{ round: [56, 41, 7, 5], even: true }] }],
  runners: [[[12, 41], [28, 41]], [[42, 41], [84, 41]]],
  monuments: [
    { model: 'spool', paint: 'cloth4', blocks: [3, 3], wide: 2.6, tall: 3, even: true, at: [[10, 14], [30, 69], [45, 73], [65, 11]] },
    { model: 'button', paint: 'cloth1', blocks: [2, 2], wide: 2.2, tall: 0.7, at: [[24, 36], [47, 48], [65, 34], [46, 34], [66, 49]] },
    { model: 'needle', paint: 'cloth4', wide: 1, tall: 5, at: [[13, 34], [26, 47], [44, 37], [84, 33], [100, 34], [84, 50], [101, 50]] },
    { model: 'crystal', paint: 'crystal', wide: 0.9, tall: 1.6, at: [[29, 11], [12, 74], [68, 15], [44, 70], [67, 69]] },
    { model: 'crate', wide: 1, tall: 0.9, at: [[27, 19], [10, 66], [48, 9], [63, 75]] },
  ],
  torches: [[11, 36], [26, 38], [12, 10], [28, 17], [12, 66], [28, 72], [44, 44], [66, 38], [48, 13], [64, 16], [47, 69], [65, 74], [82, 37], [101, 40], [86, 51], [97, 31]],

  passages: [
    pocket('poche-gants', [31, 14], [47, 41], "Une poche de manteau", "Vous vous laissez glisser. C'est noir, c'est chaud, ça sent la menthe et la monnaie.", [0.6, 0.5, 1]),
    pocket('poche-lettres', [31, 67], [48, 44], "Une poche à rabat", "Le rabat se referme derrière vous. Une main invisible l'aplatit, par habitude.", [0.6, 0.5, 1]),
    pocket('poche-retour', [70, 37], [15, 45], "Une poche percée", "Évidemment qu'elle est percée. Vous tombez avec trois sous et une clé qui n'est à personne.", [0.6, 0.5, 1]),
  ],
  devices: [
    clasp('ourlet', 0, [60, 73], "L'agrafe de l'ourlet", [0.55, 0.85, 0.5], ["Clic. L'ourlet se pose. La robe a les pieds sur terre, ou ce qui en tient lieu."]),
    clasp('taille', 1, [22, 71], "L'agrafe de la taille", [0.95, 0.8, 0.45], ["Clic. La taille tient. Quelque part, la robe se redresse."]),
    clasp('coeur', 2, [59, 9], "L'agrafe du cœur", [0.95, 0.4, 0.46], ["Clic. Celle-là, elle fait mal aux doigts. Elle est neuve : personne ne l'avait jamais fermée."]),
    clasp('col', 3, [15, 11], "L'agrafe du col", [0.7, 0.8, 1], ["Clic. Le col se ferme. À l'est, un rideau de velours s'écarte tout seul."]),
    { id: 'berceuse', skin: 'conch', weakens: true, at: [47, 15], name: "Une boîte à musique", tint: [0.95, 0.75, 0.6], text: ["Vous la remontez. Trois notes, puis une fausse, puis trois notes.", "Dans la cabine d'essayage, quelqu'un cesse de tourner. Il écoute."] },
    { id: 'epingle', skin: 'lever', at: [50, 44], name: "Une grosse épingle à nourrice", text: ["Vous l'ouvrez. Les deux pans du Grand Pli se lâchent, au nord comme au sud."] },
  ],
  gates: [
    { id: 'pli-nord', box: [53, 25, 7, 1], skin: 'veil', name: "Un pan de tissu", when: { done: ['epingle'] }, text: ["Un pan de nuit, lourd, tenu par une épingle quelque part dans le Grand Pli."] },
    { id: 'pli-sud', box: [53, 58, 7, 1], skin: 'veil', name: "Un pan de tissu", when: { done: ['epingle'] }, text: ["Un pan de nuit, lourd, tenu par une épingle quelque part dans le Grand Pli."] },
    { id: 'velours', box: [76, 38, 1, 7], skin: 'veil', name: "Le rideau de la cabine", when: { done: ['ourlet', 'taille', 'coeur', 'col'], slain: ['warden'] }, text: ["\"Occupé\", dit une voix, derrière. Puis, plus bas : \"Je ne suis pas prêt.\"", "Quatre agrafes à fermer, de l'ourlet au col. Et l'Essayeur, qui a son mot à dire."] },
  ],
  foes: [[24, 41, 2], [20, 28, 2], [14, 16, 3, 1], [25, 9, 2, 1], [20, 56, 2], [14, 70, 3, 1], [52, 37, 2, 1], [62, 45, 3, 1], [56, 60, 2, 1], [52, 70, 3, 1], [56, 24, 3, 1], [62, 14, 2, 1]],
  warden: { name: "L'Essayeur", at: [68, 41], pattern: ['attack', 'sunder', 'bind', 'heavy'], look: { body: 'pincushion', tall: 2.8, tint: '#4a4a90', glow: '#ffd880', light: [1, 0.9, 1.8], emitter: 'spark' },
    bestiary: ["\"Ne bougez pas\", dit-il, la bouche pleine d'épingles. Personne n'a jamais bougé deux fois.", "Il ouvre l'armure, vous coud, puis frappe lourd. Gardez au quatrième temps, quoi qu'il en coûte.", "Feu"] },
  boss: { name: "La Robe jamais portée", at: [92, 39], art: 'sentinel', pattern: ['attack', 'drain', 'bind', 'heavy', 'mend'], rage: ['attack', 'heavy', 'bind', 'drain'],
    look: { body: 'mannequin', tall: 4, tint: '#f0e4ec', glow: '#a8b8ff', light: [1.4, 1.4, 2.4], emitter: 'spark' },
    bestiary: ["Elle était pour un mariage. Il y a eu la guerre à la place.", "Elle se recoud au cinquième temps : interrompez-la, ou frappez si fort que ça ne suffise pas.", "Une valse"],
    fall: ["La Robe tourne une fois sur elle-même, lentement, comme si quelqu'un lui avait tendu la main.", "Puis elle se pose, vide et légère, sur vos bras. Elle ne pèse rien. Elle avait juste besoin qu'on la porte un peu."] },
  prize: { slot: 'weapon', name: "Aiguille à repriser le monde", text: "Trop longue pour une robe. Juste assez pour le reste.", trait: { bleed: 0.4, patience: 0.35 } },
  chests: [
    { id: 'coffre-gants', at: [11, 18], name: "Un gant de géant", loot: { elixir: 1 }, gold: 92 },
    { id: 'coffre-malle', at: [66, 19], name: "Une boîte à boutons", loot: { elixir: 1 }, material: 3, gold: 98 },
    { id: 'coffre-uniforme', at: [46, 67], name: "Une sacoche d'ordonnance", loot: { tonic: 3 }, gold: 74 },
  ],
  keepsakes: [{ id: 'chausson', at: [50, 11], name: "Un chausson de laine", text: ["Un seul. Jaune. Il tiendrait dans une noix.", "Une maille a filé au talon, et quelqu'un l'a reprisé en rouge, parce qu'il n'y avait plus de jaune."] }],
  camps: [{ id: 'feu-malle', at: [16, 36], name: "Une lampe à pétrole", text: "Vous dormez dans un manteau grand comme une chambre. Dans la poche, il y a une chanson." }, { id: 'feu-pli', at: [60, 49], name: "Un poêle de poupée", text: "Il est minuscule et il chauffe tout. On ne pose pas de question." }],
  signs: [
    { id: 'lettre', at: [16, 65], name: "Une lettre pliée en quatre", text: ["\"À mon premier pays. Tu étais parfait. Je t'ai regardé une nuit entière, et j'ai eu froid.\"", "\"Ce n'est pas toi qui étais raté. C'est moi qui ne savais pas où me mettre dedans. Reviens si tu veux. On te trouvera un coin. Il y aura une couture.\""] },
    { id: 'mode', at: [21, 45], name: "Un mode d'emploi brodé", text: ["\"Pour fermer la robe : l'ourlet d'abord, puis la taille, puis le cœur, puis le col.\"", "\"Les uniformes gardent l'ourlet. Les lettres gardent la taille. Les enfants gardent le cœur. Les gants gardent le col.\""] },
    { id: 'gants', at: [24, 19], name: "Une étiquette de gants", text: ["\"Gants seuls. Deux mille cent quatre. On ne jette pas : l'autre main reviendra.\""] },
  ],
  quest: {
    place: 'hamlet', giver: 'folk2', name: "Le chausson qui manque",
    offer: ["Apolline vous montre un chausson jaune, au bout d'une ficelle, autour de son cou.", "\"Mamie en a fait deux. L'autre est dans la malle, dans la poche des enfants. Elle disait qu'on irait le chercher. Après, elle est morte, et c'est moi qui ai la ficelle.\"", "\"J'ai le droit d'y aller, je suis grande. Mais j'ai peur de la robe. Vous, vous avez une épée.\""],
    reminder: "La Doublure s'ouvre au sud des Ourlets. Le chausson est dans la Poche des habits d'enfants, au nord du Grand Pli.",
    needs: [{ take: 'chausson', label: "Chausson jaune retrouvé" }],
    complete: ["Apolline prend le chausson et le met à côté de l'autre. La reprise rouge est du même côté.", "\"Elle les a réparés pareil. Même celui qu'on n'avait plus.\"", "Elle vous donne la ficelle. C'est, vous le comprenez à son regard, une décoration très importante."],
    after: "Apolline a posé les deux chaussons sur le bord du puits. \"Pour le prochain bébé\", dit-elle. \"Celui de n'importe qui.\"",
  },
  steps: [
    { until: { done: ['epingle'] }, text: "Prendre une poche, au fond des Gants ou des Lettres, et retomber dans le Grand Pli. Une épingle y tient tout." },
    { until: { slain: ['warden'] }, text: "Affronter l'Essayeur, à l'est du Grand Pli." },
    { until: { done: ['ourlet', 'taille', 'coeur', 'col'] }, text: "Fermer la robe dans l'ordre : l'ourlet (uniformes), la taille (lettres), le cœur (enfants), le col (gants). La poche percée ramène au début." },
    { until: { slain: ['boss'] }, text: "Le rideau de velours est ouvert. La Robe jamais portée attend." },
  ],
};
