// Les Sables de verre: the whole region in one file. Pure data, no code.
// Every field is explained in docs/REGION_FORMAT.md. Check a change with
//   node tools/check-region.mjs dunes
import lair from '../lairs/dunes.mjs';

export default {
  lair,
  tale: "L'ombre en grève",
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
      { id: 'dial-2', at: [164, 54], name: "Le second cadran", text: ["Celui-ci marque encore le soir.", "Une ombre longue tombe vers l'est, comme il se doit."] },
      // L'ombre en grève: four shadows with nobody above them, one of them the right one.
      { id: 'tale-shop', at: [49, 58], name: "La boutique de Selim", look: 'parasol', text: ["Une grande ombrelle bleue, et un écriteau : \"Ombre fraîche. Le quart d'heure : une pièce. Regarder : gratuit.\"", "Il fait vraiment meilleur dessous. Vous vous surprenez à chercher une pièce."] },
      { id: 'tale-shade-noon', at: [45, 64], name: "Une ombre au pied du grand cadran", look: 'shade', after: { asked: 'dunes.tale2' }, text: ["Une ombre toute courte, les bras croisés. Elle attend que l'heure passe.", "Elle peut attendre. Ici, il est midi, et le cadran excuse tout le monde. Ce n'est pas celle de Selim."] },
      { id: 'tale-shade-well', at: [21, 80], name: "Une ombre au bord du puits", look: 'shade', after: { asked: 'dunes.tale2' }, text: ["Une ombre penchée sur l'eau. Vous toussez. Elle ne bouge pas.", "C'est celle du seau. Vous vous excusez quand même."] },
      { id: 'tale-shade-gate', at: [90, 41], name: "Une ombre devant le palais", look: 'shade', after: { asked: 'dunes.tale2' }, text: ["Une ombre splendide, avec une couronne. Elle vous salue comme on congédie quelqu'un.", "Trop bien coiffée. Celle de Selim a le turban de travers."] },
      { id: 'tale-shade-dusk', at: [166, 52], name: "Une ombre au turban de travers", look: 'shade', after: { asked: 'dunes.tale2' }, text: ["Elle est très longue, comme on l'est le soir. Elle est assise en tailleur, en face d'un vieil homme, et il n'y a personne au-dessus d'elle.", "Elle voit la tasse dans vos mains. Elle vous fait signe de la poser, et de vous taire. Puis elle trace dans le sable, du bout du doigt : \"Vingt ans que je viens à sa place.\"", "\"Il me doit vingt ans de soirées. Et une ombrelle.\""] },
      // From one patch of shade to the next, with a man who has twenty years of sun to catch up with.
      { id: 'tale-stop1', at: [73, 57], name: "La première ombrelle", look: 'parasol', verb: 'S\'abriter :', stop: 'dunes.tale4', after: { asked: 'dunes.tale4' }, text: ["Selim s'assoit dans le rond d'ombre et regarde ses mains. Il a une ride de plus. \"Ce n'est rien\", dit-il. \"C'est l'année du mariage de Zahra.\""] },
      { id: 'tale-stop2', at: [96, 52], name: "La deuxième ombrelle", look: 'parasol', verb: 'S\'abriter :', stop: 'dunes.tale4', after: { asked: 'dunes.tale4' }, text: ["\"J'avais préparé un discours\", dit Selim. \"Il était très long. Il y avait des oiseaux dedans.\" Il s'essuie le front. Ses cheveux ont blanchi sur le côté droit."] },
      { id: 'tale-stop3', at: [121, 48], name: "La troisième ombrelle", look: 'parasol', verb: 'S\'abriter :', stop: 'dunes.tale4', after: { asked: 'dunes.tale4' }, text: ["\"On s'était fâchés pour un chameau. Un seul. Il louchait.\" Selim rit, puis il ne rit plus. \"Il est mort depuis, sûrement. Je n'y avais pas pensé.\""] },
      { id: 'tale-stop4', at: [146, 41], name: "La quatrième ombrelle", look: 'parasol', verb: 'S\'abriter :', stop: 'dunes.tale4', after: { asked: 'dunes.tale4' }, text: ["Il marche plus lentement, maintenant. Vous portez son sac. \"Et si je ne trouve pas mes mots ?\" Vous dites qu'il en a eu pour vingt ans. \"Justement\", dit-il."] },
      { id: 'tale-stop5', at: [163, 51], name: "La dernière ombrelle", look: 'parasol', verb: 'S\'abriter :', stop: 'dunes.tale4', after: { asked: 'dunes.tale4' }, text: ["L'air a changé. Il sent la menthe et le sable froid. À trois pas, la lumière est rouge, et les ombres sont longues.", "Selim s'arrête exactement au bord. \"C'était cette couleur-là\", dit-il."] },
    ],
    people: [
      { id: 'folk-idriss', at: [56, 100], name: "Idriss, chamelier", text: "Mes bêtes ferment les yeux devant les miroirs. Faites comme elles." },
      { id: 'folk-nour', at: [98, 60], name: "Nour, tailleuse de cadrans", text: "Un cadran qui ment est plus dangereux qu'un scorpion." },
      { id: 'folk-basma', at: [103, 71], name: "Basma, porteuse de jarres", text: "Les citernes gardent la fraîcheur et les secrets. L'eau, un peu moins." },
      { id: 'folk-selim', at: [47, 60], name: "Selim, marchand d'ombre", text: "De l'ombre ! De la vraie, bien fraîche ! Le premier quart d'heure est au prix de deux !", gone: { told: ['race:dunes.tale4'] } },
      { id: 'folk-selim-dusk', at: [163, 56], name: "Selim, marchand d'ombre", text: "Il fait bon, ici. J'avais oublié.", after: { told: ['race:dunes.tale4'] } },
      { id: 'folk-anouar', at: [166, 56], name: "Anouar, qui attend du monde", text: "Asseyez-vous, il y a du thé. Pas là. Là, c'est pris." },
      { id: 'folk-tally', at: [60, 95], name: "Un greffier trempé", text: "Je compte, c'est tout. On m'a dit de compter. On ne m'a pas dit jusqu'à combien.", after: { asked: 'dunes.tale3' } },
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

    // L'ombre en grève. A man asked for a little more time before the evening came, and was heard.
    {
      id: 'dunes.tale1', tale: 1, share: 'tale', town: 'dunes.wild', giver: 'dunes.folk-selim', name: "La tasse à deux anses",
      offer: ["Selim loue de l'ombre, au quart d'heure, sous de grandes ombrelles. Il parle vite et sourit beaucoup. Il vous faut un moment pour voir ce qui ne va pas : ses ombrelles ont une ombre. Lui, non.",
        "\"Elle est en grève. Ne riez pas. Elle est partie il y a longtemps, et la semaine dernière elle m'a laissé un mot, dans le sable : je discute quand j'aurai la tasse.\"",
        "\"La tasse à deux anses, celle de mon frère et moi. Je l'ai vendue à Idriss un jour de mauvaise humeur. Il ne veut pas d'argent, il veut quelque chose pour ses chameaux. Tenez, prenez une ombrelle. Dans ce pays, on arrive toujours à échanger une ombrelle.\""],
      reminder: "Échanger l'ombrelle, puis ce qu'on vous en donne, jusqu'à la tasse d'Idriss. Basma, Nour, Zahra en ville et Idriss cherchent chacun une chose.",
      swap: {
        start: 'ombrelle', end: 'tasse',
        things: { ombrelle: "une ombrelle", gourde: "une gourde qui goutte", aiguille: "une aiguille de cadran", voile: "un voile épais", tasse: "une tasse à deux anses" },
        deals: {
          'dunes.folk-basma': { wants: 'ombrelle', gives: 'gourde', ask: "\"Mes jarres cuisent au soleil avant d'arriver en ville\", dit Basma. \"Il me faudrait un toit, mais un toit qui marche.\"",
            line: "Basma ouvre l'ombrelle et la plante entre deux jarres. \"Un toit qui marche !\" Elle vous donne une gourde. \"Elle goutte. Une goutte, puis une goutte, toujours pareil. Elle m'agace. Prenez-la.\"" },
          'dunes.folk-nour': { wants: 'gourde', gives: 'aiguille', ask: "\"Je voudrais compter le temps sans le demander au soleil\", dit Nour. \"Il ment. Il me faudrait quelque chose qui tombe toujours au même rythme.\"",
            line: "Nour écoute la gourde. Une goutte. Une goutte. \"Elle est parfaitement à l'heure\", dit-elle, très émue. Elle vous donne une aiguille de cadran. \"Je n'en aurai plus besoin.\"" },
          'dunes.town.folk1': { wants: 'aiguille', gives: 'voile', ask: "\"J'ai cassé ma dernière aiguille sur de la toile à voile\", dit Zahra. \"Il m'en faudrait une longue, et droite, en bon métal.\"",
            line: "Zahra essaie l'aiguille de cadran. Elle traverse la toile comme du beurre. \"C'est l'heure la plus utile que j'aie vue.\" En échange, elle vous plie un voile épais, bleu nuit." },
          'dunes.folk-idriss': { wants: 'voile', gives: 'tasse', ask: "\"Mes bêtes ferment les yeux devant les miroirs\", dit Idriss, \"mais elles trichent. Il me faudrait de quoi les couvrir pour de bon.\"",
            line: "Idriss coupe le voile en trois. Les chameaux ont l'air de trois veuves très dignes. Il sort de son sac une tasse ébréchée, avec une anse de chaque côté. \"Il n'y a jamais bu. Moi non plus. On n'ose pas, tout seul.\"" },
        },
        no: "On regarde poliment ce que vous tendez. Ce n'est pas du tout ça.",
      },
      needs: [{ kind: 'event', event: 'swap:dunes.tale1', label: "Tasse à deux anses obtenue d'Idriss" }],
      complete: ["Selim prend la tasse par une anse. L'autre côté pend dans le vide. Il la repose très vite.", "\"On buvait à deux, en même temps. Il fallait se mettre d'accord. C'était tout l'intérêt.\""],
      after: "Selim compte ses ombrelles. Il en manque une, et il a l'air de trouver que c'est bien vendu.",
      reward: { gold: 34, xp: 20, item: 'tonic', count: 2 },
    },
    {
      id: 'dunes.tale2', tale: 2, share: 'tale', requires: ['dunes.tale1'], town: 'dunes.wild', giver: 'dunes.folk-selim', name: "Là où l'on peut être en retard",
      offer: ["Selim retourne la tasse. Quelqu'un a gratté quelque chose dessous, d'une écriture toute noire et toute plate.",
        "\"Ni au grand cadran, il excuse tout le monde. Ni au puits, il ne bouge pas. Ni au palais, on n'y vieillit pas. Je suis là où l'on peut encore être en retard.\"",
        "\"C'est tout elle, ça\", dit Selim. \"Elle a toujours été plus maligne que moi. Portez-lui la tasse, et demandez-lui ce qu'elle veut. Pas plus de trois pour cent.\""],
      reminder: "Quatre ombres sans personne traînent dans les sables. Celle de Selim est là où le soir tombe encore : pensez aux cadrans.",
      hears: { 'dunes.folk-anouar': ["\"Mon frère vient tous les soirs\", dit le vieil homme. Ses yeux sont tout blancs. \"Il s'assoit là. Il ne dit rien. Il n'ose pas, je pense.\"", "\"On s'était fâchés. Il m'avait promis : je viens m'excuser avant la nuit. Alors je lui garde du thé.\" Il baisse la voix. \"Il a beaucoup maigri. Il ne fait plus aucun bruit.\""] },
      needs: [
        { kind: 'event', event: 'read:dunes.tale-shade-dusk', label: "Ombre de Selim retrouvée" },
        { kind: 'event', event: 'hear:dunes.tale2:dunes.folk-anouar', label: "Vieil homme écouté, à côté d'elle" },
      ],
      complete: ["Vous racontez le thé, et les yeux blancs, et la place toujours prise. Selim cesse de sourire. Cela lui change toute la figure.",
        "\"Il croit que c'est moi ?\" Il marche jusqu'au bout de son ombrelle, et revient. \"Vingt ans. Mais non. C'était tout à l'heure. J'allais y aller ! J'attendais que le soleil baisse un peu, c'est tout.\"",
        "Puis il se fâche, parce que c'est plus facile. \"C'est de la désertion. Je porte plainte. Au tribunal des caravanes, chez Idriss. Aujourd'hui !\""],
      after: "Selim prépare sa plaidoirie. Il la recommence souvent au début.",
      reward: { gold: 36, xp: 20, item: 'dunes.material', count: 2 },
    },
    {
      id: 'dunes.tale3', tale: 3, share: 'tale', requires: ['dunes.tale2'], town: 'dunes.wild', giver: 'dunes.folk-idriss', name: "Le procès de l'ombre",
      offer: ["\"Selim contre son ombre\", lit Idriss. \"Désertion. C'est du sérieux. Le juge a mis son chapeau.\" Le juge est un chameau. Il a craché sur les deux parties, et il paraît que c'est bon signe.",
        "\"L'accusée n'a pas de voix. Il lui faut un avocat, et personne n'est volontaire, à cause du crachat.\" Idriss vous regarde. Tout le monde vous regarde.",
        "\"Préparez-vous. Parlez à son frère, à Nour, qui connaît l'heure, et au greffier. Il est nouveau. Il est arrivé ce matin, trempé.\""],
      reminder: "Préparer la défense : le vieil Anouar, à l'extrême est, Nour, au carrefour du palais, et le greffier, à l'oasis.",
      hears: {
        'dunes.folk-anouar': ["\"Un procès ? Contre lui ?\" Le vieil homme cherche la main de l'ombre, et la trouve. \"Dites-leur qu'il n'a jamais manqué un soir. Pas un. Même malade, il aurait pu envoyer quelqu'un, et il est venu.\""],
        'dunes.folk-nour': ["\"Une ombre suit celui qui marche, c'est mécanique\", dit Nour. \"Seulement, Selim ne marche plus. Regardez le sable autour de lui : pas une trace. Il est debout au même endroit depuis vingt ans. Elle, elle a continué la route.\""],
        'dunes.folk-tally': ["Vous connaissez ce registre. Peut-être aussi l'homme, s'il vous a déjà trouvé pénible. \"La mer m'a muté. Je posais trop de questions.\" Il verse un peu d'eau de sa botte.", "Il tourne les pages, et baisse la voix. \"Je ne devrais pas. Un soir, donné par le plaignant, à un verre d'eau. Il voulait un peu de temps, pour trouver ses mots. On le lui a gardé. La nuit n'est jamais tombée sur lui. Elle est ici, page de droite.\""],
      },
      needs: [
        { kind: 'event', event: 'hear:dunes.tale3:dunes.folk-anouar', label: "Anouar entendu, à l'extrême est" },
        { kind: 'event', event: 'hear:dunes.tale3:dunes.folk-nour', label: "Nour consultée, au carrefour du palais" },
        { kind: 'event', event: 'hear:dunes.tale3:dunes.folk-tally', label: "Greffier interrogé, à l'oasis" },
      ],
      brew: [
        { prompt: ["Le juge mâche. Le silence se fait. Selim se lève : \"Elle a quitté son poste ! Une ombre reste avec son homme, c'est la loi !\"", "Que répondez-vous ?"], options: [
          { value: 'tired', label: "Elle était fatiguée", said: "\"Fatiguée !\" Les chameliers rient. Aucun d'eux n'a dormi depuis mardi.", wrong: "Le juge tourne la tête vers la mare, ce qui ne trompe personne. \"Pas convaincu\", traduit Idriss. \"Affaire reportée. Reprenez depuis le début.\"" },
          { value: 'walks', label: "Une ombre suit celui qui marche. Il ne marche plus", said: "On regarde les pieds de Selim. On regarde le sable, tout lisse. Un murmure fait le tour des tentes. Le juge s'arrête de mâcher." },
          { value: 'sun', label: "C'est la faute du soleil", said: "Tout le monde lève la tête, puis le regrette.", wrong: "\"Le soleil n'est pas cité à comparaître\", dit Idriss. Le juge éternue. \"Affaire reportée. Reprenez depuis le début.\"" },
        ] },
        { prompt: ["Selim change de couleur, et de ton. \"Et mes soirées ? Elle les a données à un autre ! Sans me demander !\""], options: [
          { value: 'brother', label: "À votre frère, qui vous attendait", said: "Selim ouvre la bouche. Il n'en sort rien. C'est la première fois qu'on voit ça, dit quelqu'un au fond." },
          { value: 'paid', label: "Elle vous remboursera", said: "Selim sort aussitôt une petite ardoise et commence à compter.", wrong: "Le juge mange l'ardoise. \"La question n'est pas là\", traduit Idriss. \"Affaire reportée. Reprenez depuis le début.\"" },
          { value: 'bored', label: "Vos soirées sont ennuyeuses", said: "Un \"oh !\" ravi parcourt l'assistance.", wrong: "\"C'est vrai, mais ce n'est pas un argument\", traduit Idriss. Le juge a l'air de le regretter. \"Affaire reportée. Reprenez depuis le début.\"" },
        ] },
        { prompt: ["\"J'allais y aller !\" crie Selim. \"Avant la nuit, j'ai dit ! Est-ce qu'il fait nuit ? Non ! Alors je ne suis pas en retard !\""], options: [
          { value: 'lie', label: "Vous mentez", said: "Selim devient très rouge. Il ne ment pas, et tout le monde le voit.", wrong: "Le juge crache, assez loin de Selim. \"Il est sincère\", traduit Idriss. \"C'est même tout son problème. Affaire reportée.\"" },
          { value: 'patience', label: "Prenez votre temps, rien ne presse", said: "Selim approuve de la tête. Dans un coin, l'ombre se prend le front dans les mains.", wrong: "\"Vous défendez qui, exactement ?\" demande Idriss. Le juge se recouche. \"Affaire reportée. Reprenez depuis le début.\"" },
          { value: 'given', label: "La nuit ne viendra pas. Vous l'avez donnée", said: "Dans son coin, le greffier tousse, et tourne son registre pour qu'on voie. Page de droite. Il y a une signature, et un rond de verre d'eau." },
        ] },
      ],
      complete: ["Selim lit la ligne. Il la relit. Il regarde le soleil, bien au milieu du ciel, et il compte sur ses doigts, comme pour une addition trop longue.",
        "Le juge se lève, traverse la place, et pose son menton sur l'épaule de l'ombre. \"Acquittée\", traduit Idriss. \"Et le plaignant est condamné à aller prendre le thé.\"",
        "\"C'est loin ?\" demande Selim, tout bas."],
      after: "Idriss brosse le juge, qui a gardé son chapeau. Une affaire de chaussettes est inscrite pour demain.",
      reward: { gold: 40, xp: 20, item: 'tonic', count: 2 },
    },
    {
      id: 'dunes.tale4', tale: 4, share: 'tale', requires: ['dunes.tale3'], town: 'dunes.wild', giver: 'dunes.folk-selim', ends: 'dunes.folk-selim-dusk', name: "De tache d'ombre en tache d'ombre",
      offer: ["Selim a mis sa belle veste. Il a un pied hors de son ombrelle, et il ne met pas l'autre.",
        "\"Il fait midi sur moi depuis vingt ans. Si je sors, tout ce soleil me tombe dessus d'un coup. Nour a fait le calcul. Elle n'a pas voulu me dire le résultat, elle m'a juste pris la main.\"",
        "\"Mais l'ombre a planté mes ombrelles le long de la route. Cinq. Elle a fait ça cette nuit, enfin, sa nuit à elle.\" Il avale sa salive. \"De l'une à l'autre, je peux y arriver. Si on ne traîne pas.\""],
      reminder: "Aller d'une ombrelle à l'autre avec Selim, par la route des miroirs, puis le parvis et l'Observatoire, jusqu'au second cadran. Trop tard ? On repart de la dernière ombrelle.",
      race: { steps: 42, label: "Prendre Selim par le bras, et partir", text: ["Selim ferme les yeux et sort de l'ombre. Il se passe quelque chose sur sa figure, très vite, comme une page qu'on tourne.", "\"La première est à l'est\", dit-il. \"Près de la route. Ne me lâchez pas.\""],
        stops: ['dunes.tale-stop1', 'dunes.tale-stop2', 'dunes.tale-stop3', 'dunes.tale-stop4', 'dunes.tale-stop5'],
        idle: "Une ombrelle de Selim, plantée bien droite. En dessous, il fait presque bon. Il manque quelqu'un.",
        again: "Vous repartez de cette ombrelle. Selim s'est assis un moment. Il boit, il s'essuie le front, et il dit que ça va.",
        late: "Selim a fait demi-tour, plié en deux sous le soleil. Il vous attend sous la dernière ombrelle atteinte, ou chez lui s'il n'en a atteint aucune." },
      needs: [{ kind: 'event', event: 'race:dunes.tale4', label: "Selim conduit jusqu'au bord du soir" }],
      complete: ["Selim a soixante ans. Il touche sa barbe, qui est blanche, et il a l'air de la trouver plutôt réussie.", "À trois pas, dans la lumière rouge, un vieil homme aveugle verse du thé dans une tasse à deux anses. Son ombre à lui, Selim, est assise en face. Elle a vu. Elle ne bouge pas.", "\"Je ne sais toujours pas quoi dire\", souffle Selim."],
      after: "Selim regarde le soir, juste devant lui, comme on regarde l'eau avant d'entrer.",
      reward: { gold: 44, xp: 20, item: 'elixir', count: 1 },
    },
    {
      id: 'dunes.tale5', tale: 5, share: 'tale', requires: ['dunes.tale4'], town: 'dunes.wild', giver: 'dunes.folk-selim-dusk', name: "Avant la nuit",
      offer: ["\"Il me reste trois pas.\" Selim tient le bout de l'ombrelle à deux mains.", "\"Si j'entre, la nuit tombera pour de bon, sur moi aussi. Je l'aurai fait attendre vingt ans, et je serai vieux. Si je n'entre pas, il croira toujours que je viens tous les soirs.\"", "\"Elle s'est mieux conduite que moi. Regardez comme elle se tient. Elle tend toujours la tasse du bon côté.\""],
      reminder: "Selim attend votre avis, au bord du soir, près du second cadran.",
      needs: [],
      prompt: ["Le thé fume. Le vieil Anouar tourne la tête vers vous, un peu à côté. \"Il y a quelqu'un ?\""],
      options: [
        { value: 'enter', label: "Pousser Selim dans le soir", line: ["Trois pas. Il en fait deux, vous faites le troisième. Le soir lui tombe sur les épaules comme un manteau qu'on lui aurait gardé.", "\"Tu es en retard\", dit Anouar. Selim cherche son discours, avec les oiseaux. Il dit : \"Pardon.\" C'est tout. Anouar pousse la tasse, et chacun prend son anse.", "L'ombre se lève, s'étire, et va s'allonger derrière Selim, à sa place, avec un soupir que tout le monde entend. L'ombrelle est à vous."],
          after: "Selim et Anouar se disputent à propos d'un chameau qui louchait. Ils ont l'air très heureux.", reward: { gold: 54, xp: 20, item: 'ombrelle', count: 1 } },
        { value: 'shade', label: "Laisser l'ombre finir la conversation", line: ["\"C'est elle, son frère, maintenant\", dit Selim. \"Moi, je suis celui qui vendait la tasse.\" Il lui fait signe : parle, toi.", "Elle n'a pas de voix. Alors Selim souffle les mots depuis le bord, et elle fait les gestes. Anouar rit au bon endroit. À la fin, il dit : \"Tu peux dire à celui qui est derrière toi de venir aussi, un jour. Le thé ne s'abîme pas.\"", "Selim reste longtemps à regarder. Puis il plie une ombrelle, et vous la donne. \"Les autres, je les laisse sur la route. Gratuites.\""],
          after: "Selim est assis juste au bord, du côté de midi. Il écoute deux silhouettes boire du thé, et il souffle une réplique de temps en temps.", reward: { gold: 54, xp: 20, item: 'ombrelle', count: 1 } },
        { value: 'line', label: "Faire venir Anouar jusqu'au bord", line: ["Vous prenez Anouar par le coude. Trois pas, dans l'autre sens. Vous l'asseyez exactement sur la ligne, le dos au soir, et Selim en face, le dos à midi.", "La tasse est entre les deux. Une anse au soleil, une anse dans l'ombre. \"Il fait chaud, chez toi\", dit Anouar. \"Il fait tard, chez toi\", dit Selim. Il faut se mettre d'accord pour boire. Ils y mettent le temps.", "L'ombre s'est couchée en travers, moitié chez l'un, moitié chez l'autre. Elle vous tend l'ombrelle, par le manche. Elle n'en aura plus besoin."],
          after: "Les deux frères ont planté un piquet sur la ligne, pour l'arrêter. Selim dit que ça fera une bonne terrasse.", reward: { gold: 54, xp: 20, item: 'ombrelle', count: 1 } },
      ],
      echo: {
        'dunes.folk-idriss': { enter: ["\"Le condamné a pris le thé. Peine purgée.\" Idriss montre le juge. \"Il a souri. Je sais que ça ne se voit pas.\""], shade: ["\"Le condamné fait appel à son ombre pour purger sa peine. Le juge réfléchit.\" Le juge dort."], line: ["\"Une terrasse, moitié midi, moitié soir. Trois caravanes ont déjà réservé.\" Idriss compte sur ses doigts. \"Il va encore gagner de l'argent, celui-là.\""] },
        'dunes.folk-nour': { enter: ["\"J'ai refait mon calcul. Il lui restait vingt ans, si on les prenait à l'ombre.\" Nour plie le papier. \"J'aurais dû le lui dire. J'ai eu peur que ce soit une bonne nouvelle.\""], shade: ["\"Une ombre qui tient une conversation. J'ai gravé un cadran pour elle. Il ne marche que la nuit.\""], line: ["\"Ils se sont assis sur la ligne ! Exactement dessus !\" Nour a son compas à la main. \"Je n'ai jamais rien mesuré d'aussi juste.\""] },
        'dunes.folk-basma': { enter: ["\"Selim m'a commandé une jarre. Une petite, pour deux.\" Basma sourit. \"Il a payé d'avance. Selim !\""], shade: ["\"Il y a des ombrelles tout le long de la route, et personne pour réclamer.\" Basma regarde des deux côtés. \"J'ai laissé une pièce. On ne sait jamais.\""], line: ["\"Je leur porte l'eau du thé. Selim la veut froide, et Anouar brûlante. Je pose la jarre au milieu et je m'en vais très vite.\""] },
        'dunes.town.folk0': { enter: ["\"Selim a passé la porte, hier, le soir. Le soir !\" Tarek en a posé sa jarre. \"Il a demandé le prix de l'eau, et il ne l'a pas discuté.\""], shade: ["\"Midi à l'ombre, gratuit, sur toute la route.\" Tarek secoue la tête. \"Je ne sais plus combien vendre mon eau.\""], line: ["\"On m'a demandé de livrer à cheval sur midi et le soir. Je fais quel tarif, moi ?\""] },
        'dunes.town.folk1': { enter: ["\"Je lui ai raconté mon mariage\", dit Zahra. \"Il l'avait manqué de vingt ans et de quatre rues. Il a pleuré au bon moment.\""], shade: ["\"L'ombre est venue me faire prendre ses mesures. Un turban, droit, cette fois.\" Zahra montre la toile. \"Elle a longtemps hésité pour la couleur.\""], line: ["\"Je leur couds une toile pour la terrasse. Claire d'un côté, sombre de l'autre.\" Zahra soupire. \"Ils ne sont pas d'accord sur la longueur.\""] },
      },
    },
  ],
};
