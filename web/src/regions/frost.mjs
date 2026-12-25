// La Couronne de givre: the whole region in one file. Pure data, no code.
// Every field is explained in docs/REGION_FORMAT.md. Check a change with
//   node tools/check-region.mjs frost
import lair from '../lairs/frost.mjs';

export default {
  lair,
  tale: "La dispute perdue",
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
      // The tale: a hut sawn in two, and what was said that evening, still lying under the snow.
      { id: 'tale-half-window', at: [18, 61], name: "Une moitié de cabane", look: 'halfwindow', wide: 1.1, gone: { chose: { 'frost.tale5': ['hear', 'last', 'new'] } }, text: ["Un lit, une fenêtre, un demi-toit. À droite, plus rien : on voit les champs. Solveig a l'air de trouver cela normal.", "Le bois est coupé net, du faîte au plancher. Sous la neige, on devine encore un trait de crayon, tiré à la règle."] },
      { id: 'tale-saw', at: [30, 49], name: "Une scie plantée dans une bûche", look: 'saw', text: ["Une scie de bûcheron, longue comme une barque. Elle a une poignée à chaque bout.", "Les deux poignées sont usées. Ce n'est pas la même main : l'une serrait très fort, l'autre aussi."] },
      { id: 'tale-nails', at: [16, 66], name: "Une caisse de clous", look: 'crate', text: ["Des clous de charpente, bien rangés. Sur le couvercle, une écriture appliquée : \"212. Autant de l'autre côté.\"", "En dessous, une autre écriture : \"213. J'en ai trouvé un par terre. On le garde pour celui qui en aura besoin.\""] },
      { id: 'tale-half-stove', at: [50, 45], name: "L'autre moitié d'une cabane", look: 'halfstove', wide: 1.1, gone: { chose: { 'frost.tale5': ['hear', 'last', 'new'] } }, text: ["Un poêle, un tabouret, un demi-toit. À gauche, plus rien. La fumée hésite, puis sort par le mur qui manque.", "Le trait de crayon est là aussi. Vous pourriez jurer que c'est la même règle."] },
      { id: 'tale-word-north', at: [18, 32], name: "Un mot gelé", look: 'buried', verb: 'Creuser :', buried: 'frost.tale3', after: { asked: 'frost.tale3' }, text: ["Vous creusez avec les mains. C'est un morceau de glace gros comme un pain, et il est tiède. Vous l'approchez de votre oreille.", "Une voix de femme, très jeune, très fâchée : \"Tu prends TOUJOURS le côté du poêle !\""] },
      { id: 'tale-word-south', at: [12, 95], name: "Un mot gelé", look: 'buried', verb: 'Creuser :', buried: 'frost.tale3', after: { asked: 'frost.tale3' }, text: ["Celui-ci a des angles. Il vous mord un peu les doigts. Dedans, un jeune homme crie, et sa voix déraille au milieu.", "\"Et toi TOUJOURS la fenêtre ! Pour ne pas me voir !\" Un petit bout s'est collé dessous : \"Et d'abord c'est MA scie !\""] },
      { id: 'tale-word-shore', at: [39, 66], name: "Un tout petit mot gelé", look: 'buried', verb: 'Creuser :', buried: 'frost.tale3', after: { asked: 'frost.tale3' }, text: ["Il est minuscule, et c'est le plus chaud des trois. Il a fait fondre un nid autour de lui. Il y a deux voix dedans, l'une sur l'autre, prises dans la même glace.", "\"Reste.\"", "Ils ont dû le dire en même temps, chacun d'un côté de la porte. Aucun des deux n'a entendu."] },
      { id: 'tale-house-hear', at: [51, 45], name: "La cabane recollée", look: 'cabin', wide: 1.9, after: { chose: { 'frost.tale5': ['hear'] } }, text: ["Elle penche. Au milieu, il y a deux doigts d'écart, bourrés de laine de renne. À l'intérieur, quelqu'un crie que non, c'est l'AUTRE clou.", "Il en fallait 425. Le dernier a servi."] },
      { id: 'tale-house-last', at: [49, 45], name: "La cabane recollée", look: 'cabin', wide: 1.9, after: { chose: { 'frost.tale5': ['last'] } }, text: ["Elle penche, et personne ne sait pourquoi on l'avait coupée. Une ardoise est accrochée à la porte : \"Raison du jour\".", "Aujourd'hui, c'est écrit : \"À cause d'un hareng\". C'est barré. \"Trop petit\", a ajouté quelqu'un."] },
      { id: 'tale-house-new', at: [50, 44], name: "La cabane recollée", look: 'cabin', wide: 1.9, after: { chose: { 'frost.tale5': ['new'] } }, text: ["Elle penche. Un trait de craie la partage au plancher, côté poêle et côté fenêtre. Il est effacé à plusieurs endroits, à force de marcher dessus.", "Sur la porte : \"Dispute en cours. Entrez quand même.\""] },
    ],
    people: [
      { id: 'folk-solveig', at: [15, 61], name: "Solveig, éleveuse de rennes", text: "Le silence, ici, c'est quand même du bruit : écoutez la neige." },
      { id: 'folk-bertil', at: [53, 47], name: "Bertil, pêcheur sur glace", text: "Je fais un trou, j'attends. L'hiver est un métier patient." },
      { id: 'folk-ingrid', at: [112, 38], name: "Ingrid, tailleuse de dalles", text: "Quatre saisons, quatre dalles. J'en ai gravé deux de ma main." },
      { id: 'folk-tally', at: [55, 50], name: "Un greffier en moufles", text: "Je compte les flocons. Personne ne me l'a demandé. Cela me repose.", after: { asked: 'frost.tale4' } },
    ],
    duels: [{ id: 'tale-quarrel', at: [61, 57], foe: 1, name: "La Dispute", level: 24, after: { asked: 'frost.tale4' }, hold: 7, wait: ["La Dispute sera à bout de souffle", "À bout de souffle", "Elle cherche ses mots."],
      own: { key: 'quarrel', pattern: ['attack', 'attack', 'heavy', 'drain'], element: 'feu', bestiary: ["Vingt ans qu'elle attend sa réplique. Elle a deux bouches, et aucune oreille.", "Inutile d'avoir raison. Gardez au troisième temps, tenez sept tours, et elle perdra le fil.", 'Eau'] },
      dawn: "La Dispute s'arrête pour reprendre son souffle. Elle s'aperçoit qu'elle a oublié le début. \"Et d'abord...\" commence-t-elle, puis elle cherche, elle rapetisse, et elle s'assoit sur la glace." }],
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

    // --- La dispute perdue: a brother and a sister who gave away the same thing on the same night.
    {
      id: 'frost.tale1', tale: 1, share: 'tale', requires: ['frost.pack'], town: 'frost.wild', giver: 'frost.folk-solveig', name: "Qui a scié ma maison ?",
      offer: ["\"Vous savez vous taire avec les loups. Venez.\" Solveig vous montre sa cabane. Il y en a la moitié. \"Quelqu'un a pris l'autre. Je m'en suis aperçue il y a vingt ans, un matin, en voulant accrocher mon manteau.\"",
        "\"Je n'ai rien dit. Je n'aime pas faire des histoires. Mais tous les matins, mes rennes vont au bord du lac et regardent de l'autre côté. Et tous les matins, je vais voir ce qu'ils regardent, et il n'y a rien.\"",
        "\"Regardez ma moitié, vous. Moi, je la vois tous les jours, alors je ne la vois plus. Et la scie, sur le chemin du lac. Et la caisse, près de l'enclos.\""],
      reminder: "Examiner la demi-cabane de Solveig, la caisse de clous au sud, et la scie, plus à l'est, au bord du chemin.",
      needs: [
        { kind: 'event', event: 'read:frost.tale-half-window', label: "Demi-cabane examinée" },
        { kind: 'event', event: 'read:frost.tale-nails', label: "Caisse de clous examinée, près de l'enclos" },
        { kind: 'event', event: 'read:frost.tale-saw', label: "Scie examinée, sur le chemin du lac" },
      ],
      prompt: ["Vous racontez le trait de crayon, les deux poignées, les 212 clous. Solveig écoute en frottant son pouce, là où l'on tient une scie.", "\"Alors ? Qui m'a fait ça ?\""],
      options: [
        { value: 'wind', label: "La tempête", wrong: "\"Une tempête avec une règle et un crayon.\" Solveig réfléchit sérieusement. \"On en a eu de très soigneuses. Mais non. Retournez voir.\"" },
        { value: 'thief', label: "Un voleur de maisons", wrong: "\"Un voleur qui laisse la moitié, et qui compte les clous pour que ce soit juste ?\" Elle secoue la tête. \"Je voudrais bien le connaître, celui-là. Regardez encore.\"" },
        { value: 'two', label: "Deux personnes, d'accord au moins là-dessus", line: ["\"On ne scie pas seul avec cette scie-là.\" Solveig regarde sa main. Elle la ferme, comme sur une poignée. \"Il y avait quelqu'un à l'autre bout.\"", "\"Et j'étais à celui-ci.\" Elle a l'air surprise, puis vexée. \"J'ai scié ma propre maison. Je devais avoir une excellente raison. Laquelle ?\""], reward: { gold: 40, xp: 20, item: 'tonic', count: 2 } },
      ],
      after: "Solveig regarde de l'autre côté du lac, avec ses rennes. Il y a bien quelque chose. Il y a de la fumée.",
    },
    {
      id: 'frost.tale2', tale: 2, share: 'tale', requires: ['frost.tale1'], town: 'frost.wild', giver: 'frost.folk-solveig', name: "Le pêcheur d'en face",
      offer: ["\"Il y a un homme sur la rive blanche. Bertil. Il pêche. Je le salue de loin, il me salue de loin. C'est tout ce que je sais de lui, et je le sais depuis vingt ans.\"",
        "\"Il a une demi-cabane, lui aussi. Je me suis toujours dit que c'était la mode.\" Elle vous tend un reste de pain, comme à un renne. \"Demandez-lui. Demandez aux autres. Dites-moi qui il est, pour moi.\"",
        "\"Et demandez-le doucement. Ici, on ne crie pas.\""],
      reminder: "Interroger Bertil, sur la rive blanche, Ingrid, devant le Tombeau, puis Anni et Rolf, à Aubegivre.",
      hears: {
        'frost.folk-bertil': ["\"Solveig ? L'éleveuse ? On ne se parle pas.\" Bertil se gratte sous le bonnet. \"Il n'y a pas de raison. C'est ce qui est bizarre, remarquez. D'habitude, il y en a une.\"", "\"Ma cabane ? Il lui manque un mur, oui. C'est très bien. Ma mère disait qu'une maison, ça respire.\""],
        'frost.folk-ingrid': ["\"La cinquième dalle ? Elle est payée depuis vingt ans, et personne n'est venu la chercher.\" Ingrid souffle sur la poussière. \"'Maren. À mes deux têtus.' C'est tout ce qu'elle avait commandé. Les deux têtus devaient passer. Ils ont dû se dire, chacun, que l'autre s'en occupait.\""],
        'frost.town.folk0': ["\"Solveig siffle comme sa mère, avec deux doigts\", dit Anni. \"La vieille Maren. Elle laissait sa porte ouverte en plein hiver. 'Une maison, ça respire !' On se gelait, chez elle, et on y allait quand même.\"", "\"Elle a élevé ses petits au bord du lac. Solveig, et puis... tiens. J'ai le nom sur la langue. Il y est, je le sens. Il ne veut pas descendre.\""],
        'frost.town.folk1': ["\"Je leur livre la glace. Une caisse à chacun, le même jour. Ils me demandent tous les deux si l'autre a bien eu la sienne, et de ne pas dire qu'ils ont demandé.\"", "Rolf baisse la voix. \"Le soir où ça a mal tourné, il faisait si froid que les mots gelaient en sortant de la bouche. J'ai entendu tomber. Tac, tac. J'étais loin, mais ça, ça s'entend.\""],
      },
      needs: [
        { kind: 'event', event: 'hear:frost.tale2:frost.folk-bertil', label: "Bertil entendu, sur la rive blanche" },
        { kind: 'event', event: 'hear:frost.tale2:frost.folk-ingrid', label: "Ingrid entendue, devant le Tombeau" },
        { kind: 'event', event: 'hear:frost.tale2:frost.town.folk0', label: "Anni entendue, à Aubegivre" },
        { kind: 'event', event: 'hear:frost.tale2:frost.town.folk1', label: "Rolf entendu, à Aubegivre" },
      ],
      prompt: ["Solveig a coupé le pain en deux, sans y penser, et posé une moitié à côté d'elle. \"Alors. Bertil. C'est qui ?\""],
      options: [
        { value: 'husband', label: "Votre mari", wrong: "\"J'aurais gardé la cabane et scié le mari\", dit Solveig. \"Non. Écoutez mieux. Est-ce que quelqu'un vous a parlé de noces ? Moi, je ne crois pas qu'on ait parlé de noces.\"" },
        { value: 'neighbour', label: "Un voisin fâché", wrong: "\"À un voisin fâché, on ne donne pas la moitié de ses clous.\" Elle fronce les sourcils. \"Et puis il n'a pas l'air fâché. Il a l'air de quelqu'un qui cherche ses clés. Réfléchissez. Quelqu'un a répété quelque chose.\"" },
        { value: 'brother', label: "Votre frère", line: ["\"Une maison, ça respire\", répète Solveig. Elle l'a dit avec une voix de vieille femme, et elle met la main devant sa bouche.", "\"Je n'ai pas de frère. Je m'en souviendrais.\" Elle regarde les rennes, qui regardent la fumée. \"Eux, ils s'en souviennent. C'est ça, hein ? Il leur donnait du sel dans la main.\"", "\"On ne scie pas une maison pour rien. Il y a eu des mots. Rolf les a entendus tomber : qu'il vous dise où.\""], reward: { gold: 44, xp: 20, item: 'frost.material', count: 2 } },
      ],
      after: "Solveig a mis une poignée de sel dans sa poche. Elle ne sait pas encore pour quoi faire.",
    },
    {
      id: 'frost.tale3', tale: 3, share: 'tale', requires: ['frost.tale2'], town: 'frost.town', giver: 'frost.town.folk1', name: "Les mots tombés dans la neige",
      offer: ["Rolf range ses pains de glace, et n'en range aucun au bon endroit. \"Oui. Bon. Il y en a trois. Trois mots, encore là-dessous. Je les ai entendus tomber, et je ne les ai pas ramassés. C'était privé.\"",
        "\"Un mot ordinaire, ça fond au printemps. Mais un mot dit en colère ne refroidit jamais tout à fait. C'est comme ça qu'on les trouve. Vous connaissez le jeu des petits ? Froid, tiède, chaud ? C'est tout pareil.\"",
        "\"Marchez dans les Champs du silence, et faites attention à vos pieds. Il y en a un au nord, un au sud, et un près du lac. Quand ça brûle, creusez.\""],
      reminder: "Trois mots gelés sous les Champs du silence : au nord, au sud, et près du lac. Suivre la chaleur, qui s'affiche en marchant.",
      needs: [
        { kind: 'event', event: 'read:frost.tale-word-north', label: "Mot gelé, au nord des champs" },
        { kind: 'event', event: 'read:frost.tale-word-south', label: "Mot gelé, au sud des champs" },
        { kind: 'event', event: 'read:frost.tale-word-shore', label: "Mot gelé, avant le lac" },
      ],
      complete: ["Rolf colle son oreille au premier morceau, puis au deuxième. Il rit dans sa barbe. \"Le poêle et la fenêtre. Tout ça pour le poêle et la fenêtre.\"",
        "Il écoute le troisième. Il ne rit plus. \"Vingt ans que je me dis que ce n'étaient pas mes affaires\", dit-il. Il emballe les trois mots dans son écharpe, le petit au milieu.",
        "\"Portez-les à Bertil. C'est lui qui a le poêle. Et reculez-vous quand ça fondra.\""],
      after: "Rolf livre deux caisses de glace. Cette année, il a dit à chacun que l'autre avait demandé.",
      reward: { gold: 48, xp: 20, item: 'tonic', count: 2 },
    },
    {
      id: 'frost.tale4', tale: 4, share: 'tale', requires: ['frost.tale3'], town: 'frost.wild', giver: 'frost.folk-bertil', name: "Ce qui sort du poêle",
      offer: ["\"Une sœur ? Moi ? Je m'en souviendrais.\" C'est la même phrase, avec la même moue. Bertil prend l'écharpe et pose les mots sur le poêle, sauf le petit, que vous avez gardé dans la main.",
        "La glace fond. Un grondement monte. Quelque chose de grand, d'emmêlé et de très mécontent se déplie dans la demi-cabane, ne tient pas dedans, et sort par le mur qui manque.",
        "\"Ça, c'est à moi ?\" dit Bertil. Près du poêle, un homme aux bottes mouillées, que personne n'a vu entrer, tourne les pages d'un gros registre."],
      reminder: "La Dispute gronde sur le lac, au sud-est de chez Bertil. L'homme au registre, à côté, en sait plus long.",
      hears: { 'frost.folk-tally': ["\"On m'a muté au froid. J'avais demandé un endroit calme.\" Il a des moufles, et il tourne les pages avec le nez. \"Ligne 4 121. Une dispute. Donnée deux fois, la même nuit, à deux seaux d'eau. Même motif, au mot près. On n'a ouvert qu'une ligne, par économie de papier.\"", "\"Une dispute, on la fait, et puis elle est faite. Celle-là, on ne l'a pas laissée finir. Alors elle a grandi. N'essayez pas d'avoir raison avec elle, ça la nourrit. Tenez bon, et laissez-la se fatiguer.\""] },
      needs: [
        { kind: 'event', event: 'hear:frost.tale4:frost.folk-tally', label: "Homme au registre écouté, près de Bertil" },
        { kind: 'defeated', id: 'frost.tale-quarrel', label: "Dispute calmée, sur le lac" },
      ],
      complete: ["La glace est couverte de petits mots éteints. Des \"toujours\", des \"jamais\", trois \"et d'abord\". Vous en avez plein les bottes. Bertil a tout entendu. Tout le lac a tout entendu.",
        "\"Elle crie bien, ma sœur\", dit-il, avec une sorte de fierté. Puis il s'arrête. \"J'ai dit ma sœur ?\"",
        "Il ramasse ce qui reste dans un seau. Cela grogne encore un peu. \"Portez-lui ça. C'est à elle de décider, elle est l'aînée. De onze minutes.\" Il cherche d'où il sait cela."],
      after: "Bertil a mis un bonnet propre. Il a rangé son côté, et balayé jusqu'au bord, là où s'arrête le plancher.",
      reward: { gold: 52, xp: 20, item: 'elixir', count: 1 },
    },
    {
      id: 'frost.tale5', tale: 5, share: 'tale', requires: ['frost.tale4'], town: 'frost.wild', giver: 'frost.folk-solveig', name: "Le poêle et la fenêtre",
      offer: ["\"Il y a un homme debout au bord du lac, depuis ce matin, avec un bonnet propre.\" Solveig ne le quitte pas des yeux. \"Il m'a fait signe. Je lui ai fait signe. On n'arrive plus à s'arrêter.\"",
        "Le seau grogne entre vous. Au fond, il y a la dispute, toute la dispute, avec ses gros mots. Et dans votre main, il y a le petit morceau chaud, celui qui dit \"Reste\".",
        "\"J'ai donné ça pour que ce ne soit pas la dernière chose qu'on se soit dite. Et après, on ne s'est plus rien dit du tout.\" Elle pousse le seau du pied. \"Qu'est-ce que vous en feriez, vous ?\""],
      reminder: "Solveig attend votre avis, dans les champs, à côté du seau.",
      needs: [],
      prompt: ["Les rennes se sont mis en rang, face au lac. L'un d'eux a déjà un sabot sur la glace."],
      options: [
        { value: 'hear', label: "Rendre toute la dispute, et les laisser la finir", line: ["Vous renversez le seau sur la rive. Les mots fondent. Solveig lit le premier, et elle devient toute rouge. \"LE POÊLE !\" crie-t-elle, à travers tout le lac. \"LA FENÊTRE !\" répond Bertil.", "Cela dure jusqu'au matin. Ici, le froid porte les voix, et personne ne dort à Aubegivre. On dit que c'est la plus belle dispute qu'on ait jamais entendue. À l'aube, ils n'ont plus de voix du tout. Alors vous ouvrez la main, et le petit mot dit tout seul ce qu'il restait à dire.", "Ils ont deux moitiés de cabane, et 425 clous. Elle vous donne les moufles que leur mère avait tricotées pour eux : une pour chacun, avec un cordon entre les deux, trop court pour se fâcher."],
          after: "Solveig n'a presque plus de voix. Elle fait des gestes. Bertil dit qu'elle crie aussi avec les mains.", reward: { gold: 60, xp: 20, item: 'moufles', count: 1 } },
        { value: 'last', label: "Ne leur rendre que le dernier mot", line: ["Vous laissez le seau. Vous traversez avec Solveig, et vous ouvrez la main entre eux deux. \"Reste\", dit le petit morceau de glace, avec leurs deux voix. Puis il fond, et il n'y a plus qu'un peu d'eau tiède.", "\"Bon\", dit Bertil. \"Bon\", dit Solveig. \"Et pourquoi on s'était fâchés ?\" Vous dites que vous n'en savez rien. Vous mentez assez mal. Ils font très bien semblant de vous croire.", "Le seau va au fond du lac, où il fait des bulles. Elle vous donne les moufles que leur mère avait tricotées pour eux : une pour chacun, avec un cordon entre les deux, trop court pour se fâcher."],
          after: "\"Aujourd'hui, on s'était fâchés pour une chèvre\", dit Solveig. \"On cherche une raison par jour. On vote. Celle d'hier était meilleure.\"", reward: { gold: 60, xp: 20, item: 'moufles', count: 1 } },
        { value: 'new', label: "Leur proposer une dispute neuve", line: ["\"Celle-là a vingt ans, elle est trop grande pour vous\", dites-vous. \"Prenez-en une petite.\" Solveig réfléchit. Elle traverse le lac, se plante devant Bertil, et dit : \"Ton bonnet est ridicule.\"", "Bertil ouvre la bouche. Il la referme. Une joie immense lui monte à la figure. \"C'est TOI qui l'as tricoté !\" Et il s'en souvient en le disant.", "L'ancienne dispute, dans le seau, écoute un moment, puis elle fond de vexation. Solveig vous donne les moufles que leur mère avait tricotées pour eux : une pour chacun, avec un cordon entre les deux, trop court pour se fâcher."],
          after: "\"Il met trop de bois\", dit Solveig, ravie. \"Je le lui ai dit. Il a dit que non. On en a pour l'hiver.\"", reward: { gold: 60, xp: 20, item: 'moufles', count: 1 } },
      ],
      echo: {
        'frost.folk-bertil': { hear: ["\"J'ai gagné\", souffle Bertil, qui n'a plus de voix. \"Elle dit que c'est elle. On a prévu d'en reparler.\""], last: ["\"Vous savez, vous, pourquoi on s'était fâchés.\" Bertil vous regarde de côté. \"Ne me dites rien. J'ai trouvé une histoire de hareng, et j'y tiens.\""], new: ["\"Trop de bois ! Est-ce que j'ai l'air de mettre trop de bois ?\" Il fait une chaleur de four. Bertil est aux anges."] },
        'frost.folk-ingrid': { hear: ["\"Les deux têtus sont venus chercher la dalle. Ils n'étaient pas d'accord sur qui la porterait. Ils l'ont portée à deux.\""], last: ["\"Ils sont venus. Ils m'ont demandé si, moi, je savais pour quoi c'était.\" Ingrid sourit. \"J'ai dit : pour une chaise. Ils ont noté.\""], new: ["\"Ils sont venus chercher la dalle, et ils se sont chamaillés tout le long sur le sens de la pose.\" Ingrid range son ciseau. \"Maren aurait été très contente.\""] },
        'frost.town.folk0': { hear: ["\"BERTIL !\" crie Anni. \"C'était Bertil, le nom ! Il m'est descendu de la langue vers trois heures du matin, avec le reste du village.\""], last: ["\"Bertil. Le petit de Maren, c'est Bertil.\" Anni compte ses brebis. \"Je m'en suis souvenue d'un coup, ce matin, sans rien faire. Comme quand une bête rentre toute seule.\""], new: ["\"Je les ai entendus se disputer pour un bonnet, au marché. J'ai pleuré comme une idiote\", dit Anni. \"Et Bertil. Il s'appelle Bertil. Voilà.\""] },
        'frost.town.folk1': { hear: ["\"Je ne livre plus qu'une caisse. Pour deux.\" Rolf se frotte les oreilles. \"J'ai tout entendu tomber, encore une fois. Ce coup-ci, j'ai ramassé.\""], last: ["\"Le seau fait des bulles, sous la glace. Des petites.\" Rolf a l'air content. \"Il y a des truites qui doivent en apprendre de belles.\""], new: ["\"Une seule caisse, maintenant. Elle la trouve trop petite, il la trouve trop grande.\" Rolf hausse les épaules. \"Je livre, moi. Ce ne sont pas mes affaires.\""] },
      },
    },
  ],
};
