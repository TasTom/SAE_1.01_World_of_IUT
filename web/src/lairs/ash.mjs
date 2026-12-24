// The dungeon of les Terres de scories: a prison in a ring around a well of fire. One
// goes round it, ward after ward, breaking three chains; then the fire on the
// bridge dies and the well can be crossed.
export default {
  name: 'Le Puits des serments', subtitle: 'On y descendait pour une promesse',
  door: [98, 90], size: [84, 70], out: [41, 67], entry: [41, 64], exit: [53, 26],
  sign: { name: 'Le règlement du puits', text: ['"Article 1 : une promesse est une dette. Article 2 : une dette est une chaîne."', '"Article 3 : visites interdites."', 'Il fait très chaud en bas, et le geôlier n\'a jamais perdu un combat.'] },
  light: [2.4, 1, 0.35],
  rooms: [
    { name: 'Le Greffe', shape: [4, 54, 76, 15] },
    { name: 'Le Quartier des petites promesses', shape: [4, 16, 16, 38] },
    { name: 'Le Quartier des serments d\'amour', shape: [4, 4, 76, 12] },
    { name: 'Le Quartier des serments de sang', shape: [64, 16, 16, 38] },
    { name: 'Le Cœur du puits', shape: [20, 16, 44, 38], floor: 'flagstone' },
  ],
  partitions: [
    [4, 53, 6, 1], [13, 53, 7, 1], [20, 4, 1, 5], [20, 12, 1, 4], [63, 4, 1, 5], [63, 12, 1, 4], [64, 53, 7, 1], [74, 53, 6, 1],
    [4, 22, 7, 1], [4, 32, 7, 1], [4, 42, 7, 1], [32, 4, 1, 6], [44, 4, 1, 6], [54, 4, 1, 6], [73, 24, 7, 1], [73, 35, 7, 1], [73, 45, 7, 1],
    [20, 62, 1, 7], [62, 62, 1, 7],
  ],
  pools: [{ liquid: 'lava', at: [[20, 16, 44, 38]] }],
  floors: [{ color: 'flagstone', at: [[28, 23, 28, 24], [40, 47, 4, 7]] }],
  runners: [[[41, 68], [41, 40]]],
  columns: [[30, 25], [52, 43], [30, 43], [34, 57], [47, 57]],
  monuments: [{ model: 'stoneB', paint: 'wall', wide: 1, tall: 1.4, at: [[5, 17], [5, 27], [5, 37], [78, 19], [78, 29], [78, 40], [35, 5], [48, 5], [57, 5]] }, { model: 'crate', wide: 1, tall: 1, at: [[22, 67], [23, 67], [60, 67], [59, 67], [5, 67], [78, 67]] }],
  torches: [[37, 67], [46, 67], [24, 56], [58, 56], [6, 52], [18, 30], [18, 44], [6, 20], [22, 14], [40, 14], [61, 14], [66, 30], [66, 44], [78, 22], [30, 31], [53, 31], [30, 39], [53, 39]],

  devices: [
    { id: 'chaine-1', group: 'chaines', skin: 'lever', at: [7, 19], name: 'La chaîne des petites promesses', text: ['"Je passerai demain." "Je te le rendrai." Des milliers, enfilées comme des perles.', 'Vous tirez. Elles tombent en pluie.'], done: ['La dernière chaîne cède. Sur le pont du puits, le feu s\'éteint.'] },
    { id: 'chaine-2', group: 'chaines', skin: 'lever', at: [59, 6], name: 'La chaîne des serments d\'amour', text: ['"Toujours", dit chaque maillon. Certains sont encore chauds.', 'Vous tirez, doucement.'], done: ['La dernière chaîne cède. Sur le pont du puits, le feu s\'éteint.'] },
    { id: 'chaine-3', group: 'chaines', skin: 'lever', at: [77, 50], name: 'La chaîne des serments de sang', text: ['Celle-là ne porte aucun mot. Elle est très lourde.', 'Vous tirez de tout votre poids.'], done: ['La dernière chaîne cède. Sur le pont du puits, le feu s\'éteint.'] },
    { id: 'registre', skin: 'book', weakens: true, at: [77, 32], name: 'Le registre du geôlier', tint: [0.75, 0.25, 0.2], text: ['Tous les noms y sont. Le dernier est celui du geôlier lui-même.', 'Vous arrachez la page. Loin de là, quelqu\'un lâche ses clés.'] },
  ],
  gates: [
    { id: 'amour', box: [20, 9, 1, 3], name: 'La grille des amoureux', when: { slain: ['warden'] }, text: ['La grille n\'a pas de serrure, seulement un gardien.', 'La Porte-clés veille au nord du quartier des petites promesses.'] },
    { id: 'sang', box: [63, 9, 1, 3], name: 'La grille rouge', when: { done: ['chaine-2'] }, text: ['Elle est fermée par une chaîne, qui part vers une cellule toute proche.'] },
    { id: 'retour', box: [71, 53, 3, 1], name: 'La grille du greffe', when: { done: ['chaine-3'] }, text: ['On ne sort par ici qu\'après avoir fait tout le tour.'] },
    { id: 'pont', box: [40, 51, 4, 1], skin: 'fire', name: 'Le feu du pont', when: { done: ['chaine-1', 'chaine-2', 'chaine-3'] }, text: ['Le feu monte des chaînes qui pendent sous le pont.', 'Trois chaînes, une par quartier. On commence à l\'ouest.'] },
  ],
  foes: [[26, 60, 0], [56, 60, 1], [10, 58, 1], [15, 47, 0], [7, 37, 1], [14, 28, 0, 1], [28, 10, 1, 1], [38, 8, 0, 1], [49, 11, 1, 1], [70, 12, 0, 1], [68, 28, 1, 1], [76, 41, 0, 1]],
  warden: { name: 'La Porte-clés', at: [12, 13], pattern: ['attack', 'sunder', 'drain', 'heavy'], look: { model: 'skeleton', tall: 2.8, tint: '#c05838', wears: ['chains'], glow: '#ffd070' },
    bestiary: ['Elle connaît chaque clé par son bruit. Elle ne connaît plus un seul prisonnier.', 'Elle casse votre armure puis draine ; gardez au quatrième temps.', 'Eau'] },
  boss: { name: 'Le Grand Geôlier', at: [42, 32], art: 'ash-boss', pattern: ['attack', 'heavy', 'sunder', 'drain'], rage: ['heavy', 'sunder', 'heavy', 'attack'],
    look: { model: 'skeleton', tall: 4.2, tint: '#ff7a38', wears: ['chains', 'crown'], glow: '#ffb050', light: [2.4, 0.9, 0.25] },
    bestiary: ['Il a promis de ne laisser sortir personne. Il a tenu parole, c\'est tout le drame.', 'Coup lourd au deuxième temps, puis brise-garde ; gardez tôt, attaquez ensuite.', 'Eau'],
    fall: ['Le Geôlier cherche une clé à sa ceinture, la bonne, et ouvre sa propre porte.', '"J\'avais promis", dit-il. Personne ne lui en veut. Le puits se tait.'] },
  prize: { slot: 'armor', name: 'Cuirasse des promesses rompues', text: 'Chaque maillon fut une dette. Maintenant, ils vous protègent.', trait: { thorns: 0.4 } },
  chests: [
    { id: 'coffre-greffe', at: [8, 66], name: 'La caisse des cautions', loot: { tonic: 2 }, gold: 40 },
    { id: 'coffre-cellule', at: [6, 29], name: 'Une cachette sous un lit', loot: { elixir: 1 }, gold: 34 },
    { id: 'coffre-lettre', at: [35, 7], name: 'Des lettres nouées', loot: { elixir: 1 }, material: 3, gold: 38 },
    { id: 'coffre-sang', at: [77, 21], name: 'Un poignard et sa bourse', loot: { elixir: 1 }, gold: 50 },
  ],
  camps: [{ id: 'feu-greffe', at: [32, 64], name: 'Le feu du greffier', text: 'Le greffier brûlait les plaintes pour se chauffer. Elles brûlent bien.' }, { id: 'feu-sang', at: [68, 48], name: 'Un feu de gardien', text: 'Trois tabourets, un jeu de dés. La partie n\'est pas finie.' }],
  signs: [
    { id: 'plan', at: [45, 63], name: 'Le plan du puits', text: ['"Petites promesses à l\'ouest. Amour au nord. Sang à l\'est."', '"Les visiteurs suivent le sens de la visite."'] },
    { id: 'mur', at: [7, 40], name: 'Un mur de cellule', text: ['"J\'ai promis de rappeler. J\'ai oublié. Onze ans."', 'Onze traits. Le dernier est très droit.'] },
  ],
  quest: {
    giver: 'folk0', name: 'Onze ans de retard',
    offer: ['Hesse laisse tomber sa pelle et ne la ramasse pas tout de suite.', '"Mon frère avait promis de me rappeler son nouveau nom, quand il serait libre. C\'est long, onze ans, pour un nom."', '"Ceux qui oublient leurs promesses finissent au Puits, dans les Forges sans maîtres. Allez voir les murs. Il écrivait partout."'],
    reminder: 'Le Puits des serments est au sud, dans les Forges sans maîtres. Cherchez un mur écrit, puis défaites les chaînes.',
    needs: [{ read: 'mur', label: 'Mur du frère de Hesse lu' }, { take: ['chaine-1', 'chaine-2', 'chaine-3'], label: 'Chaînes défaites' }],
    complete: ['Hesse écoute le mur, mot par mot. Onze traits. Le dernier est très droit.', 'Quelqu\'un tousse derrière vous. Un homme maigre, couvert de suie, cherche ses mots depuis un moment.', '"Je devais te rappeler", dit-il. Hesse lui tend la pelle. "Tiens. On est en retard."'],
    after: 'Deux pelles raclent les scories, maintenant. Elles ne sont jamais d\'accord sur le rythme.',
  },
  steps: [
    { until: { slain: ['warden'] }, text: 'Rompre trois chaînes. La Porte-clés barre le chemin, au nord-ouest.' },
    { until: { done: ['chaine-1', 'chaine-2', 'chaine-3'] }, text: 'Rompre les trois chaînes : ouest, nord, puis est.' },
    { until: { slain: ['boss'] }, text: 'Le feu du pont est mort. Vaincre le Grand Geôlier au centre du puits.' },
  ],
};
