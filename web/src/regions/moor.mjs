// Les Hautes-Landes: the whole region in one file. Pure data, no code.
// Every field is explained in docs/REGION_FORMAT.md. Check a change with
//   node tools/check-region.mjs moor
import lair from '../lairs/moor.mjs';

export default {
  lair,
  tale: "L'au revoir",
  story: { id: 'moor', name: 'Les Hautes-Landes', town: 'Ventepierre', theme: 'moor', rank: 9, keeperArt: 'nelle', bossArt: 'colossus',
    places: ['Le Chemin des pierres levées', 'Le Cercle des vents', 'Les Fosses de tourbe', 'Le Feu qui marche'],
    keeper: 'Orla, gardienne du feu nomade', main: 'Le feu qui change de place', material: 'Tourbe fumeuse', relic: 'Braise des quatre vents',
    weapon: 'Faux des hautes-herbes', armor: 'Cape de bruyère', boss: 'Le Berger de pierre', foes: ['Chien de bruyère', 'Ombre des fosses'],
    intro: 'Le vent porte les feux d\'une butte à l\'autre, et les pierres levées changent de place quand personne ne les compte. Orla suit le cercle depuis trois saisons sans retrouver deux fois la même route.',
    clue: 'Le vent ne se combat pas. Il se lit dans l\'herbe couchée et dans la pierre qui penche du côté où il souffle.',
    question: 'Quelle pierre indique le chemin du feu, ce soir ?', options: ['La pierre qui penche vers le vent', 'La pierre la plus haute', 'La pierre couverte de mousse'], answer: 0,
    lore: ['Les bergers des hautes-landes ne portaient pas leur feu : ils le déplaçaient avec les troupeaux, et le foyer restait ouvert à ceux qui suivaient la même route.', 'La grande pierre du cercle mesurait le vent, pas un tombeau. On y lisait les saisons avant de leur donner un nom.'],
    stranger: 'Un cartographe des vieux chemins', dilemma: 'Le cartographe veut fixer les pierres levées sur une carte immobile. Les bergers craignent qu\'elles cessent alors de bouger avec le vent.',
    choices: ['Laisser les pierres suivre le vent', 'Graver leur position pour les voyageurs'], aftermath: ['Les pierres reprennent leur ronde. Les bergers retrouvent leurs chemins sans carte.', 'Des bornes fixes marquent les anciens passages. Les voyageurs ne se perdent plus, mais le cercle ne bouge plus.'],
    relief: 'Les feux des hautes-landes se répondent d\'une butte à l\'autre, et chacun laisse une place libre autour du foyer.' },

  zone: {
    since: 6,
    // An errand of Ventepierre used to ask for a visit to the old circle screen.
    visits: { shrine: 'read:moor.circle-stone' },
    size: [184, 116],
    entry: [3, 34],

    parts: [
      { name: "Le Feu qui marche", levels: '36 à 37', box: [126, 54, 58, 62], ground: ['grass', 'rockfloor'],
        was: 'keep', arrive: [138, 78], growth: { kinds: ['rock', 'dead', 'bush'], thickets: 0.08, lone: 0.01 } },
      { name: "Le Cercle des vents", levels: '35 à 36', box: [76, 0, 108, 48], ground: ['grass', 'moss'],
        was: 'shrine', arrive: [84, 28], growth: { kinds: ['bush', 'pine', 'rock'], thickets: 0.12, lone: 0.014 } },
      { name: "Les Fosses de tourbe", levels: '35 à 36', box: [40, 60, 86, 56], ground: ['wetground', 'moss'],
        was: 'crypt', arrive: [78, 63], growth: { kinds: ['dead', 'bush', 'dead'], thickets: 0.18, lone: 0.02 } },
      { name: "Le Chemin des pierres levées", levels: '34 à 35', ground: ['grass', 'moss'],
        was: 'wild', arrive: [3, 34], growth: { kinds: ['bush', 'rock', 'dead'], thickets: 0.12, lone: 0.014 } },
    ],

    ponds: [[26, 92, 5], [166, 38, 4]],
    pools: [{ box: [44, 66, 80, 46], share: 0.3 }, { box: [4, 56, 36, 24], share: 0.12 }],

    ridges: [
      // The tor: a crown of rock around the walking fire.
      { width: 2.2, points: [[133, 62], [152, 57], [172, 64], [177, 80], [168, 98], [150, 103], [134, 96], [131, 80], [133, 62]] },
      { width: 1.8, points: [[1, 14], [18, 12], [30, 4]] },
      { width: 1.8, points: [[104, 50], [118, 48], [126, 40]] },
      { width: 1.8, points: [[4, 108], [24, 106], [40, 112]] },
    ],

    ways: [
      { width: 1.3, points: [[1, 34], [18, 36], [36, 30], [56, 34], [76, 30], [96, 26], [98, 25]] },
      { width: 1.1, points: [[56, 34], [62, 50], [78, 62], [96, 70], [114, 76], [131, 78], [152, 80]] },
      { width: 0.9, points: [[78, 62], [72, 78], [58, 90], [38, 96]] },
      { width: 0.9, points: [[36, 30], [30, 50], [16, 66], [12, 82]] },
      { width: 0.9, points: [[96, 26], [122, 20], [146, 26], [156, 34]] },
      { width: 0.9, points: [[96, 70], [98, 88], [110, 100]] },
      { width: 0.9, points: [[36, 30], [44, 16], [62, 10]] },
      { width: 0.9, points: [[146, 26], [130, 42], [118, 60], [114, 76]] },
    ],

    walls: [
      { box: [90, 80, 17, 15], floor: 'wetground', gaps: [[106, 86, 1, 3]] },
    ],

    monuments: [
      // The great circle, the avenue that leads to it, and stones that wandered off.
      { model: 'stoneA', paint: 'wall', wide: 1.3, tall: 3.4, ring: { at: [98, 23], radius: 10, count: 14 } },
      { model: 'stoneB', paint: 'wall', wide: 1, tall: 1.8, ring: { at: [98, 23], radius: 5, count: 7 } },
      { model: 'stoneA', paint: 'wall', wide: 1, tall: 2.8, at: [[14, 31], [20, 40], [27, 28], [33, 36], [42, 27], [47, 37], [52, 29], [62, 38], [66, 28], [73, 35], [80, 25]] },
      { model: 'stoneB', paint: 'wall', wide: 1, tall: 2.2, at: [[18, 60], [34, 48], [66, 14], [58, 8], [130, 16], [138, 30], [150, 22], [124, 52], [68, 56], [22, 74]] },
      { model: 'stoneA', paint: 'wall', wide: 1.2, tall: 3, ring: { at: [154, 80], radius: 9, count: 9 } },
      { model: 'fence', blocks: [4, 1], wide: 4, tall: 0.9, even: true, at: [[11, 28], [16, 26], [64, 86], [70, 88]] },
      { model: 'crate', wide: 1, tall: 0.9, at: [[63, 92], [66, 91], [113, 98]] },
    ],

    clearings: [[98, 24, 12], [154, 80, 12], [12, 34, 6], [78, 62, 4], [118, 78, 5], [13, 45, 7], [22, 45, 7], [29, 47, 5]],

    places: {
      relic: [65, 9], resources: [[11, 85], [158, 36], [112, 103]], lore: [[92, 20], [94, 90]],
      puzzle: [98, 22], stranger: [82, 32], supplies: [35, 98], foes: [[40, 32], [70, 80]], boss: [156, 80],
    },

    creatures: [
      { foe: 0, glyph: 'shade', at: [[24, 34, 34], [28, 53, 34], [14, 74, 35], [46, 14, 35], [68, 32, 35], [120, 22, 35], [150, 30, 36], [128, 45, 36]] },
      { foe: 1, glyph: 'shade', at: [[66, 54, 35], [86, 66, 35], [52, 92, 35], [100, 84, 36], [106, 97, 36], [146, 78, 37]] },
    ],

    camps: [
      { id: 'camp-herders', at: [59, 38], name: "Le feu des bergers" },
      { id: 'camp-tor', at: [120, 73], name: "Le feu sous la butte" },
    ],
    chests: [
      { id: 'chest-cairn', at: [9, 80], name: "Un cairn creux", loot: { tonic: 2 }, gold: 24 },
      { id: 'chest-ember', at: [165, 84], name: "Le coffre de braise", loot: { elixir: 1 }, gold: 36 },
      { id: 'chest-cutter', at: [114, 101], name: "La besace du tourbier", loot: { tonic: 1 }, gold: 28 },
      { id: 'chest-hill', at: [160, 32], name: "Un paquet sous la bruyère", loot: { tonic: 1 }, gold: 20 },
    ],
    signs: [
      { id: 'sign-stones', at: [8, 37], name: "La première pierre", text: ["Comptez les pierres à l'aller. Recomptez au retour.", "Si le nombre est le même, c'est que vous avez mal compté."] },
      { id: 'sign-split', at: [59, 31], name: "Le poteau battu par le vent", text: ["À l'est : le Cercle des vents.", "Au sud : les Fosses de tourbe, puis la butte où marche le feu."] },
      { id: 'sign-tor', at: [126, 75], name: "La pierre couchée", text: ["Le vent dresse un mur devant la butte.", "Le cercle, au nord, sait d'où il souffle."] },
      { id: 'circle-stone', at: [102, 27], name: "La pierre qui revient", text: ["Vous la saluez. Un souffle passe dans l'herbe, juste un.", "Elle n'était pas là il y a une lune. Elle y est, ce soir."] },
      { id: 'hearth-1', at: [44, 12], name: "Le foyer du nord", text: ["Des cendres froides, et une place laissée vide autour.", "\"Pour qui arrivera après nous.\""] },
      { id: 'hearth-2', at: [55, 94], name: "Le foyer des fosses", text: ["La tourbe fume encore sous la pierre.", "\"Nous sommes partis vers l'est. Le feu marche devant.\""] },
      // The tale: somebody has been leaving for twenty years, and her tea is still warm.
      { id: 'tale-kettle', at: [57, 42], name: "Une bouilloire tiède", look: 'moor-kettle', gone: { asked: 'moor.tale2' }, text: ["Une bouilloire de cuivre, posée sur un foyer froid. Vous attendez un bon moment, la main dessus. Elle ne refroidit pas.", "Il y a deux bols. L'un est vide. L'autre est plein, sous une soucoupe. Dessus, à la craie : \"Pour quand elle se réveillera.\""] },
      { id: 'tale-bag', at: [86, 30], name: "Un sac bouclé", look: 'moor-bag', gone: { asked: 'moor.tale2' }, text: ["Un sac de voyage, bouclé, prêt à partir. Dedans : un pain de ce matin, une serviette, un chapeau de soleil. C'est un sac pour trois semaines, pas davantage.", "La sangle est usée. On l'a recousue quatre fois. Les chaussures de marche, attachées dessus, ont des semelles toutes neuves."] },
      { id: 'tale-rut', at: [93, 36], name: "Un sentier très décidé", look: 'moor-rut', text: ["Un sentier creusé par une seule paire de pieds. Il s'éloigne du cercle, tout droit, d'un bon pas. Au bout de dix pas, il fait demi-tour.", "Il y a des centaines d'empreintes, les unes dans les autres. Toutes sont décidées. Toutes reviennent."] },
      { id: 'tale-stone1', at: [9, 42], name: "La pierre à un caillou", look: 'moor-stone', verb: 'Toucher', trial: 'moor.tale3', text: ["Une pierre percée, avec un caillou blanc au pied. On met l'oreille au trou, et on entend quelqu'un, très loin.", "\"Couvre-toi.\""] },
      { id: 'tale-stone2', at: [15, 42], name: "La pierre à deux cailloux", look: 'moor-stone', verb: 'Toucher', trial: 'moor.tale3', text: ["Elle est encordée à la première. Quand le vent passe dans le trou, il a une voix d'aubergiste.", "\"Tu as pris du pain ?\""] },
      { id: 'tale-stone3', at: [15, 48], name: "La pierre à trois cailloux", look: 'moor-stone', verb: 'Toucher', trial: 'moor.tale3', text: ["Personne ne la tire. C'est elle qui tire les autres, et cela se voit à sa façon de se tenir.", "\"Regarde où tu mets les pieds.\""] },
      { id: 'tale-stone4', at: [22, 48], name: "La pierre à quatre cailloux", look: 'moor-stone', verb: 'Toucher', trial: 'moor.tale3', text: ["Des générations d'oreilles ont poli le bord du trou. Il y en avait de très petites.", "\"Écris. Même trois mots.\""] },
      { id: 'tale-stone5', at: [22, 42], name: "La pierre à cinq cailloux", look: 'moor-stone', verb: 'Toucher', trial: 'moor.tale3', text: ["Celle-là parle bas. Il faut attendre que l'herbe se taise.", "\"On te garde ta place.\""] },
      { id: 'tale-stone6', at: [28, 42], name: "La pierre à six cailloux", look: 'moor-stone', verb: 'Toucher', trial: 'moor.tale3', text: ["Vous mettez l'oreille au trou. Rien. Ce n'est pas une pierre muette. C'est une pierre qui attend qu'on lui dise quelque chose."] },
      { id: 'tale-end', at: [28, 48], name: "Le foyer du bout", look: 'moor-hearth', gone: { slain: ['moor.tale-bouilloire'] }, text: ["Un cercle de pierres, propre, sans une cendre. On l'a balayé pour quelqu'un.", "C'est là que s'arrête la ligne des pierres percées. Après, c'est la route."] },
      { id: 'tale-bowl', at: [28, 49], name: "Un bol retourné", look: 'moor-bowl', after: { slain: ['moor.tale-bouilloire'] }, gone: { chose: { 'moor.tale5': ['say', 'keep', 'both'] } }, text: ["Un bol retourné sur la pierre chaude. Dessous, quelque chose de tout petit tape contre la faïence, poliment.", "Vous ne le soulevez pas. Ce n'est pas pour vous."] },
      { id: 'tale-days', at: [28, 47], name: "Vingt et un cailloux", look: 'moor-days', after: { chose: { 'moor.tale5': ['say'] } }, text: ["Une rangée de cailloux blancs, un par jour. Le soir, Enora en jette un dans la bruyère, sans se presser.", "À côté, un bol plein, sous sa soucoupe. Dessus, à la craie : \"Pour quand elle rentrera.\""] },
      { id: 'tale-unpacked', at: [27, 47], name: "Un sac défait", look: 'moor-unpacked', after: { chose: { 'moor.tale5': ['keep'] } }, text: ["Le sac est vide, ouvert en grand. Il prend l'air pour la première fois. Il restait des miettes de vingt ans au fond.", "Les chaussures de marche servent de pots. Il pousse une bruyère dans chacune."] },
      { id: 'tale-slate', at: [29, 48], name: "Une ardoise", look: 'moor-slate', after: { chose: { 'moor.tale5': ['both'] } }, text: ["\"Parties voir la mer. Le feu est chez Goulven, le thé est dans la boîte, les bols sont propres.\"", "En dessous, d'une autre écriture : \"AU REVOIR.\" C'est souligné trois fois."] },
      { id: 'tale-gust', at: [6, 42], name: "Un tourbillon d'herbe", look: 'moor-gust', trial: 'moor.tale3', after: { during: 'moor.tale3' }, gone: { told: ['trial:moor.tale3'] }, text: ["Un peu d'herbe et de bruyère tourne en rond devant la première pierre. C'est le vent d'ouest. Il voudrait entrer, et ne sait pas par où sortir.", "Goulven donnera le départ."] },
    ],
    duels: [{ id: 'tale-bouilloire', at: [32, 51], foe: 1, name: "La Bouilloire qui se retient", level: 36, after: { asked: 'moor.tale4' }, hold: 6, wait: ["Restez près d'elle. La Bouilloire sifflera", "Elle sifflera", "Le couvercle ne tient plus que d'un côté."],
      says: ["Elle frémit. Une bulle monte, hésite, et redescend.", "Le couvercle se soulève d'un doigt : \"Au...\" Il se referme aussitôt.", "Elle ronronne. Les cailloux dansent autour d'elle.", "\"Au re...\" Elle se mord le bec.", "Elle est toute rouge. Azénor se bouche les oreilles, par politesse."],
      own: { key: 'bouilloire', pattern: ['attack', 'gather', 'crush', 'attack'], element: 'feu', bestiary: ["On lui a confié un mot, il y a vingt ans, et elle n'a plus sifflé depuis. Elle avait peur qu'il s'échappe avec la vapeur.", "Quand elle chauffe, gardez : ce qui suit est énorme. Personne ne vous oblige à la vaincre. Restez six tours, et elle sifflera.", 'Eau'] },
      dawn: "Elle siffle. C'est une note très haute et très longue, et toute la lande se retourne. Un tout petit mot sort avec la vapeur. Azénor pose un bol dessus avant d'avoir entendu. Il ne reste qu'une bouilloire de taille ordinaire, un peu gênée." }],
    people: [
      { id: 'folk-goulven', at: [13, 37], name: "Goulven, chien de berger retraité", text: "On m'appelle comme ça. Je courais vite, avant." },
      { id: 'folk-enora', at: [63, 42], name: "Enora, porteuse de feu", text: "Un feu qui reste au même endroit finit par s'ennuyer.", gone: { slain: ['moor.tale-bouilloire'] } },
      { id: 'folk-tugdual', at: [100, 66], name: "Tugdual, coupeur de tourbe", text: "Les fosses rendent tout, mais jamais le jour où on le demande." },
      { id: 'folk-tally', at: [18, 45], name: "Un greffier assis sur son livre", text: "\"On m'a mis aux courants d'air. Je compte les bourrasques.\" Une rafale passe. \"Celle-là, je l'avais déjà.\"", after: { asked: 'moor.tale4' } },
      { id: 'folk-azenor', at: [26, 50], name: "Azénor, sur le départ", text: "\"Bon. J'y vais\", dit Azénor. Elle ne bouge pas.", after: { told: ['trial:moor.tale3'] }, gone: { chose: { 'moor.tale5': ['say', 'keep', 'both'] } } },
      { id: 'folk-enora-near', at: [32, 47], name: "Enora, à six pas de sa mère", like: 'moor.folk-enora', text: "\"Si je lui dis bonjour, c'est qu'elle était partie\", souffle Enora. \"Si je lui dis au revoir, c'est qu'elle s'en va. Alors je lui ai demandé si elle avait bien dormi.\"", after: { slain: ['moor.tale-bouilloire'] }, gone: { chose: { 'moor.tale5': ['say', 'keep', 'both'] } } },
      { id: 'folk-enora-say', at: [30, 47], name: "Enora, qui attend quelqu'un", like: 'moor.folk-enora', text: "\"Elle a dit trois semaines. Elle aura du retard, elle en a toujours eu.\" Enora est assise, les jambes étendues. On ne l'avait jamais vue assise.", after: { chose: { 'moor.tale5': ['say'] } } },
      { id: 'folk-enora-keep', at: [31, 48], name: "Enora, à côté de sa mère", like: 'moor.folk-enora', text: "\"Elle ronfle\", dit Enora, émerveillée. \"Je lui ai couru après pendant vingt ans, et elle ronfle.\"", after: { chose: { 'moor.tale5': ['keep'] } } },
      { id: 'folk-azenor-keep', at: [27, 50], name: "Azénor, sans son sac", like: 'moor.folk-azenor', text: "\"Je ne vais nulle part\", dit Azénor. Elle le répète, pour voir. \"Nulle part. Tiens. Cela se dit très bien.\" Elle regarde la route une seconde de trop, et elle remet de l'eau à chauffer.", after: { chose: { 'moor.tale5': ['keep'] } } },
    ],
    lights: [[94, 28], [103, 18], [150, 74], [150, 87], [162, 74], [98, 83]],

    barrier: { id: 'wind', x: 131, from: 70, to: 88, name: "Le mur de vent", text: ["Le vent vous repousse d'une main plate, sans colère.", "Le Cercle des vents, au nord, dit de quel côté l'aborder."] },
  },

  errands: [
    {
      id: 'moor.hearths', town: 'moor.wild', giver: 'moor.folk-enora', name: "Sur les traces du feu",
      offer: ["Enora porte une braise dans une corne, contre sa poitrine.", "Ma mère suivait le feu nomade. Deux de ses foyers doivent rester, un au nord et un dans les fosses.", "Allez les lire. Je veux savoir de quel côté elle est partie."],
      reminder: "Un foyer au nord du chemin, un autre à l'ouest des Fosses de tourbe.",
      complete: ["\"Vers l'est.\" Enora se tourne, la corne au creux des mains.", "\"Alors j'ai toujours marché dans le bon sens.\""],
      after: "Enora allume un petit feu et laisse une place vide à côté d'elle.",
      needs: [
        { kind: 'event', event: 'read:moor.hearth-1', label: "Foyer du nord trouvé" },
        { kind: 'event', event: 'read:moor.hearth-2', label: "Foyer des fosses trouvé" },
      ],
      reward: { gold: 56, xp: 20 },
    },
    {
      id: 'moor.hounds', town: 'moor.wild', giver: 'moor.folk-goulven', name: "Les mauvais chiens",
      offer: ["Goulven renifle le vent, par habitude.", "Quatre chiens de bruyère courent entre le chemin et les hauteurs. Ils n'ont jamais eu de troupeau. Ça rend méchant.", "Moi, j'ai passé l'âge. Vous, vous avez les dents."],
      reminder: "Quatre chiens : sur le chemin, au sud vers le cairn et au nord.",
      complete: ["Goulven hoche la tête, puis aboie une fois. On ne sait pas s'il plaisante.", "\"Bon travail. Voilà votre os.\" C'est une bourse."],
      after: "Goulven dort au soleil. Une oreille reste levée.",
      needs: [{ kind: 'slain', ids: ['moor.roam0-1', 'moor.roam0-2', 'moor.roam0-3', 'moor.roam0-4'], label: "Chiens de bruyère abattus" }],
      reward: { gold: 54, xp: 20, item: 'tonic', count: 3 },
    },
    {
      id: 'moor.satchel', town: 'moor.wild', giver: 'moor.folk-tugdual', name: "La besace de Tugdual",
      offer: ["Tugdual est couvert de tourbe jusqu'aux coudes.", "J'ai laissé ma besace au fond des fosses, au sud. J'ai couru, je l'avoue. Les ombres couraient mieux.", "Rapportez-la-moi. Gardez ce qu'il y a dedans, c'est le sac que j'aime."],
      reminder: "La besace est au bout du sentier, tout au sud des fosses.",
      complete: ["Tugdual enfile la bretelle et se tient aussitôt plus droit.", "\"Vingt ans qu'elle me suit. On ne laisse pas une amie dans un trou.\""],
      after: "Tugdual parle à sa besace. Elle est très bien élevée.",
      needs: [{ kind: 'looted', id: 'moor.chest-cutter', label: "Besace retrouvée" }],
      reward: { gold: 52, xp: 20, item: 'moor.material', count: 2 },
    },

    // --- L'au revoir: a child pretended to sleep, and somebody has been about to leave ever since.
    {
      id: 'moor.tale1', tale: 1, share: 'tale', requires: ['moor.hearths', 'moor.hounds'], town: 'moor.wild', giver: 'moor.folk-enora', name: "Une heure trop tard",
      offer: ["\"Vous savez lire un foyer. Alors lisez-moi celui-là.\" Enora montre une bouilloire, un peu à l'ouest. \"J'arrive toujours une heure après quelqu'un. À chaque camp, il y a cette bouilloire. Elle est tiède. Et il n'y a personne.\"",
        "\"À côté, on laisse un bol plein. Les premières années, je n'y touchais pas : ce n'était pas pour moi. Maintenant, je le bois. Il est beaucoup trop sucré. Exactement comme je l'aimais, petite.\"",
        "\"Regardez bien la bouilloire. Et le sac, sur la route du cercle. Et le sentier, juste au sud des grandes pierres. Dites-moi ce que cette personne fabrique.\""],
      reminder: "Examiner la bouilloire, à l'ouest d'Enora, le sac bouclé, sur le chemin du Cercle des vents, et le sentier, au sud du cercle.",
      needs: [
        { kind: 'event', event: 'read:moor.tale-kettle', label: "Bouilloire examinée, à côté d'Enora" },
        { kind: 'event', event: 'read:moor.tale-bag', label: "Sac examiné, sur le chemin du cercle" },
        { kind: 'event', event: 'read:moor.tale-rut', label: "Sentier examiné, au sud du cercle" },
      ],
      prompt: ["Vous racontez le pain de ce matin, les semelles neuves, les pas qui font demi-tour. Enora souffle sur sa braise sans la regarder.", "\"Alors ? Qu'est-ce qu'elle fabrique, cette personne ?\""],
      options: [
        { value: 'avoid', label: "Elle vous évite", wrong: "\"On ne sucre pas le thé de quelqu'un qu'on évite.\" Enora y pense tout de même. \"Ou alors avec du sel. Non. Regardez plutôt ce qu'il y a dans son sac.\"" },
        { value: 'back', label: "Elle vient de rentrer", wrong: "\"Quand on rentre, on défait son sac, et on met les pieds dessus.\" Elle secoue la tête. \"Celui-là est bouclé, et le pain est frais. Reprenez par le pain.\"" },
        { value: 'going', label: "Elle est en train de partir", line: ["\"En train de partir\", répète Enora. \"Avec une sangle recousue quatre fois. Une sangle, chez nous, cela tient cinq ans.\" Elle compte sur ses doigts. Elle s'arrête avant la fin.", "\"Il y a donc quelqu'un qui s'en va depuis vingt ans. Une heure devant moi. Et moi, je lave le bol.\" Elle regarde la vapeur. \"Qui met vingt ans à partir ?\""], reward: { gold: 56, xp: 20, item: 'tonic', count: 2 } },
      ],
      after: "Enora lave le bol, et le repose à l'endroit exact où elle l'a trouvé.",
    },
    {
      id: 'moor.tale2', tale: 2, share: 'tale', requires: ['moor.tale1'], town: 'moor.wild', giver: 'moor.folk-enora', name: "Bon, j'y vais",
      offer: ["\"Elle n'est plus là. La bouilloire. J'ai tourné le dos pour éternuer.\" Il reste trois cailloux, et un rond tiède dans l'herbe.",
        "\"Ma mère aussi bouclait son sac la veille. Azénor. Elle est partie un soir, voir la mer. Trois semaines. J'avais douze ans, et elle n'est jamais revenue. J'ai fini par me dire qu'elle suivait le feu. Alors je l'ai suivi.\" Enora tisonne. \"Enfin. Ce n'est pas la question.\"",
        "\"Des gens l'ont croisée, la personne au sac. Demandez à Goulven, au bout du chemin. À Tugdual, dans les fosses. À Senn et à Iselle, au village. Demandez-leur ce qu'elle attend, à la fin.\""],
      reminder: "Interroger Tugdual, dans les Fosses de tourbe, Goulven, à l'entrée de la lande, puis Senn et Iselle, à Ventepierre.",
      hears: {
        'moor.folk-tugdual': ["\"Elle me demande si la route des fosses est praticable. Je dis oui. Elle dit : 'Alors j'y vais.' Et elle reste là.\" Tugdual regarde sa besace, qui a l'air d'accord. \"C'est devenu une habitude. J'entretiens la route exprès.\"", "\"Une fois, je lui ai demandé ce qu'elle attendait. Elle a mis un doigt sur sa bouche. 'Chut. La petite dort.'\" Il baisse la voix. \"Il était quatre heures de l'après-midi.\""],
        'moor.folk-goulven': ["\"La dame au sac ? Je l'accompagne tous les matins jusqu'à la bosse du chemin. En haut, elle se retourne. Elle regarde un camp, toujours le même, celui de la porteuse de feu. Et c'est elle qui me ramène.\"", "\"Un jour, pour l'aider, j'ai pris le sac dans la bouche.\" Goulven toussote. \"À la main. J'ai fait dix pas. Elle a dit : 'Non, Goulven. On ne part pas comme ça.'\""],
        'moor.town.folk0': ["\"Quand quelqu'un s'en va, on le lui dit aux pierres percées. Un mot chacun. Le vent les garde, et on a le droit de partir. Pour elle, on y est tous allés, un soir, il y a vingt ans.\" Senn plisse les yeux. \"Tous. Je crois. On n'a pas compté.\"", "\"Je m'en souviens à cause du vieil homme. Il était pressé, et il nous a demandé la route d'un village avec un puits. On ne voyait pas lequel. Alors c'est lui qui nous l'a décrit, de mémoire, jusqu'à la troisième pierre de la margelle, celle qui bouge.\""],
        'moor.town.folk1': ["\"Elle m'a commandé un châle pour sa fille. À livrer à son retour. Taille douze ans.\" Iselle ouvre un coffre. Il est là, plié dans du papier. \"Elle repasse chaque hiver. 'Ne le donnez pas encore, je ne suis pas partie.'\"", "\"La porteuse de feu l'a vu, une fois. Elle l'a trouvé très joli. Elle l'a posé contre elle, pour rire. Il lui arrivait au coude.\""],
      },
      needs: [
        { kind: 'event', event: 'hear:moor.tale2:moor.folk-tugdual', label: "Tugdual entendu, dans les fosses" },
        { kind: 'event', event: 'hear:moor.tale2:moor.folk-goulven', label: "Goulven entendu, à l'entrée de la lande" },
        { kind: 'event', event: 'hear:moor.tale2:moor.town.folk0', label: "Senn entendu, à Ventepierre" },
        { kind: 'event', event: 'hear:moor.tale2:moor.town.folk1', label: "Iselle entendue, à Ventepierre" },
      ],
      prompt: ["Vous répétez tout : la bosse du chemin, la petite qui dort, le châle dans son papier. Enora a le bol entre les mains. Il est ébréché, juste sous son pouce.", "\"Elle a son pain, ses chaussures, et la route est praticable. Qu'est-ce qu'elle attend ?\""],
      options: [
        { value: 'wind', label: "Un vent favorable", wrong: "\"Ici, il souffle de tous les côtés. On n'a qu'à choisir.\" Enora montre l'herbe, couchée dans quatre sens. \"Non. En haut de la bosse, elle ne regarde pas le ciel. Qu'est-ce qu'elle regarde ?\"" },
        { value: 'company', label: "Quelqu'un qui parte avec elle", wrong: "\"Goulven l'accompagne tous les matins, et il porte le sac.\" Enora fronce les sourcils. \"Dans la bouche, si j'ai bien compris. Non. Elle attend que quelqu'un se réveille. Pour quoi faire ?\"" },
        { value: 'bye', label: "Que vous lui disiez au revoir", line: ["Enora passe le pouce sur l'ébréchure. \"C'est moi qui l'ai faite. J'avais six ans.\" Elle retourne le bol, pour être sûre. \"C'est mon bol.\"", "\"Je ne dormais pas, ce soir-là. J'ai entendu la boucle du sac, et j'ai fermé les yeux très fort. J'ai même ronflé. Si on ne se le dit pas, elle n'est pas partie. C'était mon idée.\" Elle essaie d'en rire. \"J'étais assez fière.\"", "\"Elle passe sur la pointe des pieds pour ne pas me réveiller. C'est pour cela que je ne l'ai jamais vue.\" Elle remet la soucoupe. \"Allez voir Goulven. Les pierres percées, c'est son troupeau.\""], reward: { gold: 60, xp: 20, item: 'moor.material', count: 2 } },
      ],
      after: "Enora garde un bol au chaud, sous une soucoupe. C'est chacun son tour.",
    },
    {
      id: 'moor.tale3', tale: 3, share: 'tale', requires: ['moor.tale2'], town: 'moor.wild', giver: 'moor.folk-goulven', ends: 'moor.folk-azenor', name: "Six pierres, deux meneuses",
      offer: ["Goulven se lève. Cela prend un moment. \"Les pierres percées. Oui. Il y en a six, juste au sud. Personne ne les a rentrées depuis vingt ans. Elles regardent n'importe où.\"",
        "\"Quand elles sont bien rangées, le vent entre par la première et ressort par la dernière, et cela fait une seule note. Qui suit la note va tout droit. La dame, elle a toujours suivi les pierres. Les pierres tournaient. Elle tournait.\"",
        "\"C'est un troupeau comme un autre. Elles sont encordées : on en tourne une, et une autre suit. Mais il y en a deux que personne ne tire. Il y en a toujours deux.\" Il regarde loin, très professionnel. \"Moi, je commençais par celles-là.\""],
      reminder: "Demander le vent à Goulven, puis tourner les six pierres percées, au sud du chemin, jusqu'à ce que le vent les traverse toutes. Ensuite, suivre la note jusqu'au foyer.",
      trial: { label: "Faire venir le vent", text: ["Goulven lève la tête et aboie, une fois. L'herbe se couche. Le vent d'ouest arrive au trot.",
        "\"Il entre par la pierre à un caillou. Chaque pierre le renvoie du côté de son bec. Envoyez-le à celle de deux cailloux, puis de trois, et ainsi jusqu'à six. La sixième regarde le foyer, au sud.\"",
        "\"Touchez une pierre, elle fait un quart de tour, dans le sens du soleil. Si une corde part de son cou, la voisine tourne aussi. Là où l'herbe tourbillonne, le vent s'est perdu. Il tiendra vingt-quatre quarts de tour. Après, il se couche.\""] },
      needs: [{ kind: 'event', event: 'trial:moor.tale3', label: "Vent mené à travers les six pierres, et suivi jusqu'au foyer" }],
      complete: ["Une femme s'arrête au foyer, un sac sur l'épaule, une bouilloire à la main. Elle cherche la pierre suivante. Il n'y en a pas. \"Je suis arrivée\", dit-elle. Elle n'y était pas préparée. \"C'est où, ici ?\"",
        "Vous dites que c'est à quarante pas de la première pierre. Azénor regarde la bruyère, le chemin, le ciel. \"C'est très joli\", dit-elle. Elle le pense. Elle n'était arrivée nulle part depuis vingt ans.",
        "Puis elle regarde par-dessus votre épaule, vers les camps, et elle baisse la voix. \"Parlez doucement. La petite dort.\""],
      after: "\"Elles sont rentrées\", dit Goulven, le menton vers les pierres. \"Toutes les six. La nuit, je recompte quand même.\"",
      reward: { gold: 64, xp: 20, item: 'tonic', count: 2 },
    },
    {
      id: 'moor.tale4', tale: 4, share: 'tale', requires: ['moor.tale3'], town: 'moor.wild', giver: 'moor.folk-azenor', name: "Ce qu'elle a sur le cœur",
      offer: ["\"Vous prendrez bien un thé. Après, j'y vais.\" Azénor pose la bouilloire sur les pierres. \"Elle chauffe depuis vingt ans, et elle n'a jamais sifflé. Elle monte, elle monte, et au dernier moment elle se retient. Je connais cela.\"",
        "Le couvercle tremble. La bouilloire gonfle d'un cran, puis d'un autre. Elle descend du foyer, lourdement, et va s'asseoir plus loin, le dos tourné. Elle a maintenant la taille d'une tente.",
        "\"C'est normal\", dit une voix, entre les pierres. \"Il y a un mot coincé dedans.\" C'est un homme assis sur un très gros livre. Il ne se lève pas pour vous saluer."],
      reminder: "La Bouilloire chauffe juste au sud-est du foyer. Rester près d'elle jusqu'à ce qu'elle siffle, ou la vaincre. L'homme au registre est assis au milieu des pierres percées.",
      hears: { 'moor.folk-tally': ["\"Pardon de ne pas me lever. Si je me lève, tout s'envole.\" Il est assis sur le registre, les mains à plat de chaque côté. \"Je ne peux donc pas l'ouvrir. Par chance, je connais la page par cœur. Ligne 4 125. Un au revoir. Donné à une bouilloire, par une enfant de douze ans qui faisait semblant de dormir.\"", "\"Tant qu'on ne se l'est pas dit, la personne n'est pas partie. C'était sa demande, et on l'a appliquée.\" Il rattrape une page avec le genou. \"Seulement, pour revenir, il faut être parti. Personne n'y avait pensé. J'ai fait une note à ce sujet. Elle s'est envolée.\""] },
      needs: [
        { kind: 'event', event: 'hear:moor.tale4:moor.folk-tally', label: "Homme au registre écouté, entre les pierres" },
        { kind: 'defeated', id: 'moor.tale-bouilloire', label: "Bouilloire affrontée, ou attendue jusqu'au sifflet" },
      ],
      complete: ["Azénor a encore un doigt dans une oreille. L'autre main tient le bol, retourné sur la pierre. Quelque chose de très petit tape dessous. \"Je n'ai pas écouté\", dit-elle. \"C'est pour moi, je crois. Mais cela ne se prend pas. Il faut qu'on me le donne.\"",
        "Derrière vous, l'herbe crisse. Enora a entendu siffler. Elle a reconnu cette bouilloire-là entre toutes les bouilloires, et elle a couru d'une traite, la corne de braise contre elle. Elle s'est arrêtée à six pas.",
        "\"Tu es levée\", dit Azénor. Personne ne trouve rien à ajouter."],
      after: "\"Bon\", dit Azénor. \"J'y vais.\" Elle regarde sa fille, et elle s'assoit.",
      reward: { gold: 68, xp: 20, item: 'elixir', count: 1 },
    },
    {
      id: 'moor.tale5', tale: 5, share: 'tale', requires: ['moor.tale4'], town: 'moor.wild', giver: 'moor.folk-goulven', name: "Trois semaines",
      offer: ["\"Elles sont là-bas, debout, de chaque côté du bol.\" Goulven les surveille d'un œil. \"Elles parlent du temps qu'il fait. Il n'a pas changé depuis ce matin. Moi, mon métier, c'est de ramener. On ne m'a jamais appris à laisser partir.\"",
        "\"Enora m'a tout dit. Un vieux monsieur pressé lui avait raconté que l'eau écoute. Alors elle s'est tournée vers la bouilloire, sous sa couverture, et elle lui a dit : garde-le, moi je ne le dis pas. Elle avait douze ans. On l'a prise au mot.\"",
        "\"La mère, elle voulait voir la mer. Trois semaines. Elle serait rentrée pour la tonte.\" Il penche la tête. \"L'au revoir est sous le bol, encore chaud. Vous qui avez rentré les pierres. Qu'est-ce qu'on en fait ?\""],
      reminder: "Goulven attend votre avis, à l'entrée de la lande.",
      needs: [],
      prompt: ["Au foyer, la mère et la fille n'ont pas bougé. Le sac est entre elles deux, toujours bouclé. Goulven a posé le menton sur ses mains, et il vous regarde par en dessous."],
      options: [
        { value: 'say', label: "Le dire, et la laisser partir", line: ["Enora soulève le bol. C'est tout petit. Elle l'avait cru plus gros. \"Au revoir, maman\", dit une voix de douze ans. \"Au revoir, maman\", dit Enora juste après, pour que ce soit fait correctement.", "Azénor boucle son sac, une seule fois. Elle passe les pierres, elle monte la bosse du chemin. En haut, elle se retourne, comme toujours. Goulven se lève, comme toujours. Elle fait un grand signe, et elle descend de l'autre côté.", "Enora garde le bras en l'air un bon moment. \"On ne peut attendre que quelqu'un qui est parti\", dit-elle. Elle va chercher des cailloux, pour compter les jours. La bouilloire est pour vous. Azénor n'en veut pas : à la mer, il y a déjà assez d'eau."],
          after: "\"Je l'ai accompagnée jusqu'à la bosse\", dit Goulven. \"Et je suis rentré seul. C'est la première fois. On apprend à tout âge.\"", reward: { gold: 76, xp: 20, item: 'bouilloire', count: 1 } },
        { value: 'keep', label: "Le laisser sous le bol, et qu'elle reste", line: ["Enora regarde le bol longtemps. Puis elle pose la main dessus, bien à plat. \"J'ai réfléchi vingt ans\", dit-elle. \"Je n'ai pas changé d'avis.\"", "Azénor ouvre la boucle du sac. Elle grince : elle n'avait jamais servi dans ce sens. Azénor sort la serviette, les chaussures, le chapeau de soleil. Elle garde le chapeau un moment. Puis elle le pose sur la tête de Goulven, et s'occupe du feu.", "\"Et la mer ?\" demande Enora. \"Elle n'a pas bougé non plus\", dit Azénor. Elle vous tend la bouilloire. \"Prenez-la. Le thé n'a plus besoin de rester chaud. On est là pour le boire.\""],
          after: "Goulven porte un chapeau de soleil. \"On me l'a mis\", dit-il. \"Le soir, elle vient le regarder. Elle ne le reprend pas. Alors je me tiens bien droit.\"", reward: { gold: 76, xp: 20, item: 'bouilloire', count: 1 } },
        { value: 'both', label: "Le dire à la lande, et qu'elles partent ensemble", line: ["\"Moi ? Je porte le feu\", dit Enora. \"Je ne peux pas le...\" Goulven est déjà assis devant elle, le cou tendu. Elle regarde la corne, elle regarde Goulven. Elle lui passe la lanière autour du cou.", "Alors c'est à la lande qu'il faut le dire. Cela prend la matinée. On le dit aux bergers, aux pierres, à la tourbe. Enora soulève le bol, et l'au revoir de ses douze ans s'en va avec les autres. Dans la foule, on ne l'entend presque pas.", "\"Je n'ai qu'une serviette\", dit Azénor. \"On séchera au vent\", dit Enora. Vous héritez de la bouilloire : elle est trop lourde pour des gens qui ont l'intention d'arriver. Goulven fait deux pas pour les ramener. Puis il se rassoit."],
          after: "Goulven porte la corne de braise au cou. \"Le feu, ce n'est rien, il suffit de s'asseoir à côté.\" Une oreille reste tournée vers la route. \"Le soir, il m'en manque deux. Je n'aboie pas. C'est prévu.\"", reward: { gold: 76, xp: 20, item: 'bouilloire', count: 1 } },
      ],
      echo: {
        'moor.folk-tugdual': { say: ["\"Elle m'a demandé si la route était praticable. J'ai dit oui. Elle a dit : 'Alors j'y vais.' Et elle y est allée !\" Tugdual n'en revient pas. \"J'ai failli courir derrière, pour lui dire que je n'étais plus si sûr.\""], keep: ["\"Elle est passée. Je lui ai dit que la route était praticable. Elle a dit : 'Je sais, Tugdual.' Et elle m'a aidé à couper la tourbe.\" Il montre deux tas. Le sien est moins droit."], both: ["\"Elles m'ont dit au revoir l'une après l'autre. J'ai répondu deux fois, pour ne pas faire de jalouse.\" Tugdual tapote sa besace. \"Elle, elle a boudé. Elle voulait voir la mer.\""] },
        'moor.town.folk0': { say: ["\"Elle m'a promis un coquillage\", dit Senn. \"Je ne sais pas ce que c'est. J'ai dit que j'en rêvais.\""], keep: ["\"Elle est venue aider à la tonte. Vingt ans de retard, et elle m'a dit que je tenais mal les ciseaux.\" Senn a l'air d'un homme à qui l'on a rendu quelque chose."], both: ["\"On s'est mis à leur dire au revoir, et on ne savait plus s'arrêter. Il en restait. On en a donné à un marchand qui passait.\" Senn hoche la tête. \"Il était très touché.\""] },
        'moor.town.folk1': { say: ["\"J'ai livré le châle. 'Cette fois, vous pouvez, je suis partie.' Elle criait depuis la route.\" Iselle sourit à son fuseau. \"Taille douze ans, cela fait une écharpe. Enora ne l'enlève plus.\""], keep: ["\"Azénor a défait le châle pour le refaire à la bonne taille. Elle a pris les mesures elle-même. Elle les a prises deux fois.\" Iselle baisse les yeux. \"Elle croyait s'être trompée.\""], both: ["\"Elles l'ont emporté, le châle. Il est trop petit pour l'une et pour l'autre. Elles disent qu'elles le mettront à tour de rôle, pour le principe.\""] },
        'moor.folk-tally': { say: ["\"Trois semaines ! J'ai une date !\" Le greffier se lève presque. \"Vous ne vous rendez pas compte. Chez nous, on n'a jamais de date.\""], keep: ["\"Elles m'ont apporté un thé. Je n'ai pas pu me lever, alors elles se sont assises.\" Il regarde sa tasse. \"Personne ne s'était assis, jusqu'ici.\""], both: ["\"Elles m'ont dit au revoir aussi. À moi.\" Il cherche dans quelle colonne le mettre. \"Je leur ai fait signe des deux mains. J'ai perdu six pages. Cela ne fait rien.\""] },
      },
    },
  ],
};
