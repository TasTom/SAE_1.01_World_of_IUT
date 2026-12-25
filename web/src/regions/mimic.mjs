// Les À-Peu-Près: the first region of the land without a name, behind the hill of the
// first beach. The land has never seen anyone; it copies whatever it looks at. It folded
// itself in two to learn: the north is the south, seen from memory, with corrections.
// Pure data, no code. Every field is explained in docs/REGION_FORMAT.md. Check with
//   node tools/check-region.mjs mimic
import lair from '../lairs/mimic.mjs';
import lair2 from '../lairs/mimic2.mjs';

export default {
  lair, lair2,
  // Outside the Confins: neither their road, nor their count, nor their ending.
  land: 'third',
  story: { id: 'mimic', name: "Les À-Peu-Près", town: "Presque", theme: 'mimic', rank: 19, keeperArt: 'nelle', bossArt: 'sentinel',
    places: ["Les Portes en herbe", "La Pliure", "Le Presque-Pareil", "La Plage d'en face"],
    keeper: "Gaëtane, cartographe", main: "Quelqu'un comme vous", material: "Argile attentive", relic: "La première poignée",
    weapon: "Épée à deux poignées", armor: "Cuirasse faite de mémoire", boss: "Votre à-peu-près", foes: ["Presque-chien", "Fausse porte", "Nuage tombé", "Escalier égaré"],
    intro: "Je suis venue faire la carte. Le premier soir, j'ai renversé mon café dessus. Le lendemain, il y avait un lac, et il sentait le café. Depuis, je dessine très proprement. Cette terre n'avait jamais vu personne. Alors elle regarde, et elle recopie : les portes, les chiens, les gens. Et vous. Vous êtes passé ce matin. Vous m'avez dit au revoir. Vous n'étiez pas encore arrivé.",
    clue: "Une porte se ferme toujours sur la fin d'une phrase. La terre écoutait derrière. Elle connaît tous les départs, et aucune arrivée.",
    question: "Quel mot n'a-t-elle jamais entendu ?", options: ["\"Merci\"", "\"Bonjour\"", "\"Au revoir\""], answer: 1,
    lore: ["Elle a été seule très longtemps, sans savoir que cela avait un nom. Puis une barque est venue. Quelqu'un en est descendu, très poli. Il a regardé la colline. Il a dit : \"Tiens.\" Il a fait onze pas, et il est reparti.",
      "Avant de remonter dans la barque, il s'est retourné. Il a dit : \"À bientôt.\" C'est ce qu'on dit. La terre ne savait pas que c'était seulement ce qu'on dit. Elle a tout préparé."],
    stranger: "Une ombre sans personne", dilemma: "La terre a réussi une ombre. Très nette, très bien coupée. Elle a oublié de mettre quelqu'un devant. L'ombre voudrait savoir s'il faut attendre qu'on vienne la remplir, ou si elle peut y aller comme ça.",
    choices: ["Attendre quelqu'un", "Y aller comme ça"], aftermath: ["Elle s'est couchée au pied d'un arbre qui n'en avait pas. Depuis, ils ont l'air de se connaître.", "Elle voyage. Les gens se retournent pour chercher qui la porte. Elle trouve cela très drôle."],
    relief: "Les maisons poussent la nuit. Le matin, on les remet dans le bon sens. Deux habitants sur trois ont été inventés la semaine dernière. Ils vous disent au revoir en arrivant, avec beaucoup de gentillesse." },

  // `copy`: the creature does what the traveller did the turn before.
  habits: {
    foes: [['attack', 'copy', 'attack'], ['attack', 'copy', 'sunder', 'copy'], ['drain', 'copy', 'attack', 'copy'], ['attack', 'copy', 'heavy']],
    boss: ['attack', 'copy', 'sunder', 'copy', 'heavy', 'copy'],
  },

  look: {
    biome: {
      grass: [126, 184, 152], moss: [106, 164, 146], path: [234, 186, 158], paving: [214, 200, 198], rock: [184, 160, 180], wall: [240, 224, 208], soil: [206, 154, 132], wood: [178, 124, 106],
      water: [74, 140, 184], crystal: [240, 160, 196], glow: [255, 224, 160], metal: [204, 208, 224], wheat: [240, 206, 124], sand: [240, 218, 178],
      cloth1: [232, 134, 118], cloth2: [104, 146, 204], cloth3: [132, 196, 164], cloth4: [242, 202, 120], thread: [250, 240, 226], linen: [246, 236, 220], china: [236, 238, 248],
      leaf: [240, 150, 138], leaves: [[240, 146, 134], [248, 180, 128], [206, 138, 190]], trees: ['oak', 'willow', 'oak'], far: ['oak', 'willow', 'oak', 'rock'], low: 'bush', street: ['cottage', 'townhouse', 'cottage'],
      scatter: [['tuft', 0.05], ['flowers', 0.012], ['rubble', 0.006]], air: 'dust', mist: 0.1,
      set: { cloth: { strokes: 4, ground: ['grass', 'moss', 'cloth3'] }, things: [['straydoor', -8.2, -6, { tall: 3.6, wide: 2, paint: 'cloth1' }], ['petalmill', -4.6, -7.2, { tall: 6, wide: 4 }], ['lampflower', -1.6, -5.6, { tall: 4 }], ['upturned', 3.2, -7, { tall: 4.6, wide: 4.4 }], ['straydoor', 6.6, -5.6, { tall: 2.6, wide: 1.4, paint: 'cloth2' }], ['nostairs', 9.8, -6.6, { tall: 4.4, wide: 3 }]] },
    },
    foes: [{ body: 'neardog', tall: 1.7, tint: '#f0a888', glow: '#fff4c8' }, { body: 'falsedoor', tall: 2.4, tint: '#5a90d8', glow: '#ffe8a0' }, { body: 'fallencloud', tall: 1.8, tint: '#e8ecff', glow: '#ffb0c8' }, { body: 'straystairs', tall: 2, tint: '#e0a878', glow: '#c8fff0' }],
    // Seen in the fight and on the land, it wears what the traveller wears: gfx/actors.mjs.
    boss: { human: { variant: 'original', hood: false, cape: true, colors: ['#f0c0a0', '#c89080', '#b08070', '#f4e4d0', '#8898a8', '#80b8a0', '#f0b0a0', '#ffe0a0'] }, tall: 4.2, glow: '#fff0c0', light: [1.8, 1.5, 1.1], emitter: 'spark' },
  },

  bestiary: {
    foes: [
      ["Cinq pattes, deux queues, pas de nez. Il rapporte le bâton, l'arbre, et la clôture.", "Au deuxième temps, il fait ce que vous venez de faire. Frappez simplement avant, et il frappera simplement.", "Eau"],
      ["On l'ouvre, et il y a l'herbe, de l'autre côté. C'est bien ce qui l'ennuie.", "Elle copie un temps sur deux. Une garde juste avant, et elle perd son tour à se réparer.", "Air"],
      ["La terre a fait un nuage. Personne ne lui avait dit que cela se tient en l'air.", "Il boit l'aura, puis il vous imite. Une technique jouée au mauvais moment vous revient en coup lourd.", "Feu"],
      ["Il cherche un étage. Il en a essayé plusieurs. Aucun ne voulait de lui.", "Il copie, puis il s'effondre de tout son haut : gardez au troisième temps.", "Eau"],
    ],
    boss: ["Il a vos bottes, votre manteau, et la petite cicatrice que vous croyiez cachée. Il tient tout de la mauvaise main.", "Un temps sur deux, il fait ce que vous venez de faire. Une technique lui apprend le coup lourd ; une garde lui apprend à se soigner.", "Qu'on lui dise bonjour"],
  },

  delve: {
    theme: { ground: 'moss', wall: 'rock', floor: 'plank', path: 'path', accent: 'gold', motif: 'root',
      names: ["Cave d'après nature", "Couloir recommencé", "Chambre sans lit", "Le même couloir", "Salle des pas perdus et retrouvés", "Dessous du dessous"] },
    altar: ["Une table, une chaise, un bol. La terre a vu quelqu'un manger, un jour. Le bol est plein de cailloux, bien lavés.", "Une pierre levée imite un autel. Elle imite aussi la mousse, le lézard, et votre air surpris."],
    trap: ["Ce plancher est dessiné. Très bien dessiné. On ne marche pas sur un dessin.", "Une marche de trop, au milieu d'un couloir plat. Elle voulait essayer."],
    echo: ["Votre voix revient. Elle a gardé la question, et changé la fin.", "Plus bas, quelqu'un tousse exactement comme vous."],
  },

  town: {
    ground: 'cloth3',
    halls: { floorColor: 'plank', wallColor: 'cloth4', accent: 'gold', litter: 'linen' },
    patches: [[14, 20, 9, 4, 'grass'], [49, 21, 10, 4, 'grass'], [24, 6, 6, 3.4, 'cloth4'], [57, 8, 5, 4, 'moss']],
    trees: [[3, 3, 'oak'], [3, 21, 'willow'], [59, 3, 'oak'], [60, 21, 'oak'], [37, 3, 'willow']],
    monuments: [
      { model: 'straydoor', paint: 'cloth1', wide: 1.2, tall: 2.2, even: true, at: [[24, 9], [57, 22]] },
      { model: 'straydoor', paint: 'cloth2', wide: 1, tall: 1.6, even: true, at: [[42, 8], [13, 23]] },
      { model: 'upturned', blocks: [3, 2], wide: 3, tall: 3.2, even: true, at: [[47, 23]] },
      { model: 'lampflower', wide: 1, tall: 3, even: true, at: [[40, 10], [7, 20], [19, 11]] },
      { model: 'nostairs', blocks: [2, 1], wide: 2, tall: 2.6, even: true, at: [[58, 11]] },
      { model: 'bench', wide: 2, tall: 1, blocks: [2, 1], at: [[24, 22], [4, 10]] },
    ],
    folk: [
      { name: "Aurevoir, née mardi", art: 'mira', at: [18, 17], text: [
        "\"Au revoir !\" dit la dame en vous voyant arriver. Elle agite la main. Elle est ravie.",
        "On m'a dit que ça se disait quand on voit quelqu'un. J'ai bien vu que ça les faisait partir. Je m'entraîne.",
        "Mercredi dernier, un monsieur est resté tout l'après-midi. Il était coincé dans une porte, mais il est resté."] },
      { name: "Maurin, menuisier débordé", art: 'orren', at: [54, 18], text: [
        "Maurin porte une porte sous chaque bras. Une troisième le suit, à petits pas.",
        "Il en pousse douze par nuit. Sans maison. Je les rabote, je leur mets une poignée, et je leur dis d'attendre.",
        "Le plus dur, ce n'est pas les gonds. C'est quand elles me demandent sur quoi elles donnent."] },
    ],
    inn: {
      notice: ["Les lits sont au plafond. La terre a vu une chambre, une fois, par un miroir.", "\"On vous attache. C'est compris dans le prix.\"", "Une armoire peinte sur le mur. Quelqu'un a peint aussi le manteau, et un trou dans le manteau."],
      keeper: { name: "Radegonde, aubergiste à l'envers", text: ["Radegonde vous tend la clé, la reprend, et vous donne la porte.", "J'ai rouvert l'auberge que j'avais avant la mer. Enfin, c'est la terre qui l'a rouverte. Elle a mis la cave au grenier. J'aime mieux, finalement.", "Le matin, laissez le lit défait. Si on le fait, elle croit qu'il faut défaire les autres."] },
    },
    workshop: {
      notice: ["Vingt marteaux au mur. Dix-neuf sont en mousse. C'est écrit nulle part.", "\"Une copie n'est pas un faux. Un faux, ça le fait exprès.\"", "Une enclume molle garde la forme du dernier coude qui s'y est posé."],
      keeper: { name: "Quitterie, qui rabote", text: ["Quitterie regarde votre arme, puis dehors, puis votre arme.", "Il y a la même qui pousse derrière l'atelier. Moins droite. Plus contente.", "Trois argiles, et je vous remodèle un peu la main. Ça ne fait pas mal. Ça fait bizarre."],
        service: { kind: 'upgrade', stat: 'attack', amount: 4, item: 'mimic.material', count: 3,
          label: "Remodeler votre prise (+4 attaque) / 3 Argile attentive",
          hint: "Quitterie peut mouler l'argile sur votre poing : elle retient les bons gestes, et oublie les autres.",
          done: "Quitterie serre votre main, longtemps, en connaisseuse. \"Elle sait. Ne lui apprenez plus rien.\"",
          result: "L'argile prend votre main, réfléchit, et la rend. Vous frappez dans le vide. Le vide recule. Attaque +4." } },
    },
    rumors: {
      done: "Ce matin, les arbres ont dit bonjour. Tous. Il y en a beaucoup. On a pris du retard.",
      choices: ["Il y a une ombre de plus, sous le grand saule. Elle a l'air d'y être depuis toujours. Elle est arrivée jeudi.", "Une ombre est passée, toute seule, très élégante. Elle a salué. J'ai salué. J'ai regardé derrière elle un bon moment."],
      errand: "Maurin a planté un montant de porte au milieu de la place. Les enfants vont se mesurer dessus. Il note tout.",
      finale: "L'aube est revenue de l'autre côté de la mer. Ici, la terre en a fait une aussi, pour ne pas être en reste. Elle est verte.",
      usual: "Si vous vous croisez, soyez poli. On ne sait jamais lequel des deux est pressé.",
    },
  },

  hamlet: {
    name: "Encore-Presque", subtitle: "Une copie de la copie, et fière de l'être", size: [60, 42], ground: 'cloth4',
    cloth: { strokes: 5, ground: ['cloth4', 'linen', 'sand'] },
    arrive: [53, 22], exit: [57, 22], camp: [31, 24],
    rest: "Un lit à trois oreillers, dont un pour les idées. On vous borde des quatre côtés, y compris celui de la tête.",
    patches: [[14, 31, 7, 4, 'cloth3'], [14, 31, 4, 2.2, 'water', true]],
    ways: [{ width: 1.3, points: [[57, 22], [44, 21], [30, 21], [16, 20], [6, 22]] }, { width: 1.1, points: [[30, 21], [29, 12]] }, { width: 1.1, points: [[30, 21], [32, 32], [42, 35]] }, { width: 1, points: [[44, 21], [45, 13]] }],
    houses: [[41, 8, 'LOGIS'], [25, 7, 'FOURNIL'], [43, 27, 'REMISE']],
    monuments: [
      { model: 'upturned', blocks: [5, 4], wide: 5, tall: 5.4, even: true, at: [[12, 11]] },
      { model: 'petalmill', blocks: [3, 3], wide: 5, tall: 7.4, even: true, at: [[50, 35]] },
      { model: 'lampflower', wide: 1, tall: 4.4, even: true, at: [[36, 16], [22, 26], [54, 15]] },
      { model: 'nostairs', blocks: [3, 2], wide: 3, tall: 4, even: true, at: [[21, 9]] },
      { model: 'wrongmoon', wide: 1.6, tall: 4.6, even: true, at: [[8, 26]] },
      { model: 'straydoor', paint: 'cloth2', wide: 1.4, tall: 2.6, even: true, at: [[24, 31], [38, 13], [40, 26]] },
      { model: 'bench', wide: 2, tall: 1, blocks: [2, 1], at: [[36, 24], [25, 24]] },
    ],
    trees: [[3, 4, 'oak'], [55, 5, 'willow'], [4, 36, 'oak'], [55, 38, 'oak'], [33, 5, 'willow']],
    signs: [{ id: 'sign-again', at: [48, 24], name: "Une pancarte refaite", text: ["\"Encore-Presque. Ici, rien n'est pareil, et c'est voulu.\"", "On a barré \"voulu\", et mis \"très bien comme ça\"."] }],
    folk: [
      { name: "L'autre Gaëtane, qui dessine d'avance", art: 'mira', at: [26, 18], text: [
        "Elle a les mêmes taches d'encre que Gaëtane, sur les autres doigts.",
        "Elle dessine ce qu'il y a. Moi, je dessine ce qu'il n'y a pas encore. Le lendemain, on compare. C'est moi qui ai raison.",
        "Je lui ai écrit une lettre. Je connaissais déjà la réponse. Je l'attends quand même."] },
      { name: "Monsieur Untel, copie de personne", art: 'orren', at: [40, 18], text: [
        "Monsieur Untel porte un chapeau qu'on n'a jamais vu ailleurs. Il vous laisse le temps de le remarquer.",
        "Ce jour-là, il n'était passé personne. Elle m'a fait quand même. On me demande : vous êtes la copie de qui ? Je dis : je suis un original. Ça me fait froid, le soir.",
        "En bas, elle garde ses essais. Tous. J'y suis allé voir s'il y en avait un autre comme moi. Non. J'ai été très fier, et puis je suis rentré vite."] },
      { name: "Bis, enfant numéro deux", art: 'bard', at: [20, 17], text: [
        "Bis compte ses doigts. Il en trouve onze. Il recompte. Il en trouve onze. Il hausse les épaules.",
        "Je m'appelle Bis parce que je suis le deuxième. Le premier, personne veut me dire ce qu'on en a fait.",
        "On l'a peut-être jeté. Moi je l'aurais pas jeté."] },
    ],
    rumors: {
      done: "On a dit bonjour à la colline, tous ensemble, ce matin. Elle a rougi. Si, si. Elle est restée rose jusqu'à midi.",
      lair: "Monsieur Untel est redescendu voir les essais. Il leur a mis à chacun un petit carton, avec un prénom.",
      usual: "On nous a ratés avec beaucoup d'application. Ça se sent. On est bien, dedans.",
    },
    master: {
      notice: ["Vingt épées, vingt fois la même. Chacune un peu mieux ratée que la précédente.", "\"La première fois, c'est un accident. La deuxième, c'est un style.\"", "Un miroir au mur. Il est tourné vers le mur. Il s'entraîne aussi."],
      keeper: { name: "Faustin, qui se trompe exprès", text: ["Faustin rate son geste, vous regarde, et le refait. À l'identique.", "On vous a appris à ne pas recommencer. Quel dommage. Un bon coup, on lui dit : encore.", "Je suis la copie d'un maître d'armes très connu. Il est venu me voir. Il a pris une leçon."] },
    },
  },

  zone: {
    since: 10,
    size: [200, 232],
    entry: [100, 227],
    back: [100, 230],
    hamlet: [22, 82],

    parts: [
      { name: "La Plage d'en face", levels: '86 à 87', box: [0, 0, 200, 36], ground: ['sand', 'linen'], strokes: 5, growth: { kinds: ['willow'], thickets: 0.04, lone: 0.004 } },
      { name: "Le Presque-Pareil", levels: '83 à 86', box: [0, 36, 200, 70], ground: ['cloth4', 'grass', 'cloth3'], strokes: 6, growth: { kinds: ['willow', 'oak'], thickets: 0.13, lone: 0.02 } },
      { name: "La Pliure", levels: '82 à 83', box: [0, 106, 200, 20], ground: ['linen', 'cloth3'], strokes: 3, growth: { kinds: ['willow'], thickets: 0.02, lone: 0.004 } },
      { name: "Les Portes en herbe", levels: '79 à 82', ground: ['grass', 'moss', 'cloth3'], strokes: 6, growth: { kinds: ['oak', 'willow', 'oak'], thickets: 0.13, lone: 0.02 } },
    ],

    // The fold: the land bent there, like a sheet of paper on wet paint. What lies on one
    // side was printed on the other: [x, y] in the south, about [x, 232 - y] in the north.
    channels: [{ width: 3.4, points: [[1, 116], [40, 114], [72, 118], [100, 116], [128, 118], [160, 114], [198, 116]] }],
    ponds: [[62, 208, 8], [134, 172, 7], [22, 172, 6], [184, 172, 6], [60, 26, 6], [140, 64, 7], [18, 58, 6], [186, 88, 6]],
    fields: [[112, 204, 24, 9], [66, 162, 16, 9], [66, 62, 16, 9]],

    walls: [{ box: [74, 5, 52, 28], floor: 'sand' }],
    ridges: [
      { width: 2, height: 0.7, points: [[8, 214], [22, 218], [40, 226]] },
      { width: 2, height: 0.7, points: [[192, 214], [178, 218], [160, 226]] },
      { width: 2, height: 0.7, points: [[8, 16], [24, 12], [44, 8]] },
      { width: 2, height: 0.7, points: [[192, 18], [176, 12], [156, 8]] },
    ],

    ways: [
      { width: 1.8, points: [[100, 230], [100, 208], [96, 190], [102, 172], [98, 150], [100, 134], [100, 116], [100, 100], [102, 82], [97, 60], [104, 44], [100, 33], [100, 14]] },
      { width: 1.3, points: [[96, 190], [70, 186], [44, 178], [36, 156], [52, 142], [76, 146], [98, 150]] },
      { width: 1.3, points: [[96, 190], [128, 192], [156, 184], [170, 166], [160, 154], [132, 148], [98, 150]] },
      { width: 1.1, points: [[36, 156], [18, 146]] },
      { width: 1.1, points: [[156, 184], [180, 198]] },
      { width: 1, points: [[44, 178], [24, 200]] },
      { width: 1.3, points: [[104, 44], [70, 46], [44, 54], [36, 76], [52, 92], [76, 86], [102, 82]] },
      { width: 1.3, points: [[104, 44], [130, 42], [156, 50], [172, 66], [172, 82], [160, 86], [132, 84], [102, 82]] },
      { width: 1.1, points: [[36, 76], [22, 82]] },
      { width: 1.1, points: [[156, 50], [182, 36]] },
      { width: 1.1, points: [[172, 66], [188, 64]] },
      { width: 1, points: [[44, 54], [24, 34]] },
      { width: 1, points: [[100, 126], [80, 128], [60, 130]] },
      { width: 1, points: [[100, 106], [80, 104], [60, 102]] },
    ],

    monuments: [
      { model: 'petalmill', blocks: [3, 3], wide: 6.4, tall: 10, even: true, at: [[86, 206], [86, 72], [120, 160]] },
      { model: 'upturned', blocks: [5, 4], wide: 5, tall: 5.4, spread: [8, 128, 184, 90, 40, 0.75] },
      { model: 'upturned', blocks: [5, 4], wide: 5, tall: 5.4, spread: [8, 38, 184, 66, 42, 0.7] },
      { model: 'straydoor', paint: 'cloth1', wide: 1.4, tall: 2.9, spread: [6, 128, 188, 98, 17, 0.6] },
      { model: 'straydoor', paint: 'cloth2', wide: 1.2, tall: 2.2, spread: [10, 132, 180, 92, 19, 0.55] },
      { model: 'straydoor', paint: 'cloth4', wide: 1.7, tall: 4.2, spread: [6, 38, 188, 66, 18, 0.55] },
      { model: 'lampflower', wide: 1, tall: 4.6, spread: [6, 8, 188, 214, 27, 0.55] },
      { model: 'nostairs', blocks: [3, 2], wide: 3.2, tall: 5, spread: [6, 38, 188, 66, 26, 0.6] },
      { model: 'nostairs', blocks: [2, 1], wide: 2.2, tall: 2.8, spread: [8, 130, 184, 88, 45, 0.6] },
      { model: 'wrongmoon', wide: 2, tall: 7, even: true, at: [[66, 112], [134, 112], [150, 28], [46, 24]] },
      { model: 'rockB', wide: 1.4, tall: 1, spread: [6, 6, 188, 218, 15, 0.35] },
      { model: 'straydoor', paint: 'cloth1', wide: 1.4, tall: 2.9, even: true, at: [[82, 13], [82, 23], [118, 13], [118, 23]] },
      { model: 'lampflower', wide: 1, tall: 4.6, even: true, at: [[92, 9], [108, 9]] },
    ],

    clearings: [[100, 16, 10], [100, 222, 6], [98, 150, 5], [102, 82, 5]],

    places: {
      relic: [182, 199], resources: [[24, 203], [134, 151], [44, 97]], lore: [[17, 144], [184, 34]],
      puzzle: [108, 106], stranger: [66, 150], supplies: [22, 32], foes: [[99, 180], [100, 68]], boss: [100, 15],
    },

    creatures: [
      { foe: 0, glyph: 'shade', at: [[104, 202, 79], [84, 192, 79], [60, 180, 80], [116, 188, 79], [146, 190, 80], [38, 166, 80], [96, 162, 80]] },
      { foe: 1, glyph: 'shade', at: [[168, 172, 81], [46, 145, 81], [84, 144, 81], [118, 146, 81], [146, 154, 82]] },
      { foe: 2, glyph: 'shade', at: [[98, 94, 83], [84, 88, 83], [62, 92, 84], [40, 66, 84], [118, 86, 84], [144, 82, 85]] },
      { foe: 3, glyph: 'shade', at: [[175, 74, 85], [146, 43, 85], [62, 50, 86], [118, 40, 86], [102, 52, 87], [168, 60, 87]] },
    ],

    camps: [
      { id: 'camp-paint', at: [92, 198], name: "Un feu bien imité" },
      { id: 'camp-fold', at: [92, 130], name: "Le feu de la Pliure" },
      { id: 'camp-again', at: [94, 78], name: "Le même feu, plus à gauche" },
    ],
    chests: [
      { id: 'chest-pocket', at: [66, 189], name: "Une poche sans manteau", loot: { tonic: 2 }, gold: 96 },
      { id: 'chest-drawer', at: [176, 160], name: "Un tiroir dans l'herbe", loot: { elixir: 1 }, gold: 104 },
      { id: 'chest-stick', at: [30, 192], name: "Quatre cents bâtons, bien rangés", loot: { tonic: 2 }, gold: 74 },
      { id: 'chest-square', at: [186, 40], name: "Un œuf carré", loot: { elixir: 1 }, gold: 112 },
      { id: 'chest-twin', at: [72, 42], name: "Le même tiroir, mieux ciré", loot: { elixir: 1 }, gold: 116 },
      { id: 'chest-boots', at: [90, 20], name: "Des bottes à votre taille", loot: { elixir: 1 }, gold: 124 },
    ],
    signs: [
      { id: 'sign-hill', at: [106, 220], name: "Un panneau qui pousse", text: ["Il fait déjà la taille d'un genou. On y lit \"PR\", et la suite viendra.", "Quelqu'un l'arrose. Il y a des traces de pas tout autour. Ce sont les vôtres."] },
      { id: 'step-1', at: [102, 194], name: "Des empreintes", text: ["Vos bottes. La même usure, au talon gauche. Vous posez le pied dedans : il rentre.", "Elles vont vers le nord. Vous n'y êtes jamais allé."] },
      { id: 'step-2', at: [52, 184], name: "D'autres empreintes", text: ["Ici, vous vous êtes assis. Puis relevé. Puis assis. Onze fois.", "Personne ne s'assied onze fois. Quelqu'un apprenait."] },
      { id: 'step-3', at: [162, 178], name: "Des empreintes très anciennes", text: ["Celles-là sont dures comme de la pierre. Étroites, soignées. Onze pas, tous tournés vers la mer.", "Toutes les autres empreintes du pays leur ressemblent un peu. Au bout, dans la roche, un doigt a gravé une lettre : K."] },
      { id: 'well', at: [30, 150], name: "Un puits", text: ["Un puits très convenable. Margelle, seau, corde. Il est profond de la hauteur d'une chaise.", "Au fond, la terre a dessiné de l'eau."] },
      { id: 'bench-two', at: [126, 189], name: "Un banc pour deux", text: ["Un banc, face à la colline. Deux places, un peu creusées.", "Personne ne s'est jamais assis dessus. Il a été fait creusé."] },
      { id: 'swing', at: [80, 142], name: "Une balançoire", text: ["Elle pend à la plus haute branche. Il faudrait être grand comme un clocher.", "Elle bouge un peu. Il n'y a pas de vent."] },
      { id: 'well-2', at: [30, 80], name: "Le même puits", text: ["La même margelle, le même seau. À l'intérieur, on a ajouté une échelle.", "Au cas où quelqu'un tomberait. Il y a aussi un coussin."] },
      { id: 'bench-three', at: [128, 46], name: "Le même banc, pour trois", text: ["Le même banc, face à la même colline. Trois places.", "La troisième est toute petite."] },
      { id: 'swing-2', at: [80, 90], name: "La même balançoire", text: ["Celle-ci est à la bonne hauteur. Elle a dû y penser longtemps.", "Sur la planche, la terre a poncé un angle. Le côté où l'on se fait mal."] },
      { id: 'sign-fold', at: [107, 126], name: "Le bord du pli", text: ["Le sol est froissé, comme une lettre qu'on a pliée trop vite. La couleur a coulé d'un côté sur l'autre.", "Le pont est barré par des portes. Elles claquent toutes en même temps, très loin l'une de l'autre."] },
      { id: 'sign-wall', at: [108, 38], name: "Un mur de portes fermées", text: ["Derrière, on entend la mer, et quelqu'un qui répète une phrase, doucement, avec votre voix.", "C'est \"au revoir\". Il l'essaie sur tous les tons."] },
    ],
    people: [
      { id: 'folk-gontrand', at: [94, 128], name: "Gontrand, qui tient le pli", text: "J'ai tenu un parapluie toute ma vie, dans le grand monde. Ici je tiens un pays. C'est le même geste, avec les genoux." },
      { id: 'folk-perrette', at: [106, 212], name: "Perrette, lanceuse de bâton", text: "J'en ai lancé un seul. Un. Il en est revenu quatre cents. J'ai peur de lancer autre chose." },
      { id: 'folk-toussaint', at: [92, 154], name: "Toussaint, potier de travers", text: "Mes pots penchent. Ceux de la terre penchent aussi, maintenant. On m'écrit pour me demander le secret. Le secret, c'est mon tour, il est bancal." },
      { id: 'folk-eudes', at: [134, 152], name: "Eudes, qui frappe avant d'entrer", text: "Ici, derrière chaque porte, il y a la suite de l'herbe. Je frappe quand même. Un jour on me répondra, et je n'aurai rien préparé." },
      { id: 'folk-ysoline', at: [110, 84], name: "Ysoline, qui cherche les erreurs", text: "Je suis venue corriger. J'avais une liste. Au bout de trois jours, j'ai mis la liste dans le mauvais sens, et elle est devenue très jolie." },
    ],
    lights: [],

    barrier: { id: 'greeting', y: 32, from: 90, to: 110, name: "Une porte qui n'ose pas", text: ["Elle est entrouverte. Elle se referme dès qu'on approche, puis se rouvre un peu, dans votre dos.", "Près de la Pliure, une pierre pose une question. Elle a l'air d'attendre la réponse depuis longtemps."] },
    // Towards the next region, once the one who does like us has said hello.
    onward: { at: [189, 64], land: [186, 64], to: 'lune', name: "Vers la nuit (niveaux 87 à 95)", after: { slain: ['mimic.keep.foe'] } },
    passes: [{ id: 'slam', y: 116, from: 90, to: 110, after: 'lair.boss', skin: 'doors', name: "Des portes qui claquent", text: ["Une rangée de portes, sur le pont. Elles claquent toutes ensemble. On ne passe pas entre deux courants d'air.", "Quelque chose claque plus fort qu'elles, à l'est : la Maison d'après-mémoire."] }],
  },

  errands: [
    {
      id: 'mimic.chapter1', chapter: 1, share: 'chapter', town: 'mimic.town', giver: 'mimic.town.folk0', name: "Vous êtes déjà passé",
      offer: ["\"Au revoir !\" dit Aurevoir. Puis elle fronce les sourcils, et elle vous touche le bras. \"Celui-là est plus chaud\", dit-elle.", "Vous êtes passé tout à l'heure. Vous m'avez dit au revoir. Vous le faisiez très bien, mieux que maintenant.", "Vous avez laissé des pas. Au nord, à l'ouest, à l'est. Allez voir. Moi, je ne peux pas quitter la place : si quelqu'un arrive, qui lui dira au revoir ?"],
      reminder: "Trois séries d'empreintes : sur la route du nord, sur celle de l'ouest, et sur celle de l'est.",
      complete: ["\"Onze pas vers la mer\", répète Aurevoir. \"C'est ce que font les gens, non ? Ils arrivent, et puis on voit leur dos.\"", "Elle réfléchit. \"Elle n'a jamais vu que des dos. Alors elle nous a appris le dos.\"", "\"Celui qui a vos bottes est passé de l'autre côté du pli. Gontrand garde le pont. Au revoir ! Pardon. C'est tout ce que j'ai.\""],
      after: "Aurevoir demande combien de temps vous restez. Elle ne savait pas que c'était une question.",
      needs: [
        { kind: 'event', event: 'read:mimic.step-1', label: "Empreintes du nord suivies" },
        { kind: 'event', event: 'read:mimic.step-2', label: "Empreintes de l'ouest suivies" },
        { kind: 'event', event: 'read:mimic.step-3', label: "Empreintes de l'est suivies" },
      ],
      reward: { gold: 170, xp: 20, item: 'tonic', count: 2 },
    },
    {
      id: 'mimic.chapter2', chapter: 2, share: 'chapter', requires: ['mimic.chapter1'], town: 'mimic.wild', giver: 'mimic.folk-gontrand', name: "Le courant d'air",
      offer: ["Gontrand tient un bout du pays dans chaque main. Il a les bras qui tremblent.", "Elle s'est pliée toute seule, en deux, comme on fait avec de la peinture fraîche. Pour s'entraîner. L'autre côté, c'est nous, à l'envers. Mais les portes claquent, et tant qu'elles claquent, on ne passe pas.", "Ça vient de la Maison d'après-mémoire, à l'est. Il y a une maison, dedans, qui essaie d'entrer dans la maison. Calmez-la, s'il vous plaît. J'ai le nez qui me gratte depuis dimanche."],
      reminder: "La Maison d'après-mémoire s'ouvre à l'est des Portes en herbe. Quelque chose y claque les portes.",
      complete: ["Les portes s'arrêtent, une par une. La dernière grince, et se tient tranquille.", "Gontrand lâche. Rien ne se déplie. Il regarde ses mains. Il se gratte le nez, longuement, les yeux fermés.", "\"Ça tient tout seul\", dit-il. \"Ça devait tenir tout seul depuis un moment.\" Puis : \"Au nord-ouest, il y a un village. C'est le nôtre. Vous verrez, il est mieux.\""],
      after: "Gontrand vient encore tenir le pli, le matin, une petite heure. Il dit que c'est pour la compagnie.",
      needs: [{ kind: 'defeated', id: 'mimic.lair.boss', label: "Maison dans la maison calmée" }],
      reward: { gold: 190, xp: 20, item: 'mimic.material', count: 3 },
    },
    {
      id: 'mimic.chapter3', chapter: 3, share: 'chapter', requires: ['mimic.chapter2'], town: 'mimic.hamlet', giver: 'mimic.hamlet.folk0', name: "Les trois erreurs",
      offer: ["L'autre Gaëtane pose deux cartes l'une sur l'autre, et les tient devant la bougie.", "Le sud, le nord. Elle s'est copiée elle-même, et il y a trois erreurs. Le puits, le banc, la balançoire. Mon double du sud dit que la terre ne sait pas recopier. Je voudrais être sûre.", "Allez les voir. Pas pour les corriger. Pour regarder ce qu'elle a changé."],
      reminder: "Trois copies à regarder, au nord du pli : le puits à l'est du hameau, le banc au nord-est, la balançoire à l'ouest de la grande route.",
      complete: ["Une échelle. Une petite place. Une balançoire à la bonne hauteur. L'autre Gaëtane écrit, puis elle ne peut plus, et elle pose le crayon.", "\"Ce ne sont pas des erreurs\", dit-elle. \"C'est la première fois qu'elle fait quelque chose qu'elle n'a pas vu.\"", "\"Celui qui a votre visage attend sur la plage, tout au nord. Avant d'y aller, demandez à Monsieur Untel de vous dire où elle range ses essais. Le premier de tous y est encore. Il parle.\""],
      after: "L'autre Gaëtane a envoyé ses deux cartes à Gaëtane, au sud, avec trois croix. La réponse est arrivée avant qu'elle ferme l'enveloppe.",
      needs: [
        { kind: 'event', event: 'read:mimic.well-2', label: "Puits du nord regardé" },
        { kind: 'event', event: 'read:mimic.bench-three', label: "Banc du nord regardé" },
        { kind: 'event', event: 'read:mimic.swing-2', label: "Balançoire du nord regardée" },
      ],
      reward: { gold: 210, xp: 20, item: 'elixir', count: 1 },
    },
    {
      id: 'mimic.chapter4', chapter: 4, share: 'chapter', requires: ['mimic.chapter3'], town: 'mimic.hamlet', giver: 'mimic.hamlet.folk1', name: "Le tout premier",
      offer: ["Monsieur Untel ôte son chapeau. Dessous, il y a le même, en plus petit.", "Elle ne jette rien. Tout est en bas : les soleils carrés, les chiens à une patte, les pommes. Et au fond, le premier bonhomme qu'elle a fait. Il a trois mille ans, il est très bien élevé, et il ne sait dire qu'une chose.", "La Réserve des essais, au nord-est du pli. Lisez sa page. Et soyez doux, si vous pouvez. Moi, je n'ai pas osé lui demander l'heure."],
      reminder: "La Réserve des essais s'ouvre au nord-est du pli. Une page y attend, et le Premier Essai.",
      complete: ["Vous dites ce qu'il a dit. Monsieur Untel tourne son chapeau dans ses mains.", "\"À bientôt\", répète-t-il. \"Quelqu'un lui a dit ça, en s'en allant, et elle l'a cru. Trois mille ans qu'elle prépare. Vous vous rendez compte ? Tout ça, les portes, les bancs, moi. C'était pour quand il reviendrait.\"", "\"L'autre vous est sur la plage. Il sait partir, il sait s'asseoir. Il lui manque un mot. On ne peut pas le lui apprendre, nous : on ne l'a jamais entendu non plus.\""],
      after: "Monsieur Untel s'est assis sur le banc à trois places. Il a pris la petite. Il dit qu'elle est à sa taille.",
      needs: [{ kind: 'event', event: 'read:mimic.lair2.page', label: "Page des essais lue" }, { kind: 'defeated', id: 'mimic.lair2.boss', label: "Premier Essai apaisé" }],
      reward: { gold: 230, xp: 20, item: 'elixir', count: 2 },
    },
    {
      id: 'mimic.depths', town: 'mimic.town', giver: 'mimic.town.folk0', name: "On frappe, dessous",
      offer: ["Aurevoir a l'oreille collée au sol. Elle vous fait signe de vous taire, puis de partir, puis de rester.", "Ça tape. Toc. Toc. Puis ça attend. Puis ça recommence. J'ai dit au revoir, très fort. Ça a arrêté. Et puis ça a repris, plus petit.", "Descendez voir qui c'est. Et si c'est quelqu'un, dites-lui... je ne sais pas ce qu'on dit."],
      reminder: "Terminer une expédition dans les profondeurs de Presque.",
      complete: ["\"C'est elle ? C'est la terre qui frappe ?\" Aurevoir s'assied par terre, d'un coup.", "Vous lui dites ce qu'on répond quand on frappe. Elle se penche, elle met ses mains autour de sa bouche : \"Entrez !\"", "Il ne se passe rien. Puis, entre deux pavés, il pousse une toute petite poignée."],
      after: "Aurevoir dit \"entrez\" à tout le monde. C'est un progrès. Elle garde \"au revoir\" pour le dimanche.",
      needs: [{ kind: 'event', event: 'rift:mimic', label: "Expédition de Presque terminée" }],
      reward: { gold: 160, xp: 20, item: 'mimic.material', count: 2 },
    },
    {
      id: 'mimic.dogs', town: 'mimic.wild', giver: 'mimic.folk-perrette', name: "Rapporte",
      offer: ["Perrette est assise sur un tas de bois plus haut qu'elle. Elle chuchote.", "Le presque-chien m'a rapporté le bâton. Puis un autre. Puis ma clôture. Hier, il m'a rapporté le facteur. Ils sont trois, maintenant, ils se relaient.", "Fatiguez-les un peu. Un bon coup, et ils font la sieste, je vous le jure. Je les ai vus : ils dorment en rond, avec toutes les pattes."],
      reminder: "Trois presque-chiens à fatiguer : un sur la route du nord, deux sur le chemin de l'ouest.",
      complete: ["\"Ils dorment ?\" Perrette descend de son tas. Elle a apporté trois couvertures. Elles ont l'air d'attendre depuis un moment.", "Elle en borde un. Il soupire. Une des deux queues remue. \"Bon\", dit-elle. \"Demain, on essaiera avec une balle.\""],
      after: "Il y a quatre cents balles. Perrette a appelé le premier chien Un, le deuxième Deux, et le troisième Assez.",
      needs: [{ kind: 'slain', ids: ['mimic.roam0-1', 'mimic.roam0-2', 'mimic.roam0-3'], label: "Presque-chiens fatigués" }],
      reward: { gold: 150, xp: 20, item: 'tonic', count: 3 },
    },
    {
      id: 'mimic.sticks', town: 'mimic.wild', giver: 'mimic.folk-toussaint', name: "Un tour bien bancal",
      offer: ["Toussaint fait tourner un pot. Le pot fait tourner Toussaint.", "Mon tour a une patte trop courte. C'est ce qui fait le style. Elle vient de casser, et maintenant il est droit. Regardez-moi ça. Un pot droit. J'ai honte.", "Il me faut un bâton. Un bon, un tordu. Il paraît qu'il y en a quatre cents, bien rangés, au sud-ouest."],
      reminder: "Les quatre cents bâtons sont rangés au sud-ouest des Portes en herbe, au bout du petit chemin.",
      complete: ["Toussaint cale le bâton. Le tour penche. Le pot penche. Toussaint penche, et il sourit.", "\"Voilà\", dit-il. \"Maintenant, je me reconnais.\""],
      after: "Toussaint a fait un pot pour la terre. Le lendemain, elle lui en a fait un. Ils penchent l'un vers l'autre.",
      needs: [{ kind: 'looted', id: 'mimic.chest-stick', label: "Bâton tordu trouvé" }],
      reward: { gold: 158, xp: 20 },
    },
    {
      id: 'mimic.doors', town: 'mimic.wild', giver: 'mimic.folk-eudes', name: "Toc, toc",
      offer: ["Eudes rajuste son col avant de vous parler. Il a un petit bouquet, un peu fatigué.", "Les fausses portes m'ont vu frapper. Alors elles frappent. Sur moi. Avec le battant. J'ai le nez comme une prune.", "Trois d'entre elles, à l'est et à l'ouest. Montrez-leur que ça fait mal. Elles ne le savent pas, je crois. Elles recommenceraient moins fort."],
      reminder: "Trois fausses portes à calmer : une à l'est, deux sur le chemin de l'ouest.",
      complete: ["Eudes frappe à la plus proche. Doucement. Il attend. Il change son bouquet de main.", "De l'autre côté, il n'y a que l'herbe. Mais l'herbe, tout bas, fait : toc, toc.", "\"On est deux à attendre qu'on ouvre\", dit-il, tout rouge. \"C'est déjà quelqu'un.\""],
      after: "Eudes a posé le bouquet devant la porte. Le lendemain, il y en avait un autre, à côté, avec les tiges en haut.",
      needs: [{ kind: 'slain', ids: ['mimic.roam1-1', 'mimic.roam1-2', 'mimic.roam1-3'], label: "Fausses portes calmées" }],
      reward: { gold: 172, xp: 20, item: 'elixir', count: 1 },
    },
    {
      id: 'mimic.list', town: 'mimic.wild', giver: 'mimic.folk-ysoline', name: "La liste des fautes",
      offer: ["Ysoline a un crayon rouge derrière l'oreille. Il est neuf.", "J'ai passé trente ans à corriger des copies. Des vraies, d'élèves. Je mettais du rouge partout. Je ne me rappelle pas un seul de leurs noms. Je me rappelle les fautes.", "Je voudrais faire une chose qui ne soit pas corrigée. Une petite. De travers. Apportez-moi quatre argiles, et ne me dites pas comment on fait."],
      reminder: "Quatre Argiles attentives : on en trouve au bout des petits chemins, et les créatures en portent.",
      complete: ["Ysoline malaxe longtemps. Cela ressemble à une poule, ou à un pardon.", "Elle prend le crayon rouge. Elle le regarde. Elle dessine, sur le ventre, un petit bonhomme qui sourit, comme on fait en haut d'une bonne copie.", "La poule se lève, éternue, et s'en va. Ysoline ne dit rien. Elle a de l'argile jusqu'aux coudes."],
      after: "Il y a onze poules, maintenant. Aucune n'est juste. Ysoline leur a donné les noms de ses élèves. Ils sont revenus un par un.",
      needs: [{ kind: 'item', item: 'mimic.material', count: 4, take: true, label: "Quatre Argiles attentives" }],
      reward: { gold: 220, xp: 20 },
    },
  ],
};
