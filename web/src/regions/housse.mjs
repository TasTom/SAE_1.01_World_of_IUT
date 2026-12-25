// Le Pays pour plus tard: the seventh region of the land without a name. A dressmaker sewed a
// yellow dress for a ball, and waited for an evening fine enough to wear it. One night she said
// she would go the day there was nothing left to regret. Somebody very polite offered to keep
// everything until then. So everything is kept, under sheets and glass, brand new, for seven
// years: nothing wears out here, except the people.
// Pure data, no code. Every field is explained in docs/REGION_FORMAT.md. Check with
//   node tools/check-region.mjs housse
import lair from '../lairs/housse.mjs';
import lair2 from '../lairs/housse2.mjs';

export default {
  lair, lair2,
  land: 'third',
  story: { id: 'housse', name: "Le Pays pour plus tard", town: "Mise-de-Côté", theme: 'housse', rank: 25, keeperArt: 'mira', bossArt: 'colossus',
    places: ["Les Prés sous drap", "Le Verger qu'on garde", "L'Allée des lampions", "Le Parvis du bal"],
    keeper: "Mireille, mairesse de tous les jours", main: "Ce soir fera l'affaire", material: "Boule de naphtaline", relic: "Un ticket de bal tout neuf",
    weapon: "Fer à repasser de famille", armor: "Gilet de noces sous papier", boss: "La Grande Occasion", foes: ["Housse rôdeuse", "Porcelaine des grands jours", "Bouchon sous pression", "Soulier qui n'a pas servi"],
    intro: "Ne vous asseyez pas là, c'est pour les invités. Là non plus, c'est neuf. Voilà : debout, c'est très bien. Je suis la mairesse de tous les jours. La vraie mairesse, on la garde pour une grande occasion : elle est dans le placard de la mairie, sous une housse, et elle se porte très bien. Ici, tout est neuf. Les fauteuils, les assiettes, les souliers. Les enfants grandissent, évidemment. Les gens blanchissent. Mais pas une chaise n'a une rayure.",
    clue: "Au fond d'un tiroir, un petit carnet relié de jaune. Sur la première page : \"Pour quand il fera assez beau.\" Il en sort une voix de femme, un peu fatiguée, puis une autre, très polie. \"Pas avec ce temps. Pas avec la vaisselle. Le jour où tout sera assez beau, je mettrai la robe.\" \"Assez beau comment, madame ?\" Un long silence. \"Qu'il n'y ait plus rien à regretter.\"",
    question: "Qu'a-t-elle demandé ?", options: ["Que la robe ne s'abîme jamais", "Qu'il n'y ait plus rien à regretter", "Que son mari attende toujours"], answer: 1,
    lore: ["Victorine est couturière. Un hiver, elle a cousu une robe jaune, la plus belle de sa vie, pour le bal de la salle des fêtes. Antonin, son mari, a ciré ses souliers. Le soir du bal, il a plu. Victorine a dit : \"Pas ce soir.\" Le samedi suivant, il y avait la lessive. Le suivant, c'étaient ses cheveux.",
      "Un soir, elle a dit : \"Le jour où tout sera assez beau.\" Quelqu'un, sur le perron, a ôté son chapeau. Il a demandé : assez beau comment ? Elle a voulu bien faire. Depuis sept ans, tout le pays garde tout pour ce jour-là : les fauteuils, la vaisselle, les cerfs-volants, le bon vin. Rien ne s'use. Sauf les gens."],
    stranger: "Un lampion jamais allumé", dilemma: "Il pend au milieu de l'allée, bien rond, bien plié. On l'a fabriqué pour une fête qui n'a pas eu lieu. Depuis sept ans, il attend qu'on l'allume. Il en a envie, on le sent. Mais quand il aura brûlé, il aura servi. \"Et après ?\" demande-t-il, d'une toute petite voix de papier.",
    choices: ["\"Après, on se souviendra de vous.\" (l'allumer)", "\"C'est à vous de choisir.\""], aftermath: ["Vous l'allumez. Il éclaire un banc, un chat, deux vieux qui passent. Il dit \"Oh\". Il brûle toute la soirée. Le lendemain, un enfant garde le fil de fer dans sa poche.", "Il réfléchit jusqu'au soir. Puis il dit : \"Maintenant.\" Personne n'avait d'allumette. Une vieille dame a couru en chercher une. Elle a couru. Elle n'avait pas couru depuis sept ans."],
    relief: "Asseyez-vous ! Non, vraiment, asseyez-vous, sur le bon fauteuil. Il y a des miettes dessus : c'est magnifique. La vraie mairesse est sortie de son placard, elle était un peu raide, elle a pris sa retraite aussitôt. Alors je reste. On a ouvert toutes les confitures le même jour, on a eu mal au ventre, et l'on recommencera." },

  // `drape`: the foe does not strike, it slips under a dust sheet. The next blow only pulls the
  // sheet off: spend a small one on it.
  habits: {
    foes: [['attack', 'drape', 'heavy', 'attack', 'attack'], ['attack', 'attack', 'drape', 'sunder', 'heavy'], ['gather', 'crush', 'attack', 'drape', 'attack'], ['heavy', 'attack', 'drape', 'bind', 'attack']],
    boss: ['attack', 'drape', 'heavy', 'attack', 'gather', 'crush', 'drape'],
  },

  look: {
    biome: {
      grass: [146, 188, 108], moss: [110, 150, 104], path: [236, 206, 160], paving: [214, 190, 168], rock: [166, 138, 132], wall: [234, 204, 178], soil: [150, 108, 88], wood: [168, 104, 72],
      water: [92, 160, 204], crystal: [250, 224, 170], glow: [255, 204, 130], metal: [170, 164, 172], wheat: [236, 196, 108], sand: [236, 208, 150],
      cloth1: [220, 74, 110], cloth2: [176, 112, 212], cloth3: [248, 152, 140], cloth4: [96, 166, 122], thread: [252, 240, 214], linen: [250, 240, 218], china: [250, 244, 234],
      leaf: [112, 164, 98], leaves: [[130, 174, 96], [214, 168, 80], [212, 110, 96]], trees: ['oak', 'ancient', 'birch'], far: ['oak', 'birch', 'ancient', 'bush'], low: 'bush', street: ['cottage', 'townhouse', 'cottage'],
      scatter: [['tuft', 0.04], ['flowers', 0.04], ['bush', 0.006]], air: 'dust', mist: 0.14,
      set: { cloth: { check: 6, ground: ['cloth3', 'cloth2'] }, things: [['shroud', -3.6, -6.8, { tall: 3, wide: 4.2 }], ['belljar', 4.2, -5.6, { tall: 3.2, wide: 2.6 }], ['dressform', -8.8, -5.6, { tall: 4, wide: 2.4 }], ['lanternpost', 8.6, -5.4, { tall: 4.4, wide: 2.6 }], ['dresser', 13, -9.2, { tall: 5.6, wide: 4.6 }], ['tissuebox', 0.8, -5.2, { tall: 2, wide: 2.4 }]] },
    },
    foes: [{ body: 'dustsheet', tall: 2.2, tint: '#e8dcc8', glow: '#ffd6a0' }, { body: 'teacup', tall: 1.8, tint: '#f4eee4', glow: '#a8d0ff' }, { body: 'cork', tall: 1.9, tint: '#c89a68', glow: '#ffe0a8' }, { body: 'shoe', tall: 1.7, tint: '#5a3040', glow: '#ffb070' }],
    boss: { body: 'occasion', tall: 4.8, tint: '#e8b84c', glow: '#fff2c0', light: [1.6, 1.3, 0.7], emitter: 'spark' },
  },

  bestiary: {
    foes: [
      ["Un drap qui couvrait le canapé des invités. Sept ans sans un invité : il s'est ennuyé. Il est parti se trouver quelque chose à couvrir, et il a la tête dure.", "Il se glisse sous lui-même au deuxième temps : un coup simple suffit à le découvrir. Gardez vos beaux coups pour le troisième, celui où il frappe lourd.", "Air"],
      ["La tasse à filet d'or, celle qu'on ne sort que pour monsieur le curé. Il n'est jamais venu. Elle a les nerfs à fleur de porcelaine.", "Elle se met sous housse au troisième temps. Découvrez-la d'un petit coup, puis mettez votre garde au quatrième : elle brise les armures.", "Eau"],
      ["On le gardait pour le mariage, la naissance, la retraite et le retour du cousin. Rien ne lui a paru assez grand. Il est plein à éclater.", "Il prend son élan au premier temps et part au second : cassez-le ou gardez. Sa housse vient au quatrième temps.", "Feu"],
      ["Cirée tous les matins, portée jamais. La paire est quelque part, sous papier. Ce soulier-là en a eu assez : il marche enfin, et il marche sur tout le monde.", "Il frappe lourd d'entrée. Il se couvre au troisième temps et coud au quatrième : jouez vos techniques avant.", "Terre"],
    ],
    boss: ["Le bal, les noces d'argent, la première communion et le retour du printemps, tous ensemble, sur un seul perron. Elle n'est pas méchante. Elle est exigeante. Elle n'a jamais trouvé un jour à sa taille.", "Elle se couvre au deuxième et au septième temps : un coup simple, et la housse tombe. Au cinquième, elle prend son élan : c'est le moment de la percer.", "\"Aujourd'hui fera l'affaire\""],
  },

  delve: {
    theme: { ground: 'linen', wall: 'cloth2', floor: 'cloth3', path: 'path', accent: 'gold', motif: 'crystal',
      names: ["Cave aux confitures", "Réserve de vaisselle", "Escalier sous drap", "Placard aux cadeaux", "Couloir des boîtes", "Chambre d'amis jamais dormie"] },
    altar: ["Un gâteau sous cloche, avec ses bougies. Aucune n'est entamée. Un petit mot : \"Pour ton anniversaire.\" Sans numéro.", "Un sachet de dragées, noué d'un ruban. Il n'a jamais été ouvert. Il sent encore un peu l'amande."],
    trap: ["Vous marchez sur une housse. Il y avait un fauteuil dessous. Vous vous excusez auprès des deux.", "Une pile d'assiettes du dimanche vacille. Vous la retenez de justesse, et vous restez un moment sans oser respirer."],
    echo: ["\"Essuyez vos pieds !\" dit une voix, très loin. Vous les essuyez. Personne ne vient voir.", "Quelque part, une boîte à musique joue trois notes et s'arrête. Elle attend qu'il fasse plus beau pour la quatrième."],
  },

  town: {
    ground: 'cloth3',
    halls: { floorColor: 'plank', wallColor: 'cloth3', accent: 'gold', litter: 'linen' },
    patches: [[13, 21, 9, 4, 'cloth2'], [50, 21, 10, 4, 'cloth2'], [24, 6, 6, 3.4, 'cloth2'], [57, 8, 5, 4, 'grass'], [40, 13, 7, 5, 'paving'], [6, 7, 6, 4, 'grass'], [33, 24, 8, 2.6, 'grass']],
    trees: [[3, 3, 'ancient'], [3, 21, 'oak'], [59, 3, 'birch'], [60, 21, 'oak'], [37, 3, 'ancient']],
    monuments: [
      { model: 'bandstand', blocks: [3, 2], wide: 4, tall: 3.6, even: true, at: [[40, 8]] },
      { model: 'shroud', blocks: [2, 1], wide: 3, tall: 2.2, even: true, at: [[24, 8], [57, 22]] },
      { model: 'lanternpost', wide: 2, tall: 3.2, even: true, at: [[9, 20], [46, 23]] },
      { model: 'belljar', wide: 1.8, tall: 2.4, even: true, at: [[56, 10], [16, 9]] },
      { model: 'dresser', blocks: [2, 1], wide: 3, tall: 3.2, even: true, at: [[10, 11], [36, 12]] },
      { model: 'tissuebox', blocks: [2, 1], wide: 2.6, tall: 1.6, even: true, at: [[24, 22], [4, 10]] },
    ],
    folk: [
      { name: "Victorine, couturière", art: 'mira', at: [18, 17], text: [
        "Victorine a des épingles piquées sur le revers, et une mèche blanche qu'elle remet sans cesse. Derrière elle, un mannequin porte une housse, et sous la housse, quelque chose de jaune.",
        "Ah non, pas aujourd'hui. Il fait un peu gris. Et puis il y a une facture sur la table, et le linge qui sèche, et mes cheveux. Un jour comme cela, il faudrait le gâcher ?",
        "Vous n'auriez pas vu un mot, sur le perron ? Quelqu'un de très poli. Il m'a dit qu'il garderait tout. Il le fait très bien."] },
      { name: "Germain, marchand de housses", art: 'orren', at: [54, 18], text: [
        "Germain se frotte les mains. Il porte une chemise neuve, encore pliée, avec ses épingles.",
        "Je vends des housses, des cloches à fromage et du papier de soie. Je n'ai jamais fait autant d'affaires. Je ne sais pas où je les mets : je garde tout.",
        "Mes propres souliers ? Dans la boîte. J'ai des sabots. Les sabots, ça ne se garde pas, on les use. C'est d'une liberté extraordinaire."] },
    ],
    inn: {
      notice: ["\"Auberge de la Chambre d'Amis. Draps repassés. Amis non fournis.\"", "Au menu : soupe du jour. Sous la ligne, au crayon : \"Le jour n'est pas encore venu.\"", "\"Les couverts en argent sont réservés. Aux autres : cuillères en bois, et de bon coeur.\""],
      keeper: { name: "Raymonde, aubergiste", text: ["Raymonde vous conduit au lit sans le défaire. Elle soulève un coin de la couverture, à regret.", "J'ai quarante draps brodés. Je dors sur un torchon. Je les regarde le soir, on dirait la neige.", "Ma grand-mère gardait la bonne confiture pour les grandes occasions. Elle est morte avec onze pots pleins. J'en ai gardé dix."] },
    },
    workshop: {
      notice: ["Des chemises repassées, pliées, épinglées, et aucune portée. Une odeur de fer chaud et de lavande.", "\"REPASSAGE SOIGNÉ. On ne rend pas avant une grande occasion.\" La date de reprise est laissée en blanc.", "Sur la table à repasser, une marque en forme de fer, très nette. Quelqu'un a oublié une fois, et n'a jamais oublié de nouveau."],
      keeper: { name: "Rose, repasseuse", text: ["Rose lisse un col avec le plat de la main, puis avec le fer, puis de la main à nouveau.", "Ici, un pli ne se défait pas. Une fois que c'est repassé, c'est repassé. Si j'en mets un de travers, il y reste sept ans.", "Trois boules de naphtaline dans la doublure, et les mites ne s'y risquent plus. Cela fait aussi reculer les coups de dents en général."],
        service: { kind: 'upgrade', stat: 'armor', amount: 4, item: 'housse.material', count: 3,
          label: "Faire amidonner sa tenue (+4 défense) / 3 Boules de naphtaline",
          hint: "Rose peut amidonner votre tenue, avec de la naphtaline dans la doublure.",
          done: "Rose repasse, repasse encore, et vous rend une tenue raide comme une planche de salut.",
          result: "Votre tenue se tient droite toute seule. Défense +4." } },
    },
    rumors: {
      done: "Depuis ce fameux soir, il y a des miettes partout. Des taches de vin sur la nappe. Une rayure sur la commode. On s'émerveille.",
      choices: ["Il y a un lampion, dans l'allée, qui a fini par brûler. On a ramassé le fil de fer. Il est sous cloche, pardon, dans ma poche.", "Le lampion a dit \"maintenant\" tout seul. J'ai pris sa phrase. Je la dis pour tout : au facteur, à la soupe."],
      errand: "Sous la mairie, il y a la cave où descendent les choses qu'on a trop gardées. Germain prétend qu'elle est pleine de beaux dimanches. Il n'ose pas vérifier.",
      finale: "Il a plu toute la soirée. Personne ne s'en est plaint. Il y a des gens qui sont restés dehors, exprès, pour mouiller leurs souliers.",
      usual: "Vous êtes là. C'est déjà une occasion. Pas une grande, mais enfin.",
    },
  },

  hamlet: {
    name: "Pas-Encore", subtitle: "On y arrive bientôt", size: [84, 32], ground: 'cloth3',
    cloth: { check: 7, ground: ['cloth3', 'cloth2'] },
    arrive: [42, 26], exit: [42, 29], camp: [47, 21],
    rest: "On vous prête le beau lit, sous sa housse. Vous dormez par-dessus, sur la housse, pour ne rien abîmer. Vous vous réveillez reposé, avec un pli en travers de la joue.",
    patches: [[42, 6, 5, 2.4, 'linen'], [8, 25, 5, 3, 'cloth2'], [76, 25, 5, 3, 'cloth2']],
    ways: [{ width: 1.3, points: [[42, 29], [42, 17]] }, { width: 1.7, points: [[5, 17], [79, 17]] }],
    houses: [[12, 9, 'LOGIS'], [30, 9, 'ÉPICERIE'], [58, 9, 'ARGENTERIE']],
    monuments: [
      { model: 'shoeshine', blocks: [2, 1], wide: 3, tall: 1.8, even: true, at: [[24, 25], [62, 25], [70, 13]] },
      { model: 'lanternpost', wide: 2.2, tall: 3.6, even: true, at: [[36, 24], [50, 24], [6, 13]] },
      { model: 'bandstand', blocks: [3, 2], wide: 4.2, tall: 3.8, even: true, at: [[74, 8]] },
      { model: 'belljar', wide: 1.8, tall: 2.4, even: true, at: [[19, 14], [66, 14]] },
      { model: 'shroud', blocks: [2, 1], wide: 3, tall: 2.2, even: true, at: [[44, 8], [12, 23]] },
      { model: 'dresser', blocks: [2, 1], wide: 2.8, tall: 3, even: true, at: [[25, 6], [52, 7]] },
      { model: 'tissuebox', blocks: [2, 1], wide: 2.6, tall: 1.6, even: true, at: [[33, 21], [54, 21]] },
    ],
    trees: [[3, 27, 'oak'], [79, 27, 'birch']],
    signs: [{ id: 'sign-counter', at: [45, 26], name: "Un tableau, tenu à la craie", text: ["\"Jours depuis le dernier beau jour : 2 556.\" Le chiffre est refait chaque matin, et chaque matin avec la même craie.", "Dans un coin, en tout petit, on a écrit : \"Il a fait beau le 14 mai.\" Et plus bas, d'une autre main : \"Il y avait des nuages à l'ouest.\""] }],
    folk: [
      { name: "Antonin, qui cire ses souliers", art: 'orren', at: [30, 19], text: [
        "Antonin a le bout des doigts noirs, les genoux raides et les souliers d'un jeune marié. Ils brillent. Il les frotte encore.",
        "Tous les matins à sept heures. Cirage, brosse, chiffon. Puis je les remets dans le papier. Elle dit qu'il ne faut pas les user avant.",
        "Je n'ai pas peur d'attendre. J'ai peur que mes jambes, elles, n'attendent pas. Ne le lui répétez pas, elle se ferait du souci."] },
      { name: "Lucie, leur fille", art: 'mira', at: [54, 19], text: [
        "Lucie a une alliance neuve, très brillante, et un alibi : elle n'a pas encore eu de mariage assez beau pour la porter.",
        "Mes parents sont les meilleurs gens du monde. Ma mère attend le beau jour, et mon père attend ma mère. Moi, j'attends qu'ils aient fini.",
        "Je me suis mariée à la mairie, en cinq minutes, avec une robe à carreaux. C'est le seul jour où le pays ne m'a rien repris. Parce que je n'ai pas demandé qu'il soit beau."] },
      { name: "Aimée, sept ans", art: 'bard', at: [20, 19], text: [
        "Aimée tient un cerf-volant encore dans son papier. Elle le serre sans oser le déplier.",
        "Il est pour mes sept ans. J'ai eu sept ans il y a un an. On m'a dit qu'il fallait du bon vent. Il y en a tous les jours.",
        "Mon grand-père m'a appris à cirer les souliers. Je le fais très bien. Il dit que c'est pour plus tard."] },
    ],
    rumors: {
      done: "Il paraît que la robe est toute froissée. Il paraît qu'elle a un accroc. Il paraît que Victorine le montre à qui veut.",
      lair: "Quelqu'un est entré dans la salle des fêtes, et il a feuilleté un carnet. Lucie est partie en courant, chez ses parents.",
      usual: "Pas encore, pas encore. Mais vous pouvez attendre ici. Il y a de la place debout.",
    },
    master: {
      notice: ["Une table couverte d'argenterie, chaque pièce sous son mouchoir. Une odeur de craie et de vinaigre.", "Au mur, des cuillères numérotées, qui n'ont jamais touché une soupe.", "\"On ne sort pas l'argenterie pour se battre. On la sort quand on a tout gardé pour ça.\""],
      keeper: { name: "Florent, astiqueur", text: ["Florent souffle sur une louche et se mire dedans. Il a l'air de s'approuver.", "Ce que l'on garde n'est pas perdu : cela attend. Une fiole que vous ne buvez pas, cela s'accumule dans le bras. Le jour venu, on frappe avec toute l'économie d'une vie.", "La meilleure argenterie est celle qui sort une fois, mais alors, tout entière."] },
    },
  },

  zone: {
    since: 10,
    onward: { at: [4, 100], land: [7, 100], to: 'savoir', name: "Vers un pays qui sait tout (niveaux 135 à 143)", after: { slain: ['housse.keep.foe'] } },
    size: [240, 176],
    entry: [5, 40],
    hamlet: [128, 98],
    parts: [
      { name: "Le Parvis du bal", levels: '134 à 135', box: [186, 110, 53, 65], ground: ['cloth3', 'cloth2', 'cloth3'], strokes: 5, growth: { kinds: ['ancient'], thickets: 0.04, lone: 0.006 } },
      { name: "L'Allée des lampions", levels: '131 à 134', box: [106, 1, 133, 174], ground: ['cloth3', 'moss', 'cloth2'], strokes: 7, growth: { kinds: ['birch', 'ancient', 'oak'], thickets: 0.11, lone: 0.015 } },
      { name: "Le Verger qu'on garde", levels: '129 à 131', box: [1, 88, 105, 87], ground: ['grass', 'moss', 'cloth3'], strokes: 6, growth: { kinds: ['oak', 'birch', 'oak'], thickets: 0.11, lone: 0.018 } },
      { name: "Les Prés sous drap", levels: '127 à 129', ground: ['grass', 'wheat', 'moss'], strokes: 7, growth: { kinds: ['oak', 'ancient', 'birch'], thickets: 0.08, lone: 0.012 } },
    ],

    channels: [{ width: 3, points: [[105, 1], [102, 26], [106, 50], [104, 80], [108, 110], [103, 140], [106, 175]] }],
    ponds: [[28, 16, 5], [70, 14, 6], [24, 70, 5], [86, 68, 4], [30, 135, 6], [86, 150, 5], [136, 28, 5], [180, 58, 6], [160, 142, 5], [222, 62, 6], [132, 110, 4]],
    fields: [[10, 6, 26, 10], [50, 54, 20, 12], [72, 138, 18, 9], [10, 92, 16, 10], [126, 68, 18, 8], [190, 12, 22, 12], [146, 154, 18, 10], [10, 154, 20, 12]],

    walls: [
      { box: [196, 124, 36, 34], floor: 'plank', gaps: [[208, 124, 12, 1]] },
    ],
    ridges: [
      { width: 1.3, height: 0.6, points: [[30, 58], [44, 62], [56, 60]] },
      { width: 1.3, height: 0.6, points: [[54, 24], [68, 30], [86, 28]] },
      { width: 1.3, height: 0.7, points: [[40, 126], [56, 130]] },
      { width: 1.4, height: 0.7, points: [[84, 120], [94, 124]] },
      { width: 1.4, height: 0.7, points: [[128, 90], [148, 92], [158, 88]] },
      { width: 1.4, height: 0.8, points: [[178, 90], [196, 94]] },
      { width: 1.4, height: 0.8, points: [[128, 128], [146, 132]] },
    ],

    ways: [
      { width: 1.8, points: [[2, 40], [20, 40], [48, 42], [72, 46], [96, 46], [106, 46], [126, 48], [150, 52], [172, 66], [190, 86], [204, 104], [214, 118], [214, 126]] },
      { width: 1.3, points: [[48, 42], [50, 64], [60, 84], [66, 100], [66, 112]] },
      { width: 1.2, points: [[20, 40], [20, 22], [36, 13]] },
      { width: 1.2, points: [[72, 46], [78, 24], [92, 10]] },
      { width: 1.2, points: [[96, 46], [92, 66], [80, 76], [60, 84]] },
      { width: 1.2, points: [[66, 112], [40, 108], [18, 118], [10, 136]] },
      { width: 1.2, points: [[66, 112], [82, 130], [68, 152], [44, 160]] },
      { width: 1.1, points: [[82, 130], [96, 156]] },
      { width: 1.3, points: [[126, 48], [130, 22], [146, 8]] },
      { width: 1.3, points: [[150, 52], [170, 36], [198, 30], [214, 40]] },
      { width: 1.2, points: [[170, 36], [184, 20]] },
      { width: 1.2, points: [[172, 66], [196, 68], [206, 82], [222, 82], [228, 96]] },
      { width: 1.3, points: [[150, 52], [134, 74], [128, 98], [136, 122], [156, 138], [170, 154]] },
      { width: 1.1, points: [[136, 122], [118, 138], [122, 164]] },
      { width: 1.1, points: [[190, 86], [168, 108], [166, 124]] },
      { width: 1.2, points: [[214, 128], [214, 152]] },
    ],

    monuments: [
      { model: 'lanternpost', wide: 2.4, tall: 4, even: true, at: [[14, 36], [40, 38], [64, 40], [92, 42], [130, 44], [158, 54], [184, 76], [206, 100]] },
      { model: 'bandstand', blocks: [4, 3], wide: 6, tall: 5.2, even: true, at: [[36, 30], [150, 30]] },
      { model: 'shroud', blocks: [3, 2], wide: 4.6, tall: 3.4, even: true, at: [[84, 84], [190, 140], [116, 30]] },
      { model: 'belljar', blocks: [2, 1], wide: 3.2, tall: 3.6, even: true, at: [[22, 82], [58, 150], [140, 100], [198, 46]] },
      { model: 'dresser', blocks: [3, 1], wide: 4, tall: 4.4, even: true, at: [[222, 132], [200, 132], [228, 148], [200, 154]] },
      { model: 'dressform', wide: 2, tall: 3.2, even: true, at: [[210, 134], [220, 144]] },
      { model: 'longtable', blocks: [4, 2], wide: 5.6, tall: 2.4, even: true, at: [[202, 144], [222, 154]] },
      { model: 'jarwall', blocks: [3, 1], wide: 4, tall: 3.2, spread: [6, 92, 94, 76, 18, 0.6] },
      { model: 'tissuebox', blocks: [2, 1], wide: 2.8, tall: 1.8, spread: [6, 6, 94, 78, 20, 0.65] },
      { model: 'shoeshine', blocks: [2, 1], wide: 3, tall: 1.8, spread: [112, 100, 70, 70, 14, 0.6] },
      { model: 'shroud', blocks: [2, 1], wide: 3, tall: 2.2, spread: [110, 6, 124, 100, 26, 0.55] },
    ],

    clearings: [[5, 40, 5], [128, 98, 4], [66, 112, 4], [106, 46, 5], [96, 46, 5], [126, 48, 5], [214, 142, 11], [214, 118, 5], [44, 158, 4]],

    places: {
      relic: [158, 160], resources: [[44, 156], [144, 10], [224, 92]], lore: [[164, 36], [10, 132]],
      puzzle: [96, 132], stranger: [142, 70], supplies: [94, 12], foes: [[90, 56], [142, 114]], boss: [214, 150],
    },

    creatures: [
      { foe: 0, glyph: 'shade', at: [[18, 46, 127], [30, 34, 127], [44, 46, 128], [58, 50, 128], [68, 33, 128], [82, 50, 129], [28, 24, 127]] },
      { foe: 1, glyph: 'shade', at: [[56, 96, 129], [40, 112, 129], [24, 122, 130], [76, 120, 130], [78, 142, 131], [56, 156, 131]] },
      { foe: 2, glyph: 'shade', at: [[130, 54, 131], [134, 34, 132], [160, 46, 132], [182, 32, 132], [184, 66, 133], [206, 70, 133], [132, 84, 132]] },
      { foe: 3, glyph: 'shade', at: [[136, 106, 133], [146, 132, 134], [160, 152, 134], [172, 100, 134], [186, 106, 134], [122, 150, 133]] },
    ],

    camps: [
      { id: 'camp-door', at: [10, 46], name: "Un feu sous une grille, pour ne pas roussir" },
      { id: 'camp-bridge', at: [98, 42], name: "Le réchaud de Perpétua" },
      { id: 'camp-square', at: [188, 120], name: "Les braises devant le parvis" },
    ],
    chests: [
      { id: 'chest-sundayshoes', at: [14, 10], name: "La boîte des souliers du dimanche", loot: { tonic: 2 }, gold: 158 },
      { id: 'chest-hatbox', at: [88, 10], name: "Un carton à chapeaux, jamais ouvert", loot: { elixir: 1 }, gold: 166 },
      { id: 'chest-jam', at: [14, 162], name: "Onze pots de confiture, et une clef", loot: { elixir: 1 }, gold: 174 },
      { id: 'chest-gift', at: [220, 36], name: "Un cadeau sous papier, sans carte", loot: { tonic: 2 }, gold: 150 },
      { id: 'chest-silver', at: [228, 100], name: "La ménagère en argent", loot: { elixir: 1 }, gold: 182 },
      { id: 'chest-bottle', at: [124, 168], name: "Une bonne bouteille, sous la paille", loot: { elixir: 1 }, gold: 190 },
    ],
    signs: [
      { id: 'sign-door', at: [9, 37], name: "Une pancarte, à l'entrée", text: ["\"ICI, ON ESSUIE SES PIEDS.\" En dessous, un paillasson sous verre.", "En dessous encore, au crayon : \"Essuyez-les tout de même. On ne sait jamais.\""] },
      { id: 'back-swing', at: [50, 34], name: "Une balançoire sous housse", text: ["La housse est tendue, bien nouée, avec des agrafes en bois. On devine les deux cordes, la planche.", "Dessous, une petite paire de sandales, posée là. Elles seraient trop petites maintenant. Elles sont comme neuves."] },
      { id: 'back-cake', at: [76, 36], name: "Un gâteau sous cloche", text: ["Sept bougies, plantées droit, jamais allumées. La crème n'a pas bougé. Elle brille sous le verre.", "Une étiquette : \"Pour Lucie, quand il fera beau.\" Sept ans ont été ajoutés à la main, un par un, puis rayés."] },
      { id: 'back-kite', at: [86, 58], name: "Un cerf-volant dans son papier", text: ["Il est rouge, on le voit par un coin du papier de soie. La ficelle est encore roulée en écheveau.", "Un garçon de vingt ans, la barbe au menton, passe et dit : \"C'est le mien.\" Il ne s'arrête pas."] },
      { id: 'sign-bridge', at: [98, 50], name: "Un pont sous housse", text: ["Le pont est là, tout entier, sous un grand drap. On distingue le garde-fou et la forme des pierres.", "\"RÉSERVÉ AU PASSAGE D'UNE MARIÉE.\" Il n'en est passé aucune depuis que Lucie s'est mariée à la mairie, par le côté."] },
      { id: 'mark-bench', at: [150, 98], name: "Un banc devant la salle des fêtes", text: ["Deux creux dans le bois, côte à côte : non, un seul. L'autre côté est lisse, verni, jamais touché.", "Sur le dossier, au couteau, un trait par soir. Des centaines de traits, serrés comme des cils."] },
      { id: 'mark-tins', at: [166, 118], name: "Une pile de boîtes de cirage", text: ["Vides, toutes. Bien lavées, empilées par année. Il y a quatre-vingt-quatre boîtes.", "Sur la dernière, une étiquette : \"Noir. Neuf.\" En dessous : \"Elle dit pas encore.\""] },
      { id: 'mark-calendar', at: [118, 68], name: "Un calendrier cloué à un arbre", text: ["Chaque case est cochée d'un petit trait, et barrée d'un mot : \"pas encore\", \"pas encore\", \"pas encore\".", "À la page de juin, une seule case est entourée, puis à moitié effacée. On devine : \"Elle a presque dit oui.\""] },
      { id: 'sign-threshold', at: [212, 120], name: "Un paillasson très digne", text: ["\"ICI, LE BAL.\" Il a été brossé ce matin. On n'y voit aucune trace de pas, depuis l'origine.", "Une plume posée au milieu. Elle n'a pas bougé. Le vent lui-même n'ose pas."] },
    ],
    people: [
      { id: 'folk-perpetua', at: [94, 50], name: "Perpétua, qui garde le pont", text: "Sept ans que je le garde sous son drap. Pas une goutte de pluie dessus. Personne non plus." },
      { id: 'folk-eugene', at: [36, 46], name: "Eugène, qui promène sa brouette", text: "Vide, la brouette. Elle est neuve, je ne vais tout de même pas la salir." },
      { id: 'folk-simone', at: [50, 108], name: "Octavie, qui a un verger", text: "Les pommes restent sur l'arbre, sans tomber, sans pourrir. Magnifiques. Je mange des pommes de terre." },
      { id: 'folk-pacome', at: [22, 108], name: "Pacôme, qui attend le printemps", text: "Mon manteau neuf est prêt. J'attends un printemps qui le mérite. En attendant, je grelotte très proprement." },
      { id: 'folk-jacqueline', at: [144, 46], name: "Jacqueline, qui a un colis", text: "Un cadeau de ma soeur. Il est si joliment emballé que je n'ose pas. Ma soeur n'est plus fâchée, elle est curieuse." },
      { id: 'folk-rene', at: [194, 74], name: "René, chansonnier", text: "J'ai écrit une chanson pour l'occasion. Je ne la chante pas, je la garde. Elle est très bonne, je vous assure." },
      { id: 'folk-yolande', at: [134, 120], name: "Yolande, qui range la nappe", text: "Ma nappe blanche. Jamais une tache. Jamais un repas non plus, sur cette nappe." },
      { id: 'folk-couple', at: [204, 148], name: "Victorine et Antonin, dansant", text: "Ils dansent mal. Il lui marche sur le pied. Elle a un accroc à l'ourlet. Ils n'ont rien à regretter.", after: { finished: ['housse.turn'] } },
      { id: 'folk-occasion', at: [208, 156], name: "La Grande Occasion, en petit", text: "Elle tient sur une étagère, sous une cloche, avec son étiquette : \"Ne pas déranger pour le moindre jour.\" Elle dort. Enfin.", after: { slain: ['housse.keep.foe'] } },
    ],
    lights: [[214, 138], [200, 146], [228, 146], [60, 44], [150, 46]],

    barrier: { id: 'ballsheet', y: 124, from: 208, to: 219, skin: 'sheet', name: "Une grande housse tendue", text: ["Elle pend devant le parvis, d'un mur à l'autre, sans un pli. Vous la soulevez. Il y en a une autre derrière.", "Elle n'est pas méchante. On lui a demandé de garder cela pour le beau jour. Elle aimerait bien savoir ce que veut dire beau. Au bout du chemin du sud, un carnet jaune a gardé les deux voix."] },
    passes: [{ id: 'bridge', x: 106, from: 40, to: 54, after: 'lair.boss', skin: 'sheet', name: "Le pont, sous son drap", text: ["Le drap est noué aux quatre coins. Impossible de le soulever : les noeuds ne veulent pas servir, ils veulent rester neufs.", "Il faudrait des ciseaux qui coupent, tout simplement, sans égard. La couturière devait en avoir."] }],
  },

  errands: [
    {
      id: 'housse.chapter1', chapter: 1, share: 'chapter', town: 'housse.town', giver: 'housse.town.folk0', name: "Tout est neuf",
      offer: ["Victorine retire une épingle, la pique, la retire. Elle ne vous regarde pas, elle regarde le mannequin.", "\"Vous qui marchez, allez voir si c'est partout comme ici. Une balançoire, à l'ouest, près du chemin. Un gâteau sous cloche, plus au nord. Et un cerf-volant dans son papier.\"", "\"Si c'est partout comme ici, ce n'est pas si grave, n'est-ce pas ? C'est du soin. Ma mère disait qu'on a les belles choses qu'on mérite.\""],
      reminder: "Trois choses gardées, dans les Prés sous drap : une balançoire sous housse, un gâteau sous cloche et un cerf-volant dans son papier.",
      complete: ["Vous racontez les sandales trop petites. Victorine pique son doigt. Elle ne dit pas aïe.", "Vous racontez les sept bougies, et le garçon à la barbe qui a dit \"c'est le mien\". Elle pose son ouvrage.", "\"Il avait six ans\", dit-elle. \"Il voulait le faire voler. Je lui ai dit : quand le vent sera bon.\" Elle regarde par la fenêtre. Il fait du vent. Il en fait beaucoup. \"Il est très bon, là\", dit-elle. Et elle ne bouge pas."],
      after: "Victorine a mis un rideau à la fenêtre, pour ne plus voir le vent. Elle le soulève toutes les cinq minutes.",
      needs: [
        { kind: 'event', event: 'read:housse.back-swing', label: "Balançoire regardée" },
        { kind: 'event', event: 'read:housse.back-cake', label: "Gâteau regardé" },
        { kind: 'event', event: 'read:housse.back-kite', label: "Cerf-volant regardé" },
      ],
      reward: { gold: 252, xp: 20, item: 'tonic', count: 2 },
    },
    {
      id: 'housse.chapter2', chapter: 2, share: 'chapter', requires: ['housse.chapter1'], town: 'housse.wild', giver: 'housse.folk-perpetua', name: "Des ciseaux sans égard",
      offer: ["Perpétua tire sur le drap du pont. Le drap ne fait pas un pli.", "\"Le mien, de pont, je l'ai gardé si bien que personne ne traverse. Il faudrait des ciseaux de couturière, de ceux qui ont déjà coupé quelque chose pour de vrai.\"", "\"Victorine en avait. Ils sont au Grenier des housses, là où tout finit par être mis, au nord-ouest. Il paraît qu'il y a aussi une liste, là-haut. Elle l'a commencée le premier soir. Dites-moi ce qu'elle dit : on voudrait bien savoir ce qu'on attend.\""],
      reminder: "Le Grenier des housses s'ouvre au nord-ouest. Retrouver les ciseaux de Victorine et regarder sa liste.",
      complete: ["Perpétua coupe le drap d'un seul coup. Le tissu dit \"Oh !\" en tombant. Le pont apparaît, avec son beau parapet et une mousse toute jeune.", "\"Et la liste ?\" Vous la dites. Pas de pluie. Pas de facture. Pas de linge qui sèche. La liste fait trois pages. À la troisième ligne : \"Que maman soit là.\"", "Perpétua ne dit rien pendant longtemps. \"Sa maman est partie la troisième année\", dit-elle enfin. \"La ligne n'est pas barrée.\""],
      after: "Le pont est ouvert. Il a pris la pluie pour la première fois depuis sept ans. Il fume un peu.",
      needs: [{ kind: 'event', event: 'read:housse.lair.liste', label: "Liste de Victorine regardée" }, { kind: 'defeated', id: 'housse.lair.boss', label: "Malle au trousseau calmée" }],
      reward: { gold: 272, xp: 20, item: 'housse.material', count: 3 },
    },
    {
      id: 'housse.chapter3', chapter: 3, share: 'chapter', requires: ['housse.chapter2'], town: 'housse.hamlet', giver: 'housse.hamlet.folk0', name: "Sept ans de cirage",
      offer: ["Antonin frotte le même soulier. Il n'a plus de place où briller davantage.", "\"J'ai attendu en silence, pour ne pas la presser. J'ai seulement laissé des choses, ici et là. Un banc, devant la salle des fêtes. Mes boîtes vides. Et un calendrier.\"", "\"Allez voir s'ils sont encore là, voulez-vous. Si quelqu'un les a mis sous housse, je ne sais pas ce que je ferai.\""],
      reminder: "Trois traces d'Antonin, dans l'Allée des lampions : un banc, une pile de boîtes de cirage, et un calendrier cloué à un arbre.",
      complete: ["Vous dites le banc avec un seul creux. Les boîtes, quatre-vingt-quatre. La case de juin, à moitié effacée.", "Antonin remet le soulier dans le papier. \"Juin\", dit-il. \"Elle a mis la main sur la housse. Elle l'a soulevée de deux doigts. Puis elle a vu une tache au plafond.\"", "\"J'aurais dû l'emporter, comme ça, avec la tache.\" Il réfléchit. \"Elle m'aurait dit : pas comme ça. Elle avait raison. Elle a toujours raison. C'est le problème.\""],
      after: "Antonin a ciré ses souliers deux fois ce matin. Il pense qu'on n'en a jamais trop.",
      needs: [
        { kind: 'event', event: 'read:housse.mark-bench', label: "Banc regardé" },
        { kind: 'event', event: 'read:housse.mark-tins', label: "Boîtes comptées" },
        { kind: 'event', event: 'read:housse.mark-calendar', label: "Calendrier feuilleté" },
      ],
      reward: { gold: 292, xp: 20, item: 'elixir', count: 1 },
    },
    {
      id: 'housse.chapter4', chapter: 4, share: 'chapter', requires: ['housse.chapter3'], town: 'housse.hamlet', giver: 'housse.hamlet.folk1', name: "Le carnet de bal",
      offer: ["Lucie baisse la voix. Elle regarde si ses parents ne sont pas là. Ils ne sont pas là, évidemment : l'un cire, l'autre attend.", "\"Ma mère a pris un carnet de bal. Vous savez, avec les lignes : première danse, deuxième danse... Elle l'a rempli toute seule, le premier soir. Personne ne l'a jamais lu.\"", "\"Il est à la salle des fêtes, au sud, où le bal attend toujours. La salle ne s'ouvre qu'à ceux qui savent mettre une table. Lisez-le. Et calmez le Gâteau des sept ans : depuis tout ce temps, il est sur le point de s'écrouler.\""],
      reminder: "La Salle des fêtes s'ouvre dans l'Allée des lampions. Lire le carnet de bal de Victorine et calmer le Gâteau des sept ans.",
      complete: ["Vous dites le carnet. Vingt lignes, une par danse. Sur la première : \"Antonin.\" Sur la deuxième : \"Antonin.\" Sur la septième, la treizième, la vingtième : \"Antonin.\"", "Lucie s'assied sur une chaise neuve, sans regarder, et la chaise grince pour la première fois de sa vie.", "\"Il a ciré sept ans\", dit-elle. \"Elle a rempli son carnet. Et ils ne se sont rien dit.\" Elle se relève. \"Je vais le leur dire. Aux deux. En même temps. Sans prendre de gants.\""],
      after: "Lucie a parlé. Très fort. On l'a entendue jusqu'au pont. Depuis, Antonin ne cire plus. Il attend debout devant la porte de chez lui.",
      needs: [{ kind: 'event', event: 'read:housse.lair2.carnet', label: "Carnet de bal lu" }, { kind: 'defeated', id: 'housse.lair2.boss', label: "Gâteau des sept ans calmé" }],
      reward: { gold: 312, xp: 20, item: 'elixir', count: 2 },
    },
    {
      id: 'housse.turn', requires: ['housse.chapter4'], town: 'housse.town', giver: 'housse.town.folk0', name: "Ce soir fera l'affaire",
      offer: ["Victorine a les yeux rouges. Elle a découpé la housse du mannequin. La robe est là, jaune comme un jour de juin, et elle n'ose pas la toucher.", "\"Vingt fois Antonin\", dit-elle. \"Et il a ciré. Tout ce temps. Je croyais qu'il s'en moquait, il ne disait rien.\" Elle regarde la fenêtre : il pleuvine.", "\"Je mettrais bien la robe. Seulement, au parvis du bal, la Grande Occasion est assise. Tant qu'elle est là, aucun soir n'est à la taille. Allez la prier de se lever.\""],
      reminder: "La Grande Occasion est au Parvis du bal, au sud-est, derrière la grande housse tendue. Il faut la vaincre.",
      complete: ["Il pleut. Le col est de travers. Il y a une facture sur la table et le linge sèche à côté du poêle. Victorine regarde tout cela l'un après l'autre.", "\"Ça ira\", dit-elle. Elle le dit à la facture, à la pluie, à ses cheveux. Antonin se lève. Ses souliers grincent : ils sont tout neufs.", "Au troisième tour de la valse, elle marche sur sa robe. L'ourlet se déchire. Elle regarde l'accroc. Elle rit. C'est la première chose qu'elle use depuis sept ans."],
      after: "La robe jaune est suspendue à la fenêtre, avec son accroc, pas repassée. Victorine la remet quand il pleut.",
      needs: [{ kind: 'defeated', id: 'housse.keep.foe', label: "Grande Occasion reçue" }],
      reward: { gold: 282, xp: 20, item: 'elixir', count: 1 },
    },
    {
      id: 'housse.depths', town: 'housse.town', giver: 'housse.town.folk1', name: "Les dimanches en réserve",
      offer: ["Germain soulève une trappe derrière la mairie. Une odeur de lavande et de vieux papier en sort.", "\"Tout ce qu'on a trop gardé finit là-dessous. Il paraît qu'il y a des dimanches entiers, pliés, au fond.\"", "\"Allez voir s'ils sont encore bons. Un dimanche, ça ne se conserve pas indéfiniment. Je le dis en tant que marchand.\""],
      reminder: "Terminer une expédition dans les profondeurs de Mise-de-Côté.",
      complete: ["\"Alors, ils sont bons ?\" Vous dites qu'ils sentent un peu la naphtaline, mais que le soleil y est encore.", "Germain réfléchit longtemps. Il enlève ses sabots, met ses souliers de boîte, fait trois pas sur le pavé. Ils crissent.", "\"Je vais en prendre un\", dit-il. \"Un dimanche. Avant qu'il ne devienne trop beau.\""],
      after: "Germain marche en souliers vernis pour ouvrir sa boutique. Il a un peu mal aux pieds, et il en est fier.",
      needs: [{ kind: 'event', event: 'rift:housse', label: "Expédition de Mise-de-Côté terminée" }],
      reward: { gold: 240, xp: 20, item: 'housse.material', count: 2 },
    },
    {
      id: 'housse.sheets', town: 'housse.wild', giver: 'housse.folk-eugene', name: "Les housses qui rôdent",
      offer: ["Eugène pose la brouette, sans la laisser toucher le sol.", "\"Mes housses s'en vont. Trois ! La nuit. Elles ont pris l'habitude de couvrir n'importe quoi : les gens, les chats, ma belle-mère.\"", "\"Il y en a dans les Prés, à gauche et à droite du chemin. Pliez-les. Soigneusement, si vous y tenez. Mais fermement.\""],
      reminder: "Trois housses rôdeuses dans les Prés sous drap, le long du grand chemin.",
      complete: ["\"Elles sont pliées ?\" demande Eugène. Vous montrez les trois : au cordeau, avec leurs étiquettes.", "Il les serre contre lui. \"Je les aimais\", dit-il. \"Sur le canapé.\"", "Il réfléchit, puis il en étale une par terre, dans le pré. \"Pour les pique-niques\", dit-il. \"Au moins une qui servira.\""],
      after: "Eugène a pique-niqué. La housse a une tache de vin. Il ne la lave pas.",
      needs: [{ kind: 'slain', ids: ['housse.roam0-1', 'housse.roam0-2', 'housse.roam0-3'], label: "Housses pliées" }],
      reward: { gold: 226, xp: 20, item: 'tonic', count: 3 },
    },
    {
      id: 'housse.cups', town: 'housse.wild', giver: 'housse.folk-simone', name: "La porcelaine qui sort",
      offer: ["Octavie regarde son verger d'un air sombre.", "\"Des tasses. Grandes comme des veaux. Elles se promènent dans mes pommiers et elles font tinter leur cuillère avec un air de reproche.\"", "\"Il y en a trois dans le Verger, à l'ouest de Pas-Encore. Doucement, ce sont des pièces de famille.\""],
      reminder: "Trois porcelaines dans le Verger qu'on garde, à l'ouest et au sud de Pas-Encore.",
      complete: ["\"Il reste des morceaux ?\" Vous sortez un éclat, très joliment peint.", "Octavie le prend, le tourne, le met dans sa poche. \"On en fera une broche\", dit-elle. \"Qu'on portera tous les jours.\"", "Elle le dit. Elle en a l'air surprise."],
      after: "Octavie porte la broche tous les jours, même pour arracher les mauvaises herbes.",
      needs: [{ kind: 'slain', ids: ['housse.roam1-2', 'housse.roam1-3', 'housse.roam1-4'], label: "Porcelaines raisonnées" }],
      reward: { gold: 240, xp: 20, item: 'elixir', count: 1 },
    },
    {
      id: 'housse.hats', town: 'housse.wild', giver: 'housse.folk-jacqueline', name: "Un chapeau pour quand",
      offer: ["Jacqueline serre son colis contre son ventre.", "\"Ma soeur m'a envoyé un chapeau. Il est dans un carton, au bout du chemin du nord. Je n'ai pas voulu le prendre : on ne sait pas quoi faire d'un chapeau si beau.\"", "\"Si vous me le rapportez, je le mettrai pour aller chercher le pain. Je le jure. Devant vous.\""],
      reminder: "Le carton à chapeaux de Jacqueline est au nord des Prés sous drap, au bout du chemin.",
      complete: ["Elle ouvre le carton avec deux doigts, soulève le papier de soie, et le chapeau apparaît : immense, à plumes, absolument ridicule.", "Elle le met. Elle va chercher le pain. La boulangère pousse un cri.", "\"Voilà\", dit Jacqueline. \"Une occasion. Une grande. Avec du pain.\""],
      after: "Jacqueline met le chapeau pour arroser. Les fleurs en sont encore étonnées.",
      needs: [{ kind: 'looted', id: 'housse.chest-hatbox', label: "Carton retrouvé" }],
      reward: { gold: 234, xp: 20 },
    },
    {
      id: 'housse.moths', town: 'housse.wild', giver: 'housse.folk-yolande', name: "Une dernière fois sous papier",
      offer: ["Yolande lisse sa nappe du plat de la main.", "\"Je vais la sortir. Ce soir. Seulement, je voudrais dormir tranquille, après, sans que les mites la trouvent.\"", "\"Quatre boules de naphtaline. De la bonne. La dernière fois que je garde quelque chose, promis.\""],
      reminder: "Quatre Boules de naphtaline : on en trouve au bout des petits chemins, et les créatures en portent.",
      complete: ["Yolande pose les quatre boules dans l'armoire, aux quatre coins, très cérémonieusement, et ferme la porte.", "Puis elle étale la nappe sur la table, dehors, avec la soupe, le vin rouge et un énorme gâteau à la confiture.", "La tache vient à la deuxième bouchée. Elle pose la main dessus, ferme les yeux. \"Quelle belle tache\", dit-elle."],
      after: "La nappe de Yolande est la nappe la plus tachée du pays. Elle en est à sa quatrième confiture.",
      needs: [{ kind: 'item', item: 'housse.material', count: 4, take: true, label: "Quatre Boules de naphtaline" }],
      reward: { gold: 300, xp: 20 },
    },
  ],
};
