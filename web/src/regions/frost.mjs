// La Couronne de givre: the whole region in one file. Pure data, no code.
// Every field is explained in docs/REGION_FORMAT.md. Check a change with
//   node tools/check-region.mjs frost
import lair from '../lairs/frost.mjs';

export default {
  lair,
  story: { id: 'frost', name: 'La Couronne de givre', town: 'Aubegivre', theme: 'snow', rank: 5,
    places: ['Les Champs du silence', 'Le Jardin sous la glace', 'Le Tombeau des saisons', 'Le Trône de l\'hiver'],
    keeper: 'Edda, veilleuse des graines', main: 'Un printemps prisonnier', material: 'Cristal de givre', relic: 'Graine du premier jour',
    weapon: 'Lance des aurores', armor: 'Cotte des aurores', boss: 'La Reine immobile', foes: ['Loup de givre', 'Chevalier sous glace'],
    intro: 'Les saisons ont été enfermées dans un tombeau. Edda garde des graines que personne n\'a vues fleurir depuis trois générations.',
    clue: 'Une graine ne demande ni un grand brasier ni le gel. Elle attend l\'eau rendue liquide par la chaleur d\'une main.',
    question: 'Que donner à la graine gelée ?', options: ['La glace la plus pure', 'Quelques gouttes d\'eau tiède', 'Les cendres du brasier'], answer: 1,
    lore: ['Les graines furent offertes aux enfants pour qu\'aucun hiver ne leur vole l\'idée du printemps.', 'La reine arrêta les saisons pour conserver un jardin. Elle conserva surtout le jour de sa perte.'],
    stranger: 'Un jardinier en exil', dilemma: 'Il possède deux graines. Faut-il les confier à tous, ou en garder une à l\'abri du prochain hiver ?',
    choices: ['Planter les deux dans le jardin commun', 'Conserver une graine dans les archives'], aftermath: ['Un jardin commun grandit sous les premières aurores.', 'Les archives gardent une semence pour les hivers à venir.'],
    relief: 'Une bataille de boules de neige interrompt chaque jour les réunions du conseil.' },

  zone: {
    since: 6,
    size: [168, 112],
    entry: [3, 56],

    parts: [
      { name: "Le Trône de l'hiver", levels: '24 à 25', box: [106, 68, 62, 44], ground: ['snowground', 'stonefloor'],
        was: 'keep', arrive: [116, 90], growth: { kinds: ['dead', 'rock'], thickets: 0.14, lone: 0.014 } },
      { name: "Le Tombeau des saisons", levels: '23 à 24', box: [102, 0, 66, 68], ground: ['snowground', 'rockfloor'],
        was: 'crypt', arrive: [106, 38], growth: { kinds: ['pine', 'rock', 'dead'], thickets: 0.26, lone: 0.02 } },
      { name: "Le Jardin sous la glace", levels: '23 à 24', box: [52, 26, 50, 56], ground: ['snowground', 'snowground'],
        was: 'shrine', arrive: [60, 52], growth: { kinds: ['pine', 'dead'], thickets: 0.2, lone: 0.02 } },
      { name: "Les Champs du silence", levels: '22 à 23', ground: ['snowground', 'snow'],
        was: 'wild', arrive: [3, 56], growth: { kinds: ['pine', 'pine', 'rock', 'pine'], thickets: 0.34, lone: 0.03 } },
    ],

    // A lake frozen hard enough to walk on. The garden is an isle in its middle.
    frozen: [[70, 54, 18], [86, 50, 15], [62, 62, 13], [92, 62, 12], [22, 22, 7], [140, 52, 8]],
    ponds: [[82, 66, 2.5], [58, 46, 2]],

    ridges: [
      // The white wall around the throne.
      { width: 2.5, points: [[107, 111], [107, 74], [126, 68], [167, 70]] },
      { width: 2, points: [[1, 38], [16, 36], [28, 42]] },
      { width: 2, points: [[60, 1], [66, 14], [82, 20], [98, 12], [104, 1]] },
      { width: 1.8, points: [[56, 92], [74, 88], [92, 92], [104, 88]] },
    ],

    ways: [
      { width: 1.4, points: [[1, 56], [16, 56], [32, 52], [48, 54], [62, 54], [76, 54], [90, 58], [98, 72], [101, 90], [118, 90], [140, 90]] },
      { width: 1, points: [[90, 58], [102, 44], [112, 34], [124, 30], [126, 20]] },
      { width: 0.9, points: [[32, 52], [36, 38], [30, 26], [44, 14]] },
      { width: 0.9, points: [[32, 52], [30, 72], [18, 86], [34, 100], [54, 102]] },
      { width: 0.9, points: [[124, 30], [142, 36], [154, 48], [152, 60]] },
      { width: 0.9, points: [[48, 54], [48, 74], [44, 88], [54, 102]] },
      { width: 0.9, points: [[54, 102], [76, 102], [96, 100], [101, 90]] },
    ],

    walls: [
      { box: [115, 10, 24, 17], floor: 'flagstone' },
      { box: [128, 78, 27, 25], floor: 'flagstone', gaps: [[128, 86, 1, 9]] },
      { box: [40, 8, 11, 10], gaps: [[43, 17, 3, 1]] },
    ],

    monuments: [
      // The garden: a ring of pillars around one seed. The throne: spikes of ice.
      { model: 'column', paint: 'wall', wide: 1.2, tall: 2.6, ring: { at: [76, 49], radius: 7, count: 9 } },
      { model: 'crystal', paint: 'snow', wide: 1, tall: 3.4, at: [[146, 82], [150, 86], [152, 91], [150, 96], [146, 99], [136, 81], [136, 100], [142, 80], [142, 101]] },
      { model: 'crystal', paint: 'snow', wide: 0.7, tall: 1.8, at: [[55, 60], [66, 66], [84, 42], [97, 52], [88, 68], [70, 40], [20, 18], [144, 55]] },
      { model: 'stoneA', paint: 'wall', wide: 1.1, tall: 1.5, at: [[119, 14], [123, 14], [130, 14], [134, 14], [119, 22], [134, 22]] },
      { model: 'fence', blocks: [5, 1], wide: 5, tall: 0.9, even: true, at: [[12, 64], [19, 64], [12, 71], [19, 71]] },
    ],

    clearings: [[76, 49, 9], [140, 90, 8], [15, 60, 5], [126, 20, 7], [100, 86, 5]],

    places: {
      relic: [46, 11], resources: [[29, 24], [153, 61], [75, 104]], lore: [[80, 46], [136, 13]],
      puzzle: [76, 49], stranger: [66, 57], supplies: [120, 12], foes: [[24, 54], [121, 32]], boss: [143, 90],
    },

    creatures: [
      { foe: 0, glyph: 'shade', at: [[36, 42, 22], [31, 66, 22], [20, 84, 22], [44, 80, 23], [72, 103, 23], [92, 101, 23], [104, 42, 23], [150, 44, 24]] },
      { foe: 1, glyph: 'shade', at: [[40, 22, 22], [90, 55, 23], [99, 76, 24], [128, 23, 24], [132, 84, 25], [132, 96, 25]] },
    ],

    camps: [
      { id: 'camp-shore', at: [50, 50], name: "Le feu de la rive blanche" },
      { id: 'camp-wall', at: [97, 86], name: "Le feu sous la muraille" },
    ],
    chests: [
      { id: 'chest-sled', at: [57, 104], name: "Un traîneau renversé", loot: { tonic: 2 }, gold: 14 },
      { id: 'chest-lake', at: [89, 40], name: "Un coffre pris dans la glace", loot: { tonic: 1 }, gold: 18 },
      { id: 'chest-queen', at: [152, 80], name: "Le coffre de la reine", loot: { elixir: 1 }, gold: 20 },
      { id: 'chest-seeds', at: [136, 24], name: "Le casier des semences", loot: { tonic: 1 }, gold: 10 },
    ],
    signs: [
      { id: 'sign-fields', at: [10, 53], name: "La borne sous la neige", text: ["Tout droit : le lac. Il porte, si l'on ne court pas.", "Au nord et au sud, il n'y a plus que des champs."] },
      { id: 'sign-shore', at: [52, 57], name: "Le poteau de la rive", text: ["Le jardin est au milieu du lac.", "Au nord-est : le Tombeau. Au sud-est : le Trône."] },
      { id: 'sign-wall', at: [98, 93], name: "La pierre gelée", text: ["Le mur blanc ne fond qu'au printemps.", "Le jardin sous la glace sait en faire un."] },
      { id: 'grave-spring', at: [122, 17], name: "La dalle du printemps", text: ["\"Ici repose le printemps, que l'on réveillera.\"", "La dernière ligne a été rayée, puis regravée."] },
      { id: 'grave-autumn', at: [131, 17], name: "La dalle de l'automne", text: ["\"Ici repose l'automne. Il n'a rien demandé.\"", "Quelqu'un a posé une feuille rousse, encore entière."] },
    ],
    people: [
      { id: 'folk-solveig', at: [15, 61], name: "Solveig, éleveuse de rennes", text: "Le silence, ici, c'est quand même du bruit : écoutez la neige." },
      { id: 'folk-bertil', at: [53, 47], name: "Bertil, pêcheur sur glace", text: "Je fais un trou, j'attends. L'hiver est un métier patient." },
      { id: 'folk-ingrid', at: [112, 38], name: "Ingrid, tailleuse de dalles", text: "Quatre saisons, quatre dalles. J'en ai gravé deux de ma main." },
    ],
    lights: [[132, 80], [132, 100], [118, 24], [72, 45], [80, 53]],

    barrier: { id: 'ice', x: 107, from: 80, to: 100, name: "Le mur de givre", text: ["La glace ferme la passe. Une ombre assise se devine derrière.", "Rien ne pousse ici. Le jardin, au milieu du lac, pourrait changer cela."] },
  },

  errands: [
    {
      id: 'frost.pack', town: 'frost.wild', giver: 'frost.folk-solveig', name: "La meute des champs",
      offer: ["Solveig compte ses rennes sans bouger les lèvres.", "Quatre loups de givre tournent dans les champs, au nord et au sud. Ils ne chassent pas, ils attendent.", "Je n'aime pas qu'on attende mes bêtes."],
      reminder: "Quatre loups rôdent dans les Champs du silence.",
      complete: ["Solveig siffle un air bref. Les rennes baissent la tête et broutent.", "\"Ils respirent. Moi aussi.\" Elle vous tend deux fioles tièdes."],
      after: "Solveig recoud une bride en fredonnant pour ses bêtes.",
      needs: [{ kind: 'slain', ids: ['frost.roam0-1', 'frost.roam0-2', 'frost.roam0-3', 'frost.roam0-4'], label: "Loups des champs abattus" }],
      reward: { gold: 36, xp: 20, item: 'tonic', count: 2 },
    },
    {
      id: 'frost.catch', town: 'frost.wild', giver: 'frost.folk-bertil', name: "Ce que rend le lac",
      offer: ["Bertil fixe son trou dans la glace, l'air vexé.", "J'ai accroché quelque chose de lourd, plus au nord-est. Un coffre, je crois. Il est pris jusqu'au couvercle.", "Allez voir. Moi, si je lâche ma ligne, le poisson gagne."],
      reminder: "Le coffre pris dans la glace est au nord-est du jardin, sur le lac.",
      complete: ["\"Des pièces ? J'aurais préféré une truite.\"", "Bertil vous en laisse la moitié et relance sa ligne."],
      after: "Bertil n'a toujours rien pris. Il a l'air très heureux.",
      needs: [{ kind: 'looted', id: 'frost.chest-lake', label: "Coffre du lac ouvert" }],
      reward: { gold: 34, xp: 20 },
    },
    {
      id: 'frost.graves', town: 'frost.wild', giver: 'frost.folk-ingrid', name: "Deux dalles sur quatre",
      offer: ["Ingrid souffle sur ses doigts gris de poussière.", "J'ai gravé la dalle du printemps et celle de l'automne. On dit que quelqu'un y a touché depuis.", "Relisez-les-moi. Et rapportez deux cristaux de givre, que je refasse les lettres."],
      reminder: "Les dalles sont dans le Tombeau des saisons. Les cristaux de givre se trouvent un peu partout.",
      complete: ["\"Regravée ?\" Ingrid sourit pour la première fois.", "\"Alors quelqu'un d'autre y croit.\""],
      after: "Ingrid prépare une cinquième dalle, sans dire pour qui.",
      needs: [
        { kind: 'event', event: 'read:frost.grave-spring', label: "Dalle du printemps lue" },
        { kind: 'event', event: 'read:frost.grave-autumn', label: "Dalle de l'automne lue" },
        { kind: 'item', item: 'frost.material', count: 2, take: true, label: "Deux cristaux de givre" },
      ],
      reward: { gold: 46, xp: 20 },
    },
  ],
};
