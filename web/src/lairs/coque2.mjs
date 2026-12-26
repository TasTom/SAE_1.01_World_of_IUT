// The second dungeon of le Pays où rien ne casse: the cistern where every sob that could not
// break ended up. One sets three valves as the plumber left them (`toggle`), crosses a floor that
// weeps under each step (`creaks`, handkerchiefs rest it), gives a sob its three times in order
// (`order`), and reads which one belongs to the father.
const valve = (id, at, name, text, off) => ({ id, kind: 'toggle', skin: 'wheel', at, name, tint: [0.5, 0.8, 0.9], text: [text], off: [off] });
const breath = (id, step, at, name, tint, text) => ({ id, kind: 'order', step, group: 'sanglot', skin: 'peel', at, name, tint, text: [text],
  wrong: ["L'eau reflue d'un coup. Ce n'est pas dans cet ordre qu'on pleure."] });
const jar = (id, at, name, options, answer, text, done) => ({ id, kind: 'riddle', skin: 'phrase', at, name, tint: [0.72, 0.86, 0.98], options, answer, text,
  done: [done], wrong: ["La bouteille reste bouchée. Ce n'était pas cela."] });

export default {
  part: 'lair2',
  name: "La Citerne des sanglots retenus", subtitle: "Tout ce qui n'a pas pu éclater", walls: 'rock', floor: 'plank',
  door: [206, 54], size: [110, 96], out: [97, 90], entry: [97, 86], exit: [69, 60],
  sign: { name: "Une margelle couverte d'un lourd couvercle", text: ["\"CITERNE. Eau non potable. Très salée.\"", "Sous le couvercle, on entend quelqu'un qui retient sa respiration."] },
  tone: { wall: [96, 128, 148], rock: [74, 98, 118], paving: [168, 190, 200], wood: [108, 96, 90] }, light: [1.6, 2, 2.5],
  rooms: [
    { name: "La Margelle", shape: [88, 78, 18, 14], floor: 'cloth3' },
    { name: "La Salle des vannes", shape: [56, 74, 26, 18], floor: 'paving' },
    { name: "La Galerie des mouchoirs", shape: [20, 74, 28, 18], floor: 'plank' },
    { name: "Le Bassin des soupirs", shape: { round: [22, 50, 16, 12], even: true }, floor: 'cloth2' },
    { name: "Le Réservoir", shape: [4, 10, 30, 26], floor: 'moss' },
    { name: "La Salle des trois temps", shape: [42, 10, 30, 18], floor: 'paving' },
    { name: "Le Coffret de Basile", shape: [78, 8, 26, 20], floor: 'cloth1' },
    { name: "Le Fond de la citerne", shape: { round: [70, 50, 22, 14], even: true }, floor: 'cloth4' },
  ],
  halls: [[80, 80, 10, 6], [46, 80, 12, 6], [20, 60, 6, 16], [14, 34, 6, 14], [32, 16, 12, 6], [70, 14, 10, 6], [88, 26, 6, 18], [84, 40, 10, 6]],
  floors: [{ color: 'cloth3', at: [[60, 78, 18, 10]] }, { color: 'cloth2', at: [{ round: [22, 50, 9, 6], even: true }] }, { color: 'cloth4', at: [{ round: [70, 50, 12, 7], even: true }] }],
  columns: [[104, 80], [90, 80], [80, 76], [58, 76], [46, 76], [22, 76], [70, 12], [44, 12], [101, 11], [81, 11], [84, 46], [56, 46], [84, 56], [56, 56]],
  creaks: {
    limit: 9, says: ["Le plancher sanglote sous votre pied, de plus en plus fort, et vous ramène au dernier mouchoir."],
    at: [{ box: [20, 74, 28, 18] }],
    rugs: [{ color: 'cloth1', at: [[40, 80, 8, 6], [32, 84, 5, 4], [26, 76, 5, 4], [20, 82, 5, 5], [20, 74, 8, 3]] }],
  },
  monuments: [
    { model: 'nutpile', blocks: [2, 1], wide: 2.6, tall: 2, even: true, at: [[103, 91], [90, 91], [59, 90], [44, 90], [30, 10], [100, 26]] },
    { model: 'bales', blocks: [3, 1], wide: 3.4, tall: 2.4, even: true, at: [[76, 90], [24, 90], [52, 26], [84, 8]] },
    { model: 'panerack', blocks: [2, 1], wide: 2.8, tall: 3.4, even: true, at: [[72, 74], [8, 34], [50, 10], [64, 26], [90, 8], [82, 58]] },
    { model: 'bench', wide: 2.2, tall: 1.1, blocks: [2, 1], at: [[8, 12], [58, 12]] },
  ],
  torches: [[105, 79], [89, 79], [80, 75], [57, 75], [46, 75], [21, 75], [32, 52], [12, 50], [32, 11], [5, 34], [33, 34], [70, 11], [43, 11], [70, 26], [43, 26], [102, 9], [79, 9], [102, 26], [79, 26], [88, 50], [52, 50], [70, 37], [70, 63]],

  devices: [
    valve('vanneun', [62, 76], "La vanne rouillée", "La vanne tourne en grinçant : on entend de l'eau qui s'en va.", "Vous la refermez. L'eau s'arrête net."),
    valve('vannedeux', [69, 76], "La vanne de cuivre", "La vanne tourne sans un bruit : l'eau monte dans un tuyau.", "Vous la refermez. Le tuyau se vide."),
    valve('vannetrois', [76, 76], "La vanne emmaillotée", "La vanne tourne sous son chiffon : l'eau s'écoule goutte à goutte.", "Vous la refermez. La dernière goutte reste en l'air un instant."),
    breath('inspirer', 0, [10, 50], "La pierre qui inspire", [0.56, 0.82, 0.96], "La pierre se gonfle. Tout le bassin retient son souffle avec elle."),
    breath('retenir', 1, [22, 42], "La pierre qui retient", [0.66, 0.66, 0.9], "La pierre ne bouge plus. On compte sans le vouloir : un, deux, trois."),
    breath('lacher', 2, [34, 50], "La pierre qui lâche", [0.9, 0.94, 1], "La pierre soupire très longtemps, et le bassin se vide avec elle."),
    jar('bouteilleun', [10, 18], "Une bouteille : \"le soir où l'on rit trop fort\"", ["Du chagrin qui se cache", "De la joie toute simple", "Un peu de vin"], 0,
      ["L'étiquette dit : \"Le soir où l'on rit trop fort.\" Il manque ce qu'il y a dedans."], "\"Du chagrin qui se cache.\" La bouteille se débouche avec un petit bruit."),
    jar('bouteilledeux', [26, 30], "Une bouteille : \"quand un enfant dit que ça va\"", ["On le croit", "On reste un moment près de lui", "On change de sujet"], 1,
      ["L'étiquette dit : \"Quand un enfant dit que ça va.\" Il manque ce qu'il faut faire."], "\"On reste un moment près de lui.\" La bouteille pleure un peu, soulagée."),
    { id: 'seau', skin: 'pail', weakens: true, at: [86, 52], name: "La bonde de la citerne", tint: [0.66, 0.76, 0.86], text: ["Vous tirez la bonde. Des années d'eau salée s'en vont en tourbillonnant.", "Au fond, quelque chose de grand paraît soudain moins lourd."] },
  ],
  gates: [
    { id: 'porte-mouchoirs', box: [50, 80, 1, 6], skin: 'softdoor', name: "La porte de la Galerie", when: { set: { vanneun: true, vannedeux: false, vannetrois: true } }, text: ["\"GALERIE. Mettre les vannes comme le plombier les a laissées.\"", "Trois vannes, dans la salle. Le plombier a écrit un mot."] },
    { id: 'porte-reservoir', box: [14, 38, 6, 1], skin: 'thread', name: "Un rideau de perles d'eau", when: { done: ['inspirer', 'retenir', 'lacher'] }, text: ["Un rideau de gouttes immobiles barre le couloir.", "Il tombera quand on aura pleuré dans l'ordre, au Bassin."] },
    { id: 'porte-temps', box: [36, 16, 1, 6], skin: 'softdoor', name: "La porte des trois temps", when: { done: ['bouteilleun', 'bouteilledeux'] }, text: ["\"ON N'ENTRE QU'EN SACHANT ÉCOUTER.\"", "Deux bouteilles attendent, dans le Réservoir."] },
    { id: 'porte-coffret', box: [74, 14, 1, 6], skin: 'softdoor', name: "La porte du Coffret", when: { slain: ['warden'] }, text: ["\"COFFRET PRIVÉ.\"", "Le fontainier s'est assis devant, sa cruche sur les genoux."] },
    { id: 'porte-fond', box: [88, 34, 6, 1], name: "La porte du fond", text: ["Une trappe cerclée de cuivre, qui tremble à chaque soupir.", "La clef a coulé quelque part dans la Galerie des mouchoirs."] },
  ],
  key: { name: "Clef de la trappe", text: "Une clef verdie, encore humide, qui sent le sel." },
  foes: [[94, 82, 0], [66, 86, 1], [32, 86, 0, 1], [42, 78, 1, 1], [28, 54, 2, 1], [16, 54, 3, 1], [26, 14, 0, 1], [12, 26, 1, 1], [62, 22, 2, 1], [50, 16, 3, 1], [88, 22, 3, 1], [98, 16, 2, 1], [82, 54, 1, 1], [58, 44, 0, 1]],
  warden: { name: "Le Fontainier", at: [58, 18], pattern: ['attack', 'heavy', 'harden', 'attack', 'sunder'], look: { body: 'bonesetter', tall: 2.9, tint: '#5c8098', glow: '#c8f0ff', light: [1.1, 1.4, 1.8], emitter: 'spark' },
    bestiary: ["Il transporte les sanglots en cruche, du haut en bas, depuis huit ans. Il n'en a pas renversé une goutte, et il aurait bien voulu.", "Il frappe lourd au deuxième temps, durcit au troisième et brise la garde au cinquième.", "Qu'on le laisse poser sa cruche"] },
  boss: { name: "Le Sanglot retenu", at: [70, 46], art: 'colossus', pattern: ['attack', 'harden', 'attack', 'heavy', 'gather', 'crush'], rage: ['harden', 'attack', 'heavy', 'gather', 'crush', 'attack'],
    look: { body: 'heldsob', great: true, tall: 4.6, tint: '#5a90b8', glow: '#d0f0ff', light: [1.4, 1.7, 2.1], emitter: 'spark' },
    bestiary: ["Huit ans d'eau salée serrée en une seule boule, avec une gorge au milieu. Il tremble, et ne coule pas.", "Il durcit au deuxième temps : un coup simple rebondira. Il frappe lourd au quatrième et prend son élan au cinquième : percez-le.", "\"Pleurez, ça ira\""],
    fall: ["Il se fend de haut en bas, avec un bruit énorme et très ordinaire.", "L'eau vous arrive aux chevilles. Elle est tiède. Elle s'en va par la trappe en chantonnant."] },
  prize: { slot: 'armor', name: "Châle de veillée", text: "On l'a porté auprès de tous les lits du canton. Il tient chaud à qui reste à côté.", trait: { regen: 0.02, hp: 0.06 } },
  chests: [
    { id: 'coffre-clef', key: true, at: [24, 78], name: "Un panier à linge, plein de mouchoirs", loot: { elixir: 1 }, gold: 208 },
    { id: 'coffre-fioles', at: [100, 24], name: "Un coffret de fioles salées", loot: { elixir: 1 }, material: 3, gold: 222 },
    { id: 'coffre-reservoir', at: [6, 34], name: "Une malle au sec", loot: { tonic: 3 }, gold: 186 },
  ],
  keepsakes: [{ id: 'dent', at: [30, 12], name: "Une boîte à dents", text: ["Une boîte ronde, grande comme une noix. Elle est vide, et ne tinte pas.", "Sur le couvercle, peinte avec soin : une petite souris avec une lanterne."] }],
  camps: [{ id: 'feu-margelle', at: [102, 82], name: "Un feu de planches sèches", text: "Il est la seule chose sèche à des lieues. On s'y assied de très près." }, { id: 'feu-temps', at: [46, 24], name: "Le réchaud du fontainier", text: "Une tisane y refroidit depuis huit ans, couverte d'une soucoupe." }],
  signs: [
    { id: 'note-vannes', at: [79, 90], name: "Le mot du plombier", text: ["\"Rouillée : ouverte. Cuivre : fermée. Emmaillotée : ouverte.\"", "\"Je l'écris parce que je ne pourrai pas le dire sans pleurer, et je ne peux pas pleurer.\""] },
    { id: 'note-temps', at: [8, 48], name: "Une inscription au bord du bassin", text: ["\"On prend l'air. On le garde tant qu'on peut.\"", "\"Puis, à la fin seulement, on le laisse aller.\""] },
    { id: 'sanglot', at: [92, 12], name: "Une seule bouteille, sur un coussin", text: ["\"Sanglot de Basile. Nuit du noyer, près du matin.\"", "\"Retenu parce que le petit venait de s'endormir.\"", "\"Il a dit : je pleurerai demain. Il a demandé autre chose à la place.\""] },
  ],
  quest: {
    place: 'hamlet', giver: 'folk2', name: "La petite souris",
    offer: ["Nine remue sa dent avec la langue.", "\"La boîte pour la petite souris, on me l'a prise quand on a compris que mes dents ne tomberaient pas. Elle est à la Citerne, avec les choses tristes.\"", "\"Rapportez-la-moi. Des fois que.\""],
    reminder: "La Citerne des sanglots retenus s'ouvre au Bois des Nids pleins. La boîte est au Réservoir.",
    needs: [{ take: 'dent', label: "Boîte à dents retrouvée" }],
    complete: ["Nine prend la boîte et la secoue. Rien. Elle la pose sous son oreiller quand même.", "Elle vérifie que la petite souris a bien sa lanterne.", "\"Elle se perd peut-être\", dit-elle. \"C'est loin, et ça fait longtemps.\""],
    after: "Nine dort avec la boîte sous l'oreiller. Elle remue la dent tous les soirs, avec méthode.",
  },
  steps: [
    { until: { opened: 'porte-mouchoirs' }, text: "Mettre les trois vannes comme le plombier les a laissées." },
    { until: { opened: 'porte-reservoir' }, text: "Traverser la Galerie de mouchoir en mouchoir, puis pleurer dans l'ordre au Bassin." },
    { until: { opened: 'porte-temps' }, text: "Faire parler les deux bouteilles du Réservoir." },
    { until: { slain: ['warden'] }, text: "Passer le Fontainier, dans la Salle des trois temps." },
    { until: { opened: 'porte-fond' }, text: "Lire la bouteille au Coffret, puis ouvrir la trappe avec la clef." },
    { until: { slain: ['boss'] }, text: "Laisser éclater le Sanglot retenu." },
  ],
};
