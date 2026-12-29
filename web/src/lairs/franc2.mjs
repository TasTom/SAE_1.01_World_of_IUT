// The second dungeon of le Pays où l'on ne ment plus: the comfit works, where bitter things used to
// be coated in sugar. One takes the right coating to each pill (`fill` and `pour`), crosses the icing
// room that keeps every step (`creaks`), stirs, coats and dries in that order (`order`) and sets the
// three sieves (`flip`). In the store room lies the page a mother wrote, which went blank.
const coat = (id, at, name, holds, tint, text) => ({ id, kind: 'fill', group: 'enrobages', skin: 'sugarbin', at, name, holds, tint, text: [text],
  already: [`Vous tenez déjà ${holds}. Un enrobage à la fois, sinon ça caramélise.`] });
const pill = (id, wants, at, name, tint, text, wrong) => ({ id, kind: 'pour', wants, skin: 'pillmold', at, name, tint, text: [text], wrong: [wrong],
  empty: ["La pilule vous regarde. Vous n'avez rien pour l'enrober."], already: ["Celle-ci est enrobée. Elle passera presque."] });
const turn = (id, step, at, name, tint, text) => ({ id, kind: 'order', step, group: 'gestes', skin: 'turbine', at, name, tint, text: [text],
  wrong: ["La turbine s'emballe et vous projette une poignée de dragées à la figure. Ce n'est pas dans cet ordre."] });
const sieve = (id, flips, at, name) => ({ id, kind: 'flip', flips, skin: 'sugarsieve', at, name, tint: [0.98, 0.92, 0.72],
  text: ["Vous penchez le tamis. Ses voisins penchent avec lui, pour ne pas avoir l'air en reste."],
  off: ["Vous le remettez à plat. Ses voisins suivent en bougonnant."] });

export default {
  part: 'lair2',
  name: "La Fabrique de dragées", subtitle: "Plus rien n'enrobe rien", walls: 'rock', floor: 'plank',
  door: [33, 54], size: [110, 96], out: [12, 90], entry: [12, 86], exit: [40, 60],
  sign: { name: "Une confiserie aux volets blancs", text: ["\"DRAGÉES. NOUS NE PROMETTONS RIEN.\"", "Sous l'enseigne, une amande en bois, peinte à moitié."] },
  tone: { wall: [180, 156, 150], rock: [126, 112, 118], paving: [224, 216, 214], wood: [152, 110, 80] }, light: [2.3, 2.1, 2.0],
  rooms: [
    { name: "La Porte des livraisons", shape: [4, 78, 18, 14], floor: 'cloth3' },
    { name: "L'Atelier des enrobages", shape: [28, 74, 26, 18], floor: 'paving' },
    { name: "La Salle au sucre glace", shape: [62, 74, 28, 18], floor: 'plank' },
    { name: "La Cour des turbines", shape: { round: [87, 50, 16, 12], even: true }, floor: 'cloth4' },
    { name: "La Salle des tamis", shape: [76, 10, 30, 26], floor: 'moss' },
    { name: "Le Séchoir aux dragées", shape: [38, 10, 30, 18], floor: 'paving' },
    { name: "La Réserve des pilules", shape: [6, 8, 26, 20], floor: 'cloth1' },
    { name: "La Grande Cuve", shape: { round: [39, 50, 22, 14], even: true }, floor: 'cloth2' },
  ],
  halls: [[20, 80, 10, 6], [52, 80, 12, 6], [84, 60, 6, 16], [90, 34, 6, 14], [66, 16, 12, 6], [30, 14, 10, 6], [16, 26, 6, 18], [16, 40, 10, 6]],
  floors: [{ color: 'cloth3', at: [[32, 78, 18, 10]] }, { color: 'cloth2', at: [{ round: [87, 50, 9, 6], even: true }] }, { color: 'cloth3', at: [{ round: [39, 50, 12, 7], even: true }] }],
  columns: [[5, 80], [19, 80], [29, 76], [51, 76], [63, 76], [87, 76], [39, 12], [65, 12], [8, 11], [28, 11], [25, 46], [53, 46], [25, 56], [53, 56]],
  creaks: {
    limit: 9, says: ["Vos pas restent imprimés dans le sucre glace, chacun le vôtre, et ils vous reconduisent au dernier tapis."],
    at: [{ box: [62, 74, 28, 18] }],
    rugs: [{ color: 'cloth1', at: [[62, 80, 8, 6], [73, 84, 5, 4], [79, 76, 5, 4], [85, 82, 5, 5], [82, 74, 8, 3]] }],
  },
  monuments: [
    { model: 'plainbench', blocks: [2, 1], wide: 2.4, tall: 1.2, even: true, at: [[5, 91], [18, 91], [49, 90], [64, 90], [78, 10], [8, 26]] },
    { model: 'applestall', blocks: [3, 1], wide: 3.4, tall: 2.6, even: true, at: [[31, 90], [83, 90], [55, 26], [23, 8]] },
    { model: 'noticeboard', wide: 2.8, tall: 2.8, even: true, at: [[36, 74], [101, 34], [58, 10], [44, 26], [18, 8], [26, 58]] },
    { model: 'veiledmirror', wide: 2.2, tall: 2.6, even: true, at: [[101, 12], [51, 12]] },
  ],
  torches: [[4, 79], [20, 79], [29, 75], [52, 75], [63, 75], [88, 75], [77, 52], [97, 50], [77, 11], [104, 34], [76, 34], [39, 11], [66, 11], [39, 26], [66, 26], [7, 9], [30, 9], [7, 26], [30, 26], [21, 50], [57, 50], [39, 37], [39, 63]],

  devices: [
    coat('sucre', [47, 76], "Le bac de sucre candi", "du sucre candi", [0.98, 0.96, 0.9], "Vous en prenez une pelletée. Il craque sous les doigts, très sûr de lui."),
    coat('miel', [40, 76], "La jarre de miel", "du miel", [0.98, 0.72, 0.22], "Vous en tirez une louche. Il prend tout son temps."),
    coat('anis', [33, 76], "Le sac d'anis", "de l'anis", [0.66, 0.9, 0.56], "Vous en prenez une poignée. Il sent le dimanche."),
    pill('pilulesoupe', 'sucre', [50, 86], "La pilule de la soupe ratée", [0.6, 0.66, 0.4], "Le sucre candi la couvre d'une jolie croûte. Elle s'avale.", "La pilule recrache l'enrobage. Elle est trop salée pour ça."),
    pill('pilulemine', 'miel', [42, 86], "La pilule de la mauvaise mine", [0.62, 0.56, 0.7], "Le miel l'entoure doucement. Elle a meilleure mine.", "L'enrobage glisse et la pilule reste toute pâle."),
    pill('pilulechagrin', 'anis', [34, 86], "La pilule du chagrin", [0.36, 0.4, 0.66], "L'anis ne change rien au goût, mais il change le moment. Elle passe.", "Rien n'y fait. Celle-là demande autre chose."),
    turn('remuer', 0, [99, 50], "La turbine où l'on remue", [0.98, 0.72, 0.5], "Vous lancez la turbine. Les amandes tournent en faisant un bruit de pluie."),
    turn('enrober', 1, [87, 42], "La turbine où l'on enrobe", [0.98, 0.86, 0.9], "Le sirop tombe en filet. Les amandes blanchissent."),
    turn('secher', 2, [75, 50], "La turbine où l'on sèche", [0.8, 0.92, 0.98], "Un souffle tiède. Les dragées claquent les unes contre les autres, lisses."),
    sieve('tamisgauche', ['tamismilieu'], [99, 18], "Le tamis de gauche"),
    sieve('tamismilieu', ['tamisgauche', 'tamisdroite'], [91, 14], "Le tamis du milieu"),
    sieve('tamisdroite', ['tamismilieu'], [83, 30], "Le tamis du bas"),
    { id: 'bascule', skin: 'weight', weakens: true, at: [23, 52], name: "La bascule à sucre", tint: [0.86, 0.8, 0.62], text: ["Vous calez la bascule avec un sac entier. L'aiguille s'immobilise pour la première fois depuis six ans.", "Dans la cuve, quelque chose de rond se sent soudain moins lourd qu'il ne croyait."] },
  ],
  gates: [
    { id: 'porte-sucre', box: [59, 80, 1, 6], skin: 'softdoor', name: "La porte du sucre glace", when: { done: ['pilulesoupe', 'pilulemine', 'pilulechagrin'] }, text: ["\"ON NE PASSE PAS AVEC DES PILULES NUES.\"", "Trois pilules vous attendent, dans l'Atelier."] },
    { id: 'porte-turbines', box: [90, 38, 6, 1], skin: 'thread', name: "Un rideau de sucre filé", when: { done: ['remuer', 'enrober', 'secher'] }, text: ["Des fils de sucre tendus barrent le couloir et collent à qui approche.", "Ils fondront quand une fournée aura été faite, dans la Cour."] },
    { id: 'porte-sechoir', box: [73, 16, 1, 6], skin: 'softdoor', name: "La porte du Séchoir", when: { set: { tamisgauche: true, tamismilieu: false, tamisdroite: true } }, text: ["\"SÉCHOIR. Rien ne sèche tant que le sucre n'est pas tamisé.\"", "Trois tamis attendent, dans la Salle des tamis."] },
    { id: 'porte-reserve', box: [35, 14, 1, 6], skin: 'softdoor', name: "La porte de la Réserve", when: { slain: ['warden'] }, text: ["\"RÉSERVE. Pesez vos mots avant d'entrer.\"", "Le Trébuchet se tient devant, et pèse tout ce qui passe."] },
    { id: 'porte-cuve', box: [16, 34, 6, 1], skin: 'softdoor', name: "La porte de la Grande Cuve", text: ["Une porte collante, fermée à clef, qui sent l'amande amère.", "La clef a roulé quelque part dans le sucre glace."] },
  ],
  key: { name: "Clef de la cuve", text: "Une clef poisseuse, encore tiède." },
  foes: [[15, 82, 0], [43, 86, 1], [77, 86, 0, 1], [67, 78, 1, 1], [81, 54, 2, 1], [93, 54, 3, 1], [83, 14, 0, 1], [97, 26, 1, 1], [47, 22, 2, 1], [59, 16, 3, 1], [21, 22, 3, 1], [11, 16, 2, 1], [27, 54, 1, 1], [51, 44, 0, 1]],
  warden: { name: "Le Trébuchet qui pèse ses mots", at: [51, 18], pattern: ['attack', 'heavy', 'candid', 'attack', 'sunder'], look: { body: 'truthscale', tall: 2.9, tint: '#b8904c', glow: '#fff0c0', light: [1.8, 1.5, 0.9], emitter: 'spark' },
    bestiary: ["Une balance de précision haute comme un homme. Elle pèse chaque mot avant de le dire, puis elle le dit quand même.", "Elle frappe lourd au deuxième temps, dit la vérité au troisième et brise la garde au cinquième.", "Qu'on lui fasse admettre qu'un mot gentil ne pèse rien"] },
  boss: { name: "La Grosse Pilule", at: [39, 46], art: 'colossus', pattern: ['attack', 'candid', 'attack', 'heavy', 'gather', 'crush'], rage: ['candid', 'attack', 'heavy', 'gather', 'crush', 'attack'],
    look: { body: 'bigpill', great: true, tall: 4.4, tint: '#e8e0d8', glow: '#ffd8d0', light: [2.2, 1.6, 1.5], emitter: 'spark' },
    bestiary: ["La plus grosse vérité du canton, celle que personne n'a jamais pu avaler. Elle s'est assise sur une page blanche et refuse de bouger.", "Elle dit la vérité au deuxième temps : soignez-vous avant, ou gardez. Elle frappe lourd au quatrième et prend son élan au cinquième : percez-la.", "\"Il faudra bien m'avaler\""],
    fall: ["Elle se fend en deux, comme une amande, et les deux moitiés restent là, très étonnées.", "Dedans, il n'y avait rien d'amer. C'était seulement gros."] },
  prize: { slot: 'armor', name: "Manteau de l'enrobeur", text: "Trente ans de sucre dans les plis. Les coups glissent dessus et les mots aussi.", trait: { regen: 0.02, hp: 0.08 } },
  chests: [
    { id: 'coffre-clef', key: true, at: [85, 78], name: "Un pot à amandes", loot: { elixir: 1 }, gold: 232 },
    { id: 'coffre-dragees', at: [9, 24], name: "Une boîte de dragées de baptême", loot: { elixir: 1 }, material: 3, gold: 246 },
    { id: 'coffre-rubans', at: [103, 34], name: "Un carton de rubans roses", loot: { tonic: 3 }, gold: 210 },
  ],
  keepsakes: [{ id: 'amande', at: [79, 12], name: "Une dragée de mariage", text: ["Une dragée blanche, gardée dans un mouchoir depuis des années.", "Sur le mouchoir, brodés de travers : R et A."] }],
  camps: [{ id: 'feu-livraisons', at: [7, 82], name: "Une bassine sur le feu", text: "Le sirop frémit sans jamais prendre. On s'y chauffe les mains." }, { id: 'feu-sechoir', at: [63, 24], name: "Le poêle du séchoir", text: "Des plateaux de dragées tièdes, rangés par couleurs." }],
  signs: [
    { id: 'note-enrobages', at: [30, 90], name: "Le carnet du confiseur", text: ["\"La SOUPE au sucre candi. La MINE au miel.\"", "\"Le CHAGRIN à l'anis. La mort, à rien.\""] },
    { id: 'note-turbines', at: [101, 48], name: "Une inscription dans la cour", text: ["\"On remue d'abord. On enrobe ensuite.\"", "\"On sèche à la fin, sans se presser.\""] },
    { id: 'note-tamis', at: [101, 30], name: "Une ardoise au mur", text: ["\"Pour tamiser : le tamis de GAUCHE et celui du BAS penchés.\"", "\"Celui du MILIEU bien à plat, sinon tout tombe à côté.\""] },
    { id: 'page', at: [17, 12], name: "La page blanche", text: ["Une feuille de papier à lettres, posée dans un mouchoir. La page est blanche.", "En haut seulement, trois mots d'une écriture penchée : \"Ma grande, ça\".", "Le reste du papier est creusé, comme si on avait beaucoup appuyé."] },
  ],
  quest: {
    place: 'hamlet', giver: 'folk2', name: "La dragée de Lulu",
    offer: ["Lulu tend une main vide, très fermée.", "\"Maman m'avait mis de côté une dragée de son mariage. Je l'ai laissée à la confiserie pour qu'on la répare.\"", "\"C'est pas pour la manger. C'est pour la garder.\""],
    reminder: "La Fabrique de dragées s'ouvre aux Jardins à découvert. La dragée est dans la Salle des tamis.",
    needs: [{ take: 'amande', label: "Dragée retrouvée" }],
    complete: ["Lulu déplie le mouchoir, regarde, et le replie.", "\"Elle est pas cassée\", dit-elle. \"Elle est pas jolie non plus.\"", "Elle réfléchit. \"Je la garde quand même. J'ai pas le droit de dire que je la trouve belle. Je la garde.\""],
    after: "Lulu a la dragée dans sa poche et la tâte toutes les dix minutes.",
  },
  steps: [
    { until: { opened: 'porte-sucre' }, text: "Enrober chacune des trois pilules de ce qu'il lui faut, dans l'Atelier." },
    { until: { opened: 'porte-turbines' }, text: "Traverser le sucre glace de tapis en tapis, puis remuer, enrober et sécher dans la Cour." },
    { until: { opened: 'porte-sechoir' }, text: "Régler les trois tamis, dans la Salle des tamis." },
    { until: { slain: ['warden'] }, text: "Passer le Trébuchet, au Séchoir." },
    { until: { opened: 'porte-cuve' }, text: "Regarder la page à la Réserve, puis ouvrir la Grande Cuve avec sa clef." },
    { until: { slain: ['boss'] }, text: "Faire fondre la Grosse Pilule." },
  ],
};
