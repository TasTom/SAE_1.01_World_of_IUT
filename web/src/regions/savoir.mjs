// Le Pays qui sait tout: the eighth region of the land without a name. A cobbler who left school
// at eleven could not say why birds sing in the morning, and his five-year-old said she would ask
// somebody else. Somebody very polite offered to let him answer everything she asked. So for nine
// years everything comes with its label: trees, presents, the end of every joke. Nothing can
// surprise anybody, and the girl, now fourteen, asks nothing at all.
// Pure data, no code. Every field is explained in docs/REGION_FORMAT.md. Check with
//   node tools/check-region.mjs savoir
import lair from '../lairs/savoir.mjs';
import lair2 from '../lairs/savoir2.mjs';

export default {
  lair, lair2,
  land: 'third',
  story: { id: 'savoir', name: "Le Pays qui sait tout", town: "Parce-Que", theme: 'savoir', rank: 26, keeperArt: 'mira', bossArt: 'colossus',
    places: ["Les Champs étiquetés", "Le Bois qui répond", "La Combe aux devinettes", "Le Plateau de la réponse"],
    keeper: "Adélaïde, institutrice sans élèves", main: "On va voir", material: "Étiquette vierge", relic: "Un point d'interrogation",
    weapon: "Règle de maître d'école", armor: "Blouse à grandes poches", boss: "La Réponse à tout", foes: ["Étiquette volante", "Chouette agrégée", "Mappemonde bavarde", "Doigt levé"],
    intro: "Vous venez de la plage. Vous avez marché quatre jours, et vous avez une ampoule au talon gauche. Ne soyez pas gêné : c'est écrit sur votre manche. Les étiquettes poussent toutes seules, ici. J'étais institutrice. J'ai fermé l'école le matin où le plus petit m'a dit la fin de la leçon avant moi. Asseyez-vous. Je sais que vous allez rester debout.",
    clue: "Sous une pile de cahiers, un papier de boucherie, couvert d'une grosse écriture appliquée. Il en sort la voix d'une petite fille, puis celle d'un homme, un peu gênée. \"Pourquoi les oiseaux chantent le matin, papa ? - Je ne sais pas, ma puce. - C'est pas grave, je demanderai à quelqu'un d'autre.\" Un long silence. Puis une troisième voix, très polie : \"Vous voudriez répondre à tout ce qu'elle demande ? Absolument tout ?\"",
    question: "Qu'a-t-il demandé ?", options: ["Que sa fille ne pose plus de questions", "Savoir répondre à tout ce qu'elle demande", "Que les oiseaux chantent toute la nuit"], answer: 1,
    lore: ["Gervais est cordonnier. Il a quitté l'école à onze ans pour gagner sa vie, et il le dit en baissant les yeux. Sa fille Margot, à cinq ans, posait cent questions par jour : le ciel, les dents, les oiseaux. Il répondait : \"Je ne sais pas.\" Un soir, elle a dit qu'elle demanderait à quelqu'un d'autre.",
      "La même nuit, quelqu'un a poussé la porte de l'échoppe, a ôté son chapeau, et a proposé de l'aider. Depuis neuf ans, Gervais sait tout. Il répond avant la fin de la question. Tout le pays a suivi : les arbres portent des étiquettes, les gens connaissent la fin des histoires, les cadeaux annoncent ce qu'ils contiennent. Margot a quatorze ans. Elle ne demande plus rien."],
    stranger: "Un oeuf sans étiquette", dilemma: "Il est posé sur une pierre, lisse et blanc, sans rien d'écrit. C'est le seul du pays. Les passants s'arrêtent, le regardent longtemps, et repartent mal à l'aise. \"Voulez-vous savoir ce que j'ai dedans ?\" demande-t-il, d'une petite voix creuse.",
    choices: ["\"Je préfère attendre.\"", "\"C'est à vous de le dire, quand vous voudrez.\""], aftermath: ["Vous vous asseyez à côté. Au bout d'une heure, la coquille se fend. C'est un oiseau. Il ne sait pas encore chanter, et vous ne savez pas lui apprendre. Il a l'air ravi.", "Il réfléchit jusqu'au soir. Puis la coquille s'ouvre d'elle-même : un oisillon vous regarde, ouvre le bec, et ne dit rien du tout. C'est la première chose du pays qui se taise sans étiquette."],
    relief: "Je ne sais pas ce qu'il y a au déjeuner ! Je n'en ai pas la moindre idée. Les étiquettes tombent comme des feuilles, on les ramasse à la pelle. J'ai rouvert l'école. Le premier matin, une petite a levé le doigt, et j'ai dit : \"Alors là.\" Toute la classe est sortie pour aller voir." },

  // `guess`: the foe does not strike, it says what you are about to do: the same sort of move as
  // this turn's. Repeat it and it barely feels it; surprise it and it feels it all the more.
  habits: {
    foes: [['attack', 'guess', 'heavy', 'attack', 'attack'], ['attack', 'attack', 'guess', 'sunder', 'attack'], ['gather', 'crush', 'attack', 'guess', 'attack'], ['heavy', 'attack', 'guess', 'bind', 'attack']],
    boss: ['attack', 'guess', 'heavy', 'attack', 'gather', 'crush', 'guess'],
  },

  look: {
    biome: {
      grass: [140, 178, 82], moss: [90, 134, 80], path: [232, 200, 136], paving: [206, 180, 148], rock: [152, 136, 124], wall: [236, 214, 176], soil: [146, 104, 76], wood: [156, 102, 62],
      water: [86, 156, 196], crystal: [250, 232, 170], glow: [255, 212, 116], metal: [178, 166, 140], wheat: [236, 188, 80], sand: [232, 200, 136],
      cloth1: [212, 84, 56], cloth2: [232, 168, 60], cloth3: [126, 164, 86], cloth4: [146, 100, 176], thread: [252, 236, 196], linen: [248, 236, 208], china: [250, 244, 234],
      leaf: [102, 152, 72], leaves: [[116, 160, 68], [224, 158, 52], [204, 90, 58]], trees: ['oak', 'birch', 'ancient'], far: ['oak', 'birch', 'ancient', 'bush'], low: 'bush', street: ['cottage', 'townhouse', 'cottage'],
      scatter: [['tuft', 0.04], ['flowers', 0.035], ['bush', 0.006]], air: 'dust', mist: 0.1,
      set: { cloth: { check: 5, ground: ['cloth3', 'moss'] }, things: [['bigtag', -3.6, -6.8, { tall: 3.4, wide: 3 }], ['bookstack', 4.2, -5.6, { tall: 3, wide: 2.8 }], ['globestand', -8.8, -5.6, { tall: 4, wide: 2.8 }], ['manyarrows', 8.6, -5.4, { tall: 4.4, wide: 2.8 }], ['cardfiles', 13, -9.2, { tall: 5.4, wide: 4.6 }], ['bigslate', 0.8, -8, { tall: 3.4, wide: 4.4 }]] },
    },
    foes: [{ body: 'flytag', tall: 2.1, tint: '#f0dcae', glow: '#ffca6a' }, { body: 'scholowl', tall: 2.1, tint: '#a87850', glow: '#ffe08a' }, { body: 'chatglobe', tall: 2.2, tint: '#5aa0c8', glow: '#fff0b0' }, { body: 'upfinger', tall: 2.4, tint: '#f0e4d0', glow: '#ff9a6a' }],
    boss: { body: 'allanswer', tall: 4.8, tint: '#b8503c', glow: '#ffe9a0', light: [1.6, 1.25, 0.7], emitter: 'spark' },
  },

  bestiary: {
    foes: [
      ["Une étiquette imprimée pour un objet qui n'existe plus. Elle cherche quelque chose à nommer, et elle vous a choisi.", "Elle devine au deuxième temps et frappe lourd au troisième : changez de geste juste là, et la surprise paie double.", "Air"],
      ["Une chouette qui a passé tous les concours, puis les a repassés pour voir. Elle connaît le nom latin de votre peur.", "Elle devine au troisième temps et brise l'armure au quatrième. Si vous venez de frapper, jouez une technique, et l'inverse.", "Terre"],
      ["Elle sait le nom de chaque ville, de chaque rivière, et de la rue où vous êtes né. Elle ne s'est jamais perdue, et cela se voit.", "Elle prend son élan au premier temps et écrase au second : cassez-la ou gardez. Elle devine au quatrième.", "Eau"],
      ["Celui qu'on lève en classe pour répondre avant les autres. Il a quitté sa main : il n'avait plus le temps d'attendre son tour.", "Il frappe lourd d'entrée, devine au troisième temps et coud au quatrième : jouez vos techniques avant.", "Feu"],
    ],
    boss: ["Tous les dictionnaires, tous les almanachs et tous les \"je te l'avais dit\" du pays, les uns sur les autres. Elle n'est pas méchante. Elle répond.", "Elle devine au deuxième et au septième temps : surprenez-la juste après. Au cinquième, elle prend son élan : c'est le moment de la percer.", "\"Je ne sais pas\""],
  },

  delve: {
    theme: { ground: 'paving', wall: 'cloth4', floor: 'wood', path: 'path', accent: 'gold', motif: 'crystal',
      names: ["Cave aux archives", "Salle des fiches", "Couloir des dictionnaires", "Réserve de craie", "Grenier des almanachs", "Salle des index"] },
    altar: ["Un dictionnaire ouvert à la lettre Q. Le mot \"question\" est souligné, puis barré.", "Une ardoise et une craie : \"Combien font sept fois huit ?\" Personne n'a répondu. C'est très reposant."],
    trap: ["Une étiquette se colle à votre front : \"Maladroit.\" Vous l'arrachez avec un peu de sourcil.", "Vous marchez sur un globe. Il dit le nom de la ville sous votre pied, puis sous l'autre, puis il tourne."],
    echo: ["\"Je le savais !\" crie une voix, très loin. Personne ne lui répond.", "Un livre tourne ses pages, vite, de plus en plus vite. Il s'arrête sur une page blanche, et il n'ose plus bouger."],
  },

  town: {
    ground: 'cloth3',
    halls: { floorColor: 'plank', wallColor: 'cloth2', accent: 'gold', litter: 'thread' },
    patches: [[13, 21, 9, 4, 'cloth2'], [50, 21, 10, 4, 'cloth2'], [24, 6, 6, 3.4, 'cloth2'], [57, 8, 5, 4, 'grass'], [40, 13, 7, 5, 'paving'], [6, 7, 6, 4, 'grass'], [33, 24, 8, 2.6, 'grass']],
    trees: [[3, 3, 'oak'], [3, 21, 'ancient'], [59, 3, 'oak'], [60, 21, 'birch'], [37, 3, 'oak']],
    monuments: [
      { model: 'bigslate', blocks: [3, 1], wide: 4.2, tall: 3.2, even: true, at: [[40, 8]] },
      { model: 'bigtag', wide: 2.4, tall: 2.8, even: true, at: [[24, 8], [57, 22]] },
      { model: 'manyarrows', wide: 2, tall: 3.6, even: true, at: [[9, 20], [46, 23]] },
      { model: 'globestand', wide: 2, tall: 2.6, even: true, at: [[56, 10], [16, 9]] },
      { model: 'cardfiles', blocks: [2, 1], wide: 3, tall: 3.2, even: true, at: [[10, 11], [36, 12]] },
      { model: 'bookstack', blocks: [2, 1], wide: 2.6, tall: 1.8, even: true, at: [[24, 22], [4, 10]] },
    ],
    folk: [
      { name: "Gervais, cordonnier", art: 'orren', at: [18, 17], text: [
        "Gervais a des doigts épais, noirs de poix, et une étiquette cousue au revers de son tablier. Elle dit : \"Il va répondre.\"",
        "Bonjour. Oui, je ressemelle. Non, pas vos bottes, le cuir a encore deux ans. Vous vouliez demander pourquoi c'est comme ça. C'est pour ma fille. Vous alliez demander quel âge elle a : quatorze ans.",
        "Ce qu'elle me demande, en ce moment ? Ça, je le sais aussi. Rien."] },
      { name: "Oscar, marchand de pochettes-surprises", art: 'orren', at: [54, 18], text: [
        "Oscar a une pile de pochettes invendues jusqu'au menton. Sur chacune, en grosses lettres : une toupie, trois billes, un sifflet.",
        "Avant, je vendais trois cents surprises par jour de marché. Maintenant je vends trois billes et un sifflet. Ce n'est pas le même commerce.",
        "J'ai gardé une pochette pour moi. Elle aussi est étiquetée. J'ai mis la main dessus pour ne pas lire. Ça fait six ans. J'ai une crampe."] },
    ],
    inn: {
      notice: ["\"AUBERGE DU BIEN-SÛR. Nous savons déjà ce que vous allez prendre.\"", "Au menu : soupe. Sous la ligne, à la craie : \"Poireaux, deux pommes de terre, un peu trop de sel.\"", "Une clef au bout d'une étiquette : \"Chambre 4. Vous allez mal dormir, puis très bien.\""],
      keeper: { name: "Angèle, aubergiste", text: ["Angèle pose un bol devant vous avant que vous soyez assis.", "Vous vouliez de la soupe. Vous alliez demander du pain : le voilà. Vous alliez dire merci : de rien.", "Ce que je voudrais ? Qu'un client me dise une chose que je n'attends pas. N'importe quoi. Un reproche. Surtout un reproche."] },
    },
    workshop: {
      notice: ["Une meule, une auge d'eau, et cent couteaux pendus, chacun avec son étiquette : coupe le pain, coupe les doigts.", "\"RÉMOULEUR. Je sais lequel est émoussé avant que vous le sortiez.\"", "Au sol, un tapis d'étiquettes coupées en deux. La meule s'en occupe, et elle aime ça."],
      keeper: { name: "Médard, rémouleur", text: ["Médard passe le pouce sur une lame sans la regarder.", "Celui-là a coupé du saucisson hier. Celui-là, des rideaux, ne me demandez pas. Je sais. J'aimerais mieux pas.", "Collez une étiquette vierge sur le manche : l'arme ne sait plus ce qu'on attend d'elle, et elle coupe mieux que prévu."],
        service: { kind: 'upgrade', stat: 'attack', amount: 4, item: 'savoir.material', count: 3,
          label: "Faire affûter son arme (+4 attaque) / 3 Étiquettes vierges",
          hint: "Médard peut affûter votre arme, avec une étiquette vierge sur le manche.",
          done: "La meule chante, crache des étincelles, puis se tait, surprise par sa propre réussite.",
          result: "Votre arme coupe mieux que ce qui était écrit. Attaque +4." } },
    },
    rumors: {
      done: "Depuis ce matin-là, on se trompe de porte, de jour et de prénom. Personne ne s'en plaint. On se réunit même pour se tromper à plusieurs.",
      choices: ["Il y a un oeuf, dans les champs, qui n'a voulu rien dire. Il avait raison : ça valait le coup d'attendre.", "Quelqu'un a demandé à l'oeuf ce qu'il voulait. Personne n'avait eu l'idée. Il a mis toute la journée à répondre."],
      errand: "Sous la mairie, il y a la cave où l'on range ce que personne ne veut plus savoir. Oscar dit qu'il y fait assez noir pour être surpris.",
      finale: "Gervais est passé ce matin. Il ne savait plus où il allait. Il avait l'air très content d'aller.",
      usual: "Vous êtes là. Ça, c'était prévu. Le reste, on verra.",
    },
  },

  hamlet: {
    name: "Va-Savoir", subtitle: "On y répond de travers", size: [84, 32], ground: 'cloth3',
    cloth: { check: 6, ground: ['cloth3', 'moss'] },
    arrive: [42, 26], exit: [42, 29], camp: [47, 21],
    rest: "La paillasse n'a pas d'étiquette. Vous dormez sans savoir ce que vous allez rêver. Vous rêvez d'un fromage qui parle, et vous vous réveillez très reposé.",
    patches: [[42, 6, 5, 2.4, 'cloth2'], [8, 25, 5, 3, 'cloth2'], [76, 25, 5, 3, 'cloth2']],
    ways: [{ width: 1.3, points: [[42, 29], [42, 17]] }, { width: 1.7, points: [[5, 17], [79, 17]] }],
    houses: [[12, 9, 'LOGIS'], [30, 9, 'ÉPICERIE'], [58, 9, 'DEVINETTES']],
    monuments: [
      { model: 'bigslate', blocks: [3, 1], wide: 4, tall: 3, even: true, at: [[24, 25], [62, 25]] },
      { model: 'manyarrows', wide: 2.2, tall: 3.8, even: true, at: [[36, 24], [50, 24], [6, 13]] },
      { model: 'globestand', wide: 1.8, tall: 2.4, even: true, at: [[19, 14], [66, 14]] },
      { model: 'bigtag', wide: 2.4, tall: 2.8, even: true, at: [[44, 8], [12, 23], [74, 8]] },
      { model: 'cardfiles', blocks: [2, 1], wide: 2.8, tall: 3, even: true, at: [[25, 6], [52, 7]] },
      { model: 'bookstack', blocks: [2, 1], wide: 2.6, tall: 1.8, even: true, at: [[33, 21], [54, 21], [70, 13]] },
    ],
    trees: [[3, 27, 'birch'], [79, 27, 'oak']],
    signs: [{ id: 'sign-counter', at: [45, 26], name: "Une ardoise, à l'entrée", text: ["\"ICI, ON NE SAIT PAS TOUT.\" En dessous : \"On essaie.\"", "Plus bas, à la craie, une liste de choses fausses dites cette semaine. La lune est en bois. Les poules pondent le jeudi. Ernestine est très fière."] }],
    folk: [
      { name: "Ernestine, dure d'oreille", art: 'mira', at: [30, 19], text: [
        "Ernestine tricote sans regarder. Le tricot a une manche de trop.",
        "Comment ? Les souliers ? Non, je n'ai pas vu vos choux. Parlez plus fort.",
        "Le soir où tout a commencé, je dormais sur ma bonne oreille. Je n'ai rien entendu. Alors je continue à me tromper. On vient de loin pour ça, vous savez."] },
      { name: "Margot, quatorze ans", art: 'mira', at: [54, 19], text: [
        "Margot lit une étiquette sur un caillou, la retourne, ne trouve rien derrière, et le repose.",
        "Je sais ce que vous allez dire. Non, en fait, je ne sais pas. C'est lui qui sait. Moi, je lis.",
        "Mon père est très gentil. Il répond à tout. Si je commence par \"pourquoi\", il a fini avant le point d'interrogation."] },
      { name: "Juliette, six ans", art: 'bard', at: [20, 19], text: [
        "Juliette joue à cache-cache toute seule. Sur chaque buisson, une étiquette : \"Elle n'est pas là.\"",
        "Vous pouvez me chercher ? Ça ne marchera pas, c'est écrit sur moi. Mais faites semblant.",
        "Ma grande cousine dit qu'avant, on pouvait ne pas trouver les gens. Elle dit que c'était très bien."] },
    ],
    rumors: {
      done: "Il paraît que Margot a posé onze questions au petit déjeuner. Il paraît que son père n'en a réussi aucune.",
      lair: "Quelqu'un est monté à l'Observatoire et a lu un carnet. Margot fait semblant de s'en moquer, très fort.",
      usual: "Ici, vous pouvez demander ce que vous voulez. On vous répondra n'importe quoi.",
    },
    master: {
      notice: ["Des boîtes à devinettes empilées jusqu'au plafond, toutes fermées, pas une étiquette. L'air y est frais comme dans une cave.", "Au mur, une ardoise : \"Celui qui devine a perdu la moitié du plaisir.\"", "\"On ne frappe pas là où l'on vous attend. On ne vous attend nulle part, si vous vous y prenez bien.\""],
      keeper: { name: "Hyacinthe, faiseuse de devinettes", text: ["Hyacinthe vous regarde par-dessus ses lunettes, et vous tend une boîte fermée.", "Qu'est-ce qu'il y a dedans ? Ne répondez pas. Gardez la question. C'est elle qui frappe.", "La première fois qu'on fait une chose devant quelqu'un, elle porte deux fois. La seconde, il la connaît. Faites-en d'autres."] },
    },
  },

  zone: {
    since: 10,
    size: [240, 176],
    entry: [5, 136],
    hamlet: [128, 78],
    parts: [
      { name: "Le Plateau de la réponse", levels: '142 à 143', box: [186, 1, 53, 65], ground: ['cloth3', 'cloth2', 'cloth3'], strokes: 5, growth: { kinds: ['ancient'], thickets: 0.04, lone: 0.006 } },
      { name: "La Combe aux devinettes", levels: '139 à 142', box: [106, 1, 133, 174], ground: ['cloth3', 'moss', 'cloth2'], strokes: 7, growth: { kinds: ['birch', 'oak', 'ancient'], thickets: 0.11, lone: 0.015 } },
      { name: "Le Bois qui répond", levels: '137 à 139', box: [1, 1, 105, 87], ground: ['moss', 'grass', 'cloth3'], strokes: 6, growth: { kinds: ['oak', 'ancient', 'birch'], thickets: 0.14, lone: 0.02 } },
      { name: "Les Champs étiquetés", levels: '135 à 137', ground: ['grass', 'wheat', 'moss'], strokes: 7, growth: { kinds: ['oak', 'birch', 'oak'], thickets: 0.07, lone: 0.012 } },
    ],

    channels: [{ width: 3, points: [[105, 175], [102, 150], [106, 126], [104, 96], [108, 66], [103, 36], [106, 1]] }],
    ponds: [[28, 160, 5], [70, 162, 6], [24, 106, 5], [86, 108, 4], [30, 41, 6], [86, 26, 5], [136, 148, 5], [180, 118, 6], [160, 34, 5], [222, 114, 6], [132, 66, 4]],
    fields: [[10, 160, 26, 10], [50, 110, 20, 12], [72, 29, 18, 9], [10, 74, 16, 10], [126, 100, 18, 8], [190, 152, 22, 12], [146, 12, 18, 10], [10, 10, 20, 12]],

    walls: [
      { box: [196, 18, 36, 34], floor: 'plank', gaps: [[208, 51, 12, 1]] },
    ],
    ridges: [
      { width: 1.3, height: 0.6, points: [[30, 118], [44, 114], [56, 116]] },
      { width: 1.3, height: 0.6, points: [[54, 152], [68, 146], [86, 148]] },
      { width: 1.3, height: 0.7, points: [[40, 50], [56, 46]] },
      { width: 1.4, height: 0.7, points: [[84, 56], [94, 52]] },
      { width: 1.4, height: 0.7, points: [[128, 90], [148, 88], [158, 92]] },
      { width: 1.4, height: 0.8, points: [[178, 86], [196, 82]] },
      { width: 1.4, height: 0.8, points: [[128, 48], [146, 44]] },
    ],

    ways: [
      { width: 1.8, points: [[2, 136], [20, 136], [48, 134], [72, 130], [96, 130], [106, 130], [126, 128], [150, 124], [172, 110], [190, 90], [204, 72], [214, 58], [214, 50]] },
      { width: 1.3, points: [[48, 134], [50, 112], [60, 92], [66, 76], [66, 64]] },
      { width: 1.2, points: [[20, 136], [20, 154], [26, 169], [36, 170]] },
      { width: 1.2, points: [[72, 130], [78, 152], [92, 166]] },
      { width: 1.2, points: [[96, 130], [92, 110], [80, 100], [60, 92]] },
      { width: 1.2, points: [[66, 64], [40, 68], [18, 58], [10, 40]] },
      { width: 1.2, points: [[66, 64], [82, 46], [68, 24], [44, 16]] },
      { width: 1.1, points: [[82, 46], [96, 20]] },
      { width: 1.3, points: [[126, 128], [130, 154], [146, 168]] },
      { width: 1.3, points: [[150, 124], [170, 140], [198, 146], [214, 136]] },
      { width: 1.2, points: [[170, 140], [184, 156]] },
      { width: 1.2, points: [[172, 110], [196, 108], [208, 101], [222, 101], [230, 94], [228, 80]] },
      { width: 1.3, points: [[150, 124], [134, 102], [128, 78], [136, 54], [156, 38], [170, 22]] },
      { width: 1.1, points: [[136, 54], [118, 38], [122, 12]] },
      { width: 1.1, points: [[190, 90], [168, 68], [166, 52]] },
      { width: 1.2, points: [[214, 48], [214, 24]] },
    ],

    monuments: [
      { model: 'manyarrows', wide: 2.4, tall: 4.2, even: true, at: [[14, 140], [40, 138], [64, 136], [92, 134], [130, 132], [158, 122], [184, 100], [206, 76]] },
      { model: 'bigslate', blocks: [4, 2], wide: 6, tall: 4.6, even: true, at: [[36, 146], [150, 146]] },
      { model: 'bigtag', blocks: [2, 1], wide: 4, tall: 4.6, even: true, at: [[84, 92], [190, 36], [116, 146]] },
      { model: 'globestand', blocks: [2, 1], wide: 3.4, tall: 4, even: true, at: [[22, 94], [58, 26], [140, 66], [198, 130]] },
      { model: 'cardfiles', blocks: [3, 1], wide: 4, tall: 4.4, even: true, at: [[222, 44], [200, 44], [228, 28], [200, 22]] },
      { model: 'telescope', wide: 2.6, tall: 3.4, even: true, at: [[210, 42], [220, 32]] },
      { model: 'bookstack', blocks: [4, 2], wide: 5, tall: 3, even: true, at: [[202, 32], [222, 22]] },
      { model: 'bookstack', blocks: [3, 1], wide: 3.8, tall: 2.6, spread: [6, 8, 94, 76, 18, 0.6] },
      { model: 'bigtag', blocks: [2, 1], wide: 2.8, tall: 3, spread: [6, 92, 94, 78, 20, 0.65] },
      { model: 'cardfiles', blocks: [2, 1], wide: 3, tall: 2.6, spread: [112, 6, 70, 70, 14, 0.6] },
      { model: 'manyarrows', wide: 2.2, tall: 3.2, spread: [110, 70, 124, 100, 26, 0.55] },
    ],

    clearings: [[5, 136, 5], [128, 78, 4], [66, 64, 4], [106, 130, 5], [96, 130, 5], [126, 128, 5], [214, 34, 11], [214, 58, 5], [44, 18, 4]],

    places: {
      relic: [158, 16], resources: [[44, 20], [144, 166], [224, 84]], lore: [[164, 140], [10, 44]],
      puzzle: [96, 44], stranger: [142, 106], supplies: [94, 164], foes: [[90, 120], [142, 62]], boss: [214, 26],
    },

    creatures: [
      { foe: 0, glyph: 'shade', at: [[18, 130, 135], [30, 142, 135], [44, 130, 136], [58, 126, 136], [68, 140, 136], [82, 126, 137], [28, 152, 135]] },
      { foe: 1, glyph: 'shade', at: [[56, 80, 137], [40, 64, 137], [24, 54, 138], [76, 56, 138], [78, 34, 139], [56, 20, 139]] },
      { foe: 2, glyph: 'shade', at: [[130, 122, 139], [134, 142, 140], [160, 130, 140], [182, 144, 140], [184, 110, 141], [206, 106, 141], [132, 92, 140]] },
      { foe: 3, glyph: 'shade', at: [[136, 70, 141], [146, 44, 142], [160, 24, 142], [172, 76, 142], [186, 70, 142], [122, 26, 141]] },
    ],

    camps: [
      { id: 'camp-door', at: [10, 130], name: "Un feu, presque sans étiquette" },
      { id: 'camp-bridge', at: [98, 134], name: "La barque retournée de Zacharie" },
      { id: 'camp-square', at: [188, 56], name: "La lampe au pied du plateau" },
    ],
    chests: [
      { id: 'chest-shoebox', at: [14, 166], name: "Une boîte à chaussures, marquée \"chaussures\"", loot: { tonic: 2 }, gold: 164 },
      { id: 'chest-blank', at: [88, 166], name: "Un paquet sans étiquette", loot: { elixir: 1 }, gold: 172 },
      { id: 'chest-hollowbook', at: [14, 14], name: "Un dictionnaire creux", loot: { elixir: 1 }, gold: 180 },
      { id: 'chest-chalks', at: [220, 140], name: "La boîte de craies de l'institutrice", loot: { tonic: 2 }, gold: 156 },
      { id: 'chest-globe', at: [228, 76], name: "Une mappemonde qui s'ouvre en deux", loot: { elixir: 1 }, gold: 188 },
      { id: 'chest-slate', at: [124, 8], name: "Une ardoise, et ce qu'il y avait derrière", loot: { elixir: 1 }, gold: 196 },
    ],
    signs: [
      { id: 'sign-door', at: [9, 139], name: "Une pancarte, à l'entrée", text: ["\"BIENVENUE. Vous allez me lire jusqu'au bout.\"", "Vous la lisez jusqu'au bout. En bas, en petit : \"Voilà.\""] },
      { id: 'back-gift', at: [50, 142], name: "Un cadeau avec sa grosse étiquette", text: ["Il est joliment emballé, avec un ruban et, pendue au noeud : \"TOUPIE. Rouge. Tourne onze secondes.\"", "Le paquet n'a jamais été ouvert. Pour quoi faire ?"] },
      { id: 'back-joke', at: [76, 140], name: "Un mur à blagues", text: ["En lettres hautes comme vous : \"PARCE QU'IL VOULAIT ALLER DE L'AUTRE CÔTÉ.\"", "En dessous, en tout petit, le début : \"Pourquoi le canard a-t-il traversé la route ?\" Personne ne lit le petit."] },
      { id: 'back-nest', at: [86, 118], name: "Un nid étiqueté", text: ["\"Trois oeufs. Éclosion mardi. Une mésange, deux ratés.\" L'étiquette est datée d'avance.", "Les deux ratés sont encore là, tranquilles. Eux ne savaient pas."] },
      { id: 'sign-bridge', at: [98, 126], name: "Un panneau devant le pont", text: ["\"PONT. Profondeur : deux mètres. Poissons : vingt-neuf.\"", "\"Prénoms des poissons sur simple demande.\" Personne n'a demandé."] },
      { id: 'mark-bench', at: [150, 78], name: "Le banc aux histoires", text: ["Gravé dans le bois, d'une écriture d'enfant : \"POURQUOI LES MAMIES ELLES ONT DES PLIS ?\"", "Dessous, une étiquette propre : \"Perte d'élasticité de la peau.\" La gravure d'enfant est bien plus grande."] },
      { id: 'mark-pond', at: [166, 40], name: "La mare aux ronds", text: ["Des cailloux au bord de l'eau, choisis un par un. Sur le plus plat, à la craie : \"Où vont les ronds quand ils s'arrêtent ?\"", "Une étiquette plantée dans la vase : \"Amortissement.\" Elle penche."] },
      { id: 'mark-chalk', at: [118, 108], name: "Une craie sur une pierre plate", text: ["\"EST-CE QUE LES PAPAS SAVENT TOUT ?\" Les lettres montent et descendent.", "Dessous, d'une craie toute neuve : \"Oui.\" Puis le oui a été barré, très fort, jusqu'à casser la craie."] },
      { id: 'sign-threshold', at: [212, 56], name: "Un écriteau au pied du plateau", text: ["\"ICI, TOUTES LES RÉPONSES. Prière de ne pas poser de question.\"", "Une petite main a ajouté un point d'interrogation après \"réponses\". Il a été gratté."] },
    ],
    people: [
      { id: 'folk-zacharie', at: [94, 126], name: "Zacharie, passeur", text: "Vous passerez jeudi. C'est écrit sur le pont. Moi, je voudrais passer un jour sans savoir lequel." },
      { id: 'folk-gabin', at: [36, 130], name: "Gabin, berger", text: "Sept cent douze moutons. Je n'ai pas besoin de les compter. Je ne sais plus quoi faire de mes soirs." },
      { id: 'folk-amandine', at: [50, 68], name: "Amandine, jardinière", text: "Chaque graine porte son portrait, de face, adulte. Ça enlève beaucoup au radis." },
      { id: 'folk-benoit', at: [22, 68], name: "Benoît, dont c'est l'anniversaire", text: "J'ai quarante ans aujourd'hui. Je le savais. J'ai eu un vélo, une écharpe et un livre. Je le savais aussi." },
      { id: 'folk-coralie', at: [144, 130], name: "Coralie, conteuse", text: "Il était une fois... \"Ils se marièrent\", crie le public. Voilà. Merci d'être venus." },
      { id: 'folk-irma', at: [194, 102], name: "Irma, voyante sans clients", text: "Je voyais l'avenir. Depuis qu'il est imprimé sur les manches, je vois surtout ma table." },
      { id: 'folk-simon', at: [134, 56], name: "Simon, chasseur de champignons", text: "Ils ont tous un écriteau : ici, cèpe. C'est très commode. Je n'y vais plus." },
      { id: 'folk-together', at: [204, 30], name: "Gervais et Margot, perdus", text: "\"C'est par là.\" \"Tu es sûr ?\" \"Pas du tout !\" Ils y vont.", after: { finished: ['savoir.turn'] } },
      { id: 'folk-answer', at: [208, 20], name: "La Réponse à tout, en petit", text: "Elle tient dans une main. Vous lui demandez l'heure. Elle réfléchit, rougit, et se cache derrière un cahier.", after: { slain: ['savoir.keep.foe'] } },
    ],
    lights: [[214, 38], [200, 30], [228, 30], [60, 132], [150, 130]],

    barrier: { id: 'blackboard', y: 51, from: 208, to: 219, skin: 'slate', name: "Le grand tableau noir", text: ["Un tableau noir barre l'entrée du plateau, d'un mur à l'autre. Il est couvert de réponses serrées, à la craie, sans une seule question.", "Vous en effacez un coin avec la manche : ça se récrit derrière. Au bout du chemin, à l'est, un carnet n'a que des questions."] },
    passes: [{ id: 'bridge', x: 106, from: 122, to: 136, after: 'lair.boss', skin: 'leaves', name: "Le pont, sous ses étiquettes", text: ["Le pont disparaît sous les étiquettes, du parapet aux pierres. \"Vous le traverserez jeudi.\" Nous sommes lundi.", "Dès que vous posez le pied, elles vous retiennent par la manche. Il faudrait que la machine qui les imprime se calme."] }],
    onward: { at: [4, 118], land: [7, 118], to: 'bravo', name: "Vers un pays où tout le monde gagne (niveaux 143 à 151)", after: { slain: ['savoir.keep.foe'] } },
  },

  errands: [
    {
      id: 'savoir.chapter1', chapter: 1, share: 'chapter', town: 'savoir.town', giver: 'savoir.town.folk0', name: "Tout a son étiquette",
      offer: ["Gervais répond avant que vous ayez ouvert la bouche, sans lever les yeux de sa semelle.", "\"Oui, c'est partout pareil. Vous n'allez pas me croire sur parole. Allez voir un cadeau, à l'ouest, près du chemin, un mur à blagues, un peu plus loin, et un nid, au bord du champ.\"", "\"Ma fille aimait les nids.\" Il tire sur son fil, trop fort, et le fil casse."],
      reminder: "Trois choses étiquetées dans les Champs : un cadeau, un mur à blagues et un nid.",
      complete: ["Vous dites la toupie rouge, qui tourne onze secondes, et le paquet fermé. Gervais hoche la tête : il le savait.", "Vous dites la chute écrite avant le début. Il hoche la tête.", "Vous dites le nid, trois oeufs, deux ratés. Il s'arrête de coudre. \"Elle le savait, quand elle grimpait le voir ?\" C'est sa première question depuis neuf ans. Il se tient la gorge, comme si elle avait accroché."],
      after: "Gervais fait un grand détour pour éviter le mur à blagues. Il connaît la chute. Il n'a plus envie de la connaître.",
      needs: [
        { kind: 'event', event: 'read:savoir.back-gift', label: "Cadeau regardé" },
        { kind: 'event', event: 'read:savoir.back-joke', label: "Mur à blagues lu" },
        { kind: 'event', event: 'read:savoir.back-nest', label: "Nid regardé" },
      ],
      reward: { gold: 262, xp: 20, item: 'tonic', count: 2 },
    },
    {
      id: 'savoir.chapter2', chapter: 2, share: 'chapter', requires: ['savoir.chapter1'], town: 'savoir.wild', giver: 'savoir.folk-zacharie', name: "La première étiquette",
      offer: ["Zacharie vous regarde arriver, les bras croisés, sans la moindre surprise.", "\"Vous voulez passer. Jeudi. C'est écrit. Seulement, moi, j'en ai assez de savoir quand. Il faudrait arrêter la machine qui imprime.\"", "\"Le Cabinet des étiquettes est au sud-ouest. La toute première y est encore, à ce qu'on dit, celle que Gervais a écrite la nuit où tout a commencé. Rapportez-moi ce qu'elle dit.\""],
      reminder: "Le Cabinet des étiquettes s'ouvre au sud-ouest. Lire la première étiquette et calmer la Grande Étiqueteuse.",
      complete: ["La machine se tait. Les étiquettes du pont tombent une à une, comme des feuilles, et Zacharie en attrape une au vol. Elle est blanche.", "\"Et la première ?\" Vous la dites. \"Les oiseaux chantent le matin pour dire : je suis encore là.\" En dessous, d'une écriture qui court : \"Margot ! Margot, j'ai la réponse !\" Et tout en bas, plus petit : \"Elle dormait.\"", "Zacharie reste longtemps sans rien dire. \"Il a eu la réponse dans la nuit\", dit-il enfin. \"Au matin, elle ne posait plus la question.\""],
      after: "Le pont est ouvert. Zacharie le traverse sans savoir quand il arrivera. Il a mis ses beaux souliers.",
      needs: [{ kind: 'event', event: 'read:savoir.lair.premiere', label: "Première étiquette lue" }, { kind: 'defeated', id: 'savoir.lair.boss', label: "Grande Étiqueteuse calmée" }],
      reward: { gold: 282, xp: 20, item: 'savoir.material', count: 3 },
    },
    {
      id: 'savoir.chapter3', chapter: 3, share: 'chapter', requires: ['savoir.chapter2'], town: 'savoir.hamlet', giver: 'savoir.hamlet.folk0', name: "Les questions d'avant",
      offer: ["Ernestine met sa main en cornet. Vous répétez. Elle répond à côté, avec beaucoup d'assurance.", "\"La petite, avant, elle me demandait des choses. Je comprenais de travers, je répondais n'importe quoi, elle riait, et elle en demandait d'autres.\"", "\"Elle a laissé ses questions un peu partout : un banc, une mare, une pierre plate avec sa craie. Allez voir si elles y sont. J'entends mal, mais je lis très bien.\""],
      reminder: "Trois questions de Margot, dans la Combe aux devinettes : un banc, une mare, et une craie sur une pierre.",
      complete: ["Vous dites le banc. Ernestine réfléchit. \"Les mamies ont des plis parce qu'on les a beaucoup relues\", dit-elle.", "La mare. \"Les ronds vont chez le boulanger\", dit-elle, sans hésiter. \"Pour les couronnes.\"", "La craie. Ernestine cesse de sourire. \"Non\", dit-elle, très fort, pour une fois du premier coup. \"Non, ma chérie. Les papas ne savent pas tout. C'est ce qu'ils ont de mieux.\""],
      after: "Ernestine a rouvert sa boîte à questions, sur le pas de sa porte. Elle répond de travers à tout le monde, et l'on fait la queue.",
      needs: [
        { kind: 'event', event: 'read:savoir.mark-bench', label: "Banc des questions vu" },
        { kind: 'event', event: 'read:savoir.mark-pond', label: "Mare regardée" },
        { kind: 'event', event: 'read:savoir.mark-chalk', label: "Craie lue" },
      ],
      reward: { gold: 302, xp: 20, item: 'elixir', count: 1 },
    },
    {
      id: 'savoir.chapter4', chapter: 4, share: 'chapter', requires: ['savoir.chapter3'], town: 'savoir.hamlet', giver: 'savoir.hamlet.folk1', name: "Le carnet des questions",
      offer: ["Margot pose son caillou. Elle regarde si son père n'est pas là. Il n'est pas là. Il sait qu'elle regarde.", "\"Une question finie à moitié, ça ne compte pas. J'en ai quand même gardé, dans un carnet. Il est à l'Observatoire, là où toutes les étoiles ont déjà un nom.\"", "\"Lisez-le, si la Lunette vous laisse passer. Et ne lui dites surtout pas.\" Elle réfléchit. \"Enfin. Surtout pas avant qu'il ait l'air d'attendre.\""],
      reminder: "L'Observatoire s'ouvre dans la Combe aux devinettes. Lire le carnet de Margot et calmer la Lunette qui a tout vu.",
      complete: ["Vous dites le carnet. Des questions numérotées, des centaines, toutes barrées d'un trait, avec la même note : \"c'est écrit quelque part\".", "Sauf la dernière. \"Est-ce que papa voudrait bien, une fois, ne pas savoir, avec moi ?\"", "Margot s'assied par terre. Elle n'avait pas entendu sa question à voix haute. \"Elle est bête\", dit-elle. Elle a les yeux pleins d'eau. Aucune étiquette ne dit pourquoi."],
      after: "Margot a recopié la question sur une étiquette blanche, et l'a collée sur la porte de l'échoppe. Elle fait semblant de ne pas regarder si on la lit.",
      needs: [{ kind: 'event', event: 'read:savoir.lair2.carnet', label: "Carnet des questions lu" }, { kind: 'defeated', id: 'savoir.lair2.boss', label: "Lunette qui a tout vu calmée" }],
      reward: { gold: 322, xp: 20, item: 'elixir', count: 2 },
    },
    {
      id: 'savoir.turn', requires: ['savoir.chapter4'], town: 'savoir.town', giver: 'savoir.town.folk0', name: "On va voir",
      offer: ["Gervais a lu la question sur sa porte. Trois fois. La réponse lui est venue tout de suite, comme les autres : oui. Il ne l'a pas dite.", "\"Je ne peux pas ne pas savoir. C'est ce que j'ai demandé. Tant que la Réponse à tout est assise sur le plateau, je saurai.\"", "\"Elle est au nord-est, derrière le tableau noir. Si vous la faites taire, je voudrais me tromper. Devant ma fille. En entier.\""],
      reminder: "La Réponse à tout est sur le Plateau, au nord-est, derrière le grand tableau noir. Il faut la vaincre.",
      complete: ["Le matin. Les oiseaux commencent dans le noir, comme tous les matins. Margot s'est assise sur le seuil, en chemise. Gervais s'assied à côté d'elle. Il cherche la réponse au bout de sa langue. Elle n'y est plus.", "\"Papa ? Pourquoi ils chantent, le matin ?\" Il ouvre la bouche. Il la referme. \"Je ne sais pas.\" Elle le regarde très longtemps. \"On va voir ?\"", "Ils vont voir. Il met deux souliers qui ne sont pas de la même paire. Ils ne trouvent rien. Au retour, ils ont trois explications, toutes fausses, et la boulangère en ajoute une quatrième."],
      after: "Gervais ne sait toujours pas pourquoi les oiseaux chantent. Il ne s'est jamais autant amusé.",
      needs: [{ kind: 'defeated', id: 'savoir.keep.foe', label: "Réponse à tout réduite au silence" }],
      reward: { gold: 292, xp: 20, item: 'elixir', count: 1 },
    },
    {
      id: 'savoir.depths', town: 'savoir.town', giver: 'savoir.town.folk1', name: "Il fait noir en bas",
      offer: ["Oscar soulève une trappe derrière la mairie. Il en sort un air froid, qui ne sent rien de précis.", "\"Là-dessous, on a jeté tout ce que personne ne voulait plus savoir. Il paraît qu'on n'y voit rien du tout.\"", "\"Allez-y. Si quelque chose vous surprend, racontez-moi. Lentement. Commencez par le milieu.\""],
      reminder: "Terminer une expédition dans les profondeurs de Parce-Que.",
      complete: ["\"Alors ?\" Vous dites qu'en bas il fait noir, qu'on ne sait rien, et qu'on se cogne.", "Oscar ferme les yeux. \"On se cogne\", répète-t-il. Il prend une lampe, hésite, la repose, et descend sans elle.", "Il remonte une heure après, couvert de poussière, ravi : \"J'ai cru marcher sur un chat. C'était un balai.\""],
      after: "Oscar vend des pochettes au fond de la cave, dans le noir. Il y a la queue jusqu'à la place.",
      needs: [{ kind: 'event', event: 'rift:savoir', label: "Expédition de Parce-Que terminée" }],
      reward: { gold: 250, xp: 20, item: 'savoir.material', count: 2 },
    },
    {
      id: 'savoir.tags', town: 'savoir.wild', giver: 'savoir.folk-gabin', name: "Les étiquettes qui volent",
      offer: ["Gabin s'appuie sur son bâton. Derrière lui, un mouton porte trois étiquettes, dont une à votre nom.", "\"Elles se détachent et elles se collent ailleurs. Sur mes moutons, sur ma soupe, sur ma femme. Ma femme n'a pas aimé ce qui était écrit.\"", "\"Il y en a trois grosses dans les Champs. Coupez-leur la ficelle.\""],
      reminder: "Trois étiquettes volantes dans les Champs étiquetés, le long du grand chemin.",
      complete: ["\"C'est fait ?\" Il regarde un mouton tout nu. \"Comment tu t'appelles, toi ?\" demande-t-il.", "Le mouton bêle. Gabin réfléchit. \"Je vais t'appeler Bêle\", dit-il. C'est la première chose qu'il invente depuis neuf ans, et il en est très fier."],
      after: "Gabin a donné des noms à sept cent douze moutons. Il se trompe une fois sur deux. Les moutons viennent quand même.",
      needs: [{ kind: 'slain', ids: ['savoir.roam0-1', 'savoir.roam0-2', 'savoir.roam0-3'], label: "Étiquettes décrochées" }],
      reward: { gold: 236, xp: 20, item: 'tonic', count: 3 },
    },
    {
      id: 'savoir.owls', town: 'savoir.wild', giver: 'savoir.folk-amandine', name: "Les chouettes agrégées",
      offer: ["Amandine tient un radis par les fanes, avec une grande tristesse.", "\"Les chouettes sont dans mon jardin. Elles disent le nom latin de chaque chose avant qu'elle sorte de terre. Plus rien n'ose sortir.\"", "\"Il y en a trois dans le Bois qui répond. Faites-les taire. Gentiment, elles ont des lunettes.\""],
      reminder: "Trois chouettes agrégées dans le Bois qui répond, au nord des Champs.",
      complete: ["\"Elles ne disent plus rien ?\" Vous dites qu'elles dorment, la tête sous l'aile.", "\"Comme des chouettes ?\" Comme des chouettes. Amandine retourne à sa planche, regarde sortir une pousse, un peu de travers, et ne demande pas son nom."],
      after: "Amandine a semé un sachet sans image. Elle vient voir toutes les heures ce que c'est.",
      needs: [{ kind: 'slain', ids: ['savoir.roam1-1', 'savoir.roam1-2', 'savoir.roam1-3'], label: "Chouettes endormies" }],
      reward: { gold: 250, xp: 20, item: 'elixir', count: 1 },
    },
    {
      id: 'savoir.present', town: 'savoir.wild', giver: 'savoir.folk-benoit', name: "Un paquet sans étiquette",
      offer: ["Benoît roule son vélo neuf sans le regarder.", "\"Il paraît qu'il reste, au bout du chemin du sud, un paquet que personne n'a étiqueté. Il est tombé de la charrette avant qu'on écrive dessus.\"", "\"Je voudrais avoir un peu peur de ce qu'il y a dedans. Juste un peu.\""],
      reminder: "Le paquet sans étiquette de Benoît est au sud des Champs étiquetés, au bout du chemin.",
      complete: ["Il prend le paquet, le secoue, le retourne. Rien d'écrit. Ses mains tremblent.", "Il déchire un coin, puis l'autre, avec les ongles. C'est une paire de chaussettes.", "Benoît les regarde, la bouche ouverte. \"Des chaussettes\", dit-il. \"Je n'aurais jamais deviné.\" Il a l'air au comble du bonheur."],
      after: "Benoît porte ses chaussettes le dimanche. Il raconte à qui veut le moment où il ne savait pas.",
      needs: [{ kind: 'looted', id: 'savoir.chest-blank', label: "Paquet retrouvé" }],
      reward: { gold: 244, xp: 20 },
    },
    {
      id: 'savoir.blank', town: 'savoir.wild', giver: 'savoir.folk-irma', name: "La voyante sans clients",
      offer: ["Irma frotte sa boule de verre avec le coin de son châle. On y voit la table.", "\"Apportez-moi quatre étiquettes vierges. Je les colle sur les manches, par-dessus ce qui est écrit.\"", "\"Après, on viendra me demander. J'inventerai n'importe quoi, et ils seront ravis.\""],
      reminder: "Quatre Étiquettes vierges : on en trouve au bout des petits chemins, et les créatures en portent.",
      complete: ["Elle colle la première sur la manche d'un passant. Le passant lit le blanc, longtemps.", "\"Et demain ?\" demande-t-il, d'une voix qui tremble. Irma secoue sa boule et déclare : \"Un chat. Peut-être deux.\"", "Le passant repart en chantant. Irma range les trois autres étiquettes. \"Pour les clients difficiles.\""],
      after: "Il y a la queue devant la table d'Irma. Elle a annoncé une pluie de saucisses pour samedi. On a sorti les paniers.",
      needs: [{ kind: 'item', item: 'savoir.material', count: 4, take: true, label: "Quatre Étiquettes vierges" }],
      reward: { gold: 312, xp: 20 },
    },
  ],
};
