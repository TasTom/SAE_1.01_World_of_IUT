// Les Monts de Fer: the whole region in one file. Pure data, no code.
// Every field is explained in docs/REGION_FORMAT.md. Check a change with
//   node tools/check-region.mjs peaks
import lair from '../lairs/peaks.mjs';

export default {
  lair,
  story: { id: 'peaks', name: 'Les Monts de Fer', town: 'Forgehaute', theme: 'mountain', rank: 2, keeperArt: 'doran',
    places: ['Le Col des enclumes', 'La Cloche fendue', 'Les Galeries de cuivre', 'Le Cœur de la montagne'],
    keeper: 'Doran, dernier sonneur', main: 'Le silence sous la montagne', material: 'Minerai de cuivre rouge', relic: 'Battant de bronze',
    weapon: 'Marteau des sonneurs', armor: 'Cuirasse de cuivre', boss: 'Le Colosse sourd', foes: ['Araignée des filons', 'Mineur pétrifié'],
    intro: 'Les cloches maintenaient la montagne endormie. Depuis leur silence, les mineurs entendent leurs propres voix appeler derrière les murs.',
    clue: 'La cloche fendue ne supporte ni la force ni le silence. Son seul son juste est celui d\'une frappe légère.',
    question: 'Comment faire chanter la cloche sans la briser ?', options: ['Un coup léger au bord', 'Trois coups violents au centre', 'La remplir de minerai'], answer: 0,
    lore: ['Chaque cloche portait le nom d\'un mineur disparu. On sonnait pour rappeler les vivants.', 'Le colosse fut bâti pour creuser. Ses maîtres lui ordonnèrent ensuite de sceller les hommes avec le minerai.'],
    stranger: 'Une apprentie forgeronne', dilemma: 'Son maître veut fondre la dernière cloche pour produire des armes. Elle espère la sauver.',
    choices: ['Préserver la cloche', 'Forger des outils avec son bronze'], aftermath: ['Une cloche chante à nouveau au-dessus de Forgehaute.', 'De nouvelles bêches permettent de rouvrir les jardins en terrasse.'],
    relief: 'Une fête des forges emplit les terrasses de pain chaud et de chansons.' },

  zone: {
    since: 5,
    size: [150, 110],
    // The way up from Forgehaute arrives low in the west.
    entry: [3, 84],

    parts: [
      { name: 'Le Cœur de la montagne', levels: '15 à 16', box: [104, 0, 46, 62], ground: ['stonefloor', 'ash'],
        was: 'keep', arrive: [112, 30], growth: { kinds: ['rock', 'rock', 'dead'], thickets: 0.2, lone: 0.02 } },
      { name: 'Les Galeries de cuivre', levels: '14 à 15', box: [68, 62, 82, 48], ground: ['ash', 'rockfloor'],
        was: 'crypt', arrive: [72, 78], growth: { kinds: ['rock', 'rock', 'dead'], thickets: 0.32, lone: 0.03 } },
      { name: 'La Cloche fendue', levels: '14 à 15', box: [40, 0, 64, 62], ground: ['rockfloor', 'stonefloor'],
        was: 'shrine', arrive: [56, 46], growth: { kinds: ['pine', 'rock', 'pine'], thickets: 0.28, lone: 0.02 } },
      { name: 'Le Col des enclumes', levels: '13 à 14', ground: ['rockfloor', 'moss'],
        was: 'wild', arrive: [3, 84], growth: { kinds: ['pine', 'pine', 'rock'], thickets: 0.34, lone: 0.035 } },
    ],

    // Cliffs of boulders. Ways cut their passes through them.
    ridges: [
      // The wall around the heart of the mountain: the portcullis is the only way in.
      { width: 2.5, points: [[105, 1], [105, 62], [149, 62]] },
      { width: 2, points: [[36, 1], [38, 24], [40, 42], [33, 62], [20, 68], [1, 66]] },
      { width: 2, points: [[68, 62], [86, 60], [104, 62]] },
      { width: 2, points: [[68, 64], [66, 88], [70, 108]] },
      { width: 1.5, points: [[1, 108], [40, 106], [70, 108]] },
    ],

    // A torrent cuts the middle of the land; tarns sleep in the hollows.
    ponds: [[20, 30, 5], [90, 16, 4], [134, 96, 5]],
    channels: [{ width: 1.6, points: [[50, 108], [54, 88], [46, 70], [52, 54], [44, 30], [47, 2]] }],
    pools: [{ box: [4, 4, 28, 56], share: 0.1 }, { box: [72, 92, 74, 14], share: 0.12 }],

    ways: [
      { width: 1.4, points: [[1, 84], [14, 84], [26, 76], [34, 66], [44, 58], [56, 46], [70, 36], [74, 24]] },
      { width: 1.4, points: [[70, 36], [88, 34], [98, 30], [112, 30], [122, 30], [132, 30]] },
      { width: 0.9, points: [[26, 76], [18, 60], [22, 44], [14, 24]] },
      { width: 0.9, points: [[14, 84], [18, 98], [32, 100]] },
      { width: 0.9, points: [[56, 46], [62, 66], [72, 78], [84, 82], [100, 79], [112, 86], [122, 86], [134, 80]] },
      { width: 0.9, points: [[100, 79], [104, 94], [118, 100]] },
      { width: 0.9, points: [[74, 24], [84, 22]] },
      { width: 0.9, points: [[132, 30], [134, 16]] },
      { width: 0.9, points: [[122, 30], [124, 48], [138, 52]] },
    ],

    walls: [
      { box: [64, 15, 19, 15], gaps: [[73, 29, 3, 1], [82, 21, 1, 3]] },
      { box: [92, 73, 17, 11], floor: 'flagstone', gaps: [[92, 80, 1, 3]] },
      { box: [116, 80, 15, 13], floor: 'flagstone', gaps: [[120, 80, 4, 1]] },
      { box: [118, 14, 25, 33], floor: 'flagstone' },
    ],

    clearings: [[56, 46, 5], [98, 31, 6], [74, 24, 6], [134, 30, 7], [16, 82, 5], [72, 78, 4]],

    places: {
      relic: [32, 100], resources: [[14, 25], [85, 22], [118, 100]], lore: [[67, 27], [122, 86]],
      puzzle: [74, 23], stranger: [53, 43], supplies: [135, 79], foes: [[22, 58], [84, 83]], boss: [134, 30],
    },

    creatures: [
      { foe: 0, glyph: 'shade', at: [[16, 80, 13], [21, 46, 13], [30, 90, 14], [62, 34, 14], [90, 33, 15], [87, 82, 15], [112, 87, 15], [121, 48, 16]] },
      { foe: 1, glyph: 'shade', at: [[33, 68, 13], [78, 36, 14], [72, 80, 14], [108, 96, 15], [134, 17, 16], [126, 50, 16]] },
    ],

    camps: [
      { id: 'camp-miners', at: [37, 66], name: 'Le feu des mineurs' },
      { id: 'camp-portcullis', at: [97, 34], name: 'Le feu de la herse' },
    ],
    chests: [
      { id: 'chest-cart', at: [14, 98], name: 'Un chariot renversé', loot: { tonic: 2 }, gold: 8 },
      { id: 'chest-bellhouse', at: [78, 18], name: 'La cassette du sonneur', loot: { tonic: 1 }, gold: 10 },
      { id: 'chest-heart', at: [138, 52], name: 'Le coffre des bâtisseurs', loot: { elixir: 1 }, gold: 12 },
    ],
    signs: [
      { id: 'sign-pass', at: [10, 87], name: 'La borne du col', text: ['Au nord-est : la cloche, puis la herse.', 'Au-delà du torrent, au sud : les galeries.'] },
      { id: 'sign-fork', at: [59, 49], name: 'Le poteau du pont', text: ['Au nord : la Cloche fendue.', 'Au sud-est : les Galeries de cuivre.'] },
      { id: 'sign-heart', at: [99, 27], name: 'La plaque de bronze', text: ['Le Cœur de la montagne ne s\'ouvre qu\'au son juste.', 'La cloche, à l\'ouest, lève la herse.'] },
      { id: 'stele-1', at: [66, 20], name: 'La pierre des sonneurs', text: ['Chaque coup de cloche portait le nom d\'un mineur.', 'La liste est longue et la dernière ligne est vide.'] },
      { id: 'stele-2', at: [113, 90], name: 'La pierre des rouleurs', text: ['Ici on comptait les wagons de cuivre.', 'Le dernier compte s\'arrête au milieu d\'un chiffre.'] },
    ],
    people: [
      { id: 'folk-brenn', at: [20, 87], name: 'Brenn, mineur', text: 'La montagne parle avec nos voix. Ne lui répondez pas.' },
      { id: 'folk-agathe', at: [25, 42], name: 'Agathe, chevrière', text: 'Mes bêtes connaissent les passes mieux que les cartes.' },
      { id: 'folk-lazare', at: [75, 75], name: 'Lazare, vieux fondeur', text: 'Le cuivre se souvient de la main qui l\'a coulé.' },
    ],
    lights: [[116, 24], [116, 38], [144, 24], [144, 38], [92, 70], [132, 80]],

    barrier: { id: 'portcullis', x: 105, from: 18, to: 42, name: 'La herse de bronze', text: ['La herse est baissée. Derrière, la montagne cogne lentement.', 'La Cloche fendue, à l\'ouest, la commande.'] },
  },

  errands: [
    {
      id: 'peaks.webs', town: 'peaks.wild', giver: 'peaks.folk-brenn', name: 'Les toiles de cuivre',
      offer: ['Brenn frotte une toile verte accrochée à sa manche.', 'Trois araignées ont filé en travers du col, et une au bord du torrent.', 'Tant qu\'elles tissent, aucun chariot ne descend.'],
      reminder: 'Trois araignées rôdent dans le Col des enclumes.',
      complete: ['Brenn décroche un dernier fil et le roule autour de son doigt.', '"Les chariots descendront demain. Tenez, pour vos plaies."'],
      after: 'Brenn graisse l\'essieu d\'un chariot en sifflant.',
      needs: [{ kind: 'slain', ids: ['peaks.roam0-1', 'peaks.roam0-2', 'peaks.roam0-3'], label: 'Araignées du col abattues' }],
      reward: { gold: 22, xp: 20, item: 'tonic', count: 2 },
    },
    {
      id: 'peaks.cart', town: 'peaks.wild', giver: 'peaks.folk-agathe', name: 'Le chariot d\'Agathe',
      offer: ['Agathe compte ses chèvres deux fois.', 'Mon chariot a versé au bas du col, avec le sel pour l\'hiver.', 'Allez voir ce qu\'il en reste.'],
      reminder: 'Le chariot est au bout du chemin, tout au sud-ouest.',
      complete: ['"Le sel est perdu ? Au moins on sait." Elle soupire.', 'Elle vous glisse quelques pièces nouées dans un chiffon.'],
      after: 'Agathe siffle, et toutes les chèvres lèvent la tête.',
      needs: [{ kind: 'looted', id: 'peaks.chest-cart', label: 'Chariot retrouvé' }],
      reward: { gold: 20, xp: 20 },
    },
    {
      id: 'peaks.stones', town: 'peaks.wild', giver: 'peaks.folk-lazare', name: 'Les comptes de la montagne',
      offer: ['Lazare tient une ardoise couverte de traits.', 'Deux pierres gravées donnent le compte des disparus et des wagons.', 'Lisez-les. Je veux savoir qui manque.'],
      reminder: 'Une pierre près de la cloche, une dans les galeries.',
      complete: ['Lazare trace deux traits, puis un troisième qu\'il efface.', '"Merci. Je sais maintenant quel nom sonner."'],
      after: 'Lazare murmure des noms en alignant ses traits.',
      needs: [
        { kind: 'event', event: 'read:peaks.stele-1', label: 'Pierre des sonneurs lue' },
        { kind: 'event', event: 'read:peaks.stele-2', label: 'Pierre des rouleurs lue' },
      ],
      reward: { gold: 26, xp: 20 },
    },
  ],
};
