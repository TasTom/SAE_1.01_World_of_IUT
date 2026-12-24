// Les Hautes-Landes: the whole region in one file. Pure data, no code.
// Every field is explained in docs/REGION_FORMAT.md. Check a change with
//   node tools/check-region.mjs moor
import lair from '../lairs/moor.mjs';

export default {
  lair,
  story: { id: 'moor', name: 'Les Hautes-Landes', town: 'Ventepierre', theme: 'moor', rank: 9, keeperArt: 'nelle', bossArt: 'colossus',
    places: ['Le Chemin des pierres levées', 'Le Cercle des vents', 'Les Fosses de tourbe', 'Le Feu qui marche'],
    keeper: 'Orla, gardienne du feu nomade', main: 'Le feu qui change de place', material: 'Tourbe fumeuse', relic: 'Braise des quatre vents',
    weapon: 'Faux des hautes-herbes', armor: 'Cape de bruyère', boss: 'Le Berger de pierre', foes: ['Chien de bruyère', 'Ombre des fosses'],
    intro: 'Le vent porte les feux d\'une butte à l\'autre, et les pierres levées changent de place quand personne ne les compte. Orla suit le cercle depuis trois saisons sans retrouver deux fois la même route.',
    clue: 'Le vent ne se combat pas. Il se lit dans l\'herbe couchée et dans la pierre qui penche du côté où il souffle.',
    question: 'Quelle pierre indique le chemin du feu, ce soir ?', options: ['La pierre qui penche vers le vent', 'La pierre la plus haute', 'La pierre couverte de mousse'], answer: 0,
    lore: ['Les bergers des hautes-landes ne portaient pas leur feu : ils le déplaçaient avec les troupeaux, et le foyer restait ouvert à ceux qui suivaient la même route.', 'La grande pierre du cercle mesurait le vent, pas un tombeau. On y lisait les saisons avant de leur donner un nom.'],
    stranger: 'Un cartographe des vieux chemins', dilemma: 'Le cartographe veut fixer les pierres levées sur une carte immobile. Les bergers craignent qu\'elles cessent alors de bouger avec le vent.',
    choices: ['Laisser les pierres suivre le vent', 'Graver leur position pour les voyageurs'], aftermath: ['Les pierres reprennent leur ronde. Les bergers retrouvent leurs chemins sans carte.', 'Des bornes fixes marquent les anciens passages. Les voyageurs ne se perdent plus, mais le cercle ne bouge plus.'],
    relief: 'Les feux des hautes-landes se répondent d\'une butte à l\'autre, et chacun laisse une place libre autour du foyer.' },

  zone: {
    since: 6,
    // An errand of Ventepierre used to ask for a visit to the old circle screen.
    visits: { shrine: 'read:moor.circle-stone' },
    size: [184, 116],
    entry: [3, 34],

    parts: [
      { name: "Le Feu qui marche", levels: '36 à 37', box: [126, 54, 58, 62], ground: ['grass', 'rockfloor'],
        was: 'keep', arrive: [138, 78], growth: { kinds: ['rock', 'dead', 'bush'], thickets: 0.08, lone: 0.01 } },
      { name: "Le Cercle des vents", levels: '35 à 36', box: [76, 0, 108, 48], ground: ['grass', 'moss'],
        was: 'shrine', arrive: [84, 28], growth: { kinds: ['bush', 'pine', 'rock'], thickets: 0.12, lone: 0.014 } },
      { name: "Les Fosses de tourbe", levels: '35 à 36', box: [40, 60, 86, 56], ground: ['wetground', 'moss'],
        was: 'crypt', arrive: [78, 63], growth: { kinds: ['dead', 'bush', 'dead'], thickets: 0.18, lone: 0.02 } },
      { name: "Le Chemin des pierres levées", levels: '34 à 35', ground: ['grass', 'moss'],
        was: 'wild', arrive: [3, 34], growth: { kinds: ['bush', 'rock', 'dead'], thickets: 0.12, lone: 0.014 } },
    ],

    ponds: [[26, 92, 5], [166, 38, 4]],
    pools: [{ box: [44, 66, 80, 46], share: 0.3 }, { box: [4, 56, 36, 24], share: 0.12 }],

    ridges: [
      // The tor: a crown of rock around the walking fire.
      { width: 2.2, points: [[133, 62], [152, 57], [172, 64], [177, 80], [168, 98], [150, 103], [134, 96], [131, 80], [133, 62]] },
      { width: 1.8, points: [[1, 14], [18, 12], [30, 4]] },
      { width: 1.8, points: [[104, 50], [118, 48], [126, 40]] },
      { width: 1.8, points: [[4, 108], [24, 106], [40, 112]] },
    ],

    ways: [
      { width: 1.3, points: [[1, 34], [18, 36], [36, 30], [56, 34], [76, 30], [96, 26], [98, 25]] },
      { width: 1.1, points: [[56, 34], [62, 50], [78, 62], [96, 70], [114, 76], [131, 78], [152, 80]] },
      { width: 0.9, points: [[78, 62], [72, 78], [58, 90], [38, 96]] },
      { width: 0.9, points: [[36, 30], [30, 50], [16, 66], [12, 82]] },
      { width: 0.9, points: [[96, 26], [122, 20], [146, 26], [156, 34]] },
      { width: 0.9, points: [[96, 70], [98, 88], [110, 100]] },
      { width: 0.9, points: [[36, 30], [44, 16], [62, 10]] },
      { width: 0.9, points: [[146, 26], [130, 42], [118, 60], [114, 76]] },
    ],

    walls: [
      { box: [90, 80, 17, 15], floor: 'wetground', gaps: [[106, 86, 1, 3]] },
    ],

    monuments: [
      // The great circle, the avenue that leads to it, and stones that wandered off.
      { model: 'stoneA', paint: 'wall', wide: 1.3, tall: 3.4, ring: { at: [98, 23], radius: 10, count: 14 } },
      { model: 'stoneB', paint: 'wall', wide: 1, tall: 1.8, ring: { at: [98, 23], radius: 5, count: 7 } },
      { model: 'stoneA', paint: 'wall', wide: 1, tall: 2.8, at: [[14, 31], [20, 40], [27, 28], [33, 36], [42, 27], [47, 37], [52, 29], [62, 38], [66, 28], [73, 35], [80, 25]] },
      { model: 'stoneB', paint: 'wall', wide: 1, tall: 2.2, at: [[18, 60], [34, 48], [66, 14], [58, 8], [130, 16], [138, 30], [150, 22], [124, 52], [68, 56], [22, 74]] },
      { model: 'stoneA', paint: 'wall', wide: 1.2, tall: 3, ring: { at: [154, 80], radius: 9, count: 9 } },
      { model: 'fence', blocks: [4, 1], wide: 4, tall: 0.9, even: true, at: [[11, 28], [16, 26], [64, 86], [70, 88]] },
      { model: 'crate', wide: 1, tall: 0.9, at: [[63, 92], [66, 91], [113, 98]] },
    ],

    clearings: [[98, 24, 12], [154, 80, 12], [12, 34, 6], [78, 62, 4], [118, 78, 5]],

    places: {
      relic: [65, 9], resources: [[11, 85], [158, 36], [112, 103]], lore: [[92, 20], [94, 90]],
      puzzle: [98, 22], stranger: [82, 32], supplies: [35, 98], foes: [[40, 32], [70, 80]], boss: [156, 80],
    },

    creatures: [
      { foe: 0, glyph: 'shade', at: [[24, 34, 34], [28, 53, 34], [14, 74, 35], [46, 14, 35], [68, 32, 35], [120, 22, 35], [150, 30, 36], [128, 45, 36]] },
      { foe: 1, glyph: 'shade', at: [[66, 54, 35], [86, 66, 35], [52, 92, 35], [100, 84, 36], [106, 97, 36], [146, 78, 37]] },
    ],

    camps: [
      { id: 'camp-herders', at: [59, 38], name: "Le feu des bergers" },
      { id: 'camp-tor', at: [120, 73], name: "Le feu sous la butte" },
    ],
    chests: [
      { id: 'chest-cairn', at: [9, 80], name: "Un cairn creux", loot: { tonic: 2 }, gold: 24 },
      { id: 'chest-ember', at: [165, 84], name: "Le coffre de braise", loot: { elixir: 1 }, gold: 36 },
      { id: 'chest-cutter', at: [114, 101], name: "La besace du tourbier", loot: { tonic: 1 }, gold: 28 },
      { id: 'chest-hill', at: [160, 32], name: "Un paquet sous la bruyère", loot: { tonic: 1 }, gold: 20 },
    ],
    signs: [
      { id: 'sign-stones', at: [8, 37], name: "La première pierre", text: ["Comptez les pierres à l'aller. Recomptez au retour.", "Si le nombre est le même, c'est que vous avez mal compté."] },
      { id: 'sign-split', at: [59, 31], name: "Le poteau battu par le vent", text: ["À l'est : le Cercle des vents.", "Au sud : les Fosses de tourbe, puis la butte où marche le feu."] },
      { id: 'sign-tor', at: [126, 75], name: "La pierre couchée", text: ["Le vent dresse un mur devant la butte.", "Le cercle, au nord, sait d'où il souffle."] },
      { id: 'circle-stone', at: [102, 27], name: "La pierre qui revient", text: ["Vous la saluez. Un souffle passe dans l'herbe, juste un.", "Elle n'était pas là il y a une lune. Elle y est, ce soir."] },
      { id: 'hearth-1', at: [44, 12], name: "Le foyer du nord", text: ["Des cendres froides, et une place laissée vide autour.", "\"Pour qui arrivera après nous.\""] },
      { id: 'hearth-2', at: [55, 94], name: "Le foyer des fosses", text: ["La tourbe fume encore sous la pierre.", "\"Nous sommes partis vers l'est. Le feu marche devant.\""] },
    ],
    people: [
      { id: 'folk-goulven', at: [13, 37], name: "Goulven, chien de berger retraité", text: "On m'appelle comme ça. Je courais vite, avant." },
      { id: 'folk-enora', at: [63, 42], name: "Enora, porteuse de feu", text: "Un feu qui reste au même endroit finit par s'ennuyer." },
      { id: 'folk-tugdual', at: [100, 66], name: "Tugdual, coupeur de tourbe", text: "Les fosses rendent tout, mais jamais le jour où on le demande." },
    ],
    lights: [[94, 28], [103, 18], [150, 74], [150, 87], [162, 74], [98, 83]],

    barrier: { id: 'wind', x: 131, from: 70, to: 88, name: "Le mur de vent", text: ["Le vent vous repousse d'une main plate, sans colère.", "Le Cercle des vents, au nord, dit de quel côté l'aborder."] },
  },

  errands: [
    {
      id: 'moor.hearths', town: 'moor.wild', giver: 'moor.folk-enora', name: "Sur les traces du feu",
      offer: ["Enora porte une braise dans une corne, contre sa poitrine.", "Ma mère suivait le feu nomade. Deux de ses foyers doivent rester, un au nord et un dans les fosses.", "Allez les lire. Je veux savoir de quel côté elle est partie."],
      reminder: "Un foyer au nord du chemin, un autre à l'ouest des Fosses de tourbe.",
      complete: ["\"Vers l'est.\" Enora se tourne, la corne au creux des mains.", "\"Alors j'ai toujours marché dans le bon sens.\""],
      after: "Enora allume un petit feu et laisse une place vide à côté d'elle.",
      needs: [
        { kind: 'event', event: 'read:moor.hearth-1', label: "Foyer du nord trouvé" },
        { kind: 'event', event: 'read:moor.hearth-2', label: "Foyer des fosses trouvé" },
      ],
      reward: { gold: 56, xp: 20 },
    },
    {
      id: 'moor.hounds', town: 'moor.wild', giver: 'moor.folk-goulven', name: "Les mauvais chiens",
      offer: ["Goulven renifle le vent, par habitude.", "Quatre chiens de bruyère courent entre le chemin et les hauteurs. Ils n'ont jamais eu de troupeau. Ça rend méchant.", "Moi, j'ai passé l'âge. Vous, vous avez les dents."],
      reminder: "Quatre chiens : sur le chemin, au sud vers le cairn et au nord.",
      complete: ["Goulven hoche la tête, puis aboie une fois. On ne sait pas s'il plaisante.", "\"Bon travail. Voilà votre os.\" C'est une bourse."],
      after: "Goulven dort au soleil. Une oreille reste levée.",
      needs: [{ kind: 'slain', ids: ['moor.roam0-1', 'moor.roam0-2', 'moor.roam0-3', 'moor.roam0-4'], label: "Chiens de bruyère abattus" }],
      reward: { gold: 54, xp: 20, item: 'tonic', count: 3 },
    },
    {
      id: 'moor.satchel', town: 'moor.wild', giver: 'moor.folk-tugdual', name: "La besace de Tugdual",
      offer: ["Tugdual est couvert de tourbe jusqu'aux coudes.", "J'ai laissé ma besace au fond des fosses, au sud. J'ai couru, je l'avoue. Les ombres couraient mieux.", "Rapportez-la-moi. Gardez ce qu'il y a dedans, c'est le sac que j'aime."],
      reminder: "La besace est au bout du sentier, tout au sud des fosses.",
      complete: ["Tugdual enfile la bretelle et se tient aussitôt plus droit.", "\"Vingt ans qu'elle me suit. On ne laisse pas une amie dans un trou.\""],
      after: "Tugdual parle à sa besace. Elle est très bien élevée.",
      needs: [{ kind: 'looted', id: 'moor.chest-cutter', label: "Besace retrouvée" }],
      reward: { gold: 52, xp: 20, item: 'moor.material', count: 2 },
    },
  ],
};
