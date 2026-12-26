// Le Pays où tout le monde gagne: the ninth region of the land without a name. A retired postman
// played a board game every evening with his granddaughter, who could not bear to lose; she said
// she would never play with him again if she lost once more. Somebody very polite offered that she
// should not. She plays with others too, so for six years everybody has won everything.
// Pure data, no code. Every field is explained in docs/REGION_FORMAT.md. Check with
//   node tools/check-region.mjs bravo
import lair from '../lairs/bravo.mjs';
import lair2 from '../lairs/bravo2.mjs';

export default {
  lair, lair2,
  land: 'third',
  story: { id: 'bravo', name: "Le Pays où tout le monde gagne", town: "Bien-Joué", theme: 'bravo', rank: 27, keeperArt: 'orren', bossArt: 'colossus',
    places: ["Les Prés aux cocardes", "La Piste sans dernier", "Le Bois des quilles", "Le Grand Podium"],
    keeper: "Florimond, arbitre sans rien à arbitrer", main: "Perdu !", material: "Cocarde fripée", relic: "Un petit cheval rouge",
    weapon: "Maillet de croquet", armor: "Casaque à numéro", boss: "Le Grand Gagnant", foes: ["Cocarde sautillante", "Pion triomphant", "Dé pipé", "Coupe débordante"],
    intro: "Halte. Vous avez gagné. Quoi, je ne sais pas : ici, on gagne en arrivant. Prenez la cocarde, ça évite les discussions. J'étais arbitre. La dernière fois que j'ai sifflé, c'était une course en sac : onze enfants sur la première marche, et le douzième aussi. J'ai pendu mon sifflet à un clou. Asseyez-vous. Vous avez gagné une chaise.",
    clue: "Au fond d'un tiroir de cuisine, un carnet à deux colonnes : FANNY, PÉPÉ. Il en sort une voix de petite fille, puis un bruit de pions jetés par terre. \"Si je perds encore, je ne joue plus jamais avec toi !\" Un long silence. La toux d'un vieil homme. Puis une troisième voix, très polie : \"Vous voudriez qu'elle gagne ? Toujours ?\"",
    question: "Qu'a-t-il demandé ?", options: ["Ne plus jamais jouer à rien", "Que sa petite-fille gagne à tous les coups", "Gagner la dernière partie"], answer: 1,
    lore: ["Arsène a été facteur quarante ans. À la retraite, il a joué aux petits chevaux avec sa petite-fille Fanny, tous les soirs, sur la toile cirée. Elle détestait perdre : elle pleurait, elle envoyait les chevaux sous le buffet. Un soir, elle a dit que si elle perdait encore, elle ne jouerait plus jamais avec lui.",
      "Le médecin venait de lui parler de son coeur, et des hivers qui restaient. La même nuit, quelqu'un a ôté son chapeau, et a proposé de l'aider. Depuis six ans, Fanny gagne. Et comme elle ne joue pas qu'avec lui, tout le monde gagne : les courses ont douze premiers, tous les billets de loterie sont bons, l'oie arrive toujours à la case soixante-trois. Fanny a treize ans. Elle n'ouvre plus la boîte."],
    stranger: "Un escargot arrivé dernier", dilemma: "Il est au bord du chemin, à trois pas d'une ligne tracée à la craie, et il n'a rien gagné. Les passants s'arrêtent, n'en croient pas leurs yeux, et lui demandent comment il fait. \"Je vais doucement\", dit-il. \"Voulez-vous la moitié de ma feuille ?\"",
    choices: ["\"Je vous attends.\"", "\"Prenez votre temps, personne ne chronomètre.\""], aftermath: ["Vous vous asseyez. Il y met le reste de l'après-midi, et franchit la ligne bon dernier, sans fanfare. Il se retourne pour regarder tout le chemin qu'il a fait. Longtemps. Il a l'air très content de lui.", "Il s'arrête en route pour goûter une fraise, puis pour dormir. Le soir tombe, il n'est toujours pas arrivé. C'est la plus belle course que le pays ait vue depuis six ans."],
    relief: "J'ai perdu à la belote hier soir. Perdu ! J'ai tapé sur la table, j'ai accusé les cartes, le voisin et le temps qu'il fait. Six ans que ça ne m'était pas arrivé. Après, j'ai demandé la revanche, et je l'ai perdue aussi. Asseyez-vous, je vous raconte la revanche." },

  // `concede`: the foe does not strike, it lets the traveller win: blows land half as hard again
  // at the next turn, and then it takes back a third of what was taken from it.
  habits: {
    foes: [['attack', 'concede', 'attack', 'heavy', 'attack'], ['attack', 'attack', 'concede', 'attack', 'sunder'], ['gather', 'crush', 'concede', 'attack', 'attack'], ['heavy', 'attack', 'concede', 'attack', 'mend']],
    boss: ['attack', 'concede', 'attack', 'heavy', 'gather', 'crush', 'concede'],
  },

  look: {
    biome: {
      grass: [190, 166, 82], moss: [150, 120, 72], path: [238, 206, 142], paving: [214, 180, 140], rock: [158, 132, 112], wall: [240, 218, 178], soil: [160, 104, 70], wood: [166, 106, 60],
      water: [84, 158, 188], crystal: [255, 228, 154], glow: [255, 204, 100], metal: [216, 176, 96], wheat: [244, 198, 78], sand: [236, 206, 142],
      cloth1: [214, 70, 60], cloth2: [242, 188, 68], cloth3: [186, 134, 80], cloth4: [156, 76, 122], thread: [252, 236, 196], linen: [250, 238, 208], china: [250, 244, 234],
      leaf: [180, 138, 58], leaves: [[234, 162, 50], [208, 88, 52], [176, 170, 70]], trees: ['oak', 'birch', 'ancient'], far: ['oak', 'birch', 'ancient', 'bush'], low: 'bush', street: ['cottage', 'townhouse', 'cottage'],
      scatter: [['tuft', 0.04], ['flowers', 0.035], ['bush', 0.006]], air: 'leaves', mist: 0.08,
      set: { cloth: { check: 5, ground: ['cloth3', 'soil'] }, things: [['podium', -3.6, -6.8, { tall: 2.6, wide: 4.2 }], ['bigcup', 4.4, -5.6, { tall: 3.8, wide: 2.6 }], ['skittles', -9, -5.4, { tall: 2.8, wide: 3.2 }], ['bigdie', 8.8, -5.4, { tall: 2.6, wide: 2.6 }], ['tombola', 13.2, -9.2, { tall: 5.2, wide: 4 }], ['bunting', 0.6, -8.2, { tall: 4.4, wide: 6.4 }]] },
    },
    foes: [{ body: 'hoprosette', tall: 2.2, tint: '#e0584c', glow: '#ffe27a' }, { body: 'proudpawn', tall: 2.3, tint: '#f0c860', glow: '#fff0b0' }, { body: 'sixdie', tall: 2.1, tint: '#f6e8d0', glow: '#ff9a6a' }, { body: 'brimcup', tall: 2.3, tint: '#d8a848', glow: '#ffe9a0' }],
    boss: { body: 'bigwinner', tall: 4.8, tint: '#c84a58', glow: '#ffe27a', light: [1.6, 1.25, 0.7], emitter: 'spark' },
  },

  bestiary: {
    foes: [
      ["Une cocarde de comice agricole, avec ses deux rubans pour jambes. Elle a été décernée à un navet, puis à tout le monde.", "Elle vous laisse gagner au deuxième temps : frappez fort, et achevez-la avant qu'elle reprenne sa part. Elle frappe lourd au quatrième.", "Air"],
      ["Le pion qui arrive le premier à la case d'arrivée. Il lève les bras avant d'être parti.", "Il vous laisse gagner au troisième temps et brise l'armure au cinquième. S'il vous reste peu de vie, ne prenez pas tout ce qu'il vous tend.", "Eau"],
      ["Un dé qui tombe toujours sur six. Il en est très fier et très las.", "Il prend son élan au premier temps et écrase au second : cassez-le ou gardez. Il vous laisse gagner au troisième.", "Terre"],
      ["Une coupe pleine de limonade tiède, versée à tous les vainqueurs du pays. Elle ne désemplit plus.", "Elle frappe lourd d'entrée, vous laisse gagner au troisième temps et se remplit au cinquième : finissez-la avant.", "Feu"],
    ],
    boss: ["Toutes les médailles, toutes les coupes et tous les premiers prix du pays, empilés sous une écharpe. Il a gagné tout ce qui existe et il attend qu'on lui propose autre chose.", "Il vous laisse gagner au deuxième et au septième temps : frappez, puis soignez-vous avant sa revanche. Il prend son élan au cinquième : c'est là qu'il faut le percer.", "\"Perdu\""],
  },

  delve: {
    theme: { ground: 'paving', wall: 'cloth1', floor: 'wood', path: 'path', accent: 'gold', motif: 'crystal',
      names: ["Cave aux lots", "Réserve des médailles", "Couloir des coupes", "Grenier des rubans", "Salle des podiums", "Resserre des jeux cassés"] },
    altar: ["Une coupe renversée. Au fond, une inscription : \"À celui qui est arrivé quatrième. Bravo quand même.\"", "Une caisse de lots de consolation : des porte-clefs, un sifflet, une gomme. Personne n'a jamais rien réclamé."],
    trap: ["Vous marchez sur un petit cheval oublié. Vous sautez à cloche-pied, et vous gagnez la médaille du saut à cloche-pied.", "Un ruban d'arrivée tendu en travers du couloir. Vous le coupez, une fanfare éclate, vous sursautez dans le mur."],
    echo: ["\"Champion !\" crie une voix, très loin, puis la même, plus près : \"Champion aussi.\"", "Une boule roule, roule, et s'arrête avant d'arriver. Silence. Elle a l'air soulagée."],
  },

  town: {
    ground: 'cloth3',
    halls: { floorColor: 'plank', wallColor: 'cloth2', accent: 'gold', litter: 'thread' },
    patches: [[14, 21, 9, 4, 'cloth2'], [50, 21, 10, 4, 'cloth2'], [24, 6, 6, 3.4, 'cloth2'], [57, 8, 5, 4, 'grass'], [40, 13, 7, 5, 'paving'], [6, 7, 6, 4, 'grass'], [33, 24, 8, 2.6, 'grass']],
    trees: [[3, 3, 'oak'], [3, 21, 'ancient'], [59, 3, 'birch'], [60, 21, 'oak'], [37, 3, 'oak']],
    monuments: [
      { model: 'podium', blocks: [3, 1], wide: 4.4, tall: 2.4, even: true, at: [[40, 8]] },
      { model: 'bigcup', wide: 2.2, tall: 3.2, even: true, at: [[24, 8], [57, 22]] },
      { model: 'rosettepost', wide: 1.6, tall: 3.4, even: true, at: [[9, 20], [46, 23], [16, 9]] },
      { model: 'bigdie', wide: 1.8, tall: 1.8, even: true, at: [[56, 10], [4, 10]] },
      { model: 'tombola', blocks: [2, 1], wide: 2.8, tall: 3.4, even: true, at: [[10, 11], [36, 12]] },
      { model: 'skittles', blocks: [2, 1], wide: 2.8, tall: 1.9, even: true, at: [[24, 22], [50, 9]] },
    ],
    folk: [
      { name: "Arsène, facteur à la retraite", art: 'orren', at: [18, 17], text: [
        "Arsène porte une casquette de facteur sans écusson. Devant lui, une boîte de petits chevaux, ouverte, les pions à leur place.",
        "Bonjour. Vous avez gagné, je suppose. Moi aussi, ce matin : un pain à la loterie du boulanger. C'est le douzième de la semaine.",
        "À qui le tour ? À personne. Je laisse la boîte ouverte, du côté où elle s'asseyait."] },
      { name: "Félicien, marchand de billets", art: 'orren', at: [54, 18], text: [
        "Félicien est assis sur une pile de billets de tombola. Tous ont un lot écrit au dos.",
        "Je vendais de l'espoir. Deux sous le billet, un jambon à gagner. Maintenant chaque billet est un jambon. J'en ai deux cents chez moi.",
        "J'ai écrit PERDU sur un billet, de ma main. Le monsieur a gagné un jambon quand même."] },
    ],
    inn: {
      notice: ["\"AUBERGE DU PREMIER PRIX. Ici, chacun est notre meilleur client.\"", "Au menu : soupe, médaille d'or du concours. Toutes les soupes ont eu la médaille d'or.", "Une clef sur un porte-clefs en forme de coupe : \"Chambre 1. Toutes les chambres sont la chambre 1.\""],
      keeper: { name: "Toinon, aubergiste", text: ["Toinon pose une coupe devant vous, puis la soupe dedans.", "C'est la meilleure soupe du canton. La voisine fait la meilleure aussi. On a chacune un diplôme, avec le même ruban.", "Ce que je voudrais ? Qu'un client fasse la grimace. Une petite, pour le sel. Je saurais enfin quoi changer."] },
    },
    workshop: {
      notice: ["Un tour à bois, des copeaux jusqu'aux chevilles, et des quilles par rangées de neuf, toutes debout.", "\"GAÉTAN, TOURNEUR. Je répare les quilles. On ne me les apporte plus : elles tombent toutes au premier coup, et c'est tout.\"", "Au mur, sous verre, une boule fendue, avec une étiquette : \"La dernière. Elle a manqué.\""],
      keeper: { name: "Gaétan, tourneur de quilles", text: ["Gaétan tourne un morceau de hêtre entre ses doigts sans le regarder.", "Depuis six ans, toutes les boules renversent tout. Les joueurs repartent en bâillant.", "Je peux doubler votre protection avec de la cocarde pressée. C'est fou ce qu'une cocarde encaisse."],
        service: { kind: 'upgrade', stat: 'armor', amount: 3, item: 'bravo.material', count: 3,
          label: "Faire doubler sa protection (+3 défense) / 3 Cocardes fripées",
          hint: "Gaétan peut doubler votre protection avec des cocardes pressées.",
          done: "Il presse les cocardes sous son tour, les colle une à une, et tape dessus avec sa boule fendue.",
          result: "Vos coutures sont garnies de rubans aplatis. Défense +3." } },
    },
    rumors: {
      done: "Hier, il y a eu un dernier. On l'a porté en triomphe. Depuis, tout le monde essaie d'arriver dernier, et c'est très difficile.",
      choices: ["L'escargot a franchi la ligne bon dernier. La boulangère lui a fait un gâteau. Il en mange depuis trois jours.", "L'escargot n'est pas encore arrivé. Tout le monde passe le voir, et personne ne le pousse."],
      errand: "Sous la mairie, il y a la cave aux lots. Félicien dit que des choses y sont restées sans gagnant, et qu'elles en sont très contentes.",
      finale: "Arsène est passé. Il avait perdu deux fois de suite, et il riait si fort qu'il a fallu lui donner de l'eau.",
      usual: "Vous voilà. Bravo pour le voyage.",
    },
  },

  hamlet: {
    name: "Ex-Aequo", subtitle: "On y arrive ensemble", size: [84, 32], ground: 'cloth3',
    cloth: { check: 6, ground: ['cloth3', 'soil'] },
    arrive: [42, 26], exit: [42, 29], camp: [47, 21],
    rest: "Le lit est le meilleur lit du pays, comme tous les lits. Vous rêvez que vous perdez aux cartes contre un poisson, et vous vous réveillez en riant.",
    patches: [[42, 6, 5, 2.4, 'cloth2'], [8, 25, 5, 3, 'cloth2'], [76, 25, 5, 3, 'cloth2']],
    ways: [{ width: 1.3, points: [[42, 29], [42, 17]] }, { width: 1.7, points: [[5, 17], [79, 17]] }],
    houses: [[12, 9, 'LOGIS'], [30, 9, 'ÉPICERIE'], [58, 9, 'JEUX']],
    monuments: [
      { model: 'podium', blocks: [3, 1], wide: 4, tall: 2.2, even: true, at: [[24, 25], [62, 25]] },
      { model: 'rosettepost', wide: 1.8, tall: 3.6, even: true, at: [[36, 24], [50, 24], [6, 13]] },
      { model: 'bigdie', wide: 1.8, tall: 1.8, even: true, at: [[19, 14], [66, 14]] },
      { model: 'bigcup', wide: 2.2, tall: 3, even: true, at: [[44, 8], [12, 23], [74, 8]] },
      { model: 'tombola', blocks: [2, 1], wide: 2.8, tall: 3.2, even: true, at: [[25, 6], [52, 7]] },
      { model: 'skittles', blocks: [2, 1], wide: 2.6, tall: 1.8, even: true, at: [[33, 21], [54, 21], [70, 13]] },
    ],
    trees: [[3, 27, 'birch'], [79, 27, 'oak']],
    signs: [{ id: 'sign-counter', at: [45, 26], name: "Un tableau de score, à l'entrée", text: ["\"EX-AEQUO. Habitants : trente et un. Classement : trente et un premiers.\"", "Dessous, d'une craie rageuse : \"NON. Moi, je suis dernier. Signé Marcellin.\" On a effacé. Il a récrit. Trois fois."] }],
    folk: [
      { name: "Marcellin, mauvais perdant au chômage", art: 'orren', at: [30, 19], text: [
        "Marcellin a la figure rouge d'un homme qui aimerait bien jeter quelque chose.",
        "J'étais le plus mauvais perdant du canton. J'ai retourné onze tables. On venait de loin. Maintenant ? Plus rien à retourner.",
        "La semaine dernière, j'ai retourné une table quand même, après avoir gagné. Le coeur n'y était pas."] },
      { name: "Fanny, treize ans", art: 'mira', at: [54, 19], text: [
        "Fanny lance un caillou dans un seau à trois pas, sans regarder. Il tombe dedans. Elle soupire.",
        "Il tombe toujours dedans. Vous voulez parier ? Non, hein. Ça ne sert à rien : je gagne.",
        "Mon grand-père pose la boîte devant moi tous les soirs. Il ne dit rien. Moi non plus. Je sais qu'il va perdre, et lui aussi."] },
      { name: "Titouan, six ans", art: 'bard', at: [20, 19], text: [
        "Titouan court aussi lentement qu'il peut, en regardant ses chaussures.",
        "Je veux perdre une course. Juste une. Pour voir ce que ça fait. Maman dit que ça fait pleurer.",
        "J'ai attaché mes deux lacets ensemble. Je suis arrivé premier quand même."] },
    ],
    rumors: {
      done: "Marcellin a perdu trois fois aux dominos et il a renversé la table. Tout le monde a applaudi.",
      lair: "Quelqu'un est descendu au Jeu de l'oie et a lu la règle. Fanny fait semblant de s'en moquer, de toutes ses forces.",
      usual: "Ici, on arrive toujours ensemble. C'est gentil, et c'est long.",
    },
    master: {
      notice: ["Des boîtes de jeux jusqu'au plafond : dames, loto, dominos, osselets, un échiquier sans son fou.", "Au mur, une vieille photo : une femme serre la main d'un enfant en larmes. Les deux ont l'air contents.", "\"La belle, on la joue quand on a perdu. Sans défaite, pas de belle.\""],
      keeper: { name: "Lisette, maîtresse de jeux", text: ["Lisette bat un jeu de cartes d'une seule main, sans le regarder.", "J'apprenais aux enfants à perdre. Il n'y a plus personne à qui l'apprendre, alors je range mes boîtes.", "Vous prenez encore des coups, vous ? Alors venez. La revanche ne se donne qu'à ceux qui ont perdu quelque chose."] },
    },
  },

  zone: {
    since: 10,
    size: [240, 176],
    entry: [5, 140],
    onward: { at: [4, 48], land: [7, 48], to: 'accord', name: "Vers un pays où tout le monde est d'accord (niveaux 151 à 159)", after: { slain: ['bravo.keep.foe'] } },
    hamlet: [118, 42],
    parts: [
      { name: "Le Grand Podium", levels: '150 à 151', box: [170, 1, 69, 62], ground: ['cloth2', 'cloth3', 'cloth2'], strokes: 5, growth: { kinds: ['ancient'], thickets: 0.04, lone: 0.006 } },
      { name: "Le Bois des quilles", levels: '147 à 150', box: [1, 1, 238, 86], ground: ['cloth3', 'soil', 'moss'], strokes: 7, growth: { kinds: ['birch', 'oak', 'birch'], thickets: 0.12, lone: 0.018 } },
      { name: "La Piste sans dernier", levels: '145 à 147', box: [104, 88, 135, 87], ground: ['soil', 'cloth3', 'path'], strokes: 6, growth: { kinds: ['oak', 'ancient'], thickets: 0.05, lone: 0.01 } },
      { name: "Les Prés aux cocardes", levels: '143 à 145', ground: ['grass', 'wheat', 'moss'], strokes: 7, growth: { kinds: ['oak', 'birch', 'oak'], thickets: 0.08, lone: 0.012 } },
    ],

    channels: [{ width: 3, points: [[1, 87], [40, 93], [80, 86], [120, 88], [152, 88], [186, 93], [214, 86], [239, 89]] }],
    ponds: [[30, 160, 5], [74, 165, 5], [22, 108, 4], [118, 156, 4], [230, 112, 4], [34, 36, 6], [86, 20, 5], [146, 66, 4], [232, 68, 5]],
    fields: [[12, 164, 26, 8], [56, 104, 22, 12], [188, 166, 34, 8], [10, 8, 20, 12], [62, 68, 18, 8]],

    walls: [
      { box: [188, 12, 40, 32], floor: 'plank', gaps: [[202, 43, 12, 1]] },
    ],
    ridges: [
      { width: 1.3, height: 0.6, points: [[26, 122], [42, 118], [56, 122]] },
      { width: 1.3, height: 0.6, points: [[50, 152], [62, 146], [74, 148]] },
      { width: 1.3, height: 0.7, points: [[34, 56], [52, 52]] },
      { width: 1.4, height: 0.7, points: [[78, 68], [94, 72], [104, 68]] },
      { width: 1.4, height: 0.7, points: [[140, 20], [156, 16]] },
      { width: 1.4, height: 0.8, points: [[148, 54], [164, 52]] },
      { width: 1.4, height: 0.8, points: [[192, 76], [210, 74]] },
    ],

    ways: [
      // The long road from the gate to the bridge, then up to the hamlet and on to the podium.
      { width: 1.8, points: [[2, 140], [20, 140], [44, 134], [70, 132], [96, 124], [118, 118], [132, 104], [136, 94], [136, 80], [132, 62], [118, 42]] },
      { width: 1.5, points: [[118, 42], [142, 36], [172, 46], [192, 54], [208, 52], [208, 42]] },
      // The running track, a great ring in the south-east, and the way to its middle.
      { width: 2.2, points: [[150, 112], [182, 103], [214, 112], [226, 134], [214, 156], [182, 165], [150, 156], [138, 134], [150, 112]] },
      { width: 1.3, points: [[118, 118], [150, 112]] },
      { width: 1.3, points: [[182, 165], [182, 140]] },
      { width: 1.3, points: [[44, 134], [46, 112], [58, 100]] },
      { width: 1.2, points: [[20, 140], [18, 160], [36, 170]] },
      { width: 1.2, points: [[70, 132], [76, 154], [94, 168]] },
      { width: 1.2, points: [[96, 124], [90, 108], [74, 100]] },
      { width: 1.2, points: [[118, 42], [92, 50], [64, 46], [38, 62], [16, 48]] },
      { width: 1.2, points: [[64, 46], [46, 26], [22, 16]] },
      { width: 1.2, points: [[92, 50], [96, 26], [112, 10]] },
      { width: 1.2, points: [[38, 62], [33, 68], [35, 74], [44, 74]] },
      // And on, west, to the next country.
      { width: 1.2, points: [[16, 48], [4, 48]] },
      { width: 1.2, points: [[132, 62], [160, 68], [186, 66], [222, 62]] },
      { width: 1.2, points: [[208, 40], [208, 20]] },
    ],

    monuments: [
      { model: 'rosettepost', wide: 2, tall: 4, even: true, at: [[14, 144], [38, 139], [62, 136], [86, 130], [108, 124], [127, 108], [131, 74], [127, 54]] },
      { model: 'podium', blocks: [4, 2], wide: 6, tall: 3, even: true, at: [[36, 148], [66, 118]] },
      { model: 'bigcup', blocks: [2, 1], wide: 3.4, tall: 4.8, even: true, at: [[86, 96], [196, 128], [112, 148], [166, 30]] },
      { model: 'bigdie', blocks: [2, 2], wide: 3.4, tall: 3.4, even: true, at: [[14, 98], [58, 24], [142, 74], [96, 160]] },
      { model: 'tombola', blocks: [3, 1], wide: 4.2, tall: 5.2, even: true, at: [[218, 30], [196, 20], [224, 18]] },
      { model: 'bunting', wide: 6, tall: 4.4, even: true, at: [[198, 50], [218, 50], [170, 120], [194, 120], [182, 156]] },
      { model: 'skittles', blocks: [3, 1], wide: 3.8, tall: 2.6, spread: [8, 6, 100, 74, 16, 0.6] },
      { model: 'bigdie', blocks: [2, 1], wide: 2.4, tall: 2.4, spread: [6, 96, 94, 74, 20, 0.6] },
      { model: 'bigcup', blocks: [2, 1], wide: 2.4, tall: 3.2, spread: [110, 6, 58, 74, 15, 0.6] },
      { model: 'rosettepost', wide: 1.8, tall: 3.4, spread: [106, 94, 130, 74, 26, 0.5] },
    ],

    clearings: [[5, 140, 5], [118, 42, 4], [136, 94, 4], [136, 80, 4], [44, 134, 5], [96, 124, 5], [182, 133, 9], [208, 52, 5], [208, 28, 11], [44, 72, 8]],

    places: {
      relic: [162, 26], resources: [[22, 16], [200, 172], [232, 80]], lore: [[214, 156], [10, 44]],
      puzzle: [96, 26], stranger: [150, 70], supplies: [94, 168], foes: [[100, 106], [152, 40]], boss: [208, 22],
    },

    creatures: [
      { foe: 0, glyph: 'shade', at: [[18, 134, 143], [30, 146, 143], [46, 128, 144], [58, 128, 144], [68, 144, 144], [82, 122, 145], [46, 156, 143]] },
      { foe: 1, glyph: 'shade', at: [[126, 130, 145], [142, 146, 146], [164, 160, 146], [214, 146, 146], [228, 122, 147], [196, 100, 147]] },
      { foe: 2, glyph: 'shade', at: [[108, 56, 147], [92, 40, 148], [72, 58, 148], [50, 40, 149], [28, 56, 149], [58, 18, 149], [112, 20, 149]] },
      { foe: 3, glyph: 'shade', at: [[150, 46, 149], [164, 62, 150], [182, 70, 150], [198, 62, 150], [160, 28, 150], [182, 16, 150]] },
    ],

    camps: [
      { id: 'camp-door', at: [10, 134], name: "Un feu, médaille d'or des feux" },
      { id: 'camp-bridge', at: [126, 98], name: "La barque de Roland, tirée au sec" },
      { id: 'camp-square', at: [188, 58], name: "La lampe sous les fanions" },
    ],
    chests: [
      { id: 'chest-doubles', at: [14, 168], name: "Une caisse de coupes en double", loot: { tonic: 2 }, gold: 172 },
      { id: 'chest-losers', at: [94, 172], name: "Une boîte qui n'a jamais rien fait gagner", loot: { elixir: 1 }, gold: 182 },
      { id: 'chest-marbles', at: [16, 14], name: "Un sac de billes gagnées", loot: { elixir: 1 }, gold: 190 },
      { id: 'chest-dominoes', at: [230, 166], name: "Une boîte de dominos", loot: { tonic: 2 }, gold: 166 },
      { id: 'chest-medals', at: [230, 76], name: "Un coffre de médailles en chocolat", loot: { elixir: 1 }, gold: 198 },
      { id: 'chest-ribbons', at: [124, 8], name: "Une malle à rubans", loot: { elixir: 1 }, gold: 206 },
    ],
    signs: [
      { id: 'sign-door', at: [9, 143], name: "Une pancarte, à l'entrée", text: ["\"BIENVENUE. Vous êtes le premier à la lire.\"", "La pancarte est neuve et très usée. En bas, en petit : \"Vous aussi.\""] },
      { id: 'back-podium', at: [50, 148], name: "Un podium à douze marches", text: ["On a scié le podium, on a recloué des planches, on en a rajouté. La première marche fait toute la largeur du pré.", "Il n'y a plus de deuxième marche. On en voit encore la trace dans l'herbe."] },
      { id: 'back-lottery', at: [76, 142], name: "Une roue de loterie", text: ["Une grande roue à clous, avec douze cases. Sur les douze : JAMBON.", "Vous la lancez. Elle tourne, elle claque, elle ralentit, et vous retenez votre souffle quand même. Jambon."] },
      { id: 'back-board', at: [82, 116], name: "Le tableau de classement de l'école", text: ["Trente et un noms, et devant chacun le chiffre 1, d'une craie appliquée.", "Celui de Fanny est entouré. Quelqu'un a dessiné un petit cheval à côté, puis l'a barré."] },
      { id: 'sign-bridge', at: [131, 97], name: "Un panneau devant le pont", text: ["\"PONT RÉSERVÉ AUX VAINQUEURS. Prière de faire la queue.\"", "La queue est très longue, parce que tout le monde y a droit."] },
      { id: 'mark-kite', at: [80, 44], name: "Un cerf-volant dans un arbre", text: ["Un cerf-volant rouge, la queue en papier déchirée, coincé entre deux branches. La ficelle pend jusqu'à hauteur d'enfant.", "La ficelle est nouée en boule au bout, très serré, comme par quelqu'un de furieux."] },
      { id: 'mark-castle', at: [66, 40], name: "Un château de cartes écroulé", text: ["Des cartes à plat dans la mousse, gondolées par six hivers. On devine encore le plan : deux étages, une tour.", "La dernière carte, la reine de coeur, est restée debout, toute seule, contre une pierre."] },
      { id: 'mark-horse', at: [100, 52], name: "Un petit cheval rouge dans l'herbe", text: ["Un pion de petits chevaux, rouge, la crinière ébréchée. Il est couché sur le flanc.", "Sous son socle, à l'encre : \"F.\" On a repassé la lettre trois fois."] },
      { id: 'sign-threshold', at: [204, 56], name: "Un écriteau au pied du podium", text: ["\"ICI LE VAINQUEUR DE TOUT. Applaudir en montant.\"", "Une petite main a ajouté : \"Contre qui ?\""] },
    ],
    people: [
      { id: 'folk-roland', at: [130, 100], name: "Roland, passeur", text: "Mes rames ont eu le premier prix. Ma barque aussi. Traverser, en revanche, personne n'en a envie : on arrive de l'autre côté, et c'est gagné." },
      { id: 'folk-victor', at: [36, 130], name: "Victor, coureur", text: "Douze victoires depuis dimanche. Je cours en marchant, maintenant. Je gagne pareil." },
      { id: 'folk-mado', at: [134, 118], name: "Mado, balayeuse de piste", text: "Il faut applaudir à chaque arrivée. Il y a une arrivée toutes les deux minutes. Regardez mes mains." },
      { id: 'folk-cyrille', at: [54, 108], name: "Cyrille, abonné à la chance", text: "J'ai gagné ma femme à la tombola. Non, je plaisante. Mais elle n'en est pas sûre, et moi non plus." },
      { id: 'folk-berenice', at: [144, 140], name: "Bérénice, calligraphe", text: "Douze mille diplômes de premier. Je n'ai plus de poignet, et plus une idée d'ornement." },
      { id: 'folk-jacquot', at: [98, 34], name: "Jacquot, pêcheur", text: "Ils mordent tous. Le premier coup, à chaque coup. J'ai commencé à pêcher sans hameçon." },
      { id: 'folk-armelle', at: [20, 66], name: "Armelle, joueuse de quilles", text: "Neuf quilles, neuf quilles, neuf quilles. J'aimerais qu'il en reste une debout, rien qu'une, qu'on la regarde." },
      { id: 'folk-oriane', at: [198, 102], name: "Oriane, supportrice", text: "Pour qui crier ? J'ai essayé pour tous en même temps. Ça fait un bruit, ça ne fait pas une joie." },
      { id: 'folk-together', at: [200, 34], name: "Arsène et Fanny, à la belle", text: "\"Tu as triché.\" \"Pas du tout.\" \"Alors j'ai perdu.\" \"Alors tu as perdu.\" Elle bat les pions, lui frotte ses lunettes. Ils recommencent.", after: { finished: ['bravo.turn'] } },
      { id: 'folk-winner', at: [206, 18], name: "Le Grand Gagnant, en petit", text: "Il tient dans une main. Il vous propose de jouer à pile ou face, perd, et reste là, ravi, à regarder la pièce.", after: { slain: ['bravo.keep.foe'] } },
    ],
    lights: [[208, 32], [196, 24], [224, 24], [62, 134], [182, 140]],

    barrier: { id: 'finishline', y: 43, from: 202, to: 213, skin: 'ribbon', name: "Le ruban d'arrivée", text: ["Un large ruban d'arrivée barre l'entrée du podium, d'un mur à l'autre. Il brille comme s'il n'avait jamais été coupé.", "Vous poussez : il plie, et ne cède pas. Il attend quelqu'un qui sache ce qui a été demandé. Au bout du chemin, au nord, il y a un carnet."] },
    passes: [{ id: 'bridge', y: 88, from: 129, to: 143, after: 'lair.boss', skin: 'ribbon', name: "Le pont des vainqueurs", text: ["Le pont est plein de monde, coude à coude, chacun avec sa coupe. Ils ont tous le droit de passer en premier, alors personne ne bouge.", "\"C'est à moi.\" \"Et à moi.\" Il faudrait que quelqu'un arrête de noter les résultats."] }],
  },

  errands: [
    {
      id: 'bravo.chapter1', chapter: 1, share: 'chapter', town: 'bravo.town', giver: 'bravo.town.folk0', name: "Douze premiers",
      offer: ["Arsène pousse la boîte de petits chevaux pour vous faire de la place.", "\"Vous voulez comprendre ? Allez voir les Prés. Un podium, près du chemin, une roue de loterie, plus loin, et le tableau de classement de l'école.\"", "\"Le podium, c'est pour Fanny qu'on l'a agrandi la première fois.\" Il tousse, tousse encore, et attend que ça passe."],
      reminder: "Trois choses à voir dans les Prés aux cocardes : un podium, une roue de loterie et un tableau de classement.",
      complete: ["Vous dites le podium à douze premières marches. Arsène hoche la tête : il les a comptées.", "Vous dites la roue, jambon, jambon, jambon. Il hoche la tête.", "Vous dites le tableau : trente et un élèves, trente et un premiers. Il reste longtemps les yeux sur la boîte. \"Elle y est ? Tout en haut ?\" Tout en haut, avec les autres. \"Alors elle n'a plus rien à jouer.\""],
      after: "Arsène a mis un des chevaux rouges dans sa poche. Il le tourne entre ses doigts en marchant.",
      needs: [
        { kind: 'event', event: 'read:bravo.back-podium', label: "Podium regardé" },
        { kind: 'event', event: 'read:bravo.back-lottery', label: "Roue de loterie lancée" },
        { kind: 'event', event: 'read:bravo.back-board', label: "Classement lu" },
      ],
      reward: { gold: 270, xp: 20, item: 'tonic', count: 2 },
    },
    {
      id: 'bravo.chapter2', chapter: 2, share: 'chapter', requires: ['bravo.chapter1'], town: 'bravo.wild', giver: 'bravo.folk-roland', name: "La première partie",
      offer: ["Roland fait briquer ses rames, qui ont gagné le concours de briquage.", "\"Le pont est plein de vainqueurs, impossible de passer. C'est le Chronométreur, à la Salle des coupes, qui note les résultats de tout le monde. Tant qu'il note, ils restent.\"", "\"La Salle est au milieu de la piste, à l'est. On dit qu'un carnet y garde la toute première partie. Rapportez-moi ce qu'il dit, et renversez la Coupe des coupes.\""],
      reminder: "La Salle des coupes s'ouvre au milieu de la piste, à l'est. Lire la première partie et renverser la Coupe des coupes.",
      complete: ["La Coupe est vide, et le pont se vide avec elle : les vainqueurs rentrent chez eux, très fatigués.", "\"Et la première partie ?\" Vous la dites. Le premier soir, Fanny s'est endormie avant la fin, et Arsène a joué ses chevaux à sa place. Il a noté : \"Fanny gagne. Elle ne saura pas que c'est moi qui ai lancé.\"", "Roland reste les rames en l'air. \"Il a commencé par la faire gagner à la main\", dit-il doucement. \"Après, il n'a plus eu besoin de ses mains.\""],
      after: "Le pont est ouvert. Roland traverse, s'arrête au milieu, et se laisse dépasser par un canard. Il en est tout fier.",
      needs: [{ kind: 'event', event: 'read:bravo.lair.premiere', label: "Première partie lue" }, { kind: 'defeated', id: 'bravo.lair.boss', label: "Coupe des coupes renversée" }],
      reward: { gold: 290, xp: 20, item: 'bravo.material', count: 3 },
    },
    {
      id: 'bravo.chapter3', chapter: 3, share: 'chapter', requires: ['bravo.chapter2'], town: 'bravo.hamlet', giver: 'bravo.hamlet.folk0', name: "Ce qu'elle a perdu",
      offer: ["Marcellin frappe la table du plat de la main, sans conviction.", "\"La petite, avant, elle perdait tout : un cerf-volant, un château de cartes, un cheval rouge. Et elle hurlait ! Magnifique. J'ai pris des leçons.\"", "\"Les trois sont restés dans le bois. Allez voir. Dites-moi s'ils sont toujours perdus.\""],
      reminder: "Trois choses perdues par Fanny, dans le Bois des quilles : un cerf-volant, un château de cartes et un petit cheval rouge.",
      complete: ["Vous dites le cerf-volant, coincé dans son arbre, la ficelle nouée. Marcellin approuve : \"Le noeud, c'est la colère.\"", "Le château de cartes, par terre depuis six ans, que personne n'a remonté. \"Elle ne l'a pas refait ?\" Elle n'en a pas eu besoin : depuis, ils tiennent tous.", "Le cheval rouge. Marcellin se tait un moment. Il s'essuie la figure avec sa manche. \"C'est elle qui l'a jeté, je l'ai vue. C'était le plus beau hurlement de ma carrière.\""],
      after: "Marcellin a ramassé les cartes. Chaque soir, il monte un château et le pose de travers, exprès.",
      needs: [
        { kind: 'event', event: 'read:bravo.mark-kite', label: "Cerf-volant vu" },
        { kind: 'event', event: 'read:bravo.mark-castle', label: "Château de cartes vu" },
        { kind: 'event', event: 'read:bravo.mark-horse', label: "Cheval rouge vu" },
      ],
      reward: { gold: 310, xp: 20, item: 'elixir', count: 1 },
    },
    {
      id: 'bravo.chapter4', chapter: 4, share: 'chapter', requires: ['bravo.chapter3'], town: 'bravo.hamlet', giver: 'bravo.hamlet.folk1', name: "La règle annotée",
      offer: ["Fanny regarde son caillou tomber dans le seau. Elle attend que Marcellin soit parti.", "\"Mon grand-père avait la règle du jeu de l'oie, avec des notes dans la marge. Il la lisait tout bas, le soir. Elle est au Jeu de l'oie, dans le Bois.\"", "\"Lisez-la, si l'Oie d'or vous laisse passer. Et ne lui dites surtout pas que c'est moi.\" Elle réfléchit. \"Enfin. Surtout pas avant qu'il ait gagné quelque chose.\""],
      reminder: "Le Jeu de l'oie s'ouvre dans le Bois des quilles. Lire la règle annotée et renverser l'Oie d'or.",
      complete: ["Vous lisez les notes de la marge, écrites petit. \"Case six, le pont : lui montrer qu'on peut sauter.\" \"Case trente et un, le puits : lui montrer qu'on attend qu'on vous en sorte.\"", "\"Case cinquante-huit, la mort : on retourne au départ. Lui apprendre que recommencer n'est pas grave. Avant l'hiver.\"", "Fanny ne dit rien. Elle ramasse le seau et les trois cailloux. Aucun ne tombe à côté. Elle pose le dernier par terre, exprès, à deux pas du seau, et le regarde longtemps."],
      after: "Fanny a recopié la case cinquante-huit sur un bout de papier. Elle le garde dans sa chaussure, pour ne pas le perdre.",
      needs: [{ kind: 'event', event: 'read:bravo.lair2.regle', label: "Règle annotée lue" }, { kind: 'defeated', id: 'bravo.lair2.boss', label: "Oie d'or renversée" }],
      reward: { gold: 330, xp: 20, item: 'elixir', count: 2 },
    },
    {
      id: 'bravo.turn', requires: ['bravo.chapter4'], town: 'bravo.town', giver: 'bravo.town.folk0', name: "Perdu !",
      offer: ["Arsène tient le bout de papier de Fanny : \"Case 58.\" Il le lit trois fois. Il ne savait pas qu'elle l'avait retenue.", "\"Je ne peux pas la battre. C'est ce que j'ai demandé. Tant que le Grand Gagnant est sur le podium, elle gagne, moi aussi, et ça ne veut plus rien dire.\"", "\"Il est au nord-est, derrière le ruban. Faites-le descendre. Je voudrais la battre une fois, à la loyale, avant l'hiver.\""],
      reminder: "Le Grand Gagnant est sur le Grand Podium, au nord-est, derrière le ruban d'arrivée. Il faut le vaincre.",
      complete: ["Le soir. La toile cirée, la boîte, les petits chevaux. Fanny s'assied en face de lui sans qu'il l'ait appelée. Ils jouent longtemps. Il fait un six. Son cheval jaune tombe sur le sien. Retour à l'écurie.", "Elle regarde le plateau. Elle regarde son grand-père. Elle envoie le cheval sous le buffet, et elle pleure, à gros sanglots, comme à sept ans. Il ne bouge pas. Il attend.", "\"La revanche\", dit-elle enfin, le nez plein. C'est la première chose qu'elle demande depuis six ans. \"Demain\", dit-il. \"Non. Maintenant.\" Il va chercher la boîte d'allumettes, pour compter les parties."],
      after: "Fanny perd une partie sur deux et râle à chaque fois. Arsène dit que c'est la plus belle musique de la maison.",
      needs: [{ kind: 'defeated', id: 'bravo.keep.foe', label: "Grand Gagnant descendu du podium" }],
      reward: { gold: 300, xp: 20, item: 'elixir', count: 1 },
    },
    {
      id: 'bravo.depths', town: 'bravo.town', giver: 'bravo.town.folk1', name: "La cave aux lots",
      offer: ["Félicien soulève la trappe de la cave aux lots. Il en sort un air qui sent le carton.", "\"Là-dessous, il y a les lots que personne n'a réclamés. Des porte-clefs. Des gommes. Des choses qui n'ont jamais eu de gagnant.\"", "\"Allez-y voir. Et si vous perdez quelque chose en bas, ne le cherchez pas : laissez-le perdu.\""],
      reminder: "Terminer une expédition dans les profondeurs de Bien-Joué.",
      complete: ["\"Alors ?\" Vous dites que vous n'avez rien gagné, rien du tout, sauf des toiles d'araignée.", "Félicien ferme les yeux. \"Rien du tout\", répète-t-il, comme on goûte une chose très bonne.", "Il descend avec un porte-clefs, le pose dans un coin, et remonte en faisant semblant de l'avoir perdu."],
      after: "Félicien organise des tombolas à un lot pour cent billets. La queue fait le tour de la place.",
      needs: [{ kind: 'event', event: 'rift:bravo', label: "Expédition de Bien-Joué terminée" }],
      reward: { gold: 258, xp: 20, item: 'bravo.material', count: 2 },
    },
    {
      id: 'bravo.rosettes', town: 'bravo.wild', giver: 'bravo.folk-victor', name: "Les cocardes qui sautent",
      offer: ["Victor porte douze cocardes sur son maillot. On dirait un prix de comice.", "\"Elles sautent sur le vainqueur. Or tout le monde est vainqueur. Je n'arrive plus à boutonner ma veste.\"", "\"Il y en a trois grosses dans les Prés. Arrachez-leur les rubans.\""],
      reminder: "Trois cocardes sautillantes dans les Prés aux cocardes, le long du grand chemin.",
      complete: ["\"C'est fait ?\" Il se tapote la poitrine, où il reste un trou de la taille d'une cocarde.", "Il regarde le trou un moment. \"J'avais oublié la couleur de ma chemise\", dit-il.", "Elle est à carreaux. Il a l'air de la découvrir, et elle lui plaît."],
      after: "Victor roule sans cocardes. Il est arrivé troisième dimanche, et il en parle encore.",
      needs: [{ kind: 'slain', ids: ['bravo.roam0-1', 'bravo.roam0-2', 'bravo.roam0-3'], label: "Cocardes arrachées" }],
      reward: { gold: 244, xp: 20, item: 'tonic', count: 3 },
    },
    {
      id: 'bravo.pawns', town: 'bravo.wild', giver: 'bravo.folk-mado', name: "Les pions qui lèvent les bras",
      offer: ["Mado balaie la piste avec une grande colère tranquille.", "\"Les pions passent les bras en l'air, et il faut applaudir à chaque fois. Mes mains gonflent.\"", "\"Trois sur la piste, à l'est. Asseyez-les.\""],
      reminder: "Trois pions triomphants sur la Piste sans dernier, à l'est.",
      complete: ["\"Assis ?\" Assis. Mado pose son balai.", "\"Je vais pouvoir ne pas applaudir\", dit-elle. Elle ne bouge pas, les mains dans les poches, très longtemps.", "C'est, à ce qu'elle dit, le plus beau moment de sa semaine."],
      after: "Mado balaie en silence. On lui a proposé un prix de balayage ; elle a refusé de le gagner.",
      needs: [{ kind: 'slain', ids: ['bravo.roam1-1', 'bravo.roam1-2', 'bravo.roam1-3'], label: "Pions assis" }],
      reward: { gold: 258, xp: 20, item: 'elixir', count: 1 },
    },
    {
      id: 'bravo.losers', town: 'bravo.wild', giver: 'bravo.folk-cyrille', name: "La boîte perdante",
      offer: ["Cyrille tient un billet de tombola entre deux doigts, du bout des doigts.", "\"J'en ai assez de gagner des jambons. On dit qu'il reste, au sud des Prés, une boîte qui n'a jamais rien fait gagner à personne.\"", "\"Rapportez-la. Je voudrais l'ouvrir, et qu'il n'y ait rien dedans.\""],
      reminder: "La boîte perdante est au sud des Prés aux cocardes, au bout du chemin.",
      complete: ["Il prend la boîte à deux mains, l'oreille contre le couvercle.", "Il l'ouvre. Dedans, du papier journal, et rien.", "Cyrille la regarde longtemps, les yeux brillants. \"Rien\", dit-il. \"Pas un porte-clefs.\" Il la serre contre lui."],
      after: "Cyrille expose sa boîte vide. Les voisins passent la regarder et repartent rêveurs.",
      needs: [{ kind: 'looted', id: 'bravo.chest-losers', label: "Boîte retrouvée" }],
      reward: { gold: 252, xp: 20 },
    },
    {
      id: 'bravo.diploma', town: 'bravo.wild', giver: 'bravo.folk-berenice', name: "Le diplôme de dernier",
      offer: ["Bérénice taille sa plume avec un petit couteau, sans regarder.", "\"Apportez-moi quatre cocardes fripées. Je les aplatis, je les colle, et je fais un diplôme de dernier. Le premier.\"", "\"Personne n'en a jamais eu. On va se battre pour l'avoir.\""],
      reminder: "Quatre Cocardes fripées : au bout des petits chemins, et sur les créatures.",
      complete: ["Elle colle les rubans en croix, trempe sa plume, et écrit DERNIER en très grand, la langue entre les dents.", "Elle le regarde. \"C'est le plus beau de ma vie\", dit-elle. \"Il est de travers.\"", "Dehors, deux voisins se disputent déjà le diplôme. C'est la première dispute depuis six ans, et Bérénice écoute, ravie."],
      after: "Il y a une course au diplôme de dernier dimanche. Personne ne veut arriver, et c'est très long.",
      needs: [{ kind: 'item', item: 'bravo.material', count: 4, take: true, label: "Quatre Cocardes fripées" }],
      reward: { gold: 322, xp: 20 },
    },
  ],
};
