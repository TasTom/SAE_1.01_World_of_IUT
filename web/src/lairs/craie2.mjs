// The second dungeon of le Pays où rien ne s'efface: the wash house where nothing has rinsed since.
// One takes the right lye to each stain (`fill` and `pour`), crosses flagstones that keep every step
// (`creaks`, doormats rest them), beats, rinses and wrings in that order (`order`), and sets the three
// sluices (`toggle`) before reading the note that was left on the kitchen table.
const lye = (id, at, name, holds, tint, text) => ({ id, kind: 'fill', group: 'lessives', skin: 'pail', at, name, holds, tint, text: [text],
  already: [`Vous tenez déjà ${holds}. Une lessive à la fois, sinon elles font des histoires.`] });
const stain = (id, wants, at, name, tint, text, wrong) => ({ id, kind: 'pour', wants, skin: 'stainpatch', at, name, tint, text: [text], wrong: [wrong],
  empty: ["La tache vous regarde. Vous n'avez rien à lui verser."], already: ["Ce linge est blanc. Vous n'en revenez pas."] });
const beat = (id, step, at, name, tint, text) => ({ id, kind: 'order', step, group: 'gestes', skin: 'washboard', at, name, tint, text: [text],
  wrong: ["Le linge se roule en boule et vous gicle à la figure. Ce n'est pas dans cet ordre qu'on lave."] });
const sluice = (id, at, name) => ({ id, kind: 'toggle', skin: 'sluice', at, name, tint: [0.54, 0.78, 0.98],
  text: ["Vous levez la vanne. L'eau passe avec un soupir de soulagement."], off: ["Vous baissez la vanne. L'eau s'arrête net, vexée."] });

export default {
  part: 'lair2',
  name: "Le Lavoir qui ne rince pas", subtitle: "Quatre ans de lessive dans le même bain", walls: 'rock', floor: 'plank',
  door: [33, 121], size: [110, 96], out: [97, 90], entry: [97, 86], exit: [69, 60],
  sign: { name: "Un lavoir aux eaux grises", text: ["\"LAVOIR. Laisser l'eau comme vous l'avez trouvée.\"", "Quelqu'un a répondu, à la craie : \"Impossible autrement.\""] },
  tone: { wall: [118, 140, 150], rock: [104, 108, 118], paving: [210, 214, 214], wood: [140, 102, 74] }, light: [2.1, 2.1, 2.2],
  rooms: [
    { name: "La Descente au lavoir", shape: [88, 78, 18, 14], floor: 'cloth3' },
    { name: "La Buanderie des baquets", shape: [56, 74, 26, 18], floor: 'paving' },
    { name: "La Dalle aux pas", shape: [20, 74, 28, 18], floor: 'plank' },
    { name: "La Cour des battoirs", shape: { round: [22, 50, 16, 12], even: true }, floor: 'cloth4' },
    { name: "La Salle des vannes", shape: [4, 10, 30, 26], floor: 'moss' },
    { name: "Le Séchoir", shape: [42, 10, 30, 18], floor: 'paving' },
    { name: "Le Réduit du linge gardé", shape: [78, 8, 26, 20], floor: 'cloth1' },
    { name: "Le Grand Bassin", shape: { round: [70, 50, 22, 14], even: true }, floor: 'cloth2' },
  ],
  halls: [[80, 80, 10, 6], [46, 80, 12, 6], [20, 60, 6, 16], [14, 34, 6, 14], [32, 16, 12, 6], [70, 14, 10, 6], [88, 26, 6, 18], [84, 40, 10, 6]],
  floors: [{ color: 'cloth3', at: [[60, 78, 18, 10]] }, { color: 'cloth2', at: [{ round: [22, 50, 9, 6], even: true }] }, { color: 'cloth3', at: [{ round: [70, 50, 12, 7], even: true }] }],
  columns: [[104, 80], [90, 80], [80, 76], [58, 76], [46, 76], [22, 76], [70, 12], [44, 12], [101, 11], [81, 11], [84, 46], [56, 46], [84, 56], [56, 56]],
  creaks: {
    limit: 9, says: ["Vos traces s'ajoutent à toutes les autres, la dalle se souvient de chacune, et elles vous reconduisent au dernier paillasson."],
    at: [{ box: [20, 74, 28, 18] }],
    rugs: [{ color: 'cloth1', at: [[40, 80, 8, 6], [32, 84, 5, 4], [26, 76, 5, 4], [20, 82, 5, 5], [20, 74, 8, 3]] }],
  },
  monuments: [
    { model: 'footstone', blocks: [2, 1], wide: 2.4, tall: 1.2, even: true, at: [[103, 91], [90, 91], [59, 90], [44, 90], [30, 10], [100, 26]] },
    { model: 'stainedsheets', blocks: [3, 1], wide: 3.4, tall: 2.6, even: true, at: [[76, 90], [24, 90], [52, 26], [84, 8]] },
    { model: 'posterwall', blocks: [2, 1], wide: 2.8, tall: 2.8, even: true, at: [[72, 74], [8, 34], [50, 10], [64, 26], [90, 8], [82, 58]] },
    { model: 'bench', wide: 2.2, tall: 1.1, blocks: [2, 1], at: [[8, 12], [58, 12]] },
  ],
  torches: [[105, 79], [89, 79], [80, 75], [57, 75], [46, 75], [21, 75], [32, 52], [12, 50], [32, 11], [5, 34], [33, 34], [70, 11], [43, 11], [70, 26], [43, 26], [102, 9], [79, 9], [102, 26], [79, 26], [88, 50], [52, 50], [70, 37], [70, 63]],

  devices: [
    lye('cendre', [62, 76], "Le seau de cendre", "un seau de cendre", [0.62, 0.62, 0.66], "Vous le soulevez. La cendre se tasse, sérieuse."),
    lye('source', [69, 76], "La jarre d'eau de source", "une jarre d'eau de source", [0.56, 0.82, 0.98], "Vous la prenez. Elle est glacée et très claire : elle vient d'arriver."),
    lye('vinaigre', [76, 76], "La cruche de vinaigre", "une cruche de vinaigre", [0.96, 0.84, 0.44], "Vous la prenez. Elle sent si fort que le linge recule."),
    stain('tachevin', 'source', [59, 86], "La nappe au vin", [0.62, 0.12, 0.32], "L'eau de source emporte le vin dans un soupir rose.", "Le vin ne bouge pas. Il a ses habitudes."),
    stain('tacheboue', 'cendre', [67, 86], "La culotte à la boue", [0.52, 0.36, 0.2], "La cendre boit la boue. Le genou reparaît, tout neuf.", "La boue s'étale un peu plus, ravie."),
    stain('tacheencre', 'vinaigre', [75, 86], "La blouse à l'encre", [0.22, 0.26, 0.66], "Le vinaigre mord l'encre. Elle lâche prise en boudant.", "L'encre fait une autre tache à côté. Elle avait de la compagnie à offrir."),
    beat('battre', 0, [10, 50], "La pierre où l'on bat", [0.98, 0.72, 0.5], "Trois coups de battoir. Le linge rend quelque chose de gris."),
    beat('rincer', 1, [22, 42], "La pierre où l'on rince", [0.6, 0.82, 0.98], "L'eau passe à travers, et ressort un peu moins grise."),
    beat('tordre', 2, [34, 50], "La pierre où l'on tord", [0.82, 0.78, 0.96], "Vous tordez. Il sort une eau presque claire, pour la première fois depuis quatre ans."),
    sluice('vannehaute', [10, 18], "La vanne du haut"),
    sluice('vannemilieu', [18, 14], "La vanne du milieu"),
    sluice('vannebasse', [26, 30], "La vanne du bas"),
    { id: 'tordoir', skin: 'crank', weakens: true, at: [86, 52], name: "La manivelle du tordoir", tint: [0.86, 0.8, 0.62], text: ["Vous coincez la manivelle avec un battoir. Elle grince, et s'arrête pour la première fois depuis quatre ans.", "Dans le bassin, quelque chose de très large se détend d'un doigt."] },
  ],
  gates: [
    { id: 'porte-dalle', box: [50, 80, 1, 6], skin: 'softdoor', name: "La porte de la Dalle", when: { done: ['tachevin', 'tacheboue', 'tacheencre'] }, text: ["\"ON NE PASSE PAS AVEC DU LINGE SALE.\"", "Trois taches vous regardent, dans la Buanderie."] },
    { id: 'porte-linge', box: [14, 38, 6, 1], skin: 'thread', name: "Un rideau de linge mouillé", when: { done: ['battre', 'rincer', 'tordre'] }, text: ["Des draps trempés barrent le couloir, et giflent qui s'approche.", "Ils se calmeront quand la lessive sera faite, dans la Cour."] },
    { id: 'porte-sechoir', box: [36, 16, 1, 6], skin: 'softdoor', name: "La porte du Séchoir", when: { set: { vannehaute: true, vannemilieu: false, vannebasse: true } }, text: ["\"SÉCHOIR. Rien ne sèche tant que l'eau n'est pas réglée.\"", "Trois vannes attendent, dans la Salle des vannes."] },
    { id: 'porte-reduit', box: [74, 14, 1, 6], skin: 'softdoor', name: "La porte du Réduit", when: { slain: ['warden'] }, text: ["\"LINGE GARDÉ. Ne pas toucher.\"", "Le Battoir se tient devant, dressé, et ne connaît pas d'exception."] },
    { id: 'porte-bassin', box: [88, 34, 6, 1], skin: 'softdoor', name: "La porte du Grand Bassin", text: ["Une porte basse, gonflée d'eau, fermée à clef.", "La clef a glissé quelque part sur la Dalle aux pas."] },
  ],
  key: { name: "Clef du bassin", text: "Une clef verdie, qui goutte encore." },
  foes: [[94, 82, 0], [66, 86, 1], [32, 86, 0, 1], [42, 78, 1, 1], [28, 54, 2, 1], [16, 54, 3, 1], [26, 14, 0, 1], [12, 26, 1, 1], [62, 22, 2, 1], [50, 16, 3, 1], [88, 22, 3, 1], [98, 16, 2, 1], [82, 54, 1, 1], [58, 44, 0, 1]],
  warden: { name: "Le Battoir qui s'obstine", at: [58, 18], pattern: ['attack', 'heavy', 'brood', 'attack', 'sunder'], look: { body: 'battledore', tall: 2.9, tint: '#a4784c', glow: '#ffe4b8', light: [1.7, 1.4, 1], emitter: 'spark' },
    bestiary: ["Un battoir à linge grand comme un homme. Il a frappé la même nappe pendant quatre ans, et la tache est toujours là. Il le prend mal.", "Il frappe lourd au deuxième temps, ressasse au troisième et brise la garde au cinquième.", "Qu'on lui dise qu'il a fait ce qu'il a pu"] },
  boss: { name: "La Vieille Auréole", at: [70, 46], art: 'colossus', pattern: ['attack', 'brood', 'attack', 'heavy', 'gather', 'crush'], rage: ['brood', 'attack', 'heavy', 'gather', 'crush', 'attack'],
    look: { body: 'oldring', great: true, tall: 4.6, tint: '#9c4c64', glow: '#ffd0c4', light: [2.2, 1.3, 1.4], emitter: 'spark' },
    bestiary: ["La plus ancienne tache du canton, un rond de vin d'avant le voeu. Elle a avalé toutes les autres, et elle couve un papier plié.", "Elle ressasse au deuxième temps : gardez et excusez-vous. Elle frappe lourd au quatrième et prend son élan au cinquième : percez-la.", "\"Je ne partirai pas\""],
    fall: ["Elle pâlit par le bord, comme un nuage, puis par le milieu.", "Il reste sur la pierre un rond très clair, à peine visible. Dans un mois, on ne le verra plus."] },
  prize: { slot: 'armor', name: "Tablier de la lavandière", text: "Il a connu toutes les taches du canton et n'en craint plus aucune.", trait: { pure: 1, hp: 0.08 } },
  chests: [
    { id: 'coffre-clef', key: true, at: [24, 78], name: "Un panier de pinces à linge", loot: { elixir: 1 }, gold: 226 },
    { id: 'coffre-savons', at: [100, 24], name: "Une caisse de savons entiers", loot: { elixir: 1 }, material: 3, gold: 240 },
    { id: 'coffre-draps', at: [6, 34], name: "Une malle de draps pliés", loot: { tonic: 3 }, gold: 204 },
  ],
  keepsakes: [{ id: 'ruban', at: [30, 12], name: "Un ruban bleu", text: ["Un ruban d'enfant avec une grosse tache de mûre, qui sent encore le mois d'août.", "Quelqu'un l'a pendu là par un coin, pour qu'on le retrouve."] }],
  camps: [{ id: 'feu-descente', at: [102, 82], name: "Une lessiveuse sur son feu", text: "L'eau bout depuis quatre ans sans s'évaporer. Au moins, elle est chaude." }, { id: 'feu-sechoir', at: [46, 24], name: "Le poêle du séchoir", text: "Les draps pendent autour sans jamais sécher. On s'y réchauffe quand même." }],
  signs: [
    { id: 'note-lessive', at: [79, 90], name: "Le carnet de Baptistine", text: ["\"Le VIN à l'eau de source. La BOUE à la cendre.\"", "\"L'ENCRE au vinaigre. La honte, à rien.\""] },
    { id: 'note-gestes', at: [8, 48], name: "Une inscription dans la cour", text: ["\"On bat d'abord. On rince ensuite.\"", "\"On tord à la fin, quand l'eau est claire.\""] },
    { id: 'note-vannes', at: [8, 30], name: "Une plaque sur le mur", text: ["\"Pour rincer : ouvrir en HAUT et en BAS.\"", "\"La vanne du MILIEU reste fermée, sinon tout retombe dans le bain d'avant.\""] },
    { id: 'mot', at: [92, 12], name: "Le mot de Lucette", text: ["Un papier plié en deux, posé sur une pile de linge, comme s'il venait d'être écrit.", "\"La soupe est sur le feu. Je reviens tout de suite. L.\"", "L'encre brille encore."] },
  ],
  quest: {
    place: 'hamlet', giver: 'folk2', name: "Le ruban de Bertille",
    offer: ["Bertille montre sa natte, attachée avec une ficelle.", "\"Mon ruban bleu, on l'a porté au Lavoir avec une tache de mûre dessus. Il n'est jamais revenu.\"", "\"La tache, je m'en fiche. C'est le ruban.\""],
    reminder: "Le Lavoir qui ne rince pas s'ouvre aux Champs de neige ancienne. Le ruban est dans la Salle des vannes.",
    needs: [{ take: 'ruban', label: "Ruban retrouvé" }],
    complete: ["Bertille noue le ruban, tache comprise.", "Elle tourne la tête d'un côté, puis de l'autre.", "\"C'est le jour des mûres\", dit-elle. \"C'était un très bon jour. Celui-là, je veux bien qu'il reste.\""],
    after: "Bertille porte son ruban taché tous les dimanches.",
  },
  steps: [
    { until: { opened: 'porte-dalle' }, text: "Verser à chacune des trois taches la lessive qu'il lui faut, dans la Buanderie." },
    { until: { opened: 'porte-linge' }, text: "Traverser la Dalle de paillasson en paillasson, puis battre, rincer et tordre dans la Cour." },
    { until: { opened: 'porte-sechoir' }, text: "Régler les trois vannes, dans la Salle des vannes." },
    { until: { slain: ['warden'] }, text: "Passer le Battoir qui s'obstine, au Séchoir." },
    { until: { opened: 'porte-bassin' }, text: "Lire le mot au Réduit, puis ouvrir le Grand Bassin avec sa clef." },
    { until: { slain: ['boss'] }, text: "Effacer la Vieille Auréole." },
  ],
};
