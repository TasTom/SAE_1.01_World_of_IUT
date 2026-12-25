// Le Pays à reculons: the sixth region of the land without a name. Two brothers kept their
// mother's bakery, and fell out over a pinch of salt. One of them said a word too many, and at
// once: "I take it back." Somebody very polite asked which one; he was too ashamed to say.
// So everything is taken back, every night: bread, bridges, letters, and the steps of the
// brother who has been trying to come home for nine years.
// Pure data, no code. Every field is explained in docs/REGION_FORMAT.md. Check with
//   node tools/check-region.mjs rebours
import lair from '../lairs/rebours.mjs';
import lair2 from '../lairs/rebours2.mjs';

export default {
  lair, lair2,
  land: 'third',
  story: { id: 'rebours', name: "Le Pays à reculons", town: "Revenez-y", theme: 'rebours', rank: 24, keeperArt: 'mira', bossArt: 'colossus',
    places: ["Les Allers-retours", "Le Champ qui rentre", "La Rive d'en face", "Le Pas de la porte"],
    keeper: "Eugénie, maire sortante", main: "Pardon", material: "Fleur de sel", relic: "La moitié d'une brioche",
    weapon: "Rouleau de grand-mère", armor: "Tablier de fournil", boss: "Le Dernier Mot", foes: ["Boomerang rancunier", "Écrevisse à contresens", "Colis en retour", "Pain perdu"],
    intro: "Au revoir ! Entrez, entrez. Ici, on dit au revoir en arrivant : comme cela, c'est fait. Je suis la maire sortante. Je sors tous les soirs, et tous les matins, me revoilà. C'est le pays qui veut cela. On bâtit un mur, il se débâtit. On poste une lettre, elle revient. On marche vers un endroit, il s'éloigne. Alors on lui tourne le dos, et l'on y arrive très bien. Vous, par exemple, vous veniez d'où ? Eh bien, vous y êtes presque.",
    clue: "Un sac de farine vide pend à un clou. Quand on l'ouvre, il en sort une voix d'homme, et une autre, très polie. \"Je retire. Je retire ce que j'ai dit !\" \"Certainement. Quel mot, s'il vous plaît ?\" Il y a un long silence. On entend une porte qui bat. \"Tout\", dit la première voix. \"Reprenez tout.\"",
    question: "Qu'a-t-il demandé ?", options: ["Que son frère ait tort", "Que l'on reprenne ce qu'il avait dit", "Que la porte se referme"], answer: 1,
    lore: ["Gaston et Louis tenaient le fournil de leur mère, Suzette. Un dimanche, ils ont voulu refaire sa brioche. Sur la recette, il y avait une tache : \"une pincée de s...\" Gaston a dit que c'était du sel. Louis a dit que c'était du sucre. Il était trois heures du matin, ils avaient mal dormi, et ils avaient beaucoup de chagrin.",
      "À trois heures cinq, on ne parlait plus de brioche. À trois heures dix, Gaston a dit un mot de trop. Louis a mis sa casquette. La porte battait encore quand Gaston a crié : \"Je retire !\" Quelqu'un, dans la cour, a ôté son chapeau. Il a demandé quel mot. Gaston a eu honte. Il a dit : \"Tout.\" Alors, chaque nuit, tout est repris. Avec le plus grand soin."],
    stranger: "Un écho qui n'ose pas", dilemma: "Il vit au fond d'un ravin. Il a répété toute sa vie. Mais ici, les échos reviennent avant la voix, et il s'est retrouvé, un matin, à devoir parler le premier. Il ne sait pas quoi dire. \"... dire ?\" fait-il. Il a une petite phrase à lui, on le sent bien. Elle fait trembler les cailloux.",
    choices: ["\"Dis-la. Je répéterai.\"", "\"Je commence. Tu répondras ce que tu veux.\""], aftermath: ["Il a dit : \"Il fait beau.\" Vous avez répété : \"... fait beau.\" Il en est resté muet de bonheur. Depuis, il raconte sa journée aux promeneurs, et ce sont eux qui répètent la fin.", "Vous avez dit : \"Ça va ?\" Il a réfléchi longtemps. Il a répondu : \"Et vous ?\" C'est la première fois qu'un écho pose une question. On vient le voir de très loin."],
    relief: "Bonjour ! Ah, que c'est bon de le dire dans le bon sens. Les murs tiennent. On a reçu neuf ans de courrier d'un coup, le facteur du pays voisin a pleuré. Moi, j'ai fini par sortir pour de vrai : on m'a réélue le lendemain. Et le dimanche, il y a la queue jusqu'au pont. Il en part une fournée au sel et au sucre, et l'on ne dit plus jamais laquelle des deux pincées fait la différence." },

  // `rewind`: the foe does not strike, it takes the turn before back. Whoever lost life then
  // finds it again, on both sides; a guard keeps things as they are.
  habits: {
    foes: [['attack', 'heavy', 'rewind', 'attack', 'attack'], ['attack', 'rewind', 'sunder', 'attack', 'heavy'], ['attack', 'attack', 'rewind', 'venom', 'attack'], ['heavy', 'rewind', 'attack', 'gather', 'crush']],
    boss: ['attack', 'heavy', 'rewind', 'attack', 'gather', 'crush', 'rewind'],
  },

  look: {
    biome: {
      grass: [120, 182, 130], moss: [80, 156, 150], path: [246, 220, 168], paving: [226, 206, 176], rock: [170, 142, 130], wall: [236, 210, 172], soil: [150, 112, 86], wood: [180, 122, 78],
      water: [92, 164, 206], crystal: [250, 226, 168], glow: [255, 206, 120], metal: [168, 160, 168], wheat: [248, 206, 104], sand: [244, 212, 142],
      cloth1: [96, 164, 222], cloth2: [232, 112, 68], cloth3: [244, 164, 62], cloth4: [208, 74, 98], thread: [252, 240, 214], linen: [252, 232, 196], china: [250, 244, 232],
      leaf: [104, 166, 108], leaves: [[116, 178, 112], [206, 178, 92], [226, 142, 88]], trees: ['oak', 'birch', 'ancient'], far: ['oak', 'ancient', 'birch', 'bush'], low: 'bush', street: ['cottage', 'townhouse', 'cottage'],
      scatter: [['tuft', 0.05], ['flowers', 0.03], ['bush', 0.005]], air: 'leaves', mist: 0.18,
      set: { cloth: { check: 6, ground: ['cloth3', 'cloth2'] }, things: [['breadoven', -3.4, -7, { tall: 5, wide: 5.4 }], ['turnsign', 4.4, -5.6, { tall: 3.8, wide: 2.6 }], ['loafrack', -9, -5.6, { tall: 3.4, wide: 3.6 }], ['floursacks', 8.4, -5.4, { tall: 2.2, wide: 3 }], ['mailreturn', 1.4, -5, { tall: 2.8, wide: 1.8 }], ['unhouse', 13, -9.4, { tall: 7, wide: 6.4 }]] },
    },
    foes: [{ body: 'boomerang', tall: 1.9, tint: '#c8743c', glow: '#ffe0a0' }, { body: 'crayfish', tall: 1.7, tint: '#d84a3c', glow: '#ffd0a0' }, { body: 'parcel', tall: 2.1, tint: '#c89a60', glow: '#a8d8ff' }, { body: 'lostloaf', tall: 2.4, tint: '#d89848', glow: '#ffe8b0' }],
    boss: { body: 'lastword', tall: 4.8, tint: '#4a4458', glow: '#ff9a70', light: [1.3, 0.8, 0.6], emitter: 'spark' },
  },

  bestiary: {
    foes: [
      ["On l'a lancé très fort, un jour de colère, en espérant ne plus le revoir. Il est revenu. Depuis, il cherche qui c'était.", "Il frappe lourd au deuxième temps, et il reprend ce tour-là au troisième. Encaissez, vous retrouverez tout. Mais gardez vos beaux coups pour le troisième : ceux-là, il ne les reprend pas.", "Feu"],
      ["Une écrevisse a toujours marché à reculons. Ici, elle a cru que le pays entier se moquait d'elle. Elle pince par principe.", "Au deuxième temps, elle reprend le premier. Mettez-vous en garde, et votre premier coup restera donné.", "Air"],
      ["Parti il y a neuf ans, refusé, renvoyé, refusé encore. Il porte tellement de timbres qu'il ne voit plus la route. Dedans, quelque chose a mal tourné.", "Il reprend au troisième temps, puis il empoisonne. Frappez au troisième, et buvez au cinquième.", "Terre"],
      ["Un pain que l'on n'est jamais venu chercher. Il a durci. Il est parti trouver ses gens tout seul, et il s'est perdu. Il tape à toutes les portes, avec la tête.", "Il ouvre par un coup lourd, qu'il vous rend au temps suivant. Son élan part au quatrième : cassez-le au cinquième, car après, il ne reprend plus rien.", "Eau"],
    ],
    boss: ["Cinq mots, dits à trois heures dix. Chaque nuit, on les reprend ; chaque matin, ils ont grossi d'avoir été ravalés. Il se tient sur le pas de la porte. Il ne laisse passer personne : c'est lui qui conclut.", "Il reprend le coup lourd au troisième temps, et l'écrasement au septième. S'il vous écrase et que vous tenez debout, vous retrouverez tout. Mais ce que vous frappez juste avant, il le reprend aussi : visez le premier et le quatrième temps.", "\"Pardon\""],
  },

  delve: {
    theme: { ground: 'linen', wall: 'cloth2', floor: 'cloth3', path: 'path', accent: 'gold', motif: 'crystal',
      names: ["Cave du lendemain", "Salle d'où l'on vient", "Escalier qui remonte", "Entrée, par la sortie", "Couloir du retour", "Avant-dernière salle"] },
    altar: ["Un sablier, couché sur le côté. Le sable hésite. On a posé dessous un petit mot : \"Merci de ne pas m'aider.\"", "Deux bols, retournés l'un sur l'autre. Il y a encore un peu de chaleur entre les deux."],
    trap: ["Vous évitez la dalle. La dalle revient. Vous vous excusez, elle aussi.", "Une marche descend au moment où vous montez. Vous restez exactement à la même hauteur, avec beaucoup d'efforts."],
    echo: ["Vous entendez vos propres pas. Ils arrivent en face.", "\"Au revoir !\" dit quelqu'un, très content de vous voir."],
  },

  town: {
    ground: 'cloth3',
    halls: { floorColor: 'plank', wallColor: 'cloth3', accent: 'gold', litter: 'linen' },
    patches: [[13, 21, 9, 4, 'cloth2'], [50, 21, 10, 4, 'cloth2'], [24, 6, 6, 3.4, 'cloth2'], [57, 8, 5, 4, 'grass'], [40, 13, 7, 5, 'paving'], [6, 7, 6, 4, 'grass'], [33, 24, 8, 2.6, 'grass']],
    trees: [[3, 3, 'oak'], [3, 21, 'birch'], [59, 3, 'ancient'], [60, 21, 'oak'], [37, 3, 'birch']],
    monuments: [
      { model: 'bigbrioche', blocks: [2, 1], wide: 2.8, tall: 2.6, even: true, at: [[40, 8]] },
      { model: 'floursacks', blocks: [2, 1], wide: 2.6, tall: 1.8, even: true, at: [[24, 8], [57, 22]] },
      { model: 'turnsign', wide: 1.8, tall: 2.8, even: true, at: [[9, 20], [46, 23]] },
      { model: 'mailreturn', wide: 1.5, tall: 2.3, even: true, at: [[56, 10], [16, 9]] },
      { model: 'loafrack', blocks: [2, 1], wide: 2.6, tall: 2.4, even: true, at: [[10, 11], [36, 12]] },
      { model: 'bench', wide: 2, tall: 1, blocks: [2, 1], at: [[24, 22], [4, 10]] },
    ],
    folk: [
      { name: "Gaston, boulanger", art: 'orren', at: [18, 17], text: [
        "Gaston a de la farine jusque dans les sourcils, et des mains à porter un four. Il pétrit. Il regarde la porte. Il pétrit.",
        "J'enfourne à trois heures. À minuit, tout redevient du blé, et je recommence. On s'habitue. On fait un très bon pain, quand on l'a raté trois mille fois.",
        "Il y a une petite qui vient, le matin. Elle arrive de dos, comme tout le monde. Je ne connais que ses nattes. Elle prend une brioche, et elle dit bonjour en partant. Je lui garde la plus grosse. Je ne sais pas pourquoi."] },
      { name: "Yvette, factrice", art: 'mira', at: [54, 18], text: [
        "Yvette a une sacoche pleine le matin, et pleine le soir. C'est la même.",
        "Je distribue. Je rentre. Elles sont déjà là, sur la table, un peu essoufflées. Il y en a une que je porte depuis neuf ans. Je lui parle. Elle voit du pays.",
        "Le pire, ce n'est pas qu'elles reviennent. C'est que les gens m'entendent passer. Ils ouvrent, ils ont déjà la main tendue."] },
    ],
    inn: {
      notice: ["\"Auberge du Plat qui repasse. On paie en entrant, on a faim en sortant.\"", "La soupe est au menu depuis neuf ans. Tous les soirs, elle redevient des poireaux.", "Au-dessus du bar : \"Aujourd'hui, crédit. Demain, on verra si c'est hier.\""],
      keeper: { name: "Régis, aubergiste", text: ["Régis essuie un verre. Il le repose. Il est sale. Il le reprend sans rancune.", "Mes clients dorment très bien. Ils se réveillent la veille, un peu plus fatigués. Je ne compte pas la nuit : ce ne serait pas honnête.", "La viande, je n'y touche plus. Un soir, le rôti est reparti. Il a dit \"meuh\" dans l'escalier."] },
    },
    workshop: {
      notice: ["Des vestes pendent, à l'endroit, à l'envers, à l'endroit. Une pancarte : \"On retourne tout. Même les avis.\"", "Une pelote grossit toute seule sur l'établi. En face, un gilet rapetisse.", "\"PAS DE REPRISE SANS REPRISE.\" Quelqu'un a trouvé cela très drôle, et l'a encadré."],
      keeper: { name: "Josette, qui fait des reprises", text: ["Josette coud à toute vitesse. Derrière elle, le fil se découd, à la même vitesse. Ils sont à égalité depuis neuf ans.", "J'ai trouvé un truc : le point arrière. On avance de deux, on recule d'un. Le pays me reprend le un, il me laisse le deux. Il est très régulier.", "Trois fleurs de sel, dans la couture, et cela ne bouge plus. Le sel, cela conserve. Ma mère disait : les sentiments aussi. Mais elle parlait des anchois."],
        service: { kind: 'upgrade', stat: 'armor', amount: 4, item: 'rebours.material', count: 3,
          label: "Faire reprendre sa tenue au point arrière (+4 défense) / 3 Fleurs de sel",
          hint: "Josette peut reprendre votre tenue au point arrière, avec de la fleur de sel dans la couture.",
          done: "Josette tire sur la manche, de toutes ses forces. Rien ne vient. \"Tiens\", dit-elle. \"Cela tient.\" Elle s'assied un moment pour regarder.",
          result: "Votre tenue ne revient plus sur rien. Défense +4." } },
    },
    rumors: {
      done: "Hier, on était hier. Aujourd'hui, on est aujourd'hui. On n'en revient pas. Et justement : on n'en revient plus.",
      choices: ["Il y a un écho, dans le ravin, qui raconte sa journée. Il a des histoires un peu longues. On répète la fin pour l'encourager.", "L'écho du ravin m'a demandé si j'allais bien. Je n'ai pas su quoi répondre. J'y retourne demain, j'ai préparé quelque chose."],
      errand: "Sous la mairie, il y a la cave où descendent les bonnes odeurs, une fois reprises. Gaston n'ose pas y aller. Il a peur qu'il n'y en ait plus.",
      finale: "L'aube est arrivée, et elle est restée jusqu'à midi. D'habitude, elle repartait se coucher.",
      usual: "Au revoir ! Pardon : bonjour. Enfin, l'un des deux.",
    },
  },

  hamlet: {
    name: "Demi-Tour", subtitle: "On y arrive en s'en allant", size: [84, 32], ground: 'cloth3',
    cloth: { check: 7, ground: ['cloth3', 'cloth2'] },
    arrive: [42, 26], exit: [42, 29], camp: [47, 21],
    rest: "On vous prête un lit, les pieds sur l'oreiller. Vous vous réveillez un peu avant de vous être endormi, mais reposé.",
    patches: [[42, 6, 5, 2.4, 'linen'], [8, 25, 5, 3, 'cloth2'], [76, 25, 5, 3, 'cloth2']],
    ways: [{ width: 1.3, points: [[42, 29], [42, 17]] }, { width: 1.7, points: [[5, 17], [79, 17]] }],
    houses: [[12, 9, 'LOGIS'], [30, 9, 'ÉPICERIE'], [58, 9, 'CORDONNIER']],
    monuments: [
      { model: 'bootheap', blocks: [2, 1], wide: 3, tall: 2, even: true, at: [[24, 25], [62, 25], [70, 13]] },
      { model: 'turnsign', wide: 2, tall: 3.2, even: true, at: [[36, 24], [50, 24], [6, 13]] },
      { model: 'unhouse', blocks: [3, 2], wide: 4.6, tall: 4.6, even: true, at: [[74, 8]] },
      { model: 'mailreturn', wide: 1.6, tall: 2.5, even: true, at: [[19, 14], [66, 14]] },
      { model: 'floursacks', blocks: [2, 1], wide: 2.6, tall: 1.9, even: true, at: [[44, 8], [12, 23]] },
      { model: 'loafrack', blocks: [2, 1], wide: 2.6, tall: 2.4, even: true, at: [[25, 6], [52, 7]] },
      { model: 'bench', wide: 2, tall: 1, blocks: [2, 1], at: [[33, 21], [54, 21]] },
    ],
    trees: [[3, 27, 'birch'], [79, 27, 'oak']],
    signs: [{ id: 'sign-counter', at: [45, 26], name: "Un tableau, tenu à la craie", text: ["\"Louis, départ : six heures. Direction : chez lui. Retour : six heures du soir. Direction : ici.\"", "Il y a une ligne par jour. Le tableau fait le tour de la place, il monte sur un mur, et il continue sur le suivant. Tout en bas, d'une écriture d'enfant : \"Papa, tu marche dans le mauvai sens.\""] }],
    folk: [
      { name: "Louis, qui rentre chez lui", art: 'orren', at: [30, 19], text: [
        "Louis a une casquette pleine de farine. Elle a neuf ans, cette farine. Il ne l'a jamais secouée.",
        "Je me suis arrêté au premier virage. J'étais à cent pas de la porte. J'ai fait demi-tour, et la route m'a repris. Depuis, je marche tous les jours vers chez moi, et tous les soirs, je suis ici.",
        "Je sais bien comment il faut faire. Il faut lui tourner le dos. Tout le monde me le dit. Je lui ai tourné le dos une fois. Je ne le referai pas."] },
      { name: "Marthe, la tante", art: 'mira', at: [54, 19], text: [
        "Tante Marthe épluche des pommes. L'épluchure se recolle derrière le couteau. Elle a l'air de trouver cela reposant.",
        "Suzette était ma sœur. Elle a eu deux garçons, un four, et de la patience. À la fin, il ne restait que les garçons et le four.",
        "Du sel ou du sucre ! On m'a demandé mon avis. J'ai dit que je n'en savais rien. J'aurais dû dire n'importe quoi, mais très fort."] },
      { name: "Camille, huit ans, deux nattes", art: 'bard', at: [20, 19], text: [
        "Camille court. À reculons, sans regarder, en sautant par-dessus un banc. Elle est née ici, elle n'a jamais marché autrement.",
        "Moi, je vais au bourg tous les matins ! C'est facile, il suffit de s'en aller. Je prends une brioche. Le monsieur ne voit que mon dos. Moi, je ne vois que la rue.",
        "Papa la mange toujours en entier. Il dit : \"Trop de sel.\" Et il garde les miettes dans une boîte."] },
    ],
    rumors: {
      done: "Louis n'est pas rentré, hier soir. Enfin, si. Justement. Il est rentré chez lui. On a effacé le tableau, et l'on a gardé la dernière ligne.",
      lair: "Quelqu'un est allé dans la cuisine de Suzette, et il a mis les deux pincées. Marthe rit toute seule en épluchant ses pommes. Les épluchures tiennent.",
      usual: "Vous arrivez, ou vous partez ? C'est la même route. Tout dépend du côté où l'on a le nez.",
    },
    master: {
      notice: ["Une grande salle, avec un mur tout cabossé, et une marque au sol : \"SE TENIR LÀ. SE BAISSER.\"", "Au râtelier, des bâtons courbes. Sous chacun, une date de départ et une date de retour.", "\"On ne lance pas pour se débarrasser. On lance pour rattraper.\""],
      keeper: { name: "Zéphirin, lanceur", text: ["Zéphirin lance quelque chose par la fenêtre, sans regarder. Il vous serre la main. Il tend l'autre, et il le rattrape.", "Tout revient, ici. Les gens trouvent cela triste. Moi, j'en vis. Un coup qui revient, c'est un coup que l'on donne deux fois. Et si l'on a la main libre au bon moment, on peut le redonner tout de suite.", "Le secret, c'est la main libre. Le tour d'après, ne faites rien de compliqué. Frappez simplement, ou attendez. Il vient se poser tout seul. Comme un pigeon, en plus honnête."] },
    },
  },

  zone: {
    since: 10,
    size: [240, 176],
    // One walks this country from its end to its beginning: from the east to the west.
    entry: [234, 35],
    back: [237, 35],
    hamlet: [91, 111],
    parts: [
      { name: "Le Pas de la porte", levels: '126 à 127', box: [1, 112, 49, 63], ground: ['cloth3', 'moss', 'cloth3'], strokes: 5, growth: { kinds: ['ancient'], thickets: 0.04, lone: 0.006 } },
      { name: "La Rive d'en face", levels: '123 à 126', box: [1, 89, 238, 86], ground: ['cloth3', 'moss', 'cloth2'], strokes: 7, growth: { kinds: ['birch', 'oak', 'ancient'], thickets: 0.12, lone: 0.016 } },
      { name: "Le Champ qui rentre", levels: '120 à 122', box: [1, 1, 139, 88], ground: ['grass', 'wheat', 'sand'], strokes: 6, growth: { kinds: ['oak', 'ancient'], thickets: 0.1, lone: 0.016 } },
      { name: "Les Allers-retours", levels: '119 à 121', ground: ['grass', 'wheat', 'moss'], strokes: 7, growth: { kinds: ['oak', 'birch', 'oak'], thickets: 0.1, lone: 0.014 } },
    ],

    // The river climbs back to its spring. It is the only one that was asked, and it said yes.
    channels: [{ width: 3, points: [[238, 92], [204, 90], [166, 87], [140, 89], [121, 88], [96, 87], [62, 90], [30, 87], [1, 89]] }],
    ponds: [[179, 17, 6], [199, 52, 5], [169, 58, 5], [139, 16, 6], [23, 15, 6], [215, 108, 6], [181, 137, 5], [135, 142, 6], [71, 128, 5], [66, 98, 4], [146, 104, 4]],
    fields: [[60, 48, 26, 10], [16, 44, 18, 12], [82, 14, 18, 9], [213, 12, 16, 10], [160, 26, 18, 8], [208, 154, 20, 12], [98, 130, 18, 10], [28, 98, 18, 6]],

    walls: [
      { box: [5, 118, 34, 30], floor: 'plank', gaps: [[15, 147, 14, 1]] },
    ],
    ridges: [
      { width: 1.3, height: 0.6, points: [[209, 47], [195, 45], [183, 49]] },
      { width: 1.3, height: 0.6, points: [[147, 33], [133, 29], [119, 32]] },
      { width: 1.3, height: 0.7, points: [[57, 49], [39, 47]] },
      { width: 1.4, height: 0.7, points: [[183, 105], [161, 107]] },
      { width: 1.4, height: 0.7, points: [[115, 125], [101, 123]] },
      { width: 1.4, height: 0.8, points: [[79, 147], [69, 151], [57, 151]] },
      { width: 1.4, height: 0.8, points: [[210, 140], [224, 144]] },
    ],

    ways: [
      { width: 1.8, points: [[238, 35], [215, 35], [189, 39], [155, 43], [127, 47], [121, 67], [121, 87], [121, 103], [121, 113]] },
      { width: 1.2, points: [[215, 35], [211, 57], [219, 73], [203, 78]] },
      { width: 1.2, points: [[189, 39], [181, 59], [167, 71], [155, 77]] },
      { width: 1.2, points: [[189, 39], [193, 19], [207, 9]] },
      { width: 1.2, points: [[155, 43], [151, 23], [163, 9]] },
      { width: 1.3, points: [[121, 67], [93, 65], [63, 69], [35, 75], [15, 71]] },
      { width: 1.3, points: [[127, 47], [103, 41], [77, 41], [57, 36], [47, 30], [43, 27]] },
      { width: 1.1, points: [[63, 69], [65, 55], [77, 41]] },
      { width: 1.1, points: [[103, 41], [101, 21], [113, 9]] },
      { width: 1.1, points: [[53, 34], [27, 35], [13, 27]] },
      { width: 1.3, points: [[121, 113], [147, 119], [173, 117], [195, 127], [207, 138], [206, 152], [199, 152]] },
      { width: 1.1, points: [[173, 117], [181, 101], [199, 99]] },
      { width: 1.1, points: [[147, 119], [151, 137], [159, 155]] },
      { width: 1.1, points: [[195, 127], [215, 127], [227, 134]] },
      { width: 1.6, points: [[121, 113], [93, 115], [63, 113], [45, 114], [46, 130], [46, 158], [22, 158], [22, 147], [22, 134]] },
      { width: 1.2, points: [[93, 115], [89, 135], [93, 153], [109, 163]] },
      { width: 1.1, points: [[89, 135], [67, 139], [55, 163]] },
      { width: 1.1, points: [[63, 113], [55, 100], [33, 96]] },
      { width: 1.1, points: [[121, 113], [115, 99], [97, 97]] },
    ],

    monuments: [
      { model: 'turnsign', wide: 2.2, tall: 3.6, even: true, at: [[212, 32], [186, 36], [152, 40], [124, 43], [118, 64], [118, 110], [90, 119], [60, 110], [42, 111], [144, 116], [170, 114], [192, 124]] },
      { model: 'bigbrioche', blocks: [3, 2], wide: 4.6, tall: 4.2, even: true, at: [[74, 36], [130, 60]] },
      { model: 'breadoven', blocks: [4, 3], wide: 5.6, tall: 5, even: true, at: [[52, 24], [110, 56], [22, 124]] },
      { model: 'loafrack', blocks: [3, 1], wide: 3.8, tall: 3.2, even: true, at: [[36, 24], [62, 30], [10, 122], [34, 122], [10, 141], [34, 141]] },
      { model: 'upfall', blocks: [3, 2], wide: 5, tall: 7, even: true, at: [[136, 82], [104, 95], [172, 81], [70, 82]] },
      { model: 'unhouse', blocks: [4, 3], wide: 6.4, tall: 6.6, even: true, at: [[168, 34], [204, 46], [90, 74], [138, 124], [76, 122], [186, 108], [160, 128], [60, 132]] },
      { model: 'kitchentable', blocks: [3, 2], wide: 4, tall: 2.2, even: true, at: [[14, 130], [30, 130]] },
      { model: 'mailreturn', wide: 1.8, tall: 2.9, spread: [6, 6, 228, 76, 24, 0.6] },
      { model: 'mailreturn', wide: 1.8, tall: 2.9, spread: [52, 96, 180, 74, 26, 0.6] },
      { model: 'floursacks', blocks: [2, 1], wide: 3, tall: 2.1, spread: [6, 6, 130, 78, 20, 0.65] },
      { model: 'bootheap', blocks: [2, 1], wide: 3, tall: 2, spread: [52, 96, 180, 74, 19, 0.6] },
      { model: 'bench', wide: 2.2, tall: 1.1, blocks: [2, 1], at: [[218, 38], [150, 46], [126, 106], [66, 116]] },
    ],

    clearings: [[22, 132, 11], [234, 35, 5], [121, 84, 5], [121, 94, 5], [121, 112, 5], [91, 114, 4], [43, 27, 4], [199, 151, 4]],

    places: {
      relic: [160, 156], resources: [[204, 79], [112, 8], [32, 95]], lore: [[156, 78], [226, 134]],
      puzzle: [110, 164], stranger: [96, 96], supplies: [208, 8], foes: [[148, 47], [104, 112]], boss: [22, 133],
    },

    creatures: [
      { foe: 0, glyph: 'shade', at: [[203, 39, 119], [212, 52, 119], [184, 52, 120], [191, 26, 120], [170, 44, 119], [153, 30, 120], [166, 70, 121]] },
      { foe: 1, glyph: 'shade', at: [[121, 74, 120], [102, 64, 121], [78, 66, 121], [48, 70, 122], [64, 58, 122], [28, 73, 122]] },
      { foe: 2, glyph: 'shade', at: [[134, 117, 123], [159, 117, 123], [178, 106, 124], [152, 134, 124], [186, 123, 124], [114, 100, 124], [208, 143, 125]] },
      { foe: 3, glyph: 'shade', at: [[76, 113, 125], [90, 128, 125], [92, 148, 126], [70, 139, 126], [57, 102, 125], [46, 136, 126]] },
    ],

    camps: [
      { id: 'camp-door', at: [226, 31], name: "Un feu qui redevient du bois, le soir" },
      { id: 'camp-bridge', at: [117, 80], name: "Le réchaud de Hubert" },
      { id: 'camp-bend', at: [50, 154], name: "Les braises du dernier virage" },
    ],
    chests: [
      { id: 'chest-keys', at: [204, 75], name: "Un trousseau, sous une pierre", loot: { tonic: 2 }, gold: 152 },
      { id: 'chest-nest', at: [164, 8], name: "Un nid, avec des œufs redevenus œufs", loot: { elixir: 1 }, gold: 160 },
      { id: 'chest-scare', at: [14, 68], name: "Les poches d'un épouvantail retourné", loot: { tonic: 2 }, gold: 146 },
      { id: 'chest-spring', at: [12, 24], name: "La source, dans un seau", loot: { elixir: 1 }, gold: 172 },
      { id: 'chest-ashore', at: [200, 97], name: "Une bouteille à la mer, revenue", loot: { elixir: 1 }, gold: 176 },
      { id: 'chest-sunday', at: [54, 164], name: "Un panier du dimanche", loot: { elixir: 1 }, gold: 184 },
    ],
    signs: [
      { id: 'sign-door', at: [229, 38], name: "Un poteau, avec une seule flèche", text: ["\"REVENEZ-Y : par là.\" La flèche montre d'où vous venez.", "Dessous, on a cloué un mode d'emploi : \"1. Regardez où vous voulez aller. 2. Tournez-lui le dos. 3. Allez-y.\""] },
      { id: 'sign-foot', at: [198, 41], name: "Des traces de pas", text: ["Elles vont vers l'ouest. Ce sont les talons qui ont creusé le plus. Quelqu'un est passé ici, très vite, en regardant l'est.", "À côté, il y a des traces dans l'autre sens. Elles sont profondes, régulières, et elles n'avancent pas."] },
      { id: 'back-well', at: [207, 59], name: "Un puits à souhaits", text: ["Vous jetez une pièce. On n'entend pas \"plouf\". On attend. La pièce remonte, elle tourne dans la lumière, et elle retombe dans votre main. Elle est mouillée.", "Au fond, quelqu'un a l'air désolé. Le puits n'a pas gardé un seul vœu depuis neuf ans. Il les a tous rendus, avec la monnaie."] },
      { id: 'back-ball', at: [194, 22], name: "Un ballon rouge, qui arrive", text: ["Il descend la pente. Il s'arrête à vos pieds. Un nom est écrit dessus, au feutre : \"Thibault, sept ans.\"", "Vous levez la tête. En haut du chemin, il y a un monsieur de seize ans, avec une petite moustache. Il ne l'attendait plus. Il descend tout de même en courant."] },
      { id: 'back-echo', at: [152, 26], name: "Un rocher qui répond d'avance", text: ["\"... jour !\" dit le rocher. Vous n'aviez encore rien dit. \"Bonjour\", dites-vous, par politesse.", "On sent qu'il a encore quelque chose dans la gorge. Il finit par le lâcher, tout bas, d'une voix qui n'est pas la vôtre : \"... frère.\" Il a dû entendre cela il y a longtemps. Il n'a pas le début."] },
      { id: 'sign-bridge', at: [125, 82], name: "Un pont en pièces, bien rangées", text: ["Les planches sont empilées par taille. Les clous sont dans un pot. Chaque soir, le pont se démonte lui-même, avec beaucoup de méthode.", "\"PASSAGE : entre midi et deux.\" On a rayé \"et deux\"."] },
      { id: 'mark-soles', at: [139, 113], name: "Un tas de semelles", text: ["Des semelles d'homme, toutes de la même pointure, usées jusqu'au jour. On les a posées là l'une après l'autre. Le tas est plus haut que vous.", "Sur chacune, à la craie, une date. Toutes les semelles sont trouées au même endroit : devant. Il n'a jamais appuyé sur le talon."] },
      { id: 'mark-sugar', at: [82, 118], name: "Neuf sacs de sucre, sur un mur", text: ["Un kilo chacun, avec un ruban. Il y a une étiquette par an. \"Pour la brioche. L.\" \"Pour la brioche, si tu en refais. L.\" \"C'est peut-être toi qui as raison. L.\"", "Les six derniers ne disent plus rien. Il y a juste le ruban. Il est de mieux en mieux noué."] },
      { id: 'mark-light', at: [56, 116], name: "Un banc, face à une fenêtre lointaine", text: ["D'ici, on voit le fournil, de l'autre côté de la rivière. Il est tout petit. À trois heures du matin, une lumière s'y allume. Elle bouge un peu : c'est quelqu'un qui passe devant.", "Sur le dossier du banc, un couteau a fait une encoche par nuit. Et dessous, une seule fois, un mot : \"Debout.\""] },
      { id: 'sign-threshold', at: [30, 154], name: "Un paillasson, au bord de la route", text: ["\"BIENVENUE\", dit le paillasson. Vu dans l'autre sens, il ne dit rien du tout.", "Il a dû être devant la porte, autrefois. Chaque nuit, il s'est éloigné d'un pas, pour faire plaisir."] },
    ],
    people: [
      { id: 'folk-nicole', at: [222, 38], name: "Nicole, qui va au marché", text: "J'y suis presque. Je le vois de moins en moins. Vous avez des œufs ? Non ? Alors j'en ai déjà acheté." },
      { id: 'folk-ginette', at: [181, 42], name: "Ginette, qui jette des choses", text: "J'ai jeté le service à café de ma belle-mère. Trois fois. Il revient, avec elle derrière." },
      { id: 'folk-thibault', at: [193, 30], name: "Thibault, seize ans, un ballon sous le bras", text: "Je l'avais envoyé par-dessus la haie quand j'avais sept ans. J'ai un peu grandi, pendant qu'il revenait. Je ne sais plus trop comment on joue. Il paraît que cela se réapprend." },
      { id: 'folk-hubert', at: [125, 78], name: "Hubert, pontonnier", text: "Je le bâtis le matin. Il se débâtit le soir. On a fini par se saluer, le pont et moi, au milieu du travail." },
      { id: 'folk-georgette', at: [72, 45], name: "Georgette, qui a un verger", text: "Je ramasse les pommes. À minuit, elles remontent. Vous n'avez jamais été réveillée par quatre cents pommes qui se dépêchent." },
      { id: 'folk-clotaire', at: [96, 70], name: "Clotaire, pêcheur", text: "Je remets le poisson à l'eau, et ensuite il mord. C'est un métier où l'on est toujours remercié trop tard." },
      { id: 'folk-robert', at: [156, 40], name: "Robert, qui n'a pas ses clés", text: "Je les ai perdues avant de les avoir. Ma porte est ouverte, remarquez. C'est justement ce qui m'inquiète." },
      { id: 'folk-bernard', at: [126, 114], name: "Bernard, maçon", text: "Neuf ans sur le même mur. Je connais chaque brique par son prénom. Le soir, elles redescendent une par une. Elles me disent à demain." },
      { id: 'folk-brothers', at: [26, 139], name: "Gaston et Louis, dos à dos", text: "Ils pétrissent, chacun de son côté de la table. Gaston met sa pincée. Louis met la sienne. Ils ne se regardent pas. Ils sourient tous les deux, et chacun croit que l'autre ne le voit pas.", after: { finished: ['rebours.turn'] } },
      { id: 'folk-word', at: [17, 138], name: "Le Dernier Mot, tout petit", text: "Il tient sur un bout de papier. On l'a mis sous le pied de la table, pour la caler. Il a l'air de trouver que c'est une bonne place, pour un mot comme lui.", after: { slain: ['rebours.keep.foe'] } },
    ],
    lights: [[22, 126], [12, 144], [32, 144], [52, 27], [110, 59]],

    onward: { at: [4, 70], land: [7, 70], to: 'housse', name: "Vers un pays où tout attend le beau jour (niveaux 127 à 135)", after: { slain: ['rebours.keep.foe'] } },

    barrier: { id: 'swingdoor', y: 147, from: 15, to: 28, skin: 'takenback', name: "Un seuil que l'on reprend", text: ["Vous faites un pas vers la porte. Le sol recule d'autant, sans un mot, comme on retire une chaise.", "Il ne le fait pas méchamment. On lui a dit : \"Reprenez tout\", et il a commencé par le paillasson. Il voudrait savoir ce que l'on a demandé, cette nuit-là. Au bout du chemin du sud, un sac de farine a gardé les deux voix."] },
    passes: [{ id: 'bridge', y: 88, from: 114, to: 128, after: 'lair.boss', skin: 'takenback', name: "Le pont, en train de se défaire", text: ["Vous posez le pied sur la première planche. Elle s'excuse, et elle retourne sur son tas.", "Il n'est pas cassé. Il est repris. Il faudrait quelque chose qui monte, et qui ne redescende pas."] }],
  },

  errands: [
    {
      id: 'rebours.chapter1', chapter: 1, share: 'chapter', town: 'rebours.town', giver: 'rebours.town.folk0', name: "Tout revient",
      offer: ["Gaston s'essuie les mains. Il lui en reste entre les doigts. Il parle en regardant la porte, qui est derrière vous.", "\"On me dit que tout revient, ici. Les pièces du puits, les ballons. Même les voix. Moi, je ne sors pas. J'ai le pain. Et puis, si quelqu'un venait pendant que je n'y suis pas...\" Il ne finit pas.", "\"Vous qui marchez, allez voir. Il y a un puits, au sud de la route. Un ballon qui descend du chemin du nord. Et un rocher qui parle avant vous. Je voudrais savoir si c'est vrai. Tout. Si c'est vraiment tout.\""],
      reminder: "Trois choses qui reviennent, dans les Allers-retours : un puits au sud de la route, un ballon sur le chemin du nord, et un rocher qui répond d'avance, plus à l'ouest.",
      complete: ["Vous racontez la pièce mouillée. Vous racontez Thibault, qui a seize ans, et son ballon. Gaston rit, il a un beau rire, on voit qu'il ne s'en sert pas souvent.", "Vous dites ce que le rocher a gardé dans la gorge. Le rire s'arrête. \"Il n'a pas le début ?\" demande Gaston. \"Non.\" \"Tant mieux.\"", "Il reprend sa pâte. \"Alors c'est vrai\", dit-il. \"Tout revient. Les pièces, les ballons, les cailloux, le pain.\" Il appuie avec les deux poings. \"Tout. Sauf lui.\""],
      after: "Gaston a laissé la porte du fournil ouverte. Il dit que c'est pour la chaleur. On est en hiver.",
      needs: [
        { kind: 'event', event: 'read:rebours.back-well', label: "Puits essayé" },
        { kind: 'event', event: 'read:rebours.back-ball', label: "Ballon attendu" },
        { kind: 'event', event: 'read:rebours.back-echo', label: "Rocher écouté" },
      ],
      reward: { gold: 242, xp: 20, item: 'tonic', count: 2 },
    },
    {
      id: 'rebours.chapter2', chapter: 2, share: 'chapter', requires: ['rebours.chapter1'], town: 'rebours.wild', giver: 'rebours.folk-hubert', name: "Quelque chose qui monte",
      offer: ["Hubert pose une planche. La planche d'avant se soulève. Il la salue de la tête.", "\"J'ai essayé les clous, les cordes, la colle à poisson. La nuit, tout revient à sa place, et sa place, c'est le tas. Il me faudrait quelque chose qui monte, et qui ne sache pas redescendre.\"", "\"Il y a un levain, dans l'ancien fournil de Suzette, au nord-ouest, au bout du champ. Le premier, celui dont sont sortis tous les autres. Neuf ans qu'on le reprend, neuf ans qu'il remonte. Il est têtu. J'en voudrais une cuillère, entre deux planches. Et regardez au mur : c'est là qu'était la recette. J'aimerais bien savoir pour quoi l'on ne traverse plus.\""],
      reminder: "L'ancien fournil s'ouvre au nord-ouest, au bout du Champ qui rentre. Rapporter du levain, et regarder la recette de Suzette.",
      complete: ["Hubert étale le levain comme du mortier. Les planches essaient de repartir. Elles tirent, elles tirent, elles font des fils. Et puis elles se couchent. Le pont ne bouge plus.", "\"Et la recette ?\" Vous dites qu'il y a une tache. Que l'on lit : \"une pincée de s\", et puis plus rien. Que d'un côté de la tache, on a écrit \"SEL\" au crayon, et de l'autre \"SUCRE\", et que les deux crayons ont percé le papier.", "Hubert regarde la rivière, qui remonte. \"Une pincée\", dit-il. Il fait le geste, avec deux doigts. Il n'y a rien entre les deux. \"On ne traverse plus depuis neuf ans pour cela.\""],
      after: "Le pont a levé d'un bon pied, avec la chaleur. Il sent très bon. Hubert interdit que l'on y mette du beurre.",
      needs: [{ kind: 'event', event: 'read:rebours.lair.recette', label: "Recette de Suzette regardée" }, { kind: 'defeated', id: 'rebours.lair.boss', label: "Levain-chef calmé" }],
      reward: { gold: 262, xp: 20, item: 'rebours.material', count: 3 },
    },
    {
      id: 'rebours.chapter3', chapter: 3, share: 'chapter', requires: ['rebours.chapter2'], town: 'rebours.hamlet', giver: 'rebours.hamlet.folk0', name: "Neuf ans de route",
      offer: ["Louis lace ses chaussures. Il est six heures du soir. Il les délace. \"Vous venez du bourg\", dit-il. \"Vous sentez le pain.\" Il respire un peu plus fort, comme par hasard.", "\"Je n'ai pas voulu partir, vous savez. J'ai voulu claquer une porte. Ce n'est pas pareil. Seulement, une porte, une fois claquée, on se retrouve d'un côté.\"", "\"J'ai laissé des choses, le long de la route. Des semelles. Un peu de sucre. Et un banc, dans l'ouest. Dites-moi si c'est encore là. Quand je passe devant, je regarde la lumière, je ne regarde pas le reste.\""],
      reminder: "Trois traces de Louis, sur la Rive d'en face : un tas de semelles à l'est du carrefour, des sacs de sucre près de Demi-Tour, et un banc, plus à l'ouest.",
      complete: ["Vous dites le tas de semelles, plus haut que vous. Vous dites les neuf rubans. Louis regarde ses mains.", "\"Il se lève toujours à trois heures\", dit-il. \"Moi aussi. Je m'assieds sur le banc, je vois la lumière, et je me dis : il a mis l'eau à chauffer. Maintenant, il cherche le sel.\" Il sourit. \"On pétrit ensemble. Il ne le sait pas.\"", "\"Tournez-lui le dos\", dites-vous, \"et vous y serez dans une heure.\" Il secoue la tête, longtemps. \"C'est la dernière chose qu'il a vue de moi\", dit-il. \"Mon dos. Je veux qu'il voie autre chose.\""],
      after: "Louis a ressemelé ses chaussures. Aux talons, cette fois. Il ne dit pas pourquoi.",
      needs: [
        { kind: 'event', event: 'read:rebours.mark-soles', label: "Tas de semelles regardé" },
        { kind: 'event', event: 'read:rebours.mark-sugar', label: "Sacs de sucre regardés" },
        { kind: 'event', event: 'read:rebours.mark-light', label: "Banc de Louis regardé" },
      ],
      reward: { gold: 282, xp: 20, item: 'elixir', count: 1 },
    },
    {
      id: 'rebours.chapter4', chapter: 4, share: 'chapter', requires: ['rebours.chapter3'], town: 'rebours.hamlet', giver: 'rebours.hamlet.folk1', name: "Sel ou sucre",
      offer: ["Marthe pose son couteau. L'épluchure finit de se recoller, elle fait un petit bruit de baiser.", "\"Ma sœur a fait cette brioche tous les dimanches pendant trente ans\", dit-elle. \"Les petits étaient dans ses jambes. S'il y a un endroit qui se souvient de ce que l'on y mettait, c'est sa cuisine. On n'y va plus. On y entend encore la dispute. Elle recommence toutes les nuits, par la fin.\"", "\"C'est à l'est, de l'autre côté de la maison. Entrez à reculons, sinon elle ne vous laissera pas. Reprenez-moi ces vilaines phrases une par une. Et cherchez, dans la chambre des garçons. Les enfants dessinent tout. Il faut bien que l'un des deux ait raison.\""],
      reminder: "La Cuisine du dimanche s'ouvre au sud-est de la Rive d'en face. Chercher, dans la chambre des garçons, ce que l'on mettait dans la brioche, et rouvrir la porte claquée.",
      complete: ["Vous racontez le dessin. Suzette au milieu, très grande. À gauche, un petit tient une pincée de blanc : \"GASTON SEL\". À droite, un plus petit tient une pincée de blanc : \"LOUIS SUCRE\". Et elle, avec les deux mains, elle tend le même saladier.", "Marthe ne dit rien. Puis ses épaules se mettent à bouger. Elle rit. Elle rit tellement qu'elle doit enlever ses lunettes. \"Une pincée chacun !\" dit-elle. \"Mais bien sûr ! Pour qu'ils ne se battent pas !\"", "Elle s'essuie les yeux. Cela ne s'arrête pas. \"Ils avaient raison\", dit-elle. \"Tous les deux. Chacun se souvenait de sa main.\""],
      after: "Marthe a raconté le dessin à Louis. Il a demandé qu'elle le raconte encore. À la troisième fois, il a mis sa casquette.",
      needs: [{ kind: 'event', event: 'read:rebours.lair2.dessin-mur', label: "Dessin de la brioche regardé" }, { kind: 'defeated', id: 'rebours.lair2.boss', label: "Porte claquée rouverte" }],
      reward: { gold: 302, xp: 20, item: 'elixir', count: 2 },
    },
    {
      id: 'rebours.turn', requires: ['rebours.chapter4'], town: 'rebours.town', giver: 'rebours.town.folk0', name: "Pardon",
      offer: ["Vous dites à Gaston, pour les deux pincées. Il s'assied sur un sac. Il regarde ses deux doigts, l'un contre l'autre.", "\"Une chacun\", dit-il. \"Je l'avais oublié. Je me rappelais seulement la mienne.\" Il se tait un moment. \"Neuf ans que je retire ce que j'ai dit. Tous les soirs. Il est toujours là, le matin. Un mot, cela ne se reprend pas.\"", "\"Il faudrait en dire un autre. Par-dessus. Je l'ai, je crois. Seulement, il y a l'ancien, sur le pas de la porte de maman. Il a beaucoup grossi. Tant qu'il est là, on n'entend que lui. Faites-le taire. Moi, je mets mon manteau.\""],
      reminder: "Le Dernier Mot se tient sur le Pas de la porte, au sud-ouest, derrière un seuil que l'on reprend. Il faut le faire taire.",
      complete: ["Louis est parti ce matin. Il a serré les dents, et il a tourné le dos à la maison. Il a marché à reculons, très vite, sans regarder. Gaston est sorti par-derrière. C'est le pays : pour aller chez son frère, il a bien fallu qu'il s'en aille. Ils ont pris le même pont, chacun par un bout.", "Ils se sont cogné le dos, au milieu. \"Pardon\", a dit Gaston, comme on le dit à quelqu'un que l'on bouscule. \"Pardon\", a dit Louis, en même temps. Et puis ils ont entendu ce qu'ils venaient de dire. Personne n'a bougé. La rivière s'est arrêtée. Elle est repartie dans l'autre sens.", "Une petite est arrivée en courant, deux nattes en avant. Elle a regardé Gaston en face, pour la première fois. \"C'est vous, le monsieur de la brioche !\" a-t-elle dit. \"Il paraît que vous êtes mon oncle. Il y a trop de sel.\" Gaston a ri, il a pleuré, il s'est mouché dans son tablier. \"Je sais\", a-t-il dit. \"Il manquait ton père.\""],
      after: "Le dimanche, à trois heures, il y a deux lumières au fournil. On n'a plus rien repris, dans le pays, sauf de la brioche.",
      needs: [{ kind: 'defeated', id: 'rebours.keep.foe', label: "Dernier Mot réduit au silence" }],
      reward: { gold: 272, xp: 20, item: 'elixir', count: 1 },
    },
    {
      id: 'rebours.depths', town: 'rebours.town', giver: 'rebours.town.folk0', name: "L'odeur du dimanche",
      offer: ["Gaston soulève une trappe, derrière la mairie. Il en sort un air tiède. Il le renifle, et il referme vite.", "\"Les odeurs aussi, on me les reprend. Le pain chaud, à minuit, il n'en reste rien. Il paraît que cela descend là-dessous. Que tout y est, rangé par étage.\"", "\"Tout au fond, il doit y avoir un dimanche. Beurre, fleur d'oranger, un peu de brûlé sur le côté gauche, parce que le four penchait. Je ne vous demande pas de la remonter. Dites-moi seulement si elle est encore là.\""],
      reminder: "Terminer une expédition dans les profondeurs de Revenez-y.",
      complete: ["\"Un peu de brûlé\", dites-vous. \"Sur le côté gauche.\" Gaston ferme les yeux. Il respire lentement, comme si vous l'aviez rapportée dans votre manteau.", "\"Alors elle est bien rangée\", dit-il. Il renifle votre manche. Il la lâche, il a l'air gêné. \"Pardon\", dit-il. \"Non, je ne l'ai pas, celui-là. Je m'entraîne.\""],
      after: "Gaston a calé son four avec une brique. Il penche à nouveau, du côté gauche.",
      needs: [{ kind: 'event', event: 'rift:rebours', label: "Expédition de Revenez-y terminée" }],
      reward: { gold: 230, xp: 20, item: 'rebours.material', count: 2 },
    },
    {
      id: 'rebours.throws', town: 'rebours.wild', giver: 'rebours.folk-ginette', name: "Ce que l'on jette",
      offer: ["Ginette a une bosse sur le front, une sur la tempe, et une troisième qui commence.", "\"J'en ai lancé trois. Le même jour. J'étais en colère contre le facteur, contre le chat et contre le beurre. Dans un autre pays, on lance, et c'est fini. Ici, cela réfléchit en route, et cela revient avec des arguments.\"", "\"Il y en a un sur la grande route, un sur le chemin du puits, et un vers le sud, après le carrefour. Dites-leur que je ne le pensais pas. S'ils insistent, tapez.\""],
      reminder: "Trois boomerangs rancuniers dans les Allers-retours : sur la grande route, sur le chemin du puits, et sur celui du sud.",
      complete: ["\"Ils ont dit quoi ?\" demande Ginette. Vous dites : \"Vlan\", surtout. Et que le troisième pleurait un peu.", "Elle va les ramasser. Elle les pose sur la cheminée, bien au chaud. \"La prochaine fois que je suis en colère\", dit-elle, \"je lancerai un coussin. S'il revient, au moins, je m'assiérai dessus.\""],
      after: "Le beurre a reçu des excuses. Le chat les attend encore, il fait semblant de dormir.",
      needs: [{ kind: 'slain', ids: ['rebours.roam0-1', 'rebours.roam0-2', 'rebours.roam0-3'], label: "Boomerangs raisonnés" }],
      reward: { gold: 216, xp: 20, item: 'tonic', count: 3 },
    },
    {
      id: 'rebours.crayfish', town: 'rebours.wild', giver: 'rebours.folk-clotaire', name: "Une marche arrière de trop",
      offer: ["Clotaire a un hameçon, un bouchon, et dix doigts bandés.", "\"L'écrevisse, monsieur, madame, c'est une bête fière. Elle est la seule à avoir inventé la marche arrière. Et un matin, tout le monde s'y met ! Le maire, les vaches, la rivière. Elle l'a très mal pris. Elle pince tout ce qui recule.\"", "\"Il y en a trois énormes, sur le chemin de l'ouest. Expliquez-leur que c'était un hommage. Moi, j'ai essayé. Avec les mains, justement.\""],
      reminder: "Trois écrevisses à contresens sur le chemin de l'ouest du Champ qui rentre, entre le carrefour et l'épouvantail.",
      complete: ["\"Un hommage\", répète Clotaire. \"Et elles l'ont cru ?\" Vous montrez votre manche. Il manque un morceau. \"À moitié\", dites-vous.", "Il défait un pansement, il remue un doigt. Du bout de la canne, il trace une ligne sur la berge : \"DÉPART\". \"On fera une course\", dit-il. \"À reculons. Elles gagneront. Cela leur fera du bien.\""],
      after: "Les écrevisses ont gagné la course, et les deux suivantes. Clotaire est arrivé quatrième. Il est très fier : ils n'étaient que quatre.",
      needs: [{ kind: 'slain', ids: ['rebours.roam1-2', 'rebours.roam1-3', 'rebours.roam1-4'], label: "Écrevisses félicitées" }],
      reward: { gold: 230, xp: 20, item: 'elixir', count: 1 },
    },
    {
      id: 'rebours.keys', town: 'rebours.wild', giver: 'rebours.folk-robert', name: "Perdu d'avance",
      offer: ["Robert tâte ses poches. Il en a onze. Il recommence par la première.", "\"D'habitude, on a ses clés, et ensuite on les perd. Moi, je les ai perdues jeudi. Je ne les ai jamais eues avant. Donc je vais les avoir. Vous me suivez ? C'est mathématique.\"", "\"Seulement, il faut que quelqu'un les trouve d'abord. Un trousseau, sous une pierre. Je crois que c'est au bout du chemin du puits, tout au sud. Je le crois, parce que je n'y suis jamais allé.\""],
      reminder: "Le trousseau de Robert est sous une pierre, tout au bout du chemin du puits, au sud-est.",
      complete: ["Robert prend le trousseau. Il compte : quatre clés. Il va à sa porte, qui est ouverte. Il la ferme. Il l'ouvre. Il la referme. Il a l'air d'un homme qui retrouve un bras.", "\"Voilà\", dit-il. \"Maintenant, je les ai. Il ne me reste plus qu'à les perdre, et tout sera rentré dans l'ordre.\" Il les glisse dans sa poche. La douzième. Il n'en avait que onze."],
      after: "Robert a perdu ses clés. Normalement. Dans le bon sens. Il en parle avec une grande émotion.",
      needs: [{ kind: 'looted', id: 'rebours.chest-keys', label: "Trousseau retrouvé" }],
      reward: { gold: 224, xp: 20 },
    },
    {
      id: 'rebours.apples', town: 'rebours.wild', giver: 'rebours.folk-georgette', name: "Du sel sur la queue",
      offer: ["Georgette a un panier au bras. Il est vide, et elle le tient fermé des deux mains.", "\"Je les cueille mûres. À minuit, toc, toc, toc, elles remontent se raccrocher. À la longue, elles se trompent. J'ai trois pommes sur un cerisier, et il n'ose rien dire.\"", "\"Mon grand-père avait une méthode, pour les oiseaux. Un grain de sel sur la queue, et ils ne s'envolent plus. Eh bien, une pomme aussi, cela a une queue. Quatre fleurs de sel. De la bonne. Si cela ne marche pas, j'en ferai du beurre salé, et l'on n'en parlera plus.\""],
      reminder: "Quatre Fleurs de sel : on en trouve au bout des petits chemins, et les créatures en portent.",
      complete: ["Georgette pose un grain sur chaque queue, avec une pince à épiler. On attend minuit. Les pommes frémissent. L'une d'elles se soulève d'un doigt. Elle se repose.", "\"Elles restent\", dit Georgette, tout bas. Elle en prend une, elle la croque, et elle fait une grimace. \"Un peu salée.\" Elle réfléchit. \"Avec du sucre, ce serait très bon.\" Elle s'arrête. \"Ne répétez cela à personne. Il y a eu des histoires.\""],
      after: "La tarte de Georgette a gagné le concours : pommes, fleur de sel, et beaucoup de sucre. Le jury était composé de deux boulangers. Ils ont voté pareil.",
      needs: [{ kind: 'item', item: 'rebours.material', count: 4, take: true, label: "Quatre Fleurs de sel" }],
      reward: { gold: 288, xp: 20 },
    },
  ],
};
