// The dungeon of les Terrasses blondes: granaries worked by scales. Four weights of 1,
// 2, 4 and 8 sacks; a door opens when the hanging total is exactly its own.
const loads = (one, two, four, eight) => ({ set: { 'sac-1': one, 'sac-2': two, 'sac-4': four, 'sac-8': eight } });
const weight = (sacks, at) => ({ id: 'sac-' + sacks, kind: 'toggle', skin: 'weight', at, tint: [0.72, 0.6, 0.4], name: 'Le poids de ' + sacks + (sacks > 1 ? ' sacs' : ' sac'),
  text: [(sacks > 1 ? sacks + ' sacs descendent' : 'Un sac descend') + ' au bout de la corde. ' + (sacks > 1 ? 'Ils comptent' : 'Il compte') + ' dans la pesée.'], off: ['Le poids remonte. Il ne compte plus.'] });
export default {
  name: 'Les Silos du Régisseur', subtitle: 'Tout est compté, même vous',
  door: [86, 72], size: [100, 70], out: [94, 34], entry: [91, 34], exit: [70, 54],
  sign: { name: 'Le tableau des silos', text: ['"Entrées : 41 208 sacs. Sorties : 0."', 'Quelque chose, en dessous, grignote. Le bruit est régulier, et très gros.', 'Il faut être solide pour descendre là-dedans.'] },
  light: [2.3, 1.5, 0.6],
  rooms: [
    { name: 'Le Quai de chargement', shape: [82, 28, 15, 13] },
    { name: 'La Salle des pesées', shape: [36, 24, 36, 20] },
    { name: 'Le Silo aux cinq sacs', shape: [36, 4, 36, 12], floor: 'wheat' },
    { name: 'Le Bureau du peseur', shape: [6, 22, 20, 24] },
    { name: 'Le Fumoir', shape: [80, 7, 16, 14] },
    { name: 'La Sacherie', shape: [80, 48, 16, 13] },
    { name: 'Le Fond du silo', shape: [32, 52, 42, 16], floor: 'sand' },
  ],
  halls: [[72, 33, 10, 3], [52, 16, 4, 8], [26, 32, 10, 4], [52, 44, 4, 8], [88, 41, 3, 7], [88, 21, 3, 7]],
  floors: [{ color: 'wood', at: [[38, 29, 32, 4], [82, 28, 15, 2], [8, 24, 8, 6]] }, { color: 'wheat', at: [[34, 60, 9, 6], [63, 60, 9, 6]] }],
  runners: [[[95, 34], [40, 34]], [[53, 35], [53, 58]]],
  columns: [[38, 26], [68, 26], [38, 40], [68, 40], [46, 56], [58, 56]],
  monuments: [
    { model: 'barrel', wide: 1.1, tall: 1.1, at: [[83, 39], [84, 39], [37, 43], [70, 24], [81, 49], [82, 49], [94, 59], [95, 59], [81, 19], [7, 44], [8, 44]] },
    { model: 'crate', wide: 1.1, tall: 1, at: [[95, 29], [94, 29], [92, 49], [93, 49], [24, 23], [24, 24], [38, 5], [70, 5], [70, 14]] },
    { model: 'rockB', paint: 'wheat', wide: 3, tall: 1.6, blocks: [3, 2], at: [[42, 8], [64, 12], [58, 7], [36, 57], [68, 64]] },
  ],
  torches: [[83, 29], [96, 39], [37, 25], [70, 43], [37, 38], [48, 25], [59, 25], [37, 14], [70, 10], [7, 23], [24, 44], [7, 35], [81, 8], [94, 19], [81, 59], [94, 53], [33, 53], [72, 58], [33, 66], [50, 66]],

  devices: [
    weight(1, [42, 31]), weight(2, [48, 31]), weight(4, [60, 31]), weight(8, [66, 31]),
    { id: 'fumee', skin: 'brazier', weakens: true, at: [83, 17], name: 'Le fumoir à insectes', text: ['Une fumée âcre descend dans les conduits. En bas, le grignotement hésite.', 'Le Charançon-roi va tousser.'] },
  ],
  gates: [
    { id: 'porte-5', box: [52, 20, 4, 1], name: 'La porte des 5 sacs', when: loads(true, false, true, false), text: ['Un 5 est peint sur la grille.', 'Elle attend que cinq sacs, pas un de plus, pendent dans la Salle des pesées.'] },
    { id: 'porte-10', box: [31, 32, 1, 4], name: 'La porte des 10 sacs', when: loads(false, true, false, true), text: ['Un 10 est peint sur la grille.', 'Elle attend que dix sacs, pas un de plus, pendent dans la Salle des pesées.'] },
    { id: 'porte-3', box: [88, 24, 3, 1], name: 'La porte des 3 sacs', when: loads(true, true, false, false), text: ['Un 3 est peint sur la grille, tout petit.', 'Elle attend que trois sacs, pas un de plus, pendent dans la Salle des pesées.'] },
    { id: 'porte-fond', box: [52, 47, 4, 1], name: 'La porte sans nombre', when: loads(false, true, true, true), text: ['Le nombre a été gratté. On devine deux chiffres.', 'Le peseur, à l\'ouest, l\'a sûrement noté quelque part.'] },
  ],
  foes: [[77, 34, 0], [44, 36, 1], [63, 38, 0], [50, 11, 0, 1], [62, 9, 1, 1], [46, 13, 1], [12, 41, 1, 1], [22, 28, 0, 1], [86, 13, 1, 1], [86, 55, 0], [92, 56, 1, 1]],
  warden: { name: 'Le Peseur', at: [16, 34], pattern: ['attack', 'sunder', 'attack', 'heavy'], look: { human: { variant: 'guard', hood: false, colors: ['#e0b080', '#8a8070', '#7a5a34', '#e8d8a8', '#5a4a34', '#9a6a28', '#d8a850', '#ffe090'] }, tall: 3 },
    bestiary: ['Il pèse tout ce qui entre. Vous, il vous trouve léger.', 'Un coup sur deux est simple ; gardez au quatrième temps.', 'Feu'] },
  boss: { name: 'Le Charançon-roi', at: [53, 61], art: 'sentinel', pattern: ['attack', 'venom', 'sunder', 'heavy'], rage: ['heavy', 'venom', 'heavy', 'mend'],
    look: { body: 'weevil', tall: 2.9, tint: '#7a5a3a', glow: '#ffd24a', light: [1.8, 1.3, 0.4], emitter: 'spark' },
    bestiary: ['Quarante mille sacs gardés pour un hiver. L\'hiver est arrivé : il a six pattes.', 'Furieux, il se soigne tous les quatre temps ; enfumez-le avant de descendre.', 'Fumee'],
    fall: ['Le charançon se retourne, bat des pattes, et devient une montagne de bon grain.', 'Il y en a assez pour un village. Pour dix. Le compte n\'y est plus, et c\'est très bien.'] },
  prize: { slot: 'weapon', name: 'Fléau du dernier sac', text: 'Bat le grain, les insectes et les mauvaises idées.', trait: { woe: 0.13 } },
  chests: [
    { id: 'coffre-silo', at: [40, 13], name: 'Un sac trop lourd', loot: { elixir: 1 }, material: 3, gold: 50 },
    { id: 'coffre-peseur', at: [8, 26], name: 'La caisse du peseur', loot: { elixir: 1, tonic: 2 }, gold: 56 },
    { id: 'coffre-fumoir', at: [93, 9], name: 'Un jambon oublié', loot: { elixir: 1 }, gold: 48 },
    { id: 'coffre-sacs', at: [82, 58], name: 'Des sacs vides, sauf un', loot: { tonic: 3 }, gold: 40 },
  ],
  camps: [{ id: 'feu-sacs', at: [87, 58], name: 'Un feu loin des sacs', text: 'Vous surveillez les étincelles. Le grain aussi vous surveille.' }, { id: 'feu-pesee', at: [58, 41], name: 'Le brasero des peseurs', text: 'On y grille des épis. Trois minutes, pas une de plus.' }],
  signs: [
    { id: 'regle', at: [84, 32], name: 'La règle des pesées', text: ['"Quatre poids : 1, 2, 4 et 8 sacs. Baisse, il compte. Lève, il ne compte plus."', '"Chaque porte veut son nombre exact. Le Régisseur a horreur de l\'à-peu-près."'] },
    { id: 'carnet', at: [10, 31], name: 'Le carnet du peseur', text: ['"Il a fait gratter le nombre de la dernière porte. J\'ai protesté. Je le note ici :"', '"Prends la porte du nord, ajoute celle de l\'ouest, retire un sac. Le sac, c\'est pour moi."'] },
    { id: 'silo', at: [66, 7], name: 'Un mot dans le grain', text: ['"Réserve pour l\'hiver prochain."', 'Sous le mot, la même phrase, quarante fois, avec des dates.'] },
  ],
  quest: {
    giver: 'folk0', name: 'Le grain de l\'hiver prochain',
    offer: ['Basile arrête la pierre sur sa faux. Le silence est pire que le bruit.', '"Mon père a rempli ces silos. Quarante mille sacs. On lui avait dit : c\'est pour l\'hiver prochain. Il y a quarante ans."', '"Descendez par les Caves à grain. Trouvez l\'ordre écrit, chassez ce qui mange là-dedans, et venez me dire s\'il reste quelque chose."'],
    reminder: 'Les Silos du Régisseur s\'ouvrent dans les Caves à grain. L\'ordre est resté dans un silo.',
    needs: [{ read: 'silo', label: 'Ordre du Régisseur lu' }],
    prompt: 'Basile fait couler le grain entre ses doigts. "Il y en a pour dix villages. On en fait quoi ?"',
    options: [
      { value: 'eat', label: 'Du pain, ce soir', give: 'remede', line: 'Toute la ville mange. Il y a un discours, mais personne ne l\'écoute : le pain fait trop de bruit.' },
      { value: 'sow', label: 'Un champ, au printemps', give: 'matiere', line: 'Basile sème jusqu\'à la nuit. "L\'hiver prochain", dit-il, et pour une fois ça veut dire quelque chose.' },
      { value: 'share', label: 'Une route, avec des sacs au bord', give: 'or', line: 'Les sacs partent vers les autres villages. Des pièces reviennent, puis des lettres, puis des cousins.' },
    ],
    after: 'La faux de Basile a servi. Il vous montre l\'ébréchure comme une médaille.',
  },
  steps: [
    { until: { slain: ['warden'] }, text: 'Pendre exactement 10 sacs pour entrer chez le peseur, à l\'ouest.' },
    { until: { opened: 'porte-fond' }, text: 'Trouver le nombre de la dernière porte dans le carnet du peseur, et le pendre.' },
    { until: { slain: ['boss'] }, text: 'La porte du sud est ouverte. Vaincre le Charançon-roi.' },
  ],
};
