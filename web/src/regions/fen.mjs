// Les Marches noyees: the whole region in one file. Pure data, no code.
// Every field is explained in docs/REGION_FORMAT.md. Check a change with
//   node tools/check-region.mjs fen
import lair from '../lairs/fen.mjs';

export default {
  lair,
  story: { id: 'fen', name: 'Les Marches noyées', town: 'Pont-Saule', theme: 'marsh', rank: 1, keeperArt: 'nelle',
    places: ['La Chaussée des roseaux', 'Le Jardin englouti', 'Les Vannes anciennes', 'Le Palais sous les eaux'],
    keeper: 'Nelle, gardienne des digues', main: 'Les digues endormies', material: 'Bois de saule noir', relic: 'Roue des marées',
    weapon: 'Lame des éclusiers', armor: 'Armure de roseaux', boss: 'Le Roi des vannes', foes: ['Sangsue de tourbe', 'Noyé des digues'],
    intro: 'Les eaux montent chaque nuit, sans pluie. Sous les digues, un roi mort ferme encore les vannes. Nelle refuse d\'abandonner les maisons sur pilotis.',
    clue: 'La marée quitte la terre, puis revient. Pour ouvrir une vanne pleine, il faut d\'abord laisser partir l\'eau.',
    question: 'La roue porte trois signes. Quel mouvement libérera la pression ?', options: ['Faire monter la marée', 'Laisser l\'eau se retirer', 'Fermer toutes les vannes'], answer: 1,
    lore: ['Les anciennes digues furent construites pour protéger les jardins, pas les palais.', 'Le roi fit noyer sa propre cour plutôt que d\'ouvrir ses réserves aux villages.'],
    stranger: 'Un passeur exilé', dilemma: 'Le passeur a volé les vivres du palais pour nourrir les réfugiés. Il vous demande de cacher son nom.',
    choices: ['Protéger son anonymat', 'Inscrire son nom dans les archives'], aftermath: ['Des barques anonymes ravitaillent maintenant Pont-Saule.', 'Le passeur assume son histoire. Les réfugiés témoignent pour lui.'],
    relief: 'Les enfants font naviguer des bateaux de papier entre les pilotis.' },

  zone: {
    // Save version that brought this zone: older saves are moved into it.
    since: 4,
    size: [160, 100],
    // The traveller arrives here from Pont-Saule; the way back stands on the left edge.
    entry: [3, 50],

    // Named parts, first box that holds the position wins. The last one has no box.
    parts: [
      { name: 'Le Palais sous les eaux', levels: '12 à 13', box: [108, 0, 52, 100], ground: ['stonefloor', 'moss'],
        was: 'keep', arrive: [118, 50], growth: { kinds: ['dead', 'willow', 'rock'], thickets: 0.24, lone: 0.02 } },
      { name: 'La Chaussée des roseaux', levels: '10 à 11', box: [0, 0, 52, 100], ground: ['moss', 'wetground'],
        was: 'wild', arrive: [3, 50], growth: { kinds: ['willow', 'willow', 'dead'], thickets: 0.34, lone: 0.04 } },
      { name: 'Le Jardin englouti', levels: '11 à 12', box: [0, 0, 160, 50], ground: ['grass', 'moss'],
        was: 'shrine', arrive: [58, 40], growth: { kinds: ['willow', 'birch', 'willow'], thickets: 0.3, lone: 0.03 } },
      { name: 'Les Vannes anciennes', levels: '11 à 12', ground: ['wetground', 'moss'],
        was: 'crypt', arrive: [58, 66], growth: { kinds: ['willow', 'dead', 'dead'], thickets: 0.3, lone: 0.03 } },
    ],

    // Water: round ponds, channels along a broken line, and boxes of scattered pools.
    ponds: [[68, 12, 4], [98, 18, 5], [76, 40, 3], [24, 80, 4], [101, 72, 4], [31, 10, 5]],
    channels: [
      { width: 2, points: [[54, 58], [72, 62], [90, 60], [108, 64]] },
      { width: 2, points: [[58, 94], [80, 93], [108, 95]] },
      // The moat of the palace: the causeway is the only way across.
      { width: 3, points: [[111, 27], [151, 27], [151, 75], [111, 75], [111, 27]] },
    ],
    pools: [
      { box: [4, 4, 46, 40], share: 0.24 }, { box: [4, 58, 46, 38], share: 0.24 },
      { box: [54, 78, 52, 18], share: 0.2 }, { box: [114, 4, 42, 20], share: 0.22 }, { box: [114, 80, 42, 16], share: 0.22 },
    ],

    // Ways as broken lines. Over water they become bridges; they also pierce walls.
    ways: [
      { width: 1.4, points: [[1, 50], [14, 50], [26, 46], [40, 52], [52, 50], [66, 50], [82, 49], [98, 50], [118, 50], [140, 50]] },
      { width: 0.9, points: [[26, 46], [20, 34], [17, 22]] },
      { width: 0.9, points: [[26, 46], [30, 62], [37, 72], [41, 83], [30, 87], [18, 88]] },
      { width: 0.9, points: [[52, 50], [60, 36], [72, 28], [86, 24], [94, 28], [93, 15], [101, 12]] },
      { width: 0.9, points: [[52, 50], [58, 66], [66, 77], [77, 89], [93, 81], [105, 89], [99, 70], [98, 50]] },
      { width: 0.9, points: [[124, 50], [124, 39], [137, 37], [143, 37]] },
      { width: 0.9, points: [[124, 50], [125, 62], [136, 64]] },
    ],

    // Ruins and halls: a box [x, y, width, height] of standing stone, paved inside.
    walls: [
      { box: [62, 17, 13, 11], gaps: [[62, 21, 1, 3], [68, 27, 3, 1]] },
      { box: [80, 30, 11, 8], gaps: [[84, 37, 3, 1], [85, 30, 2, 1]] },
      { box: [83, 66, 11, 9], gaps: [[83, 69, 1, 3]] },
      { box: [117, 32, 29, 37], floor: 'flagstone' },
    ],

    clearings: [[52, 50, 5], [101, 47, 6], [86, 24, 5], [140, 50, 7], [15, 48, 5], [70, 53, 4]],

    // Where the pieces of the story stand. foes are the two named creatures.
    places: {
      relic: [41, 83], resources: [[17, 22], [93, 15], [77, 89]], lore: [[68, 22], [93, 81]],
      puzzle: [86, 24], stranger: [62, 36], supplies: [105, 89], foes: [[34, 49], [66, 77]], boss: [140, 50],
    },

    // Optional creatures, worth little: [x, y, level]. foe picks story.foes[0] or [1].
    creatures: [
      { foe: 0, glyph: 'leech', at: [[20, 44, 10], [22, 34, 10], [38, 62, 11], [31, 85, 11], [72, 66, 11], [88, 87, 12], [122, 39, 12], [134, 63, 13]] },
      { foe: 1, glyph: 'shade', at: [[58, 31, 11], [90, 43, 11], [96, 24, 11], [100, 78, 12], [134, 40, 12], [132, 56, 13]] },
    ],

    camps: [
      { id: 'camp-ferrymen', at: [52, 45], name: 'Le feu des passeurs' },
      { id: 'camp-sluice', at: [101, 45], name: 'Le feu de la vanne' },
    ],
    chests: [
      { id: 'chest-barge', at: [18, 88], name: 'Une barge échouée', loot: { tonic: 2 }, gold: 6 },
      { id: 'chest-garden', at: [101, 12], name: 'Le panier du jardinier', loot: { tonic: 1 }, gold: 8 },
      { id: 'chest-palace', at: [143, 37], name: 'Le coffre des échansons', loot: { elixir: 1 }, gold: 10 },
    ],
    signs: [
      { id: 'sign-entry', at: [9, 53], name: 'La borne des digues', text: ['À l\'est : le jardin, les vannes, puis le palais.', 'La chaussée tient encore. L\'eau, non.'] },
      { id: 'sign-fork', at: [56, 46], name: 'Le poteau penché', text: ['Au nord : le Jardin englouti, et la roue des signes.', 'Au sud : les Vannes anciennes.'] },
      { id: 'sign-palace', at: [105, 55], name: 'La pierre du seuil', text: ['Le palais s\'ouvre quand la grande vanne se lève.', 'La roue du jardin la commande.'] },
      { id: 'stele-1', at: [64, 14], name: 'La lanterne des semeurs', text: ['Ici les semeurs rangeaient le grain avant les hautes eaux.', 'La mousse couvre le reste.'] },
      { id: 'stele-2', at: [87, 85], name: 'La lanterne des éclusiers', text: ['Sept éclusiers tenaient la nuit. Leurs noms sont gravés ici.', 'Aucun n\'est parti avant l\'aube.'] },
    ],
    people: [
      { id: 'folk-ysa', at: [13, 46], name: 'Ysa, coupeuse de roseaux', text: 'On coupe debout, et on ne tourne jamais le dos à l\'eau.' },
      { id: 'folk-tam', at: [39, 70], name: 'Tam, batelier', text: 'Une barque se perd plus vite qu\'un nom.' },
      { id: 'folk-ilse', at: [70, 54], name: 'La mère Ilse', text: 'Les lanternes de pierre parlaient des gens d\'avant.' },
    ],
    lights: [[120, 46], [120, 54], [136, 44], [136, 56]],

    // The great sluice closes the causeway until the puzzle of the garden is solved.
    barrier: { id: 'sluice', x: 111, from: 42, to: 58, name: 'La grande vanne', text: ['La vanne est baissée. L\'eau pousse derrière elle.', 'La roue qui la commande est dans le Jardin englouti, au nord.'] },
  },

  // Small requests of the people met in the zone, offered by the giver.
  errands: [
    {
      id: 'fen.reeds', town: 'fen.wild', giver: 'fen.folk-ysa', name: 'Les roseaux d\'Ysa',
      offer: ['Ysa lie une gerbe sans lever les yeux.', 'Quatre sangsues ont pris la chaussée, au nord et au sud. Personne ne coupe plus.', 'Débarrassez-m\'en, et les toits seront refaits avant la pluie.'],
      reminder: 'Quatre sangsues rôdent autour de la Chaussée des roseaux.',
      complete: ['Ysa compte ses gerbes et hoche la tête.', '"Demain on coupe. Prenez ça pour la route."'],
      after: 'Ysa chante en liant ses roseaux.',
      needs: [{ kind: 'slain', ids: ['fen.roam0-1', 'fen.roam0-2', 'fen.roam0-3', 'fen.roam0-4'], label: 'Sangsues de la chaussée abattues' }],
      reward: { gold: 18, xp: 20, item: 'tonic', count: 2 },
    },
    {
      id: 'fen.barge-lost', town: 'fen.wild', giver: 'fen.folk-tam', name: 'La barge de Tam',
      offer: ['Tam regarde au sud-ouest, là où le chenal se perd.', 'Ma barge s\'est échouée au bout des roseaux. Je veux savoir ce qu\'il en reste.'],
      reminder: 'La barge est au bout du chemin, au sud-ouest de la chaussée.',
      complete: ['"La coque tient ? Alors je la sortirai au printemps."', 'Il vous tend quelques pièces enveloppées dans une toile.'],
      after: 'Tam taille déjà une rame neuve.',
      needs: [{ kind: 'looted', id: 'fen.chest-barge', label: 'Barge retrouvée' }],
      reward: { gold: 16, xp: 20 },
    },
    {
      id: 'fen.lanterns', town: 'fen.wild', giver: 'fen.folk-ilse', name: 'Les lanternes de pierre',
      offer: ['La mère Ilse tricote un filet à mailles serrées.', 'Deux lanternes de pierre portent les noms des nôtres. Mes yeux ne vont plus jusque-là.', 'Lisez-les, et revenez me dire.'],
      reminder: 'Une lanterne au nord du jardin, une au sud des vannes.',
      complete: ['Elle écoute les yeux fermés, sans vous interrompre.', '"Alors on se souvient encore d\'eux." Elle vous paie de bon cœur.'],
      after: 'La mère Ilse murmure sept noms en serrant ses nœuds.',
      needs: [
        { kind: 'event', event: 'read:fen.stele-1', label: 'Lanterne des semeurs lue' },
        { kind: 'event', event: 'read:fen.stele-2', label: 'Lanterne des éclusiers lue' },
      ],
      reward: { gold: 22, xp: 20 },
    },
  ],
};
