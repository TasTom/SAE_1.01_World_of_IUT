// Les Sables de verre: the whole region in one file. Pure data, no code.
// Every field is explained in docs/REGION_FORMAT.md. Check a change with
//   node tools/check-region.mjs dunes
import lair from '../lairs/dunes.mjs';

export default {
  lair,
  story: { id: 'dunes', name: 'Les Sables de verre', town: 'Mirage-sur-Sel', theme: 'desert', rank: 4,
    places: ['La Route des miroirs', 'L\'Observatoire ensablé', 'Les Citernes du midi', 'Le Palais du faux soleil'],
    keeper: 'Sahir, cartographe des vents', main: 'Le soleil qui ment', material: 'Éclat de verre solaire', relic: 'Aiguille du couchant',
    weapon: 'Faux de verre solaire', armor: 'Écailles du couchant', boss: 'Le Prince aux sept reflets', foes: ['Scorpion de verre', 'Garde du mirage'],
    intro: 'Le soleil ne se couche plus dans les miroirs du palais. Les caravanes suivent ses reflets et marchent jusqu\'à oublier leur destination.',
    clue: 'Le soleil réel laisse une ombre. Les images du palais brillent seules.',
    question: 'Lequel des trois disques indique la vraie route ?', options: ['Celui dont la base porte une ombre', 'Le plus brillant', 'Celui qui montre deux soleils'], answer: 0,
    lore: ['Les cartes du désert étaient tracées sur du tissu pour suivre le vent plutôt que le dominer.', 'Le prince collectionna des reflets pour ne jamais voir son propre vieillissement.'],
    stranger: 'Une caravanière sans carte', dilemma: 'Elle veut publier la route d\'une oasis secrète. Les nomades redoutent qu\'elle soit pillée.',
    choices: ['Confier la route aux guides nomades', 'Partager la carte avec les caravanes'], aftermath: ['Des guides protègent l\'oasis et accueillent les voyageurs perdus.', 'Une halte commune distribue l\'eau sous la surveillance des caravanes.'],
    relief: 'À la fraîcheur du soir, le marché des épices déborde de conteurs.' },

  zone: {
    since: 6,
    size: [176, 112],
    entry: [3, 72],

    parts: [
      { name: "Le Palais du faux soleil", levels: '21 à 22', box: [62, 0, 62, 44], ground: ['sand', 'stonefloor'],
        was: 'keep', arrive: [94, 32], growth: { kinds: ['rock', 'dead'], thickets: 0.12, lone: 0.012 } },
      { name: "L'Observatoire ensablé", levels: '20 à 21', box: [112, 0, 64, 62], ground: ['sand', 'rockfloor'],
        was: 'shrine', arrive: [118, 48], growth: { kinds: ['rock', 'rock', 'dead'], thickets: 0.16, lone: 0.014 } },
      { name: "Les Citernes du midi", levels: '20 à 21', box: [92, 60, 84, 52], ground: ['sand', 'stonefloor'],
        was: 'crypt', arrive: [106, 70], growth: { kinds: ['rock', 'dead', 'bush'], thickets: 0.15, lone: 0.014 } },
      { name: "La Route des miroirs", levels: '19 à 20', ground: ['sand', 'sand'],
        was: 'wild', arrive: [3, 72], growth: { kinds: ['rock', 'dead', 'rock'], thickets: 0.12, lone: 0.012 } },
    ],

    // Mesas of red stone cut the sands into basins.
    ridges: [
      { width: 2.2, points: [[62, 1], [60, 18], [54, 34], [40, 40]] },
      { width: 2.2, points: [[122, 1], [120, 20], [124, 34]] },
      { width: 2, points: [[132, 62], [150, 58], [174, 62]] },
      { width: 2, points: [[1, 92], [14, 96], [22, 110]] },
      { width: 1.8, points: [[70, 82], [84, 88], [88, 104]] },
    ],

    // One oasis, off the road, where the shade is real.
    ponds: [[50, 97, 5], [43, 93, 3], [30, 22, 3]],
    pools: [],
    basins: [[112, 78, 7, 5], [122, 78, 7, 5], [112, 88, 7, 4], [122, 88, 7, 4], [148, 88, 9, 6]],

    ways: [
      { width: 1.4, points: [[1, 72], [16, 72], [34, 66], [54, 62], [74, 60], [94, 56], [94, 44], [94, 24]] },
      { width: 1.1, points: [[94, 56], [112, 50], [128, 42], [140, 34], [142, 24]] },
      { width: 1.1, points: [[94, 56], [104, 68], [108, 85], [120, 85], [134, 85], [144, 85], [146, 98]] },
      { width: 0.9, points: [[34, 66], [30, 82], [36, 94], [42, 99], [58, 102]] },
      { width: 0.9, points: [[34, 66], [26, 48], [32, 32], [46, 16]] },
      { width: 0.9, points: [[140, 34], [156, 40], [166, 50]] },
      { width: 0.9, points: [[74, 60], [80, 76], [94, 92], [108, 100], [126, 102], [146, 98]] },
    ],

    walls: [
      // The palace: one gate to the south, nothing else.
      { box: [70, 8, 49, 29], floor: 'flagstone' },
      { box: [133, 14, 19, 16], gaps: [[133, 20, 1, 3]] },
      { box: [106, 74, 27, 22], floor: 'flagstone' },
    ],

    monuments: [
      // The mirrors that line the road, and the false sun's audience.
      { model: 'crystal', paint: 'snow', wide: 0.8, tall: 2.6, at: [[24, 67], [31, 70], [44, 62], [49, 67], [63, 58], [68, 64], [84, 55], [88, 62]] },
      { model: 'column', paint: 'wall', wide: 1.4, tall: 3, even: true, at: [[86, 14], [86, 20], [86, 26], [86, 32], [102, 14], [102, 20], [102, 26], [102, 32], [76, 14], [76, 26], [112, 14], [112, 26]] },
      { model: 'crystal', paint: 'snow', wide: 1, tall: 3.2, ring: { at: [94, 18], radius: 7, count: 7 } },
      { model: 'brokenarch', paint: 'wall', blocks: [2, 1], wide: 2, tall: 1.6, at: [[138, 20], [147, 26], [130, 92], [109, 77]] },
      { model: 'well', blocks: [2, 2], wide: 2, tall: 2.6, even: true, at: [[22, 78]] },
      { model: 'awning', blocks: [3, 2], wide: 3.2, tall: 1.8, even: true, at: [[60, 98], [54, 106]] },
      { model: 'crate', wide: 1, tall: 0.9, at: [[63, 100], [57, 105], [49, 17], [43, 14]] },
    ],

    clearings: [[94, 18, 9], [50, 98, 9], [142, 22, 7], [20, 74, 6], [94, 56, 6]],

    places: {
      relic: [47, 14], resources: [[29, 34], [168, 51], [126, 104]], lore: [[148, 18], [120, 93]],
      puzzle: [142, 21], stranger: [58, 101], supplies: [147, 101], foes: [[40, 66], [116, 85]], boss: [94, 21],
    },

    creatures: [
      { foe: 0, glyph: 'shade', at: [[27, 55, 19], [30, 80, 19], [56, 64, 19], [36, 27, 20], [82, 78, 20], [100, 95, 20], [138, 87, 21], [160, 44, 21]] },
      { foe: 1, glyph: 'shade', at: [[72, 62, 20], [112, 52, 20], [130, 40, 20], [112, 101, 21], [80, 22, 21], [108, 22, 22]] },
    ],

    camps: [
      { id: 'camp-caravan', at: [62, 104], name: "Le feu de la caravane" },
      { id: 'camp-gate', at: [98, 48], name: "Le feu du parvis" },
    ],
    chests: [
      { id: 'chest-cart', at: [44, 17], name: "Une charrette ensablée", loot: { tonic: 2 }, gold: 12 },
      { id: 'chest-lens', at: [149, 27], name: "Le coffret de l'astronome", loot: { tonic: 1 }, gold: 16 },
      { id: 'chest-prince', at: [73, 11], name: "Le trésor sans reflet", loot: { elixir: 1 }, gold: 18 },
      { id: 'chest-water', at: [130, 77], name: "La jarre scellée", loot: { tonic: 1 }, gold: 10 },
    ],
    signs: [
      { id: 'sign-well', at: [19, 77], name: "Le vieux puits", text: ["L'eau est loin, mais elle est là.", "Une main a gravé : \"Celui-ci ne bouge pas.\""] },
      { id: 'sign-road', at: [36, 69], name: "La borne aux deux ombres", text: ["Au sud, l'oasis. À l'est, la route des miroirs.", "Suivez l'ombre, jamais l'éclat."] },
      { id: 'sign-square', at: [90, 59], name: "Le poteau du parvis", text: ["Au nord : le palais. À l'est : l'Observatoire.", "Au sud-est : les Citernes du midi."] },
      { id: 'sign-gate', at: [97, 41], name: "La plaque du faux soleil", text: ["La herse de verre ne connaît que la vraie route.", "L'Observatoire, à l'est, sait la montrer."] },
      { id: 'dial-1', at: [63, 55], name: "Le premier cadran", text: ["L'ombre indique midi. Il est toujours midi, ici.", "Un nom est gratté sous le chiffre."] },
      { id: 'dial-2', at: [164, 54], name: "Le second cadran", text: ["Celui-ci marque encore le soir.", "Une ombre longue tombe vers l'ouest, comme il se doit."] },
    ],
    people: [
      { id: 'folk-idriss', at: [56, 100], name: "Idriss, chamelier", text: "Mes bêtes ferment les yeux devant les miroirs. Faites comme elles." },
      { id: 'folk-nour', at: [98, 60], name: "Nour, tailleuse de cadrans", text: "Un cadran qui ment est plus dangereux qu'un scorpion." },
      { id: 'folk-basma', at: [103, 71], name: "Basma, porteuse de jarres", text: "Les citernes gardent la fraîcheur et les secrets. L'eau, un peu moins." },
    ],
    lights: [[90, 12], [98, 12], [90, 30], [98, 30], [109, 93], [130, 81]],

    barrier: { id: 'glass', y: 36, from: 84, to: 104, name: "La herse de verre", text: ["Votre reflet vous regarde à travers la herse. Il est en retard d'un geste.", "L'Observatoire, à l'est, connaît la vraie route."] },
  },

  errands: [
    {
      id: 'dunes.sting', town: 'dunes.wild', giver: 'dunes.folk-idriss', name: "La route des chameliers",
      offer: ["Idriss vérifie chaque sangle deux fois.", "Quatre scorpions de verre ont creusé le long de la route et de l'oasis. Mes bêtes refusent d'avancer.", "Ouvrez la piste, et la caravane repart demain."],
      reminder: "Les scorpions rôdent à l'ouest : le long de la route, au nord et vers l'oasis.",
      complete: ["Idriss siffle. Trois chameaux se lèvent en même temps.", "\"Ils vous croient. Moi aussi, du coup.\""],
      after: "Idriss charge une dernière caisse et regarde les étoiles.",
      needs: [{ kind: 'slain', ids: ['dunes.roam0-1', 'dunes.roam0-2', 'dunes.roam0-3', 'dunes.roam0-4'], label: "Scorpions de la piste abattus" }],
      reward: { gold: 32, xp: 20, item: 'tonic', count: 2 },
    },
    {
      id: 'dunes.dials', town: 'dunes.wild', giver: 'dunes.folk-nour', name: "Quelle heure est-il vraiment ?",
      offer: ["Nour tient un cadran neuf, encore sans chiffres.", "Mon maître en a posé deux dans les sables. L'un des deux dit vrai.", "Lisez-les tous les deux avant que je grave celui-ci."],
      reminder: "Un cadran au bord de la route des miroirs, un autre loin à l'est de l'Observatoire.",
      complete: ["Nour grave un seul trait, du côté du soir.", "\"Merci. Une ville peut vivre sans midi, pas sans soir.\""],
      after: "Nour pose le cadran neuf au soleil et attend, les bras croisés.",
      needs: [
        { kind: 'event', event: 'read:dunes.dial-1', label: "Premier cadran lu" },
        { kind: 'event', event: 'read:dunes.dial-2', label: "Second cadran lu" },
      ],
      reward: { gold: 34, xp: 20 },
    },
    {
      id: 'dunes.jar', town: 'dunes.wild', giver: 'dunes.folk-basma', name: "La jarre de la grand-mère",
      offer: ["Basma pose sa jarre et montre les citernes du menton.", "Ma grand-mère a scellé une jarre là-dessous avant la sécheresse. Elle disait qu'il ne fallait pas l'oublier.", "Ouvrez-la. J'ai peur de le faire seule."],
      reminder: "La jarre scellée est dans la salle des citernes, dans un angle.",
      complete: ["\"Des pièces et une fiole. Elle avait donc prévu.\" Basma rit doucement.", "Elle vous rend votre part, sans discussion possible."],
      after: "Basma scelle une nouvelle jarre, pour quelqu'un qui n'est pas encore né.",
      needs: [{ kind: 'looted', id: 'dunes.chest-water', label: "Jarre ouverte" }],
      reward: { gold: 30, xp: 20, item: 'dunes.material', count: 2 },
    },
  ],
};
