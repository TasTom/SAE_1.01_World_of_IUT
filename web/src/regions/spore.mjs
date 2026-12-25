// Les Lueurs profondes: a whole region in one file, village included. Pure
// data, no code. Every field is explained in docs/REGION_FORMAT.md. Check with
//   node tools/check-region.mjs spore
import lair from '../lairs/spore.mjs';

export default {
  lair,
  tale: "Une peur bleue",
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
    boss: ['Elle a rappelé toute la lumière à elle, pour ne plus jamais être seule dans le noir.', 'Elle draine puis se soigne ; gardez assez d\'aura pour casser ce rythme.', 'Compagnie'],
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
          label: 'Fouler des spores dans votre cape (+4 aura max) / 3 Chapeau luisant',
          hint: 'Léonce peut fouler des spores luisantes dans la doublure de votre cape.',
          done: 'Léonce soulève votre cape : elle luit déjà. "Plus, et vous ne dormirez jamais."',
          result: 'Léonce foule la poudre bleue dans l\'étoffe. Votre aura y trouve un second foyer. Aura max +4.' } },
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
      // The tale: a fear of the dark, lent to a drop of water for one evening, and never fetched back.
      { id: 'tale-lamps', at: [45, 40], name: "Neuf lampes dans un creux", look: 'spore-lamps', text: ["Neuf lampes de passeur, serrées les unes contre les autres. Au milieu, le sol est tassé, comme un nid. Un chat n'y serait pas à l'aise.", "Les neuf ont brûlé la même nuit, jusqu'à la dernière goutte d'huile."] },
      { id: 'tale-tracks', at: [36, 36], name: "Des traces qui se sauvent", look: 'spore-tracks', text: ["Des pieds minuscules. Ils avancent sur la pointe, s'arrêtent, et se retournent.", "Là, ils ont vu leurs propres traces. Ils sont partis en courant."] },
      { id: 'tale-wall', at: [40, 54], name: "Un très petit rempart", look: 'spore-wall', text: ["Des cailloux bien empilés, jusqu'à la hauteur du genou. Quelqu'un s'est tenu derrière, longtemps. Devant, il n'y a rien. On en fait le tour en quatre pas.", "Au dos, du côté caché, une écriture qui tremble : \"Il n'y a personne.\""] },
      { id: 'tale-cap-traversin', at: [88, 14], name: "Traversin, champignon dormeur", look: 'spore-cap', trial: 'spore.tale3', text: ["Un chiffon bleu est noué à son pied, avec une étiquette, de la main de Prudence.", "\"Traversin. Tout en longueur. Ne pas secouer.\""] },
      { id: 'tale-cap-couette', at: [109, 8], name: "Couette, champignon dormeur", look: 'spore-cap', trial: 'spore.tale3', text: ["Un chiffon bleu est noué à son pied, avec une étiquette, de la main de Prudence.", "\"Couette. Prend toute la place.\""] },
      { id: 'tale-cap-oreiller', at: [122, 21], name: "Oreiller, champignon dormeur", look: 'spore-cap', trial: 'spore.tale3', text: ["Un chiffon bleu est noué à son pied, avec une étiquette, de la main de Prudence.", "\"Oreiller. A un côté frais. Je ne sais plus lequel.\""] },
      { id: 'tale-cap-edredon', at: [136, 17], name: "Édredon, champignon dormeur", look: 'spore-cap', trial: 'spore.tale3', text: ["Un chiffon bleu est noué à son pied, avec une étiquette, de la main de Prudence.", "\"Édredon. Dort même debout.\" Il n'a pas tellement le choix."] },
      { id: 'tale-cap-polochon', at: [118, 31], name: "Polochon, champignon dormeur", look: 'spore-cap', trial: 'spore.tale3', text: ["Un chiffon bleu est noué à son pied, avec une étiquette, de la main de Prudence.", "\"Polochon. Se réveille fâché. Ça passe.\""] },
      { id: 'tale-den', at: [112, 15], name: "Le trou aux veilleuses", look: 'spore-den', trial: 'spore.tale3', after: { asked: 'spore.tale3' }, text: ["Trois pierres appuyées l'une contre l'autre, et des veilleuses jusqu'au fond. Il y en a pour la tête, pour le pied, et pour tous les cas où.", "Sur une pierre, quelqu'un a compté les soirs, par paquets de sept. Il y a plus de mille paquets."] },
      { id: 'tale-hole', at: [111, 28], name: "Un trou dans l'allée", look: 'spore-hole', wide: 0.9, gone: { chose: { 'spore.tale5': ['back', 'hand', 'crumbs'] } }, text: ["Un trou noir, tout rond, au milieu du jardin. Vous y jetez un caillou. Vous attendez. Vous finissez par attendre autre chose.", "Des pas bleus arrivent jusqu'au bord. Ils dépassent un peu."] },
      { id: 'tale-hole-back', at: [112, 28], name: "Le trou, et ses barrières", look: 'spore-fence', wide: 1, after: { chose: { 'spore.tale5': ['back'] } }, text: ["Une barrière, puis une barrière pour la barrière. L'écriteau dit : \"Trou. Vraiment.\"", "Un coussin est posé à bonne distance. Il est assez large pour deux, si l'on se serre."] },
      { id: 'tale-hole-hand', at: [110, 28], name: "Le trou, et sa pancarte", look: 'spore-board', wide: 1, after: { chose: { 'spore.tale5': ['hand'] } }, text: ["\"LE BORD.\" C'est écrit en très grand, d'une main qui tremble. En dessous : \"MÊME DE L'AUTRE CÔTÉ.\"", "Par terre, il y a de grands pas bleus, et de tout petits. Les petits marchent du côté du trou."] },
      { id: 'tale-hole-crumbs', at: [111, 29], name: "Le trou, et ses lumières", look: 'spore-ring', wide: 1, after: { chose: { 'spore.tale5': ['crumbs'] } }, text: ["Des veilleuses en font tout le tour. Chacun, à Lampebasse, a voulu apporter la sienne. On les remplit à tour de rôle.", "La plus petite porte une étiquette : \"Au cas où.\""] },
    ],
    people: [
      { id: 'folk-ninon', at: [14, 20], name: "Ninon, dessineuse de soleils", text: "Je ne l'ai jamais vu. Ça m'aide : je ne peux pas me tromper." },
      { id: 'folk-achille', at: [49, 45], name: "Achille, passeur immobile", text: "Avant le pont, j'avais une barque. Maintenant, j'ai des souvenirs, et ils prennent l'eau." },
      { id: 'folk-prudence', at: [108, 25], name: "Prudence, jardinière de moisi", text: "Du bleu, du gris, du bleu. Et là, regardez : du bleu-gris ! Je suis très fière." },
      { id: 'folk-tally', at: [108, 13], name: "Un greffier dans un coin sombre", text: "\"Ma feuille de route dit : dans le noir. Vous avez allumé partout.\" Il s'est assis dans la dernière ombre. Elle est un peu juste. Ses souliers dépassent.", after: { asked: 'spore.tale4' } },
      { id: 'folk-fear', at: [115, 15], name: "La Peur bleue, toute petite", beast: 'spore.peur', size: 0.4, text: "\"Vous avez entendu ? Non ? Alors restez, que je n'entende pas toute seule.\"", after: { slain: ['spore.tale-fear'] }, gone: { asked: 'spore.tale5' } },
      { id: 'folk-fear-near', at: [106, 25], name: "La Peur bleue, derrière votre manteau", beast: 'spore.peur', size: 0.4, text: "\"Ne lui dites pas que je suis là. Dites-le-lui. Non. Attendez que je sois prête.\" Elle n'est jamais prête.", after: { during: 'spore.tale5' } },
      { id: 'folk-fear-hand', at: [109, 27], name: "La Peur bleue, garde-fou", beast: 'spore.peur', size: 0.4, text: "\"LE BORD !\" Elle retombe, toute petite. \"Pardon. C'était pour m'entraîner. C'est le plus beau métier du monde. C'est affreux.\"", after: { chose: { 'spore.tale5': ['hand'] } } },
    ],
    duels: [{ id: 'tale-fear', at: [115, 14], foe: 0, name: "La Peur bleue", level: 45, after: { asked: 'spore.tale4' }, hold: 7, wait: ["La Peur bleue sera calmée", "Elle sera calmée", "Elle reprend son souffle."],
      says: ["Une goutte tombe. La Peur hurle, et touche le plafond. Vous dites que c'était une goutte.", "\"Et ça ? C'est quoi, ça ?\" C'est votre ombre. Vous faites les présentations.", "Elle sursaute, parce que vous n'avez rien dit. Alors vous dites quelque chose.", "\"Quelqu'un respire. C'est vous, ou c'est moi ?\" Vous écoutez bien. C'est les deux.", "Elle ne touche plus le plafond. Elle regarde derrière vous, mais c'est par politesse.", "\"Est-ce que vous avez peur, vous aussi ?\" Vous réfléchissez. Vous dites oui."],
      own: { key: 'peur', pattern: ['attack', 'attack', 'gather', 'crush'], element: 'eau', bestiary: ["Elle est haute comme un tabouret. Quand elle sursaute, elle touche le plafond. Elle a surtout très peur de ce qu'elle devient à ce moment-là.", "Quand elle se ramasse, elle va sursauter : mettez-vous en garde. Restez sept tours, et elle finira par vous croire.", 'Terre'] },
      dawn: "\"Ah\", dit la Peur, très soulagée. \"Alors on est deux.\" Elle souffle. Elle rétrécit, elle rétrécit encore, et il ne reste devant vous qu'une petite chose bleue, haute comme un tabouret, qui vous tient par la jambe." }],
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
    // --- Une peur bleue: she lent it for one evening, to go and fetch him.
    {
      id: 'spore.tale1', tale: 1, share: 'tale', requires: ['spore.bell', 'spore.moles'], town: 'spore.wild', giver: 'spore.folk-achille', name: "Toc toc toc toc",
      offer: ["\"Vous m'avez rendu ma cloche. Vous avez rendu son bleu à Prudence. Alors je vous dis tout.\" Achille regarde l'eau. \"Hier, j'ai sonné un coup. On a répondu. Toc toc toc toc, très vite. J'ai cru à l'écho. J'ai sonné encore, tout doucement. Toc toc toc toc.\"",
        "\"Un écho ne claque pas des dents.\"",
        "\"Et on me prend mes lampes, une par nuit. Je ne suis pas fâché. J'aimerais seulement savoir qui, avant de ne plus en avoir.\""],
      reminder: "Chercher autour de la rive : un creux, au nord-ouest d'Achille, des traces, sur le chemin de la Descente, et un petit rempart, au sud-ouest.",
      needs: [
        { kind: 'event', event: 'read:spore.tale-lamps', label: "Creux examiné, près du feu de la rive" },
        { kind: 'event', event: 'read:spore.tale-tracks', label: "Traces examinées, sur le chemin de la Descente" },
        { kind: 'event', event: 'read:spore.tale-wall', label: "Petit rempart examiné, au sud-ouest" },
      ],
      prompt: ["Achille a sa dernière lampe sur les genoux. Il la tient à deux mains. Vous racontez le nid, les traces, les cailloux.", "\"Alors ? Qui claque des dents, sur ma rive ?\""],
      options: [
        { value: 'cold', label: "Quelqu'un qui a froid", wrong: "\"Avec neuf lampes, on n'a pas froid. On cuit.\" Achille se gratte le menton. \"Et contre le froid, on ne monte pas un mur d'un seul côté. Repensez aux traces. De quoi est-ce qu'elles se sauvent ?\"" },
        { value: 'beast', label: "Une bête qui nous guette", wrong: "\"Une bête qui guette, et qui détale devant elle-même ?\" Achille la plaint un peu. \"Elle ne doit pas manger tous les jours. Non. Et puis celle-là sait écrire. Pensez à ce qu'elle a écrit, et de quel côté.\"" },
        { value: 'scared', label: "Quelqu'un qui a peur", line: ["\"Qui a peur de ses propres pieds.\" Achille ne rit pas. \"Et la nuit, il lui faut neuf lampes. C'est du noir qu'il a peur, alors. Sous la montagne. Il n'a pas choisi le bon endroit.\"", "\"Personne n'a peur du noir, ici. On est nés dedans.\" Il s'arrête. \"Si. Il y a eu quelqu'un, une fois. Je ne sais plus qui. Et ça, voyez-vous, ça m'ennuie beaucoup plus que mes lampes.\""], reward: { gold: 72, xp: 20, item: 'tonic', count: 2 } },
      ],
      after: "Achille ne compte plus ses lampes. Il a commandé de l'huile.",
    },
    {
      id: 'spore.tale2', tale: 2, share: 'tale', requires: ['spore.tale1'], town: 'spore.wild', giver: 'spore.folk-achille', name: "Une lampe au cas où",
      offer: ["\"Il y a eu ici quelqu'un qui avait peur du noir. J'en suis sûr, parce qu'on faisait attention. On parlait plus fort en arrivant. On laissait la porte entrouverte. Et un soir, tout le monde a arrêté.\"",
        "\"On n'arrête pas de faire attention à quelqu'un sans raison. Je voudrais bien connaître la raison.\"",
        "\"Demandez à Prudence, dans les jardins, et à Ninon, à l'entrée. À Lampebasse, voyez Colombe, qui vend la lumière, et Anicet, qui tient un cahier des bruits. Moi, je ne peux pas quitter la rive.\" Il ne dit pas pourquoi."],
      reminder: "Interroger Prudence, dans les Jardins de moisissure, Ninon, à l'entrée de la Descente, puis Colombe et Anicet, à Lampebasse.",
      hears: {
        'spore.folk-prudence': ["\"Peur ? Attendez, je cherche.\" Prudence cherche pour de bon. Elle a un pied dans l'allée, et l'autre au-dessus d'un trou. \"Non. Je ne vois pas. Ça fait comment ?\"", "\"Tiens, vous avez reculé. Achille est pareil. Il voit ma lampe bouger, de l'autre côté du lac, et dès que j'approche d'ici, il sonne sa cloche. Quand il ne l'avait plus, il criait. Il dit que c'est pour les bateaux.\" Elle hausse les épaules. \"Il n'y a plus de bateaux.\""],
        'spore.folk-ninon': ["\"Quelqu'un m'a appris à dessiner, quand j'étais petite. Elle disait : fais une lumière, ça tient compagnie. Elle en avait partout, au-dessus de son lit. Des petites, des grosses, une avec un chapeau.\"", "\"Je lui en ai refait une, l'an dernier. Elle l'a trouvée très jolie.\" Ninon taille son crayon, longtemps. \"Elle m'a demandé à quoi ça servait.\""],
        'spore.town.folk0': ["\"Trois bocaux, tous les soirs, à la même personne. Un pour la tête du lit, un pour le pied, et un au cas où.\" Colombe lève trois doigts. \"Je faisais le paquet d'avance. Elle avait toujours les mains bleues, et elle s'excusait pour les taches.\"", "\"Un jour, elle n'en a pas voulu. Elle m'a dit : 'Pour quoi faire ?' Je vends de la lumière. Je n'ai pas su répondre.\""],
        'spore.town.folk1': ["Anicet ouvre son cahier des bruits, vingt ans en arrière. \"Tous les soirs, quelqu'un chante sur le chemin des jardins. Très fort, et très faux. J'ai noté : 'insupportable'.\"", "\"Puis un soir, plus rien. J'ai noté : 'enfin'.\" Il pose la main à plat sur la page. \"On chante comme ça quand on a peur du noir. Je suis sonneur. J'aurais dû savoir ce que j'entendais.\""],
      },
      needs: [
        { kind: 'event', event: 'hear:spore.tale2:spore.folk-prudence', label: "Prudence entendue, dans les Jardins" },
        { kind: 'event', event: 'hear:spore.tale2:spore.folk-ninon', label: "Ninon entendue, à l'entrée de la Descente" },
        { kind: 'event', event: 'hear:spore.tale2:spore.town.folk0', label: "Colombe entendue, à Lampebasse" },
        { kind: 'event', event: 'hear:spore.tale2:spore.town.folk1', label: "Anicet entendu, à Lampebasse" },
      ],
      prompt: ["Achille écoute les trois bocaux, la chanson fausse, les mains bleues. À chaque détail, il baisse un peu plus la tête.", "\"Qui avait peur du noir, et ne l'a plus ?\""],
      options: [
        { value: 'leonce', label: "Léonce, le feutrier", wrong: "\"Léonce foule son feutre bleu avec les pieds. Il a les pieds bleus. Colombe a dit les mains.\" Achille réfléchit. \"Et il n'a jamais chanté. On le lui a demandé.\"" },
        { value: 'prudence', label: "Prudence, la jardinière", line: ["\"Prudence.\" Achille s'assoit au bord de l'eau. \"Un soir, ma lampe est tombée dans le lac. J'étais au milieu, dans la barque, et je ramais en rond. Elle est venue me chercher à la nage, sans lumière. Elle riait. J'ai pensé : quel courage.\"",
          "\"Elle dormait avec trois lampes, et elle est entrée dans ce noir-là. Je ne me suis même pas demandé comment. J'ai dit merci. Elle a dit que ce n'était rien.\" Il serre sa cloche contre lui, pour qu'elle se taise. \"C'était vrai. C'est ça qui ne va pas.\"",
          "\"Depuis, elle ne voit plus les bords. Moi, je ne vois plus que ça. Allez la trouver. Ne lui dites pas que je m'inquiète. Elle viendrait me rassurer, et elle prendrait au plus court.\""], reward: { gold: 78, xp: 20, item: 'spore.material', count: 2 } },
        { value: 'colombe', label: "Colombe, la cueilleuse", wrong: "\"Colombe a peur de l'eau, et elle ne l'a perdue nulle part. Elle la tient très bien.\" Achille secoue la tête. \"Elle vendait les bocaux, elle ne les achetait pas. Cherchez quelqu'un à qui l'on demande s'il a peur, et qui ne comprend pas la question.\"" },
      ],
      after: "Achille regarde une petite lampe, de l'autre côté du lac. Quand elle penche, il sonne.",
    },
    {
      id: 'spore.tale3', tale: 3, share: 'tale', requires: ['spore.tale2'], town: 'spore.wild', giver: 'spore.folk-prudence', name: "Le fil de lumière",
      offer: ["\"Achille vous envoie ? Il est pâle, ces temps-ci. Cela fait vingt ans.\" Prudence vous écoute en buvant sa soupe. Elle la boit bouillante, sans souffler. C'est vous qui avez mal.",
        "\"J'aurais eu peur du noir ? Moi ? Comme c'est drôle.\" Elle n'a pas l'air de trouver cela drôle, ni autre chose. \"Il y a bien quelqu'un qui claque des dents, au nord, derrière mes planches. Je suis allée voir. Ça s'est sauvé en hurlant. J'avais seulement dit bonjour.\"",
        "\"Il faudrait y aller avec de la lumière, j'imagine. Mes cinq dormeurs sont éteints. J'ai des spores : on s'en met sous les semelles, et ça brille où l'on marche. Réveillez-les tous les cinq, et portez le fil jusqu'au trou, au milieu.\""],
      reminder: "Demander des spores à Prudence, réveiller les cinq dormeurs, puis finir au trou aux veilleuses, au nord de chez elle. Ne jamais marcher sur son propre fil.",
      trial: { label: "Se mettre des spores sous les semelles", text: ["Prudence vous saupoudre les semelles, généreusement. \"Il y en a pour 165 pas. Passez tout près d'un dormeur, et il s'allume. Les cinq d'abord. Le trou en dernier.\"", "\"Ne marchez jamais sur votre fil. Une lumière qui se touche se croit arrivée, et elle s'éteint. Les bêtes ne vous gêneront pas : elles n'aiment pas marcher dans le frais.\"", "\"Moi, j'irais toujours au plus proche\", ajoute-t-elle. Elle a un bleu au genou, un autre au coude, et un pansement."] },
      needs: [{ kind: 'event', event: 'trial:spore.tale3', label: "Dormeurs réveillés, et fil porté jusqu'au trou" }],
      complete: ["De chez elle, Prudence a tout suivi. Votre fil s'efface. Les cinq dormeurs restent allumés, et au milieu, il y a un tas de petites lumières qui tremblent.", "\"Il y en a une pour la tête, une pour le pied\", dit-elle. \"On dirait chez moi. Avant.\" Elle fronce les sourcils. \"Avant quoi ?\""],
      after: "\"Ils sont beaux, allumés\", dit Prudence. \"Je ne savais plus pourquoi je leur avais donné des noms de lit.\"",
      reward: { gold: 84, xp: 20, item: 'tonic', count: 2 },
    },
    {
      id: 'spore.tale4', tale: 4, share: 'tale', requires: ['spore.tale3'], town: 'spore.wild', giver: 'spore.folk-prudence', ends: 'spore.folk-fear', name: "Plus de peur que de mal",
      offer: ["\"Deux yeux ronds, au fond de mon jardin.\" Prudence repose sa cuillère. \"Et ça a peur de quoi ?\" De tout, dites-vous. \"Tout. C'est beaucoup, pour une seule personne.\"",
        "\"Allez-y, vous. Moi, je l'effraie. Je crois que c'est parce que je ne recule pas.\"",
        "\"Il y a aussi un monsieur, assis par là, avec un gros livre. Il a l'air perdu. Je lui ai proposé une lampe. Il m'a demandé si j'avais un formulaire.\""],
      reminder: "La Peur est près du trou aux veilleuses. Quand elle sursaute, elle est énorme. La vaincre, ou rester à côté d'elle jusqu'à ce qu'elle se calme. L'homme au registre est assis un peu plus à l'ouest.",
      hears: { 'spore.folk-tally': ["\"On m'a muté sous la montagne. J'écris au jugé. Hier, j'ai rempli quatre pages. C'était la nappe.\" Il approche le registre d'un champignon. \"Ligne 4 128. Une peur du noir. Donnée à une goutte d'eau. Motif : 'Juste pour ce soir.'\"", "\"C'était donc un prêt. Elle devait passer la reprendre le lendemain. Mais pour y penser, il aurait fallu avoir peur de l'avoir perdue.\" Il referme le livre sur son doigt. \"L'autre l'attend toujours. Elle a peur de tout. Même de moi, vous imaginez ? Quand elle sursaute, dites-lui ce que c'était. Personne ne pense à le lui dire.\""] },
      needs: [
        { kind: 'event', event: 'hear:spore.tale4:spore.folk-tally', label: "Homme au registre écouté, à l'ouest du trou" },
        { kind: 'defeated', id: 'spore.tale-fear', label: "Peur vaincue, ou rassurée, près du trou" },
      ],
      complete: ["\"Elle a dit : juste pour ce soir. Je n'ai pas de reproche à faire. Il y avait quelqu'un à aller chercher.\" La Peur renifle. \"J'ai compté les soirs. J'ai recommencé plusieurs fois, j'avais peur de m'être trompée.\"",
        "\"C'est un vieux monsieur qui lui avait dit que l'eau écoute. Il gardait toujours le dos tourné à l'eau. Lui, il l'écoutait par-dessus son épaule. Une goutte est tombée devant lui, et il a fermé les yeux.\" Elle hoche la tête, en connaisseuse. \"Je n'ai pas osé demander.\"",
        "\"Est-ce qu'elle est fâchée ? Est-ce qu'elle en a pris une autre ? Et c'était quoi, ce bruit ?\" C'était elle."],
      after: "Prudence regarde vers le nord. Sa soupe a refroidi. C'est la première fois.",
      reward: { gold: 90, xp: 20, item: 'elixir', count: 1 },
    },
    {
      id: 'spore.tale5', tale: 5, share: 'tale', requires: ['spore.tale4'], town: 'spore.wild', giver: 'spore.folk-prudence', name: "Juste pour ce soir",
      offer: ["La Peur vous a suivi, un pas sur deux. Elle voit Prudence. Elle plonge dans votre manteau, puis ressort la tête. \"Elle a des cheveux gris\", souffle-t-elle, épouvantée.",
        "\"C'est à moi, ça ?\" Prudence s'accroupit. \"Juste pour ce soir. Oui. Achille était sur le lac, et je n'arrivais pas à mettre un pied dehors. Je comptais revenir. Puis je n'ai plus eu peur, et je n'ai plus vu ce qui pressait.\"",
        "\"Je suis tombée dix-neuf fois, cette année. Je ne savais pas que c'était beaucoup.\" Elle vous regarde bien en face. \"Choisissez, vous. Moi, je ne peux pas. Aucune des réponses ne me fait peur.\""],
      reminder: "Prudence attend votre avis, dans son jardin. La Peur aussi, derrière vous.",
      needs: [],
      prompt: ["La Peur tient votre manteau d'une main, et le tablier de Prudence de l'autre. Elle serre les deux. De l'autre côté du lac, la petite lampe d'Achille ne bouge pas."],
      options: [
        { value: 'back', label: "La reprendre : une peur, cela retient", line: ["Prudence ouvre les bras. La Peur hésite, parce qu'elle hésite toujours, puis elle saute. Il n'y a plus qu'une femme, dans un jardin. Elle baisse les yeux. Elle voit le trou. Elle s'assoit par terre, d'un coup, et s'accroche à ses plates-bandes.",
          "\"DIX-NEUF FOIS !\" Elle crie beaucoup. Elle a vingt ans de frayeurs à finir avant le souper. Sur le lac, quelqu'un rame. Achille a remis à l'eau ce qui reste de sa barque, et il écope d'une main. En le voyant, elle crie encore plus fort.",
          "\"Il fait très noir\", dit Prudence. Achille dit que oui. Elle lui prend le bras, et le garde. Il reste une miette qui n'a pas trouvé de place. Elle la roule dans un papier et vous la donne. \"Gardez-la. Elle tremble avant vous.\""],
          after: "\"J'ai mis une barrière au trou, et une barrière à la barrière\", dit Prudence. Elle souffle sur sa soupe. \"J'ai sursauté dix fois, hier. Dont une pour un vrai trou.\"", reward: { gold: 96, xp: 20, item: 'miette', count: 1 } },
        { value: 'hand', label: "La laisser dehors, et lui donner la main", line: ["\"Elle a vécu vingt ans toute seule\", dites-vous. \"Cela ne se range plus dans quelqu'un.\" Prudence tend la main. La Peur l'examine des deux côtés, cherche le piège, n'en trouve pas, et la prend.",
          "Elles font trois pas ensemble. \"LE BORD !\" La Peur est énorme, d'un seul coup, entre Prudence et le trou. \"Ah, oui\", dit Prudence. \"Merci.\" Et elle fait le tour. De l'autre côté du lac, Achille s'assoit.",
          "\"Moi, je n'ai pas peur, et elle, elle n'a que ça. À deux, on fait quelqu'un de raisonnable.\" La Peur vous tend une miette d'elle-même, roulée dans un papier. \"Elle tremble avant vous\", dit-elle. \"C'est pour rendre service.\""],
          after: "\"Elle m'a réveillée quatre fois, cette nuit. C'était moi qui respirais.\" Prudence sourit. \"J'ai dit que je ferais attention. Je n'avais pas dit ça depuis longtemps.\"", reward: { gold: 96, xp: 20, item: 'miette', count: 1 } },
        { value: 'crumbs', label: "La partager : une miette pour chacun, à Lampebasse", line: ["\"C'est trop pour une seule\", dites-vous. \"Pour cent, ce ne serait presque rien.\" La Peur demande si cela fait mal. Vous dites : un peu peur. Elle rit. Le bruit la surprend. Puis elle se casse en morceaux, bien proprement, comme un biscuit.",
          "On en porte dans tout Lampebasse. Colombe en prend une toute petite : elle a déjà l'eau. Ce soir-là, sous la montagne, on se raccompagne. On parle plus fort en arrivant. On laisse les portes entrouvertes.",
          "Prudence a mangé la sienne. Elle regarde le trou, et elle fait un pas en arrière. Un seul. \"Tiens\", dit-elle. Elle vous donne la vôtre, roulée dans un papier. \"Elle tremble avant vous.\""],
          after: "\"J'ai eu un frisson, ce matin, au bord du trou\", dit Prudence, très fière. \"Un petit. Je l'ai raconté à tout le monde. Ils en avaient eu un aussi.\"", reward: { gold: 96, xp: 20, item: 'miette', count: 1 } },
      ],
      echo: {
        'spore.folk-achille': { back: ["\"Je l'ai remerciée, pour le lac. Pour de bon, cette fois. Elle est devenue toute blanche. 'À la NAGE ?'\" Achille regarde sa manche. Elle est froissée, à la hauteur du coude. \"Elle ne me parle plus depuis ce matin. Elle me tient.\""], hand: ["\"Je ne sonne plus. J'entends crier 'LE BORD !' d'ici, et je me rassois.\" Achille se tait un peu. \"Je l'ai remerciée, pour le lac. Elle a dit que ce n'était rien. La petite a dit que SI.\""], crumbs: ["\"On m'a apporté une miette. J'ai dit que j'avais déjà ce qu'il fallait.\" Achille regarde la lampe d'en face. \"Alors Prudence m'en a repris un peu, à la place. Elle a dit que c'était son tour.\""] },
        'spore.folk-ninon': { back: ["\"Elle m'a commandé un soleil pour au-dessus du lit. Un gros.\" Ninon a déjà usé deux crayons. \"Elle sait à quoi ça sert, maintenant. Elle me l'a expliqué pendant une heure.\""], hand: ["\"La petite bleue m'a demandé si le soleil mordait. J'ai dit que je n'en savais rien. Elle m'a remerciée d'être franche, et elle est partie en courant.\""], crumbs: ["\"Avec ma miette, j'ai dessiné le noir. Je n'y avais jamais pensé. Je vivais dedans.\" Ninon penche la tête. \"Il est très réussi. Je l'ai retourné contre le mur.\""] },
        'spore.town.folk0': { back: ["\"Trois bocaux. Elle est entrée, et elle a dit : trois bocaux.\" Colombe a encore la ficelle à la main. \"J'avais gardé la taille du paquet dans les doigts. Elle s'est excusée pour les taches.\""], hand: ["\"Une petite chose bleue est venue acheter un bocal. Puis un bocal, au cas où le bocal s'éteindrait. Puis un bocal pour celui-là.\" Colombe compte sur ses doigts. \"Je vais prendre une apprentie.\""], crumbs: ["\"Il ne me reste plus un bocal. Tout le monde en veut un pour la nuit. Et on me demande si je ne peux pas rester un peu, aussi.\" Colombe range sa caisse. \"Je reste. Je ne le compte pas.\""] },
        'spore.town.folk1': { back: ["\"Elle rechante.\" Anicet a écrit le mot en grand dans son cahier. \"Toujours très fort. Toujours très faux. J'ai barré 'insupportable'. J'ai mis : 'rentrée'.\""], hand: ["\"Nouveau bruit, du côté des jardins. 'LE BORD !' Quatorze fois hier. Neuf aujourd'hui.\" Anicet tourne son crayon. \"Ou bien l'une apprend, ou bien l'autre s'enroue.\""], crumbs: ["\"Hier soir, j'ai sonné le silence. Toute la place a crié : 'Qui est là ?'\" Anicet en tremble encore. \"J'ai dit que c'était moi. On a décidé de sonner autre chose.\""] },
      },
    },
  ],
};
