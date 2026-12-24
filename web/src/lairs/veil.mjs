// The dungeon of les Hautes brumes: a library. Four torn pages lie among the shelves; once
// read together, they answer the question asked at the reading desk.
const shelf = (at, wide = 8) => ({ model: 'shelf', blocks: [wide, 1], wide, tall: 2, even: true, at });
export default {
  name: 'Les Rayons interdits', subtitle: 'Chut',
  door: [111, 66], size: [102, 72], out: [50, 69], entry: [50, 66], exit: [66, 8],
  sign: { name: 'Une fiche cartonnée', text: ['"Cote : INTERDIT. Titre : interdit. Résumé : non."', 'Au dos, au crayon : "C\'est pourtant une belle histoire."', 'Le silence, en bas, a de très bonnes oreilles.'] },
  light: [1.5, 1.1, 2],
  rooms: [
    { name: 'L\'Accueil', shape: [42, 60, 17, 11] },
    { name: 'La Grande Réserve', shape: [15, 20, 71, 35] },
    { name: 'Le Cabinet des soupirs', shape: [3, 26, 9, 22] },
    { name: 'L\'Atelier de reliure', shape: [89, 26, 10, 22] },
    { name: 'La Chambre de l\'Index', shape: [30, 3, 41, 13] },
  ],
  halls: [[48, 55, 5, 5], [12, 36, 3, 3], [86, 36, 3, 3], [48, 16, 5, 4]],
  runners: [[[50, 70], [50, 48]], [[50, 24], [50, 8]]],
  columns: [[34, 6], [65, 6], [34, 11], [65, 11]],
  monuments: [
    shelf([[22, 25], [33, 25], [66, 25], [78, 25], [27, 31], [40, 31], [60, 31], [72, 31], [21, 37], [33, 37], [67, 37], [80, 37], [27, 43], [40, 43], [60, 43], [73, 43], [21, 49], [33, 49], [67, 49], [80, 49]]),
    shelf([[42, 4], [57, 4]], 10), shelf([[92, 27], [7, 27]], 5),
    { model: 'barrel', wide: 0.9, tall: 0.9, at: [[90, 46], [91, 46], [43, 61], [58, 69]] },
  ],
  torches: [[43, 69], [57, 61], [16, 21], [84, 53], [84, 21], [16, 53], [45, 53], [55, 53], [45, 21], [55, 21], [46, 37], [54, 37], [4, 46], [97, 46], [31, 14], [69, 14], [31, 4], [69, 4]],

  devices: [
    { id: 'page-1', group: 'pages', skin: 'book', at: [5, 42], name: 'Une page qui soupire', tint: [0.7, 0.5, 1], text: ['"...et elle eut mal, si mal qu\'elle en fit une chanson."', 'Le mot "mal" est rayé. L\'encre de la rature est grise, très ancienne, presque effacée.'], done: ['Vous avez les quatre pages. Au pupitre du nord, quelqu\'un attend votre réponse.'] },
    { id: 'page-2', group: 'pages', skin: 'book', at: [96, 32], name: 'Une page recousue', tint: [0.7, 0.5, 1], text: ['"...il l\'aima sans le dire, ce qui fit beaucoup de bruit."', 'Le mot "aima" est rayé d\'une encre brune, sèche depuis longtemps.'], done: ['Vous avez les quatre pages. Au pupitre du nord, quelqu\'un attend votre réponse.'] },
    { id: 'page-3', group: 'pages', skin: 'book', at: [17, 23], name: 'Une page pliée en bateau', tint: [0.7, 0.5, 1], text: ['"...puis ils partirent en voyage, et tout alla mieux, sauf la pluie."', 'Le mot "voyage" est rayé. L\'encre est noire, encore brillante.'], done: ['Vous avez les quatre pages. Au pupitre du nord, quelqu\'un attend votre réponse.'] },
    { id: 'page-4', group: 'pages', skin: 'book', at: [83, 51], name: 'Une page blanche', tint: [0.7, 0.5, 1], text: ['Tout est rayé. L\'encre est humide et tache vos doigts.', 'En la tenant contre la lampe, on lit quand même : "Fin. Heureuse."'], done: ['Vous avez les quatre pages. Au pupitre du nord, quelqu\'un attend votre réponse.'] },
    { id: 'pupitre', kind: 'riddle', skin: 'stele', at: [54, 23], name: 'Le pupitre du nord', options: ['L\'amour', 'La douleur', 'Le voyage'], answer: 1, text: ['Une voix d\'archives : "Quatre mots ont été rayés. Lequel le fut en premier ?"', 'L\'encre vieillit. Elle ne sait pas mentir.'], wrong: ['"Non. Relisez. Regardez l\'encre, pas les mots."'], done: ['"La douleur, oui. Après elle, tout le reste était facile à rayer."', 'Si les quatre pages sont lues, le rideau du nord se lève.'] },
    { id: 'encrier', skin: 'lever', weakens: true, at: [97, 41], name: 'La réserve d\'encre', text: ['Vous videz l\'encre dans le caniveau. Elle part en marmonnant.', 'Sans elle, l\'Index ne pourra plus rien rayer.'] },
  ],
  gates: [{ id: 'rideau', box: [48, 17, 5, 1], skin: 'veil', name: 'Le rideau de silence', when: { done: ['page-1', 'page-2', 'page-3', 'page-4', 'pupitre'] }, text: ['Vos pas, vos mots, votre souffle : le rideau garde tout.', 'Il s\'ouvrira à qui aura lu les quatre pages et répondu au pupitre.'] }],
  foes: [[46, 46, 1], [27, 28, 0], [75, 28, 1], [22, 40, 1, 1], [36, 34, 0], [64, 34, 1, 1], [78, 40, 0, 1], [30, 46, 0], [70, 46, 1, 1], [8, 32, 1, 1], [50, 30, 0, 1]],
  warden: { name: 'Le Relieur', at: [92, 37], pattern: ['attack', 'drain', 'attack', 'sunder', 'heavy'], look: { human: { variant: 'scout', colors: ['#c8b8d8', '#e8e0f0', '#5a4068', '#8a70b0', '#3a3050', '#4a3078', '#a880d8', '#e8d090'] }, tall: 2.8 },
    bestiary: ['Il recoud les livres avec ce qu\'il a sous la main. Souvent, c\'est une main.', 'Cinq temps : gardez au dernier, juste après le brise-garde.', 'Lumiere'] },
  boss: { name: 'L\'Index', at: [50, 8], art: 'veil-boss', pattern: ['attack', 'drain', 'sunder', 'heavy'], rage: ['drain', 'heavy', 'drain', 'heavy'],
    look: { body: 'index', tall: 3.6, tint: '#8a4a70', glow: '#b48cff', hover: 0.35, light: [1.2, 0.8, 2.2], emitter: 'spark' },
    bestiary: ['La liste de tout ce qu\'il ne faut pas lire. À force, elle est devenue passionnante.', 'Elle vide votre braise quand elle s\'emporte ; frappez à la lame et gardez au coup lourd.', 'Lumiere'],
    fall: ['Les livres tombent un par un, ouverts, à des pages que personne n\'avait lues.', 'Le cristal chuchote un dernier titre. C\'est le vôtre. Il n\'est pas rayé.'] },
  prize: { slot: 'weapon', name: 'Coupe-papier du censeur', text: 'Il a coupé mille histoires. Il vous en doit une.', trait: { bleed: 0.7 } },
  chests: [
    { id: 'coffre-relieur', at: [97, 29], name: 'Le tiroir du relieur', loot: { elixir: 1 }, material: 3, gold: 44 },
    { id: 'coffre-soupirs', at: [4, 30], name: 'Une boîte à mouchoirs', loot: { tonic: 3 }, gold: 30 },
    { id: 'coffre-reserve', at: [84, 23], name: 'Un livre creusé', loot: { elixir: 2 }, gold: 48 },
  ],
  camps: [{ id: 'feu-accueil', at: [46, 64], name: 'La lampe de l\'accueil', text: 'La chaise est confortable. Vous lisez la même ligne quatre fois.' }, { id: 'feu-reserve', at: [50, 40], name: 'Un poêle à l\'étroit', text: 'Un écriteau : "Feu interdit." C\'est pour ça qu\'il est caché.' }],
  signs: [
    { id: 'reglement', at: [55, 64], name: 'Le règlement de la salle', text: ['"Quatre pages manquent. Le lecteur qui les trouvera est prié de ne pas les lire."', '"Le lecteur qui les aura lues est prié de répondre au pupitre."'] },
    { id: 'fiche', at: [40, 46], name: 'Une fiche d\'emprunt', text: ['Le même nom, chaque semaine, pendant trente ans.', 'Puis : "Ouvrage retiré. Lecteur aussi."'] },
  ],
  keepsakes: [{ id: 'livre', at: [92, 45], name: 'Un livre retiré', text: ['"Recueil de berceuses". La couverture est recousue de travers, avec du fil rouge.', 'Sur la fiche, le même nom chaque semaine. C\'est le livre le plus emprunté de la maison.'] }],
  quest: {
    giver: 'folk0', name: 'La lectrice du mardi',
    offer: ['Nora vous fait signe d\'approcher. Une plaque chuchote, trop bas pour vous.', '"C\'est ma mère. Elle empruntait toujours le même livre, le mardi, pour me le lire. Puis le livre a été interdit, et elle a cessé de chanter."', '"Les Rayons interdits sont sous les Archives du dernier rêve. Trouvez sa fiche. Trouvez le livre. Et cette chose qui raye les titres, arrêtez-la."'],
    reminder: 'Les Rayons interdits sont sous les Archives du dernier rêve. Un livre interdit passe sûrement par la reliure.',
    needs: [{ read: 'fiche', label: 'Fiche d\'emprunt lue' }, { take: 'livre', label: 'Livre retiré retrouvé' }],
    complete: ['Nora ouvre le livre au milieu, sans chercher. Il s\'ouvre tout seul à cette page.', 'Elle chante faux, trop bas, et pas très longtemps.', 'Une seconde plus tard, la plaque reprend l\'air. Juste, cette fois. À deux voix.'],
    after: 'Le mardi, la place se tait. Nora ouvre le livre, et l\'écho tourne les pages.',
  },
  steps: [
    { until: { done: ['page-1', 'page-2', 'page-3', 'page-4'] }, text: 'Lire les quatre pages arrachées : dans les deux cabinets et aux coins de la Réserve.' },
    { until: { done: ['pupitre'] }, text: 'Répondre au pupitre, au nord de la Réserve.' },
    { until: { slain: ['boss'] }, text: 'Le rideau est levé. Vaincre l\'Index.' },
  ],
};
