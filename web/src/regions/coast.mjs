// La Cote des lanternes: the whole region in one file. Pure data, no code.
// Every field is explained in docs/REGION_FORMAT.md. Check a change with
//   node tools/check-region.mjs coast
import lair from '../lairs/coast.mjs';

export default {
  lair,
  tale: "Il y a de la soupe",
  story: { id: 'coast', name: 'La Côte des lanternes', town: 'Port-Lanterne', theme: 'coast', rank: 3,
    places: ['Les Grèves du retour', 'Le Phare aveugle', 'Les Cales du naufrage', 'Le Vaisseau des veuves'],
    keeper: 'Iria, maîtresse du phare', main: 'Ceux que la mer retient', material: 'Verre de mer', relic: 'Lentille du phare',
    weapon: 'Sabre des lanterniers', armor: 'Manteau des embruns', boss: 'L\'Amiral sans retour', foes: ['Crabe des épaves', 'Marin sans visage'],
    intro: 'Un navire revient chaque aube avec les voix des disparus. Personne ne descend à terre. Le phare leur montre une lumière qu\'ils ne peuvent atteindre.',
    clue: 'Une lumière pour entrer au port ne doit ni aveugler les vivants ni appeler les morts au large.',
    question: 'Vers quoi tourner la nouvelle lentille ?', options: ['La fosse au large', 'Le ciel sans étoiles', 'Le chenal entre les récifs'], answer: 2,
    lore: ['Les lanternes du port étaient des promesses de retour, une par famille.', 'L\'amiral refusa de quitter son navire. Son serment retient maintenant tout son équipage.'],
    stranger: 'La fille d\'un marin', dilemma: 'Elle possède la dernière lettre de son père. La mer exige qu\'elle la rende pour libérer son souvenir.',
    choices: ['Garder la lettre et lire son nom au phare', 'Confier la lettre à la marée'], aftermath: ['Les noms des disparus sont lus au phare chaque soir.', 'La mer ramène des coquillages à la place des voix.'],
    relief: 'Les poissonniers organisent un concours de soupe dont personne ne ressort affamé.' },

  zone: {
    since: 6,
    size: [176, 104],
    entry: [3, 40],

    parts: [
      { name: "Le Vaisseau des veuves", levels: '18 à 19', box: [126, 28, 50, 76], ground: ['sand', 'wetground'],
        was: 'keep', arrive: [140, 54], growth: { kinds: ['dead', 'rock'], thickets: 0.1, lone: 0.01 } },
      { name: "Les Cales du naufrage", levels: '17 à 18', box: [58, 54, 118, 50], ground: ['sand', 'wetground'],
        was: 'crypt', arrive: [62, 62], growth: { kinds: ['rock', 'dead', 'bush'], thickets: 0.16, lone: 0.02 } },
      { name: "Le Phare aveugle", levels: '17 à 18', box: [60, 0, 116, 54], ground: ['grass', 'moss'],
        was: 'shrine', arrive: [72, 40], growth: { kinds: ['pine', 'bush', 'pine', 'rock'], thickets: 0.3, lone: 0.03 } },
      { name: "Les Grèves du retour", levels: '16 à 17', ground: ['sand', 'grass'],
        was: 'wild', arrive: [3, 40], growth: { kinds: ['pine', 'rock', 'bush'], thickets: 0.24, lone: 0.025 } },
    ],

    // The sea takes the south and the east; a few isles are left standing.
    seas: [[0, 70, 176, 34], [122, 0, 54, 104]],
    isles: [[74, 82, 10], [98, 84, 9], [118, 90, 7], [28, 84, 8], [152, 20, 9], [152, 86, 8]],
    ponds: [[44, 18, 4], [88, 52, 3]],
    pools: [{ box: [4, 50, 54, 18], share: 0.16 }],

    // Hulls: the ghost ship at anchor, and the wreck broken in two.
    decks: [[152, 54, 17, 7], [84, 82, 8, 4], [99, 80, 6, 3.5]],

    ways: [
      { width: 1.4, points: [[1, 40], [16, 42], [32, 38], [50, 42], [70, 40], [90, 42], [108, 46], [124, 54], [140, 54], [152, 54]] },
      { width: 0.9, points: [[70, 40], [80, 30], [92, 24], [102, 21], [104, 15]] },
      { width: 0.9, points: [[32, 38], [28, 24], [36, 12], [54, 14]] },
      { width: 0.9, points: [[16, 42], [14, 56], [24, 66], [28, 84]] },
      { width: 0.9, points: [[50, 42], [58, 58], [66, 70], [74, 82], [84, 82], [99, 80], [108, 86], [118, 90]] },
      { width: 0.9, points: [[108, 46], [110, 60], [104, 70], [99, 80]] },
      { width: 0.9, points: [[92, 24], [112, 20], [130, 18], [152, 20]] },
    ],

    walls: [
      // The base of the lighthouse, and an old salt house.
      { box: [97, 8, 16, 12], floor: 'flagstone', gaps: [[112, 12, 1, 3]] },
      { box: [48, 9, 12, 10], gaps: [[52, 18, 3, 1]] },
    ],

    monuments: [
      // The blind tower, the masts of both ships, cargo washed ashore.
      { model: 'pillar', paint: 'wall', blocks: [3, 3], wide: 3, tall: 4.6, even: true, at: [[108, 11]] },
      { model: 'pillar', paint: 'wood', wide: 0.55, tall: 4.6, at: [[144, 51], [153, 51], [161, 51], [81, 80], [101, 78]] },
      { model: 'crate', wide: 1, tall: 0.9, at: [[147, 58], [148, 58], [158, 57], [70, 77], [104, 83], [26, 80], [31, 86]] },
      { model: 'barrel', wide: 0.9, tall: 1, at: [[157, 50], [142, 57], [71, 78], [95, 82], [24, 83], [58, 16]] },
      { model: 'torch', wide: 0.4, tall: 2, even: true, at: [[46, 39], [66, 37], [86, 39], [104, 42], [12, 38]] },
    ],

    clearings: [[70, 40, 5], [118, 50, 5], [104, 15, 7], [14, 42, 6], [54, 14, 5]],

    places: {
      relic: [28, 86], resources: [[37, 10], [152, 18], [119, 92]], lore: [[100, 17], [96, 80]],
      puzzle: [104, 13], stranger: [76, 37], supplies: [121, 87], foes: [[30, 41], [78, 84]], boss: [153, 54],
    },

    creatures: [
      { foe: 0, glyph: 'shade', at: [[14, 58, 16], [23, 68, 16], [30, 82, 17], [62, 64, 17], [73, 85, 17], [108, 62, 18], [116, 88, 18], [148, 22, 18]] },
      { foe: 1, glyph: 'shade', at: [[27, 22, 16], [56, 15, 17], [92, 45, 17], [118, 19, 18], [101, 82, 18], [146, 56, 19]] },
    ],

    camps: [
      { id: 'camp-strand', at: [54, 45], name: "Le feu des grèves" },
      { id: 'camp-wharf', at: [116, 47], name: "Le feu du ponton" },
    ],
    chests: [
      { id: 'chest-cove', at: [25, 87], name: "Un coffre dans l'anse", loot: { tonic: 2 }, gold: 10 },
      { id: 'chest-salt', at: [51, 12], name: "La réserve du saunier", loot: { tonic: 1 }, gold: 14 },
      { id: 'chest-isle', at: [155, 23], name: "Le coffre des gardiens", loot: { elixir: 1 }, gold: 16 },
      { id: 'chest-log', at: [88, 84], name: "Le coffret du second", gold: 8, loot: { tonic: 1 } },
    ],
    signs: [
      { id: 'sign-strand', at: [9, 44], name: "La borne des grèves", text: ["À l'est, le phare, puis le ponton du grand navire.", "Au sud, les anses. Regardez la marée avant vos pieds."] },
      { id: 'sign-fork', at: [73, 43], name: "Le poteau aux filets", text: ["Au nord : le Phare aveugle.", "Au sud : les Cales du naufrage, par les pontons."] },
      { id: 'sign-wharf', at: [120, 56], name: "La pierre du ponton", text: ["Une chaîne ferme le ponton. Personne ne l'a tendue.", "Le phare la commande, quand sa lumière tombe juste."] },
      { id: 'log-1', at: [71, 86], name: "Le journal du bord", text: ["\"Troisième nuit. L'amiral refuse la barre à tout le monde.\"", "La suite est restée dans l'autre moitié du navire."] },
      { id: 'log-2', at: [103, 80], name: "La dernière page", text: ["\"La lumière était là. Nous l'avons tous vue.\"", "\"Il a dit que rentrer serait une trahison.\""] },
      // Il y a de la soupe: one night's prints, each found from the one before.
      { id: 'tale-step1', at: [48, 48], name: "Des traces sous la fenêtre", look: 'steps', after: { asked: 'coast.tale1' }, text: ["Des pieds nus, mouillés, bien rangés sous la fenêtre. Quelqu'un a mangé debout, sans rien renverser.", "Le talon gauche appuie plus que le droit. En partant, il a longé le chemin vers l'ouest, puis il est descendu vers les flaques."] },
      { id: 'tale-step2', at: [36, 56], name: "Des traces dans la vase", look: 'steps', after: { asked: 'coast.tale1', read: ['coast.tale-step1'] }, text: ["La vase a gardé deux nuits l'une sur l'autre. Celle d'hier boite à gauche. Celle d'avant-hier ne boite pas, et chausse beaucoup plus petit.", "Les deux vont au même endroit : au sud-ouest, là où le sentier descend vers l'anse."] },
      { id: 'tale-geese', at: [40, 52], name: "Des traces très décidées", look: 'steps', after: { asked: 'coast.tale1', read: ['coast.tale-step1'] }, text: ["Trois doigts, une palme, un pas de défilé. C'est une oie.", "Elle a fait le tour de la maison, elle a tout inspecté, et elle est repartie mécontente. Ce n'est pas elle qui fait la vaisselle."] },
      { id: 'tale-step3', at: [22, 66], name: "Des traces au bord du sentier", look: 'steps', after: { asked: 'coast.tale1', read: ['coast.tale-step2'] }, text: ["Un troisième pied, très grand, à qui il manque deux orteils. Il s'est arrêté ici pour essuyer quelque chose dans l'herbe. Une cuillère.", "Le sentier continue au sud, sur la jetée, jusqu'à l'anse."] },
      { id: 'tale-step4', at: [27, 79], name: "Quatre paires de bottes", look: 'boots', after: { asked: 'coast.tale1', read: ['coast.tale-step3'] }, text: ["Quatre paires de bottes, retournées sur des piquets, pour qu'elles sèchent. Elles ne sécheront pas : elles sont pleines d'eau de mer depuis vingt ans.", "Devant, une rangée de galets. Un galet blanc, trois noirs. Le blanc avance d'une paire chaque nuit. Comme un tour de garde."] },
      // The four lanterns that call a boat home, along the way in front of the house.
      { id: 'tale-lamp-white', at: [50, 35], name: "La lanterne blanche", look: 'lamp', tint: [1, 0.95, 0.8], verb: 'Allumer', row: 'coast.tale3', after: { asked: 'coast.tale3' }, text: ["La flamme monte, toute droite, et on voit la maison d'ici."] },
      { id: 'tale-lamp-red', at: [38, 49], name: "La lanterne rouge", look: 'lamp', tint: [1, 0.3, 0.22], verb: 'Allumer', row: 'coast.tale3', after: { asked: 'coast.tale3' }, text: ["Le verre rouge craque un peu en chauffant."] },
      { id: 'tale-lamp-green', at: [49, 52], name: "La lanterne verte", look: 'lamp', tint: [0.35, 1, 0.5], verb: 'Allumer', row: 'coast.tale3', after: { asked: 'coast.tale3' }, text: ["Une lumière de fond de bouteille se pose sur le sable."] },
      { id: 'tale-lamp-blue', at: [30, 48], name: "La lanterne bleue", look: 'lamp', tint: [0.4, 0.65, 1], verb: 'Allumer', row: 'coast.tale3', after: { asked: 'coast.tale3' }, text: ["La plus proche des flaques. Elle prend du premier coup, comme si on venait de l'éteindre."] },
      { id: 'tale-board', at: [46, 36], name: "La planche aux feux", after: { asked: 'coast.tale3' }, text: ["\"Pour dire à un canot de rentrer. Quatre feux, l'un après l'autre.\"", "\"Le blanc en dernier : c'est la maison. Jamais le rouge en premier, on croirait à un naufrage. Le vert tout de suite après le rouge, sinon ils tournent.\"", "Dessous, d'une autre main : \"Et le bleu ?\" Et la première, plus appuyée : \"Là où il reste de la place, gros malin.\""] },
    ],
    people: [
      { id: 'folk-nolwenn', at: [49, 46], name: "Nolwenn Morvan, soupière", text: "Asseyez-vous. La maison, c'est l'avant d'un bateau, alors on mange un peu penché." },
      { id: 'folk-maelle', at: [13, 47], name: "Maëlle, ramasseuse de coques", text: "Je lis la grève chaque matin. Elle change de page à chaque marée." },
      { id: 'folk-corentin', at: [67, 44], name: "Corentin, charpentier de marine", text: "Un navire coule deux fois : dans l'eau, puis dans les mémoires." },
      { id: 'folk-odile', at: [94, 20], name: "Odile, veuve du phare", text: "Je monte encore l'huile. Quelqu'un finira bien par la brûler." },
    ],
    // The one who counts for the sea. He leaves at dawn, beaten or not.
    duels: [{ id: 'tale-tally', at: [43, 52], foe: 1, name: "Le Compteur de la marée", level: 18, after: { asked: 'coast.tale4' }, hold: 6, dawn: "Le jour se lève. Le Compteur regarde le soleil, puis son registre, et le referme. \"Vous êtes très pénible\", dit-il avec respect." }],
    lights: [[106, 16], [140, 50], [166, 54], [152, 60]],

    barrier: { id: 'chain', x: 129, from: 44, to: 64, name: "La chaîne du ponton", text: ["La chaîne est tendue d'un bord à l'autre. Elle est froide et ne rouille pas.", "Le phare, au nord, éclaire le mauvais côté de la mer."] },
  },

  errands: [
    {
      id: 'coast.shells', town: 'coast.wild', giver: 'coast.folk-maelle', name: "Les pinces de l'anse",
      offer: ["Maëlle montre un panier coupé en deux, net.", "Des crabes des épaves ont pris l'anse du sud. Trois, gros comme des barriques.", "Sans l'anse, je ne remplis pas la moitié de mes paniers."],
      reminder: "Trois crabes tiennent le chemin de l'anse, au sud des grèves.",
      complete: ["Maëlle retourne son panier neuf et tape dessus.", "\"Demain, soupe de coques. Vous en êtes, évidemment.\""],
      after: "Maëlle trie ses coques par taille, puis recommence par couleur.",
      needs: [{ kind: 'slain', ids: ['coast.roam0-1', 'coast.roam0-2', 'coast.roam0-3'], label: "Crabes de l'anse abattus" }],
      reward: { gold: 26, xp: 20, item: 'tonic', count: 2 },
    },
    {
      id: 'coast.log', town: 'coast.wild', giver: 'coast.folk-corentin', name: "Les deux moitiés du journal",
      offer: ["Corentin caresse une planche peinte, sauvée du sable.", "Le navire s'est brisé en deux, et son journal avec. Je veux savoir pourquoi il n'est pas rentré.", "Lisez les deux moitiés. Elles sont encore à bord."],
      reminder: "Une moitié dans chaque partie de l'épave, au bout des pontons du sud.",
      complete: ["Corentin écoute, puis range la planche peinte contre son cœur.", "\"Ils ont vu la lumière. C'est tout ce que je voulais savoir.\""],
      after: "Corentin grave une petite lanterne au dos de sa planche.",
      needs: [
        { kind: 'event', event: 'read:coast.log-1', label: "Journal du bord lu" },
        { kind: 'event', event: 'read:coast.log-2', label: "Dernière page lue" },
      ],
      reward: { gold: 28, xp: 20 },
    },
    {
      id: 'coast.oil', town: 'coast.wild', giver: 'coast.folk-odile', name: "De l'huile pour rien",
      offer: ["Odile pose un bidon plein au pied du mur.", "Vingt ans que la lampe éclaire le large, où il n'y a plus personne à guider.", "Faites-la regarder du bon côté. Je n'ai plus les jambes pour monter."],
      reminder: "Le mécanisme de la lentille est au centre du phare.",
      complete: ["Odile regarde longtemps le chenal, blanc entre les récifs.", "\"Voilà. Maintenant, ils savent que c'est ici.\""],
      after: "Odile remplit la lampe jusqu'au bord, sans en renverser une goutte.",
      needs: [{ kind: 'discovery', id: 'coast.puzzle', label: "Lentille tournée vers le chenal" }],
      reward: { gold: 30, xp: 20, item: 'coast.material', count: 2 },
    },

    // Il y a de la soupe. Four sailors swam towards the light, long ago, and there is only one bowl.
    {
      id: 'coast.tale1', tale: 1, share: 'tale', town: 'coast.wild', giver: 'coast.folk-nolwenn', name: "La vaisselle",
      offer: ["Nolwenn tient un bol vide, et elle le regarde comme s'il lui devait de l'argent.",
        "\"Ma mère a écrit sur la lanterne de mon père : il y a de la soupe. Alors tous les soirs il y en a, sur le rebord. Vingt ans que je la jette le matin.\"",
        "\"Depuis un mois, je ne la jette plus. Le bol est vide. Bon, un chat. Sauf qu'il est lavé, essuyé, et retourné. Vous connaissez un chat qui essuie, vous ?\""],
      reminder: "Une nouvelle trace apparaît quand on a bien regardé la précédente. La première est sous la fenêtre de Nolwenn.",
      needs: [
        { kind: 'event', event: 'read:coast.tale-step1', label: "Traces sous la fenêtre examinées" },
        { kind: 'event', event: 'read:coast.tale-step2', label: "Piste suivie vers les flaques, au sud-ouest" },
        { kind: 'event', event: 'read:coast.tale-step3', label: "Piste suivie jusqu'au sentier de l'anse" },
        { kind: 'event', event: 'read:coast.tale-step4', label: "Piste suivie jusqu'au bout, dans l'anse" },
      ],
      prompt: ["Nolwenn a posé le bol entre vous deux, bien au milieu.", "\"Alors ? Il en vient combien, des chats ?\""],
      options: [
        { value: 'one', label: "Un seul homme, qui boite", wrong: "\"Un qui boite, avec un petit pied, un grand pied, et huit orteils ?\" Elle vous sert un fond de soupe. \"Mangez, et recomptez.\"" },
        { value: 'goose', label: "Une oie, très bien élevée", wrong: "\"L'Amirale ? Elle ne mange que debout sur la table, et elle ne dit pas merci.\" Nolwenn a l'air tentée, pourtant. \"Non. Autre chose.\"" },
        { value: 'four', label: "Quatre, chacun sa nuit", line: ["Nolwenn compte sur ses doigts, et s'arrête au quatrième.", "\"Morvan, Kervadec, Tanguy, Riou. Ceux du Serment. L'amiral ne voulait pas rentrer, alors on a dit qu'ils avaient sauté, tous les quatre, et nagé vers la lumière.\"", "\"Il n'y a qu'un bol.\" Elle le retourne, et le retourne encore. \"Ils font la queue. Ils sont morts, et ils font la queue, pour ne pas me déranger.\""], reward: { gold: 30, xp: 20, item: 'tonic', count: 1 } },
      ],
      after: "Nolwenn a sorti trois bols de plus. Elle dit que c'est pour les aérer.",
    },
    {
      id: 'coast.tale2', tale: 2, share: 'tale', requires: ['coast.tale1'], town: 'coast.wild', giver: 'coast.folk-nolwenn', name: "La vraie recette",
      offer: ["\"Hier, c'était le tour de papa. Je le sais : il a tout mangé, et il a laissé la cuillère à l'envers. Chez nous, ça veut dire : c'est gentil, mais ce n'est pas ça.\"",
        "\"Vingt ans que je mets du poireau. Il a horreur du poireau, je suis sûre que c'est ça.\" Elle s'essuie les yeux avec le poireau, et c'est une erreur.",
        "\"La recette de maman, elle ne l'a dite à personne. Mais elle parlait, au marché. Demandez à Maëlle, à Corentin, à Odile. Ils ont chacun un morceau.\""],
      reminder: "Demander à Maëlle, sur les grèves, à Corentin, au carrefour, et à Odile, au phare, ce que mettait la mère de Nolwenn.",
      hears: {
        'coast.folk-maelle': ["\"La mère Morvan ? Elle me prenait des coques, jamais de moules. Elle disait qu'une moule, ça boude, et que ça se sent dans toute la marmite.\""],
        'coast.folk-corentin': ["\"Je travaillais sous sa fenêtre. Tous les soirs, elle brûlait ses oignons. Elle criait qu'elle les avait oubliés.\" Corentin sourit à sa planche. \"Tous les soirs, au même moment. On n'oublie pas aussi bien que ça.\""],
        'coast.folk-odile': ["\"Elle a refusé mon sel. Le meilleur de la côte ! Elle m'a dit : mon mari en rapporte plein ses manches, je ne vais pas en plus lui en servir.\" Odile hausse les épaules. \"C'était vrai. Il en laissait sur les chaises.\""],
      },
      needs: [
        { kind: 'event', event: 'hear:coast.tale2:coast.folk-maelle', label: "Maëlle interrogée, sur les grèves" },
        { kind: 'event', event: 'hear:coast.tale2:coast.folk-corentin', label: "Corentin interrogé, au carrefour des pontons" },
        { kind: 'event', event: 'hear:coast.tale2:coast.folk-odile', label: "Odile interrogée, au phare" },
      ],
      brew: [
        { prompt: ["La marmite est chaude. Nolwenn vous tend un tablier, ce n'est pas une question.", "\"D'abord, ce qui vient de la mer.\""], options: [
          { value: 'mussels', label: "Des moules", said: "Vous versez les moules. L'une d'elles se referme en vous regardant.", wrong: "Nolwenn goûte. \"Ça boude.\" Elle repose la cuillère. \"Maman disait toujours ça de quelque chose. On recommence.\"" },
          { value: 'cockles', label: "Des coques", said: "Les coques s'ouvrent toutes en même temps, avec un bruit d'applaudissements." },
          { value: 'crab', label: "Une pince de crabe des épaves", said: "La pince dépasse de la marmite. Elle remue encore un peu.", wrong: "La pince attrape la cuillère, et ne la rend pas. \"Voilà\", dit Nolwenn. \"Voilà pourquoi personne n'en met. On recommence.\"" },
        ] },
        { prompt: ["\"Les oignons, maintenant. Comment ?\""], options: [
          { value: 'raw', label: "Crus, à la fin", said: "Les oignons tombent dans le bouillon et font semblant de rien.", wrong: "Nolwenn goûte, et mâche longtemps. \"On dirait qu'on l'a faite en partant de chez soi.\" Elle vide la marmite. \"On recommence.\"" },
          { value: 'gold', label: "Dorés, tout doucement", said: "Les oignons dorent. Ça sent très bon. Ça sent chez quelqu'un d'autre.", wrong: "\"C'est meilleur que chez nous.\" Nolwenn a l'air vexée. \"Donc ce n'est pas ça. On recommence.\"" },
          { value: 'burnt', label: "Oubliés sur le feu, exprès", said: "Vous parlez d'autre chose, très fort. Une fumée noire monte. Nolwenn crie : \"Mes oignons !\" et se tait d'un coup." },
        ] },
        { prompt: ["\"Et pour finir ?\" Elle tient la cuillère prête."], options: [
          { value: 'nothing', label: "Rien, on n'ajoute rien", said: "Vous reposez la salière. Nolwenn attend un peu, puis elle comprend." },
          { value: 'salt', label: "Du sel d'Odile, une bonne poignée", said: "Le sel d'Odile tombe en neige.", wrong: "Nolwenn goûte et avale de travers. \"Il est dans la mer depuis vingt ans, et vous lui mettez du sel ?\" Elle a raison. \"On recommence.\"" },
          { value: 'leek', label: "Un poireau, pour la couleur", said: "Le poireau s'enfonce, bien droit, comme un capitaine.", wrong: "\"Le poireau.\" Elle ne goûte même pas. \"C'était un piège, et vous étiez là quand je l'ai dit. On recommence.\"" },
        ] },
      ],
      complete: ["Nolwenn goûte. Elle ne dit rien. Elle goûte encore, et cette fois elle a six ans.", "\"C'est elle. C'est exactement elle. C'est même un peu mauvais.\"", "Elle remplit quatre bols, et les pose sur le rebord, bien alignés. \"Ce soir, personne n'attend son tour.\""],
      after: "Nolwenn oublie ses oignons sur le feu. Elle les surveille du coin de l'œil.",
      reward: { gold: 34, xp: 20, item: 'tonic', count: 2 },
    },
    {
      id: 'coast.tale3', tale: 3, share: 'tale', requires: ['coast.tale2'], town: 'coast.wild', giver: 'coast.folk-nolwenn', name: "Le blanc en dernier",
      offer: ["\"Quatre bols vides, et quatre cuillères à l'endroit.\" Nolwenn les a comptées plusieurs fois.",
        "\"Seulement, ils mangent dehors. Dès que j'ouvre, il n'y a plus que de l'eau sur le seuil. Ils n'osent pas. Personne ne leur a dit qu'ils étaient rentrés.\"",
        "\"Il y a quatre lanternes, autour de la maison, pour dire ça à un canot. Maman savait dans quel ordre. Moi, je sais seulement que si on se trompe, il faut tout refaire. La planche est de l'autre côté du chemin.\""],
      reminder: "Quatre lanternes entourent la proue où vit Nolwenn : la blanche au nord, la bleue et la rouge à l'ouest, la verte au sud. La planche aux feux, au nord-ouest, donne l'ordre.",
      row: { order: ['coast.tale-lamp-blue', 'coast.tale-lamp-red', 'coast.tale-lamp-green', 'coast.tale-lamp-white'],
        wrong: ["Un coup de vent, venu de nulle part. Toutes les lanternes s'éteignent, l'une après l'autre, sans se presser.", "Au large, quelque chose qui approchait fait demi-tour. Il faut reprendre depuis le premier feu."],
        lit: "Celle-ci brûle déjà. Elle attend les autres.",
        done: ["Quatre feux. Au bord de l'eau, le bruit des vagues s'arrête, le temps d'une phrase.", "Puis quelqu'un tousse, dans le noir, et essuie ses pieds."] },
      needs: [{ kind: 'event', event: 'row:coast.tale3', label: "Quatre lanternes allumées dans l'ordre" }],
      complete: ["La porte est ouverte. Ils sont quatre, debout sur le tapis, à regarder leurs pieds goutter dessus.", "Le plus vieux boite à gauche. Il cherche où poser son bonnet. Le clou n'a pas bougé, et il le trouve sans regarder.", "\"On ne veut pas déranger\", dit-il. \"On passait.\""],
      after: "Nolwenn a mis quatre serviettes sur le tapis. Elle dit que c'est à cause de la pluie.",
      reward: { gold: 38, xp: 20, item: 'coast.material', count: 3 },
    },
    {
      id: 'coast.tale4', tale: 4, share: 'tale', requires: ['coast.tale3'], town: 'coast.wild', giver: 'coast.folk-nolwenn', name: "Il en manque quatre",
      offer: ["Quatre hommes trempés mangent en silence. On n'entend que les cuillères. Nolwenn est venue vous parler dehors.",
        "\"Il y a quelqu'un sur la grève. Il a un registre. Il a frappé, il s'est excusé, et il a dit : j'en ai quatre de moins, ce soir, je me permets de demander.\"",
        "\"C'est la mer qui l'envoie. Il n'est pas méchant, il compte. Papa dit qu'au lever du jour, il doit refermer son livre, et que ce qui n'est pas dedans reste où il est.\" Elle remonte ses manches. \"Alors il faut que ce soit long. Je vous fais confiance pour être pénible.\""],
      reminder: "Le Compteur de la marée attend sur la grève, juste au sud de la maison. Il n'est pas nécessaire de l'abattre : il suffit de tenir jusqu'au jour.",
      needs: [{ kind: 'defeated', id: 'coast.tale-tally', label: "Nuit tenue jusqu'au jour" }],
      complete: ["Le vieux Morvan a tout regardé par la fenêtre, le nez collé au carreau. Il a laissé un rond de sel dessus.", "\"Il va revenir, vous savez\", dit-il. \"C'est un homme consciencieux. Mais il a écrit quatre points d'interrogation. Je ne l'avais jamais vu faire ça.\"", "Il pousse la porte du pied, pour ne pas la mouiller. \"Dites. On est morts, non ? Personne n'ose nous le dire. La petite nous ressert, et elle parle du temps.\""],
      after: "Dans la maison, quatre voix se disputent la dernière cuillère, très poliment.",
      reward: { gold: 42, xp: 20, item: 'elixir', count: 1 },
    },
    {
      id: 'coast.tale5', tale: 5, share: 'tale', requires: ['coast.tale4'], town: 'coast.wild', giver: 'coast.folk-nolwenn', name: "La dernière cuillère",
      offer: ["Nolwenn essuie un bol déjà sec.",
        "\"Ils font la vaisselle à quatre. Ils ont réparé le volet. Hier, papa m'a demandé si j'avais mangé.\" Elle rit, et ça ne tient pas. \"Je sais bien ce qu'ils sont. Je ne suis pas sotte. Le tapis ne sèche plus.\"",
        "\"Je ne sais pas ce qu'on fait, maintenant. Ma mère n'a rien écrit derrière l'étiquette. J'ai regardé.\""],
      reminder: "Nolwenn attend de savoir ce que vous feriez, dans la maison du bord de la grève.",
      needs: [],
      prompt: ["Il reste une louche au fond de la marmite. Cinq personnes la regardent, et regardent ailleurs."],
      options: [
        { value: 'farewell', label: "Leur dire la vérité, et servir une dernière fois", line: ["Vous le dites. Il y a un silence, puis Riou demande si la porte est vraiment bleue, chez lui. On lui dit que oui. Il est très content.", "Nolwenn sert. Personne ne se presse. Le vieux Morvan racle son bol, le lave, l'essuie et le range à sa place. Pas sur le rebord : dans le placard.", "Au matin, quatre traces de pas partent de la porte et entrent dans l'eau. Aucune ne boite. La louche est pour vous : \"Il disait toujours qu'on ne servait jamais assez.\""],
          after: "Nolwenn a fermé la fenêtre, le soir, pour la première fois. Elle fait de la soupe à midi. Elle est toujours un peu brûlée.", reward: { gold: 48, xp: 20, item: 'louche', count: 1 } },
        { value: 'bowls', label: "Ne rien leur dire, et mettre quatre bols chaque soir", line: ["Vous parlez du temps. Tout le monde a l'air soulagé, surtout eux.", "\"À demain, alors\", dit le vieux Morvan. Il le dit comme une question. Nolwenn répond : \"Il y aura de la soupe.\" C'était la bonne réponse. Ça l'a toujours été.", "Elle vous donne sa louche. Il lui en faut une plus grande, maintenant."],
          after: "Quatre bols sur le rebord, et un cinquième, plus petit, pour l'oie. \"Elle a tellement insisté\", dit Nolwenn.", reward: { gold: 48, xp: 20, item: 'louche', count: 1 } },
        { value: 'watch', label: "Leur confier la garde de nuit de la grève", line: ["Ils se redressent tous les quatre. On ne leur avait rien demandé depuis vingt ans.", "\"Un quart de nuit ?\" Kervadec boutonne sa veste, qui dégouline. \"On connaît les récifs. On les connaît même très bien.\" Tanguy veut savoir s'il y aura une cloche. On lui en trouve une.", "Le Compteur est repassé. Il a lu la feuille de service, longuement, et il a écrit : détachés. Nolwenn vous tend la louche. \"Prenez. Ils mangent à la relève, à la gamelle.\""],
          after: "Nolwenn sert la soupe à quatre heures du matin, à la relève. Elle dort l'après-midi. \"Je n'ai jamais eu autant d'horaires\", dit-elle.", reward: { gold: 48, xp: 20, item: 'louche', count: 1 } },
      ],
      echo: {
        'coast.folk-maelle': { farewell: ["\"Quatre traces qui partaient, ce matin. J'ai ramassé à côté. On ne marche pas sur une page pareille.\""], bowls: ["\"Il manque des coques dans mon panier, et il y a une pièce rouillée à la place. Le compte y est. Il y est toujours.\""], watch: ["\"Quelqu'un m'a crié : attention à la marée, madame ! En pleine nuit. C'était très bien vu.\""] },
        'coast.folk-corentin': { farewell: ["\"J'ai fait une petite table, avec la planche du Serment. Quatre places. Elle est chez Nolwenn. On y pose les clés.\""], bowls: ["\"Le volet de Nolwenn est réparé à l'ancienne, avec un nœud que plus personne ne sait faire. Je n'ai rien demandé. J'ai pris des notes.\""], watch: ["\"Une barque a touché le ponton sans une égratignure, hier, dans le brouillard. Le pêcheur dit que quatre voix lui disaient à gauche.\""] },
        'coast.folk-odile': { farewell: ["\"J'ai mis de l'huile, et j'ai laissé la lampe éteinte une heure. Pour qu'ils aient du noir, s'ils voulaient dormir.\""], bowls: ["\"Je lui ai rapporté mon sel. Elle l'a refusé.\" Odile est ravie. \"Exactement comme sa mère.\""], watch: ["\"Ils me saluent, le soir, depuis la grève. Quatre lanternes en rang. Je leur réponds un coup de lampe. Vingt ans que je n'avais personne à qui répondre.\""] },
        'coast.town.folk0': { farewell: ["\"On a décroché quatre lanternes de l'arche. Pas pour les éteindre. Chaque famille a voulu la sienne à la maison.\""], bowls: ["\"Je recompte mes filets deux fois, et la troisième, ils sont pliés.\" Sila baisse la voix. \"Ne dites rien à Nolwenn. Elle croit que c'est notre secret à toutes les deux.\""], watch: ["\"Je dors, maintenant. Vous vous rendez compte ? Il y a quelqu'un sur la grève, et je dors.\""] },
        'coast.town.folk1': { farewell: ["\"Il y avait une cinquième trace, à côté des quatre\", dit Jor. \"C'était la mienne. Je les ai accompagnés jusqu'à l'eau.\""], bowls: ["\"Nolwenn m'a dit de venir quand je veux. Il y a un grand, avec huit orteils, qui triche aux dés.\" Jor réfléchit. \"Il triche mal. Je crois que c'est exprès.\""], watch: ["\"Tanguy m'apprend le quart.\" Jor se tient très droit. \"Il dit que je serai bon. Il dit que j'ai le temps, surtout.\""] },
      },
    },
  ],
};
