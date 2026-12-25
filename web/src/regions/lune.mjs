// Le Ciel par terre: the second region of the land without a name. At a ball, forty years
// ago, somebody promised somebody the moon. He unhooked it. The sky was hanging from it.
// Always night, and all the light comes from the ground. The road goes from west to east.
// Pure data, no code. Every field is explained in docs/REGION_FORMAT.md. Check with
//   node tools/check-region.mjs lune
import lair from '../lairs/lune.mjs';
import lair2 from '../lairs/lune2.mjs';

export default {
  lair, lair2,
  land: 'third',
  story: { id: 'lune', name: "Le Ciel par terre", town: "Belle-Étoile", theme: 'lune', rank: 20, keeperArt: 'nelle', bossArt: 'sentinel',
    places: ["Les Champs d'étoiles", "La Voie lactée", "Le Plafond effondré", "La Piste de danse"],
    keeper: "Théodora, astronome à plat ventre", main: "Ne bouge pas, je reviens", material: "Miette d'étoile", relic: "Le premier barreau",
    weapon: "Décrochoir", armor: "Cuirasse de nuit claire", boss: "Désiré, qui a la lune", foes: ["Étoile boudeuse", "Petite ourse", "Comète sans laisse", "Vieille lune"],
    intro: "J'ai regardé en l'air pendant quarante ans. J'avais mal au cou. Un soir, tout est descendu, et maintenant j'ai mal au ventre : je travaille allongée. Quelqu'un a décroché la lune. Le reste tenait après. Chez vous, on n'a rien vu : à la place, on a pendu un reflet. Il est très bien fait. Il n'éclaire que le dessus des choses. La vraie est par ici. Un homme se promène avec, sous le bras, et il n'ose pas rentrer.",
    clue: "Au bord du lait, une pierre a gardé la fin d'une soirée. Un rire de femme : \"Chiche !\" Une porte. Puis un accordéon, qui attend la suite, et qui ne la joue pas.",
    question: "Que voulait-elle, ce soir-là ?", options: ["La lune", "La deuxième danse", "Qu'on ouvre une fenêtre"], answer: 1,
    lore: ["Il y avait bal, au bord de la mer. Une fille riait. Un garçon a dit : \"Pour toi, je décrocherais la lune.\" Cela se dit. Elle a répondu : \"Chiche !\" Il a posé son verre. Il a dit : \"Ne bouge pas, je reviens.\"",
      "Quarante ans de barreaux. Tout en haut, la lune était vissée. Il a pleuré de fatigue, dans un seau. Dans l'eau du seau, quelqu'un de très poli lui a demandé : \"Vous la voulez encore ?\" Il a dit oui. On ne lui a pas demandé pour quoi faire. Lui non plus."],
    stranger: "Un morceau de nuit sans étoile", dilemma: "Il était entre deux étoiles, tout là-haut, et personne ne l'a jamais regardé. On regardait à côté. Il voudrait savoir s'il doit se faire poser quelque chose qui brille, ou s'il peut rester comme il est.",
    choices: ["Lui accrocher une étoile", "Le regarder tel qu'il est"], aftermath: ["On lui a posé une toute petite étoile, un peu de côté. Il ne la quitte plus. Il dit que c'est surtout pour la compagnie.", "Vous l'avez regardé longtemps. Il est très beau, une fois qu'on ne cherche plus. Depuis, les gens viennent s'asseoir devant, le soir, et ils parlent moins fort."],
    relief: "Le ciel remonte, un peu chaque soir. On a gardé une échelle, et quelques étoiles qui ne voulaient pas rentrer. Suzanne dit que la lune est mieux, vue d'en bas. Désiré dit qu'il l'a toujours su. Elle le regarde. Il dit : \"Depuis hier.\"" },

  // `hang`: a star is hung above the traveller; it falls two turns later, and a guard sends it back.
  habits: {
    foes: [['attack', 'hang', 'attack', 'heavy'], ['hang', 'attack', 'sunder', 'attack'], ['drain', 'hang', 'attack', 'attack', 'heavy'], ['attack', 'hang', 'gather', 'crush']],
    boss: ['attack', 'hang', 'heavy', 'attack', 'hang', 'sunder', 'attack'],
  },

  look: {
    sunless: 'stars',
    biome: {
      grass: [92, 116, 196], moss: [80, 98, 180], path: [216, 214, 240], paving: [150, 152, 200], rock: [112, 112, 172], wall: [170, 172, 220], soil: [96, 88, 150], wood: [176, 132, 104],
      water: [214, 220, 246], crystal: [255, 226, 140], glow: [255, 236, 170], metal: [214, 190, 130], wheat: [250, 214, 120], sand: [168, 166, 214],
      cloth1: [122, 92, 178], cloth2: [70, 96, 190], cloth3: [104, 134, 212], cloth4: [248, 206, 112], thread: [250, 244, 214], linen: [206, 208, 240], china: [240, 242, 255],
      leaf: [142, 160, 236], leaves: [[134, 154, 236], [170, 150, 232], [108, 178, 224]], trees: ['birch', 'willow', 'birch'], far: ['birch', 'willow', 'rock', 'birch'], low: 'bush', sprig: [2.6, 1.9, 5], street: ['cottage', 'townhouse', 'cottage'],
      scatter: [['tuft', 0.03], ['flowers', 0.016], ['crystal', 0.004]], air: 'spores', mist: 0.16,
      set: { cloth: { strokes: 5, ground: ['grass', 'moss', 'cloth2'] }, things: [['skyladder', -8.6, -6.4, { tall: 8.4, wide: 2.4 }], ['fallenstar', -5.2, -6.6, { tall: 3.4, wide: 3.6 }], ['crescent', 0.6, -8, { tall: 6.4, wide: 6 }], ['dancelamp', 4.8, -5.8, { tall: 3.6, wide: 4 }], ['telescope', 8.6, -6, { tall: 3, wide: 2.8 }], ['fallenstar', 11, -7.4, { tall: 2.2, wide: 2.4 }]] },
    },
    foes: [{ body: 'sulkstar', tall: 1.8, tint: '#ffd870', glow: '#fff6d0' }, { body: 'dotbear', tall: 1.7, tint: '#a8c0ff', glow: '#fff2b8' }, { body: 'comet', tall: 2, tint: '#90d8ff', glow: '#ffffff' }, { body: 'oldmoon', tall: 2.3, tint: '#e8e0c8', glow: '#ffdc90' }],
    boss: { body: 'moonbearer', tall: 4, tint: '#3c4a86', glow: '#fff0b0', light: [2.4, 2.1, 1.3], emitter: 'spark' },
  },

  bestiary: {
    foes: [
      ["Elle a cinq branches, et elle en croise deux. Elle était la plus belle de son quartier. Ici, on lui marche dessus.", "Au deuxième temps, elle accroche une étoile au-dessus de vous. Deux tours plus tard, levez votre garde : l'étoile repart chez elle.", "Eau"],
      ["Sept points et beaucoup de vide autour. On voit très bien l'ours, à condition d'y mettre du sien.", "Elle commence par accrocher son étoile, puis elle vous distrait. Comptez deux tours, et gardez.", "Air"],
      ["Elle passe tous les soixante-seize ans. Personne ne l'attache. Elle voudrait bien, pourtant, avoir quelque part où ne pas repasser.", "Elle boit l'aura, accroche une étoile, et frappe fort au cinquième temps. Son étoile tombe juste avant : gardez deux fois de suite.", "Terre"],
      ["Une lune d'avant. Il y en a une nouvelle tous les mois : on ne vous dit pas ce que deviennent les autres. Elles, si.", "Son étoile tombe en même temps que son grand coup. Brisez son élan, ou gardez : une seule garde suffit pour les deux.", "Feu"],
    ],
    boss: ["Un vieux monsieur en habit de bal, usé aux coudes. Il tient la lune à deux bras, comme un plat trop chaud. Il cherche où la poser depuis des années.", "Il accroche deux étoiles par ronde. La première tombe juste après son coup lourd, la seconde au dernier temps : gardez-les, elles lui reviennent.", "Une chaise, et une question simple"],
  },

  delve: {
    theme: { ground: 'moss', wall: 'rock', floor: 'plank', path: 'path', accent: 'gold', motif: 'crystal',
      names: ["Cave où il fait jour", "Couloir des levers", "Soute à nuages", "Remise des heures bleues", "Salle du plein midi", "Dessous de l'horizon"] },
    altar: ["Une pierre tiède, comme un mur en août. Il n'y a pas de soleil. Il y a eu quelqu'un d'adossé.", "Un cadran solaire, très en colère. Il indique : \"Et alors ?\""],
    trap: ["L'horizon passe à hauteur de cheville. On ne le voit qu'après.", "Un rayon de soleil, tendu en travers du couloir, raide comme une corde à linge."],
    echo: ["Un coq chante, très loin, dessous. Il n'est plus sûr de rien.", "Quelqu'un, plus bas, tire des volets. Il y en a beaucoup."],
  },

  town: {
    ground: 'cloth2',
    halls: { floorColor: 'plank', wallColor: 'cloth1', accent: 'gold', litter: 'linen' },
    patches: [[13, 21, 9, 4, 'grass'], [50, 21, 10, 4, 'moss'], [24, 6, 6, 3.4, 'cloth3'], [57, 8, 5, 4, 'cloth1']],
    trees: [[3, 3, 'birch'], [3, 21, 'willow'], [59, 3, 'birch'], [60, 21, 'willow'], [37, 3, 'birch']],
    monuments: [
      { model: 'fallenstar', blocks: [2, 1], wide: 2.6, tall: 2.6, even: true, at: [[24, 8], [57, 22]] },
      { model: 'skyladder', wide: 1.6, tall: 6.4, even: true, at: [[40, 8]] },
      { model: 'telescope', blocks: [2, 1], wide: 2.4, tall: 2.4, even: true, at: [[36, 12]] },
      { model: 'dancelamp', wide: 3, tall: 2.8, even: true, at: [[9, 20], [46, 23]] },
      { model: 'starnet', blocks: [3, 1], wide: 3.2, tall: 2.4, even: true, at: [[56, 10]] },
      { model: 'bench', wide: 2, tall: 1, blocks: [2, 1], at: [[24, 22], [4, 10]] },
    ],
    folk: [
      { name: "Suzanne, qui garde une assiette", art: 'mira', at: [18, 17], text: [
        "Suzanne a soixante et un ans, une robe à pois, et une table mise pour deux. La deuxième assiette est retournée, à cause de la poussière.",
        "J'ai vu la lune, un soir, dans mon village. Elle était pareille. Mais quand je lui ai tiré la langue, elle a eu l'air de trouver cela normal. J'ai dit : il l'a fait, cet imbécile. Et j'ai pris le bateau.",
        "Je n'ai pas attendu quarante ans, attention. J'ai vécu. J'ai eu une boulangerie, un mari très bien, deux chiens. Je mettais juste une assiette de trop."] },
      { name: "Romain, accordéoniste entre deux airs", art: 'orren', at: [54, 18], text: [
        "Romain a son accordéon sur les genoux, grand ouvert. Il ne joue pas. Il tient l'accord.",
        "J'étais au bal. On avait fini la première. Le petit m'a dit : attends-moi pour la deuxième. Alors j'attends. C'est surtout les bras.",
        "On m'a proposé des mariages. J'ai dit : je suis au milieu de quelque chose."] },
    ],
    inn: {
      notice: ["Les chambres n'ont pas de plafond. C'est le contraire d'une panne : il est en bas, on dort dessus.", "\"Nuits à la belle étoile. Demander laquelle.\"", "Une étoile fait la veilleuse, au bout du couloir. Elle a un petit abat-jour, à cause des dormeurs."],
      keeper: { name: "Augustine, aubergiste de nuit", text: ["Augustine parle bas. Ici, il est toujours deux heures du matin.", "Avant, les gens se levaient avec le jour. Maintenant ils se lèvent quand ils ont fini. J'en ai un qui a fini mardi.", "Choisissez votre étoile. La douze est très bien. La quinze est un peu vexée."] },
    },
    workshop: {
      notice: ["Des étoiles, sur des étagères, par taille. Les plus petites sont dans une boîte à œufs.", "\"On recolle les pointes. On ne refait pas les vœux.\"", "Une paire de gants, brûlés au bout des doigts, sauf un."],
      keeper: { name: "Félicie, qui recolle les pointes", text: ["Félicie tient une étoile entre les genoux, comme un tambour.", "Elles tombent toujours sur la même pointe. Celle du bas. Forcément, elles n'en avaient pas, avant : il n'y avait pas de bas.", "Trois miettes, et je vous en coule un liseré dans la doublure. On vous verra venir. C'est un peu l'idée."],
        service: { kind: 'upgrade', stat: 'mana', amount: 4, item: 'lune.material', count: 3,
          label: "Faire couler un liseré d'étoile (+4 aura) / 3 Miettes d'étoile",
          hint: "Félicie peut fondre des miettes d'étoile dans la couture de votre manche.",
          done: "Félicie souffle sur la couture. \"Ne lavez pas à trente. Ne lavez pas, en fait.\"",
          result: "La manche s'allume, clignote, trouve son rythme. C'est le vôtre. Aura +4." } },
    },
    rumors: {
      done: "La lune est remontée jeudi. On était tous dehors. Personne n'a rien dit, sauf Romain, qui a fait un la.",
      choices: ["Le morceau de nuit a une petite étoile, maintenant. Il la remet droite quand on arrive.", "On va s'asseoir devant le morceau de nuit, le soir. On n'y voit rien. On revient reposé."],
      errand: "Il fait jour à la cave, chez Suzanne. Elle y a descendu ses géraniums. Ils sont ravis.",
      finale: "L'aube est revenue de l'autre côté. Ici, elle passe en se baissant, à cause des fils.",
      usual: "Regardez où vous mettez les pieds. Hier, quelqu'un a marché sur l'étoile polaire, et trois bateaux ont tourné à gauche.",
    },
  },

  hamlet: {
    name: "Quart-de-Lune", subtitle: "Un équipage à sec, dans le creux d'un vieux croissant", size: [62, 42], ground: 'cloth3',
    cloth: { strokes: 5, ground: ['cloth3', 'grass', 'moss'] },
    arrive: [31, 36], exit: [31, 39], camp: [31, 21],
    rest: "On vous donne un hamac tendu entre deux pointes de lune. Il se balance tout seul. Quelqu'un, dans le noir, compte des moutons, et se trompe exprès pour les faire durer.",
    patches: [[14, 30, 7, 4, 'linen'], [14, 30, 4, 2.2, 'water', true], [48, 12, 7, 4, 'moss']],
    ways: [{ width: 1.3, points: [[31, 39], [31, 30], [31, 22], [30, 12]] }, { width: 1.1, points: [[31, 22], [18, 21], [8, 18]] }, { width: 1.1, points: [[31, 22], [44, 22], [54, 20]] }, { width: 1, points: [[31, 30], [42, 33], [48, 32]] }],
    houses: [[12, 11, 'LOGIS'], [38, 8, 'FOURNIL'], [45, 25, 'REMISE']],
    monuments: [
      { model: 'crescent', blocks: [6, 2], wide: 8, tall: 8, even: true, at: [[28, 6]] },
      { model: 'starnet', blocks: [3, 1], wide: 3.4, tall: 2.6, even: true, at: [[22, 26], [40, 17]] },
      { model: 'fallenstar', blocks: [2, 1], wide: 2.4, tall: 2.4, even: true, at: [[8, 25], [55, 13]] },
      { model: 'dancelamp', wide: 3, tall: 3, even: true, at: [[25, 16], [38, 28]] },
      { model: 'telescope', blocks: [2, 1], wide: 2.6, tall: 2.6, even: true, at: [[52, 35]] },
      { model: 'skyladder', wide: 1.6, tall: 7, even: true, at: [[6, 13]] },
      { model: 'bench', wide: 2, tall: 1, blocks: [2, 1], at: [[35, 24], [25, 24]] },
    ],
    trees: [[3, 4, 'birch'], [57, 5, 'willow'], [4, 37, 'birch'], [57, 38, 'willow'], [22, 36, 'birch']],
    signs: [{ id: 'sign-quarter', at: [34, 34], name: "Une ardoise de bord", text: ["\"Position : à terre. Cap : aucun. Vent : on nous l'a promis. Moral : bon, mais pas longtemps.\"", "En dessous, la même main, un autre jour : \"Moral : on a repris du dessert.\""] }],
    folk: [
      { name: "Clotilde, capitaine à sec", art: 'mira', at: [26, 20], text: [
        "Clotilde regarde l'horizon. Elle s'est fait un horizon, avec une ficelle.",
        "On rentrait au port, à l'étoile. L'étoile est tombée. On l'a suivie, c'est la règle. On s'est échoués dans un quartier de lune. C'est confortable, un quartier de lune. C'est ce qui m'inquiète.",
        "Un marin sans étoile, c'est quelqu'un qui se promène sur l'eau."] },
      { name: "Blaise, préposé tombé avec son bureau", art: 'orren', at: [40, 20], text: [
        "Blaise porte des manchettes de lustrine et un tampon encreur, en pendentif. Il a l'air de n'avoir jamais touché d'herbe avant.",
        "Vous n'avez pas idée du nombre de vœux qu'on fait par nuit. J'étais au guichet de la première étoile. La plus demandée. On ne regarde plus les gens. On regarde la file.",
        "Je faisais une pause à dix heures et quart. Une seule. Trois minutes. J'y pense."] },
      { name: "Noémie, qui a fait un vœu", art: 'bard', at: [20, 19], text: [
        "Noémie a sept ans, et des cernes. Elle surveille un petit garçon qui mange un caillou.",
        "C'est mon frère. Il s'appelle Bastien. Il a mangé ma craie, mon ruban et la corne de ma licorne.",
        "Je ne le quitte pas des yeux. Ce n'est pas parce que je l'aime. C'est pour une autre raison."] },
    ],
    rumors: {
      done: "On a revu l'étoile du port, à sa place. Clotilde a dit : \"On lève l'ancre demain.\" Elle le dit tous les soirs. On est très bien, ici.",
      lair: "Blaise a rouvert un guichet, sur une caisse. Il regarde les gens, maintenant. La file n'avance plus du tout, et tout le monde est content.",
      usual: "On a fait le tour de la lune à pied, en attendant. Trois heures. La face cachée, c'est surtout du rangement.",
    },
    master: {
      notice: ["Une épée est accrochée très haut. Pour l'attraper, il faut attendre.", "\"Ce qui grandit ne se presse pas.\"", "Quatorze traits sur le mur, puis un rond. Puis quatorze traits."],
      keeper: { name: "Valère, maître d'armes à marée haute", text: ["Valère est assis, son épée sur les genoux. Il est assis depuis un bon moment. Il a l'air de plus en plus dangereux.", "Tout le monde frappe quand il a peur. Moi, j'attends que ce soit plein.", "C'est une vieille lune qui m'a appris. Elle disait : on ne tire pas sur un croissant pour qu'il s'arrondisse."] },
    },
  },

  zone: {
    since: 10,
    size: [236, 196],
    entry: [5, 98],
    hamlet: [168, 179],

    parts: [
      { name: "La Piste de danse", levels: '94 à 95', box: [198, 74, 38, 50], ground: ['cloth1', 'moss'], strokes: 5, growth: { kinds: ['birch'], thickets: 0.04, lone: 0.004 } },
      { name: "Le Plafond effondré", levels: '91 à 94', box: [126, 0, 110, 196], ground: ['cloth2', 'moss', 'cloth1'], strokes: 6, growth: { kinds: ['birch', 'willow'], thickets: 0.12, lone: 0.016 } },
      { name: "La Voie lactée", levels: '90 à 91', box: [106, 0, 20, 196], ground: ['linen', 'cloth3'], strokes: 3, growth: { kinds: ['willow'], thickets: 0.02, lone: 0.004 } },
      { name: "Les Champs d'étoiles", levels: '87 à 90', ground: ['grass', 'moss', 'cloth3'], strokes: 6, growth: { kinds: ['birch', 'willow', 'birch'], thickets: 0.12, lone: 0.018 } },
    ],

    // The Milky Way came down in one piece. It is milk. Somebody had to go and see.
    channels: [{ width: 3.6, points: [[116, 1], [119, 30], [114, 62], [116, 98], [118, 130], [113, 162], [116, 194]] }],
    ponds: [[34, 122, 6], [74, 66, 7], [84, 126, 7], [24, 176, 6], [146, 164, 6], [176, 70, 7], [212, 20, 6], [174, 122, 7]],
    fields: [[70, 20, 18, 9], [20, 72, 14, 9], [80, 176, 18, 9]],

    walls: [{ box: [206, 82, 27, 33], floor: 'plank' }],
    ridges: [
      { width: 2, height: 0.7, points: [[6, 20], [20, 12], [40, 8]] },
      { width: 2, height: 0.7, points: [[6, 180], [16, 188], [36, 190]] },
      { width: 2, height: 0.8, points: [[172, 8], [196, 8], [220, 8]] },
      { width: 2, height: 0.8, points: [[190, 189], [212, 189], [228, 182]] },
    ],

    ways: [
      { width: 1.8, points: [[1, 98], [24, 98], [40, 92], [62, 100], [84, 96], [104, 98], [116, 98], [134, 98], [156, 90], [178, 100], [200, 96], [207, 98], [222, 98]] },
      { width: 1.3, points: [[40, 92], [44, 62], [62, 40], [88, 38], [98, 62], [84, 96]] },
      { width: 1.3, points: [[62, 100], [56, 130], [72, 156], [98, 158], [104, 132], [104, 98]] },
      { width: 1.1, points: [[44, 62], [24, 46]] },
      { width: 1, points: [[62, 40], [56, 18]] },
      { width: 1, points: [[88, 38], [102, 20]] },
      { width: 1.1, points: [[72, 156], [48, 160], [30, 155]] },
      { width: 1, points: [[72, 156], [60, 182]] },
      { width: 1, points: [[98, 158], [102, 182]] },
      { width: 1.3, points: [[134, 98], [140, 68], [160, 44], [186, 42], [204, 60], [200, 96]] },
      { width: 1.3, points: [[156, 90], [150, 124], [164, 150], [190, 154], [204, 132], [200, 96]] },
      { width: 1.1, points: [[186, 42], [186, 31]] },
      { width: 1.1, points: [[164, 150], [168, 179]] },
      { width: 1, points: [[160, 44], [148, 18]] },
      { width: 1, points: [[204, 60], [224, 46]] },
      { width: 1, points: [[190, 154], [214, 174]] },
      { width: 1.1, points: [[204, 132], [216, 138], [230, 140]] },
      { width: 1, points: [[126, 98], [128, 72], [129, 44]] },
      { width: 1, points: [[126, 98], [129, 126], [128, 150]] },
    ],

    monuments: [
      { model: 'crescent', blocks: [6, 2], wide: 9, tall: 9, even: true, at: [[160, 72], [52, 74]] },
      { model: 'skyladder', wide: 2, tall: 11, even: true, at: [[36, 86], [72, 108], [30, 164], [58, 150]] },
      { model: 'fallenstar', blocks: [3, 2], wide: 4, tall: 4, spread: [8, 8, 98, 180, 27, 0.7] },
      { model: 'fallenstar', blocks: [2, 1], wide: 2.4, tall: 2.4, spread: [6, 6, 100, 184, 17, 0.6] },
      { model: 'starnet', blocks: [3, 1], wide: 3.6, tall: 2.8, spread: [10, 14, 92, 168, 37, 0.55] },
      { model: 'skyslab', blocks: [4, 3], wide: 5.4, tall: 4.4, spread: [132, 10, 92, 176, 23, 0.7] },
      { model: 'skyslab', blocks: [2, 2], wide: 3, tall: 2.4, spread: [130, 8, 98, 180, 19, 0.55] },
      { model: 'fallenstar', blocks: [2, 1], wide: 2.8, tall: 2.8, spread: [130, 8, 98, 180, 25, 0.55] },
      { model: 'telescope', blocks: [2, 1], wide: 3, tall: 3, even: true, at: [[98, 24], [142, 16]] },
      { model: 'orrery', blocks: [3, 3], wide: 6, tall: 6, even: true, at: [[176, 112], [92, 110]] },
      { model: 'rockB', wide: 1.4, tall: 1, spread: [6, 6, 224, 184, 21, 0.35] },
      { model: 'dancelamp', wide: 3.6, tall: 3.2, even: true, at: [[212, 85], [219, 85], [226, 85], [212, 112], [219, 112], [226, 112]] },
      { model: 'bench', wide: 2, tall: 1, blocks: [2, 1], at: [[210, 88], [228, 88], [210, 109], [228, 109]] },
    ],

    clearings: [[222, 98, 11], [6, 98, 5], [104, 98, 5], [134, 98, 5]],

    places: {
      relic: [224, 45], resources: [[23, 45], [60, 183], [214, 175]], lore: [[103, 19], [147, 17]],
      puzzle: [128, 108], stranger: [55, 17], supplies: [102, 183], foes: [[52, 97], [146, 94]], boss: [222, 98],
    },

    creatures: [
      { foe: 0, glyph: 'shade', at: [[30, 100, 87], [48, 82, 87], [58, 118, 88], [74, 94, 87], [93, 92, 88], [44, 70, 88], [60, 142, 88]] },
      { foe: 1, glyph: 'shade', at: [[78, 40, 89], [92, 52, 89], [90, 155, 89], [102, 122, 89], [34, 53, 90]] },
      { foe: 2, glyph: 'shade', at: [[138, 80, 91], [153, 112, 91], [170, 97, 92], [148, 58, 92], [156, 138, 92], [186, 98, 93]] },
      { foe: 3, glyph: 'shade', at: [[174, 43, 93], [196, 51, 94], [178, 152, 93], [198, 143, 94], [202, 114, 95], [202, 78, 95]] },
    ],

    camps: [
      { id: 'camp-star', at: [36, 102], name: "Une étoile qui veut bien" },
      { id: 'camp-milk', at: [101, 104], name: "Le feu du laitier" },
      { id: 'camp-slab', at: [138, 104], name: "Un feu sous un bout de ciel" },
    ],
    chests: [
      { id: 'chest-north', at: [25, 49], name: "Le nord, plié en quatre", loot: { tonic: 2 }, gold: 104 },
      { id: 'chest-pocket', at: [84, 34], name: "Une poche de queue-de-pie", loot: { elixir: 1 }, gold: 116 },
      { id: 'chest-milk', at: [106, 150], name: "Un pot au lait, au frais", loot: { tonic: 2 }, gold: 92 },
      { id: 'chest-cloud', at: [150, 22], name: "Un nuage de voyage", loot: { elixir: 1 }, gold: 124 },
      { id: 'chest-hinge', at: [220, 44], name: "Une charnière d'horizon", loot: { elixir: 1 }, gold: 128 },
      { id: 'chest-glass', at: [229, 104], name: "Deux verres, un seul bu", loot: { elixir: 1 }, gold: 136 },
    ],
    signs: [
      { id: 'sign-low', at: [10, 94], name: "Un écriteau à hauteur de genou", text: ["\"ATTENTION AU CIEL.\"", "Dessous, au crayon : \"Baisser les yeux. Non, encore.\""] },
      { id: 'draft-1', at: [66, 104], name: "Une feuille sous un caillou", text: ["\"Chère Suzanne, ça y est, je l'ai.\" C'est barré.", "\"Chère Suzanne, tu vas rire.\" C'est barré aussi. Le reste de la page est blanc, et très froissé."] },
      { id: 'draft-2', at: [94, 44], name: "Une feuille piquée sur une étoile", text: ["\"Chère Suzanne, elle est plus lourde que prévu. Elle ne passe pas par les portes. Je dors dehors, à côté. Elle éclaire. Je ne dors pas.\"", "\"Est-ce que tu as toujours la robe à pois ?\""] },
      { id: 'draft-3', at: [80, 161], name: "Une feuille au bord d'un trou", text: ["\"Chère Suzanne, je t'ai vue. Tu descendais du bateau. Tu as les cheveux tout blancs. Moi aussi, je m'en suis aperçu à ce moment-là.\"", "\"Je me suis caché derrière la lune. J'avais préparé une phrase. C'était une phrase pour une fille de vingt ans.\""] },
      { id: 'bench-ladder', at: [41, 84], name: "Un pied d'échelle", text: ["Une échelle sans mur. Elle monte, elle monte, et elle s'arrête au milieu d'une pensée.", "Sur le premier barreau, au couteau : \"S.\" Sur le deuxième : \"S.\" Vous montez un peu. C'est partout pareil."] },
      { id: 'sign-milk', at: [110, 93], name: "Un panneau de laitier", text: ["\"Voie lactée. Servez-vous. Rapportez les pots.\"", "\"Les vaches ? Quelles vaches ?\""] },
      { id: 'sign-slab', at: [140, 93], name: "Un morceau de plafond", text: ["Une plaque de ciel, épaisse comme le bras. Au dos, il y a du plâtre, et la marque d'un pouce.", "Quelqu'un a donc lissé la nuit, un jour, avec la main."] },
      { id: 'star-pole', at: [146, 52], name: "L'Étoile polaire", text: ["Elle est tombée bien droite. Elle ne bouge pas. C'est tout ce qu'elle sait faire, et elle continue.", "Autour, des gens ont posé des compas, des sextants, une rame. Un mot : \"On tourne en rond. Reviens quand tu peux.\""] },
      { id: 'star-shepherd', at: [184, 157], name: "L'Étoile du berger", text: ["Un tabouret à trois pieds, tout usé, et une étoile devant. Le berger est venu jusqu'ici, avec onze moutons.", "\"On se voyait tous les soirs\", a-t-il écrit. \"On ne se parlait pas. C'est la personne à qui j'ai le plus parlé.\""] },
      { id: 'star-first', at: [208, 63], name: "La première étoile du soir", text: ["Elle est toute petite, et polie par les regards. Par terre, des craies de toutes les couleurs.", "\"Première étoile que je vois, donne-moi ce que tu dois.\" C'est écrit cent fois, avec cent fautes différentes."] },
      { id: 'sign-ball', at: [203, 91], name: "Une affiche de bal", text: ["\"CE SOIR, BAL. Accordéon : Romain.\" Le papier a quarante ans. La colle est fraîche.", "Quelqu'un l'a apportée jusqu'ici, roulée contre lui, et l'a recollée tous les matins."] },
    ],
    people: [
      { id: 'folk-odilon', at: [108, 104], name: "Odilon, laitier de la Voie lactée", text: "Demi-écrémé. Je l'ai goûté le premier soir. Tout le monde regardait en se tenant la tête, moi j'ai pris un bol." },
      { id: 'folk-petronille', at: [44, 98], name: "Pétronille, polisseuse d'étoiles", text: "D'en bas, on croyait qu'elles étaient propres. Ma pauvre dame. Ça n'avait jamais été fait derrière." },
      { id: 'folk-wilfrid', at: [88, 42], name: "Wilfrid, qui a perdu le nord", text: "Je l'avais encore mardi. Je l'ai posé pour me moucher. Depuis, toutes les directions se valent, et cela donne mal au cœur." },
      { id: 'folk-edmee', at: [66, 156], name: "Edmée, qui couche les ourses", text: "La grande a tellement à faire. Je l'aide pour les petites. Une histoire, un verre de lait, et on tire la nuit jusqu'au menton." },
      { id: 'folk-marguerite', at: [144, 99], name: "Marguerite, boulangère de quartiers", text: "On me demande des croissants. Je réponds : de quelle lune ? Les gens rient. Moi, je note. Il y en a trois sortes." },
      { id: 'folk-yvonne', at: [180, 45], name: "Yvonne, gardienne d'un phare en moins", text: "Quand tout s'est mis à briller par terre, les bateaux n'ont plus su lequel j'étais. J'ai éteint. J'ai pris un train. Il s'est perdu aussi." },
      { id: 'folk-desire', at: [219, 94], name: "Désiré, les mains vides", text: "Elle est par terre, là, contre le mur. Je n'arrête pas de tendre les bras. J'ai fait quarante ans dans ce geste. Vous croyez qu'elle viendra ? Je ne lui ai pas demandé, la première fois. J'ai dit : ne bouge pas.", after: { slain: ['lune.keep.foe'] }, gone: { finished: ['lune.dance'] } },
      { id: 'folk-dancers', at: [221, 95], name: "Désiré et Suzanne, à la deuxième danse", text: "Ils tournent lentement, à cause des genoux. Il compte tout haut. Elle lui dit d'arrêter de compter. La lune est assise sur une chaise, et elle attend son tour.", after: { finished: ['lune.dance'] } },
    ],
    lights: [],

    // Towards the next region, once the moon has been given back to everybody.
    onward: { at: [231, 140], land: [228, 140], to: 'cache', name: "Vers les lanternes (niveaux 95 à 103)", after: { slain: ['lune.keep.foe'] } },
    barrier: { id: 'ribbon', x: 206, from: 88, to: 108, name: "Un ruban en travers de la piste", text: ["Un ruban rouge, et une pancarte : \"COMPLET\". Derrière, il n'y a personne.", "Près de la Voie lactée, une pierre garde la fin d'une soirée. Elle saurait dire ce qu'on attendait."] },
    passes: [{ id: 'strings', x: 116, from: 88, to: 108, after: 'lair.boss', skin: 'strings', name: "Des fils d'étoiles, très tendus", text: ["Sept fils, sept étoiles, tirés en travers du pont. On ne coupe pas une constellation. On n'enjambe pas non plus : on a essayé.", "Quelqu'un tient l'autre bout, au sud-ouest, vers la Grande Échelle. Quelqu'un de grand, et d'inquiet."] }],
  },

  errands: [
    {
      id: 'lune.chapter1', chapter: 1, share: 'chapter', town: 'lune.town', giver: 'lune.town.folk0', name: "Chère Suzanne",
      offer: ["Suzanne vous regarde entrer, puis elle regarde derrière vous. C'est une habitude.", "Il est ici. Il y a des papiers partout, dans les champs. J'en ai trouvé un sur le pas de ma porte. Il y avait écrit \"Chère\". Vous me direz, c'est un début.", "Il doit y en avoir d'autres : sur la grande route, sur la boucle du nord, sur celle du sud. Lisez-les pour moi. Moi, je ne peux pas. J'ai laissé mes lunettes chez moi. Elles sont sur mon nez, ne dites rien."],
      reminder: "Trois brouillons de Désiré, dans les Champs d'étoiles : sur la grande route, au nord-est de la boucle du nord, et au bout de celle du sud.",
      complete: ["Vous récitez. Suzanne plie une serviette, la déplie, la replie.", "\"Une phrase pour une fille de vingt ans\", dit-elle. \"Il l'a cherchée quarante ans, et je lui ai répondu en un mot. Chiche. C'était pour rire. J'aurais dit chiche à n'importe quoi. Je voulais qu'il revienne s'asseoir.\"", "Elle retourne la deuxième assiette. Elle l'essuie. \"Il est de l'autre côté du lait. Allez voir Odilon, au pont. Et dites à cet imbécile...\" Elle réfléchit. \"Non. Ça, je le lui dirai.\""],
      after: "Suzanne a remis l'assiette à l'endroit. Elle dit que c'est pour voir si elle est propre.",
      needs: [
        { kind: 'event', event: 'read:lune.draft-1', label: "Brouillon de la grande route lu" },
        { kind: 'event', event: 'read:lune.draft-2', label: "Brouillon du nord lu" },
        { kind: 'event', event: 'read:lune.draft-3', label: "Brouillon du sud lu" },
      ],
      reward: { gold: 180, xp: 20, item: 'tonic', count: 2 },
    },
    {
      id: 'lune.chapter2', chapter: 2, share: 'chapter', requires: ['lune.chapter1'], town: 'lune.wild', giver: 'lune.folk-odilon', name: "Quelqu'un tire sur les fils",
      offer: ["Odilon a trois bidons, un tabouret, et l'air de trouver tout cela normal. Derrière lui, le pont est barré par des fils brillants, tendus à craquer.", "Ce sont des constellations. D'habitude, ça pend. Mais il y a une mère, au bout. La Grande Ourse. Dans la chute, elle a perdu une petite. Alors elle tire. Elle ramène tout ce qui vient. Hier, elle a ramené une balance.", "Elle s'est mise dans la Grande Échelle, au sud-ouest. Celle de l'autre fou. Il ne faut pas lui faire de mal. Il faut qu'elle s'arrête une minute, et qu'elle compte."],
      reminder: "La Grande Échelle est couchée au sud-ouest des Champs d'étoiles. La Grande Ourse tire les fils depuis le dernier barreau.",
      complete: ["Les fils se relâchent, l'un après l'autre, avec un petit bruit de harpe qu'on repose.", "\"Elle a compté ?\" demande Odilon. Vous dites oui. Jusqu'à sept. La petite était sur son dos. \"C'est toujours là\", dit-il. \"Moi, c'est mes clés.\"", "Il vous sert un bol. C'est du lait, avec un arrière-goût de très loin. \"De l'autre côté, il y a des marins, au sud. Ils ont perdu leur étoile. Votre homme à la lune est passé par là. On le voit venir, remarquez.\""],
      after: "Odilon a laissé un bol au bord du pont, un grand. Tous les matins, il est vide, et il y a une étoile de plus dans le lait.",
      needs: [{ kind: 'defeated', id: 'lune.lair.boss', label: "Grande Ourse rassurée" }],
      reward: { gold: 200, xp: 20, item: 'lune.material', count: 3 },
    },
    {
      id: 'lune.chapter3', chapter: 3, share: 'chapter', requires: ['lune.chapter2'], town: 'lune.hamlet', giver: 'lune.hamlet.folk0', name: "À qui elles manquent",
      offer: ["Clotilde a une carte du ciel. Elle l'a posée par terre, et elle marche dessus, pour voir.", "Il est venu, votre monsieur. Très poli. Il a demandé si la lune nous manquait. J'ai dit : la lune, non, mais l'étoile du port, oui. Il est devenu tout gris. Il a dit : je n'avais pas pensé qu'on s'en servait.", "Il y en a trois qui servaient plus que les autres. Une à l'ouest, une au sud, une au nord-est. Allez voir qui est venu les chercher. Il faut que quelqu'un le lui dise. Avec des noms, pas avec des reproches."],
      reminder: "Trois étoiles à voir, dans le Plafond effondré : la Polaire au nord-ouest, celle du berger au sud, et la première du soir au nord-est.",
      complete: ["Un marin, un berger, une classe entière. Clotilde note tout, puis elle referme son carnet.", "\"Le plus embêtant, avec un beau cadeau\", dit-elle, \"c'est quand il était déjà à tout le monde.\"", "Elle vous montre un petit homme en manchettes, près du feu. \"Demandez à Blaise. Il travaillait là-haut. Il sait quelque chose sur ce bal, et ça l'empêche de manger. Hier, il y avait du flan.\""],
      after: "Clotilde a envoyé trois lettres, au marin, au berger et à l'école. \"On vous la remonte. Un peu de patience. Signé : quelqu'un qui en manque aussi.\"",
      needs: [
        { kind: 'event', event: 'read:lune.star-pole', label: "Étoile polaire vue" },
        { kind: 'event', event: 'read:lune.star-shepherd', label: "Étoile du berger vue" },
        { kind: 'event', event: 'read:lune.star-first', label: "Première étoile vue" },
      ],
      reward: { gold: 220, xp: 20, item: 'elixir', count: 1 },
    },
    {
      id: 'lune.chapter4', chapter: 4, share: 'chapter', requires: ['lune.chapter3'], town: 'lune.hamlet', giver: 'lune.hamlet.folk1', name: "Deux fiches, une étoile",
      offer: ["Blaise tourne son tampon entre ses doigts. Il s'en met partout.", "Ce soir-là, il y a eu deux vœux. Le même bal, la même seconde, la même étoile. Une étoile, c'est un vœu. J'ai pris la fiche du dessus. J'ai tamponné. C'était dix heures quatorze. Ma pause était à et quart.", "Je n'ai jamais lu celle du dessous. Elle est toujours au Bureau, il est tombé au nord, tout entier. Lisez-la. Et méfiez-vous du fond : les vœux que personne n'a triés se sont mis ensemble. Il paraît que ça parle."],
      reminder: "Le Bureau des vœux est tombé au nord du Plafond effondré. Les deux fiches du bal y sont encore, et le Vœu de tout le monde aussi.",
      complete: ["\"Qu'il reste pour la deuxième danse\", répète Blaise. Il s'assied sur une bitte d'amarrage. Il ôte ses manchettes, l'une, puis l'autre.", "\"Il avait vingt pas à faire. Elle avait demandé la bonne chose, et moi, j'ai pris le dessus de la pile.\" Vous lui dites que c'est lui qui est sorti. \"Oui\", dit Blaise. \"Mais c'est moi qui ai tenu la porte.\"", "Il vous donne la fiche. \"Il est sur la Piste, à l'est. Il a refait tout le bal, sauf les gens. Montrez-lui. Il croit encore qu'elle voulait la lune.\""],
      after: "Blaise lit chaque fiche, maintenant, en entier, à voix haute. Il pleure à une sur trois. Il dit que la moyenne est bonne.",
      needs: [{ kind: 'event', event: 'read:lune.lair2.forms', label: "Deux fiches du bal lues" }, { kind: 'defeated', id: 'lune.lair2.boss', label: "Vœu de tout le monde démêlé" }],
      reward: { gold: 240, xp: 20, item: 'elixir', count: 2 },
    },
    {
      id: 'lune.dance', requires: ['lune.chapter4'], town: 'lune.town', giver: 'lune.town.folk0', name: "La deuxième danse",
      offer: ["Suzanne a remis la robe à pois. Elle tire dessus. \"Elle a rétréci\", dit-elle. \"C'est l'air marin.\"", "Il est sur la Piste, vous m'avez dit. Avec cette lune dans les bras. On ne peut pas danser avec quelqu'un qui porte quelque chose. Faites-la-lui poser. Je ne vous demande pas comment.", "Après, dites-moi. J'irai. Je prends mon temps : il a pris le sien."],
      reminder: "Désiré attend sur la Piste de danse, à l'est. Il faut qu'il pose la lune.",
      complete: ["Elle y va à pied. Vous marchez derrière, avec Romain, qui n'a pas refermé l'accordéon. Désiré est debout au milieu de la Piste. Il ouvre la bouche. Il avait une phrase.", "\"Tu m'avais dit : ne bouge pas\", dit Suzanne. \"J'ai bougé. Heureusement.\" Elle regarde la lune, contre le mur. \"Elle est jolie. Tu la remettras. Il y a des gens qui s'en servent.\" Puis elle tend la main. \"On en était à la deuxième.\"", "Romain ferme les yeux, et il joue la suite. Cela fait quarante ans qu'il l'a dans les bras. Personne ne danse très bien. Au bout d'un moment, Désiré s'arrête de compter."],
      after: "Suzanne a mis la table pour deux. Elle a crié : \"C'est prêt !\" Quelqu'un a répondu : \"J'arrive !\" Elle a posé sa cuillère, et elle est restée un moment sans bouger. Il est arrivé.",
      needs: [{ kind: 'defeated', id: 'lune.keep.foe', label: "Lune posée" }],
      reward: { gold: 210, xp: 20, item: 'elixir', count: 1 },
    },
    {
      id: 'lune.depths', town: 'lune.town', giver: 'lune.town.folk0', name: "Il fait jour à la cave",
      offer: ["Suzanne tape du talon sur le plancher. Entre les lames, il passe de la lumière.", "Ça a commencé la semaine de la chute. Au début, j'ai cru que j'avais oublié une lampe. Mais il y a un coq. Je n'ai pas de coq. J'ai eu une boulangerie : un coq, je sais ce que c'est.", "Allez voir, vous qui avez de bons genoux. Je crois que le jour est tombé aussi. Il est passé à travers, comme il est plus lourd."],
      reminder: "Terminer une expédition dans les profondeurs de Belle-Étoile.",
      complete: ["\"C'était midi ?\" Suzanne hoche la tête, lentement. \"Je me disais bien que ça sentait le melon.\"", "Elle soulève une lame du plancher. Un carré de soleil se pose sur la table, en plein sur la deuxième assiette. Elle la pousse un peu, pour qu'elle ne chauffe pas."],
      after: "Suzanne a mis une chaise au soleil, à la cave. On fait la queue. C'est cinq minutes chacun, et on garde ses chaussettes.",
      needs: [{ kind: 'event', event: 'rift:lune', label: "Expédition de Belle-Étoile terminée" }],
      reward: { gold: 170, xp: 20, item: 'lune.material', count: 2 },
    },
    {
      id: 'lune.sulk', town: 'lune.wild', giver: 'lune.folk-petronille', name: "Un coup de chiffon",
      offer: ["Pétronille a un seau, un balai-brosse, et une étoile coincée sous le bras, qui regarde ailleurs.", "Trois d'entre elles ne veulent plus se laisser faire. Elles disent qu'on ne les regarde que d'en haut, maintenant. Elles disent qu'on voit leurs genoux.", "Calmez-les. Une étoile en colère, ça brûle le chiffon. Après, je m'occupe du reste. Il y en a une, sur la route, juste là."],
      reminder: "Trois étoiles boudeuses à calmer : une à l'ouest, sur la grande route, une au nord de Pétronille, et une au sud.",
      complete: ["Pétronille frotte. La première étoile tient bon une minute, puis elle décroise les bras. La troisième demande si on peut faire aussi derrière les oreilles.", "\"Voilà\", dit-elle. \"Ce n'est pas qu'elles boudent. C'est que personne ne leur avait dit bonjour. On faisait un vœu, et on s'en allait.\""],
      after: "Pétronille dit bonjour à chacune, le soir, par son nom. Cela prend jusqu'au matin. Il n'y a pas de matin : ça tombe bien.",
      needs: [{ kind: 'slain', ids: ['lune.roam0-1', 'lune.roam0-2', 'lune.roam0-3'], label: "Étoiles boudeuses calmées" }],
      reward: { gold: 160, xp: 20, item: 'tonic', count: 3 },
    },
    {
      id: 'lune.north', town: 'lune.wild', giver: 'lune.folk-wilfrid', name: "Perdre le nord",
      offer: ["Wilfrid tourne sur lui-même, très lentement, comme un poulet.", "C'est un petit nord, de poche. Il était à mon père. On peut très bien vivre sans, tout le monde me le dit. Mais je mets une heure à trouver mon lit, et quand je le trouve, je me couche dans le mauvais sens.", "Il se plie. Quelqu'un l'aura rangé avec les cartes. Vers l'ouest, je crois. Enfin. Par là. Ou par là."],
      reminder: "Le nord de Wilfrid a été plié et rangé, au bout du petit chemin du nord-ouest.",
      complete: ["Wilfrid le déplie d'un coup sec. On entend un déclic, et tout le paysage se met d'accord.", "Il fait trois pas, bien droit. Puis il s'arrête. \"C'est par là, chez mon père\", dit-il. \"Je le savais, avant. Je faisais semblant de chercher.\""],
      after: "Wilfrid est parti un matin, tout droit. Il est revenu le soir. Il dit que son père a vieilli, et qu'il ronfle vers l'est.",
      needs: [{ kind: 'looted', id: 'lune.chest-north', label: "Nord retrouvé" }],
      reward: { gold: 168, xp: 20 },
    },
    {
      id: 'lune.bears', town: 'lune.wild', giver: 'lune.folk-edmee', name: "Encore une histoire",
      offer: ["Edmée a trois petits lits, un livre, et de la buée sur ses lunettes. Les trois lits sont vides.", "Elles ont dit : un verre d'eau. Puis : un autre verre d'eau. Puis il y a eu un silence. J'ai élevé cinq enfants. Je sais ce que c'est, un silence.", "Il y en a deux au nord, et une tout près d'ici. Fatiguez-les un peu. Mais ne les faites pas trop rire, après elles ne dorment plus."],
      reminder: "Trois petites ourses à fatiguer : deux sur la boucle du nord, une sur celle du sud.",
      complete: ["Elles rentrent l'une derrière l'autre, en traînant leurs étoiles. Edmée tire la nuit jusqu'à leur menton.", "\"Il était une fois un ours\", lit-elle. \"Un vrai ?\" demande la plus petite. \"Avec des bords ?\" Edmée ferme le livre. \"Avec des bords partout\", dit-elle. Elles soupirent de bonheur."],
      after: "Edmée lit la même histoire tous les soirs. Quand elle s'endort la première, on entend trois petites voix qui finissent.",
      needs: [{ kind: 'slain', ids: ['lune.roam1-1', 'lune.roam1-2', 'lune.roam1-3'], label: "Petites ourses fatiguées" }],
      reward: { gold: 182, xp: 20, item: 'elixir', count: 1 },
    },
    {
      id: 'lune.bread', town: 'lune.wild', giver: 'lune.folk-marguerite', name: "Le croissant du matin",
      offer: ["Marguerite pétrit. Il y a de la farine jusque sur les étoiles, et elle ne sait plus lesquelles sont à elle.", "Les gens ne savent plus quand se lever. Il n'y a plus de matin. Mais j'ai remarqué une chose : quand ça sent le pain, ils se lèvent quand même. Donc le matin, c'est moi.", "Seulement, ma levure ne monte plus. Elle ne voit pas où est le haut. Il me faut quatre miettes d'étoile, pour lui montrer."],
      reminder: "Quatre Miettes d'étoile : on en trouve au bout des petits chemins, et les créatures en portent.",
      complete: ["La pâte hésite, puis elle se souvient. Elle monte. Elle soulève le torchon, le couvercle, et un peu Marguerite.", "Une heure après, cela sent le croissant jusqu'à la Voie lactée. Des volets s'ouvrent. Quelqu'un bâille. Quelqu'un dit : \"Bonjour.\"", "\"Et voilà\", dit Marguerite. \"Il est sept heures.\""],
      after: "Marguerite fait sept heures tous les jours. Une fois, elle a dormi, et on a eu un mercredi de vingt-six heures. On n'a rien dit. On en a profité.",
      needs: [{ kind: 'item', item: 'lune.material', count: 4, take: true, label: "Quatre Miettes d'étoile" }],
      reward: { gold: 230, xp: 20 },
    },
  ],
};
