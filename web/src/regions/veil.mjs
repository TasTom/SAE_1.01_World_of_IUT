// Les Hautes brumes: the whole region in one file. Pure data, no code.
// Every field is explained in docs/REGION_FORMAT.md. Check a change with
//   node tools/check-region.mjs veil
import lair from '../lairs/veil.mjs';

export default {
  lair,
  tale: "Rien à déclarer",
  story: { id: 'veil', name: 'Les Hautes brumes', town: 'Belvédère-des-Échos', theme: 'crystal', rank: 8,
    places: ['Le Pont des voix', 'La Bibliothèque sans toit', 'Les Archives du dernier rêve', 'La Tour des voix volées'],
    keeper: 'Ys, archiviste des échos', main: 'Le droit de se souvenir', material: 'Cristal d\'écho', relic: 'Page du premier chant',
    weapon: 'Lame des échos', armor: 'Armure de mémoire', boss: 'Le Bibliothécaire aveugle', foes: ['Éclat vivant', 'Copiste sans ombre'],
    intro: 'Des livres parlent avec la voix de leurs lecteurs disparus. Ys cherche le premier chant avant que le bibliothécaire ne le classe parmi les choses interdites.',
    clue: 'Une histoire vit lorsqu\'elle est transmise. La garder fermée ne la protège pas de l\'oubli.',
    question: 'Comment rendre sa voix au premier chant ?', options: ['Sceller le livre', 'Le chanter à voix haute', 'Effacer le nom de son auteur'], answer: 1,
    lore: ['La bibliothèque fut bâtie sans toit pour qu\'aucune histoire ne cesse de regarder le monde.', 'Le bibliothécaire interdit la douleur, puis l\'amour, puis toute histoire susceptible de les contenir.'],
    stranger: 'Une copiste des souvenirs', dilemma: 'Elle sait effacer les souvenirs douloureux, mais chaque oubli emporte aussi une joie.',
    choices: ['Conserver les souvenirs et les partager', 'Les confier à un livre consultable librement'], aftermath: ['Un cercle de conteurs accueille ceux qui veulent parler.', 'Un livre ouvert recueille les souvenirs que personne ne doit porter seul.'],
    relief: 'On organise des concours de mauvaises histoires dont le public invente les fins.' },

  zone: {
    since: 6,
    size: [180, 104],
    entry: [3, 52],

    parts: [
      { name: "La Tour des voix volées", levels: '33 à 34', box: [126, 20, 54, 54], ground: ['stonefloor', 'flagstone'],
        was: 'keep', arrive: [140, 46], growth: { kinds: ['crystal', 'rock'], thickets: 0.12, lone: 0.014 } },
      { name: "La Bibliothèque sans toit", levels: '32 à 33', box: [56, 0, 124, 54], ground: ['stonefloor', 'moss'],
        was: 'shrine', arrive: [66, 34], growth: { kinds: ['pine', 'crystal', 'birch'], thickets: 0.2, lone: 0.02 } },
      { name: "Les Archives du dernier rêve", levels: '32 à 33', box: [56, 54, 124, 50], ground: ['stonefloor', 'moss'],
        was: 'crypt', arrive: [70, 74], growth: { kinds: ['crystal', 'dead', 'pine'], thickets: 0.2, lone: 0.02 } },
      { name: "Le Pont des voix", levels: '31 à 32', ground: ['moss', 'stonefloor'],
        was: 'wild', arrive: [3, 52], growth: { kinds: ['pine', 'crystal', 'pine'], thickets: 0.26, lone: 0.03 } },
    ],

    // No land here, only heights: isles above a sea of mist, tied by long bridges.
    seas: [[-9, -9, 198, 122]],
    isles: [
      [8, 52, 14], [40, 46, 11], [76, 28, 17], [72, 76, 12], [108, 78, 15], [108, 40, 10], [150, 46, 19],
      [48, 14, 8], [34, 82, 9], [142, 88, 10], [110, 12, 8], [18, 20, 7],
    ],

    ways: [
      { width: 1.3, points: [[1, 52], [14, 52], [28, 48], [40, 46], [54, 40], [66, 34], [78, 32], [94, 36], [108, 40], [128, 46], [150, 46]] },
      { width: 1, points: [[40, 46], [50, 58], [60, 70], [72, 76], [90, 78], [108, 78]] },
      { width: 0.9, points: [[40, 46], [44, 30], [48, 14]] },
      { width: 0.9, points: [[48, 14], [32, 16], [18, 20]] },
      { width: 0.9, points: [[40, 46], [36, 64], [34, 82]] },
      { width: 0.9, points: [[108, 78], [126, 84], [142, 88]] },
      { width: 0.9, points: [[108, 40], [110, 26], [110, 12]] },
      { width: 0.9, points: [[108, 40], [106, 60], [108, 78]] },
      { width: 0.9, points: [[34, 82], [52, 84], [72, 76]] },
      { width: 0.9, points: [[78, 32], [78, 24]] },
    ],

    walls: [
      // The library: walls without a roof, open where the bridges land.
      { box: [66, 17, 23, 21], floor: 'flagstone', gaps: [[66, 25, 1, 3]] },
      { box: [99, 70, 19, 15], floor: 'flagstone' },
      { box: [142, 36, 21, 20], floor: 'flagstone', gaps: [[151, 55, 4, 1]] },
    ],

    monuments: [
      // Shelves of stone, and the crystals that keep the voices.
      { model: 'crate', paint: 'wood', blocks: [4, 1], wide: 3.9, deep: 0.9, tall: 1.5, even: true, at: [[72, 21], [84, 21], [72, 26], [84, 26], [104, 74], [112, 74], [104, 82], [112, 82]] },
      { model: 'crystal', paint: 'crystal', wide: 0.9, tall: 3, at: [[12, 45], [15, 59], [37, 41], [45, 51], [59, 34], [70, 82], [78, 72], [103, 35], [113, 45], [137, 40], [138, 53], [51, 10], [31, 86], [146, 92], [106, 8], [15, 16]] },
      { model: 'crystal', paint: 'crystal', wide: 1.1, tall: 3.8, ring: { at: [153, 45], radius: 7, count: 8 } },
      { model: 'column', paint: 'wall', wide: 1.3, tall: 3, even: true, at: [[69, 34], [86, 34], [69, 20], [86, 20], [145, 39], [160, 39], [145, 53], [160, 53]] },
      { model: 'arch', paint: 'wall', blocks: [1, 1], wide: 2, tall: 2.6, even: true, at: [[24, 44], [131, 41]] },
    ],

    clearings: [[8, 52, 7], [78, 25, 7], [152, 46, 9], [108, 78, 8], [40, 46, 5], [108, 40, 5], [48, 14, 4], [34, 82, 4]],

    places: {
      relic: [18, 17], resources: [[51, 16], [113, 11], [145, 86]], lore: [[86, 30], [115, 78]],
      puzzle: [78, 22], stranger: [43, 42], supplies: [102, 79], foes: [[38, 48], [74, 78]], boss: [153, 46],
    },

    creatures: [
      { foe: 0, glyph: 'shade', at: [[13, 56, 31], [46, 18, 31], [32, 78, 32], [92, 32, 32], [66, 80, 32], [106, 44, 32], [112, 14, 33], [140, 84, 33]] },
      { foe: 1, glyph: 'shade', at: [[21, 22, 31], [70, 30, 32], [110, 74, 33], [118, 80, 33], [141, 49, 33], [156, 52, 34]] },
    ],

    camps: [
      { id: 'camp-echo', at: [36, 43], name: "Le feu de l'écho" },
      { id: 'camp-lastbridge', at: [112, 36], name: "Le feu du dernier pont" },
    ],
    chests: [
      { id: 'chest-ink', at: [47, 10], name: "Le coffret d'encre", loot: { tonic: 2 }, gold: 20 },
      { id: 'chest-lectern', at: [142, 92], name: "Un lutrin renversé", loot: { tonic: 1 }, gold: 30 },
      { id: 'chest-voices', at: [160, 45], name: "Le coffre des voix", loot: { elixir: 1 }, gold: 32 },
      { id: 'chest-letters', at: [31, 82], name: "Une sacoche de lettres", loot: { tonic: 1 }, gold: 6 },
    ],
    signs: [
      { id: 'sign-voices', at: [8, 55], name: "La plaque du premier pont", text: ["Dites votre nom avant de traverser. Le pont vous le rendra en face.", "Si la voix change, revenez."] },
      { id: 'sign-isle', at: [45, 47], name: "Le poteau des quatre ponts", text: ["À l'est : la Bibliothèque. Au sud-est : les Archives.", "Au nord et au sud : des îles que l'on n'a plus nommées."] },
      { id: 'sign-tower', at: [114, 41], name: "Le registre du dernier pont", text: ["\"Aucune voix ne passe sans avoir été classée.\"", "En dessous, à la craie : \"La Bibliothèque sait chanter.\""] },
      { id: 'page-1', at: [15, 23], name: "Une page sous la pierre", text: ["\"Il était une fois une île qui ne voulait pas de fin.\"", "Le papier est sec malgré la brume."] },
      { id: 'page-2', at: [107, 15], name: "Une page clouée", text: ["\"Alors chaque voyageur en inventa une, et l'île les garda toutes.\"", "Il y a des dizaines d'écritures dans la marge."] },
      // The tale: an honest man who hides something, and has not the least idea what.
      { id: 'tale-seat', at: [19, 53], name: "Une caisse au pied du pont", look: 'veil-seat', gone: { chose: { 'veil.tale5': ['elric', 'nora', 'all'] } }, text: ["Une caisse à clous, retournée, calée sous la première travée. Le bois est creusé : on s'y est assis tout un hiver. Devant, il y a deux marques de talons, sous une main d'eau.", "D'ici, on ne voit pas qui passe sur le pont. Mais on entend tout."] },
      { id: 'tale-funnel', at: [4, 46], name: "L'entonnoir des lanternes", look: 'veil-funnel', gone: { chose: { 'veil.tale5': ['elric', 'nora', 'all'] } }, text: ["Un entonnoir de fer-blanc, grand comme un chapeau. Elric s'en sert pour l'huile des lanternes, et il sent l'huile.", "Mais le petit bout porte des marques de dents. Personne ne mord un entonnoir pour remplir une lanterne."] },
      { id: 'tale-slate', at: [10, 58], name: "Une ardoise d'exercices", look: 'veil-slate', text: ["\"Bonne nuit.\" C'est barré. En dessous : \"Bonne nuit, plus creux.\" Barré aussi. \"Bonne nuit, plus creux et PLUS VIEUX.\" Souligné deux fois.", "Tout en bas, une dernière consigne : \"Ne pas tousser.\""] },
      // Five plates that took one word each; they speak as the traveller walks (ordeals/veil.mjs).
      { id: 'tale-plate-bonne', at: [73, 24], name: "La plaque dorée", look: 'veil-plate', tint: [1, 0.76, 0.26], verb: 'Toucher :', trial: 'veil.tale3', text: ["Une plaque de cuivre, pendue à hauteur d'oreille. Vous la touchez. \"Bonne\", dit-elle.", "Bonne quoi ? Elle ne sait pas. Elle n'a pris que cela."] },
      { id: 'tale-plate-nuit', at: [83, 24], name: "La plaque bleue", look: 'veil-plate', tint: [0.32, 0.6, 1], verb: 'Toucher :', trial: 'veil.tale3', text: ["Vous la touchez. \"Nuit\", dit-elle, sans prévenir.", "Elle a l'air de trouver que c'est une phrase complète."] },
      { id: 'tale-plate-nora', at: [83, 30], name: "La plaque rose", look: 'veil-plate', tint: [1, 0.46, 0.66], verb: 'Toucher :', trial: 'veil.tale3', text: ["Vous la touchez. \"Nora\", dit-elle, très doucement.", "C'est la seule qui soit usée. On a dû la faire sonner plus souvent que les autres."] },
      { id: 'tale-plate-cest', at: [74, 30], name: "La plaque verte", look: 'veil-plate', tint: [0.36, 0.92, 0.48], verb: 'Toucher :', trial: 'veil.tale3', text: ["Vous la touchez. \"C'est\", dit-elle, et elle attend la suite.", "Elle attend depuis vingt ans. Elle a une excellente tenue."] },
      { id: 'tale-plate-moi', at: [78, 34], name: "La plaque violette", look: 'veil-plate', tint: [0.68, 0.42, 1], verb: 'Toucher :', trial: 'veil.tale3', text: ["Vous la touchez. \"Moi\", dit-elle.", "Vous dites : \"Qui ça ?\" Elle dit : \"Moi.\" Vous n'insistez pas."] },
      { id: 'tale-plate-old', at: [81, 19], name: "Une plaque contre le mur", look: 'veil-mute', text: ["Une sixième plaque, toute grise, tournée face au mur. On ne l'a pas jetée. On l'a époussetée, même.", "Au dos, à la craie : \"Ne pas faire sonner. Il s'entraîne.\""] },
      // What was given to the water, once it has let out its breath; then what became of it.
      { id: 'tale-secret', at: [17, 53], name: "Le Secret, dégonflé", look: 'veil-secret', verb: 'Écouter :', after: { slain: ['veil.tale-secret-big'] }, gone: { chose: { 'veil.tale5': ['elric', 'nora', 'all'] } }, text: ["Il tiendrait dans une casquette, maintenant. \"C'était l'hiver\", dit-il. \"Elric réparait une planche, par en dessous. Au-dessus, une petite a dit : 'Bonne nuit, le pont.' Et elle a attendu. Chez elle, on ne chantait plus. On ne laisse pas un bonsoir tout seul. Alors il a répondu.\"",
        "\"Il est revenu tous les soirs, avec l'entonnoir. Au printemps, elle a couru vers lui, toute rouge : 'Un écho m'a dit mon nom ! Quand je serai grande, j'écouterai les échos !' Une vie entière, posée là-dessus. Il ne pouvait plus le dire. Il ne pouvait pas non plus ne pas le dire.\"",
        "\"Un vieux monsieur, qui traversait, lui a dit que l'eau écoutait. Il m'a posé là, et il est rentré dormir.\" Le Secret balance ses pieds. \"Le lendemain, elle a dit bonsoir. Il était juste en dessous. Il réparait une planche. Il s'est demandé à qui elle parlait.\""] },
      { id: 'tale-secret-kept', at: [11, 47], name: "Un seau retourné", look: 'veil-bucket', verb: 'Écouter :', after: { chose: { 'veil.tale5': ['elric'] } }, text: ["\"C'est occupé\", dit le seau. \"Je suis gardé. Pour de vrai, cette fois : par quelqu'un qui sait ce que je suis.\"", "Deux petits pieds dépassent. Ils se balancent."] },
      { id: 'tale-secret-shared', at: [17, 54], name: "Le Secret de tout le monde", look: 'veil-secret-fat', verb: 'Écouter :', after: { chose: { 'veil.tale5': ['all'] } }, text: ["\"Ils sont quarante à me porter. Je ne touche plus par terre.\" Il a repris un peu de ventre, et il en est fier.", "\"On me sort tous les soirs. On me couvre bien. Hier, quelqu'un m'a chuchoté à quelqu'un qui me savait déjà. C'était délicieux.\""] },
      { id: 'tale-nook', at: [20, 53], name: "Une caisse, une lanterne, un fil à linge", look: 'veil-nook', wide: 0.9, after: { chose: { 'veil.tale5': ['elric'] } }, text: ["La caisse est de retour sous la travée. À côté, il y a une lanterne basse, et un fil où sèche une paire de chaussettes.", "Une deuxième paire est pliée dessous, bien au sec. Quelqu'un a l'intention de revenir."] },
      { id: 'tale-bench', at: [18, 53], name: "Un banc pour deux", look: 'veil-bench', wide: 0.9, after: { chose: { 'veil.tale5': ['nora'] } }, text: ["Un banc tout neuf, face au pont, juste assez long pour deux personnes qui ne sont pas fâchées. Un carnet est resté ouvert dessus.", "Page de gauche, d'une écriture d'enfant : \"Un écho rend ce qu'on lui donne.\" Page de droite, à l'encre fraîche : \"Quelqu'un, c'est plus long. Prévoir une couverture.\""] },
      { id: 'tale-rota', at: [20, 54], name: "Le tableau du tour de garde", look: 'veil-rota', wide: 0.8, after: { chose: { 'veil.tale5': ['all'] } }, text: ["\"Lundi : Vesper. Mardi : Théodule (FAIRE COURT). Mercredi : Orel. Jeudi : Sabine. Vendredi : Fulbert. Samedi : Elric. Dimanche : tous, en chaussettes.\"", "En dessous : \"Ne laisser ce tableau en vue sous aucun prétexte.\" Il est au milieu du passage. Plus bas, d'une écriture très fine : \"Le mardi est un peu long.\""] },
    ],
    people: [
      { id: 'folk-elric', at: [9, 48], name: "Elric, gardien de pont", text: "Je connais votre voix. Vous avez dû passer hier, ou demain." },
      { id: 'folk-sabine', at: [44, 49], name: "Sabine, factrice des îles", text: "Une lettre perdue parle toute seule. C'est comme ça qu'on la retrouve." },
      { id: 'folk-theodule', at: [70, 72], name: "Théodule, mauvais conteur", text: "Mes histoires n'ont pas de fin. C'est une question de principe." },
      { id: 'folk-fulbert', at: [80, 28], name: "Fulbert, accordeur d'échos", text: "Fulbert essuie une plaque. Elle dit merci, avec la voix de quelqu'un d'autre." },
      { id: 'folk-tally', at: [71, 35], name: "Un greffier préposé au silence", text: "Il dit \"chut\" à une plaque. La plaque lui répond \"chut\". Ils en sont là depuis ce matin.", after: { asked: 'veil.tale3' } },
    ],
    duels: [{ id: 'tale-secret-big', at: [15, 55], foe: 1, name: "Le Secret trop bien gardé", level: 32, after: { asked: 'veil.tale4' }, hold: 7, wait: ["Le Secret n'y tiendra plus", "Il craquera", "Il est tout violet. Il ouvre la bouche, et il la referme."],
      says: ["\"Je ne dirai rien.\" Vous n'avez rien demandé.", "\"Ce n'est pas la peine de me regarder comme ça.\"", "\"D'ailleurs, il n'y a rien à savoir sur ce pont. Quel pont ? Je n'ai pas dit 'pont'.\"", "\"Oubliez le pont. Et oubliez l'entonnoir.\"", "\"Elle disait toujours bonsoir la première. Voilà. C'est tout. Je n'ai rien dit.\"", "\"Il faisait une grosse voix, et il... Non. NON !\" Il se remet les deux mains sur la bouche."],
      own: { key: 'secret', pattern: ['attack', 'drain', 'heavy', 'attack'], element: 'eau', bestiary: ["Il était gros comme une noix. C'est de ne pas sortir, pendant vingt ans, qui l'a mis dans cet état.", "Ne lui demandez rien, cela le vexe. Gardez au troisième temps, quand il retient son souffle. Au bout de sept tours, il dira tout.", 'Terre'] },
      dawn: "Le Secret n'en peut plus. Il dit tout, d'un trait, sans respirer. Cela dure quatre secondes. Vingt ans, pour quatre secondes. Puis il se dégonfle, il regarde ses mains, et il pousse un soupir qui fait le tour des îles." }],
    lights: [[70, 28], [85, 24], [104, 78], [112, 78], [146, 46], [158, 50]],

    barrier: { id: 'silence', x: 123, from: 38, to: 52, name: "La grille du silence", text: ["Vous parlez, et aucun son ne sort. La grille ne bouge pas.", "La Bibliothèque sans toit, à l'ouest, garde le premier chant."] },
  },

  errands: [
    {
      id: 'veil.letters', town: 'veil.wild', giver: 'veil.folk-sabine', name: "Le courrier de l'île du sud",
      offer: ["Sabine retourne ses poches, puis celles de son manteau.", "J'ai lâché ma sacoche sur l'île du sud quand les éclats se sont levés. Onze lettres. Elles doivent s'ennuyer.", "Ramenez-les, et je ferai semblant de ne jamais les avoir perdues."],
      reminder: "La sacoche est sur l'île du sud-ouest, au bout du pont.",
      complete: ["Sabine compte onze lettres, puis une douzième qui vous est adressée.", "Elle est vide. \"C'est pour la réponse\", dit-elle."],
      after: "Sabine traverse le pont en chantant les adresses.",
      needs: [{ kind: 'looted', id: 'veil.chest-letters', label: "Sacoche de lettres retrouvée" }],
      reward: { gold: 46, xp: 20 },
    },
    {
      id: 'veil.ending', town: 'veil.wild', giver: 'veil.folk-theodule', name: "Une histoire sans fin",
      offer: ["Théodule lève un doigt, ouvre la bouche, et s'arrête.", "J'ai perdu deux pages de ma meilleure histoire. Enfin, de la moins mauvaise.", "Lisez-les si le vent ne les a pas prises. Vous me direz comment ça finit."],
      reminder: "Une page sur l'île du nord-ouest, l'autre tout au nord, après le dernier pont.",
      complete: ["\"Chacun en invente une ?\" Théodule se redresse.", "\"C'est une excellente fin. Je vais la supprimer.\""],
      after: "Théodule raconte la même histoire à un cristal. Le cristal rit.",
      needs: [
        { kind: 'event', event: 'read:veil.page-1', label: "Page sous la pierre lue" },
        { kind: 'event', event: 'read:veil.page-2', label: "Page clouée lue" },
      ],
      reward: { gold: 52, xp: 20 },
    },
    {
      id: 'veil.bridge', town: 'veil.wild', giver: 'veil.folk-elric', name: "Les voix qui coupent",
      offer: ["Elric pose l'oreille contre une planche.", "Trois éclats vivants volent les voix des passants : un ici, un au nord, un au sud. Le pont ne rend plus que des cris.", "Brisez-les. Un pont doit savoir dire bonjour."],
      reminder: "Trois éclats : près du premier pont, sur l'île du nord et sur l'île du sud.",
      complete: ["Elric dit son nom. Le pont répond, avec un temps de retard et beaucoup de politesse.", "\"Voilà. Là, on est entre gens bien.\""],
      after: "Elric discute avec le pont. Ils ne sont pas d'accord.",
      needs: [{ kind: 'slain', ids: ['veil.roam0-1', 'veil.roam0-2', 'veil.roam0-3'], label: "Éclats voleurs brisés" }],
      reward: { gold: 48, xp: 20, item: 'veil.material', count: 2 },
    },

    // --- Rien à déclarer: he gave a secret to the water, and it was kept so well that he does not know it any more.
    {
      id: 'veil.tale1', tale: 1, share: 'tale', requires: ['veil.bridge'], town: 'veil.wild', giver: 'veil.folk-elric', name: "Enquête sur un honnête homme",
      offer: ["\"Vous avez réglé cette affaire d'éclats sans poser une seule question. C'est rare. J'aurais besoin d'une enquête, sur un homme d'ici. Poli. Ponctuel. Très soupçonné.\" Elric regarde derrière lui. \"C'est moi.\"",
        "\"Tout le monde sent que je cache quelque chose. On me le dit gentiment. Le jour de ma fête, ils se taisent tous un moment, pour me laisser avouer. Et je n'ai rien ! J'ai retourné mes poches, mes tiroirs, mon matelas. Rien.\"",
        "\"Fouillez, vous. Et surtout, ne me prévenez pas. J'aurais l'air de m'en douter.\""],
      reminder: "Fouiller chez Elric : la caisse, à l'est, là où commence le pont, l'entonnoir, à l'ouest, et l'ardoise, au sud, près des pins.",
      needs: [
        { kind: 'event', event: 'read:veil.tale-seat', label: "Caisse examinée, au pied du pont" },
        { kind: 'event', event: 'read:veil.tale-funnel', label: "Entonnoir examiné, à l'ouest d'Elric" },
        { kind: 'event', event: 'read:veil.tale-slate', label: "Ardoise examinée, au sud d'Elric" },
      ],
      prompt: ["Vous faites votre rapport : la caisse creusée, les marques de dents, l'ardoise. Elric prend des notes contre lui-même.", "\"Alors, qu'est-ce qu'il fabriquait, cet homme ?\""],
      options: [
        { value: 'smuggler', label: "De la contrebande", wrong: "\"Avec un entonnoir ?\" Elric y réfléchit honnêtement. \"Je ferais un très mauvais contrebandier. Je préviens toujours quand une planche est pourrie. Et on ne s'exerce pas à souhaiter bonne nuit aux douaniers.\"" },
        { value: 'nap', label: "La sieste, loin des passants", wrong: "\"Les talons dans l'eau ?\" Elric fait la grimace. \"On dort très mal, les talons dans l'eau. Et quand on dort, on ne s'applique pas à le dire plus creux. Regardez l'ardoise.\"" },
        { value: 'voice', label: "Il parlait à quelqu'un, sans se montrer", line: ["\"Caché sous un pont, avec une fausse voix.\" Elric pose son crayon. \"Donc c'est vrai. J'ai quelque chose à cacher.\"", "Il a l'air soulagé, puis honteux d'être soulagé. \"Vingt ans qu'ils me regardent de côté, et ils avaient raison. Ce sont vraiment des gens bien. Mais à qui est-ce que je parlais ?\""], reward: { gold: 52, xp: 20, item: 'tonic', count: 2 } },
      ],
      after: "Elric se surveille du coin de l'œil. Pour l'instant, il ne s'est rien vu faire.",
    },
    {
      id: 'veil.tale2', tale: 2, share: 'tale', requires: ['veil.tale1'], town: 'veil.wild', giver: 'veil.folk-elric', name: "Un cœur d'or, mais",
      offer: ["\"Interrogez les autres. À moi, ils ne diront rien. Ils changent de sujet avec beaucoup de délicatesse.\"",
        "\"Il y a Sabine, sur l'île des quatre ponts. Et au Belvédère, Nora et Vesper. Ils m'aiment énormément. Ils comptent les cuillères quand je pars, c'est tout.\"",
        "\"Demandez-leur ce qu'il y avait de différent, il y a vingt ans. Avant que j'aie cette tête.\""],
      reminder: "Interroger Sabine, sur l'île des quatre ponts, à l'est, puis Nora et Vesper, à Belvédère-des-Échos.",
      hears: {
        'veil.folk-sabine': ["\"Elric ? Un cœur d'or. Il cache quelque chose.\" Sabine secoue un paquet contre son oreille. \"Je secoue tout ce qu'il commande. Ce sont des chaussettes. Toujours. Personne n'a besoin d'autant de chaussettes sans raison.\"", "\"Avant, au moins, on savait pourquoi. Il rentrait tous les soirs les pieds trempés. Il disait qu'il avait raté une marche. Tous les soirs, la même. Et un jour, les pieds secs. C'est là que j'ai commencé à me méfier.\""],
        'veil.town.folk0': ["\"C'est l'homme le plus gentil des îles. Je m'assois un peu plus loin, voilà tout.\" Nora ouvre son tout premier carnet, à la première page. \"J'avais neuf ans. J'ai dit : 'Bonne nuit, le pont.' Et il a répondu : 'Bonne nuit, Nora.'\"", "\"Je n'avais pas dit mon nom. Un écho ne sait pas faire ça. Celui-là l'a fait tout l'hiver. Et puis un soir, plus rien.\" Elle referme le carnet. \"J'ai dû mal écouter. Depuis, je m'entraîne.\""],
        'veil.town.folk1': ["\"Un cœur d'or. On ne joue plus aux cartes avec lui, c'est tout. Il a toujours la tête de quelqu'un qui a un beau jeu.\" Vesper baisse sa lanterne.", "\"Un pont, ça rend ce qu'on lui donne. Mais il y a vingt ans, tout un hiver, le nôtre en a rendu un peu plus. Toujours à l'heure de la soupe. Toujours à la même petite. Sa mère l'attendait au bout. Elle ne chantait déjà plus, mais ces soirs-là, elle souriait.\""],
      },
      needs: [
        { kind: 'event', event: 'hear:veil.tale2:veil.folk-sabine', label: "Sabine entendue, sur l'île des quatre ponts" },
        { kind: 'event', event: 'hear:veil.tale2:veil.town.folk0', label: "Nora entendue, à Belvédère-des-Échos" },
        { kind: 'event', event: 'hear:veil.tale2:veil.town.folk1', label: "Témoignage de Vesper recueilli, à Belvédère-des-Échos" },
      ],
      prompt: ["Vous racontez les chaussettes, l'heure de la soupe, et la première page du carnet de Nora. Elric regarde ses pieds. Ils sont secs.", "\"'Bonne nuit, Nora'\", répète-t-il. \"Joli. Mais qui a répondu ça ?\""],
      options: [
        { value: 'bridge', label: "Le pont", wrong: "\"J'aimerais bien.\" Elric tape du talon sur une planche. La planche tape aussi, une seconde plus tard. \"On parle beaucoup, lui et moi. Mais il n'a jamais rien ajouté. Cherchez quelqu'un qui savait comment elle s'appelait.\"" },
        { value: 'mother', label: "La mère de Nora", wrong: "\"Elle attendait au bout du pont, au sec.\" Elric secoue la tête. \"La voix venait d'en dessous. Il faut quelqu'un qui rentrait les pieds trempés. Vous n'avez rien entendu, à propos de pieds ?\"" },
        { value: 'you', label: "Vous, Elric. Sous le pont", line: ["\"Moi ?\" Quelque chose lui monte à la figure, qui ressemble beaucoup à un souvenir. \"Mais oui. C'était l'hiver où...\" Puis ses yeux redeviennent polis. \"Pardon. Vous disiez ?\"", "Vous le lui redites. Trois fois. À la troisième, vous l'écrivez dans sa main. L'encre coule sans se presser, et fait une petite flaque entre ses bottes.", "\"Vous aussi, vous me cachez quelque chose\", dit-il gentiment. \"Voyez Fulbert, à la Bibliothèque sans toit. Il accorde les échos. S'il en reste un de cet hiver-là, il l'aura.\""], reward: { gold: 56, xp: 20, item: 'veil.material', count: 2 } },
      ],
      after: "\"Je vois bien que vous savez\", dit Elric. \"Ne me le redites pas. Ça ne tient pas, et après, j'ai les mains pleines d'encre.\"",
    },
    {
      id: 'veil.tale3', tale: 3, share: 'tale', requires: ['veil.tale2'], town: 'veil.wild', giver: 'veil.folk-fulbert', name: "Cinq plaques, un mot chacune",
      offer: ["\"Tout ce qui se dit sur les ponts finit par tomber ici. C'est l'avantage de ne pas avoir de toit.\" Fulbert plie son chiffon. \"Un hiver d'il y a vingt ans ? J'ai cela.\"",
        "\"Elles sont cinq. Elles n'ont pris qu'un mot chacune : les échos se partagent le travail. Toutes seules, elles ne veulent rien dire. Ensemble, elles racontent un soir, mais seulement à qui sait les suivre.\"",
        "\"Et si vous croisez un monsieur avec un registre, près de l'entrée, parlez bas. Il a demandé à la pluie de se taire. Elle a refusé. Il est contrarié.\""],
      reminder: "Demander à Fulbert de réveiller les plaques, puis les toucher dans l'ordre où elles ont parlé. L'homme au registre est près de l'entrée, au sud-ouest.",
      hears: { 'veil.folk-tally': ["\"On m'a nommé préposé au silence\", chuchote-t-il. \"Le public est difficile. Ligne 4 124. Un secret. Déposé par Elric, gardien, dans l'eau, sous le premier pont. Motif : 'Il est trop lourd pour moi tout seul.'\"", "\"On l'a très bien gardé. Trop. Un secret, il faut au moins une personne qui le sache. Sinon, c'est juste un trou dans une figure.\" Il ferme le registre sans bruit. \"On n'a jamais pu le transférer ici. Il ne tenait plus dans la barque.\""] },
      trial: { label: "Réveiller les plaques",
        text: ["Fulbert donne une pichenette dans le vide. Cinq plaques frissonnent.", "\"Elles se règlent sur vos pas. Marchez, et regardez laquelle s'allume : elle dit son mot. Quand elles se taisent, c'est à vous. Touchez-les dans le même ordre. Trois mots, puis quatre, puis cinq.\"", "\"Vous avez droit à deux erreurs. À la troisième, elles boudent. Et pour la dernière phrase, méfiez-vous : la brume rend toujours le dernier mot en premier.\""] },
      needs: [
        { kind: 'event', event: 'hear:veil.tale3:veil.folk-tally', label: "Homme au registre écouté, près de l'entrée" },
        { kind: 'event', event: 'trial:veil.tale3', label: "Soir d'hiver remis dans l'ordre" },
      ],
      complete: ["\"'Bonne nuit, Nora.'\" Fulbert plie et replie son chiffon. \"Je connais cette voix. Elle me dit bonjour quand je traverse. C'est la même, avec vingt ans de moins et un entonnoir.\"",
        "\"La sixième, contre le mur ? Celle-là, je ne la fais plus sonner. Le soir où le premier pont s'est tu, elle a pris un vieux monsieur, tout seul, qui s'exerçait à dire deux mots. 'Ça suf...' Quatre fois. Il n'a jamais réussi à finir. On n'a jamais su pour qui c'était.\"",
        "\"Retournez voir Elric. Un secret, quand on en dit la moitié tout haut, l'autre moitié se réveille.\""],
      after: "Fulbert a rapproché la plaque dorée de la bleue, d'un doigt. \"Elles sont mieux comme ça\", dit-il.",
      reward: { gold: 60, xp: 20, item: 'elixir', count: 1 },
    },
    {
      id: 'veil.tale4', tale: 4, share: 'tale', requires: ['veil.tale3'], town: 'veil.wild', giver: 'veil.folk-elric', name: "Quelqu'un sous le pont",
      offer: ["\"Vous tombez bien.\" Elric parle tout bas. \"Il y a quelqu'un au pied de mon pont. C'est monté de l'eau tout à l'heure. C'est gros comme une charrette de foin, et ça se tient la bouche à deux mains.\"",
        "\"J'ai demandé ce que c'était. Ça a dit : 'Rien.' Personne ne dit 'rien' comme ça.\"",
        "\"Un conseil : ne l'interrogez pas. Je connais bien, je suis toujours de l'autre côté. Plus on vous demande, plus vous serrez les dents. Restez là, sans rien vouloir savoir. C'est insupportable. On finirait par tout avouer, si on savait quoi.\""],
      reminder: "Le Secret est au pied du premier pont, au sud-est d'Elric. Le vaincre, ou tenir sept tours à côté de lui. Puis écouter ce qu'il en reste.",
      needs: [
        { kind: 'defeated', id: 'veil.tale-secret-big', label: "Secret vaincu, ou supporté jusqu'au bout" },
        { kind: 'event', event: 'read:veil.tale-secret', label: "Secret écouté, une fois dégonflé" },
      ],
      complete: ["\"Il a parlé, hein ?\" Elric se tapote l'oreille. \"Je l'ai vu parler. Mais dès que j'approche, j'entends de l'eau.\"",
        "\"Il m'a fait un signe de la main. Un tout petit. Comme un enfant qu'on a oublié d'aller chercher.\" Elric a répondu au signe. Il a encore la main levée."],
      after: "Elric a posé une deuxième caisse à côté de la sienne. Il ne sait pas encore pour qui.",
      reward: { gold: 64, xp: 20, item: 'tonic', count: 2 },
    },
    {
      id: 'veil.tale5', tale: 5, share: 'tale', requires: ['veil.tale4'], town: 'veil.wild', giver: 'veil.folk-elric', name: "Trop lourd pour un seul",
      offer: ["\"C'est à moi, ça ? C'est cela que je cachais ?\" Elric se penche, de loin. \"C'est tout petit. J'en faisais une tête pour quelque chose de beaucoup plus gros.\"",
        "\"Ne me dites rien. Si je l'ai donné, c'est que je n'en pouvais plus. Est-ce que c'est grave ?\" Vous dites que non. \"Est-ce que c'est beau ?\" Vous ne répondez pas assez vite. Il s'assoit.",
        "\"Nora va passer. Elle passe tous les soirs. Elle s'arrête au milieu du pont, elle attend un peu, et elle rentre.\" Il fronce les sourcils. \"Je ne sais pas pourquoi je vous dis cela.\""],
      reminder: "Elric attend votre avis, près du premier pont. Le Secret aussi.",
      needs: [],
      prompt: ["Le Secret balance ses pieds au-dessus de l'eau. Il tiendrait dans une poche. Vous êtes la seule personne au monde à savoir ce qu'il y a dedans. C'est vrai que cela pèse."],
      options: [
        { value: 'elric', label: "Le rendre à Elric, et à lui seul", line: ["Vous le lui posez dans les mains. Elric le reconnaît d'abord au poids. Puis il devient rouge jusqu'aux oreilles, et il rit sans faire de bruit. \"L'entonnoir\", dit-il. \"Les chaussettes. Oh non.\"", "Ce soir-là, Nora s'arrête au milieu du pont. \"Bonne nuit, le pont\", dit-elle, comme on vérifie une porte. Une seconde passe. \"Bonne nuit, Nora.\" Elle ne bouge plus du tout. Elle n'ouvre même pas son carnet.", "Elric remonte, les bottes pleines d'eau, et vous tend l'entonnoir. \"Gardez-le. À mon âge, la grosse voix vient toute seule. Et si on vous demande, vous n'avez rien vu.\""],
          after: "\"Moi ? Je ne cache rien du tout\", dit Elric. Il ment très mal. Il a l'air en pleine santé.", reward: { gold: 72, xp: 20, item: 'entonnoir', count: 1 } },
        { value: 'nora', label: "Le confier à Nora : c'est d'elle qu'il parle", line: ["Nora écoute le Secret jusqu'au bout, la tête penchée, sans rien noter. \"Ce n'était donc pas un écho.\" Elle a donné vingt ans aux échos, à cause de celui-là. Vous regardez l'eau. Le Secret aussi.", "\"Alors il y avait quelqu'un\", dit-elle. Elle le répète, et ce n'est pas la même phrase. \"Tous les soirs. Les pieds dans l'eau. Pour me dire bonne nuit.\"", "Elle se penche par-dessus la rambarde. \"Bonne nuit, Elric.\" Et là, il se souvient. Il répond avec sa vraie voix, beaucoup trop haute. Puis il vous donne l'entonnoir. Il n'en a plus besoin."],
          after: "\"Je l'avais travaillée, ma grosse voix\", dit Elric. \"Tout un hiver. Eh bien, elle préfère l'autre.\"", reward: { gold: 72, xp: 20, item: 'entonnoir', count: 1 } },
        { value: 'all', label: "Le dire à tout le monde, sauf à Nora", line: ["\"Trop lourd pour un seul ?\" dites-vous. \"Coupons-le en quarante.\" Avant la nuit, toutes les îles sont au courant. Elric reçoit sa part en dernier. Il se souvient, il rougit, et quarante personnes rougissent avec lui.", "Ce soir-là, Nora s'arrête au milieu du pont. \"Bonne nuit, le pont.\" En dessous, ils sont onze, les pieds dans l'eau, à se faire signe de se taire. \"BONNE NUIT, NORA\", dit le pont, à plusieurs voix, dont une qui mue.", "On établit un tour de garde. Chacun apportera de quoi faire la grosse voix : une carafe, une botte, une boîte aux lettres. Elric vous donne l'entonnoir. \"Vous en êtes. Pas un mot.\""],
          after: "\"Je ne suis plus le seul à avoir une drôle de tête\", dit Elric. \"Regardez-les tous siffloter. C'est reposant.\"", reward: { gold: 72, xp: 20, item: 'entonnoir', count: 1 } },
      ],
      echo: {
        'veil.folk-sabine': { elric: ["\"Il a de nouveau les pieds trempés, le soir. Il dit qu'il a raté une marche.\" Sabine range un paquet sans le secouer. \"Il cache toujours quelque chose. Mais ça lui va beaucoup mieux.\""], nora: ["\"C'était donc ça, les chaussettes.\" Sabine regarde le fond de son sac. \"Vingt ans que je les livre en retard, pour lui apprendre. J'en ai ajouté une paire. En laine. De ma poche.\""], all: ["\"Le jeudi, c'est moi. Je fais la voix dans ma boîte aux lettres.\" Sabine se redresse. \"La dernière fois, j'ai dit : 'Bonne nuit, Nora, trois sous de port.' L'habitude.\""] },
        'veil.town.folk0': { elric: ["\"Il a répondu. Avec mon nom.\" Nora tient son premier carnet contre elle. \"Sa voix a vieilli. Un écho, ça ne vieillit pas.\" Elle vous regarde longtemps. \"Tiens. Vous avez la tête d'Elric, maintenant.\""], nora: ["\"J'ai barré 'écho', à la première page. J'ai écrit 'quelqu'un'.\" Nora taille sa plume. \"Je continue d'écouter. Je m'étais trompée de raison, pas de métier.\""], all: ["\"Le lundi, le pont sent l'huile de lanterne. Le jeudi, il réclame trois sous. Le mardi, il n'en finit pas.\" Nora met un doigt sur ses lèvres. \"J'entends très bien, vous savez. C'est mon métier. Ne leur dites pas. Ils sont si contents.\""] },
        'veil.town.folk1': { elric: ["\"Le pont a recommencé. J'ai éclairé en dessous, une fois. J'ai vu deux bottes.\" Vesper souffle sa lanterne. \"J'ai très mauvaise vue. Tout le monde vous le dira.\""], nora: ["\"Ils se disent bonsoir, puis ils en ont pour une heure. Je laisse une lanterne au milieu du pont.\" Vesper hausse les épaules. \"C'est pour les autres passants. Il n'y en a pas.\""], all: ["\"Le lundi, c'est mon tour. Je dis juste : 'Bonne nuit, Nora.' Elle ne part pas tout de suite.\" Vesper règle une mèche qui n'en a pas besoin. \"Moi non plus.\""] },
        'veil.folk-theodule': { elric: ["\"J'ai demandé à Elric ce qu'il cachait, pour en faire une histoire. Il a dit : 'Rien', et il est devenu tout rouge.\" Théodule soupire d'envie. \"Voilà une fin. Je n'en ai jamais écrit d'aussi bonne.\""], nora: ["\"Vingt ans après, elle lui dit bonne nuit la première. Ça finit bien, et tout le monde comprend.\" Théodule est consterné. \"Je n'aurais jamais osé.\""], all: ["\"Le mardi, c'est moi. 'Bonne nuit, Nora. Et justement, ce soir-là, un canard...' Elle reste jusqu'au bout.\" Théodule rayonne. \"Enfin, jusqu'à ce que j'aie trop froid pour continuer.\""] },
        'veil.folk-fulbert': { elric: ["\"Il m'est tombé un 'Bonne nuit, Nora' tout neuf, par le toit. Je l'ai rangé avec les anciens. On n'entend presque pas la différence.\" Fulbert sourit. \"Celui-ci claque des dents.\""], nora: ["\"Ils parlent tellement, sur ce pont, que je n'ai plus une plaque de libre. J'ai pris une casserole. Elle a eu 'planche', 'courant d'air' et 'moi aussi'.\""], all: ["\"Sept 'Bonne nuit, Nora' par semaine, et jamais la même voix. Celui du vendredi est le plus juste.\" Fulbert astique une plaque déjà propre. \"Je dis ça en professionnel.\""] },
      },
    },
  ],
};
