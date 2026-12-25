// The first dungeon of les À-Peu-Près: a house the land saw once, through a door left
// open for as long as a sentence. Its lamp makes the day and the night: by day the
// shutters open, by night the bed folds away. And one enters a house politely, in order.
const rude = ["Toutes les portes se referment, un peu vexées. On recommence depuis le perron.", "On frappe. On s'essuie les pieds. On pose son manteau. On s'assied quand on vous le dit."];
const polite = (id, step, skin, at, name, tint, text) => ({ id, kind: 'order', step, group: 'politesse', skin, at, name, tint, text, wrong: rude });
const closet = (id, at, to, name, text) => ({ id, at, to, skin: 'closet', name, tint: [0.95, 0.6, 0.5], text });
const lamp = (id, drives, at) => ({ id, kind: 'toggle', ...(drives ? { drives } : {}), skin: 'dial', at, name: "Le cordon du jour", tint: [1, 0.85, 0.45],
  text: ["Vous tirez le cordon. Il fait jour, d'un seul coup, comme on ouvre un livre.", "À l'ouest, des volets s'écartent. À l'est, un lit se déplie en travers du couloir."],
  off: ["Vous tirez le cordon. Il fait nuit. On entend des grillons, faits à la bouche.", "À l'est, le lit se replie dans le mur. À l'ouest, les volets se ferment."] });
export default {
  name: "La Maison d'après-mémoire", subtitle: "Vue une fois, par une porte ouverte", walls: 'wood', floor: 'plank',
  door: [160, 151], size: [110, 82], out: [54, 77], entry: [54, 74], exit: [60, 9],
  sign: { name: "Une sonnette peinte", text: ["Un bouton, très bien peint, avec son reflet. On n'entend rien quand on appuie.", "Dessous, un paillasson. Il est écrit \"BIENV\". La porte s'était refermée à ce moment-là.", "À l'intérieur, quelque chose claque, s'excuse, et claque encore."] },
  tone: { wall: [226, 168, 150], rock: [176, 128, 128], paving: [214, 190, 178], wood: [188, 132, 112] }, light: [2.1, 1.5, 0.9],
  rooms: [
    { name: "L'Entrée", shape: [42, 63, 25, 15], floor: 'cloth3' },
    { name: "Le Salon collé aux murs", shape: [38, 34, 33, 20], floor: 'cloth4' },
    { name: "La Cuisine peinte", shape: [6, 36, 24, 18], floor: 'china' },
    { name: "La Buanderie du fond", shape: [79, 36, 25, 18], floor: 'linen' },
    { name: "La Chambre du plafond", shape: [6, 8, 26, 16], floor: 'cloth2' },
    { name: "Le Grenier du bas", shape: [77, 8, 27, 16], floor: 'plank' },
    { name: "La Pièce où l'on reçoit", shape: [37, 5, 35, 19], floor: 'cloth1' },
  ],
  halls: [[51, 54, 7, 9], [30, 42, 8, 4], [71, 42, 8, 4], [51, 24, 7, 10]],
  partitions: [[93, 36, 1, 8], [93, 47, 1, 7]],
  floors: [{ color: 'cloth1', at: [{ round: [54, 44, 9, 5], even: true }] }, { color: 'cloth4', at: [{ round: [54, 14, 10, 6], even: true }] }],
  runners: [[[54, 77], [54, 56]], [[54, 36], [54, 22]]],
  columns: [[43, 66], [64, 66], [41, 8], [67, 8], [41, 18], [67, 18]],
  monuments: [
    { model: 'sideboard', blocks: [4, 1], wide: 4, tall: 1.9, even: true, at: [[42, 34], [66, 34], [12, 36], [21, 36], [85, 36]] },
    { model: 'shelf', wide: 3, tall: 2.4, blocks: [3, 1], at: [[12, 9], [22, 9], [84, 9], [98, 9]] },
    { model: 'chimney', wide: 1, tall: 3, at: [[55, 34]] },
    { model: 'cup', blocks: [2, 2], wide: 1.8, tall: 1.9, even: true, at: [[14, 47], [22, 49], [10, 42]] },
    { model: 'bench', wide: 2, tall: 1, blocks: [2, 1], at: [[46, 40], [62, 40], [46, 49], [62, 49], [48, 70], [60, 70]] },
    { model: 'nostairs', blocks: [3, 2], wide: 3, tall: 3.6, even: true, at: [[64, 74], [45, 74], [98, 20]] },
    { model: 'lampflower', wide: 1, tall: 3.2, even: true, at: [[41, 51], [67, 51], [10, 20], [28, 20], [82, 21]] },
    { model: 'straydoor', paint: 'cloth2', wide: 1.3, tall: 2.5, even: true, at: [[39, 38], [69, 38], [39, 12], [69, 12], [84, 50], [99, 50]] },
    { model: 'spool', paint: 'linen', blocks: [2, 2], wide: 2, tall: 1.4, even: true, at: [[82, 40], [88, 51], [89, 14]] },
    { model: 'candle', wide: 0.8, tall: 2.4, at: [[46, 9], [62, 9], [46, 20], [62, 20]] },
  ],
  torches: [[43, 71], [65, 71], [52, 59], [57, 59], [40, 45], [68, 45], [54, 38], [8, 39], [27, 50], [8, 51], [81, 46], [90, 38], [101, 39], [101, 51], [8, 12], [29, 12], [79, 12], [101, 14], [39, 16], [69, 16], [52, 28], [56, 28]],

  passages: [
    closet('placard-cuisine', [9, 45], [19, 20], "Un placard", "Vous entrez entre deux manteaux. Le fond du placard est une chambre. C'est souvent le cas, enfant."),
    closet('placard-chambre', [29, 14], [43, 45], "Une armoire", "Vous traversez trois rangées de draps. Vous ressortez dans le salon, plié en quatre."),
    closet('placard-buanderie', [101, 45], [90, 20], "Un placard à balais", "Il y a neuf balais et une marche. Vous montez en descendant."),
    closet('placard-grenier', [79, 17], [65, 45], "Une malle", "Vous vous asseyez dans la malle. Elle se referme, réfléchit, et s'ouvre ailleurs."),
  ],
  devices: [
    lamp('jour', null, [54, 47]),
    polite('heurtoir', 0, 'bell', [50, 66], "Un heurtoir", [1, 0.75, 0.35], ["Toc, toc. Toute la maison se redresse. On l'entend remettre ses coussins.", "Elle attend la suite. Elle a l'air de la connaître mieux que vous."]),
    polite('paillasson', 1, 'weight', [20, 45], "Un paillasson pendu", [0.8, 0.6, 0.4], ["Vous vous essuyez les pieds contre le mur, puisqu'il est là. La cuisine ronronne."]),
    polite('patere', 2, 'wheel', [12, 15], "Une patère", [0.95, 0.7, 0.4], ["Vous accrochez votre manteau. Il a l'air bien. Il a l'air de vous attendre depuis toujours, sur ce clou."]),
    polite('chaise', 3, 'shard', [97, 14], "Une chaise bien en vue", [1, 0.6, 0.55], ["La chaise recule d'un pas, toute seule. C'est une invitation. Vous vous asseyez. Vous la remerciez.", "Très loin, au nord du salon, une porte se demande si elle ne va pas s'ouvrir."]),
    { id: 'fenetre', skin: 'lever', weakens: true, at: [86, 12], name: "Une fenêtre dessinée", text: ["Vous l'ouvrez quand même. Il entre un vrai courant d'air.", "Quelque part, une petite maison vient de prendre froid aux tuiles."] },
  ],
  gates: [
    { id: 'volets', box: [34, 42, 1, 4], skin: 'doors', name: "Des volets fermés", when: { set: { jour: true } }, text: ["Des volets, à l'intérieur, en travers du couloir. Ils sont fermés comme on ferme la nuit.", "Il faudrait qu'il fasse jour. Le cordon pend au milieu du salon."] },
    { id: 'lit', box: [75, 42, 1, 4], skin: 'slab', name: "Un lit déplié", when: { set: { jour: false } }, text: ["Un lit, déplié d'un mur à l'autre. Il est fait au carré. On n'ose pas marcher dessus.", "La nuit, bizarrement, il se range."] },
    { id: 'placard', box: [93, 44, 1, 3], name: "Une grille de buanderie", text: ["Une grille, avec un écriteau : \"Linge propre\". C'est la seule chose fermée à clé de toute la maison.", "La terre a vu quelqu'un cacher la clé sous un oreiller."] },
    { id: 'reception', box: [51, 27, 7, 1], skin: 'doors', name: "La porte du beau salon", when: { done: ['heurtoir', 'paillasson', 'patere', 'chaise'], slain: ['warden'] }, text: ["La porte des jours où l'on reçoit. Elle ne s'ouvre qu'aux gens bien élevés.", "On frappe, on s'essuie les pieds, on pose son manteau, on s'assied. Et le Portemanteau doit être d'accord."] },
  ],
  key: { name: "Clé d'oreiller", text: "Elle est tiède. Elle a fait un rêve de serrure." },
  foes: [[48, 68, 0], [60, 66, 0], [46, 45, 1], [62, 46, 0], [16, 41, 1, 1], [24, 40, 0, 1], [18, 13, 1, 1], [24, 17, 0, 1], [84, 45, 0, 1], [98, 40, 1, 1], [93, 17, 1, 1], [99, 16, 0, 1]],
  warden: { name: "Le Portemanteau", at: [54, 31], pattern: ['attack', 'copy', 'heavy', 'copy'], look: { body: 'coatrack', tall: 3, tint: '#8a5a40', glow: '#ffe0a0', light: [1.6, 1.2, 0.8], emitter: 'spark' },
    bestiary: ["Il porte neuf manteaux. À force, il s'est cru quelqu'un. On n'a pas eu le cœur de le détromper.", "Il copie un temps sur deux. Une garde au premier temps, et il ajuste ses manches au lieu de frapper.", "Un cintre"] },
  boss: { name: "La Maison dans la maison", at: [54, 12], art: 'colossus', pattern: ['attack', 'copy', 'heavy', 'sunder', 'copy'], rage: ['heavy', 'copy', 'attack', 'gather', 'crush'],
    look: { body: 'tryhouse', tall: 4, tint: '#f0a894', glow: '#ffe08a', light: [2.1, 1.5, 0.8], emitter: 'spark' },
    bestiary: ["Elle a voulu savoir ce que ça fait, d'habiter quelque part. Alors elle s'est rentrée dedans.", "Elle vous imite deux fois par ronde. En colère, elle prend son élan et s'assied sur vous : gardez un coup puissant.", "Une fenêtre ouverte"],
    fall: ["Elle s'arrête au milieu d'un claquement. Elle regarde autour d'elle : quatre murs, un tapis, quelqu'un. C'était donc cela.", "Au nord-ouest, sur un pont, toutes les portes se tiennent tranquilles."] },
  prize: { slot: 'weapon', name: "Heurtoir de la porte bleue", text: "On frappe. On attend. On frappe mieux.", trait: { opener: 0.25, patience: 0.2 } },
  chests: [
    { id: 'coffre-oreiller', key: true, at: [15, 21], name: "Sous l'oreiller", loot: { elixir: 1 }, gold: 124 },
    { id: 'coffre-boutons', at: [101, 11], name: "Une boîte à boutons", loot: { elixir: 1 }, material: 3, gold: 140 },
    { id: 'coffre-buffet', at: [25, 38], name: "Un buffet dessiné", loot: { tonic: 3 }, gold: 98 },
  ],
  keepsakes: [{ id: 'montant', at: [8, 10], name: "Un montant de porte", text: ["Des traits de crayon, avec des âges. Un an. Deux ans. Cinq. Sept. C'est l'écriture de Maurin.", "Après sept, l'écriture change. Les lettres sont ratées, mais les traits continuent. Huit. Neuf. Douze. Vingt."] }],
  camps: [{ id: 'feu-entree', at: [47, 67], name: "Un feu de cheminée peint", text: "Vous vous asseyez devant. Il ne chauffe pas. Au bout d'un moment, par politesse, il chauffe." }, { id: 'feu-salon', at: [60, 44], name: "Un fauteuil au coin du feu", text: "Le fauteuil essaie plusieurs bras avant de trouver les vôtres." }],
  signs: [
    { id: 'usages', at: [59, 68], name: "Un cadre au mur", text: ["\"Comment on entre : on frappe. On s'essuie les pieds. On pose son manteau. On s'assied quand on vous le dit.\"", "En dessous, plus petit : \"Et après ? La porte s'est refermée avant.\""] },
    { id: 'cordon', at: [49, 42], name: "Un mot près du cordon", text: ["\"Jour : les volets de l'ouest s'ouvrent, le lit de l'est se déplie. Nuit : le contraire.\"", "\"J'ai regardé trois nuits de suite pour être sûre.\" La signature est une empreinte de colline."] },
  ],
  quest: {
    giver: 'folk1', name: "Le montant de la porte",
    offer: ["Maurin pose ses deux portes. La troisième s'assied à côté de lui.", "\"À l'est, la terre a fait une maison. C'est la mienne. Celle d'avant la mer. Elle a dû la voir par ma porte, un soir, sur le sable. J'y suis allé jusqu'au perron. Je n'ai pas pu frapper.\"", "\"Sur le montant de la chambre, on marquait la taille de Lison. Au crayon. Je voudrais savoir si elle l'a copié aussi. La Maison d'après-mémoire. Vous ne pouvez pas la manquer, elle claque.\""],
    reminder: "La Maison d'après-mémoire est à l'est des Portes en herbe. Le montant de porte doit être dans la chambre.",
    needs: [{ take: 'montant', label: "Montant de porte retrouvé" }],
    complete: ["Maurin passe le pouce sur les traits. Un. Deux. Cinq. Il s'arrête à sept. \"C'est la fièvre\", dit-il. \"Après, il n'y a plus rien.\"", "Puis il voit la suite. Huit. Neuf. Douze. Il se met debout pour lire vingt. Le trait lui arrive au menton.", "\"Elle ne savait pas qu'on pouvait s'arrêter\", dit-il enfin. \"Elle l'aurait faite plus grande que sa mère.\" Et il rit, et il se mouche dans un copeau."],
    after: "Maurin a planté le montant au milieu de la place. Quand un enfant est trop petit pour les traits, il en ajoute un.",
  },
  steps: [
    { until: { done: ['heurtoir'] }, text: "Entrer poliment : d'abord, le heurtoir de l'Entrée." },
    { until: { done: ['paillasson'] }, text: "Tirer le cordon du salon pour faire le jour, et passer les volets de l'ouest : le paillasson est dans la Cuisine." },
    { until: { done: ['patere'], has: ['key'] }, text: "Prendre le placard de la Cuisine : une patère et une clé, dans la Chambre du plafond." },
    { until: { done: ['chaise'] }, text: "Refaire la nuit au salon, ouvrir la grille de la Buanderie, et prendre le placard à balais jusqu'à la chaise." },
    { until: { slain: ['warden'] }, text: "Se présenter au Portemanteau, au nord du salon." },
    { until: { slain: ['boss'] }, text: "On vous reçoit. Affronter la Maison dans la maison." },
  ],
};
