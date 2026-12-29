// Interior halls behind the authored town facades built by world.mjs house().
//
// One room per building: both doors of an 8 x 3 facade open onto the same hall,
// and the exit returns the player to the pavement in front of the building.
// Town collisions, existing entity positions and the save format stay untouched:
// doors live in `area.doors`, which engine.mjs merges for display, and the new
// areas are only reached through those doors.
//
// Layouts are authored by hand. The town theme only changes floor materials and
// small deterministic clutter, never the collidable furniture.

import { FAR_REGIONS } from './regions/index.mjs';
import { furnish } from './clairval-districts.mjs';

const ENTRY = { x: 32, y: 24 };
const FLOOR_Y0 = 2;
const FLOOR_Y1 = 24;

// Small deterministic hash so a town always scatters the same clutter.
function noise(x, y, salt) {
  let v = Math.imul(x + 37, 73856093) ^ Math.imul(y + 11, 19349663) ^ Math.imul(salt + 1, 83492791);
  v = Math.imul(v ^ (v >>> 13), 1274126177);
  return (v ^ (v >>> 16)) >>> 0;
}

// Floors stay quiet (plank / flagstone) so the room reads; the region shows in
// the wall material, the accent and the litter, never in collision.
const PALETTES = {
  valombre: { floorColor: 'plank', wallColor: 'stone', accent: 'gold', litter: 'moss' },
  marsh: { floorColor: 'plank', wallColor: 'moss', accent: 'moss', litter: 'marshfloor' },
  mountain: { floorColor: 'flagstone', wallColor: 'stone', accent: 'gold', litter: 'rockfloor' },
  coast: { floorColor: 'plank', wallColor: 'shore', accent: 'copper', litter: 'shore' },
  desert: { floorColor: 'flagstone', wallColor: 'sand', accent: 'gold', litter: 'sand' },
  snow: { floorColor: 'plank', wallColor: 'snow', accent: 'snow', litter: 'snow' },
  forest: { floorColor: 'plank', wallColor: 'moss', accent: 'leaf', litter: 'moss' },
  volcanic: { floorColor: 'flagstone', wallColor: 'ash', accent: 'lava', litter: 'ash' },
  crystal: { floorColor: 'flagstone', wallColor: 'slate', accent: 'crystal', litter: 'crystal' },
  moor: { floorColor: 'plank', wallColor: 'moss', accent: 'gold', litter: 'grass' },
};

// Hand-written texts: one per building, twenty in all. ASCII only, like the log.
const NOTICES = {
  'village|AUBERGE': [
    'Un registre ouvert sur le comptoir de Clairval.',
    'Dernière ligne : "Tant que le feu tient, la salle reste ouverte."',
    'En dessous, une main plus ancienne : "Nous avons déjà vu la nuit durer trois hivers."',
  ],
  'village|ARCHIVES': [
    "Des rayonnages de bois noir, et une lampe qui n'a pas fini de brûler.",
    "Chaque veilleur y a laissé une page. La plus récente s'arrête au milieu d'une phrase.",
    '"Le feu ne s\'éteint pas. Il attend qu\'on se souvienne."',
  ],
  'village|FORGE': [
    'Les murs de la forge portent une encoche par outil forgé pour Clairval.',
    'Orren note tout à la craie : le fer, le charbon, les jours de pluie.',
    'Une seule ligne est écrite à l\'encre : "Pour la veilleuse, une lame qui ne plie pas."',
  ],
  'village|HERBES': [
    "Des bottes d'herbes séchées pendent sous les poutres, encore tièdes.",
    'Lys a écrit à la craie : "Feuille de lune : trois, pas quatre. La quatrième endort."',
    'Un pot de miel attend, ouvert, à côté d\'une cuillère en bois.',
  ],
  'fen.town|ATELIER': [
    "L'atelier sent la vase et le bois mouillé.",
    'Tout y est surélevé sur pilotis, jusqu\'aux établis.',
    '"Ce qui pourrit vite pousse vite", dit le panneau. "On travaille avec la marée."',
  ],
  'fen.town|AUBERGE': [
    "L'auberge de Pont-Saule tient sur quatre pieux et beaucoup de patience.",
    "Le plancher bouge avec l'eau. Les habitués ne le sentent plus.",
    'Sur le mur : "Marée haute, on ne sort pas. Marée basse, on ne reste pas."',
  ],
  'peaks.town|ATELIER': [
    'Des établis de pierre, des pinces rangées par taille.',
    'Le vent des Monts de Fer siffle jusqu\'ici ; les volets sont doublés.',
    '"Le métal se souvient du marteau qui l\'a fait", disent les apprentis.',
  ],
  'peaks.town|AUBERGE': [
    'La salle est basse et les murs épais : le froid reste dehors.',
    'Un grand soufflet accroché au mur sert autant à la forge qu\'au feu de la salle.',
    'Comptoir : "Un lit chaud contre une pièce de fer. Les nuits sont longues."',
  ],
  'coast.town|ATELIER': [
    'Des lanternes de toutes tailles, accrochées comme des fruits.',
    'Le sel ronge le fer ; les mains d\'ici travaillent le cuivre et le verre.',
    '"Lumière vendue, lumière gardée", lit-on sur le panneau.',
  ],
  'coast.town|AUBERGE': [
    "Les fenêtres de l'auberge portent une lanterne chacune, toutes allumées.",
    'Des cordages pendent près de la porte, encore humides de la marée.',
    'On ne rentre pas de la mer. On s\'en éloigne, dit le registre.',
  ],
  'dunes.town|ATELIER': [
    'Un atelier bas, aux murs doubles pour garder la fraîcheur.',
    "Des moules à verre, des pinces longues, un seau d'eau qui s'évapore déjà.",
    'Le sel garde la forme de ce qui a brûlé, dit la craie sur l\'établi.',
  ],
  'dunes.town|AUBERGE': [
    'On entre en baissant la tête : le toit est fait pour le soleil, pas pour les hommes.',
    'Des parois de toile peinte tombent du plafond et bougent avec le vent.',
    'Registre : "Ne sortez pas sans eau. Ne sortez pas après le milieu du jour."',
  ],
  'frost.town|ATELIER': [
    "L'atelier est chauffé par un seul brasero, entouré de peaux.",
    'Des outils en os et en bronze, plus faciles à réparer que l\'acier.',
    '"Ce qui gelle casse. Ce qui plie tient."',
  ],
  'frost.town|AUBERGE': [
    'Une salle ronde, un feu central, des fourrures partout.',
    'On y parle bas : sous la Couronne de givre, les murs portent loin.',
    'Sur le manteau du feu : "Chaque hiver laisse un nom. Le nôtre, on l\'écrit au printemps."',
  ],
  'wild.town|ATELIER': [
    "L'atelier est ouvert aux quatre vents, sous les branches.",
    'Des copeaux partout, et des établis qui semblent avoir poussé là.',
    '"Le bois se travaille en riant", disent les menuisiers de la clairière.',
  ],
  'wild.town|AUBERGE': [
    "L'auberge de Clairière-des-Rires n'a pas de porte : un rideau de feuilles suffit.",
    'Des tables basses, des bancs longs, et du monde à toute heure.',
    'Sur une poutre : "Ici, on raconte. Le reste attend."',
  ],
  'ash.town|ATELIER': [
    "L'atelier sent la cendre froide et le cuir brûlé.",
    'Des établis couverts de poussière grise ; on y travaille vite et bas.',
    'La cendre garde la chaleur plus longtemps que le bois, lit-on.',
  ],
  'ash.town|AUBERGE': [
    'La salle est creusée dans une butte de scories, tiède malgré tout.',
    'Des cicatrices de chaleur courent sur les poutres ; personne ne les répare.',
    'Registre : "Si le sol chauffe, la nuit sera courte. Sortez."',
  ],
  'veil.town|ATELIER': [
    "L'atelier est clair, presque transparent ; le cristal sert de vitre.",
    'Chaque coup de marteau revient deux fois, plus doux la seconde.',
    '"Écoute avant de frapper", disent les artisans du belvédère.',
  ],
  'veil.town|AUBERGE': [
    "Les murs de l'auberge renvoient les voix une seconde trop tard.",
    'On y pose les chopes en silence, pour entendre la salle vivre.',
    'Sur le comptoir : "Ici, personne ne parle seul. Même les murs répondent."',
  ],
  'moor.town|ATELIER': [
    "L'atelier sent la laine mouillée et la tourbe qui sèche.",
    'Les établis sont bas, les outils rangés dans des sacs qu\'on emporte.',
    '"Rien ici ne reste en place. Le travail non plus."',
  ],
  'moor.town|AUBERGE': [
    "L'auberge de Ventepierre n'a pas de murs fixes : des toiles tendues font office de salles.",
    'On y dort en cercle autour du feu, les pieds vers la chaleur.',
    'Registre : "Si la pierre penche, le vent tourne. Levez-vous avant le matin."',
  ],
};

const ROOMS = {
  AUBERGE: {
    slug: 'auberge', building: 'Auberge',
    doorName: "Porte de l'auberge", noticeName: "Le registre de l'auberge",
    subtitle: 'Une salle basse, un feu, et des voix qui baissent quand on entre.',
    noticeAt: { x: 21, y: 13 }, keeperAt: { x: 7, y: 13 }, layout: 'inn',
    // Tile coordinates of the warm pools: the hearth, then a lamp over the counter.
    lights: [{ x: 57, y: 13, r: 46, power: .95 }, { x: 12, y: 11, r: 26, power: .4 }],
  },
  ATELIER: {
    slug: 'atelier', building: 'Atelier',
    doorName: "Porte de l'atelier", noticeName: "Le panneau de l'atelier",
    subtitle: 'Des établis, des copeaux, et l\'odeur du travail en cours.',
    noticeAt: { x: 21, y: 6 }, keeperAt: { x: 27, y: 15 }, layout: 'workshop',
    lights: [{ x: 27, y: 13, r: 30, power: .5 }, { x: 50, y: 18, r: 26, power: .4 }],
  },
  // The house of a master, in the second refuge of a great region.
  LOGIS: {
    slug: 'logis', building: 'Logis',
    doorName: 'Porte du logis', noticeName: 'Un mot sur le mur',
    subtitle: 'On travaille ici depuis longtemps, et on range rarement.',
    noticeAt: { x: 21, y: 6 }, keeperAt: { x: 28, y: 15 }, layout: 'herbalist',
    lights: [{ x: 26, y: 14, r: 34, power: .6 }, { x: 44, y: 9, r: 26, power: .4 }],
  },
  FORGE: {
    slug: 'forge', building: 'Forge',
    doorName: 'Porte de la forge', noticeName: 'Les murs de la forge',
    subtitle: 'La chaleur reste accrochée aux pierres après le dernier coup.',
    noticeAt: { x: 24, y: 6 }, keeperAt: { x: 34, y: 17 }, layout: 'forge',
    lights: [{ x: 12, y: 4, r: 54, power: 1 }, { x: 32, y: 15, r: 28, power: .45 }],
  },
  HERBES: {
    slug: 'herbes', building: 'Herboristerie',
    doorName: "Porte de l'herboristerie", noticeName: "Le carnet de l'herboristerie",
    subtitle: 'Des bottes séchées, des pots, et un calme qui sent la menthe.',
    noticeAt: { x: 21, y: 6 }, keeperAt: { x: 28, y: 15 }, layout: 'herbalist',
    lights: [{ x: 26, y: 14, r: 34, power: .55 }, { x: 20, y: 5, r: 24, power: .35 }],
  },
  ARCHIVES: {
    slug: 'archives', building: 'Archives',
    doorName: 'Porte des archives', noticeName: 'Les rayonnages des archives',
    subtitle: 'Des allées de bois noir où chaque veilleur a laissé une page.',
    noticeAt: { x: 32, y: 5 }, keeperAt: { x: 35, y: 17 }, layout: 'archives',
    lights: [{ x: 32, y: 7, r: 30, power: .55 }, { x: 32, y: 20, r: 30, power: .5 }],
  },
};

// One keeper per hall, written by hand. Innkeepers restore health and braise and
// set the rest point; the craftsmen and the archivist render one written service
// of their own trade, paid in gold, in regional material or in an exchange.
const KEEPERS = {
  'village|AUBERGE': {
    name: 'Perrin, aubergiste', art: 'bard', role: 'innkeeper', text: [
      "Perrin essuie le comptoir d'un geste qui ne sert plus à rien.",
      "Les chambres du haut sont libres. Ici, on dort mieux quand le feu tient.",
      "En bas, les gens parlent de l'abbaye. Personne n'ose le dire plus haut.",
    ],
  },
  'village|ARCHIVES': {
    name: 'Alix, archiviste', art: 'mira', role: 'keeper', text: [
      "La salle sent la poussière chaude et l'encre sèche depuis des saisons.",
      "Chaque veilleur notait ses nuits. Nous en avons trois hivers d'un coup.",
      "Si vous cherchez la Braise, cherchez d'abord ce que les archives n'ont pas écrit.",
    ],
    service: {
      kind: 'lore', xp: 25,
      label: 'Écouter la page que personne n\'a recopiée (+25 expérience)',
      hint: 'Alix peut lire à voix basse une page qui n\'a jamais été recopiée.',
      done: 'Alix a refermé le registre. Ce qu\'elle avait à dire est dit.',
      result: 'Alix lit trois lignes et s\'arrête : "Le feu du nord n\'a pas été pris. Il a été donné." +25 expérience.',
    },
  },
  'village|FORGE': {
    name: 'Tamsin, apprentie forgeronne', art: 'orren', role: 'keeper', text: [
      "Tamsin tient le soufflet d'une main et un marteau de l'autre.",
      "Orren dit qu'une lame se juge au premier coup, pas au dernier.",
      "Rapportez du cuivre rouge et je le passerai sur l'établi.",
    ],
    service: {
      kind: 'upgrade', stat: 'attack', amount: 1, gold: 10,
      label: 'Faire aiguiser votre lame (+1 attaque) / 10 or',
      hint: 'Tamsin peut repasser le fil de votre arme, une seule fois.',
      done: 'Tamsin range sa pierre : une lame n\'a qu\'un fil à perdre.',
      result: 'Tamsin passe la pierre sur le fil jusqu\'à ce que le bruit change. La lame mord mieux. Attaque +1.',
    },
  },
  'village|HERBES': {
    name: 'Noé, garçon d\'herbes', art: 'lys', role: 'keeper', text: [
      "Des bottes sèchent au plafond, tièdes comme du pain sorti du four.",
      "Lys range ses feuilles par lune, jamais par saison.",
      "Si une plante vous brûle les doigts, ce n'est pas forcément un poison.",
    ],
    service: {
      kind: 'heal',
      label: 'Accepter un cataplasme (PV restaurés)',
      hint: 'Noé peut refermer vos plaies, sans remplacer un vrai lit.',
      result: 'Noé pose des feuilles tièdes sur vos bleus. La douleur recule. PV restaurés. Le point de repos ne change pas.',
    },
  },
  'fen.town|AUBERGE': {
    name: 'Brune, aubergiste', art: 'bard', role: 'innkeeper', text: [
      "Brune pose les chopes sur un plateau qui penche avec la salle.",
      "Le plancher bouge, la soupe non. C'est déjà beaucoup.",
      "On dit que la Sangsue de tourbe remonte quand les digues chantent.",
    ],
  },
  'fen.town|ATELIER': {
    name: 'Hob, charpentier des digues', art: 'orren', role: 'keeper', text: [
      "Hob rabote une planche molle sans se presser, comme on peigne un enfant.",
      "Le bois de saule noir se travaille vert. Sec, il se venge.",
      "Chaque pilier compte. Si l'eau monte, on remonte la maison.",
    ],
    service: {
      kind: 'upgrade', stat: 'armor', amount: 1, item: 'fen.material', count: 2,
      label: 'Faire doubler votre cuir de lattes (+1 défense) / 2 Bois de saule noir',
      hint: 'Hob peut glisser des lattes de saule sous votre protection.',
      done: 'Hob hausse les épaules : le cuir ne tient pas plus de lattes.',
      result: 'Hob glisse deux lattes de saule sous le cuir et les coud serré. Vous pliez moins vite. Défense +1.',
    },
  },
  'peaks.town|AUBERGE': {
    name: 'Hilda, aubergiste', art: 'bard', role: 'innkeeper', text: [
      "Hilda jette une bûche dans le fourneau sans regarder le feu prendre.",
      "Dehors, le vent coupe. Ici, il ne fait que siffler.",
      "Doran sonne la cloche quand la montagne tousse. Écoutez-la, vous saurez.",
    ],
  },
  'peaks.town|ATELIER': {
    name: 'Garth, forgeron des hauteurs', art: 'orren', role: 'keeper', text: [
      "Garth range ses pinces par taille, jamais par hasard.",
      "Le cuivre rouge plie avant de casser. C'est pour ça qu'on l'aime.",
      "Les apprentis frappent fort. Les vieux frappent juste.",
    ],
    service: {
      kind: 'upgrade', stat: 'attack', amount: 1, item: 'peaks.material', count: 2,
      label: 'Faire tremper votre lame au cuivre (+1 attaque) / 2 Minerai de cuivre rouge',
      hint: 'Garth peut réchauffer le fil de votre arme et le noyer dans l\'huile.',
      done: 'Garth secoue la tête : une lame n\'a qu\'un fil.',
      result: 'Garth chauffe le fil au rouge puis le noie dans l\'huile. La lame chante plus clair. Attaque +1.',
    },
  },
  'coast.town|AUBERGE': {
    name: 'Sern, aubergiste', art: 'bard', role: 'innkeeper', text: [
      "Sern allume une lanterne de plus à chaque pas de quelqu'un.",
      "Les fenêtres restent ouvertes. La mer entre, le sel reste.",
      "Iria compte les bateaux qui reviennent. Elle ne compte pas les autres.",
    ],
  },
  'coast.town|ATELIER': {
    name: 'Maud, souffleuse de verre', art: 'orren', role: 'keeper', text: [
      "Maud tient une canne de verre comme on tient une chandelle.",
      "Le verre de mer se travaille froid. Il garde la forme du feu.",
      "Une lanterne de plus, c'est une nuit de moins.",
    ],
    service: {
      kind: 'upgrade', stat: 'mana', amount: 2, item: 'coast.material', count: 1,
      label: 'Faire souffler un verre à aura (+2 aura max) / 1 Verre de mer',
      hint: 'Maud peut souffler un verre qui retient l\'aura plus longtemps.',
      done: 'Maud souffle sur ses doigts : un seul verre de mer par voyageur.',
      result: 'Maud souffle une bulle de verre bleu et la coud à votre ceinture. L\'aura y tient plus longtemps. Aura max +2.',
    },
  },
  'dunes.town|AUBERGE': {
    name: 'Ilam, aubergiste', art: 'bard', role: 'innkeeper', text: [
      "Ilam sert de l'eau avant le pain. Personne ne proteste.",
      "Le toit est bas : il fait de l'ombre à midi, de la chaleur la nuit.",
      "Sahir trace les vents sur des peaux. Demandez-lui le chemin, pas la vérité.",
    ],
  },
  'dunes.town|ATELIER': {
    name: 'Nour, verrier du sel', art: 'orren', role: 'keeper', text: [
      "Nour coule du verre dans des moules posés sur le sable encore tiède.",
      "Le sel garde la forme de ce qui a brûlé.",
      "Ne sortez pas à midi. Même les pierres cherchent l'ombre.",
    ],
    service: {
      kind: 'trade', give: { item: 'dunes.material', count: 2 }, gain: { item: 'elixir', count: 1 },
      label: 'Échanger 2 Éclats de verre solaire contre 1 élixir',
      hint: 'Nour échange volontiers du verre solaire contre une fiole de sel.',
      result: 'Nour fait fondre le sel autour d\'une fiole. Le verre garde la chaleur du four. +1 élixir.',
    },
  },
  'frost.town|AUBERGE': {
    name: 'Katla, aubergiste', art: 'bard', role: 'innkeeper', text: [
      "Katla entretient un feu rond au centre, et des peaux tout autour.",
      "Sous la Couronne, on parle bas : les murs portent loin.",
      "Edda garde les graines. Elle en donne une à chaque hiver, jamais deux.",
    ],
  },
  'frost.town|ATELIER': {
    name: 'Vek, artisan d\'os', art: 'orren', role: 'keeper', text: [
      "Vek taille une poignée d'os à la lueur d'un brasero unique.",
      "L'acier gèle et casse. L'os plie et tient.",
      "Un outil se répare. Une main, non : elle se couvre.",
    ],
    service: {
      kind: 'upgrade', stat: 'hp', amount: 4, item: 'frost.material', count: 2,
      label: 'Faire coudre des plaques d\'os (+4 PV max) / 2 Cristal de givre',
      hint: 'Vek peut coudre des plaques d\'os sous votre protection.',
      done: 'Vek montre la couture finie : on ne coud pas deux fois les mêmes côtes.',
      result: 'Vek coud des plaques d\'os sous le cuir, souples comme des côtes. Vous encaissez mieux. PV max +4.',
    },
  },
  'wild.town|AUBERGE': {
    name: 'Lior, aubergiste', art: 'bard', role: 'innkeeper', text: [
      "Lior pousse un banc vers la lumière sans que personne le demande.",
      "Ici, il n'y a pas de porte : le rideau de feuilles suffit.",
      "Aélis connaît le nom de chacun. Le vôtre, elle l'a déjà quelque part.",
    ],
  },
  'wild.town|ATELIER': {
    name: 'Sil, menuisière des branches', art: 'orren', role: 'keeper', text: [
      "Sil rabote un morceau de cœur-bois en riant toute seule.",
      "Le bois de la clairière pousse déjà courbe. On l'écoute, on ne le redresse pas.",
      "Les copeaux font un bon feu. Les branches, un mauvais toit.",
    ],
    service: {
      kind: 'trade', give: { item: 'wild.material', count: 1 }, gain: { item: 'tonic', count: 3 },
      label: 'Échanger 1 Écorce de cœur-bois contre 3 fioles',
      hint: 'Sil fait bouillir l\'écorce en une décoction claire.',
      result: 'Sil fait bouillir l\'écorce jusqu\'à ce que l\'eau sente la résine. Trois fioles, encore tièdes. +3 fioles.',
    },
  },
  'ash.town|AUBERGE': {
    name: 'Dagh, aubergiste', art: 'bard', role: 'innkeeper', text: [
      "Dagh essuie la cendre sur le comptoir avec sa manche.",
      "Le sol est tiède. C'est ici qu'on s'assoit quand ça chauffe.",
      "Brann taille des refuges dans la scorie. Il sait où la terre dort.",
    ],
  },
  'ash.town|ATELIER': {
    name: 'Cor, tanneur de cendre', art: 'orren', role: 'keeper', text: [
      "Cor travaille le cuir dans une odeur de cendre froide.",
      "La cendre garde la chaleur plus longtemps que le bois.",
      "Si le sol chauffe sous vos pieds, la nuit sera courte.",
    ],
    service: {
      kind: 'upgrade', stat: 'armor', amount: 1, item: 'ash.material', count: 2,
      label: 'Faire clouter votre cuir d\'obsidienne (+1 défense) / 2 Obsidienne tiède',
      hint: 'Cor peut clouter votre protection de petits éclats d\'obsidienne.',
      done: 'Cor frotte ses mains noires : le cuir a déjà sa doublure.',
      result: 'Cor cloute le cuir de petits éclats d\'obsidienne. La chaleur passe moins. Défense +1.',
    },
  },
  'veil.town|AUBERGE': {
    name: 'Orel, aubergiste', art: 'bard', role: 'innkeeper', text: [
      "Orel pose les chopes sans bruit, puis écoute la salle répondre.",
      "Les murs rendent les voix une seconde trop tard. On s'y habitue.",
      "Ys classe les échos. Le plus ancien parle encore de la Citadelle.",
    ],
  },
  'veil.town|ATELIER': {
    name: 'Nym, artisan des échos', art: 'orren', role: 'keeper', text: [
      "Nym frappe une plaque d'écho et compte les retours.",
      "Écoute avant de frapper. Le second son dit la vérité.",
      "Le cristal d'écho garde ce qu'on lui confie. N'y dites rien d'inutile.",
    ],
    service: {
      kind: 'upgrade', stat: 'mana', amount: 1, item: 'veil.material', count: 2,
      label: 'Faire graver un écho dans votre garde (+1 aura max) / 2 Cristal d\'écho',
      hint: 'Nym peut graver un écho dans le cristal fixé à votre garde.',
      done: 'Nym pose le cristal : un écho suffit, deux faussent la voix.',
      result: 'Nym grave un cercle dans le cristal et le fixe à votre garde. Votre aura revient un peu plus vite. Aura max +1.',
    },
  },
  'moor.town|AUBERGE': {
    name: 'Loïc, aubergiste des buttes', art: 'bard', role: 'innkeeper', text: [
      "Loïc relève la toile de l'entrée et laisse le vent entrer avant de la refermer.",
      "On dort ici autour du feu, pas dans des chambres. Le foyer choisit sa place chaque soir.",
      "Orla dit que le neuvième feu ne s'allume pas. Il se laisse rejoindre.",
    ],
  },
  'moor.town|ATELIER': {
    name: 'Maëlle, sellière des hautes herbes', art: 'orren', role: 'keeper', text: [
      "Maëlle coud une cape sur ses genoux, sans table, sans établi fixe.",
      "La laine feutrée garde la chaleur du dos et laisse passer le vent.",
      "Apportez de la tourbe fumeuse : elle tient les coutures serrées contre le froid.",
    ],
    service: {
      kind: 'upgrade', stat: 'armor', amount: 2, item: 'moor.material', count: 3,
      label: 'Doubler votre cape de laine feutrée (+2 défense) / 3 Tourbe fumeuse',
      hint: 'Maëlle peut doubler votre protection d\'une laine feutrée qui ne prend pas l\'eau.',
      done: 'Maëlle secoue la tête : la cape est déjà doublée, une seconde épaisseur la raidirait.',
      result: 'Maëlle coud trois épaisseurs de laine contre votre dos. Le vent passe encore, mais il ne mord plus. Défense +2.',
    },
  },
};

for (const { story, town, hamlet } of FAR_REGIONS) {
  PALETTES[story.theme] = town.halls;
  if (hamlet) {
    NOTICES[story.id + '.hamlet|LOGIS'] = hamlet.master.notice;
    KEEPERS[story.id + '.hamlet|LOGIS'] = { art: 'mira', role: 'keeper', ...hamlet.master.keeper };
  }
  for (const [label, house, role] of [['AUBERGE', town.inn, 'innkeeper'], ['ATELIER', town.workshop, 'keeper']]) {
    NOTICES[story.id + '.town|' + label] = house.notice;
    KEEPERS[story.id + '.town|' + label] = { art: role === 'keeper' ? 'orren' : 'bard', role, ...house.keeper };
  }
}

// ------------------------------------------------------------------ furniture

function makePainter({ stamp, rect }) {
  const table = (a, x, y, wood = 'wood') => stamp(a, x, y, ['.---.', '| o |', "`---'"], wood, true);
  const crate = (a, x, y, wood = 'wood') => stamp(a, x, y, ['+--+', '|[]|', '+--+'], wood, true);
  const sack = (a, x, y) => stamp(a, x, y, ['.-.', '(o)', "`-'"], 'wood', true);

  return {
    inn(a, c) {
      rect(a, 2, 9, 26, 1, '#', c.wallColor, true);
      rect(a, 35, 9, 28, 1, '#', c.wallColor, true);
      stamp(a, 27, 7, ['CUISINE'], 'gold');

      rect(a, 5, 12, 15, 1, '=', 'wood', true);
      stamp(a, 5, 11, ['_______________'], 'wood');
      for (let x = 6; x < 20; x += 3) stamp(a, x, 11, ['o'], 'gold');
      stamp(a, 4, 10, ['SALLE'], 'gold');

      table(a, 13, 18);
      table(a, 27, 18);
      table(a, 45, 18);
      table(a, 20, 22);
      table(a, 41, 22);

      stamp(a, 53, 12, ['+------+', '| ()() |', '|  ()  |', '+------+'], 'stone', true);
      stamp(a, 55, 13, ['^'], 'lava');
      rect(a, 57, 17, 5, 7, '/', 'wood', true);
      for (let y = 18; y < 23; y += 2) stamp(a, 57, y, ['-----'], 'wood');

      rect(a, 5, 3, 12, 1, '=', 'wood', true);
      stamp(a, 18, 3, ['+--+', '|::|', '+--+'], 'stone', true);
      stamp(a, 8, 2, ['RESERVE'], 'gold');

      for (const y of [15, 17, 19, 21]) stamp(a, 2, y, ['(o)'], 'wood', true);
    },

    workshop(a, c) {
      rect(a, 3, 5, 18, 1, '=', 'wood', true);
      rect(a, 44, 5, 18, 1, '=', 'wood', true);
      // Labels sit under the benches so the hanging tools never cut a letter.
      stamp(a, 6, 6, ['ETABLI'], 'gold');
      stamp(a, 48, 6, ['ETABLI'], 'gold');

      for (let x = 4; x < 60; x += 7) stamp(a, x, 2, ['|', '/', '\\'], 'wood');

      rect(a, 2, 8, 26, 1, '#', c.wallColor, true);
      rect(a, 36, 8, 27, 1, '#', c.wallColor, true);

      stamp(a, 27, 12, ['+-----+', '| # # |', '+-----+'], 'wood', true);
      stamp(a, 14, 16, ['[]   []'], 'wood', true);
      stamp(a, 45, 17, ['+---+', '|:::|', '+---+'], 'wood', true);

      for (const [x, y] of [[6, 10], [9, 10], [6, 13], [52, 10], [50, 21]]) crate(a, x, y);
      stamp(a, 34, 20, ['o---o', '|   |', 'o---o'], 'wood', true);
    },

    forge(a, c) {
      stamp(a, 8, 3, ['+--------+', '|  ^^^^  |', '|  lava  |', '+--------+'], 'stone', true);
      stamp(a, 12, 3, ['^', '^', '^'], 'lava');
      for (let y = 2; y < 7; y++) stamp(a, 39, y, ['|'], 'stone', true);

      stamp(a, 28, 13, [' _[]_ ', '/____\\', '  ||  ', ' /||\\ '], 'stone', true);
      stamp(a, 25, 18, ['ENCLUME'], 'gold');

      rect(a, 40, 15, 10, 2, '~', 'water', true);
      for (const [x, y] of [[10, 16], [14, 16], [10, 19], [46, 20]]) stamp(a, x, y, ['[==]', '[==]'], 'copper', true);

      rect(a, 3, 11, 1, 8, '|', 'wood', true);
      stamp(a, 5, 12, ['/', '|', '/', '|'], 'wood');
      stamp(a, 55, 12, [' .-. ', '(:::)', " `-' "], 'ash', true);

      rect(a, 2, 8, 26, 1, '#', c.wallColor, true);
      rect(a, 36, 8, 27, 1, '#', c.wallColor, true);
    },

    herbalist(a, c) {
      for (const [x, y, w] of [[3, 5, 10], [40, 5, 10], [3, 18, 8], [48, 19, 8]]) {
        rect(a, x, y, w, 1, '"', 'moss', true);
        rect(a, x, y + 1, w, 1, '.', 'moss');
      }

      for (const x of [8, 14, 20, 40, 46, 52]) stamp(a, x, 3, ['|', 'o'], 'leaf');

      stamp(a, 24, 12, ['+-----+', '| (o) |', '+-----+'], 'wood', true);
      stamp(a, 24, 16, ['TABLES'], 'gold');

      for (const [x, y] of [[4, 12], [6, 14], [50, 12], [52, 14]]) sack(a, x, y);
      rect(a, 26, 20, 8, 1, '=', 'wood', true);

      rect(a, 34, 4, 1, 4, '|', 'wood', true);
      for (let y = 4; y < 8; y++) stamp(a, 35, y, ['[] []'], 'copper');

      rect(a, 2, 9, 26, 1, '#', c.wallColor, true);
      rect(a, 36, 9, 27, 1, '#', c.wallColor, true);
    },

    archives(a, c) {
      for (const y of [7, 11, 15, 19]) {
        rect(a, 5, y, 22, 1, '=', 'wood', true);
        rect(a, 38, y, 22, 1, '=', 'wood', true);
        for (let x = 7; x < 26; x += 5) stamp(a, x, y, ['[]'], 'gold');
        for (let x = 40; x < 59; x += 5) stamp(a, x, y, ['[]'], 'gold');
      }
      stamp(a, 6, 5, ['RAYONNAGES'], 'gold');
      stamp(a, 40, 5, ['RAYONNAGES'], 'gold');

      stamp(a, 29, 9, ['+--+', '|..|', '+--+'], 'wood', true);
      stamp(a, 29, 21, ['+--+', '|..|', '+--+'], 'wood', true);
      stamp(a, 29, 8, ['*'], 'gold');
      stamp(a, 29, 20, ['*'], 'gold');

      stamp(a, 31, 13, ['+----+', '| /\\ |', '| \\/ |', '+----+'], 'slate', true);
      stamp(a, 31, 18, ['SCELLE'], 'gold');

      rect(a, 2, 3, 27, 1, '#', c.wallColor, true);
      rect(a, 37, 3, 26, 1, '#', c.wallColor, true);
    },

    // Non-collidable clutter: it can never strand the player.
    decorate(a, c) {
      const litter = PALETTES[c.theme]?.litter || 'moss';
      const accent = PALETTES[c.theme]?.accent || 'gold';
      const salt = c.townId.length + c.townId.charCodeAt(0);
      for (let y = FLOOR_Y0; y <= FLOOR_Y1; y++) {
        for (let x = 3; x < c.width - 3; x++) {
          if (a.blocked[y][x]) continue;
          // Never cover a gold label: the renderer reads labels as letter runs.
          if (a.colors[y][x] === 'gold') continue;
          if (x === ENTRY.x && y === ENTRY.y) continue;
          const n = noise(x, y, salt);
          if (n % 97 === 0) stamp(a, x, y, [['.', ','][n % 2]], litter);
          else if (n % 211 === 0) stamp(a, x, y, ['*'], accent);
        }
      }
    },
  };
}

// -------------------------------------------------------------------- builder

function buildInterior(builders, paint, { town, facade, def, theme, width, height, province }) {
  const palette = PALETTES[theme] || PALETTES.valombre;
  const id = 'in-' + town.id.replace(/\.town$/, '').replaceAll('.', '-') + '-' + def.slug;
  const ofTown = /^[AEIOUY]/.test(town.name) ? "d'" + town.name : 'de ' + town.name;
  const area = builders.map(id, def.building + ' ' + ofTown, def.subtitle, '.', palette.floorColor);
  Object.assign(area, {
    interior: true, safe: true, interiorTheme: theme, province: province || null,
    lightPoints: [...(def.lights || []).map(light => ({ ...light })),
      // A lamp over the door keeps the entry readable for the first step inside.
      { x: ENTRY.x, y: ENTRY.y - 2, r: 34, power: .5 }],
  });
  area.doors = [];

  // Interior wall ring, with the doorway cut into the bottom wall.
  builders.rect(area, 1, 1, width - 2, 1, '#', palette.wallColor, true);
  builders.rect(area, 1, height - 2, 30, 1, '#', palette.wallColor, true);
  builders.rect(area, 34, height - 2, 30, 1, '#', palette.wallColor, true);
  builders.rect(area, 1, 1, 1, height - 2, '#', palette.wallColor, true);
  builders.rect(area, width - 2, 1, 1, height - 2, '#', palette.wallColor, true);
  builders.rect(area, 31, height - 2, 3, 1, '=', 'wood', false);

  const context = { ...palette, theme, townId: town.id, width, height };
  paint[def.layout](area, context);
  paint.decorate(area, context);

  const court=facade.court;
  if(court) {
    area.hallKind=court.room.toLowerCase();
    const [x,y]={
      fours:[35,14],halles:[36,15],relais:[26,12],cierges:[32,13],
      tisserands:[35,12],teintures:[32,14],moulin:[23,15],cloches:[35,13],
      arpenteurs:[37,12],refuge:[34,16],verger:[32,12],ruches:[34,14],
    }[court.slug];
    area.station=furnish(area,court.slug,x,y,3,1);
  }
  const text = court ? [court.rule, 'Signé : '+court.keeper+'.'] : NOTICES[town.id + '|' + facade.label];
  if (text) {
    builders.entity(area, id + '-notice', def.noticeAt.x, def.noticeAt.y, 'notice', '?', def.noticeName,
      { text, town: town.name });
  }

  const keeper = court ? {name:court.keeper,art:court.art,role:'keeper',
    text:[court.rule,'Le registre est ouvert sur le comptoir.'],
    service:{kind:'lore',xp:1,label:'Lire le carnet : '+court.name,hint:'Une note figure dans la marge du registre.',
      result:court.story,done:court.story}} : KEEPERS[town.id + '|' + facade.label];
  if (keeper) {
    builders.entity(area, id + '-keeper', def.keeperAt.x, def.keeperAt.y, keeper.role,
      keeper.name[0].toUpperCase(), keeper.name,
      { text: keeper.text, art: keeper.art, town: town.name, service: keeper.service || null,
        ...(court ? {craft:court.slug} : {}) });
  }

  area.doors.push({
    id: id + '-exit', x: ENTRY.x, y: ENTRY.y, type: 'door', glyph: '+',
    name: 'Sortie vers ' + town.name, to: town.id, tx: facade.x + 4, ty: facade.y + 3,
  });
  return area;
}

export function buildInteriors(builders, { WIDTH, HEIGHT, towns, themeOf, provinceOf }) {
  const paint = makePainter(builders);
  const areas = [];
  for (const town of towns) {
    for (const facade of town.houseLabels || []) {
      const c=facade.court;
      const def = c ? {...ROOMS[c.room],slug:c.slug,building:c.name,doorName:c.name,
        subtitle:c.rule,noticeName:'Registre : '+c.name} : ROOMS[facade.label];
      if (!def) continue;
      const interior = buildInterior(builders, paint, {
        town, facade, def, theme: themeOf(town),
        width: WIDTH, height: HEIGHT, province: provinceOf?.(town),
      });
      areas.push(interior);
      for (const dx of [2, 6]) {
        (town.doors ??= []).push({
          id: 'door-' + interior.id + '-' + dx, x: facade.x + dx, y: facade.y + 3,
          type: 'door', glyph: '+', name: def.doorName, to: interior.id, tx: ENTRY.x, ty: ENTRY.y,
        });
      }
    }
  }
  return areas;
}

export const INTERIOR_ENTRY = ENTRY;
export const INTERIOR_LABELS = Object.keys(ROOMS);
