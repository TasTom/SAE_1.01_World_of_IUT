// La Sylve des geants: the whole region in one file. Pure data, no code.
// Every field is explained in docs/REGION_FORMAT.md. Check a change with
//   node tools/check-region.mjs wild
import lair from '../lairs/wild.mjs';

export default {
  lair,
  tale: "La partie de cache-cache",
  story: { id: 'wild', name: 'La Sylve des géants', town: 'Clairière-des-Rires', theme: 'forest', rank: 6,
    places: ['Les Racines suspendues', 'L\'Arbre des noms', 'Le Sanctuaire des écorces', 'La Canopée oubliée'],
    keeper: 'Aélis, gardienne des noms', main: 'La forêt qui oublie', material: 'Écorce de cœur-bois', relic: 'Nom gravé dans l\'ambre',
    weapon: 'Arc-lame de cœur-bois', armor: 'Écorce des anciens', boss: 'Le Cerf sans mémoire', foes: ['Ronce affamée', 'Gardien d\'écorce'],
    intro: 'Les chemins changent parce que les arbres oublient leurs noms. Aélis retrouve chaque matin des maisons que plus personne ne reconnaît.',
    clue: 'Les arbres ne gardent pas leur nom dans leurs feuilles ni dans leur hauteur, mais dans les anneaux de leur tronc.',
    question: 'Où replacer le nom sauvé de l\'ambre ?', options: ['Au sommet des branches', 'Dans l\'eau du ruisseau', 'Dans le cœur du tronc'], answer: 2,
    lore: ['Les noms des arbres étaient transmis comme des chansons, jamais comme des titres de propriété.', 'Le cerf recueillait les souvenirs perdus. Il en porta tant qu\'il oublia le sien.'],
    stranger: 'Un enfant et son arbre', dilemma: 'L\'enfant veut donner son propre nom à un arbre mourant. Aélis craint qu\'il perde ses souvenirs.',
    choices: ['Inventer un nouveau nom ensemble', 'Inscrire le nom de toute la clairière'], aftermath: ['Un nouvel arbre porte un nom que les enfants ont inventé.', 'La clairière chante ensemble le nom de son arbre protecteur.'],
    relief: 'Des lanternes de lucioles accompagnent les danses dans les branches basses.' },

  zone: {
    since: 6,
    size: [168, 124],
    entry: [3, 100],

    parts: [
      { name: "La Canopée oubliée", levels: '27 à 28', box: [96, 0, 72, 58], ground: ['forestfloor', 'moss'],
        was: 'keep', arrive: [112, 40], growth: { kinds: ['ancient', 'oak'], thickets: 0.4, lone: 0.04 } },
      { name: "Le Sanctuaire des écorces", levels: '26 à 27', box: [92, 58, 76, 66], ground: ['moss', 'forestfloor'],
        was: 'crypt', arrive: [104, 78], growth: { kinds: ['ancient', 'oak', 'dead'], thickets: 0.5, lone: 0.05 } },
      { name: "L'Arbre des noms", levels: '26 à 27', box: [48, 22, 44, 54], ground: ['grass', 'moss'],
        was: 'shrine', arrive: [58, 66], growth: { kinds: ['oak', 'birch', 'ancient'], thickets: 0.46, lone: 0.05 } },
      { name: "Les Racines suspendues", levels: '25 à 26', ground: ['forestfloor', 'grass'],
        was: 'wild', arrive: [3, 100], growth: { kinds: ['ancient', 'oak', 'ancient', 'bush'], thickets: 0.52, lone: 0.06 } },
    ],

    // Under the canopy the trunks stand in black water; only the platforms are dry.
    seas: [[102, 6, 58, 46]],
    isles: [[122, 16, 4], [148, 38, 5], [132, 44, 4]],
    channels: [
      { width: 1.6, points: [[80, 1], [84, 22], [94, 42], [90, 60], [84, 78], [74, 94], [78, 122]] },
      { width: 1.2, points: [[1, 62], [14, 66], [24, 58], [40, 56], [50, 46], [60, 30], [82, 24]] },
    ],
    ponds: [[34, 112, 4], [138, 112, 5]],
    decks: [[112, 40, 5.5, 4.5], [128, 28, 6.5, 5], [145, 17, 10, 7], [116, 22, 4, 3.5]],

    ways: [
      { width: 1.3, points: [[1, 100], [16, 98], [30, 88], [44, 76], [58, 66], [70, 58], [84, 62], [98, 66], [112, 64], [112, 52], [112, 40]] },
      { width: 1.1, points: [[112, 40], [120, 32], [128, 28], [138, 22], [145, 17]] },
      { width: 0.9, points: [[128, 28], [122, 23], [116, 22]] },
      { width: 0.9, points: [[98, 66], [104, 78], [112, 88], [124, 92], [142, 98]] },
      { width: 0.9, points: [[44, 76], [30, 62], [22, 46], [28, 26], [46, 14]] },
      { width: 0.9, points: [[30, 88], [40, 104], [62, 110], [84, 104], [100, 100], [112, 88]] },
      { width: 0.9, points: [[112, 64], [130, 66], [146, 74], [152, 84], [142, 98]] },
      { width: 0.9, points: [[70, 58], [66, 42], [70, 28]] },
    ],

    walls: [
      { box: [116, 84, 19, 16], floor: 'moss', gaps: [[124, 99, 4, 1]] },
      { box: [41, 9, 12, 10], floor: 'moss', gaps: [[45, 18, 4, 1]] },
    ],

    monuments: [
      // The giants. The tallest carries every name of the forest.
      { model: 'ancient', giant: true, blocks: [4, 3], wide: 8.5, tall: 6.8, even: true, at: [[71, 49]] },
      { model: ['ancient', 'ancient2', 'oak3'], giant: true, blocks: [3, 3], wide: 6.4, tall: 5.8,
        at: [[24, 82], [14, 106], [50, 94], [36, 68], [16, 40], [36, 20], [54, 74], [100, 90], [136, 76], [92, 112], [154, 104], [122, 74], [122, 16], [148, 38], [132, 44]] },
      { model: 'stump', wide: 2, tall: 1, even: true, at: [[66, 64], [78, 56], [64, 54], [106, 72], [50, 106]] },
      { model: 'torch', wide: 0.4, tall: 1.8, even: true, at: [[108, 38], [116, 43], [124, 26], [132, 31], [138, 15], [152, 14], [152, 21], [139, 21]] },
      { model: 'brokenarch', paint: 'wall', blocks: [2, 1], wide: 2.2, tall: 1.8, at: [[121, 89], [130, 89], [46, 12]] },
    ],

    clearings: [[71, 53, 9], [12, 97, 5], [145, 17, 8], [125, 91, 6], [104, 78, 4], [58, 66, 4]],

    places: {
      relic: [48, 12], resources: [[20, 47], [69, 25], [153, 87]], lore: [[63, 48], [131, 95]],
      puzzle: [71, 54], stranger: [79, 65], supplies: [119, 87], foes: [[32, 84], [110, 85]], boss: [146, 17],
    },

    creatures: [
      { foe: 0, glyph: 'shade', at: [[20, 95, 25], [31, 67, 25], [24, 34, 26], [41, 106, 26], [64, 38, 26], [88, 103, 26], [103, 73, 27], [134, 67, 27]] },
      { foe: 1, glyph: 'shade', at: [[48, 74, 26], [70, 108, 26], [90, 63, 26], [148, 76, 27], [128, 25, 27], [116, 23, 28]] },
    ],

    camps: [
      { id: 'camp-roots', at: [47, 80], name: "Le feu des racines" },
      { id: 'camp-ladder', at: [116, 61], name: "Le feu de la passerelle" },
    ],
    chests: [
      { id: 'chest-hollow', at: [64, 113], name: "Un tronc creux", loot: { tonic: 2 }, gold: 16 },
      { id: 'chest-nest', at: [113, 21], name: "Un nid trop lourd", loot: { tonic: 1 }, gold: 22 },
      { id: 'chest-canopy', at: [152, 17], name: "Le coffre de la canopée", loot: { elixir: 1 }, gold: 24 },
      { id: 'chest-toy', at: [18, 50], name: "Une boîte d'enfant", loot: { tonic: 1 }, gold: 4 },
    ],
    signs: [
      { id: 'sign-roots', at: [9, 103], name: "La borne moussue", text: ["Le sentier monte vers l'Arbre des noms.", "S'il change de place, asseyez-vous et attendez."] },
      { id: 'sign-tree', at: [74, 62], name: "L'écorce peinte", text: ["Au nord : l'Arbre des noms.", "À l'est : le Sanctuaire, et la passerelle de la canopée."] },
      { id: 'sign-ladder', at: [108, 60], name: "Le nœud de cordes", text: ["Les lianes ferment la passerelle quand la forêt a peur.", "Rendez-lui un nom, elle vous rendra le chemin."] },
      { id: 'song-1', at: [19, 43], name: "Le premier couplet", text: ["\"Frêne du matin, garde l'ombre des petits...\"", "Le reste est caché sous l'écorce neuve."] },
      { id: 'song-2', at: [66, 107], name: "Le deuxième couplet", text: ["\"...chêne du soir, garde la place des absents...\"", "Les lettres ont grandi avec le tronc."] },
      { id: 'song-3', at: [149, 88], name: "Le dernier couplet", text: ["\"...et toi qui lis, garde-nous un nom.\"", "Il y a de la place en dessous. Elle est vide."] },
      // The tale: a game of hide-and-seek that nobody called to an end.
      { id: 'tale-ribbon', at: [60, 60], name: "Un ruban noué deux fois", look: 'ribbon', text: ["C'est un ruban vert de Perrine, sur un petit arbre. Elle fait un nœud simple. Celui-ci est double, et très serré, avec une boucle d'enfant.", "Dans l'écorce, il y a la marque d'un autre ruban, plus haut. L'arbre d'avant avait la même."] },
      { id: 'tale-hole', at: [65, 70], name: "Un trou bien rebouché", look: 'patch', text: ["Il y avait un arbre ici, pas plus tard qu'hier. Le trou est de sa taille. On l'a rebouché, et on a tapé dessus pour que cela ne se voie pas.", "On a tapé avec les mains. Elles sont toutes petites."] },
      { id: 'tale-prints', at: [57, 79], name: "Des empreintes de sabots", look: 'clogs', text: ["Des sabots d'enfant, pointure huit ans. Ils avancent de trois pas, puis s'arrêtent. Trois pas, puis s'arrêtent.", "À chaque arrêt, il y a des racines dans l'empreinte."] },
      { id: 'tale-base', at: [69, 53], name: "Le tronc où l'on compte", look: 'base', text: ["Une plaque d'écorce polie, à hauteur d'enfant. On s'est appuyé là, le front sur le bras, des centaines de fois.", "Quelqu'un a gravé en dessous : \"98, 99, 100. J'ARRIVE.\" Plus bas, en tout petit : \"Pas encore.\""] },
      { id: 'tale-shy', at: [61, 108], name: "Un arbre très ordinaire", look: 'shy', verb: 'Regarder', after: { slain: ['wild.tale-wolf'] }, gone: { told: ['lead:wild.tale4'] }, text: ["C'est un jeune arbre. Il est bien droit. Il fait très bien l'arbre.", "Deux sabots rouges dépassent sous les racines. Vous faites comme si vous n'aviez rien vu. Une feuille se détend."] },
    ],
    duels: [{ id: 'tale-wolf', at: [64, 105], foe: 0, name: "Le Loup qui s'habille", level: 27, after: { asked: 'wild.tale3' }, hold: 7, wait: ["\"Loup, y es-tu ? M'entends-tu ? Que fais-tu ?\" Le Loup sera prêt", "Le Loup sera prêt", "Il cherche son chapeau."],
      says: ["\"Je mets ma chemise !\"", "\"Je mets ma culotte !\"", "\"Je mets ma chaussette ! ... L'autre chaussette !\"", "\"Je mets mes bottes !\" C'est la gauche à droite. Il recommence.", "\"Je mets mes bretelles !\" Une bretelle claque.", "\"Je mets... Où est mon chapeau ?\""],
      own: { key: 'loup', pattern: ['attack', 'attack', 'heavy', 'sunder'], element: 'terre', bestiary: ["Des enfants l'ont inventé pour se faire peur. Ils partaient toujours en courant avant la fin. Il n'a jamais su ce qui venait après le chapeau.", "Il dit tout haut ce qu'il met. Gardez au troisième temps, pour la botte. Restez sept tours, et il sera enfin prêt.", 'Air'] },
      dawn: "Le Loup est prêt. Chemise, culotte, deux chaussettes, bottes, bretelles, chapeau. Il vous regarde. Vous êtes toujours là. \"Et maintenant ?\" demande-t-il, très bas. Personne n'était jamais resté jusque-là." }],
    people: [
      { id: 'folk-lubin', at: [15, 94], name: "Lubin, porteur de lucioles", text: "Elles éclairent ce qu'on cherche, jamais ce qu'on veut.", gone: { during: 'wild.tale4' } },
      { id: 'folk-perrine', at: [55, 69], name: "Perrine, chanteuse d'arbres", text: "Un arbre sans chanson pousse de travers.", gone: { during: 'wild.tale4' } },
      { id: 'folk-colas', at: [102, 81], name: "Colas, ramasseur de glands", text: "J'en plante un sur deux. L'autre, je le mange.", gone: { during: 'wild.tale4' } },
      { id: 'folk-tally', at: [57, 107], name: "Un greffier derrière un arbre", text: "\"Vous ne m'avez pas vu.\" L'arbre est beaucoup trop mince. Il dépasse des deux côtés.", after: { asked: 'wild.tale3' } },
      { id: 'folk-wolf', at: [64, 104], name: "Le Loup, habillé", beast: 'wild.loup', text: "\"Vous avez vu ? J'ai même un mouchoir.\"", after: { slain: ['wild.tale-wolf'] } },
      // They play again, for one evening: whatever comes into their light is seen.
      { id: 'folk-perrine-seek', at: [60, 66], name: "Perrine, qui cherche", like: 'wild.folk-perrine', sight: 6.5, text: "\"Quatre-vingt-dix-neuf... Vous, je vous vois. Vous ne comptez pas.\" Elle regarde derrière vous, mine de rien.", after: { during: 'wild.tale4' } },
      { id: 'folk-colas-seek', at: [71, 72], name: "Colas, qui cherche", like: 'wild.folk-colas', sight: 6.5, text: "\"Je suis très mauvais à ce jeu\", souffle Colas. \"Je regarde toujours sous les glands.\"", after: { during: 'wild.tale4' } },
      { id: 'folk-lubin-seek', at: [52, 86], name: "Lubin, qui cherche", like: 'wild.folk-lubin', sight: 6.5, text: "\"Mes lucioles sont d'accord pour tourner en rond jusqu'à ce soir. Après, c'est double tarif.\"", after: { during: 'wild.tale4' } },
      { id: 'folk-lilou', at: [67, 55], name: "Lilou, huit ans", size: 0.72, text: "\"Vous courez vite, pour quelqu'un qui n'a pas le droit de se retourner.\"", after: { told: ['lead:wild.tale4'] }, gone: { chose: { 'wild.tale5': ['small', 'big', 'row'] } } },
      { id: 'folk-lilou-small', at: [66, 55], name: "Lilou, huit ans et quelques jours", size: 0.72, text: "\"Je sais lire l'heure, maintenant ! Il est moins cinq. Il est toujours moins cinq.\"", after: { chose: { 'wild.tale5': ['small'] } } },
      { id: 'folk-lilou-big', at: [67, 56], name: "Lilou, vingt-huit ans", text: "\"Je me cogne partout. Personne ne m'avait dit que les branches étaient si basses.\" Elle a l'air enchantée.", after: { chose: { 'wild.tale5': ['big'] } } },
      { id: 'folk-lilou-row', at: [66, 56], name: "Lilou, onze ans depuis mardi", size: 0.82, text: "\"Mardi, j'ai eu onze ans. Mardi prochain, douze. Il paraît qu'à treize on devient pénible. J'ai prévu une semaine.\"", after: { chose: { 'wild.tale5': ['row'] } } },
    ],
    lights: [[66, 57], [76, 57], [120, 94], [130, 86], [28, 24]],

    barrier: { id: 'vines', y: 50, from: 104, to: 120, name: "Le rideau de lianes", text: ["Les lianes se resserrent quand vous approchez.", "La forêt ne sait plus qui elle est. L'Arbre des noms, à l'ouest, attend le sien."] },
  },

  errands: [
    {
      id: 'wild.song', town: 'wild.wild', giver: 'wild.folk-perrine', name: "La chanson en trois troncs",
      offer: ["Perrine fredonne, s'arrête, recommence au même endroit.", "La chanson de la forêt est gravée sur trois écorces. Je n'en connais plus que l'air.", "Trouvez les trois couplets, et je la rechanterai entière."],
      reminder: "Trois couplets : au nord-ouest près de l'eau, au sud dans les troncs creux, à l'est après la passerelle.",
      complete: ["Perrine chante du début à la fin, sans une hésitation.", "Autour de vous, les feuilles se taisent pour écouter."],
      after: "Perrine apprend la chanson à un tout petit frêne.",
      needs: [
        { kind: 'event', event: 'read:wild.song-1', label: "Premier couplet lu" },
        { kind: 'event', event: 'read:wild.song-2', label: "Deuxième couplet lu" },
        { kind: 'event', event: 'read:wild.song-3', label: "Dernier couplet lu" },
      ],
      reward: { gold: 48, xp: 20 },
    },
    {
      id: 'wild.brambles', town: 'wild.wild', giver: 'wild.folk-lubin', name: "Les lucioles éteintes",
      offer: ["Lubin secoue une lanterne où trois lucioles boudent.", "Des ronces affamées ont poussé sur le sentier. Trois. Les lucioles les sentent et refusent de briller.", "Coupez-les, et vous verrez clair jusqu'à l'Arbre."],
      reminder: "Trois ronces entre l'entrée de la sylve et le nord des racines.",
      complete: ["La lanterne de Lubin s'allume d'un coup, verte et or.", "\"Elles disent merci. À leur façon.\""],
      after: "Lubin court derrière une luciole qui a pris de l'avance.",
      needs: [{ kind: 'slain', ids: ['wild.roam0-1', 'wild.roam0-2', 'wild.roam0-3'], label: "Ronces du sentier coupées" }],
      reward: { gold: 38, xp: 20, item: 'tonic', count: 2 },
    },
    {
      id: 'wild.toy', town: 'wild.wild', giver: 'wild.folk-colas', name: "La boîte enterrée",
      offer: ["Colas fait rouler un gland d'une main à l'autre.", "Petit, j'ai caché une boîte au nord-ouest, près du ruisseau. La forêt a bougé, et moi j'ai vieilli.", "Si vous la trouvez, dites-moi seulement si elle est encore pleine."],
      reminder: "La boîte est au nord-ouest des Racines suspendues, au bord du sentier.",
      complete: ["\"Quatre pièces et une fiole ! C'était toute ma fortune.\"", "Colas insiste : vous gardez le trésor, et il ajoute le sien."],
      after: "Colas enterre une nouvelle boîte. Il ne dira pas où.",
      needs: [{ kind: 'looted', id: 'wild.chest-toy', label: "Boîte d'enfant retrouvée" }],
      reward: { gold: 40, xp: 20 },
    },
    // --- La partie de cache-cache: she asked for five more minutes, and was given them.
    {
      id: 'wild.tale1', tale: 1, share: 'tale', requires: ['wild.song'], town: 'wild.wild', giver: 'wild.folk-perrine', name: "L'arbre en trop",
      offer: ["\"Vous avez de l'oreille. Et des yeux ?\" Perrine baisse la voix. \"Je chante à chaque arbre, le soir. J'en ai quarante-deux. Hier, quarante-deux. Ce matin, quarante-deux. Mais pas les mêmes.\"",
        "\"Il y en a un qui n'est jamais là où je l'ai laissé. Je me retourne, et il est deux pas plus loin, l'air de rien. Je lui ai mis un ruban, pour être sûre. Le ruban a changé d'arbre.\"",
        "\"Ne me dites pas que la forêt oublie. La forêt oublie, oui. Elle ne ricane pas.\""],
      reminder: "Chercher ce que l'arbre a laissé : un ruban, au nord-est de Perrine, un trou, à l'est, et des empreintes, au sud.",
      needs: [
        { kind: 'event', event: 'read:wild.tale-ribbon', label: "Ruban examiné, vers l'Arbre des noms" },
        { kind: 'event', event: 'read:wild.tale-hole', label: "Trou examiné, à l'est du sentier" },
        { kind: 'event', event: 'read:wild.tale-prints', label: "Empreintes examinées, au sud de Perrine" },
      ],
      prompt: ["Vous racontez le double nœud, les petites mains, les sabots qui s'arrêtent tous les trois pas. Perrine a le front appuyé sur le bras, contre un tronc. Elle ne s'en est pas rendu compte.", "\"Alors, qu'est-ce qu'il fait, cet arbre ?\""],
      options: [
        { value: 'water', label: "Il cherche de l'eau", wrong: "\"En sabots ?\" Perrine y pense quand même. \"Il y a un ruisseau à dix pas. Non. Il s'arrête quand je regarde. L'eau, on y va, qu'on nous regarde ou pas.\"" },
        { value: 'lost', label: "Il est perdu", wrong: "\"Quand on est perdu, on ne rebouche pas ses trous.\" Elle secoue la tête. \"On crie. Lui, il fait très attention à ne pas crier. Regardez encore.\"" },
        { value: 'hide', label: "Il se cache", line: ["\"Il se cache.\" Perrine répète le mot, et son dos se redresse d'un coup, comme si on allait la voir. \"Trois pas, et on ne bouge plus. On s'approche du but quand le chat a le dos tourné.\"", "\"Je jouais à cela. Ici même.\" Elle regarde le tronc, puis son bras, puis le tronc. \"C'est moi qui comptais. Je me souviens d'avoir compté. Je ne me souviens pas d'avoir fini.\""], reward: { gold: 44, xp: 20, item: 'tonic', count: 2 } },
      ],
      after: "Perrine chante à quarante-deux arbres. Au quarante-troisième, elle dit bonsoir.",
    },
    {
      id: 'wild.tale2', tale: 2, share: 'tale', requires: ['wild.tale1'], town: 'wild.wild', giver: 'wild.folk-perrine', name: "On était quatre",
      offer: ["\"Il y a vingt ans, on jouait tous les soirs autour de l'Arbre des noms. On était quatre. Colas, Lubin, et moi.\" Elle compte sur ses doigts. \"Quatre. Oui, c'est ça.\"",
        "Elle recompte. Il reste un doigt levé. Elle le regarde comme s'il était à quelqu'un d'autre.",
        "\"Demandez aux garçons. Ils ont grandi, mais pas partout. Et demandez à Clairière-des-Rires : Éli joue ici tous les jours, et Maël traîne à la lisière, l'hiver, avec un paquet sous le bras.\""],
      reminder: "Interroger Colas, dans le Sanctuaire des écorces, Lubin, à l'entrée de la sylve, puis Éli et Maël, à Clairière-des-Rires.",
      hears: {
        'wild.folk-colas': ["\"Quatre ! Perrine, Lubin et moi.\" Colas montre quatre doigts, très sûr de lui. \"Je m'occupais du goûter. Je coupais la tartine en quatre.\"", "\"Je la coupe toujours en quatre, remarquez. Il m'en reste une part. Je la mange. Je me disais que c'était de la gourmandise.\" Il ne sourit plus tout à fait."],
        'wild.folk-lubin': ["\"Ce soir-là, on nous a appelés pour la soupe. 'Perrine ! Colas ! Lubin !' On est rentrés en courant.\" Lubin baisse sa lanterne.", "\"Moi, je suis revenu poser une lumière au bord du bois. Je ne savais pas pourquoi. Je l'ai refait le lendemain. C'est devenu un métier. On me demande qui j'éclaire, et je dis : tout le monde.\""],
        'wild.town.folk0': ["\"L'arbre à sabots ? C'est ma copine\", dit Éli. \"Elle est très, très forte. On ne la trouve jamais. Je lui ai dit qu'elle avait gagné, depuis le temps.\"", "\"Elle a dit non. Elle a dit qu'il fallait toucher le but, sinon ça ne compte pas. Et après elle a dit chut.\""],
        'wild.town.folk1': ["\"Je taille une paire de sabots tous les hivers. Des rouges, pointure huit ans.\" Maël ne lève pas les yeux. \"Je les pose à la lisière. Le lendemain, ils n'y sont plus. Ne me demandez pas pour qui. Je me le demande déjà.\"", "\"Et j'en taille une autre paire, un peu plus grande chaque année. Celle-là, je ne la pose pas. J'en ai vingt, au fond de l'atelier. Elles ne vont à personne.\""],
      },
      needs: [
        { kind: 'event', event: 'hear:wild.tale2:wild.folk-colas', label: "Colas entendu, dans le Sanctuaire" },
        { kind: 'event', event: 'hear:wild.tale2:wild.folk-lubin', label: "Lubin entendu, à l'entrée de la sylve" },
        { kind: 'event', event: 'hear:wild.tale2:wild.town.folk0', label: "Éli entendu, à Clairière-des-Rires" },
        { kind: 'event', event: 'hear:wild.tale2:wild.town.folk1', label: "Maël entendu, à Clairière-des-Rires" },
      ],
      prompt: ["Perrine vous écoute, la main ouverte devant elle. Pouce, Colas. Index, Lubin. Majeur, elle.", "\"On était quatre\", dit-elle. \"Qui est-ce que j'oublie ?\""],
      options: [
        { value: 'nobody', label: "Personne, vous étiez trois", wrong: "\"On ne coupe pas une tartine en quatre pour trois.\" Elle garde son doigt levé. \"Et Maël ne taille pas des sabots pour personne. Réfléchissez. Moi, je n'y arrive pas, c'est comme regarder derrière sa propre tête.\"" },
        { value: 'eli', label: "Éli", wrong: "\"Éli a neuf ans. Il y a vingt ans, cela ne lui disait rien du tout.\" Perrine rit, puis s'arrête. \"Mais Éli connaît quelqu'un. Quelqu'un qui a son âge depuis longtemps.\"" },
        { value: 'found', label: "Quelqu'un que vous n'avez pas trouvé", line: ["Perrine replie son doigt, tout doucement, comme on ferme une porte sur quelqu'un qui dort.", "\"On nous a appelés pour la soupe. Trois noms. Elle était si bien cachée que même son nom, on ne l'a pas trouvé.\" Elle s'assoit par terre. \"Elle y est encore. Elle attend que je dise que c'est fini.\"", "\"On ne peut pas la chercher comme ça. Elle gagnerait. Il faut quelqu'un qui connaisse les règles. Voyez Colas : il était très fort pour les règles, il trichait.\""], reward: { gold: 48, xp: 20, item: 'wild.material', count: 2 } },
      ],
      after: "Perrine a une main dans sa poche. Elle tient son quatrième doigt.",
    },
    {
      id: 'wild.tale3', tale: 3, share: 'tale', requires: ['wild.tale2'], town: 'wild.wild', giver: 'wild.folk-colas', ends: 'wild.folk-wolf', name: "Loup, y es-tu ?",
      offer: ["\"Les règles ? Il y avait un loup\", dit Colas. \"On l'avait inventé pour garder les cachettes. 'Loup, y es-tu ?' Et lui : 'Je mets ma chemise !' On hurlait, et on partait en courant.\"",
        "\"Il sait où tout le monde se cache. C'était son travail. Le nôtre, c'était d'avoir peur.\" Il fait rouler un gland. \"On n'a jamais attendu qu'il ait fini de s'habiller. Il doit être fâché. Ou en caleçon.\"",
        "\"Il est au sud du sentier, dans la clairière des troncs creux. Il y a aussi un homme avec un gros livre, là-bas, derrière un arbre. Il croit qu'on ne le voit pas. Ne le vexez pas.\""],
      reminder: "Le Loup s'habille dans la clairière des troncs creux, tout au sud. Le vaincre, ou rester jusqu'au bout. L'homme au registre se cache juste à l'ouest.",
      hears: { 'wild.folk-tally': ["\"On m'a muté en forêt. On m'a dit : soyez discret.\" Il tourne une page sans faire de bruit, et une branche casse. \"Ligne 4 122. Une fin de partie. Donnée à une flaque, dans un tronc creux, par une enfant de huit ans. Motif : 'Encore cinq minutes.'\"", "\"On les lui a données. Personne n'avait précisé lesquelles.\" Il referme le livre. \"Tant que la partie n'est pas finie, elle a huit ans, et on ne l'appelle pas. Il faut qu'elle touche le but. Et si on la trouve avant, elle aura perdu. Vingt ans. Vous imaginez sa tête ?\""] },
      needs: [
        { kind: 'event', event: 'hear:wild.tale3:wild.folk-tally', label: "Homme au registre écouté, au sud" },
        { kind: 'defeated', id: 'wild.tale-wolf', label: "Loup affronté, ou attendu jusqu'au chapeau" },
      ],
      complete: ["Le Loup lisse sa chemise. Tout y est, même les bretelles. Il se regarde dans une flaque, de face, puis de profil.", "\"Vingt ans que je m'habille. On me demandait toujours ce que je faisais. Jamais si cela m'allait.\" Vous dites que cela lui va très bien. Il a l'œil humide. C'est peut-être la poussière.",
        "\"Vous cherchez la petite. Je sais où elle est, bien sûr.\" Il baisse la voix. \"Un loup ne dénonce pas. Mais il peut donner un coup de patte.\""],
      after: "Colas répète les règles. Il en ajoute une ou deux, qui l'arrangent.",
      reward: { gold: 52, xp: 20, item: 'elixir', count: 1 },
    },
    {
      id: 'wild.tale4', tale: 4, share: 'tale', requires: ['wild.tale3'], town: 'wild.wild', giver: 'wild.folk-wolf', ends: 'wild.folk-lilou', name: "Ne vous retournez pas",
      offer: ["\"Ne regardez pas tout de suite. Le petit arbre, derrière. Avec les sabots.\" Le Loup parle sans bouger les babines. \"Elle a voulu gagner, une fois. Elle perdait toujours. Alors elle s'est très bien cachée.\"",
        "\"Elle doit toucher le tronc où l'on compte, tout au nord, sans être vue. Elle n'ose pas y aller seule. Marchez devant. Elle vous suivra. Mais elle ne bouge que si personne ne la regarde. Vous non plus.\"",
        "\"Et ce n'est pas tout : j'ai prévenu les autres. Ils ont repris la partie. Perrine compte. Lubin a prêté ses lucioles. S'ils la voient dans leur lumière, ils devront le dire. C'est la règle. Ils en seraient malades.\""],
      reminder: "Demander au Loup de donner le départ, puis mener l'arbre au tronc où l'on compte, au nord. Ne jamais revenir vers lui, et contourner les cercles de lucioles.",
      needs: [{ kind: 'event', event: 'lead:wild.tale4', label: "Arbre mené au tronc où l'on compte, sans être vu" }],
      lead: {
        who: 'wild.tale-shy', to: 'wild.tale-base', looks: 3, label: "Marcher devant, sans se retourner",
        text: ["Le Loup met ses pattes sur ses yeux. \"Un, deux, trois...\"", "Derrière vous, deux racines sortent de terre, avec beaucoup de précautions. Marchez vers le nord. Ne revenez pas sur vos pas : ce serait la regarder.", "Trois regards, et tout est à refaire. Les lucioles comptent aussi."],
        first: "Elle vous suit.", near: "# n'est pas loin. Contournez les lucioles.",
        whispers: ["Un craquement, juste derrière vous.", "Quelqu'un étouffe un rire.", "\"C'est encore loin ?\" dit une toute petite voix.", "Un sabot est resté dans la boue. On le reprend. Floc.", "\"Il y a une bête énorme derrière vous !\" C'est un piège.", "Quelqu'un éternue, et dit que c'était le vent.", "\"Vous avez un truc dans le dos.\" Non.", "Plus un bruit. C'est pire."],
        caught: { seen: "Vous avez regardé. C'est un arbre, un arbre tout à fait ordinaire.", lit: "Les lucioles se posent sur une feuille. Quelqu'un dit : \"Tiens ?\"" },
        lost: { seen: ["Trois fois. Même un arbre finit par se vexer. Quand vous osez regarder, il n'y a plus personne, et des petites empreintes repartent vers le sud, très vite.", "Le Loup donnera un autre départ."], lit: ["\"Vue ! Derrière le... Oh.\" La voix s'étrangle. \"Non. J'ai rien vu. Ça ne compte pas. Recommencez. S'il vous plaît.\"", "Des sabots repartent vers le sud. Le Loup donnera un autre départ."], lost: ["Vous êtes trop loin. Elle s'est crue oubliée, une fois de plus, et elle est retournée à sa place.", "Le Loup donnera un autre départ."] },
        done: ["Vous touchez l'écorce polie. Derrière vous, plus rien ne craque. Puis des sabots se mettent à courir.", "Une petite main passe sous votre bras et frappe le tronc de toutes ses forces. \"DÉLIVRÉE ! DÉLIVRÉE POUR TOUS !\"", "Le cri fait tout le tour de la forêt. Trois lanternes s'éteignent. Quelqu'un, vers le sud, se mouche dans une manche de chemise toute neuve. Vous pouvez vous retourner, maintenant."],
      },
      complete: ["Elle a huit ans, des feuilles dans les cheveux, et des sabots rouges. \"J'ai gagné ? J'ai GAGNÉ !\" Elle regarde autour d'elle. \"Où ils sont, les autres ? Il n'y a que des grands.\"",
        "\"J'avais dit encore cinq minutes, à la flaque. C'est un vieux monsieur qui m'a dit que l'eau écoutait. Il marchait très vite, avec un livre trop lourd pour lui. Il m'a vue tout de suite, lui. Il n'a rien dit. Il a mis un doigt sur sa bouche, et il a eu l'air triste.\"",
        "\"Et après, il a donné son livre à un autre monsieur, qui courait derrière avec un parapluie.\" Elle renifle. \"Ça sent la soupe. On ne m'a pas appelée ?\""],
      after: "\"Un, deux, trois...\" Le Loup compte, les pattes sur les yeux. Il triche. Il a le droit, il est habillé.",
      reward: { gold: 56, xp: 20, item: 'tonic', count: 2 },
    },
    {
      id: 'wild.tale5', tale: 5, share: 'tale', requires: ['wild.tale4'], town: 'wild.wild', giver: 'wild.folk-perrine', name: "Encore cinq minutes",
      offer: ["\"C'est Lilou. Elle s'appelle Lilou.\" Perrine le dit plusieurs fois, pour le ranger au bon endroit. \"Elle a huit ans. J'en ai vingt-neuf, et j'ai mal au genou. C'était ma meilleure amie. Qu'est-ce que je lui dis ?\"",
        "\"Maël est au bord du chemin depuis tout à l'heure. Il n'ose pas approcher. Il a une paire de sabots dans chaque main, une petite et une grande, et il ne sait pas laquelle lui donner. Il a posé les autres par terre, en rang.\"",
        "\"Le monsieur au registre dit que les vingt ans sont là, qu'ils n'ont pas servi, et qu'elle peut les prendre ou non. Elle, elle dit que c'est à vous de choisir. Vous ne vous êtes pas retourné, alors elle a confiance.\""],
      reminder: "Perrine attend votre avis, près de l'Arbre des noms. Maël aussi, avec ses sabots.",
      needs: [],
      prompt: ["Lilou est assise contre le tronc. Elle balance les pieds. Elle a mis ses mains sur ses yeux, pour ne pas voir la réponse avant l'heure."],
      options: [
        { value: 'small', label: "La petite paire : elle a huit ans, qu'elle en profite", line: ["Maël pose les petits sabots devant elle. Il a les mains qui tremblent, et une voix très ordinaire. \"Lilou. À la soupe.\" Il attendait depuis vingt ans de le dire. Elle râle. \"Encore cinq...\" Elle réfléchit. \"Non. J'arrive.\"", "Perrine sera la grande amie, celle qui porte sur les épaules. Colas coupe la tartine en quatre. Pour une fois, il ne reste rien.", "Lilou a vingt paires de sabots pareilles, dont une seule usée. Elle vous la donne. \"Il y a un papier dedans, c'était pour que ce soit moins grand.\""],
          after: "\"Elle m'a demandé si c'était bien, d'être grande\", dit Perrine. \"J'ai dit que cela dépendait du goûter.\"", reward: { gold: 64, xp: 20, item: 'sabots', count: 1 } },
        { value: 'big', label: "La grande paire : lui rendre ses vingt ans", line: ["Elle met les grands sabots. Elle flotte dedans. Puis elle ne flotte plus. Vingt ans lui passent dessus d'un coup, comme un grand vent plein de feuilles. Quand il tombe, elle a une tête de plus que Perrine.", "\"Je me souviens de tout\", dit-elle. Elle a une voix de femme, et elle en est la première surprise. \"J'ai vu vingt printemps sans bouger. Je vous ai vus passer. Je vous ai vus vieillir. J'ai failli rire, une fois. Colas était tombé dans le ruisseau.\"", "Elle serre Maël dans ses bras. C'est elle qui le soulève. Elle vous donne les petits sabots, les rouges. \"Il y a un papier dedans, c'était pour que ce soit moins grand.\""],
          after: "\"On parle toute la nuit\", dit Perrine. \"Elle connaît tous mes secrets. Je venais les raconter aux arbres.\"", reward: { gold: 64, xp: 20, item: 'sabots', count: 1 } },
        { value: 'row', label: "Toutes les paires, une par semaine", line: ["\"Il y en a vingt, en rang\", dites-vous. \"Pourquoi choisir ?\" Maël regarde les sabots. Il les a taillés un par un, chaque hiver, un peu plus grands. Il comprend enfin pour quoi faire.", "\"Une paire par semaine\", décide Lilou. \"Le mardi. Comme ça j'ai le temps de voir.\" Le greffier demande si l'on peut fêter vingt anniversaires en cinq mois. Colas a déjà commencé le premier gâteau.", "Elle enlève ses sabots rouges, les premiers, et vous les donne. \"Ceux-là, je les ai finis. Il y a un papier dedans, c'était pour que ce soit moins grand.\""],
          after: "\"On sera du même âge au printemps\", dit Perrine. \"Je m'entraîne. J'ai recommencé à sauter dans les flaques. Mon genou est contre.\"", reward: { gold: 64, xp: 20, item: 'sabots', count: 1 } },
      ],
      echo: {
        'wild.folk-colas': { small: ["\"Elle m'a trouvé en onze secondes\", dit Colas. \"Onze ! J'étais derrière un arbre. Il paraît que je dépasse, maintenant.\""], big: ["\"Elle m'a rappelé la fois du ruisseau. Devant tout le monde.\" Colas est rouge de bonheur. \"Personne ne s'en souvenait. J'étais tranquille depuis vingt ans.\""], row: ["\"Mardi, douze bougies\", dit Colas, qui a de la farine jusqu'aux coudes. \"Le mardi d'après, treize. Je n'aurai jamais fini. C'est merveilleux.\""] },
        'wild.folk-lubin': { small: ["\"J'ai éteint la lanterne du bord du bois. Le soir même, elle est venue la rallumer. Elle dit que c'est plus joli.\" Lubin hausse les épaules. \"Me voilà avec une patronne de huit ans.\""], big: ["\"Elle voyait ma lumière, tous les soirs, de là où elle était. Elle me l'a dit.\" Lubin se tait un moment. \"Vingt ans que je croyais avoir un métier bête.\""], row: ["\"Elle me rend mes lucioles une par une, le mardi. Elle en avait quarante dans les cheveux. Elles ne voulaient plus partir.\""] },
        'wild.town.folk0': { small: ["\"Elle a gagné ! Je l'avais dit !\" Éli saute sur place. \"Maintenant, c'est à moi de me cacher. Ne dites pas que je suis là.\""], big: ["\"Elle est devenue grande d'un coup, sans prévenir\", dit Éli, un peu fâché. \"Mais elle sait toujours toutes les cachettes. Elle m'en a donné une. La meilleure. Je ne dirai pas où.\""], row: ["\"Elle va me dépasser\", dit Éli. \"On a mesuré sur le tronc. Pour l'instant, il manque ça.\" L'enfant montre un tout petit espace entre deux doigts. \"Jusqu'à mardi, je suis en tête. On n'a pas fini d'en parler.\""] },
        'wild.town.folk1': { small: ["\"Ma fille est rentrée\", dit Maël. Il le dit à tout le monde, même à ceux qui le savent. \"Elle n'a pas fini sa soupe. J'ai failli la remercier.\""], big: ["\"Elle entre dans la grande paire. Pile. Vingt ans que je taille au jugé, et pile.\" Maël s'essuie les yeux avec un copeau. \"C'est mon plus beau travail, et c'est une paire de sabots.\""], row: ["\"Il m'en reste neuf paires, au fond de l'atelier. Bien sûr que je les ai comptées.\" Maël sourit à son rabot. \"Neuf mardis. Je ne suis pas pressé. J'ai eu tort de l'être.\""] },
        'wild.folk-wolf': { small: ["\"Elle m'a crié : 'Loup, y es-tu ?' J'ai dit : 'OUI !' Elle a hurlé. On a couru dans tout le bois. J'ai perdu une bretelle. Quelle journée.\""], big: ["\"Elle est venue me voir, toute grande. Elle m'a resserré mon nœud de cravate.\" Le Loup touche son col. \"Je n'avais pas de cravate. Elle me l'a apportée.\""], row: ["\"À partir de quel âge n'a-t-on plus peur du loup ?\" demande le Loup. \"Je voudrais savoir de combien de mardis je dispose.\""] },
      },
    },
  ],
};
