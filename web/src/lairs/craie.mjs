// The first dungeon of le Pays où rien ne s'efface: the school whose boards were never wiped since.
// One turns the slates as the master left them (`flip`), writes the three lines of a morning in their
// order (`order`), answers for two questions (`riddle`), and finds the one copybook still blank
// (`seek`). On the master's desk lies what his daughter wrote the morning before she asked.
const slate = (id, flips, at, name) => ({ id, kind: 'flip', flips, skin: 'deskslate', at, name, tint: [0.98, 0.86, 0.6],
  text: ["Vous retournez l'ardoise vers la classe. Ses voisines se retournent aussi, par imitation."],
  off: ["Vous la retournez face au mur. Ses voisines suivent."] });
const line = (id, step, at, name, tint, text) => ({ id, kind: 'order', step, group: 'lignes', skin: 'chalkline', at, name, tint, text: [text],
  wrong: ["La craie crisse et toutes les lignes se brouillent ensemble. Ce n'est pas ainsi qu'on commence une page."] });
const question = (id, at, name, options, answer, text, done) => ({ id, kind: 'riddle', skin: 'phrase', at, name, tint: [0.96, 0.9, 0.7], options, answer, text,
  done: [done], wrong: ["La voix soupire et recommence depuis le début. Ce n'était pas cela."] });
const book = (id, at, name, found = false) => ({ id, kind: 'seek', group: 'cahiers', skin: 'copybook', at, name, tint: [0.62, 0.74, 0.98], ...(found ? { found: true } : {}),
  text: ["Des pages blanches, toutes, jusqu'à la dernière. Vous les respirez un moment."],
  wrong: ["Des pages noires d'écritures superposées. On ne lit plus rien.", "Des additions. Des additions. Des additions.", "Un chat dessiné, repassé jusqu'à trouer le papier."] });

export default {
  name: "L'École aux tableaux pleins", subtitle: "La leçon d'avant est toujours là", walls: 'block', floor: 'wood',
  door: [155, 21], size: [104, 92], out: [52, 87], entry: [52, 84], exit: [60, 11],
  sign: { name: "Une école aux fenêtres couvertes de craie", text: ["\"ÉCOLE DE TOUJOURS-LÀ. Essuyer le tableau en sortant.\"", "La consigne est soulignée trois fois, et barrée une."] },
  tone: { wall: [86, 112, 116], rock: [92, 98, 112], paving: [214, 210, 200], wood: [160, 112, 72] }, light: [2.3, 2.1, 1.8],
  rooms: [
    { name: "Le Préau aux traces", shape: [42, 76, 20, 13], floor: 'paving' },
    { name: "La Salle des ardoises", shape: [22, 50, 60, 18], floor: 'wood' },
    { name: "La Réserve d'éponges", shape: [2, 50, 14, 24], floor: 'cloth4' },
    { name: "Le Vestiaire", shape: [88, 50, 14, 24], floor: 'cloth2' },
    { name: "La Salle du grand tableau", shape: [30, 26, 44, 16], floor: 'wood' },
    { name: "La Bibliothèque des cahiers", shape: [80, 20, 22, 22], floor: 'cloth1' },
    { name: "Le Bureau du maître", shape: [2, 20, 20, 20], floor: 'plank' },
    { name: "La Cour du grand encrier", shape: { round: [52, 11, 22, 10], even: true }, floor: 'cloth3' },
  ],
  halls: [[49, 66, 6, 12], [14, 56, 10, 6], [80, 56, 10, 6], [49, 40, 6, 12], [72, 30, 10, 6], [20, 30, 12, 6], [49, 18, 6, 10]],
  floors: [{ color: 'cloth3', at: [[30, 56, 44, 8]] }, { color: 'cloth2', at: [{ round: [52, 11, 12, 5], even: true }] }, { color: 'paving', at: [[36, 30, 32, 8]] }],
  columns: [[60, 79], [43, 79], [78, 52], [25, 52], [78, 66], [25, 66], [71, 28], [32, 28], [66, 9], [38, 9]],
  monuments: [
    { model: 'stainedsheets', blocks: [3, 1], wide: 3.4, tall: 2.4, even: true, at: [[6, 72], [12, 52], [3, 62], [60, 80], [28, 62], [74, 62]] },
    { model: 'stainedtable', blocks: [3, 1], wide: 3.4, tall: 2, even: true, at: [[36, 28], [66, 28], [93, 39], [83, 22]] },
    { model: 'posterwall', blocks: [2, 1], wide: 2.6, tall: 2.4, even: true, at: [[30, 52], [70, 52], [46, 80], [99, 72], [4, 38]] },
    { model: 'footstone', blocks: [2, 1], wide: 2.4, tall: 1.2, even: true, at: [[97, 52], [90, 72], [18, 22], [40, 8]] },
    { model: 'tallyslate', wide: 2.2, tall: 3.2, even: true, at: [[25, 58], [78, 58], [44, 8], [61, 4]] },
  ],
  torches: [[43, 77], [61, 77], [80, 51], [23, 51], [80, 66], [23, 66], [3, 51], [14, 72], [89, 51], [100, 72], [31, 27], [72, 27], [31, 40], [72, 40], [81, 21], [100, 21], [3, 21], [20, 21], [38, 5], [66, 5], [38, 17], [66, 17]],

  devices: [
    slate('ardgauche', ['ardmilieu'], [34, 58], "L'ardoise de gauche"),
    slate('ardmilieu', ['ardgauche', 'arddroite'], [52, 58], "L'ardoise du milieu"),
    slate('arddroite', ['ardmilieu'], [70, 58], "L'ardoise de droite"),
    line('ligneun', 0, [64, 32], "La ligne de la date", [0.98, 0.98, 0.94], "Vous repassez la date. Un matin d'automne, il y a quatre ans. La craie tient."),
    line('lignedeux', 1, [52, 32], "La ligne du nom", [0.98, 0.86, 0.5], "Vous écrivez COLOMBE sous la date. Les lettres ont l'air contentes."),
    line('lignetrois', 2, [40, 32], "La ligne de la leçon", [0.66, 0.84, 1], "Vous ajoutez la leçon : \"Les jours passent.\" Celle-là, il a fallu la recopier cent fois."),
    question('epongeun', [6, 60], "Une voix : \"Que fait-on quand la craie ne part pas ?\"", ["On frotte plus fort", "On écrit à côté", "On change de tableau"], 1,
      ["Une grosse éponge pendue à un clou parle d'une petite voix : \"Que fait-on quand la craie ne part pas ?\""], "\"On écrit à côté.\" L'éponge se balance, satisfaite."),
    question('epongedeux', [96, 60], "Une voix : \"Et ce qu'on a peur de perdre ?\"", ["On l'écrit partout", "On l'enferme à clef", "On le redit, chaque fois qu'il faut"], 2,
      ["Un porte-manteau chuchote, sans manteau dessus : \"Et ce qu'on a peur de perdre ?\""], "\"On le redit, chaque fois qu'il faut.\" Un crochet se redresse."),
    book('cahierun', [96, 38], "Un cahier à couverture rouge"),
    book('cahierdeux', [84, 34], "Un cahier à couverture verte"),
    book('cahiertrois', [83, 27], "Un petit cahier sans étiquette", true),
    book('cahierquatre', [96, 26], "Un gros registre"),
    { id: 'cloche', skin: 'shopbell', weakens: true, at: [6, 36], name: "La cloche de la récréation", tint: [0.92, 0.84, 0.6], text: ["Vous emmaillotez le battant dans votre mouchoir. La cloche, qui sonnait toutes les récréations à la fois, se tait.", "Au fond de la cour, quelque chose de très sombre se ramasse un peu."] },
  ],
  gates: [
    { id: 'porte-tableau', box: [49, 46, 6, 1], skin: 'softdoor', name: "La porte du grand tableau", when: { set: { ardgauche: true, ardmilieu: false, arddroite: true } }, text: ["\"SALLE DU TABLEAU. Laisser les ardoises comme le maître les laissait le soir.\"", "Trois ardoises dans la salle. Quelqu'un a écrit comment."] },
    { id: 'porte-biblio', box: [76, 30, 1, 6], skin: 'thread', name: "Un ruban de craie en travers", when: { done: ['ligneun', 'lignedeux', 'lignetrois'] }, text: ["\"ON NE SORT PAS SANS AVOIR ÉCRIT SA PAGE.\"", "La date, le nom, la leçon attendent au grand tableau."] },
    { id: 'porte-bureau', box: [26, 30, 1, 6], skin: 'softdoor', name: "La porte du Bureau", when: { done: ['cahiertrois'] }, text: ["\"BUREAU. On n'y entre qu'avec quelque chose de neuf.\"", "Des cahiers, dans la Bibliothèque. Un seul est encore blanc."] },
    { id: 'porte-vestiaire', box: [84, 56, 1, 6], name: "La porte du Vestiaire", text: ["Une porte vitrée, fermée à clef, avec des dessins sur la buée qui ne s'en va pas.", "La clef traîne sûrement à la Réserve."] },
    { id: 'porte-cour', box: [49, 22, 6, 1], skin: 'softdoor', name: "La porte de la Cour", when: { slain: ['warden'] }, text: ["\"COUR INTERDITE PENDANT LA CLASSE.\"", "Le surveillant est devant, les bras croisés. La classe dure depuis quatre ans."] },
  ],
  key: { name: "Clef du vestiaire", text: "Une petite clef avec une étiquette cousue : NE PAS OUBLIER. Recommandation inutile." },
  foes: [[57, 80, 0], [44, 83, 1], [30, 62, 0], [74, 54, 1, 1], [10, 60, 2], [6, 56, 0, 1], [94, 56, 3, 1], [95, 68, 1, 1], [62, 36, 2, 1], [42, 37, 3, 1], [90, 30, 2, 1], [88, 38, 1, 1], [10, 30, 3, 1], [14, 24, 2, 1]],
  warden: { name: "Le Surveillant qui n'oublie rien", at: [52, 29], pattern: ['attack', 'brood', 'attack', 'heavy', 'sunder'], look: { body: 'monitor', tall: 2.9, tint: '#4c5466', glow: '#e8ecff', light: [1.3, 1.3, 1.6], emitter: 'spark' },
    bestiary: ["Il tient le compte de chaque bavardage depuis quatre ans, à la craie, sur son propre manteau. Il n'a plus de place dans le dos.", "Il ressasse au deuxième temps, frappe lourd au quatrième et brise la garde au cinquième.", "Qu'on lui demande pardon, une bonne fois"] },
  boss: { name: "Le Grand Pâté", at: [52, 8], art: 'colossus', pattern: ['attack', 'brood', 'attack', 'heavy', 'venom', 'sunder'], rage: ['heavy', 'brood', 'attack', 'gather', 'crush', 'attack'],
    look: { body: 'bigblot', great: true, tall: 4.5, tint: '#44489c', glow: '#ccd4ff', light: [1.3, 1.4, 2.2], emitter: 'spark' },
    bestiary: ["Tous les encriers renversés de l'école en une seule flaque, qui s'est levée. Il porte quatre ans de plumes, de buvards et de fautes.", "Il ressasse au deuxième temps : gardez et excusez-vous. Il frappe lourd au quatrième et empoisonne au cinquième.", "Qu'un coup d'éponge existe quelque part"],
    fall: ["Il s'affaisse, s'étale, et cherche un moment un papier propre.", "Puis il sèche. Pour la première fois depuis quatre ans, quelque chose sèche."] },
  prize: { slot: 'weapon', name: "Règle de fer du surveillant", text: "Elle a tapé sur toutes les tables de l'école. Elle s'en souvient, et elle frappe juste.", trait: { attack: 0.08, patience: 0.12 } },
  chests: [
    { id: 'coffre-clef', key: true, at: [4, 70], name: "Une boîte de craies cassées", loot: { elixir: 1 }, gold: 222 },
    { id: 'coffre-eponges', at: [98, 52], name: "Une caisse d'éponges sèches", loot: { elixir: 1 }, material: 3, gold: 236 },
    { id: 'coffre-tabliers', at: [44, 86], name: "Un portemanteau chargé", loot: { tonic: 3 }, gold: 200 },
  ],
  keepsakes: [{ id: 'eponge', at: [99, 24], name: "L'éponge du maître", text: ["Une éponge grise et sèche, qui n'a rien effacé depuis quatre ans.", "Elle a gardé la forme exacte d'une main."] }],
  camps: [{ id: 'feu-preau', at: [56, 86], name: "Un poêle sous le préau", text: "Le charbon de la veille rougit encore. Ici tout dure, même la chaleur." }, { id: 'feu-tableau', at: [58, 38], name: "La lampe du maître", text: "Une lampe à huile qui n'a jamais baissé." }],
  signs: [
    { id: 'note-ardoises', at: [58, 64], name: "Une consigne sur le mur", text: ["\"Le soir, les ardoises de GAUCHE et de DROITE regardent la classe.\"", "\"Celle du MILIEU regarde le mur : elle a fait une bêtise.\""] },
    { id: 'note-lignes', at: [70, 38], name: "Le coin du tableau", text: ["\"Une page : d'abord la date, ensuite le nom, la leçon en dernier.\"", "La règle est écrite d'une belle ronde. Il y a mis du soin."] },
    { id: 'cahier', at: [11, 26], name: "Le cahier de Colombe", text: ["Un cahier d'écolière, avec une étiquette en belles lettres : COLOMBE.", "\"Ce matin papa m'a appelée Lucette. Puis il m'a demandé où était la petite.\"", "\"La petite, c'est moi.\""] },
  ],
  quest: {
    giver: 'folk1', name: "La vieille éponge",
    offer: ["Anatole tient un chiffon, et le regarde avec déception.", "\"Mon éponge. La vraie, celle de trente ans de classe. Je l'ai posée à l'école le dernier jour, et je n'ai pas osé y retourner.\"", "\"Je me rappelle exactement où. Rapportez-la-moi. Je ne suis pas sûr de savoir pourquoi.\""],
    reminder: "L'École aux tableaux pleins est au Marché des taches, à l'est de la rivière. L'éponge est dans la Bibliothèque des cahiers.",
    needs: [{ take: 'eponge', label: "Éponge retrouvée" }],
    complete: ["Anatole prend l'éponge et la serre. Elle a gardé la forme de sa main.", "Il la passe sur une ligne. La ligne reste. Il la passe encore, doucement, comme on caresse.", "\"Merci\", dit-il. \"Elle ne sert à rien. Elle me va très bien.\""],
    after: "Anatole garde son éponge dans la poche de son gilet.",
  },
  steps: [
    { until: { opened: 'porte-tableau' }, text: "Laisser les trois ardoises comme la consigne le dit, dans la Salle des ardoises." },
    { until: { opened: 'porte-biblio' }, text: "Écrire la date, le nom et la leçon, dans l'ordre, au grand tableau." },
    { until: { opened: 'porte-bureau' }, text: "Trouver le cahier encore blanc, dans la Bibliothèque." },
    { until: { slain: ['warden'] }, text: "Lire le cahier au Bureau, et passer le Surveillant." },
    { until: { slain: ['boss'] }, text: "Faire sécher le Grand Pâté, dans la Cour." },
  ],
};
