// Les Monts de Fer: the whole region in one file. Pure data, no code.
// Every field is explained in docs/REGION_FORMAT.md. Check a change with
//   node tools/check-region.mjs peaks
import lair from '../lairs/peaks.mjs';

export default {
  lair,
  tale: 'La treizième lampe',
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
      { id: 'tale-hooks', at: [39, 69], name: 'Le porte-lampes de la Neuf', text: ['Douze crochets, à hauteur d\'épaule. Et un treizième, planté de travers, à hauteur de hanche.', 'Celui qui l\'a cloué s\'était mis à genoux.'] },
      { id: 'tale-basket', at: [22, 100], name: 'Un panier de relève', text: ['Douze gamelles de fer, grandes comme des casques. Et une tasse.', 'Au fond de la tasse, un morceau de sucre a collé. Les mineurs de la Neuf n\'avaient pas droit au sucre.'] },
      { id: 'tale-slate', at: [26, 45], name: 'Une ardoise sous le gel', text: ['Une ligne de P, tracés à la craie. Les premiers sont très mauvais. Les derniers aussi, mais ils sont plus grands.', 'Après le P, il y avait autre chose. Ce n\'est pas essuyé. C\'est parti.'] },
      { id: 'tale-mould', at: [79, 26], name: 'Un petit moule d\'argile', race: 'peaks.tale3', text: ['Un moule de cloche, pas plus haut qu\'un pain. L\'argile est encore souple.', 'Il est vide. Il attend quelque chose de très chaud.'],
        won: ['Le bronze coule d\'un trait, rouge, puis orange, puis plus rien. Vous avez encore les gants sur les mains quand l\'argile se met à craquer.', 'Une petite cloche refroidit dans la maison du sonneur. À l\'endroit du nom, le métal est resté lisse.'] },
      { id: 'tale-wall', at: [106, 76], name: 'Le mur de la Neuf', after: { slain: ['peaks.tale-echo'] }, text: ['Trois petits coups, poliment. Vous en rendez trois. Un silence. Puis la pierre, tout doucement, se met à tomber.', 'Ils sont douze, assis en rond, le dos vers l\'éboulement et les bras refermés. Le cuivre les a pris comme ça. Ils ne regardent pas la sortie. Ils regardent le milieu.', 'Au milieu, il y a une petite place vide et une lampe encore tiède. Dessus, un nom gravé au clou, tout de travers : PAULIN.', 'Rien ne tape plus. Quelqu\'un attendait qu\'on vienne le lire.'] },
      { id: 'stele-2', at: [113, 90], name: 'La pierre des rouleurs', text: ['Ici on comptait les wagons de cuivre.', 'Le dernier compte s\'arrête au milieu d\'un chiffre.'] },
    ],
    people: [
      { id: 'folk-brenn', at: [20, 87], name: 'Brenn, mineur', text: 'La montagne parle avec nos voix. Ne lui répondez pas.' },
      { id: 'folk-zelie', at: [40, 66], name: 'Zélie, lampiste', text: 'Attention où vous marchez. Je viens de les allumer.' },
      { id: 'folk-agathe', at: [25, 42], name: 'Agathe, chevrière', text: 'Mes bêtes connaissent les passes mieux que les cartes.' },
      { id: 'folk-lazare', at: [75, 75], name: 'Lazare, vieux fondeur', text: 'Le cuivre se souvient de la main qui l\'a coulé.' },
    ],
    // The voice of the ninth gallery, once somebody has asked for it.
    duels: [{ id: 'tale-echo', at: [104, 81], foe: 1, name: 'L\'Écho de la Neuf', level: 15, after: { asked: 'peaks.tale4' } }],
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

    // La treizième lampe. Somebody asked that a child be forgotten, and was heard.
    {
      id: 'peaks.tale1', tale: 1, share: 'tale', town: 'peaks.wild', giver: 'peaks.folk-zelie', name: 'Douze noms, treize lampes',
      offer: ['Zélie essuie une lampe de mineur, la pose dans la neige avec les autres, et recompte du doigt.',
        '"La galerie Neuf s\'est refermée il y a vingt ans. Ils étaient douze. J\'allume leurs lampes tous les soirs, pour qu\'ils sachent où c\'est, chez eux."',
        '"Douze hommes. Alors expliquez-moi pourquoi j\'en allume treize. Je sais compter, vous savez. J\'ai compté toute ma vie."'],
      reminder: 'Trois restes de l\'équipe de la Neuf : leur porte-lampes près du feu des mineurs, leur panier au sud du col, une ardoise chez la chevrière, au nord.',
      needs: [
        { kind: 'event', event: 'read:peaks.tale-hooks', label: 'Porte-lampes de la Neuf examiné' },
        { kind: 'event', event: 'read:peaks.tale-basket', label: 'Panier de relève examiné, au sud du col' },
        { kind: 'event', event: 'read:peaks.tale-slate', label: 'Ardoise examinée, au nord du col' },
      ],
      prompt: ['Vous racontez le crochet, la tasse, l\'ardoise. Zélie a arrêté de frotter.', '"Il y avait donc quelqu\'un. Qui ça ?"'],
      options: [
        { value: 'thief', label: 'Un voleur, qui mangeait leur pain', wrong: '"Un voleur à qui on cloue un crochet, et à qui on garde le sucre ?" Zélie secoue la tête. "Reparlez-moi quand vous y aurez repensé."' },
        { value: 'child', label: 'Un enfant', line: ['Zélie ne dit rien. Elle prend la treizième lampe, et elle la pose un peu plus bas que les autres. Sa main a fait ça toute seule.', '"On n\'avait pas le droit. Pas d\'enfant au fond, c\'était la seule règle." Elle regarde sa main. "Quelqu\'un l\'a fait descendre. Et quelqu\'un me l\'a pris une deuxième fois, là." Elle se touche le front.'], reward: { gold: 24, xp: 20, item: 'tonic', count: 1 } },
        { value: 'foreman', label: 'Un contremaître, à part des autres', wrong: '"Un contremaître qui apprend ses lettres, et qui accroche sa lampe à hauteur de hanche ?" Elle vous tend un chiffon. "Frottez, ça aide à penser."' },
      ],
      after: 'Zélie allume treize lampes. Elle ne recompte plus.',
    },
    {
      id: 'peaks.tale2', tale: 2, share: 'tale', requires: ['peaks.tale1'], town: 'peaks.wild', giver: 'peaks.folk-zelie', name: 'Quatre témoins',
      offer: ['"Ils sont quatre à avoir connu ce jour-là. Brenn, qui pioche au col. Agathe, avec ses chèvres. Runa, qui porte le cuivre en ville. Et Lazare, le fondeur, aux Galeries."',
        '"Je les aime tous les quatre. Je leur porte la soupe." Elle remet son foulard. "Il y en a un qui me ment depuis vingt ans. Faites-les parler, et écoutez bien ce qui ne va pas ensemble."'],
      reminder: 'Demander à Brenn, Agathe, Runa et Lazare ce qu\'ils faisaient le jour où la Neuf s\'est refermée.',
      hears: {
        'peaks.folk-brenn': ['"Ce jour-là ? J\'étais de repos, avec un doigt cassé. J\'ai vu la cage remonter, un peu avant que ça tombe. Un seul homme dedans."', '"De loin, je n\'ai pas vu sa figure. Il avait de gros gants de cuir, jusqu\'aux coudes. On ne pioche pas avec ça."'],
        'peaks.folk-agathe': ['"Il neigeait à ne plus voir les cornes. La passe était fermée depuis la veille, et elle l\'est restée quatre jours."', '"Personne n\'est monté, personne n\'est descendu. Je le sais bien : j\'ai dormi avec les chèvres."'],
        'peaks.town.folk0': ['"C\'est moi qui portais les gamelles à la Neuf. Douze gamelles." Runa ouvre et referme la main. "Douze. Et ma main dit qu\'il y avait autre chose, de petit, que je tenais à part."', '"J\'étais au puits quand ça a grondé. J\'ai crié les noms. Il m\'en manquait un, et je ne savais pas lequel."'],
        'peaks.folk-lazare': ['Lazare range ses outils dans le mauvais ordre. "Le jour de la Neuf ? Je n\'étais pas là. J\'étais à la foire, en bas, dans la vallée."', '"Je suis remonté le soir même, par la passe. On m\'a tout raconté. Une bien belle foire." Il n\'ajoute rien.'],
      },
      needs: [
        { kind: 'event', event: 'hear:peaks.tale2:peaks.folk-brenn', label: 'Brenn entendu, au col' },
        { kind: 'event', event: 'hear:peaks.tale2:peaks.folk-agathe', label: 'Agathe entendue, au nord du col' },
        { kind: 'event', event: 'hear:peaks.tale2:peaks.town.folk0', label: 'Runa entendue, à Forgehaute' },
        { kind: 'event', event: 'hear:peaks.tale2:peaks.folk-lazare', label: 'Lazare entendu, aux Galeries de cuivre' },
      ],
      prompt: ['Zélie a posé son chiffon. "Quatre histoires. Laquelle ne tient pas debout ?"'],
      options: [
        { value: 'brenn', label: 'Brenn, avec son doigt cassé', wrong: '"Brenn ? C\'est moi qui lui ai mis l\'attelle." Zélie soupire. "Non. Cherchez deux histoires qui se marchent dessus."' },
        { value: 'agathe', label: 'Agathe, avec sa neige', wrong: '"La neige de cette année-là, mes genoux s\'en souviennent. Elle est vraie." Zélie réfléchit. "Alors, à qui est-ce qu\'elle fait du tort, cette neige ?"' },
        { value: 'runa', label: 'Runa, qui ne sait plus compter', wrong: '"Runa ne ment pas. Elle a un trou, au même endroit que moi." Zélie montre son front. "Ce n\'est pas la même chose, un trou et un mensonge."' },
        { value: 'lazare', label: 'Lazare, avec sa foire', line: ['"La passe était fermée." Zélie le dit très lentement. "Il n\'a pas pu descendre à la foire. Il n\'a pas pu en remonter. Il était là."', '"Les gants. C\'étaient des gants de fondeur." Elle prend une lampe, puis la repose. "Allez-y, vous. Moi, si j\'y vais, je vais lui porter sa soupe et je n\'oserai rien demander."'], reward: { gold: 28, xp: 20, item: 'tonic', count: 2 } },
      ],
      after: 'Zélie regarde du côté des Galeries. La soupe est prête. Elle ne l\'a pas portée.',
    },
    {
      id: 'peaks.tale3', tale: 3, share: 'tale', requires: ['peaks.tale2'], town: 'peaks.wild', giver: 'peaks.folk-lazare', name: 'Tant que le bronze coule',
      offer: ['Vous dites : "La passe était fermée." Lazare s\'assoit sur son creuset, comme si on venait de lui rendre quelque chose de lourd.',
        '"Il voulait voir le fond. J\'ai dit : une fois. Après, j\'ai oublié ma pince, et je suis remonté la chercher. Tout seul. Dix minutes."',
        '"Quand j\'ai vu sa mère courir au puits, j\'ai pensé : pourvu qu\'elle ne le sache jamais. Il y avait une flaque. Quelqu\'un m\'a répondu, dedans. Très poliment. Il a dit : donnez-le-moi, alors."',
        '"Le lendemain, elle chantait. Il ne lui manquait personne. Et moi, je ne peux plus dire son nom. J\'ouvre la bouche, et il n\'y a rien. Mais je peux lui faire sa cloche. Le moule est prêt, chez le sonneur. Mes jambes, non."'],
      reminder: 'Prendre le creuset chez Lazare, et courir jusqu\'au moule : la maison du sonneur, à la Cloche fendue, au nord. Un combat ne refroidit pas le bronze, un détour si.',
      race: { steps: 84, label: 'Prendre le creuset et courir', text: ['Lazare verse. Le bronze tourne dans le creuset, blanc à force d\'être chaud.', '"Le chemin du nord, puis la maison du sonneur. S\'il devient rouge sombre, revenez, j\'en ferai d\'autre. J\'ai du bronze pour toute la vie."'] },
      needs: [{ kind: 'event', event: 'race:peaks.tale3', label: 'Bronze versé dans le moule du sonneur' }],
      complete: ['Lazare écoute, la tête penchée. D\'ici, on n\'entend rien. Il hoche la tête quand même.', '"Je n\'ai pas gravé le nom. Vous avez vu. J\'ai tenu le burin une heure." Il vous montre la pointe : elle est usée.'],
      after: 'Lazare aligne ses traits sur l\'ardoise. Il s\'arrête à treize.',
      reward: { gold: 32, xp: 20, item: 'peaks.material', count: 3 },
    },
    {
      id: 'peaks.tale4', tale: 4, share: 'tale', requires: ['peaks.tale3'], town: 'peaks.wild', giver: 'peaks.folk-lazare', name: 'Trois coups, poliment',
      offer: ['"Il y a autre chose. Au puits sans fond, on a tiré la corde, une fois. Trois coups. Tout le monde a eu peur, et l\'on est tous remontés."',
        '"C\'est comme ça qu\'il frappait à ma porte. Trois petits coups, et il attendait qu\'on lui dise d\'entrer. Je suis le seul à le savoir, et je n\'ai rien dit."',
        '"La montagne a pris une voix, là-dedans. Elle s\'en sert. Faites-la taire, et allez voir derrière. Sur sa lampe, il y a son nom. Je l\'ai regardé le graver."'],
      reminder: 'Dans les ruines des Galeries, à l\'est du chevalement, quelque chose parle avec la voix de la Neuf. Le mur est juste derrière.',
      needs: [
        { kind: 'defeated', id: 'peaks.tale-echo', label: 'Écho de la Neuf réduit au silence' },
        { kind: 'event', event: 'read:peaks.tale-wall', label: 'Mur de la Neuf ouvert' },
      ],
      complete: ['Vous dites comment ils étaient assis. Tous les douze, en rond, et le dos vers la pierre.', 'Lazare pleure sans se cacher, avec un drôle de bruit, comme un soufflet qu\'on rouvre. "Il n\'était pas tout seul", dit-il. "Il n\'a pas été tout seul."', '"Vous avez lu son nom. Vous pouvez le dire, vous. Alors c\'est à vous de voir. Elle est mieux sans, peut-être. C\'est ce que je me répète. Tous les soirs, à l\'heure des lampes."'],
      after: 'Lazare a mis sa veste propre. Il la remet tous les matins, au cas où.',
      reward: { gold: 36, xp: 20, item: 'elixir', count: 1 },
    },
    {
      id: 'peaks.tale5', tale: 5, share: 'tale', requires: ['peaks.tale4'], town: 'peaks.wild', giver: 'peaks.folk-zelie', name: 'Rendre le nom',
      offer: ['Zélie voit votre figure, et elle s\'assoit.', '"Vous l\'avez. Non, attendez. Ne dites rien."', '"Je dors bien, vous savez. Je chante en frottant mes lampes. Si vous me le rendez, je ne chanterai plus pareil." Elle souffle sur ses doigts. "Dites-moi d\'abord : à ma place, vous voudriez ?"'],
      reminder: 'Zélie attend votre réponse, près du feu des mineurs.',
      needs: [],
      prompt: ['Treize lampes. Le vent se couche, comme pour écouter.'],
      options: [
        { value: 'name', label: 'Lui dire : "Paulin."', line: ['Elle ne crie pas. Elle dit le nom une fois, pour voir. Puis elle met ses deux mains devant sa bouche, et elle rit, et ce n\'est pas vraiment un rire.', '"Il lui manquait les dents de devant. Il sifflait en parlant. Il voulait un sucre pour chaque lettre." Elle parle jusqu\'au matin. Vous restez.', 'À l\'aube, elle éteint douze lampes. Elle vous met la dernière dans la main. "Moi, maintenant, je sais où il est."'],
          after: 'Zélie raconte Paulin à un mineur qui passait. Elle en est aux dents de devant. Elle ne chante plus pareil. Elle chante mieux.', reward: { gold: 40, xp: 20, item: 'treizieme', count: 1 } },
        { value: 'keep', label: 'Lui dire qu\'il n\'était pas seul, et garder le nom', line: ['Vous lui dites les douze, en rond, et les bras refermés. Vous ne dites pas le nom.', '"Alors on l\'a bien tenu." Elle hoche la tête longtemps. "C\'est tout ce que je voulais savoir. Le reste, gardez-le-moi. Pas comme l\'autre, dans la flaque. Gardez-le pour me le rendre."', 'Elle vous donne la treizième lampe. "Passez me la montrer, de temps en temps. Un soir, je vous demanderai."'],
          after: 'Zélie regarde la lampe que vous portez. "Pas ce soir", dit-elle. "Mais bientôt, je crois."', reward: { gold: 40, xp: 20, item: 'treizieme', count: 1 } },
        { value: 'lazare', label: 'Dire que c\'est à Lazare de le lui dire', line: ['Vous redescendez aux Galeries, et vous soufflez un nom à l\'oreille d\'un vieil homme. Il le répète. Cette fois, ça sort.', 'Il remonte, son chapeau dans les mains. Il parle longtemps. Elle le gifle. Le bruit fait le tour de la montagne. Puis elle pousse les lampes, et elle lui fait une place sur le banc.', 'Au matin, ils y sont encore. Elle a posé la treizième lampe sur votre sac, sans vous réveiller.'],
          after: 'Zélie et Lazare ne se parlent pas beaucoup. Mais il y a deux bols de soupe sur le banc, et une tasse avec un sucre.', reward: { gold: 40, xp: 20, item: 'treizieme', count: 1 } },
      ],
      echo: {
        'peaks.folk-lazare': { name: ['"Elle est venue. Elle m\'a dit : il sifflait en parlant, tu te souviens ? Et j\'ai dit oui. C\'est tout ce qu\'on s\'est dit."'], keep: ['"Vous ne lui avez pas dit." Lazare baisse la tête. "Alors on est deux à le porter. C\'est moins lourd. C\'est quand même lourd."'], lazare: ['Lazare a encore la joue rouge. "Vingt ans que je l\'attendais, celle-là", dit-il. Il a l\'air plus jeune.'] },
        'peaks.folk-brenn': { name: ['"J\'ai recloué le petit crochet, au porte-lampes. Bien droit, cette fois."'], keep: ['"Il y a treize noms à sonner, maintenant, et un qu\'on ne dit pas. On fait une pause. Ça s\'entend très bien."'], lazare: ['"On l\'a entendue jusqu\'au col, la gifle. Deux chariots se sont arrêtés."'] },
        'peaks.town.folk0': { name: ['"Une tasse !" Runa a ouvert la main en grand. "C\'était une tasse, que je tenais à part. Avec un sucre."'], keep: ['Runa porte ses deux seaux, et referme trois doigts sur rien, à part. "Je ne sais pas quoi, mais je ne le renverserai pas."'], lazare: ['"Lazare est venu me demander un sucre. Il n\'en prend jamais." Runa sourit. "Je lui en ai donné deux."'] },
        'peaks.town.folk1': { name: ['"Doran a sonné treize fois. Paulin, c\'est le plus joli. C\'est une petite cloche, on dirait qu\'elle court."'], keep: ['"Doran a sonné douze fois, et une fois tout doucement. Il a dit que celle-là, on la prête."'], lazare: ['"Lazare est monté graver le nom lui-même. C\'est de travers. Doran a dit que c\'était exactement comme il fallait."'] },
      },
    },
  ],
};
