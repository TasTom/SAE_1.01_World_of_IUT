// Le Grand Ossuaire: a whole region in one file, village included. Pure data,
// no code. Every field is explained in docs/REGION_FORMAT.md. Check with
//   node tools/check-region.mjs bone
import lair from '../lairs/bone.mjs';

export default {
  lair, tale: 'Rien à signaler',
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
      // The tale: a grief left in a basin of rain, one Tuesday evening, by somebody who had visitors the next day.
      { id: 'tale-tombe', at: [87, 72], name: "Une toute petite tombe", look: 'bone-tombe', gone: { chose: { 'bone.tale5': ['whole', 'walk', 'share'] } }, text: ["Trente-deux cailloux blancs, en ovale, lavés de frais. Au milieu, un trou, et la pelle d'un fossoyeur. Il n'y a plus rien dedans.", "Sur la planchette, d'une belle écriture : \"TIBIA. 11 kilos 400, après repas. Mort un mardi. Rien à signaler.\""] },
      { id: 'tale-pas', at: [65, 72], name: "De très petits pas", look: 'bone-pas', gone: { chose: { 'bone.tale5': ['whole', 'walk', 'share'] } }, text: ["Des bottes d'homme, pointure quarante-cinq. Elles avancent d'une demi-semelle à la fois. À ce train-là, il faut une heure pour traverser une flaque.", "Elles s'arrêtent souvent, et devant rien : un caillou, un coin de rocher, l'autre coin du même rocher. Puis elles repartent."] },
      { id: 'tale-panneau', at: [86, 67], name: "Le panneau des visites", look: 'bone-panneau', gone: { chose: { 'bone.tale5': ['whole', 'walk', 'share'] } }, text: ["\"VISITE DE LA PLAINE. Départ six heures. Durée : une heure, ou quatre. On suit le guide. Le guide suit.\"", "Un visiteur a ajouté au crayon : \"Suit QUI ?\" Personne n'a répondu."] },
      { id: 'tale-bassin', at: [44, 95], name: "Le bassin du dragon", look: 'bone-bassin', wide: 1.2, text: ["C'est un os, l'os du bassin d'un dragon, posé à plat. La pluie l'a rempli. C'est donc un bassin de toutes les façons.", "Il y a un creux dans le bord, lisse, à hauteur de genou. Quelqu'un y posait le menton."] },
      { id: 'tale-cadre', at: [93, 76], name: "Le drap de Gaétan", look: 'bone-cadre', wide: 1.3, trial: 'bone.tale3', after: { asked: 'bone.tale3' }, gone: { told: ['trial:bone.tale3'] }, text: ["Un cadre de bois, un drap bleu, six crochets. Gaétan l'a fait lui-même. Il penche un peu, par solidarité.", "Gaétan donnera le départ. Il est juste au nord-est."] },
      // Ten bones in the grass; four are somebody else's (ordeals/bone.mjs knows whose).
      { id: 'tale-os-crane', at: [84, 79], name: "Un os dans l'herbe", look: 'bone-os', trial: 'bone.tale3', after: { asked: 'bone.tale3' }, gone: { told: ['trial:bone.tale3'] }, text: ["Un os, dans l'herbe. Il appartient à quelqu'un. Gaétan, au nord-est du drap, dira par où commencer."] },
      { id: 'tale-os-echine', at: [101, 75], name: "Un os dans l'herbe", look: 'bone-os', trial: 'bone.tale3', after: { asked: 'bone.tale3' }, gone: { told: ['trial:bone.tale3'] }, text: ["Un os, dans l'herbe. Il appartient à quelqu'un. Gaétan, au nord-est du drap, dira par où commencer."] },
      { id: 'tale-os-cotes', at: [104, 68], name: "Un os dans l'herbe", look: 'bone-os', trial: 'bone.tale3', after: { asked: 'bone.tale3' }, gone: { told: ['trial:bone.tale3'] }, text: ["Un os, dans l'herbe. Il appartient à quelqu'un. Gaétan, au nord-est du drap, dira par où commencer."] },
      { id: 'tale-os-avant', at: [81, 81], name: "Un os dans l'herbe", look: 'bone-os', trial: 'bone.tale3', after: { asked: 'bone.tale3' }, gone: { told: ['trial:bone.tale3'] }, text: ["Un os, dans l'herbe. Il appartient à quelqu'un. Gaétan, au nord-est du drap, dira par où commencer."] },
      { id: 'tale-os-arriere', at: [97, 74], name: "Un os dans l'herbe", look: 'bone-os', trial: 'bone.tale3', after: { asked: 'bone.tale3' }, gone: { told: ['trial:bone.tale3'] }, text: ["Un os, dans l'herbe. Il appartient à quelqu'un. Gaétan, au nord-est du drap, dira par où commencer."] },
      { id: 'tale-os-queue', at: [99, 70], name: "Un os dans l'herbe", look: 'bone-os', trial: 'bone.tale3', after: { asked: 'bone.tale3' }, gone: { told: ['trial:bone.tale3'] }, text: ["Un os, dans l'herbe. Il appartient à quelqu'un. Gaétan, au nord-est du drap, dira par où commencer."] },
      { id: 'tale-os-chat', at: [107, 74], name: "Un os dans l'herbe", look: 'bone-os', trial: 'bone.tale3', after: { asked: 'bone.tale3' }, gone: { told: ['trial:bone.tale3'] }, text: ["Un os, dans l'herbe. Il appartient à quelqu'un. Gaétan, au nord-est du drap, dira par où commencer."] },
      { id: 'tale-os-brechet', at: [94, 69], name: "Un os dans l'herbe", look: 'bone-os', trial: 'bone.tale3', after: { asked: 'bone.tale3' }, gone: { told: ['trial:bone.tale3'] }, text: ["Un os, dans l'herbe. Il appartient à quelqu'un. Gaétan, au nord-est du drap, dira par où commencer."] },
      { id: 'tale-os-ailes', at: [78, 78], name: "Un os dans l'herbe", look: 'bone-os', trial: 'bone.tale3', after: { asked: 'bone.tale3' }, gone: { told: ['trial:bone.tale3'] }, text: ["Un os, dans l'herbe. Il appartient à quelqu'un. Gaétan, au nord-est du drap, dira par où commencer."] },
      { id: 'tale-os-lievre', at: [86, 81], name: "Un os dans l'herbe", look: 'bone-os', trial: 'bone.tale3', after: { asked: 'bone.tale3' }, gone: { told: ['trial:bone.tale3'] }, text: ["Un os, dans l'herbe. Il appartient à quelqu'un. Gaétan, au nord-est du drap, dira par où commencer."] },
      { id: 'tale-tibia', at: [91, 78], name: "Tibia", look: 'bone-tibia', verb: 'Caresser', after: { told: ['trial:bone.tale3'] }, gone: { asked: 'bone.tale4' }, text: ["Vous le caressez. C'est comme caresser un escalier. Il remue la queue.", "Il fait trois pas vers l'ouest, revient, et regarde Gaétan, qui a visiblement quelque chose à vous dire."] },
      { id: 'tale-tibia-bassin', at: [48, 94], name: "Tibia", look: 'bone-tibia', verb: 'Caresser', after: { asked: 'bone.tale4' }, gone: { slain: ['bone.tale-chagrin'] }, text: ["Il est assis au bord du bassin. Il regarde l'eau, puis vous, puis l'eau. Il n'a pas l'air d'avoir peur. Il a l'air d'avoir reconnu quelqu'un."] },
      { id: 'tale-tibia-eloi', at: [12, 85], name: "Tibia", look: 'bone-tibia', verb: 'Caresser', after: { slain: ['bone.tale-chagrin'] }, gone: { chose: { 'bone.tale5': ['whole', 'walk', 'share'] } }, text: ["Il est assis derrière Éloi, bien droit, autant qu'on peut l'être avec un dos pareil. Il attend qu'on s'aperçoive de lui.", "Il attend très bien. Il s'est entraîné vingt ans."] },
      // What is left of it, after each answer.
      { id: 'tale-tombe-whole', at: [88, 72], name: "La tombe de Tibia", look: 'bone-tombe-close', after: { chose: { 'bone.tale5': ['whole'] } }, text: ["Trente-trois cailloux blancs. Il y en a un nouveau, encore un peu sale.", "La planchette est neuve : \"TIBIA. Il marchait devant.\""] },
      { id: 'tale-pas-whole', at: [66, 72], name: "De grands pas", look: 'bone-pas-grands', after: { chose: { 'bone.tale5': ['whole'] } }, text: ["Des bottes d'homme, pointure quarante-cinq. Elles font enfin des pas de leur taille.", "Tous les trente pas, elles s'arrêtent devant un caillou. Elles le regardent un peu. Puis elles repartent."] },
      { id: 'tale-panneau-whole', at: [86, 66], name: "Le panneau des visites", look: 'bone-panneau', after: { chose: { 'bone.tale5': ['whole'] } }, text: ["\"VISITE DE LA PLAINE. Départ six heures, ou six heures et quart. Le guide pleure vers dix heures. Mouchoirs fournis.\"", "Au crayon, dessous : \"Très belle visite. J'ai écrit à mon frère en rentrant.\""] },
      { id: 'tale-tibia-walk', at: [17, 87], name: "Tibia, qui fait la visite", look: 'bone-tibia', verb: 'Caresser', after: { chose: { 'bone.tale5': ['walk'] } }, text: ["Il s'arrête, sent un caillou avec le nez qu'il n'a plus, et repart. Éloi s'arrête aussi.", "\"Deux arrêts par minute !\" dit Éloi. \"Il n'a rien perdu.\""] },
      { id: 'tale-tombe-walk', at: [87, 73], name: "Une tombe à céder", look: 'bone-tombe', after: { chose: { 'bone.tale5': ['walk'] } }, text: ["Trente-deux cailloux blancs autour d'un trou très propre. Quelqu'un y a semé de l'herbe, à tout hasard.", "Sur la planchette, tout est barré. Dessous : \"Revenu. Voir aux horaires de visite.\""] },
      { id: 'tale-pas-walk', at: [65, 73], name: "De petits pas, et de plus petits", look: 'bone-pas-chien', after: { chose: { 'bone.tale5': ['walk'] } }, text: ["Des bottes d'homme, une demi-semelle à la fois. Devant, quatre marques rondes, qui n'ont presque rien pesé.", "De loin en loin, les deux traces font trois fois le tour du même rocher."] },
      { id: 'tale-panneau-walk', at: [87, 67], name: "Le panneau des visites", look: 'bone-panneau', after: { chose: { 'bone.tale5': ['walk'] } }, text: ["\"VISITE DE LA PLAINE. Départ six heures. Durée : une heure, ou quatre. On suit le guide. Le guide suit le chien.\"", "Au crayon, \"Suit QUI ?\" a été barré. Quelqu'un a écrit : \"Ah. D'accord.\""] },
      { id: 'tale-tibia-share', at: [73, 60], name: "Le plus petit des squelettes", look: 'bone-tibia-dort', verb: 'Caresser', after: { chose: { 'bone.tale5': ['share'] } }, text: ["Il est couché entre des côtes hautes comme des maisons, le menton sur les pattes. Pour les dragons, les visiteurs lèvent la tête. Pour lui, ils s'accroupissent.", "La planchette dit : \"TIBIA, chien. Prière de caresser.\" Autour, il y a des cailloux blancs. Chacun apporte le sien."] },
      { id: 'tale-pas-share', at: [64, 72], name: "Beaucoup de pas", look: 'bone-pas-tous', after: { chose: { 'bone.tale5': ['share'] } }, text: ["Les bottes d'Éloi. À côté, les sabots de Mathurin, les souliers de Berthe, et une chaussure de Gaétan. Une seule.", "Ils marchaient de front. Cela prend toute la largeur du chemin."] },
      { id: 'tale-panneau-share', at: [85, 67], name: "Le panneau des visites", look: 'bone-panneau', after: { chose: { 'bone.tale5': ['share'] } }, text: ["\"VISITE DE LA PLAINE. Départ six heures. On marche ensemble. Celui qui est devant ne le fait pas exprès.\"", "Au crayon, de trois écritures : \"Il avait les oreilles douces.\" \"C'est vrai.\" \"C'est vrai.\""] },
    ],
    people: [
      { id: 'folk-eloi', at: [14, 86], name: "Éloi, guide de la plaine", text: "Marchez dans le sens des côtes. À rebours, elles pensent que vous partez." },
      { id: 'folk-berthe', at: [80, 73], name: "Berthe, archiviste des noms", text: "Un os sans nom, c'est un caillou. J'ai horreur des cailloux." },
      { id: 'folk-gaetan', at: [98, 66], name: "Gaétan, apprenti maladroit", text: "J'ai perdu les outils du maître. Enfin, je sais où ils sont. C'est pire." },
      { id: 'folk-tally', at: [40, 95], name: "Un greffier à la balance", text: "\"Approchez. Posez. Ne respirez pas sur le plateau.\" Il pèse un caillou, en attendant. Il note le caillou.", after: { asked: 'bone.tale4' }, gone: { chose: { 'bone.tale5': ['whole', 'walk', 'share'] } } },
    ],
    duels: [{ id: 'tale-chagrin', at: [47, 99], foe: 0, name: "Le Gros Chagrin", level: 42, after: { asked: 'bone.tale4' }, hold: 6, wait: ["Le Chagrin aura tout dit", "Il aura tout dit", "Il ne lui reste qu'une chose à dire."],
      says: ["\"Il marchait devant. Si je passais devant lui, il s'asseyait.\"", "\"Les jours d'orage, il se mettait sous mon manteau. J'avais peur aussi. Je ne le lui ai jamais dit.\"", "\"Il dormait sur mes bottes. J'ai eu les pieds chauds pendant quatorze hivers.\"", "\"Quand j'avais l'air triste, il m'apportait un caillou. Un blanc. J'en ai trente-deux.\"", "\"Le mardi, il n'a pas voulu passer devant.\""],
      own: { key: 'chagrin', pattern: ['attack', 'attack', 'heavy', 'drain'], element: 'eau', bestiary: ["Quelqu'un l'a posé là un soir, parce qu'il travaillait le lendemain. Il n'a pas bougé. Il a seulement grossi.", "Il tombe sur les gens de tout son poids, au troisième temps : gardez. Restez six tours, et il aura tout dit.", 'Terre'] },
      dawn: "Il n'a plus rien à dire. Il renifle un grand coup, et il rapetisse, sans se presser, jusqu'à la taille de quelque chose qu'on peut porter. Puis il vient se coucher sur vos bottes. Il est tiède." }],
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
    // --- Rien à signaler: a guide who had visitors the next day, and the smallest skeleton of the plain.
    {
      id: 'bone.tale1', tale: 1, share: 'tale', requires: ['bone.names', 'bone.diggers'], town: 'bone.wild', giver: 'bone.folk-berthe', name: "Quatre-vingt-un tibias",
      offer: ["\"Quarante dragons, quarante noms, et je ne dors toujours pas.\" Berthe tourne une page, puis la retourne. \"Les fossoyeurs se reposent, grâce à vous. Seulement, leur dernière nuit, ils ont ouvert une tombe, à deux pas, à l'est. Une toute petite. Je ne l'ai pas dans mon registre. Moi.\"",
        "\"Il y a une planchette devant, avec 'TIBIA' écrit en gros. Je la vois tous les jours depuis vingt ans. J'ai cru que c'était l'étiquette d'un tibia. Ici, on en a quatre-vingts.\"",
        "\"Seulement, un tibia, on ne lui lave pas ses cailloux. Et quelqu'un les lave.\" Elle baisse la voix. \"Allez voir. Regardez aussi le chemin, à l'ouest, et le panneau des visites. Il passe quelqu'un de bizarre, par ici, et je crois que je le connais.\""],
      reminder: "Examiner la petite tombe, juste à l'est de Berthe, le panneau des visites, un peu plus au nord, et les pas sur le chemin, à l'ouest.",
      needs: [
        { kind: 'event', event: 'read:bone.tale-tombe', label: "Petite tombe examinée, à l'est de Berthe" },
        { kind: 'event', event: 'read:bone.tale-panneau', label: "Panneau des visites lu, au nord-est" },
        { kind: 'event', event: 'read:bone.tale-pas', label: "Pas examinés, sur le chemin, à l'ouest" },
      ],
      prompt: ["Berthe a mis ses lunettes. \"11 kilos 400. J'ai fait peser un tibia, une fois. Il a fallu la charrette, et un cousin.\" Elle relit la suite, qu'elle n'avait jamais lue. \"'Après repas.' Bon. Alors c'est quoi, TIBIA ?\""],
      options: [
        { value: 'bone', label: "Un tout petit tibia", wrong: "\"Un tibia qui prend ses repas ?\" Berthe pose le doigt sur la ligne. \"J'en ai quatre-vingts, et pas un ne se tient à table. Relisez la planchette. Moi, je m'étais arrêtée au premier mot.\"" },
        { value: 'dragon', label: "Un dragon qu'on avait oublié", wrong: "\"Onze kilos quatre cents ? Un dragon perd cela en éternuant.\" Elle secoue la tête. \"Et ces petits pas, sur le chemin ? On n'attend pas un dragon devant chaque caillou.\"" },
        { value: 'name', label: "Un nom. Tibia, c'est quelqu'un", line: ["Berthe ne dit rien. Elle ouvre son registre à la fin, là où il n'y a plus de lignes, et elle en trace une, à la règle. Tout en bas. Toute petite.", "\"Un os sans nom, c'est un caillou. Je le répète dix fois par jour. J'avais un nom sous le nez, et j'ai cru que c'était un os.\" Elle essuie ses lunettes. Elles étaient propres.", "\"Les petits pas, c'est Éloi, notre guide. Il a des jambes longues comme ça. Il suit quelqu'un. Et devant lui, je l'ai vu ce matin, il n'y a personne.\""], reward: { gold: 62, xp: 20, item: 'tonic', count: 2 } },
      ],
      after: "Berthe fait l'appel des quarante dragons. Avant, elle dit un autre nom, un peu moins fort.",
    },
    {
      id: 'bone.tale2', tale: 2, share: 'tale', requires: ['bone.tale1'], town: 'bone.wild', giver: 'bone.folk-berthe', name: "Onze kilos quatre cents",
      offer: ["\"J'ai demandé à Éloi qui était Tibia. Il m'a tout dit. Les mesures, les horaires. Avec un grand sourire.\" Berthe cherche sa chaise, et s'assoit dessus sans la regarder. \"J'ai demandé : quel genre ? Il a répondu : du genre têtu.\"",
        "\"On me parle des morts toute la journée. Les gens toussent, ils regardent le plafond. Ici, il n'y en a pas, ils en cherchent un quand même. Lui, on aurait dit qu'il me vendait une armoire.\"",
        "\"Écoutez-le, à l'entrée de la plaine. Voyez Gaétan, à côté, et puis Mathurin et Odile, à Blanche-Halte. Il a quelque chose qui cloche, cet homme. Je veux savoir quoi.\""],
      reminder: "Interroger Gaétan, au nord-est de Berthe, Éloi, à l'entrée de la plaine, puis Mathurin et Odile, à Blanche-Halte.",
      hears: {
        'bone.folk-gaetan': ["\"Tibia ? J'avais quatre ans. Il m'a pris une chaussure, et il l'a enterrée. C'est mon premier souvenir.\" Gaétan rougit. \"Je l'ai raconté à Éloi, une fois, pour lui faire plaisir. Il m'a demandé laquelle. J'ai dit la gauche. Il a noté.\""],
        'bone.folk-eloi': ["\"Tibia ? Avec plaisir !\" Éloi compte sur ses doigts. \"Quatorze ans, deux mois, six jours. Onze kilos quatre cents, après repas. Deux arrêts par minute. Ronflait sur trois notes. Mort un mardi, à quatre heures dix. Il pleuvait. Je peux vous montrer l'endroit, c'est compris dans la visite.\"", "Il a une courroie rouge enroulée autour de la main. \"Ça ? C'est à moi, je crois. Je l'ai toujours prise. Je ne sais plus à quoi elle sert.\" Il sourit. \"Vous regardez vos pieds. Tout le monde fait cela. C'est à cause des cailloux ?\""],
        'bone.town.folk0': ["\"Il est venu me commander la planchette un mercredi matin. Il sifflait. Il m'a dicté les mesures.\" Mathurin pose sa figurine. \"J'avais de la sciure dans les yeux. Lui, il m'a demandé si l'os se vendait bien.\"", "\"Il m'a proposé le panier, aussi. 'Très bon état. Il n'a dormi dedans que cinq mille nuits.' Je l'ai pris. Je n'ai rien mis dedans. Je n'y arrive pas.\""],
        'bone.town.folk1': ["\"La veille, je l'avais vu passer. Un mardi soir. Il pleuvait, il n'avait pas de chapeau, et il marchait plié en deux, comme si on lui avait donné un piano à porter.\" Odile baisse la mèche de sa lampe. \"Il est allé au bassin du dragon, au bord du chemin bas. Il a parlé à l'eau. Longtemps.\"", "\"Le lendemain, à six heures, il sifflait. J'ai été contente pour lui.\" Elle réfléchit. \"Une minute, à peu près.\""],
      },
      needs: [
        { kind: 'event', event: 'hear:bone.tale2:bone.folk-gaetan', label: "Gaétan entendu, au nord-est de Berthe" },
        { kind: 'event', event: 'hear:bone.tale2:bone.folk-eloi', label: "Éloi entendu, à l'entrée de la plaine" },
        { kind: 'event', event: 'hear:bone.tale2:bone.town.folk0', label: "Mathurin entendu, à Blanche-Halte" },
        { kind: 'event', event: 'hear:bone.tale2:bone.town.folk1', label: "Odile entendue, à Blanche-Halte" },
      ],
      prompt: ["\"Mardi soir, il est plié en deux. Mercredi matin, il siffle. Et il sait encore l'heure, le poids, et le temps qu'il faisait.\" Berthe attend, la plume en l'air. \"Qu'est-ce qu'il a laissé, dans ce bassin ?\""],
      options: [
        { value: 'memory', label: "Ses souvenirs", wrong: "\"Il se rappelle le poids. Après repas.\" Berthe repose sa plume. \"Moi, je n'ai jamais su celui de mon mari. Non, les souvenirs, il les a tous. Il les récite. C'est autre chose qui manque, autour.\"" },
        { value: 'nothing', label: "Rien. Il ne l'aimait pas tant que ça", wrong: "\"Vingt ans de petits pas derrière personne ?\" Elle vous regarde par-dessus ses lunettes. \"Alors ses pieds ne sont pas au courant. Sa main non plus, avec cette courroie. Cherchez encore.\"" },
        { value: 'grief', label: "Son chagrin", line: ["\"Son chagrin\", répète Berthe. \"On ne peut pas. On aimerait tous, mais on ne peut pas.\" Elle écrit le mot. Elle met longtemps à mettre le point.", "\"Ce soir-là, un vieil homme très pressé m'a emprunté de l'encre. Il disait à tout le monde que l'eau écoute. J'ai regardé sécher son écriture, c'est mon métier. Elle penchait, elle tremblait. Et je la connaissais.\"", "\"J'ai une étiquette, au fond du dernier tiroir. Elle est plus vieille que le plus vieux squelette de la plaine. C'est la même main. Et ce soir-là, l'encre était fraîche.\" Elle va vérifier que le tiroir est fermé. Il l'est."], reward: { gold: 66, xp: 20, item: 'bone.material', count: 2 } },
      ],
      after: "Berthe complète la petite ligne, tout en bas. \"Tibia. Genre : têtu.\" Elle laisse de la place pour la suite.",
    },
    {
      id: 'bone.tale3', tale: 3, share: 'tale', requires: ['bone.tale2'], town: 'bone.wild', giver: 'bone.folk-gaetan', name: "Six crochets et un drap",
      offer: ["\"Les fossoyeurs n'ont pas ouvert que la petite tombe. Ils ont fait aussi le jardin de Barnabé : son chat, sa poule, et un lièvre dont il n'était pas sûr.\" Gaétan est un peu pâle. \"Et ensuite, ils ont tout rangé. Par taille. C'est très bien fait. C'est pire.\"",
        "\"Berthe dit que si quelqu'un sait où Éloi a posé son chagrin, c'est Tibia. Il ne le quittait pas. Alors j'ai tendu un drap, là, au sud-ouest. Un os remis à sa place, ici, ça se souvient. C'est Mathurin qui le dit.\"",
        "\"Moi, je suis bon pour les crochets. Mais je ne peux pas vous dire ce que c'était, Tibia. J'avais quatre ans. C'était grand comme un cheval, et ça sentait la soupe.\""],
      reminder: "Demander à Gaétan de commencer. Dix os sont dans l'herbe autour du drap, au sud-ouest de lui ; six sont à Tibia. Les accrocher à leur place, puis trouver comment l'appeler.",
      trial: { label: "Remettre Tibia en ordre", text: ["Gaétan tend le drap, puis recule de trois pas. \"Allez-y. Je ne touche à rien. On m'a fait promettre.\"", "Dix os sont dans l'herbe, autour du drap. Regardez-les bien : quatre sont à quelqu'un d'autre. On en porte deux, un par main.", "Accrochez-en six au drap : la tête, le dos, la poitrine, les pattes de devant, celles de derrière, la queue. Quand il sera complet, il faudra l'appeler. Tout dépend de ce que c'est."] },
      needs: [{ kind: 'event', event: 'trial:bone.tale3', label: "Tibia remis en ordre, et debout" }],
      complete: ["Gaétan est assis par terre, une toute petite chaussure dans les mains. La gauche. \"Un chien. C'était un chien. Haut comme ça.\" Il montre. Ce n'est pas haut. \"Dans mon souvenir, il fallait lever la tête.\"",
        "\"Un chien, dans une plaine pleine d'os. Pendant quatorze ans.\" Il y réfléchit. \"Isaure dit qu'il n'en a jamais pris un seul. Il les léchait, et il passait au suivant.\"",
        "\"J'ai rapporté les autres à Barnabé. Il a remercié pour le chat et pour la poule. Pour le lièvre, il soutient qu'il n'a jamais eu de lièvre.\""],
      after: "Gaétan a posé la petite chaussure sur son établi, bien au milieu. Il ne taille plus rien à cet endroit-là.",
      reward: { gold: 70, xp: 20, item: 'tonic', count: 3 },
    },
    {
      id: 'bone.tale4', tale: 4, share: 'tale', requires: ['bone.tale3'], town: 'bone.wild', giver: 'bone.folk-gaetan', ends: 'bone.folk-tally', name: "Le Gros Chagrin",
      offer: ["\"Il veut aller vers l'ouest. Il fait trois pas, il s'arrête, il vous attend. On dirait qu'il fait la visite.\" Gaétan se mouche. \"Il va au bassin. Celui d'Odile. Un bassin de dragon, l'os, je veux dire, avec de la pluie dedans.\"",
        "\"J'y suis passé, un soir. L'eau a bougé. J'ai dit que c'était une grenouille.\" Il regarde son mouchoir. \"Une grenouille, ça ne renifle pas.\"",
        "\"S'il y a un chagrin de vingt ans là-dedans, il doit être gros. Le mien est de tout à l'heure, et il ne tient déjà plus dans le mouchoir. Allez-y, vous. Tibia connaît le chemin.\""],
      reminder: "Rejoindre Tibia au bassin du dragon, au sud-ouest, un peu au nord du chemin bas. Le Gros Chagrin est au bord. Un homme avec une balance aussi. Rester six tours, ou le vaincre.",
      hears: { 'bone.folk-tally': ["\"On m'a muté aux pesées.\" C'est une balance de cuisine. Il reste un peu de farine dessus. \"Ligne 4 127. Un chagrin. Donné 'au bassin'. J'ai cherché dans toutes les fontaines du pays. Personne ne m'avait dit que c'était un os.\"", "\"Motif : 'Je le reprendrai dimanche. Demain, j'ai du monde.' Alors on le lui a gardé comme neuf. C'est le règlement.\" Il se penche. \"Mais un chagrin, ça s'use quand on s'en sert. Un peu tous les jours. Celui-là n'a jamais servi. Et il a pris l'eau.\"", "\"Il ne vous veut pas de mal. Il tombe sur les gens, c'est sa façon. N'essayez pas de le consoler. Restez à côté jusqu'à ce qu'il ait tout dit.\""] },
      needs: [
        { kind: 'event', event: 'hear:bone.tale4:bone.folk-tally', label: "Homme à la balance écouté, près du bassin" },
        { kind: 'defeated', id: 'bone.tale-chagrin', label: "Gros Chagrin affronté, ou écouté jusqu'au bout" },
      ],
      complete: ["Le greffier prend le chagrin sous le ventre, à deux mains, et le pose sur la balance. L'aiguille hésite. \"Onze kilos quatre cents.\" Il souffle sur le cadran, et il recommence. \"Onze kilos quatre cents.\"",
        "Il ouvre le livre, cherche une case, le referme. \"C'est son poids à lui. Au petit chien. Après repas.\" Il enlève ses lunettes. \"Je ne savais pas qu'ils faisaient cela.\"",
        "\"On l'attendait un dimanche. J'avais sorti une chaise. Je ne l'ai jamais rentrée.\" Il vous met le chagrin dans les bras, en lui tenant la tête. \"Portez-le à Éloi. Ou ne le lui portez pas. Moi, je pèse.\""],
      after: "Gaétan a fait sécher son mouchoir sur les six crochets. Il lui en fallait bien six.",
      reward: { gold: 74, xp: 20, item: 'elixir', count: 1 },
    },
    {
      id: 'bone.tale5', tale: 5, share: 'tale', requires: ['bone.tale4'], town: 'bone.wild', giver: 'bone.folk-eloi', name: "Je le reprendrai dimanche",
      offer: ["\"Onze kilos quatre cents ? Tiens, c'est le poids de Tibia !\" Éloi rit. Il est le seul. \"C'est à moi, ce paquet ? C'est possible. J'ai laissé quelque chose au bassin, un soir. J'avais du monde, le lendemain.\"",
        "Derrière lui, un chien en os attend qu'il démarre. Éloi ne l'a pas vu. Mais il a raccourci son pas.",
        "\"Je vois bien que les gens regardent leurs pieds, quand je parle de lui. J'ai cru que c'étaient mes bottes. J'en ai changé trois fois.\" Il se gratte le menton. \"Vous l'avez porté jusqu'ici. C'est lourd ? Vous en feriez quoi, vous ?\""],
      reminder: "Éloi attend votre avis, à l'entrée de la plaine. Tibia attend aussi, derrière lui.",
      needs: [],
      prompt: ["Le chagrin dort dans vos bras, un peu humide. Tibia a posé le menton sur la botte d'Éloi. Éloi avance le pied, pour qu'il soit mieux. Il n'a pas regardé ce que c'était."],
      options: [
        { value: 'whole', label: "Lui rendre son chagrin, tout entier", line: ["Vous le lui mettez dans les bras. Éloi dit : \"Oh.\" Puis il s'assoit d'un coup, au milieu du chemin. La visite de six heures attend debout, le chapeau à la main.", "Cela dure jusqu'au soir. Quand il relève la tête, il voit le chien. \"Te voilà, toi.\" Il ne compte rien, il ne mesure rien. Tibia le regarde bien, d'un côté, puis de l'autre, pour être sûr. Alors il fait trois tours sur lui-même, il se couche, et cette fois il dort.", "Éloi le porte jusqu'à ses cailloux. Il en revient avec ses grandes jambes. Il vous donne la courroie rouge. \"C'était sa laisse. Il la tenait dans sa gueule. C'est lui qui me promenait.\""],
          after: "\"Je pleure vers dix heures, d'habitude\", dit Éloi. \"Les visiteurs sont prévenus, c'est sur le panneau. Il y en a qui viennent pour ça.\"", reward: { gold: 82, xp: 20, item: 'laisse', count: 1 } },
        { value: 'walk', label: "Garder le chagrin au bassin, et lui rendre son chien", line: ["\"Rien de grave\", dites-vous. \"Un vieux paquet. On va le remettre où il était.\" Le greffier est venu le chercher avec une couverture. \"Mais il y a quelqu'un derrière vous.\"", "Éloi se retourne. \"Tibia !\" Il est content, simplement content, comme on l'est d'un chien qui revient du jardin. Il le pèse. \"Deux kilos cent. Tu as maigri.\" Autour, tout le monde regarde ses pieds. Tibia passe devant, avec un bruit de castagnettes, et la visite démarre.", "\"Il marche très bien sans ça, maintenant\", dit Éloi. Il vous donne la courroie rouge. \"C'était sa laisse. Il la tenait dans sa gueule. C'est lui qui me promenait.\""],
          after: "\"Il ne mange plus, c'est très économique\", dit Éloi, radieux. \"Vous avez une poussière dans l'œil ? Tout le monde en a, ici. C'est la plaine.\"", reward: { gold: 82, xp: 20, item: 'laisse', count: 1 } },
        { value: 'share', label: "Le partager entre tous ceux qui ont connu Tibia", line: ["\"C'est trop lourd pour un seul\", dites-vous. Berthe apporte son coupe-papier, et Mathurin le panier. On fait onze parts d'un kilo, et une toute petite, de quatre cents grammes, pour le greffier, qui n'osait pas demander.", "Éloi prend la sienne. Ses yeux se mouillent, juste ce qu'il faut pour y voir clair. \"Il avait les oreilles douces\", dit-il. Cela ne se mesure pas. C'est la première fois. \"Il volait les chaussures\", dit Gaétan. \"Il ronflait plus juste que la dragonne\", dit Barnabé. On y passe la nuit.", "Au matin, Tibia s'est couché dans la grande allée qui mène au crâne, entre les côtes, et il ne s'est pas relevé. Éloi vous donne la courroie rouge. \"C'était sa laisse. Il la tenait dans sa gueule. C'est lui qui me promenait.\""],
          after: "\"J'en ai un kilo, c'est raisonnable\", dit Éloi. \"Quand ça déborde, je passe voir Mathurin, et on déborde à deux.\"", reward: { gold: 82, xp: 20, item: 'laisse', count: 1 } },
      ],
      echo: {
        'bone.folk-berthe': { whole: ["\"Il est venu me dicter la fiche. J'ai demandé le poids. Il a dit : 'Je ne sais plus. Léger quand il dormait, et lourd quand il ne voulait pas.' J'ai tout mis.\""], walk: ["\"Je l'ai dans mes morts, et je l'ai vu passer ce matin avec huit visiteurs. J'ai écrit : 'en déplacement'.\" Berthe ferme son registre. \"Éloi m'a souri. J'ai regardé mes pieds. Je n'en suis pas fière.\""], share: ["\"J'en garde un kilo dans le tiroir du bas. Je l'ouvre le mardi.\" Berthe range ses plumes. \"Et je l'ai inscrit. Tibia. Longueur, de la tête à la queue : une heure, ou quatre.\""] },
        'bone.folk-gaetan': { whole: ["\"Je lui ai raconté la chaussure, encore une fois. Il n'a rien noté. Il a ri, et puis il a pleuré, et puis il m'a demandé de recommencer.\""], walk: ["\"Il m'en a pris une autre !\" Gaétan est sur un pied, et très fier. \"La droite. Il lui manquait la paire.\""], share: ["\"Mon kilo, je le porte avec les outils. Ça ne se voit pas.\" Gaétan taille un tout petit chien, très long. \"Mathurin a dit que les oreilles étaient ratées. Il l'a dit en se mouchant.\""] },
        'bone.town.folk0': { whole: ["\"Je lui ai rendu le panier. Il n'en a pas voulu. Il voulait seulement s'asseoir à côté.\" Mathurin souffle sur un copeau. \"On s'est assis à côté.\""], walk: ["\"Le chien est venu au panier, hier soir. Il a tourné trois fois, avec un bruit de dominos, et il s'est couché.\" Mathurin baisse la voix. \"Cinq mille et une nuits.\""], share: ["\"J'ai mis ma part dans le panier. Il était vide depuis vingt ans.\" Mathurin hésite. \"Et j'ai refait la planchette. J'ai enlevé 'Rien à signaler'.\""] },
        'bone.town.folk1': { whole: ["\"Certains soirs, je l'entends pleurer en rentrant. J'entends aussi son pas. Un vrai pas d'homme.\" Odile lève un peu sa lampe. \"Cette fois, je suis contente pour lui depuis plus d'une minute.\""], walk: ["\"À six heures, j'entends des castagnettes, et puis Éloi qui siffle. C'est joli.\" Odile regarde vers l'est. \"La nuit, le bassin renifle un peu. Je vais lui laisser une lampe.\""], share: ["\"Ma part, je la sors la nuit, quand je veille. Elle se met sur mes pieds, vous savez.\" Odile sourit. \"On a chaud.\""] },
      },
    },
  ],
};
