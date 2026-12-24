// L'Ile maudite: the doorstep of Kovak. It never rains there, nothing falls.
export default {
  id: 'cursed', name: 'L\'Île maudite', subtitle: 'Entrez, ne touchez à rien', level: 79, size: [110, 78],
  land: [[56, 40, 42, 30], [18, 46, 12, 8]],
  ground: ['ash', 'slate'], shore: 'slate', beach: 0.08,
  patches: [{ ground: 'flagstone', at: [[56, 26, 16, 8]] }],
  pools: [{ at: [[34, 24, 6, 4], [80, 26, 6, 4], [56, 58, 9, 4]] }],
  look: {
    sunless: true,
    biome: { grass: [84, 78, 104], moss: [78, 74, 102], soil: [74, 68, 92], rock: [98, 92, 126], wall: [122, 114, 150], paving: [112, 106, 140], path: [140, 130, 154], water: [20, 18, 44], crystal: [180, 150, 255], glow: [200, 170, 255], metal: [170, 150, 190], wood: [92, 76, 92], leaf: [110, 90, 140],
      trees: ['dead'], far: ['rock', 'dead', 'crystal', 'dead'], scatter: [['rubble', 0.014], ['crystal', 0.006], ['tuft', 0.01]], air: 'still', mist: 0.55 },
    foes: [{ body: 'scribble', tall: 2.2, tint: '#3a2a5a', glow: '#d0b0ff' }, { model: 'bat', tall: 1.8, tint: '#a080ff' }],
  },
  dock: [6, 47], landing: [3, 0],
  camp: { at: [26, 47], name: 'Le feu du passeur', text: 'Le passeur l\'a allumé, puis s\'est rassis dans la barque. "Il ne fait pas de fumée", remarque-t-il. "Rien ne monte, ici."' },
  ways: [
    { width: 1.3, points: [[7, 47], [28, 46], [44, 44], [56, 38], [56, 24]] },
    { width: 1, points: [[56, 38], [72, 44], [84, 42]] }, { width: 1, points: [[44, 44], [42, 56], [40, 60]] },
  ],
  foes: [
    { name: 'Reflet sans maître', pattern: ['attack', 'erase', 'heavy'], at: [[40, 42, 0], [62, 34, 1], [74, 46, 1], [44, 56, 2]], bestiary: ['Quelqu\'un s\'est penché une fois, puis n\'est jamais repassé. Le reflet attend toujours qu\'on lui dise quoi faire.', 'Il imite et rature ; frappez simplement.', 'Lumiere'] },
    { name: 'Souvenir perdu', pattern: ['drain', 'attack', 'bind'], at: [[48, 34, 0], [66, 42, 1], [82, 38, 2]], bestiary: ['Un bout de dimanche, sans personne autour. Il cherche de qui il est.', 'Il coud vos techniques au troisième temps.', 'Lame'] },
  ],
  monuments: [
    { model: 'manor', blocks: [15, 5], wide: 19, tall: 9, even: true, at: [[56, 15]] },
    { model: 'lookingglass', blocks: [2, 1], wide: 2.4, tall: 3.4, even: true, at: [[46, 30], [66, 30], [40, 34], [72, 34], [34, 40], [78, 48], [48, 50], [64, 50]] },
    { model: 'lamp', wide: 1, tall: 2.8, even: true, at: [[53, 32], [59, 32], [53, 26], [59, 26], [32, 44], [48, 40]] },
    { model: 'dead', wide: 4, tall: 5, at: [[30, 54], [84, 50], [72, 60], [26, 38]] },
  ],
  growth: { kinds: ['dead', 'rock'], thickets: 0.1, lone: 0.035 },
  chests: [{ id: 'chest-gift', at: [85, 43], name: 'Un cadeau jamais ouvert', loot: { elixir: 3 }, gold: 600 }, { id: 'chest-umbrella', at: [39, 61], name: 'Un porte-parapluies', loot: { elixir: 2 }, gold: 420 }],
  signs: [
    { id: 'sign-rules', at: [59, 29], name: 'Le règlement de la maison', text: ['"1. On n\'emporte rien. 2. On ne réveille personne. 3. On peut rester autant qu\'on veut."', '"4. On doit rester autant qu\'on veut." Le quatrième est d\'une encre plus fraîche.'] },
    { id: 'stele', at: [30, 43], name: 'La pierre d\'Alban, septième Veilleur', text: ['"Moi, Alban, je suis resté à Clairval, près du puits. Mon fils s\'appelait Lou. Il aimait les beignets, les flaques, et qu\'on recommence."', '"J\'ai demandé une nuit de plus. Je n\'ai pas demandé à qui."', '"Je suis venu jusqu\'ici pour reprendre ma phrase. Il m\'a offert du thé. Il a mes yeux. Je n\'ai pas pu."'] },
  ],
  folk: [
    { id: 'folk-aurele', at: [50, 28], name: 'Aurèle, visiteur égaré', art: 'bard', text: ['"Je venais juste reprendre un parapluie. On m\'a dit : prenez votre temps. Je l\'ai pris. Je ne sais plus où je l\'ai mis."', '"Il y a vingt-quatre salles. À la dernière, il y a un puits. Personne n\'a jamais visité jusque-là. Les gens s\'arrêtent toujours à la leur."'] },
  ],
  doors: [{ id: 'court', at: [56, 21], name: 'La Cour de Kovak', to: 'court.h1', arrive: [0, 0] }],
  lights: [[56, 24], [50, 24], [62, 24]],
};
