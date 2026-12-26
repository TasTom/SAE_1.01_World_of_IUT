// Le Pays où tout le monde est d'accord: the tenth region of the land without a name. A couple
// argued every evening for forty-one years; one night she asked him to agree with her, for once.
// Somebody very polite asked whether she meant once or always, and she answered quickly, to have
// the last word. She talks to the neighbours too, so for eight years everybody has agreed.
// Pure data, no code. Every field is explained in docs/REGION_FORMAT.md. Check with
//   node tools/check-region.mjs accord
import lair from '../lairs/accord.mjs';
import lair2 from '../lairs/accord2.mjs';

export default {
  lair, lair2,
  land: 'third',
  story: { id: 'accord', name: "Le Pays où tout le monde est d'accord", town: "Comme-Tu-Veux", theme: 'accord', rank: 28, keeperArt: 'orren', bossArt: 'colossus',
    places: ["Les Prés aux girouettes", "Le Carrefour sans premier", "Le Bois des Après-Vous", "La Butte du Grand Oui"],
    keeper: "Urbain, agent de carrefour", main: "Pas d'accord !", material: "Ressort de nuque", relic: "La salière du soir",
    weapon: "Battoir de lavandière", armor: "Gilet réversible", boss: "Le Grand Oui", foes: ["Hocheur à ressort", "Girouette docile", "Tampon d'approbation", "Coussin accommodant"],
    intro: "Après vous. Non, après vous. Voilà huit ans que je règle ce carrefour et que personne n'y passe : chacun laisse passer l'autre. Moi, je suis d'accord avec tout le monde, c'est devenu mon métier. Asseyez-vous, si vous voulez. Si vous voulez. Vous voyez, je ne peux même plus insister.",
    clue: "Sur une toile cirée, une tache de soupe et deux initiales. Des cuillères claquent. \"Les volets, c'est après la soupe !\" Une voix d'homme : \"Avant.\" La femme, fatiguée : \"Tu ne pourrais pas, pour une fois, être d'accord avec moi ?\" Un silence. Puis une troisième voix, très polie : \"Une fois ? Ou toujours ?\" Et la femme, très vite, pour avoir le dernier mot : \"Toujours.\"",
    question: "Qu'a-t-elle demandé ?", options: ["Que son mari se taise enfin", "Qu'il soit toujours d'accord avec elle", "Que la soupe soit assez salée"], answer: 1,
    lore: ["Alphonsine et Justin se sont disputés quarante et un ans. Les volets avant ou après la soupe, le sel, la façon de plier les draps, et surtout : où ils se sont rencontrés. Elle dit au lavoir, en juin. Il dit à la foire, en mai. Aucun des deux n'a jamais cédé, et ils s'endormaient contents.",
      "Un soir, elle était fatiguée. Elle a demandé qu'il soit d'accord. Quelqu'un a ôté son chapeau et a voulu savoir : une fois, ou toujours ? Elle a répondu vite, pour avoir le dernier mot. Depuis huit ans, Justin est d'accord. Et comme elle parle aux voisins, tout le monde l'est. L'hiver dernier, elle lui a demandé s'il l'aimait encore. Il a répondu : \"Si tu veux.\""],
    stranger: "Un mulet qui ne veut pas", dilemma: "Il est planté au milieu du chemin, les quatre sabots dans la terre, et il ne veut pas. Personne ne sait quoi. On lui propose de l'eau, de l'herbe, un autre chemin : non, non et non. Les passants font cercle pour le regarder. Certains ont les larmes aux yeux.",
    choices: ["\"Alors reste là.\"", "\"Si, tu vas avancer.\""], aftermath: ["Il vous regarde longtemps, vexé qu'on soit d'accord avec lui. Puis il avance, pour vous contredire. La foule applaudit sa mauvaise foi.", "Il ne bouge pas. Vous poussez, il pousse. Vous tirez, il s'assoit. Vous passez là une heure magnifique, et les gens repartent en parlant de vous."],
    relief: "Ce matin ma femme a dit qu'il allait pleuvoir. J'ai dit que non. Il a plu, et j'ai continué à dire non, sous la pluie. Huit ans que je n'avais pas été aussi heureux d'avoir tort. Asseyez-vous. Non, pas là, vous seriez mal." },

  // `agree`: the foe does not choose, it does what the traveller does. Struck, it gives back a
  // share of the blow; faced with a guard, it guards too, and the next blows land half; while the
  // traveller drinks or waits, it mends.
  habits: {
    foes: [['attack', 'agree', 'attack', 'heavy', 'attack'], ['attack', 'attack', 'agree', 'attack', 'sunder'], ['gather', 'crush', 'agree', 'attack', 'attack'], ['heavy', 'attack', 'agree', 'attack', 'mend']],
    boss: ['attack', 'agree', 'attack', 'heavy', 'gather', 'crush', 'agree'],
  },

  look: {
    biome: {
      grass: [138, 170, 88], moss: [104, 134, 76], path: [220, 158, 118], paving: [200, 150, 124], rock: [144, 116, 110], wall: [234, 202, 170], soil: [142, 92, 70], wood: [148, 96, 62],
      water: [80, 150, 180], crystal: [255, 222, 184], glow: [255, 190, 126], metal: [196, 164, 132], wheat: [214, 178, 92], sand: [224, 186, 146],
      cloth1: [204, 94, 72], cloth2: [106, 148, 100], cloth3: [150, 112, 84], cloth4: [150, 76, 108], thread: [250, 232, 204], linen: [244, 228, 204], china: [248, 240, 232],
      leaf: [126, 156, 80], leaves: [[212, 118, 86], [128, 164, 86], [176, 86, 108]], trees: ['oak', 'ancient', 'birch'], far: ['oak', 'ancient', 'birch', 'bush'], low: 'bush', street: ['townhouse', 'cottage', 'townhouse'],
      scatter: [['tuft', 0.045], ['flowers', 0.025], ['bush', 0.007]], air: 'leaves', mist: 0.08,
      set: { cloth: { check: 4, ground: ['grass', 'moss'] }, things: [['windvane', -3.6, -7, { tall: 4.6, wide: 2.6 }], ['yespost', 4.6, -5.6, { tall: 3.8, wide: 3 }], ['ballotbox', -9, -5.4, { tall: 2.8, wide: 2.8 }], ['souptable', 9, -5.4, { tall: 2.2, wide: 3.6 }], ['shutters', 13.2, -9.4, { tall: 4.2, wide: 3.4 }], ['ballotbox', 0.6, -9.2, { tall: 2.6, wide: 2.6 }]] },
    },
    foes: [{ body: 'nodder', tall: 2.3, tint: '#c8945c', glow: '#ffe0a0' }, { body: 'vanecock', tall: 2.4, tint: '#7aa488', glow: '#e8ffd0' }, { body: 'okstamp', tall: 2.3, tint: '#c05a48', glow: '#ffc890' }, { body: 'softcushion', tall: 2.1, tint: '#a05a7c', glow: '#ffd0e0' }],
    boss: { body: 'grandoui', tall: 4.8, tint: '#d8a070', glow: '#ffe0a0', light: [1.7, 1.2, 0.8], emitter: 'spark' },
  },

  bestiary: {
    foes: [
      ["Un chien de plage arrière, grand comme un enfant, la tête au bout d'un ressort. Il dit oui à tout, même à vous.", "Au deuxième temps, il est d'accord : il fera comme vous. Gardez, ou frappez en sachant qu'il rend. Il frappe lourd au quatrième.", "Air"],
      ["Un coq de clocher descendu de son toit. Il se tourne du côté de qui parle, et il approuve.", "Il est d'accord au troisième temps et brise l'armure au cinquième. S'il vous reste peu de vie, ne frappez pas fort ce tour-là.", "Terre"],
      ["Un grand tampon de bureau à manche de bois. Il a approuvé des naissances, des ventes et une tarte aux orties.", "Il prend son élan au premier temps et écrase au second : cassez-le ou gardez. Il est d'accord au troisième.", "Feu"],
      ["Un coussin qui garde la forme de qui s'assied. Depuis des années, il n'en a plus aucune à lui.", "Il frappe lourd d'entrée, est d'accord au troisième temps et se regonfle au cinquième : finissez-le avant.", "Eau"],
    ],
    boss: ["Une grande tête de bois au bout d'un ressort, assise dans un fauteuil, avec des mains tout autour qui applaudissent. Il a dit oui à tout le pays, et il ne sait plus à quoi.", "Il est d'accord au deuxième et au septième temps : ces tours-là, mesurez ce que vous lui donnez. Il prend son élan au cinquième : c'est là qu'il faut le percer.", "\"Non ?\""],
  },

  delve: {
    theme: { ground: 'paving', wall: 'cloth1', floor: 'wood', path: 'path', accent: 'gold', motif: 'crystal',
      names: ["Cave des peut-être", "Resserre des approbations", "Couloir des après-vous", "Grenier des avis rangés", "Salle des hochements", "Remise des tampons secs"] },
    altar: ["Une urne renversée. Tous les bulletins disent oui, sauf un, blanc, plié très petit.", "Une caisse d'avis que personne n'a repris. Le premier dit : \"Moi, je préférais l'ancienne fontaine.\""],
    trap: ["Vous marchez sur un tampon. Une semelle est approuvée pour toujours, et vous boitez en collant.", "Une porte s'ouvre pour vous laisser passer. Vous la laissez passer aussi. Vous vous rentrez dedans."],
    echo: ["\"Tout à fait\", dit une voix, très loin. Puis la même, plus près : \"Tout à fait, tout à fait.\"", "Une petite voix demande : \"Et toi, qu'est-ce que tu en penses ?\" Elle n'attend pas la réponse."],
  },

  town: {
    ground: 'grass',
    halls: { floorColor: 'plank', wallColor: 'cloth2', accent: 'gold', litter: 'thread' },
    patches: [[14, 21, 9, 4, 'cloth2'], [50, 21, 10, 4, 'cloth2'], [24, 6, 6, 3.4, 'cloth4'], [57, 8, 5, 4, 'wheat'], [40, 13, 7, 5, 'paving'], [6, 7, 6, 4, 'cloth1'], [33, 24, 8, 2.6, 'wheat']],
    trees: [[3, 3, 'ancient'], [3, 21, 'oak'], [59, 3, 'oak'], [60, 21, 'birch'], [37, 3, 'oak']],
    monuments: [
      { model: 'souptable', blocks: [3, 1], wide: 4, tall: 2.2, even: true, at: [[40, 8]] },
      { model: 'yespost', wide: 2.4, tall: 3.4, even: true, at: [[24, 8], [57, 22]] },
      { model: 'windvane', wide: 1.8, tall: 4, even: true, at: [[9, 20], [46, 23], [16, 9]] },
      { model: 'ballotbox', wide: 2, tall: 2, even: true, at: [[56, 10], [4, 10]] },
      { model: 'shutters', blocks: [2, 1], wide: 2.8, tall: 3.2, even: true, at: [[10, 11], [36, 12]] },
      { model: 'souptable', blocks: [2, 1], wide: 2.6, tall: 1.8, even: true, at: [[24, 22], [50, 9]] },
    ],
    folk: [
      { name: "Alphonsine, qui a eu le dernier mot", art: 'mira', at: [18, 17], text: [
        "Alphonsine met le couvert pour deux, sans regarder : assiette, cuillère, salière au milieu.",
        "Bonjour. Vous pouvez dire ce que vous voulez, je serai d'accord. Non. Excusez. C'est lui. C'est moi qui parle comme lui, à force.",
        "Il est dans le pré, à côté. Il regarde le temps. Si je dis qu'il va pleuvoir, il prend son parapluie."] },
      { name: "Clémentine, marchande de quatre-saisons", art: 'lys', at: [54, 18], text: [
        "Clémentine tient une poire dans chaque main et attend qu'on la contredise sur le prix.",
        "Je dis trois sous. On me dit trois sous. Je dis dix. On me dit dix. J'ai essayé mille. On m'a dit mille, avec le sourire.",
        "Alors je donne. C'est plus simple, et ça me rend triste."] },
    ],
    inn: {
      notice: ["\"AUBERGE COMME VOUS VOULEZ. Chambres comme vous voulez, soupe comme vous voulez.\"", "Au menu, sous le titre, rien : la patronne attend qu'on décide.", "Une clef pend à un clou, avec une étiquette : \"N'importe quelle porte.\""],
      keeper: { name: "Aglaé, aubergiste", text: ["Aglaé essuie un verre depuis votre arrivée.", "Qu'est-ce que vous voulez manger ? Non, dites-le. Parce que moi, quoi que vous disiez, ce sera une excellente idée.", "Ce que je voudrais ? Qu'un client renvoie son assiette. Juste une fois. Je saurais enfin si je sais cuisiner."] },
    },
    workshop: {
      notice: ["Une forge éteinte et des girouettes en fer, posées en tas, qui tournent toutes vers la porte quand on entre.", "\"AMAND, FERRONNIER. Girouettes justes. Garanties contre tous les vents.\" On a ajouté au crayon : \"Sauf le vôtre.\"", "Au mur, sous verre, un coq de fer tordu : \"Le dernier qui tenait tête à l'est.\""],
      keeper: { name: "Amand, ferronnier", text: ["Amand redresse une girouette d'un coup de marteau. Elle se retourne aussitôt vers lui.", "Je les faisais pour montrer le vent. Elles montrent le dernier qui a parlé.", "Je peux river des ressorts de nuque à votre protection. Ça amortit tout ce qu'on vous dit."],
        service: { kind: 'upgrade', stat: 'armor', amount: 3, item: 'accord.material', count: 3,
          label: "Faire river sa protection (+3 défense) / 3 Ressorts de nuque",
          hint: "Amand peut river des ressorts de nuque à votre protection.",
          done: "Il aplatit les ressorts un à un, les rive en rang et donne un grand coup dessus pour voir. Cela rebondit.",
          result: "Vos coutures sont doublées de ressorts. Défense +3." } },
    },
    rumors: {
      done: "Hier, deux voisins se sont fâchés pour une haie. On est venu de tout le pays les écouter. Certains avaient apporté leur chaise.",
      choices: ["Le mulet s'est mis en route pour contredire tout le monde. On le suit à distance, en espérant qu'il recommence.", "Le mulet est toujours au milieu du chemin. On lui apporte des avis, qu'il refuse un à un."],
      errand: "Sous la mairie, il y a la cave aux avis. Clémentine dit qu'on y a descendu les peut-être et les ça dépend.",
      finale: "Justin est passé. Il a dit que la soupe d'Aglaé manquait de sel. Elle l'a embrassé.",
      usual: "Vous voilà. Vous avez fait bon voyage, sans doute. Ou pas. Comme vous voulez.",
    },
  },

  hamlet: {
    name: "Va-Pour", subtitle: "On finit toujours par dire oui", size: [84, 32], ground: 'grass',
    cloth: { check: 5, ground: ['grass', 'moss'] },
    arrive: [42, 26], exit: [42, 29], camp: [47, 21],
    rest: "Le lit est dur ou mou, comme vous voulez. Vous rêvez qu'on vous refuse du dessert, et vous vous réveillez apaisé.",
    patches: [[42, 6, 5, 2.4, 'cloth4'], [8, 25, 5, 3, 'cloth1'], [76, 25, 5, 3, 'wheat'], [62, 25, 7, 3, 'paving']],
    ways: [{ width: 1.3, points: [[42, 29], [42, 17]] }, { width: 1.7, points: [[5, 17], [79, 17]] }],
    houses: [[12, 9, 'LOGIS'], [30, 9, 'ÉPICERIE'], [58, 9, 'AVOCAT']],
    monuments: [
      { model: 'souptable', blocks: [3, 1], wide: 3.8, tall: 2.1, even: true, at: [[24, 25], [62, 25]] },
      { model: 'windvane', wide: 1.8, tall: 4, even: true, at: [[36, 24], [50, 24], [6, 13]] },
      { model: 'ballotbox', wide: 1.8, tall: 1.8, even: true, at: [[19, 14], [66, 14]] },
      { model: 'yespost', wide: 2.4, tall: 3.2, even: true, at: [[44, 8], [12, 23], [74, 8]] },
      { model: 'shutters', blocks: [2, 1], wide: 2.8, tall: 3, even: true, at: [[25, 6], [52, 7]] },
      { model: 'souptable', blocks: [2, 1], wide: 2.6, tall: 1.8, even: true, at: [[33, 21], [54, 21], [70, 13]] },
    ],
    trees: [[3, 27, 'oak'], [79, 27, 'birch']],
    signs: [{ id: 'sign-counter', at: [45, 26], name: "Le compte rendu du conseil", text: ["\"VA-POUR. Conseil du mois. Quarante et une motions, quarante et une adoptées.\"", "Dessous, au charbon : \"MÊME LA MIENNE, QUI DISAIT LE CONTRAIRE DE LA PREMIÈRE.\""] }],
    folk: [
      { name: "Thibaut, contradicteur au chômage", art: 'orren', at: [30, 19], text: [
        "Thibaut est accoudé à rien, dans la pose d'un homme au comptoir.",
        "J'étais contre tout. La pluie, le beau temps, la nouvelle fontaine. Maintenant on est d'accord avant que j'aie fini. Je n'arrive plus à finir.",
        "Hier, je me suis disputé avec mon miroir. Il était d'accord aussi."] },
      { name: "Solenn, huit ans", art: 'mira', at: [54, 19], text: [
        "Solenn bâille à se décrocher la mâchoire et refuse de fermer les yeux.",
        "Maman dit : comme tu veux. Papa dit : comme tu veux. Moi, je veux qu'on me dise que non.",
        "J'ai mangé de la moutarde à la cuillère. Personne n'a rien dit. C'était très mauvais."] },
      { name: "Timothée, sept ans", art: 'bard', at: [20, 19], text: [
        "Timothée dessine avec un charbon, la langue entre les dents.",
        "C'est un chat. Tout le monde dit qu'il est très beau. Moi, je vois bien qu'il a cinq pattes.",
        "Je voudrais quelqu'un qui me dise : recommence les oreilles. Après, je recommencerais les oreilles."] },
    ],
    rumors: {
      done: "Solenn a été envoyée au lit. Elle a protesté. Tout le hameau est sorti écouter.",
      lair: "Quelqu'un est descendu à la Cave aux Non et a ouvert un bocal. On a entendu \"Sûrement pas\" jusqu'à la rivière.",
      usual: "Ici, on est d'accord. C'est reposant une semaine.",
    },
    master: {
      notice: ["Des codes reliés en rouge jusqu'au plafond, tous ouverts à la page des objections.", "Au mur, un dessin d'audience : un avocat debout, le doigt levé, et un juge qui dort.", "\"On ne dit pas non pour avoir raison. On le dit pour que l'autre réponde.\""],
      keeper: { name: "Maître Venance, avocat sans contradicteur", text: ["Maître Venance a gardé sa robe noire et plaide contre le poêle.", "Depuis huit ans, le procureur me donne raison avant que j'aie ouvert la bouche. J'ai gagné quatre cents causes sans en défendre une.", "Vous avez l'air de savoir dire non. Venez, je vous apprends à le dire au moment où l'on ne s'y attend pas."] },
    },
  },

  zone: {
    since: 10,
    size: [240, 176],
    entry: [5, 88],
    onward: { at: [90, 172], land: [90, 167], to: 'coque', name: "Vers un pays où rien ne casse (niveaux 159 à 167)", after: { slain: ['accord.keep.foe'] } },
    hamlet: [150, 130],
    parts: [
      { name: "La Butte du Grand Oui", levels: '158 à 159', box: [170, 1, 69, 62], ground: ['cloth4', 'paving', 'cloth2'], strokes: 6, growth: { kinds: ['ancient'], thickets: 0.04, lone: 0.006 } },
      { name: "Le Bois des Après-Vous", levels: '155 à 158', box: [114, 66, 125, 109], ground: ['moss', 'grass', 'cloth4'], strokes: 7, growth: { kinds: ['oak', 'ancient', 'oak'], thickets: 0.12, lone: 0.018 } },
      { name: "Le Carrefour sans premier", levels: '153 à 155', box: [1, 1, 112, 78], ground: ['paving', 'grass', 'path'], strokes: 8, growth: { kinds: ['birch', 'oak'], thickets: 0.05, lone: 0.01 } },
      { name: "Les Prés aux girouettes", levels: '151 à 153', ground: ['grass', 'wheat', 'moss'], strokes: 7, growth: { kinds: ['birch', 'oak', 'oak'], thickets: 0.07, lone: 0.012 } },
    ],

    channels: [{ width: 3, points: [[114, 1], [108, 30], [118, 58], [112, 88], [108, 118], [118, 148], [112, 175]] }],
    ponds: [[30, 162, 5], [78, 166, 4], [20, 64, 4], [62, 12, 5], [142, 8, 4], [204, 86, 4], [232, 148, 4], [160, 168, 4], [92, 116, 4]],
    fields: [[10, 146, 24, 14], [86, 130, 18, 14], [156, 96, 24, 10], [10, 8, 24, 10], [60, 68, 20, 10]],

    walls: [
      { box: [188, 12, 40, 32], floor: 'plank', gaps: [[202, 43, 12, 1]] },
    ],
    ridges: [
      { width: 1.3, height: 0.6, points: [[26, 106], [42, 102], [50, 106]] },
      { width: 1.3, height: 0.6, points: [[56, 158], [68, 152], [80, 156]] },
      { width: 1.3, height: 0.7, points: [[66, 60], [84, 64]] },
      { width: 1.4, height: 0.7, points: [[138, 112], [152, 106], [164, 110]] },
      { width: 1.4, height: 0.7, points: [[178, 122], [192, 116]] },
      { width: 1.4, height: 0.8, points: [[136, 40], [156, 36]] },
      { width: 1.4, height: 0.8, points: [[210, 76], [228, 74]] },
    ],

    ways: [
      // The long road from the gate, over the bridge, into the woods.
      { width: 1.8, points: [[2, 88], [22, 88], [40, 94], [62, 92], [84, 88], [100, 88], [124, 88], [136, 92]] },
      // The crossroads where nobody goes first.
      { width: 1.6, points: [[52, 92], [52, 46], [52, 10]] },
      { width: 1.6, points: [[8, 46], [52, 46], [100, 46]] },
      { width: 1.3, points: [[52, 46], [68, 36], [84, 30], [84, 24]] },
      // The meadows.
      { width: 1.3, points: [[40, 94], [34, 118], [40, 140], [58, 150], [76, 150]] },
      { width: 1.2, points: [[62, 92], [70, 110], [56, 118]] },
      { width: 1.2, points: [[22, 88], [20, 112], [14, 140], [12, 158]] },
      { width: 1.2, points: [[76, 150], [90, 162], [90, 168]] },
      // And on, south, to the next country.
      { width: 1.2, points: [[90, 168], [90, 172]] },
      // East of the river: the hamlet, the woods and the hill.
      { width: 1.6, points: [[136, 92], [140, 116], [150, 130]] },
      { width: 1.6, points: [[136, 92], [150, 76], [170, 66], [192, 60], [208, 52], [208, 42]] },
      { width: 1.3, points: [[150, 130], [176, 142], [194, 136], [206, 126]] },
      { width: 1.2, points: [[150, 130], [140, 150], [134, 164]] },
      { width: 1.2, points: [[176, 142], [196, 160], [218, 164]] },
      { width: 1.2, points: [[194, 136], [218, 120], [228, 100]] },
      { width: 1.2, points: [[170, 66], [150, 50], [138, 30], [150, 20]] },
      { width: 1.2, points: [[208, 40], [208, 20]] },
    ],

    monuments: [
      { model: 'windvane', wide: 2.2, tall: 4.8, even: true, at: [[14, 92], [30, 96], [72, 96], [132, 84], [160, 70], [184, 58]] },
      { model: 'yespost', wide: 2.8, tall: 4, even: true, at: [[44, 40], [60, 40], [44, 52], [60, 52], [128, 96]] },
      { model: 'ballotbox', blocks: [2, 1], wide: 3, tall: 3, even: true, at: [[46, 112], [96, 24], [164, 30], [122, 120]] },
      { model: 'souptable', blocks: [3, 1], wide: 4.4, tall: 2.6, even: true, at: [[66, 130], [24, 128], [160, 134]] },
      { model: 'shutters', blocks: [3, 1], wide: 4, tall: 4.6, even: true, at: [[218, 30], [196, 20], [224, 18]] },
      { model: 'windvane', wide: 1.8, tall: 3.8, spread: [8, 6, 96, 66, 18, 0.6] },
      { model: 'souptable', blocks: [2, 1], wide: 2.6, tall: 1.8, spread: [6, 100, 96, 72, 16, 0.6] },
      { model: 'ballotbox', blocks: [2, 1], wide: 2.4, tall: 2.4, spread: [120, 6, 46, 58, 12, 0.6] },
      { model: 'yespost', wide: 2.2, tall: 3.4, spread: [120, 96, 112, 76, 24, 0.5] },
    ],

    clearings: [[5, 88, 5], [150, 130, 4], [136, 92, 4], [52, 46, 8], [84, 27, 5], [102, 88, 4], [122, 88, 4], [208, 52, 5], [208, 28, 11], [206, 127, 5]],

    places: {
      relic: [20, 20], resources: [[12, 170], [98, 160], [232, 122]], lore: [[100, 12], [10, 160]],
      puzzle: [150, 20], stranger: [38, 30], supplies: [90, 170], foes: [[60, 124], [172, 154]], boss: [208, 22],
    },

    creatures: [
      { foe: 0, glyph: 'shade', at: [[18, 102, 151], [30, 114, 151], [46, 130, 152], [28, 140, 152], [64, 142, 152], [84, 120, 153], [88, 146, 153]] },
      { foe: 1, glyph: 'shade', at: [[30, 70, 154], [24, 36, 154], [68, 58, 154], [82, 40, 154], [36, 22, 155], [70, 20, 155], [96, 68, 155]] },
      { foe: 2, glyph: 'shade', at: [[130, 148, 155], [146, 164, 156], [164, 156, 156], [188, 150, 157], [224, 144, 157], [216, 108, 157], [184, 98, 156]] },
      { foe: 3, glyph: 'shade', at: [[140, 66, 157], [152, 54, 157], [172, 34, 158], [182, 76, 158], [174, 16, 158], [230, 64, 158]] },
    ],

    camps: [
      { id: 'camp-door', at: [10, 82], name: "Un feu, de l'avis de tous" },
      { id: 'camp-bridge', at: [100, 95], name: "La barque de Bastienne, tirée au sec" },
      { id: 'camp-square', at: [188, 54], name: "La lampe sous les pancartes" },
    ],
    chests: [
      { id: 'chest-spoons', at: [14, 168], name: "Une caisse de cuillères dépareillées", loot: { tonic: 2 }, gold: 176 },
      { id: 'chest-refused', at: [96, 170], name: "Une boîte de lettres refusées", loot: { elixir: 1 }, gold: 186 },
      { id: 'chest-votes', at: [100, 30], name: "Une urne oubliée", loot: { elixir: 1 }, gold: 194 },
      { id: 'chest-shavings', at: [230, 168], name: "Un coffre de copeaux", loot: { tonic: 2 }, gold: 170 },
      { id: 'chest-hinges', at: [232, 84], name: "Un sac de gonds de volets", loot: { elixir: 1 }, gold: 202 },
      { id: 'chest-caps', at: [124, 8], name: "Une malle de chapeaux ôtés", loot: { elixir: 1 }, gold: 210 },
    ],
    signs: [
      { id: 'sign-door', at: [9, 92], name: "Une pancarte, à l'entrée", text: ["\"BIENVENUE, SI VOUS VOULEZ.\"", "Dessous, d'une autre main : \"Ou pas.\" Barré. Récrit : \"Comme vous voulez.\""] },
      { id: 'back-crossroads', at: [57, 50], name: "Un carrefour", text: ["Quatre flèches, aux quatre bras. Sur chacune : PAR LÀ, SI TU VEUX.", "Une charrette est arrêtée au milieu depuis si longtemps que de l'herbe pousse dans les roues. Le cocher attend qu'on lui dise."] },
      { id: 'back-market', at: [78, 152], name: "Un étal de marché", text: ["Une ardoise : POMMES. PRIX : LE VÔTRE.", "Les pommes sont restées là, ridées. Personne n'a osé proposer un prix qu'on aurait accepté."] },
      { id: 'back-weathervane', at: [36, 128], name: "Une girouette basse", text: ["Un coq de fer, à hauteur d'homme. Vous lui parlez : il se tourne vers votre bouche.", "Vous parlez de l'autre côté. Il se tourne aussi. Il a l'air épuisé."] },
      { id: 'sign-bridge', at: [104, 82], name: "Un panneau devant le pont", text: ["\"PONT. LA PRIORITÉ EST À L'AUTRE.\"", "De chaque côté, on attend. On s'est apporté des pliants."] },
      { id: 'mark-shutter', at: [132, 168], name: "Un volet tombé", text: ["Un volet vert, démonté, posé contre un arbre, les gonds rouillés.", "Au dos, à la craie, deux colonnes de bâtons : AVANT LA SOUPE, APRÈS LA SOUPE. Elles ont exactement la même longueur."] },
      { id: 'mark-salt', at: [220, 168], name: "Une salière dans les racines", text: ["Une petite salière en bois, coincée entre deux racines. Le sel a pris l'humidité et fait un seul bloc.", "Autour du col, une ficelle avec deux noeuds : un pour chaque avis."] },
      { id: 'mark-cherry', at: [226, 96], name: "Un cerisier", text: ["Un grand cerisier. Sur le tronc, une marque de hache, une seule, à peine entamée.", "Juste à côté, gravé au couteau : \"On le garde.\" Puis, d'une autre écriture : \"D'accord.\""] },
      { id: 'sign-threshold', at: [204, 56], name: "Un écriteau au pied de la butte", text: ["\"ICI, TOUT EST ACCORDÉ. Demandez, hochez, rentrez chez vous.\"", "Une petite main a ajouté : \"Et si je veux pas ?\""] },
    ],
    people: [
      { id: 'folk-bastienne', at: [104, 94], name: "Bastienne, passeuse", text: "Je demande aux gens s'ils veulent traverser. Ils me demandent si je veux. Nous en sommes là depuis le printemps." },
      { id: 'folk-justin', at: [24, 80], name: "Justin, à côté de chez lui", text: "Beau temps, hein ? Oui, vous avez raison, plutôt gris. Il y en a qui le disent bleu, ils ont raison aussi." },
      { id: 'folk-nadege', at: [58, 98], name: "Nadège, cantonnière", text: "J'ai demandé à la route si elle voulait être balayée. Je plaisante. Presque." },
      { id: 'folk-maximin', at: [48, 62], name: "Maximin, notaire", text: "Je signe tout ce qu'on m'apporte. Hier, un monsieur a acheté la lune. Le prix lui convenait, à moi aussi." },
      { id: 'folk-delphine', at: [72, 134], name: "Delphine, collectionneuse", text: "Je collectionne les lettres de refus. Je n'en trouve plus une. Les anciennes se vendent très cher, parce que tout se vend au prix demandé." },
      { id: 'folk-rodolphe', at: [46, 14], name: "Rodolphe, horloger", text: "Mes horloges sont toutes à l'heure qu'on veut. Demandez midi, il est midi. Je les hais." },
      { id: 'folk-ophelie', at: [156, 120], name: "Ophélie, institutrice", text: "Deux et deux ? Cinq, si vous y tenez. Les enfants y tiennent beaucoup, à cinq." },
      { id: 'folk-hyppolite', at: [200, 148], name: "Hyppolite, bûcheron", text: "Je devais abattre le cerisier. On m'a dit oui, puis non, et j'ai dit oui aux deux. Ma hache est restée une seconde dedans." },
      { id: 'folk-mirabel', at: [142, 56], name: "Iris, qui fait la queue", text: "Je suis la dernière. La première est au pont. Elle aussi m'a dit que j'étais la première." },
      { id: 'folk-together', at: [200, 34], name: "Alphonsine et Justin, à table", text: "\"C'était en mai.\" \"Juin.\" \"Mai, tête de mule.\" \"Juin, vieux menteur.\" La soupe refroidit. Ils n'ont jamais eu l'air aussi bien.", after: { finished: ['accord.turn'] } },
      { id: 'folk-little', at: [206, 18], name: "Le Grand Oui, en petit", text: "Il tient dans la main. Vous lui demandez s'il va bien. Il réfléchit longtemps, et remue la tête de gauche à droite, très fier.", after: { slain: ['accord.keep.foe'] } },
    ],
    lights: [[208, 32], [196, 24], [224, 24], [52, 46], [150, 130]],

    barrier: { id: 'bothshutters', y: 43, from: 202, to: 213, skin: 'shutter', name: "Les volets de la butte", text: ["Deux grands volets verts barrent la route, d'un mur à l'autre. Faut-il les ouvrir avant la soupe, ou après ? Personne n'ose trancher.", "Vous tirez : ils veulent bien. Vous poussez : ils veulent bien aussi. Il faudrait savoir ce qui a été demandé. Au bout du chemin, au nord, il y a une toile cirée."] },
    passes: [{ id: 'bridge', x: 112, from: 82, to: 94, after: 'lair.boss', skin: 'crossing', name: "Le pont où l'on se cède le passage", text: ["Des gens des deux côtés, chapeau à la main. \"Après vous.\" \"Je vous en prie.\" \"Non, non.\"", "Personne ne passera tant qu'une séance n'aura pas été levée quelque part."] }],
  },

  errands: [
    {
      id: 'accord.chapter1', chapter: 1, share: 'chapter', town: 'accord.town', giver: 'accord.town.folk0', name: "Par là, si tu veux",
      offer: ["Alphonsine plie un torchon en quatre, puis le déplie.", "\"Vous voulez voir ce que c'est ? Allez au carrefour, à l'étal de la foire et sous la girouette basse. Regardez bien : tout le monde y est d'accord.\"", "\"Moi, je n'y vais plus. Chaque fois que j'ouvre la bouche, on me répond oui.\""],
      reminder: "Trois choses à voir à l'ouest de la rivière : un carrefour, un étal de marché et une girouette.",
      complete: ["Vous dites le carrefour, quatre flèches qui disent la même chose. Alphonsine hoche la tête, et s'arrête aussitôt, comme si elle s'était brûlée.", "Vous dites l'étal et les pommes ridées. \"C'étaient des reinettes ?\" C'en étaient. \"Il ne les aime pas. Enfin, il ne les aimait pas.\"", "Vous dites la girouette, qui se tourne vers la bouche de qui parle. Elle reste longtemps sans rien dire. \"Il fait cela\", dit-elle. \"Il se tourne vers moi.\""],
      after: "Alphonsine a sorti une seconde salière. Elle ne sait pas encore où la poser.",
      needs: [
        { kind: 'event', event: 'read:accord.back-crossroads', label: "Carrefour regardé" },
        { kind: 'event', event: 'read:accord.back-market', label: "Étal regardé" },
        { kind: 'event', event: 'read:accord.back-weathervane', label: "Girouette essayée" },
      ],
      reward: { gold: 280, xp: 20, item: 'tonic', count: 2 },
    },
    {
      id: 'accord.chapter2', chapter: 2, share: 'chapter', requires: ['accord.chapter1'], town: 'accord.wild', giver: 'accord.folk-bastienne', name: "L'enveloppe",
      offer: ["Bastienne tient sa perche à deux mains, sans s'en servir.", "\"Le pont est bouché par des gens qui se cèdent le passage. C'est le Président, à la Chambre des Unanimes, qui les fait voter, et ils votent tous pareil.\"", "\"La Chambre est au nord, passé le carrefour. On dit qu'on y garde les papiers du premier soir. Rapportez-moi ce qu'ils disent, et faites lever la séance.\""],
      reminder: "La Chambre des Unanimes s'ouvre au nord, passé le carrefour. Lire les papiers du premier soir et faire tomber le Président.",
      complete: ["Le Président tombe, et sur le pont, quelqu'un dit enfin : \"Non, moi d'abord.\" Il passe. Les autres le suivent en protestant.", "\"Et les papiers ?\" Vous les dites. Une enveloppe de ce soir-là, avec une écriture d'homme : \"Elle a raison pour les volets. Je le lui dirai demain, au petit déjeuner.\"", "Bastienne enfonce sa perche dans la vase et ne la retire pas. \"Il allait le lui dire\", répète-t-elle. \"Au petit déjeuner, il disait oui à tout. Ça ne voulait plus rien dire.\""],
      after: "Le pont est ouvert. On s'y dispute la première place, et Bastienne écoute les yeux fermés, comme de la musique.",
      needs: [{ kind: 'event', event: 'read:accord.lair.enveloppe', label: "Enveloppe lue" }, { kind: 'defeated', id: 'accord.lair.boss', label: "Président renversé" }],
      reward: { gold: 300, xp: 20, item: 'accord.material', count: 3 },
    },
    {
      id: 'accord.chapter3', chapter: 3, share: 'chapter', requires: ['accord.chapter2'], town: 'accord.hamlet', giver: 'accord.hamlet.folk0', name: "Les trois grandes querelles",
      offer: ["Thibaut repousse un verre auquel il n'a pas touché.", "\"Au comptoir, mes plus beaux duels, c'était contre ces deux-là. Ils venaient le samedi, et ils repartaient fâchés et bras dessus bras dessous.\"", "\"Leurs trois grandes querelles sont dans le Bois : le volet, la salière et le cerisier. Allez voir si elles tiennent encore.\""],
      reminder: "Dans le Bois des Après-Vous : un volet tombé, une salière dans les racines et un cerisier.",
      complete: ["Vous dites le volet et ses deux colonnes de bâtons. Thibaut grogne : \"Même longueur. J'ai tenu les comptes moi-même, et j'ai triché pour que ce soit égal.\"", "La salière, et son sel en un seul bloc. \"Elle disait pas assez, il disait trop. Ou le contraire. Je ne sais plus, et c'était toute la beauté.\"", "Le cerisier, avec sa seule entaille. Thibaut se tait longtemps. \"D'accord\", lit-il. \"Il n'avait jamais écrit ce mot-là avant. Je connais son écriture : la main tremble.\""],
      after: "Thibaut a parié avec lui-même que les cerises seraient acides cette année. Il espère perdre.",
      needs: [
        { kind: 'event', event: 'read:accord.mark-shutter', label: "Volet vu" },
        { kind: 'event', event: 'read:accord.mark-salt', label: "Salière vue" },
        { kind: 'event', event: 'read:accord.mark-cherry', label: "Cerisier vu" },
      ],
      reward: { gold: 320, xp: 20, item: 'elixir', count: 1 },
    },
    {
      id: 'accord.chapter4', chapter: 4, share: 'chapter', requires: ['accord.chapter3'], town: 'accord.hamlet', giver: 'accord.hamlet.folk1', name: "Le dernier non",
      offer: ["Solenn a les yeux rouges et une couverture sur les épaules.", "\"Personne ne me dit d'aller me coucher. Ça fait trois nuits.\"", "\"Les non sont tous à la cave, dans le Bois. Il y en a un qui est à Justin, le tout dernier. Allez lire son étiquette. Je veux savoir à quoi ça sert, un non.\""],
      reminder: "La Cave aux Non s'ouvre dans le Bois des Après-Vous. Lire la dernière étiquette et renverser le Grand Non.",
      complete: ["Vous dites l'étiquette : \"Dit à table, à huit heures et quart, à propos du cerisier. Pas pour gagner. Pour la voir s'énerver : elle est belle quand elle s'énerve.\"", "Solenn reste la bouche ouverte. \"On peut dire non pour ça ?\" On peut.", "Elle remonte sa couverture. \"Alors dites-le-moi.\" Non, dites-vous, tu ne restes pas debout. Elle sourit jusqu'aux oreilles, proteste pour la forme, et s'endort sur la marche."],
      after: "Solenn dort dix heures par nuit. Elle proteste toujours une fois avant, pour la politesse.",
      needs: [{ kind: 'event', event: 'read:accord.lair2.etiquette', label: "Dernière étiquette lue" }, { kind: 'defeated', id: 'accord.lair2.boss', label: "Grand Non renversé" }],
      reward: { gold: 340, xp: 20, item: 'elixir', count: 2 },
    },
    {
      id: 'accord.turn', requires: ['accord.chapter4'], town: 'accord.town', giver: 'accord.town.folk0', name: "Pas d'accord !",
      offer: ["Alphonsine a posé l'enveloppe et l'étiquette côte à côte sur la toile cirée.", "\"Il allait me donner raison. Et il disait non rien que pour me regarder.\" Elle se tait un moment. \"Et moi, j'ai voulu avoir le dernier mot.\"", "\"Tant que le Grand Oui est sur la butte, je l'aurai jusqu'à ma mort. Je n'en veux plus. Allez le faire tomber. Je veux qu'il me dise que j'ai tort.\""],
      reminder: "Le Grand Oui est sur la butte, au nord-est, derrière les volets. Il faut le vaincre.",
      complete: ["Le soir. La soupe, la toile cirée, les deux chaises. Alphonsine pose sa cuillère : \"On s'est rencontrés en juin, au lavoir.\"", "Justin avale sa soupe. Il lève les yeux. Il ouvre la bouche, la referme, la rouvre. \"Non\", dit-il. Elle ne bouge plus. \"C'était en mai, à la foire. Tu tenais une gaufre et tu m'en as mis plein la manche.\"", "Elle met la main devant sa figure. \"Menteur\", dit-elle à travers ses doigts. \"Têtue\", dit-il, et il lui passe la salière, qu'elle n'a pas demandée."],
      after: "Ils se disputent tous les soirs. Les voisins ferment leurs fenêtres, puis les rouvrent pour entendre.",
      needs: [{ kind: 'defeated', id: 'accord.keep.foe', label: "Grand Oui renversé" }],
      reward: { gold: 310, xp: 20, item: 'elixir', count: 1 },
    },
    {
      id: 'accord.depths', town: 'accord.town', giver: 'accord.town.folk1', name: "La cave aux avis",
      offer: ["Clémentine pèse des poires sans regarder la balance.", "\"Sous la mairie, on a descendu les avis dont personne ne veut plus : les peut-être, les ça dépend. Allez voir s'il en reste un de vivant.\"", "\"Et si on vous demande le vôtre, en bas, donnez-le. N'importe lequel.\""],
      reminder: "Terminer une expédition dans les profondeurs de Comme-Tu-Veux.",
      complete: ["\"Alors ?\" Vous dites que vous avez vu des toiles d'araignée, et que vous n'avez pas aimé.", "Clémentine ferme les yeux. \"Pas aimé\", répète-t-elle, comme on goûte un fruit mûr.", "Elle vous fait un prix, puis se reprend : \"Non. Deux sous de plus.\" Elle en tremble de bonheur."],
      after: "Clémentine marchande avec tout le monde, et perd exprès une fois sur deux.",
      needs: [{ kind: 'event', event: 'rift:accord', label: "Expédition de Comme-Tu-Veux terminée" }],
      reward: { gold: 266, xp: 20, item: 'accord.material', count: 2 },
    },
    {
      id: 'accord.nodders', town: 'accord.wild', giver: 'accord.folk-nadege', name: "Les têtes qui hochent",
      offer: ["Nadège appuie son balai contre un pliant.", "\"Ces chiens à ressort me suivent en disant oui. À la troisième heure, on commence à les croire.\"", "\"Il y en a trois gros dans les Prés. Calmez-leur la nuque.\""],
      reminder: "Trois hocheurs à ressort dans les Prés aux girouettes.",
      complete: ["\"Ils ne hochent plus ?\" Plus du tout.", "Nadège balaie trois coups dans le silence, puis s'arrête. \"Je peux penser à quelque chose sans qu'on l'approuve.\"", "Elle y pense longtemps. Elle ne dit pas à quoi, et cela lui fait un bien fou."],
      after: "Nadège balaie en désapprouvant tout bas les feuilles.",
      needs: [{ kind: 'slain', ids: ['accord.roam0-1', 'accord.roam0-2', 'accord.roam0-3'], label: "Hocheurs calmés" }],
      reward: { gold: 250, xp: 20, item: 'tonic', count: 3 },
    },
    {
      id: 'accord.vanes', town: 'accord.wild', giver: 'accord.folk-maximin', name: "Les girouettes du carrefour",
      offer: ["Maximin tient un registre où tout est signé d'avance.", "\"Les coqs de clocher sont descendus au carrefour. Ils tournent autour des voyageurs et approuvent leur route, quelle qu'elle soit. Deux se sont noyés ainsi.\"", "\"Non, personne ne s'est noyé. Mais trois coqs de moins, ce serait prudent.\""],
      reminder: "Trois girouettes dociles au Carrefour sans premier, au nord.",
      complete: ["\"Couchées ?\" Couchées.", "Maximin ouvre son registre, hésite, et ne signe pas la première page venue.", "Il regarde sa plume sèche avec une joie de jeune homme."],
      after: "Maximin a refusé une signature. Il a fait encadrer le papier.",
      needs: [{ kind: 'slain', ids: ['accord.roam1-1', 'accord.roam1-2', 'accord.roam1-3'], label: "Girouettes couchées" }],
      reward: { gold: 264, xp: 20, item: 'elixir', count: 1 },
    },
    {
      id: 'accord.refused', town: 'accord.wild', giver: 'accord.folk-delphine', name: "Les lettres refusées",
      offer: ["Delphine classe des enveloppes par couleur, faute de mieux.", "\"On dit qu'il reste, au sud des Prés, une boîte entière de lettres refusées. D'avant. Des vraies, avec des \"certainement pas\".\"", "\"Rapportez-la-moi. Je les lirai au coin du feu, une par soir.\""],
      reminder: "La boîte de lettres refusées est au sud des Prés aux girouettes, au bout du chemin.",
      complete: ["Elle prend la boîte sur ses genoux et en tire une au hasard.", "\"Monsieur, c'est non, et ne revenez pas avec vos poules.\" Elle la relit à voix haute.", "Elle la serre contre elle. \"Il a dû revenir\", dit-elle. \"Avec les poules. C'est sûr.\""],
      after: "Delphine lit ses refus aux voisins. Ils pleurent aux plus beaux.",
      needs: [{ kind: 'looted', id: 'accord.chest-refused', label: "Lettres rapportées" }],
      reward: { gold: 258, xp: 20 },
    },
    {
      id: 'accord.springs', town: 'accord.wild', giver: 'accord.folk-rodolphe', name: "L'horloge qui dit non",
      offer: ["Rodolphe retourne une horloge et la secoue près de son oreille.", "\"Apportez-moi quatre ressorts de nuque. J'en fais une horloge qui refuse de sonner l'heure qu'on lui demande.\"", "\"Elle sonnera la vraie. Personne n'en a entendu depuis huit ans.\""],
      reminder: "Quatre Ressorts de nuque : au bout des petits chemins, et sur les créatures.",
      complete: ["Il monte les ressorts un à un, les lunettes sur le front, et pose l'horloge sur la borne.", "Vous lui demandez minuit. Elle sonne onze heures moins le quart, sèchement.", "Rodolphe ôte ses lunettes. \"Elle n'est pas d'accord\", dit-il, et il la remonte très doucement."],
      after: "On vient de loin demander l'heure à l'horloge de Rodolphe, pour le plaisir de se la voir corriger.",
      needs: [{ kind: 'item', item: 'accord.material', count: 4, take: true, label: "Quatre Ressorts de nuque" }],
      reward: { gold: 330, xp: 20 },
    },
  ],
};
