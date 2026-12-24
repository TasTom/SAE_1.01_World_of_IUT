// La Cote des lanternes: the whole region in one file. Pure data, no code.
// Every field is explained in docs/REGION_FORMAT.md. Check a change with
//   node tools/check-region.mjs coast
import lair from '../lairs/coast.mjs';

export default {
  lair,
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
    ],
    people: [
      { id: 'folk-maelle', at: [13, 47], name: "Maëlle, ramasseuse de coques", text: "Je lis la grève chaque matin. Elle change de page à chaque marée." },
      { id: 'folk-corentin', at: [67, 44], name: "Corentin, charpentier de marine", text: "Un navire coule deux fois : dans l'eau, puis dans les mémoires." },
      { id: 'folk-odile', at: [94, 20], name: "Odile, veuve du phare", text: "Je monte encore l'huile. Quelqu'un finira bien par la brûler." },
    ],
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
  ],
};
