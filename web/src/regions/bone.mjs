// Le Grand Ossuaire: a whole region in one file, village included. Pure data,
// no code. Every field is explained in docs/REGION_FORMAT.md. Check with
//   node tools/check-region.mjs bone
import lair from '../lairs/bone.mjs';

export default {
  lair,
  story: { id: 'bone', name: 'Le Grand Ossuaire', town: 'Blanche-Halte', theme: 'ossuary', rank: 11, keeperArt: 'nelle', bossArt: 'colossus',
    places: ['La Plaine des côtes', 'Le Crâne ouvert', 'Les Galeries de moelle', 'Le Nid de pierre'],
    keeper: 'Isaure, compteuse d\'os', main: 'Le dernier souffle', material: 'Éclat d\'os', relic: 'Une écaille encore tiède',
    weapon: 'Lance de côté', armor: 'Plastron d\'écailles', boss: 'La Dragonne qui rêve', foes: ['Vautour des côtes', 'Fossoyeur effacé'],
    intro: 'Les dragons venaient mourir ici, l\'un après l\'autre, sans se presser. Isaure en a compté quarante. Le quarante et unième respire encore, et ses rêves sortent la nuit.',
    clue: 'Le souffle ne vient ni de ce qui regarde, ni de ce qui frappe. Il vient de ce qui chante.',
    question: 'Par où rendre son souffle au crâne ?', options: ['Par l\'orbite', 'Par la gorge', 'Par la corne brisée'], answer: 1,
    lore: ['Un dragon ne meurt pas de vieillesse. Il meurt le jour où plus personne ne lui raconte rien.', 'Sous le nid, un œuf attend. Il est là depuis si longtemps que la pierre l\'a pris pour l\'un des siens.'],
    stranger: 'Une chasseuse sans trophée', dilemma: 'Elle a suivi la dragonne toute sa vie. Elle peut dire à tous où dort l\'œuf, pour qu\'on le protège, ou se taire, pour qu\'on l\'oublie.',
    choices: ['Dire où dort l\'œuf', 'Garder le secret du nid'], aftermath: ['Le village monte la garde à tour de rôle. On raconte des histoires à l\'œuf, au cas où il écouterait.', 'Personne ne sait. La chasseuse passe parfois, les mains vides, et repart en souriant.'],
    relief: 'Le vent joue dans les côtes comme dans une flûte. Les soirs calmes, la plaine entière chante la même note.' },

  look: {
    biome: {
      grass: [150, 142, 116], moss: [132, 130, 108], sand: [198, 186, 158], soil: [150, 136, 116], path: [172, 152, 122], paving: [164, 154, 138],
      rock: [186, 178, 160], wall: [204, 196, 176], bone: [226, 218, 198], water: [70, 96, 98],
      trees: ['dead'], far: ['rock', 'dead', 'rock', 'rock'], low: 'rock',
      scatter: [['rock', 0.02], ['tuft', 0.014], ['rubble', 0.006]], air: 'dust', mist: 0.3,
    },
    foes: [{ model: 'bat', tall: 1.8, tint: '#a08468' }, { model: 'skeleton', tall: 2.1, tint: '#f0e8d0' }],
    boss: { model: 'dragon', tall: 5.4, tint: '#ffa048' },
  },

  bestiary: {
    foes: [
      ['Un vautour qui n\'a plus rien à manger ici depuis cent ans, et qui reste par fidélité.', 'Il tourne, puis frappe lourd ; gardez quand son ombre s\'arrête.', 'Lame'],
      ['Il a creusé tant de tombes qu\'il a oublié de garder un nom pour la sienne.', 'Il draine puis brise la garde ; ne le laissez pas prendre le rythme.', 'Feu'],
    ],
    boss: ['Ce n\'est pas elle que vous combattez : c\'est ce dont elle rêve. Elle, elle dort.', 'Son souffle empoisonne et ses ailes frappent lourd ; gardez, puis répondez.', 'Une histoire'],
  },

  delve: {
    theme: { ground: 'stonefloor', wall: 'stone', floor: 'sand', path: 'cobble', accent: 'stone', motif: 'roots',
      names: ['Fossé blanche', 'Salle des phalanges', 'Puits du souffle', 'Réserve d\'écailles', 'Chambre des dents', 'Le dernier rêve'] },
    altar: ['Une vertèbre large comme une table porte des fleurs sèches, déposées une à une.', 'Il y a une place libre au milieu. Elle a la forme de votre main.'],
    trap: ['Des côtes fines sont plantées en travers du passage, tendues comme des ressorts.', 'Quelqu\'un les a taillées. Quelqu\'un qui n\'aimait pas les pilleurs, et on le comprend.'],
    echo: ['Un nom de dragon est gravé sur dix pas de long. Il faut marcher pour le lire.', 'Au bout, la dernière lettre recommence la première.'],
  },

  town: {
    ground: 'sand',
    halls: { floorColor: 'flagstone', wallColor: 'stone', accent: 'gold', litter: 'sand' },
    patches: [[14, 20, 9, 3.5, 'ash'], [48, 21, 11, 3, 'ash'], [24, 8, 6, 3, 'ash'], [56, 9, 5, 3, 'moss']],
    trees: [[3, 4, 'dead'], [5, 19, 'dead'], [59, 4, 'dead'], [58, 21, 'rock'], [3, 23, 'rock'], [37, 22, 'dead'], [38, 3, 'rock']],
    monuments: [
      // The village sleeps inside a ribcage.
      { model: 'rib', paint: 'bone', turn: 0, blocks: [1, 1], wide: 4.4, tall: 5, even: true, at: [[21, 4], [21, 8], [21, 12], [21, 18], [21, 22]] },
      { model: 'rib', paint: 'bone', turn: 2, blocks: [1, 1], wide: 4.4, tall: 5, even: true, at: [[41, 4], [41, 8], [41, 12], [41, 18], [41, 22]] },
      { model: 'stoneB', paint: 'bone', wide: 1.4, tall: 1, at: [[8, 22], [12, 23], [47, 23], [52, 22]] },
      { model: 'crate', wide: 1, tall: 0.9, at: [[19, 11], [42, 10]] },
    ],
    folk: [
      { name: 'Mathurin, sculpteur sur os', art: 'orren', at: [18, 17], text: [
        'Mathurin souffle sur une petite figurine et la pose avec les autres.',
        'On ne taille que ce qui est tombé tout seul. C\'est la règle, et elle est bonne.',
        'Isaure compte les os. Moi, je leur demande la permission.'] },
      { name: 'Odile, veilleuse de nuit', art: 'mira', at: [54, 18], text: [
        'Odile garde une lampe allumée au pied de la plus grande côte.',
        'Quand la dragonne rêve, les ombres du village ont des ailes. On s\'habitue.',
        'Descendez une fois dans les profondeurs, et dites-moi si l\'on y respire.'] },
    ],
    inn: {
      notice: ['Le plafond de l\'auberge est une omoplate, d\'une seule pièce.', 'On y a gravé les noms de ceux qui ont dormi dessous. Il reste de la place.', '"Ne ronflez pas dans le même rythme qu\'elle", conseille le registre.'],
      keeper: { name: 'Barnabé, aubergiste sous la côte', text: ['Barnabé essuie une chope d\'os, blanche comme du lait.', 'Elle ronfle, oui. On règle les horloges dessus.', 'Si elle s\'arrête une nuit, on se lève tous. Et puis elle reprend.'] },
    },
    workshop: {
      notice: ['Des lames blanches sèchent sur un râtelier, plus légères que le bois.', 'Une pancarte : "Rien de vivant n\'a été dérangé."', 'Dessous, plus petit : "Sauf Mathurin, avant midi."'],
      keeper: { name: 'Hermine, aiguiseuse d\'ivoire', text: ['Hermine fait chanter une lame du bout de l\'ongle et compte les secondes.', 'L\'os ne coupe pas mieux que l\'acier. Il oublie moins vite.', 'Trois éclats, et votre arme se souviendra de chaque coup.'],
        service: { kind: 'upgrade', stat: 'attack', amount: 3, item: 'bone.material', count: 3,
          label: 'Incruster des éclats dans votre lame (+3 attaque) / 3 Éclat d\'os',
          hint: 'Hermine peut incruster des éclats d\'os le long de votre lame.',
          done: 'Hermine écoute votre lame : elle chante déjà juste.',
          result: 'Hermine sertit trois éclats blancs dans le métal. La lame siffle un peu en bougeant. Attaque +3.' } },
    },
    rumors: {
      done: 'La dragonne dort sans rêver. On a tous un peu mieux dormi, et un peu moins longtemps.',
      choices: ['Les enfants lisent des contes à une grosse pierre. Il paraît que la pierre a bougé.', 'La chasseuse est repassée. Elle a dit : "rien vu". Elle avait des cendres sur les bottes.'],
      errand: 'Odile dit que ça respire, en bas. Elle a l\'air soulagée. Pas nous.',
      finale: 'Un colporteur parle d\'une aube à l\'ouest. Ici le jour se lève toujours entre deux côtes.',
      usual: 'Quarante dragons, et pas un n\'a laissé de testament. Isaure trouve ça impoli.',
    },
  },

  zone: {
    since: 7,
    size: [192, 122],
    entry: [3, 90],
    cragPlant: 'dead',

    parts: [
      { name: "Le Nid de pierre", levels: '42 à 43', box: [126, 0, 66, 54], ground: ['ash', 'rockfloor'], growth: { kinds: ['rock', 'dead'], thickets: 0.1, lone: 0.01 } },
      { name: "Le Crâne ouvert", levels: '41 à 42', box: [44, 0, 68, 46], ground: ['sand', 'ash'], growth: { kinds: ['rock', 'dead'], thickets: 0.1, lone: 0.012 } },
      { name: "Les Galeries de moelle", levels: '41 à 42', box: [92, 64, 100, 58], ground: ['ash', 'sand'], growth: { kinds: ['rock', 'rock', 'dead'], thickets: 0.18, lone: 0.016 } },
      { name: "La Plaine des côtes", levels: '40 à 41', ground: ['sand', 'sand'], growth: { kinds: ['dead', 'rock'], thickets: 0.08, lone: 0.012 } },
    ],

    ponds: [[20, 110, 5], [180, 62, 3]],

    ridges: [
      // The skull, open to the south.
      { width: 2.4, points: [[62, 30], [58, 18], [64, 8], [75, 5], [86, 8], [92, 18], [88, 30]] },
      // The nest.
      { width: 2.4, points: [[134, 14], [150, 6], [172, 9], [184, 26], [176, 43], [160, 47], [138, 46], [130, 32], [134, 14]] },
      // The marrow galleries.
      { width: 2, points: [[98, 80], [114, 78], [134, 78]] },
      { width: 2, points: [[156, 82], [174, 80], [188, 84]] },
      { width: 2, points: [[98, 104], [120, 100], [140, 106], [166, 102], [178, 108]] },
      { width: 1.6, points: [[1, 58], [12, 56], [18, 46]] },
    ],

    ways: [
      { width: 1.4, points: [[1, 90], [18, 88], [34, 78], [52, 72], [75, 66], [75, 46], [75, 30], [75, 22]] },
      { width: 1.2, points: [[75, 66], [96, 62], [118, 56], [148, 58], [148, 44], [156, 30]] },
      { width: 0.9, points: [[75, 66], [84, 84], [104, 92], [124, 88], [146, 94], [168, 91]] },
      { width: 0.9, points: [[146, 94], [146, 76], [148, 58]] },
      { width: 0.9, points: [[34, 78], [38, 98], [60, 108], [82, 104], [104, 92]] },
      { width: 0.9, points: [[34, 78], [24, 60], [30, 40], [50, 34], [75, 38]] },
      { width: 0.9, points: [[30, 40], [28, 20], [38, 10]] },
      { width: 0.9, points: [[148, 58], [170, 62], [182, 72]] },
      { width: 0.9, points: [[75, 38], [100, 36], [118, 24], [116, 10]] },
    ],

    monuments: [
      // The nave: the traveller walks to the skull between the ribs of its owner.
      { model: 'rib', paint: 'bone', turn: 0, wide: 4.2, tall: 5, even: true, at: [[70, 34], [70, 42], [70, 46], [70, 50], [70, 54], [70, 58], [70, 62]] },
      { model: 'rib', paint: 'bone', turn: 2, wide: 4.2, tall: 5, even: true, at: [[80, 34], [80, 42], [80, 46], [80, 50], [80, 54], [80, 58], [80, 62]] },
      // Others, fallen as they lay.
      { model: 'rib', paint: 'bone', turn: 0.3, wide: 3.6, tall: 4.2, at: [[14, 80], [20, 78], [26, 76], [44, 88], [50, 86], [56, 84], [112, 44], [118, 42], [124, 42]] },
      { model: 'rib', paint: 'bone', turn: 1.8, wide: 3.4, tall: 4, at: [[18, 94], [24, 93], [30, 91], [48, 96], [54, 95], [60, 94], [114, 50], [120, 49], [126, 49]] },
      { model: 'rib', paint: 'bone', turn: 2.2, wide: 3, tall: 3.4, at: [[36, 28], [38, 46], [20, 66], [98, 28], [106, 18], [160, 68], [172, 72], [66, 100], [90, 98]] },
      // Vertebrae, teeth.
      { model: 'stoneB', paint: 'bone', blocks: [2, 2], wide: 2.2, tall: 1.6, at: [[38, 62], [44, 60], [50, 58], [56, 57], [62, 57], [90, 70], [96, 71], [102, 72], [108, 71]] },
      { model: 'stoneA', paint: 'bone', wide: 1.1, tall: 2.6, even: true, at: [[66, 29], [69, 30], [81, 30], [84, 29]] },
      { model: 'rib', paint: 'bone', turn: 0, wide: 3, tall: 3.6, at: [[141, 22], [141, 30], [144, 38]] },
      { model: 'rib', paint: 'bone', turn: 2, wide: 3, tall: 3.6, at: [[176, 20], [178, 28], [172, 38]] },
      // The egg the stone took for one of its own.
      { model: 'rockA', paint: 'lava', blocks: [2, 2], wide: 1.9, tall: 1.9, even: true, light: [2, 0.8, 0.25], at: [[166, 18]] },
    ],

    clearings: [[75, 20, 7], [158, 28, 12], [12, 91, 5], [75, 66, 4], [148, 58, 4], [146, 94, 4]],

    places: {
      relic: [40, 12], resources: [[25, 45], [117, 14], [178, 70]], lore: [[68, 19], [128, 92]],
      puzzle: [75, 18], stranger: [70, 70], supplies: [172, 93], foes: [[44, 73], [112, 89]], boss: [159, 27],
    },

    creatures: [
      { foe: 0, glyph: 'shade', at: [[22, 84, 40], [26, 54, 40], [42, 36, 41], [66, 106, 41], [104, 59, 41], [96, 35, 41], [162, 61, 42], [148, 74, 42]] },
      { foe: 1, glyph: 'shade', at: [[37, 90, 40], [75, 54, 41], [90, 86, 41], [134, 91, 42], [160, 92, 42], [154, 36, 43]] },
    ],

    camps: [
      { id: 'camp-counter', at: [56, 67], name: "Le feu de la compteuse" },
      { id: 'camp-nest', at: [142, 61], name: "Le feu sous le nid" },
    ],
    chests: [
      { id: 'chest-orbit', at: [82, 13], name: "Au fond de l'orbite", loot: { tonic: 2 }, gold: 30 },
      { id: 'chest-marrow', at: [184, 92], name: "Une niche dans l'os", loot: { tonic: 1 }, gold: 36 },
      { id: 'chest-hoard', at: [172, 28], name: "Le très petit trésor", loot: { elixir: 1 }, gold: 44 },
      { id: 'chest-tools', at: [79, 108], name: "Une trousse de sculpteur", loot: { tonic: 1 }, gold: 14 },
    ],
    signs: [
      { id: 'sign-plain', at: [9, 93], name: "Le premier numéro", text: ["\"Un.\"", "C'est gravé dans un os plus grand que votre maison."] },
      { id: 'sign-spine', at: [79, 69], name: "Le numéro quarante", text: ["Au nord, entre les côtes : le Crâne ouvert.", "À l'est : le nid. Au sud-est : les galeries."] },
      { id: 'sign-nest', at: [152, 55], name: "La pierre léchée", text: ["Un souffle chaud sort de la paroi, puis rentre.", "Le crâne, à l'ouest, saurait lui répondre."] },
      { id: 'name-1', at: [33, 16], name: "Un nom sur une griffe", text: ["\"Celui qui aimait la pluie.\"", "Isaure n'avait pas ce nom-là."] },
      { id: 'name-2', at: [54, 111], name: "Un nom sur une aile", text: ["\"Celle qui volait à l'envers, pour rire.\"", "Quelqu'un a dessiné un petit nuage."] },
    ],
    people: [
      { id: 'folk-eloi', at: [14, 86], name: "Éloi, guide de la plaine", text: "Marchez dans le sens des côtes. À rebours, elles pensent que vous partez." },
      { id: 'folk-berthe', at: [80, 73], name: "Berthe, archiviste des noms", text: "Un os sans nom, c'est un caillou. J'ai horreur des cailloux." },
      { id: 'folk-gaetan', at: [98, 66], name: "Gaétan, apprenti maladroit", text: "J'ai perdu les outils du maître. Enfin, je sais où ils sont. C'est pire." },
    ],
    lights: [[71, 24], [79, 24], [118, 93], [138, 89], [146, 26], [164, 36]],

    barrier: { id: 'breath', y: 46, from: 142, to: 154, name: "Le souffle endormi", text: ["Un vent tiède vous repousse, puis vous attire, puis vous repousse.", "Elle respire à contretemps. Le Crâne ouvert, à l'ouest, peut lui rendre la mesure."] },
  },

  errands: [
    {
      id: 'bone.descent', town: 'bone.town', giver: 'bone.town.folk1', name: "Est-ce que ça respire ?",
      offer: ["Odile pose sa lampe et colle l'oreille au sol.", "Sous le village, il y a trois étages. Et sous les étages, un bruit. Ça monte, ça descend.", "Allez jusqu'au bout, et revenez me dire si c'est elle, ou si c'est autre chose."],
      reminder: "Terminer une expédition dans les profondeurs de Blanche-Halte.",
      complete: ["\"C'est elle ?\" Vous hochez la tête. Odile souffle sa lampe, pour la première fois.", "\"Alors on peut dormir. On dort chez elle, c'est tout.\""],
      after: "Odile veille encore, mais assise, et avec un livre.",
      needs: [{ kind: 'event', event: 'rift:bone', label: "Expédition de Blanche-Halte terminée" }],
      reward: { gold: 64, xp: 20, item: 'bone.material', count: 2 },
    },
    {
      id: 'bone.names', town: 'bone.wild', giver: 'bone.folk-berthe', name: "Deux noms de plus",
      offer: ["Berthe tourne les pages d'un registre blanc, blanc, blanc, puis une ligne.", "Quarante dragons, et j'ai trente-huit noms. Il en reste deux quelque part, gravés par ceux qui les ont connus.", "Un nom, ça se rapporte en tête. N'arrachez rien."],
      reminder: "Un nom au nord-ouest de la plaine, un autre au sud, près de l'aile brisée.",
      complete: ["\"Celui qui aimait la pluie.\" Berthe écrit lentement. \"Et celle qui volait à l'envers.\"", "Elle referme le registre. Il ne fait plus tout à fait le même bruit."],
      after: "Berthe relit ses quarante noms à voix haute, comme on fait l'appel.",
      needs: [
        { kind: 'event', event: 'read:bone.name-1', label: "Nom de la griffe lu" },
        { kind: 'event', event: 'read:bone.name-2', label: "Nom de l'aile lu" },
      ],
      reward: { gold: 66, xp: 20 },
    },
    {
      id: 'bone.diggers', town: 'bone.wild', giver: 'bone.folk-eloi', name: "Ceux qui creusent encore",
      offer: ["Éloi compte trois tas de terre fraîche qui n'étaient pas là hier.", "Des fossoyeurs effacés. Ils ont fini depuis cent ans, mais personne ne le leur a dit.", "Dites-le-leur. Avec les mots que vous avez, ou avec le reste."],
      reminder: "Trois fossoyeurs : au sud du chemin, entre les côtes du nord, et vers les galeries.",
      complete: ["Éloi rebouche le dernier trou à grands coups de pied.", "\"Quarante, c'est bien assez. Merci pour eux aussi.\""],
      after: "Éloi plante un arbre mort bien droit. Il dit que ça finira par prendre.",
      needs: [{ kind: 'slain', ids: ['bone.roam1-1', 'bone.roam1-2', 'bone.roam1-3'], label: "Fossoyeurs effacés apaisés" }],
      reward: { gold: 60, xp: 20, item: 'tonic', count: 3 },
    },
    {
      id: 'bone.tools', town: 'bone.wild', giver: 'bone.folk-gaetan', name: "Pire que perdus",
      offer: ["Gaétan rougit avant même de parler.", "J'ai caché les outils de Mathurin pour rire. Au sud, dans le creux. Et puis un vautour s'est assis dessus.", "Il est toujours assis. Moi, je n'ose plus rentrer."],
      reminder: "La trousse est au sud, au bord du chemin bas, sous l'œil des vautours.",
      complete: ["Gaétan serre la trousse contre lui comme un chaton.", "\"Je dirai que c'est moi. Enfin, je dirai que c'est nous.\""],
      after: "Gaétan taille un minuscule vautour. Il lui fait une tête vexée.",
      needs: [{ kind: 'looted', id: 'bone.chest-tools', label: "Trousse de sculpteur retrouvée" }],
      reward: { gold: 62, xp: 20 },
    },
  ],
};
