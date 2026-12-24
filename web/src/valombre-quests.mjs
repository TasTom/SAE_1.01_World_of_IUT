// The errands of the large Valombre zone. Same shape as the town errands
// (town-quests.mjs); a resident may hold several, offered one after the other.
// Foes never come back, so a kill made before the errand is accepted still counts.
const foes = (ids, label) => ({ kind: 'slain', ids, label });
const chest = (id, label) => ({ kind: 'looted', id, label });
const stele = (id, label) => ({ kind: 'event', event: 'read:' + id, label });
const id = name => 'valombre-' + name;

export const VALOMBRE_QUESTS = [
  {
    id: 'valombre.mill', town: 'forest', giver: id('folk-bertin'), name: 'Les loups du meunier',
    offer: [
      'Bertin montre un sac éventré, la farine encore au sol.',
      'Trois loups tournent autour des prés depuis que la braise faiblit. Je ne passe plus avec ma charrette.',
      'Débarrassez-moi de ceux qui rôdent près du chemin, au sud et au nord des prés.',
    ],
    reminder: 'Trois loups de niveau 1 rôdent dans les Prés de Clairval.',
    complete: ['Bertin recompte ses sacs et sourit pour la première fois.', '"La charrette repart demain. Prenez ça, vous l\'avez gagné."'],
    after: 'La meule de Bertin tourne. Il vous salue de la main sans s\'arrêter.',
    needs: [foes([id('wolf-7'), id('wolf-8'), id('wolf-9')], 'Loups des prés abattus')],
    reward: { gold: 15, xp: 20, item: 'tonic', count: 2 },
  },
  {
    id: 'valombre.farm', town: 'forest', giver: id('folk-gaspard'), name: 'La ferme de Gaspard',
    offer: [
      'Gaspard regarde au nord, vers des murs sans toit.',
      'C\'était chez moi. J\'ai laissé un coffre sous les pierres, et un loup y a fait sa tanière.',
      'Chassez-le et rouvrez le coffre. Gardez ce qu\'il contient.',
    ],
    reminder: 'La vieille ferme est au nord des prés, au bout du petit chemin.',
    complete: ['"Alors les murs tiennent encore." Gaspard hoche la tête longuement.', '"Un jour, peut-être, j\'y remettrai un toit."'],
    after: 'Gaspard dessine une charpente dans la poussière avec le bout de son bâton.',
    needs: [foes([id('wolf-1')], 'Loup de la ferme abattu'), chest(id('chest-farm'), 'Coffre de la ferme ouvert')],
    reward: { gold: 20, xp: 20 },
  },
  {
    id: 'valombre.pond', town: 'forest', giver: id('folk-nella'), name: 'Le panier de l\'étang',
    offer: [
      'Nella compte ses brebis en les touchant une par une.',
      'J\'ai laissé mon panier au bord de l\'étang, au sud-ouest. Je n\'ose pas quitter le troupeau.',
      'Si vous passez par là, rapportez-moi de ses nouvelles.',
    ],
    reminder: 'L\'étang est au sud-ouest des prés.',
    complete: ['"Il y était encore ? Gardez les fioles, je n\'avais besoin que de savoir."', 'Elle vous donne quelques pièces nouées dans un mouchoir.'],
    after: 'Nella chante à voix basse pour ses bêtes.',
    needs: [chest(id('chest-pond'), 'Panier retrouvé à l\'étang')],
    reward: { gold: 14, xp: 12 },
  },
  {
    id: 'valombre.herbs', town: 'forest', giver: id('folk-tilde'), name: 'La tisane de Tilde',
    offer: [
      'Tilde trie des racines sur un linge étalé.',
      'La fièvre monte au feu des chasseurs. Il me faut trois feuilles de lune, pas une de moins.',
      'Elles aiment les lisières : prés, bois et marais.',
    ],
    reminder: 'Trois feuilles de lune à lui apporter.',
    complete: ['Tilde broie les feuilles entre deux pierres.', '"Ils dormiront cette nuit." Elle vous glisse deux élixirs.'],
    after: 'Une odeur amère monte de la marmite de Tilde.',
    needs: [{ kind: 'item', item: 'moonleaf', count: 3, take: true, label: 'Trois feuilles de lune en poche' }],
    reward: { gold: 12, xp: 25, item: 'elixir', count: 2 },
  },
  {
    id: 'valombre.pack', town: 'forest', giver: id('folk-maelle'), name: 'La meute de Roncenoire',
    offer: [
      'Maëlle aiguise une pointe de flèche sans lever les yeux.',
      'La meute s\'est séparée en quatre. Seuls, ils sont moins malins, mais pas moins affamés.',
      'Ils chassent au sud de la route. Allez les trouver avant qu\'ils se regroupent.',
    ],
    reminder: 'Quatre loups chassent dans le sud de Roncenoire, autour du feu des chasseurs.',
    complete: ['Maëlle compte les encoches sur son arc et en ajoute quatre.', '"Les pièges resteront posés, mais on dormira."'],
    after: 'Maëlle vous fait un signe du menton, flèche encochée.',
    needs: [foes([id('wolf-3'), id('wolf-10'), id('wolf-11'), id('wolf-12')], 'Loups de la meute abattus')],
    reward: { gold: 35, xp: 30, item: 'elixir', count: 1 },
  },
  {
    id: 'valombre.alpha', town: 'forest', giver: id('folk-maelle'), name: 'Le vieux de la route',
    offer: [
      'Maëlle pose enfin son arc.',
      'Reste l\'ancien. Il garde la route de l\'abbaye et ne craint plus le feu.',
      'Ne l\'affrontez pas fatigué. Il mord deux fois avant de reculer.',
    ],
    reminder: 'Le loup ancien tient la route à l\'est de Roncenoire.',
    complete: ['"Lui, je n\'ai jamais pu." Elle regarde longtemps la route.', 'Elle vous tend la bourse des chasseurs, lourde.'],
    after: 'Maëlle allume le feu plus haut que d\'habitude.',
    needs: [foes([id('wolf-4')], 'Loup ancien abattu')],
    reward: { gold: 45, xp: 35, item: 'tonic', count: 2 },
  },
  {
    id: 'valombre.sanctuary', town: 'forest', giver: id('folk-odon'), name: 'Les ombres du sanctuaire',
    offer: [
      'Frère Odon balaie des dalles que personne ne foule.',
      'Deux ombres se sont installées près des runes. Elles répètent les mots de travers.',
      'Faites-les taire, que la pierre s\'entende de nouveau.',
    ],
    reminder: 'Deux ombres hantent le sanctuaire des racines, au nord de Roncenoire.',
    complete: ['Odon pose son balai et écoute.', '"La pierre respire." Il bénit votre route d\'un geste bref.'],
    after: 'Frère Odon murmure avec les runes, un mot après l\'autre.',
    needs: [foes(['shade-1', id('shade-6')], 'Ombres du sanctuaire dissipées')],
    reward: { gold: 25, xp: 25, item: 'tonic', count: 2 },
  },
  {
    id: 'valombre.quarry', town: 'forest', giver: id('folk-rolf'), name: 'La carrière reprise',
    offer: [
      'Rolf frappe la pierre du talon, comme pour la réveiller.',
      'Les loups des collines tiennent la carrière. Nous avons laissé une cache là-haut.',
      'Dégagez la place et ouvrez la cache : je vous paie en fer.',
    ],
    reminder: 'La carrière est au nord-est, dans les Collines Grises.',
    complete: ['Rolf siffle entre ses doigts ; on entend des pics répondre au loin.', 'Il déplie une cotte de mailles roulée dans de la toile.'],
    after: 'Des coups de masse résonnent de nouveau dans les collines.',
    needs: [foes([id('wolf-6'), id('wolf-14'), id('wolf-15')], 'Loups de la carrière abattus'), chest(id('chest-quarry'), 'Cache des carriers ouverte')],
    reward: { gold: 30, xp: 45, item: 'mail', count: 1 },
  },
  {
    id: 'valombre.boat', town: 'forest', giver: id('folk-ondine'), name: 'La barque perdue',
    offer: [
      'Ondine tresse un roseau sans le regarder.',
      'La barque de mon père est échouée à l\'est, là où les ombres marchent sur l\'eau.',
      'Je veux savoir ce qu\'elle porte. Et qu\'elles ne la gardent plus.',
    ],
    reminder: 'La barque est au bout du marais, à l\'est.',
    complete: ['Ondine écoute, puis lâche son roseau.', '"Elle était pleine ? Alors il avait fini sa journée." Elle vous paie et se détourne.'],
    after: 'Ondine a repris son panier là où elle l\'avait laissé.',
    needs: [foes([id('shade-1'), id('shade-2')], 'Ombres du marais dissipées'), chest(id('chest-marsh'), 'Barque échouée fouillée')],
    reward: { gold: 40, xp: 45, item: 'elixir', count: 2 },
  },
  {
    id: 'valombre.graves', town: 'forest', giver: id('folk-aude'), name: 'Les tombes apaisées',
    offer: [
      'Sœur Aude garde les mains jointes près du feu des pèlerins.',
      'Trois ombres se relèvent des tombes chaque nuit. Aucune prière ne les couche.',
      'Le fer et la braise y parviendront peut-être.',
    ],
    reminder: 'Trois ombres hantent le Parvis, au sud de la route.',
    complete: ['Aude ferme les yeux. Le vent tombe un instant.', '"Ils dorment." Elle vous remet l\'offrande des pèlerins.'],
    after: 'Sœur Aude allume un cierge de plus.',
    needs: [foes([id('shade-3'), id('shade-9'), id('shade-10')], 'Ombres des tombes apaisées')],
    reward: { gold: 55, xp: 55 },
  },
  {
    id: 'valombre.names', town: 'forest', giver: id('folk-aude'), name: 'Les noms oubliés',
    offer: [
      'Aude déroule un parchemin où manquent trois lignes.',
      'Trois stèles portent les noms des veilleurs de l\'abbaye. La mousse les mange.',
      'Lisez-les, et revenez me les dire avant qu\'ils disparaissent.',
    ],
    reminder: 'Trois stèles se dressent dans le Parvis, au sud et près de l\'abbaye.',
    complete: ['Aude écrit sous votre dictée, lettre après lettre.', '"Quelqu\'un les aura dits encore une fois."'],
    after: 'Le parchemin sèche sur une pierre chaude.',
    needs: [stele(id('stele-1'), 'Première stèle lue'), stele(id('stele-2'), 'Deuxième stèle lue'), stele(id('stele-3'), 'Troisième stèle lue')],
    reward: { gold: 30, xp: 30, item: 'tonic', count: 3 },
  },
];
