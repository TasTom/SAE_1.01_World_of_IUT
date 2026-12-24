// Les Hautes brumes: the whole region in one file. Pure data, no code.
// Every field is explained in docs/REGION_FORMAT.md. Check a change with
//   node tools/check-region.mjs veil
import lair from '../lairs/veil.mjs';

export default {
  lair,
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
    ],
    people: [
      { id: 'folk-elric', at: [9, 48], name: "Elric, gardien de pont", text: "Je connais votre voix. Vous avez dû passer hier, ou demain." },
      { id: 'folk-sabine', at: [44, 49], name: "Sabine, factrice des îles", text: "Une lettre perdue parle toute seule. C'est comme ça qu'on la retrouve." },
      { id: 'folk-theodule', at: [70, 72], name: "Théodule, mauvais conteur", text: "Mes histoires n'ont pas de fin. C'est une question de principe." },
    ],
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
  ],
};
