// La Sylve des geants: the whole region in one file. Pure data, no code.
// Every field is explained in docs/REGION_FORMAT.md. Check a change with
//   node tools/check-region.mjs wild
import lair from '../lairs/wild.mjs';

export default {
  lair,
  story: { id: 'wild', name: 'La Sylve des géants', town: 'Clairière-des-Rires', theme: 'forest', rank: 6,
    places: ['Les Racines suspendues', 'L\'Arbre des noms', 'Le Sanctuaire des écorces', 'La Canopée oubliée'],
    keeper: 'Aélis, gardienne des noms', main: 'La forêt qui oublie', material: 'Écorce de cœur-bois', relic: 'Nom gravé dans l\'ambre',
    weapon: 'Arc-lame de cœur-bois', armor: 'Écorce des anciens', boss: 'Le Cerf sans mémoire', foes: ['Ronce affamée', 'Gardien d\'écorce'],
    intro: 'Les chemins changent parce que les arbres oublient leurs noms. Aélis retrouve chaque matin des maisons que plus personne ne reconnaît.',
    clue: 'Les arbres ne gardent pas leur nom dans leurs feuilles ni dans leur hauteur, mais dans les anneaux de leur tronc.',
    question: 'Où replacer le nom sauvé de l\'ambre ?', options: ['Au sommet des branches', 'Dans l\'eau du ruisseau', 'Dans le cœur du tronc'], answer: 2,
    lore: ['Les noms des arbres étaient transmis comme des chansons, jamais comme des titres de propriété.', 'Le cerf recueillait les souvenirs perdus. Il en porta tant qu\'il oublia le sien.'],
    stranger: 'Un enfant et son arbre', dilemma: 'L\'enfant veut donner son propre nom à un arbre mourant. Aélis craint qu\'il perde ses souvenirs.',
    choices: ['Inventer un nouveau nom ensemble', 'Inscrire le nom de toute la clairière'], aftermath: ['Un nouvel arbre porte un nom que les enfants ont inventé.', 'La clairière chante ensemble le nom de son arbre protecteur.'],
    relief: 'Des lanternes de lucioles accompagnent les danses dans les branches basses.' },

  zone: {
    since: 6,
    size: [168, 124],
    entry: [3, 100],

    parts: [
      { name: "La Canopée oubliée", levels: '27 à 28', box: [96, 0, 72, 58], ground: ['forestfloor', 'moss'],
        was: 'keep', arrive: [112, 40], growth: { kinds: ['ancient', 'oak'], thickets: 0.4, lone: 0.04 } },
      { name: "Le Sanctuaire des écorces", levels: '26 à 27', box: [92, 58, 76, 66], ground: ['moss', 'forestfloor'],
        was: 'crypt', arrive: [104, 78], growth: { kinds: ['ancient', 'oak', 'dead'], thickets: 0.5, lone: 0.05 } },
      { name: "L'Arbre des noms", levels: '26 à 27', box: [48, 22, 44, 54], ground: ['grass', 'moss'],
        was: 'shrine', arrive: [58, 66], growth: { kinds: ['oak', 'birch', 'ancient'], thickets: 0.46, lone: 0.05 } },
      { name: "Les Racines suspendues", levels: '25 à 26', ground: ['forestfloor', 'grass'],
        was: 'wild', arrive: [3, 100], growth: { kinds: ['ancient', 'oak', 'ancient', 'bush'], thickets: 0.52, lone: 0.06 } },
    ],

    // Under the canopy the trunks stand in black water; only the platforms are dry.
    seas: [[102, 6, 58, 46]],
    isles: [[122, 16, 4], [148, 38, 5], [132, 44, 4]],
    channels: [
      { width: 1.6, points: [[80, 1], [84, 22], [94, 42], [90, 60], [84, 78], [74, 94], [78, 122]] },
      { width: 1.2, points: [[1, 62], [14, 66], [24, 58], [40, 56], [50, 46], [60, 30], [82, 24]] },
    ],
    ponds: [[34, 112, 4], [138, 112, 5]],
    decks: [[112, 40, 5.5, 4.5], [128, 28, 6.5, 5], [145, 17, 10, 7], [116, 22, 4, 3.5]],

    ways: [
      { width: 1.3, points: [[1, 100], [16, 98], [30, 88], [44, 76], [58, 66], [70, 58], [84, 62], [98, 66], [112, 64], [112, 52], [112, 40]] },
      { width: 1.1, points: [[112, 40], [120, 32], [128, 28], [138, 22], [145, 17]] },
      { width: 0.9, points: [[128, 28], [122, 23], [116, 22]] },
      { width: 0.9, points: [[98, 66], [104, 78], [112, 88], [124, 92], [142, 98]] },
      { width: 0.9, points: [[44, 76], [30, 62], [22, 46], [28, 26], [46, 14]] },
      { width: 0.9, points: [[30, 88], [40, 104], [62, 110], [84, 104], [100, 100], [112, 88]] },
      { width: 0.9, points: [[112, 64], [130, 66], [146, 74], [152, 84], [142, 98]] },
      { width: 0.9, points: [[70, 58], [66, 42], [70, 28]] },
    ],

    walls: [
      { box: [116, 84, 19, 16], floor: 'moss', gaps: [[124, 99, 4, 1]] },
      { box: [41, 9, 12, 10], floor: 'moss', gaps: [[45, 18, 4, 1]] },
    ],

    monuments: [
      // The giants. The tallest carries every name of the forest.
      { model: 'ancient', giant: true, blocks: [4, 3], wide: 8.5, tall: 6.8, even: true, at: [[71, 49]] },
      { model: ['ancient', 'ancient2', 'oak3'], giant: true, blocks: [3, 3], wide: 6.4, tall: 5.8,
        at: [[24, 82], [14, 106], [50, 94], [36, 68], [16, 40], [36, 20], [54, 74], [100, 90], [136, 76], [92, 112], [154, 104], [122, 74], [122, 16], [148, 38], [132, 44]] },
      { model: 'stump', wide: 2, tall: 1, even: true, at: [[66, 64], [78, 56], [64, 54], [106, 72], [50, 106]] },
      { model: 'torch', wide: 0.4, tall: 1.8, even: true, at: [[108, 38], [116, 43], [124, 26], [132, 31], [138, 15], [152, 14], [152, 21], [139, 21]] },
      { model: 'brokenarch', paint: 'wall', blocks: [2, 1], wide: 2.2, tall: 1.8, at: [[121, 89], [130, 89], [46, 12]] },
    ],

    clearings: [[71, 53, 9], [12, 97, 5], [145, 17, 8], [125, 91, 6], [104, 78, 4], [58, 66, 4]],

    places: {
      relic: [48, 12], resources: [[20, 47], [69, 25], [153, 87]], lore: [[63, 48], [131, 95]],
      puzzle: [71, 54], stranger: [79, 65], supplies: [119, 87], foes: [[32, 84], [110, 85]], boss: [146, 17],
    },

    creatures: [
      { foe: 0, glyph: 'shade', at: [[20, 95, 25], [31, 67, 25], [24, 34, 26], [41, 106, 26], [64, 38, 26], [88, 103, 26], [103, 73, 27], [134, 67, 27]] },
      { foe: 1, glyph: 'shade', at: [[48, 74, 26], [70, 108, 26], [90, 63, 26], [148, 76, 27], [128, 25, 27], [116, 23, 28]] },
    ],

    camps: [
      { id: 'camp-roots', at: [47, 80], name: "Le feu des racines" },
      { id: 'camp-ladder', at: [116, 61], name: "Le feu de la passerelle" },
    ],
    chests: [
      { id: 'chest-hollow', at: [64, 113], name: "Un tronc creux", loot: { tonic: 2 }, gold: 16 },
      { id: 'chest-nest', at: [113, 21], name: "Un nid trop lourd", loot: { tonic: 1 }, gold: 22 },
      { id: 'chest-canopy', at: [152, 17], name: "Le coffre de la canopée", loot: { elixir: 1 }, gold: 24 },
      { id: 'chest-toy', at: [18, 50], name: "Une boîte d'enfant", loot: { tonic: 1 }, gold: 4 },
    ],
    signs: [
      { id: 'sign-roots', at: [9, 103], name: "La borne moussue", text: ["Le sentier monte vers l'Arbre des noms.", "S'il change de place, asseyez-vous et attendez."] },
      { id: 'sign-tree', at: [74, 62], name: "L'écorce peinte", text: ["Au nord : l'Arbre des noms.", "À l'est : le Sanctuaire, et la passerelle de la canopée."] },
      { id: 'sign-ladder', at: [108, 60], name: "Le nœud de cordes", text: ["Les lianes ferment la passerelle quand la forêt a peur.", "Rendez-lui un nom, elle vous rendra le chemin."] },
      { id: 'song-1', at: [19, 43], name: "Le premier couplet", text: ["\"Frêne du matin, garde l'ombre des petits...\"", "Le reste est caché sous l'écorce neuve."] },
      { id: 'song-2', at: [66, 107], name: "Le deuxième couplet", text: ["\"...chêne du soir, garde la place des absents...\"", "Les lettres ont grandi avec le tronc."] },
      { id: 'song-3', at: [149, 88], name: "Le dernier couplet", text: ["\"...et toi qui lis, garde-nous un nom.\"", "Il y a de la place en dessous. Elle est vide."] },
    ],
    people: [
      { id: 'folk-lubin', at: [15, 94], name: "Lubin, porteur de lucioles", text: "Elles éclairent ce qu'on cherche, jamais ce qu'on veut." },
      { id: 'folk-perrine', at: [55, 69], name: "Perrine, chanteuse d'arbres", text: "Un arbre sans chanson pousse de travers." },
      { id: 'folk-colas', at: [102, 81], name: "Colas, ramasseur de glands", text: "J'en plante un sur deux. L'autre, je le mange." },
    ],
    lights: [[66, 57], [76, 57], [120, 94], [130, 86], [28, 24]],

    barrier: { id: 'vines', y: 50, from: 104, to: 120, name: "Le rideau de lianes", text: ["Les lianes se resserrent quand vous approchez.", "La forêt ne sait plus qui elle est. L'Arbre des noms, à l'ouest, attend le sien."] },
  },

  errands: [
    {
      id: 'wild.song', town: 'wild.wild', giver: 'wild.folk-perrine', name: "La chanson en trois troncs",
      offer: ["Perrine fredonne, s'arrête, recommence au même endroit.", "La chanson de la forêt est gravée sur trois écorces. Je n'en connais plus que l'air.", "Trouvez les trois couplets, et je la rechanterai entière."],
      reminder: "Trois couplets : au nord-ouest près de l'eau, au sud dans les troncs creux, à l'est après la passerelle.",
      complete: ["Perrine chante du début à la fin, sans une hésitation.", "Autour de vous, les feuilles se taisent pour écouter."],
      after: "Perrine apprend la chanson à un tout petit frêne.",
      needs: [
        { kind: 'event', event: 'read:wild.song-1', label: "Premier couplet lu" },
        { kind: 'event', event: 'read:wild.song-2', label: "Deuxième couplet lu" },
        { kind: 'event', event: 'read:wild.song-3', label: "Dernier couplet lu" },
      ],
      reward: { gold: 48, xp: 20 },
    },
    {
      id: 'wild.brambles', town: 'wild.wild', giver: 'wild.folk-lubin', name: "Les lucioles éteintes",
      offer: ["Lubin secoue une lanterne où trois lucioles boudent.", "Des ronces affamées ont poussé sur le sentier. Trois. Les lucioles les sentent et refusent de briller.", "Coupez-les, et vous verrez clair jusqu'à l'Arbre."],
      reminder: "Trois ronces entre l'entrée de la sylve et le nord des racines.",
      complete: ["La lanterne de Lubin s'allume d'un coup, verte et or.", "\"Elles disent merci. À leur façon.\""],
      after: "Lubin court derrière une luciole qui a pris de l'avance.",
      needs: [{ kind: 'slain', ids: ['wild.roam0-1', 'wild.roam0-2', 'wild.roam0-3'], label: "Ronces du sentier coupées" }],
      reward: { gold: 38, xp: 20, item: 'tonic', count: 2 },
    },
    {
      id: 'wild.toy', town: 'wild.wild', giver: 'wild.folk-colas', name: "La boîte enterrée",
      offer: ["Colas fait rouler un gland d'une main à l'autre.", "Petit, j'ai caché une boîte au nord-ouest, près du ruisseau. La forêt a bougé, et moi j'ai vieilli.", "Si vous la trouvez, dites-moi seulement si elle est encore pleine."],
      reminder: "La boîte est au nord-ouest des Racines suspendues, au bord du sentier.",
      complete: ["\"Quatre pièces et une fiole ! C'était toute ma fortune.\"", "Colas insiste : vous gardez le trésor, et il ajoute le sien."],
      after: "Colas enterre une nouvelle boîte. Il ne dira pas où.",
      needs: [{ kind: 'looted', id: 'wild.chest-toy', label: "Boîte d'enfant retrouvée" }],
      reward: { gold: 40, xp: 20 },
    },
  ],
};
