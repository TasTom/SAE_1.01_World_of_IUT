// Les Lueurs profondes: a whole region in one file, village included. Pure
// data, no code. Every field is explained in docs/REGION_FORMAT.md. Check with
//   node tools/check-region.mjs spore
import lair from '../lairs/spore.mjs';

export default {
  lair,
  story: { id: 'spore', name: 'Les Lueurs profondes', town: 'Lampebasse', theme: 'fungal', rank: 12, keeperArt: 'nelle', bossArt: 'colossus',
    places: ['La Descente bleue', 'Le Lac sans ciel', 'Les Jardins de moisissure', 'Le Cœur du mycélium'],
    keeper: 'Ombeline, allumeuse de champignons', main: 'La lumière d\'en bas', material: 'Chapeau luisant', relic: 'La spore première',
    weapon: 'Serpe de mycélium', armor: 'Manteau de feutre bleu', boss: 'La Reine du mycélium', foes: ['Marcheur de spores', 'Taupe aveugle'],
    intro: 'Sous la montagne, personne n\'a jamais vu le soleil, et personne ne s\'en plaint. Mais les champignons s\'éteignent un par un, et Ombeline ne sait plus lequel rallumer d\'abord.',
    clue: 'Le lac montre un ciel qui n\'existe pas. La vraie lueur est celle qui ne cherche pas à plaire.',
    question: 'Quelle lueur suivre sur le lac ?', options: ['Celle qui brille le plus', 'Celle qui suit vos pas', 'Celle qui ne tremble pas'], answer: 2,
    lore: ['Tous les champignons d\'ici n\'en font qu\'un. Il est plus vieux que la montagne, et il a peur du noir.', 'La Reine n\'a pas volé la lumière : elle l\'a rappelée à elle, comme on tire sa couverture une nuit de fièvre.'],
    stranger: 'Un homme qui a vu le soleil', dilemma: 'Il décrit le jour à qui veut l\'entendre, et les enfants veulent monter. Faut-il l\'écouter encore, ou lui demander de se taire ?',
    choices: ['Le laisser raconter le jour', 'Lui demander de garder le jour pour lui'], aftermath: ['Trois enfants sont montés voir. Deux sont revenus, un peu bronzés et très bavards.', 'Il raconte maintenant la nuit, celle d\'en haut, avec les étoiles. Tout le monde croit qu\'il invente.'],
    relief: 'Quand tout le monde se tait, on entend les champignons pousser. C\'est un tout petit bruit de drap qu\'on déplie.' },

  look: {
    // Under the mountain: no sun, no moon, whatever the hour.
    sunless: true,
    biome: {
      grass: [62, 104, 112], moss: [58, 88, 112], path: [128, 118, 138], soil: [70, 72, 96], paving: [96, 100, 132], rock: [98, 98, 134], wall: [116, 116, 156],
      water: [16, 78, 104], wood: [132, 104, 96], crystal: [176, 110, 226], glow: [96, 226, 206],
      trees: ['toadstools', 'rock'], far: ['rock', 'rock', 'toadstools', 'rock'], low: 'toadstools',
      scatter: [['cap', 0.045], ['tuft', 0.03], ['rock', 0.012]], air: 'spores', mist: 0.4,
    },
    foes: [{ model: 'skeleton', tall: 2.1, tint: '#5ae0c0' }, { model: 'wolf', tall: 1.5, tint: '#b89098' }],
    boss: { human: { variant: 'mystic', hood: false, cape: true, colors: ['#e0d0e8', '#c0a0e0', '#6a4a80', '#d8b8f0', '#4a3460', '#8a48c0', '#c088ff', '#a0fff0'] }, tall: 3.4, wears: ['mycelium'], glow: '#90ffe8', light: [1.2, 0.8, 2], emitter: 'spark' },
  },

  bestiary: {
    foes: [
      ['Un voyageur parti sans lampe. Les spores ont eu pitié de lui, à leur manière.', 'Son nuage empoisonne ; une fiole le dissipe avant le coup lourd.', 'Feu'],
      ['Elle ne vous voit pas. Elle vous entend très bien, surtout quand vous avez peur.', 'Elle creuse sous la garde ; attaquez avant qu\'elle ne replonge.', 'Lame'],
    ],
    boss: ['Elle a rappelé toute la lumière à elle, pour ne plus jamais être seule dans le noir.', 'Elle draine puis se soigne ; gardez assez de braise pour casser ce rythme.', 'Compagnie'],
  },

  delve: {
    theme: { ground: 'forestfloor', wall: 'stone', floor: 'forestfloor', path: 'path', accent: 'magic', motif: 'echo',
      names: ['Goulot bleu', 'Cave à spores', 'Couche ancienne', 'Réserve de feutre', 'Salle des filaments', 'La racine du noir'] },
    altar: ['Un chapeau large comme un bouclier luit doucement au centre de la salle.', 'Il pâlit quand vous reculez, et reprend quand vous revenez.'],
    trap: ['Des vesses pleines à craquer bordent le passage, serrées comme des sacs.', 'Un seul pas de travers et elles soufflent toutes. Elles attendent ça depuis longtemps.'],
    echo: ['Quelqu\'un a dessiné un cercle avec des traits autour, très haut sur la paroi.', 'Dessous : "On m\'a dit que c\'était jaune."'],
  },

  town: {
    ground: 'moss',
    halls: { floorColor: 'plank', wallColor: 'slate', accent: 'crystal', litter: 'moss' },
    patches: [[14, 20, 9, 3.6, 'forestfloor'], [49, 21, 10, 3, 'forestfloor'], [22, 7, 4, 2.4, 'water', true], [57, 9, 4, 3, 'forestfloor'], [40, 21, 4, 2, 'water', true]],
    trees: [[3, 3, 'rock'], [3, 21, 'rock'], [59, 3, 'rock'], [60, 21, 'rock'], [37, 3, 'rock'], [25, 22, 'rock']],
    monuments: [
      { model: 'glowcap', paint: 'glow', blocks: [2, 2], wide: 3, tall: 3.4, light: [0.35, 1.5, 1.3], at: [[4, 10], [26, 10], [12, 23], [58, 12], [36, 9]] },
      { model: 'glowcap', paint: 'crystal', blocks: [2, 2], wide: 2.4, tall: 2.6, light: [1.2, 0.5, 1.6], at: [[6, 18], [24, 18], [47, 23], [56, 23], [40, 11]] },
      { model: 'barrel', wide: 1, tall: 1, at: [[19, 11], [42, 9]] },
    ],
    folk: [
      { name: 'Colombe, cueilleuse de lueurs', art: 'lys', at: [18, 17], text: [
        'Colombe secoue un bocal. Il s\'allume, hésite, puis s\'éteint.',
        'Avant, on lisait au plafond. Maintenant, on lit avec les doigts.',
        'La première mémoire est au milieu du lac. Moi, l\'eau, je ne peux pas.'] },
      { name: 'Anicet, sonneur de silence', art: 'bard', at: [54, 18], text: [
        'Anicet lève un doigt, et toute la place se tait. Même vous.',
        'On sonne le silence trois fois par jour, pour entendre si rien ne manque.',
        'Hier, il manquait un petit bruit, à l\'est. On cherche encore lequel.'] },
    ],
    inn: {
      notice: ['Des lits de feutre s\'empilent jusqu\'au plafond, comme des livres.', 'Sur chacun, une étiquette : "déjà chaud".', 'Personne ne sait qui les écrit. Personne n\'a envie de savoir.'],
      keeper: { name: 'Zélie, aubergiste du dessous', text: ['Zélie pose devant vous une soupe qui éclaire la table.', 'Ne soufflez pas dessus, elle se vexe. Elle refroidira quand elle voudra.', 'Ici, bonjour et bonne nuit, c\'est le même mot. On gagne du temps.'] },
    },
    workshop: {
      notice: ['Des rouleaux de feutre bleu tapissent les murs et mangent tous les sons.', 'Un écriteau : "Criez, on vous entendra normalement."', 'Les outils brillent un peu, là où les mains les tiennent.'],
      keeper: { name: 'Léonce, feutrier des profondeurs', text: ['Léonce foule une étoffe avec les pieds, en rythme, sans quitter son livre.', 'Le feutre garde la chaleur, le bruit et les secrets. Dans cet ordre.', 'Avec trois chapeaux luisants, j\'y mets aussi un peu de lumière.'],
        service: { kind: 'upgrade', stat: 'mana', amount: 4, item: 'spore.material', count: 3,
          label: 'Fouler des spores dans votre cape (+4 braise max) / 3 Chapeau luisant',
          hint: 'Léonce peut fouler des spores luisantes dans la doublure de votre cape.',
          done: 'Léonce soulève votre cape : elle luit déjà. "Plus, et vous ne dormirez jamais."',
          result: 'Léonce foule la poudre bleue dans l\'étoffe. Votre braise y trouve un second foyer. Braise max +4.' } },
    },
    rumors: {
      done: 'On relit au plafond. Le premier livre fini était un livre de recettes. Tout le monde a pleuré quand même.',
      choices: ['Il parle du soleil chaque soir. À la fin, les petits demandent toujours : "et il tient comment ?"', 'Des points blancs dans le noir, par milliers ? On l\'aime bien, mais il exagère.'],
      errand: 'Colombe a recopié la page du lac sur un chapeau géant. On la lit en marchant autour.',
      finale: 'Il paraît qu\'en haut, une aube est revenue. On a allumé un champignon pour fêter ça.',
      usual: 'Si votre lampe baisse, parlez-lui. Ça ne marche pas toujours, mais ça tient compagnie.',
    },
  },

  zone: {
    since: 7,
    size: [188, 122],
    entry: [3, 22],
    cragPlant: 'toadstools',

    parts: [
      { name: "Le Cœur du mycélium", levels: '45 à 46', box: [132, 66, 56, 56], ground: ['moss', 'forestfloor'], growth: { kinds: ['toadstools', 'rock'], thickets: 0.12, lone: 0.02 } },
      { name: "Le Lac sans ciel", levels: '44 à 45', box: [48, 32, 88, 58], ground: ['moss', 'grass'], growth: { kinds: ['toadstools', 'rock'], thickets: 0.14, lone: 0.02 } },
      { name: "Les Jardins de moisissure", levels: '44 à 45', box: [92, 0, 96, 66], ground: ['forestfloor', 'moss'], growth: { kinds: ['toadstools', 'toadstools', 'rock'], thickets: 0.34, lone: 0.04 } },
      { name: "La Descente bleue", levels: '43 à 44', ground: ['grass', 'moss'], growth: { kinds: ['rock', 'toadstools', 'rock'], thickets: 0.24, lone: 0.024 } },
    ],

    seas: [[52, 36, 80, 50]],
    isles: [[93, 59, 10], [66, 50, 5], [118, 72, 6], [76, 76, 5]],
    channels: [
      { width: 1.4, points: [[92, 84], [96, 100], [90, 120]] },
      { width: 1.3, points: [[142, 1], [146, 12], [140, 32], [130, 42]] },
    ],
    ponds: [[14, 78, 4], [64, 108, 4], [172, 52, 4]],

    // The walls of the cavern.
    ridges: [
      { width: 3, points: [[1, 6], [22, 8], [40, 3], [70, 2]] },
      { width: 2.4, points: [[1, 40], [14, 42], [22, 54], [12, 64], [1, 66]] },
      { width: 2.2, points: [[50, 28], [70, 27], [94, 31]] },
      { width: 3, points: [[1, 114], [24, 116], [46, 113], [70, 118]] },
      { width: 2.4, points: [[104, 108], [120, 112], [130, 104]] },
      // Around the queen.
      { width: 2.4, points: [[139, 82], [156, 74], [177, 82], [182, 100], [169, 114], [147, 113], [138, 102], [139, 82]] },
      { width: 2, points: [[166, 6], [178, 16], [186, 30]] },
    ],

    ways: [
      { width: 1.3, points: [[1, 22], [16, 24], [30, 34], [42, 46], [54, 50], [66, 50], [80, 54], [93, 59]] },
      { width: 1.2, points: [[93, 59], [106, 66], [118, 72], [126, 84], [130, 93], [144, 93], [158, 95]] },
      { width: 1, points: [[30, 34], [44, 20], [66, 14], [90, 18], [112, 22], [134, 18], [156, 22]] },
      { width: 0.9, points: [[112, 22], [116, 38], [130, 52], [118, 72]] },
      { width: 0.9, points: [[156, 22], [168, 40], [158, 58], [130, 52]] },
      { width: 0.9, points: [[42, 46], [32, 66], [36, 86], [56, 98], [80, 100], [104, 98], [130, 93]] },
      { width: 0.9, points: [[36, 86], [18, 98]] },
      { width: 0.9, points: [[93, 59], [84, 68], [76, 76]] },
    ],

    monuments: [
      { model: 'glowcap', paint: 'glow', blocks: [2, 2], wide: 3.4, tall: 4, light: [0.35, 1.5, 1.3],
        at: [[12, 30], [24, 20], [38, 32], [48, 42], [62, 56], [70, 44], [88, 52], [101, 55], [98, 68], [40, 60], [26, 74], [44, 94], [68, 92], [92, 104], [60, 20], [82, 12], [122, 78], [112, 78], [114, 100], [136, 60]] },
      { model: 'glowcap', paint: 'crystal', blocks: [2, 2], wide: 3, tall: 3.4, light: [1.2, 0.5, 1.6],
        at: [[20, 32], [52, 14], [76, 20], [100, 12], [106, 28], [120, 14], [124, 30], [150, 14], [150, 30], [164, 30], [176, 40], [164, 50], [146, 50], [122, 44], [28, 92], [24, 104], [80, 82], [70, 78]] },
      { model: 'glowcap', paint: 'crystal', giant: true, blocks: [3, 3], wide: 5.4, tall: 5.6, even: true, light: [1.8, 0.6, 2.4], at: [[168, 88], [150, 104], [172, 104]] },
      { model: 'crystal', paint: 'glow', wide: 1, tall: 2.6, ring: { at: [160, 95], radius: 11, count: 10 } },
      { model: 'rockC', paint: 'rock', wide: 1.6, tall: 3.4, at: [[8, 16], [34, 24], [22, 44], [50, 60], [46, 74], [22, 84], [74, 8], [96, 24], [130, 10], [160, 12], [180, 46], [150, 62], [120, 90], [108, 104], [58, 104]] },
      { model: 'torch', wide: 0.4, tall: 1.8, even: true, at: [[52, 53], [79, 57], [104, 62], [121, 68]] },
    ],

    clearings: [[93, 59, 8], [160, 95, 11], [12, 23, 5], [42, 46, 4], [112, 22, 4], [130, 93, 4]],

    places: {
      relic: [15, 101], resources: [[62, 11], [170, 44], [73, 79]], lore: [[87, 62], [153, 26]],
      puzzle: [94, 56], stranger: [46, 50], supplies: [160, 61], foes: [[36, 41], [120, 24]], boss: [162, 96],
    },

    creatures: [
      { foe: 0, glyph: 'shade', at: [[19, 27, 43], [34, 62, 43], [52, 17, 44], [68, 52, 44], [54, 95, 44], [116, 33, 44], [128, 87, 45], [146, 94, 46]] },
      { foe: 1, glyph: 'shade', at: [[40, 26, 43], [30, 90, 44], [84, 102, 44], [104, 20, 44], [163, 34, 45], [140, 55, 45]] },
    ],

    camps: [
      { id: 'camp-shore', at: [46, 42], name: "Le feu de la rive" },
      { id: 'camp-thread', at: [125, 95], name: "Le feu des filaments" },
    ],
    chests: [
      { id: 'chest-felt', at: [76, 73], name: "Un ballot de feutre", loot: { tonic: 2 }, gold: 34 },
      { id: 'chest-garden', at: [166, 57], name: "Un pot de culture", loot: { tonic: 1 }, gold: 40 },
      { id: 'chest-queen', at: [176, 95], name: "Le coffre des lampes", loot: { elixir: 1 }, gold: 48 },
      { id: 'chest-bell', at: [174, 34], name: "Une cloche emmaillotée", loot: { tonic: 1 }, gold: 16 },
    ],
    signs: [
      { id: 'sign-descent', at: [9, 26], name: "La dernière pancarte", text: ["\"Ici s'arrête le jour.\"", "Dessous, en plus petit : \"Bonne nuit. Ça ira.\""] },
      { id: 'sign-shore', at: [44, 50], name: "Le poteau du lac", text: ["À l'est, par le pont : le Lac sans ciel.", "Au nord : les jardins. Au sud : le tour du lac, plus long, plus sec."] },
      { id: 'sign-heart', at: [133, 89], name: "Le filament tendu", text: ["Un fil lumineux, épais comme le bras, barre l'entrée et bat doucement.", "Il écoute le lac. Donnez-lui la bonne lueur."] },
      { id: 'sun-1', at: [72, 17], name: "Le premier dessin", text: ["Un rond, avec des traits autour.", "\"Il a dit : comme un champignon, mais très haut et très fâché.\""] },
      { id: 'sun-2', at: [100, 95], name: "Le deuxième dessin", text: ["Le même rond, avec un visage. Il sourit.", "\"Il a dit que non. Moi je crois que si.\""] },
    ],
    people: [
      { id: 'folk-ninon', at: [14, 20], name: "Ninon, dessineuse de soleils", text: "Je ne l'ai jamais vu. Ça m'aide : je ne peux pas me tromper." },
      { id: 'folk-achille', at: [49, 45], name: "Achille, passeur immobile", text: "Avant le pont, j'avais une barque. Maintenant, j'ai des souvenirs, et ils prennent l'eau." },
      { id: 'folk-prudence', at: [108, 25], name: "Prudence, jardinière de moisi", text: "Du bleu, du gris, du bleu. Et là, regardez : du bleu-gris ! Je suis très fière." },
    ],
    lights: [],

    barrier: { id: 'thread', x: 139, from: 86, to: 100, name: "Le grand filament", text: ["Il est tiède. Il bat plus vite quand vous le touchez.", "Le Lac sans ciel, à l'ouest, garde la lueur qu'il attend."] },
  },

  errands: [
    {
      id: 'spore.page', town: 'spore.town', giver: 'spore.town.folk0', name: "La page du milieu",
      offer: ["Colombe regarde vers le lac comme on regarde un chien qui grogne.", "Il y a une mémoire sur l'île, au milieu. Je la connais par ceux qui l'ont lue. J'aimerais la connaître par vous.", "Traversez, lisez, revenez. Et ne me racontez pas l'eau."],
      reminder: "La première mémoire des Lueurs profondes se lit sur l'île du Lac sans ciel.",
      complete: ["\"Un seul champignon. Qui a peur du noir.\" Colombe serre son bocal.", "Le bocal s'allume. Il n'hésite pas."],
      after: "Colombe s'est assise à trois pas du lac. Demain, deux.",
      needs: [{ kind: 'discovery', id: 'spore.lore1', label: "Mémoire du lac lue" }],
      reward: { gold: 66, xp: 20, item: 'spore.material', count: 2 },
    },
    {
      id: 'spore.suns', town: 'spore.wild', giver: 'spore.folk-ninon', name: "Deux soleils manquants",
      offer: ["Ninon range ses dessins par ordre de rondeur.", "J'en ai laissé deux sur les murs, pour les gens perdus. L'homme d'en haut dit qu'ils sont faux.", "Allez les voir. Dites-moi si l'on a chaud, devant. C'est tout ce que je veux savoir."],
      reminder: "Un dessin sur le chemin du nord, un autre au sud du lac.",
      complete: ["\"Un peu chaud ? Vraiment ?\" Ninon tape des mains.", "\"Alors ils sont vrais. Voilà pour vous. Et voilà un soleil.\""],
      after: "Ninon dessine un soleil avec des bottes. C'est vous, dit-elle.",
      needs: [
        { kind: 'event', event: 'read:spore.sun-1', label: "Dessin du nord vu" },
        { kind: 'event', event: 'read:spore.sun-2', label: "Dessin du sud vu" },
      ],
      reward: { gold: 68, xp: 20 },
    },
    {
      id: 'spore.moles', town: 'spore.wild', giver: 'spore.folk-prudence', name: "Des trous dans le bleu",
      offer: ["Prudence montre un carré de moisi parfait, sauf les trous.", "Des taupes aveugles. Trois. Elles passent dessous, et tout mon dégradé s'effondre.", "Je ne leur souhaite aucun mal. Vous, par contre, vous avez une arme."],
      reminder: "Trois taupes : au nord de la Descente, au sud-ouest et au sud du lac.",
      complete: ["Prudence lisse la terre du plat de la main, longtemps.", "\"Bleu, gris, bleu. Ah. Ça y est, je respire.\""],
      after: "Prudence a planté un petit panneau : \"Taupes, merci de contourner\".",
      needs: [{ kind: 'slain', ids: ['spore.roam1-1', 'spore.roam1-2', 'spore.roam1-3'], label: "Taupes aveugles chassées" }],
      reward: { gold: 64, xp: 20, item: 'tonic', count: 3 },
    },
    {
      id: 'spore.bell', town: 'spore.wild', giver: 'spore.folk-achille', name: "Le bruit qui manque",
      offer: ["Achille fait le geste de tirer une corde, et rien ne sonne.", "J'avais une cloche, pour prévenir la rive. On me l'a empruntée, du côté des jardins, et emballée pour qu'elle se taise.", "C'est elle, le petit bruit qui manque. J'en suis presque certain."],
      reminder: "La cloche est tout à l'est, au-delà des Jardins de moisissure.",
      complete: ["Achille défait le chiffon et donne un coup, un seul.", "De l'autre côté du lac, quelqu'un répond."],
      after: "Achille sonne une fois par passage. Personne ne passe, alors il passe lui-même.",
      needs: [{ kind: 'looted', id: 'spore.chest-bell', label: "Cloche du passeur retrouvée" }],
      reward: { gold: 70, xp: 20 },
    },
  ],
};
