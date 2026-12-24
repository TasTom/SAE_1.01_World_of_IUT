// The dungeon of les Hautes-Landes: a barrow with one fire for three hearths.
// Lighting one puts out the two others, and each hearth holds its own doors open.
export default {
  name: 'Le Tertre aux trois foyers', subtitle: 'Un seul feu, trois places', walls: 'rock', floor: 'rockfloor',
  door: [143, 18], size: [98, 74], out: [48, 68], entry: [48, 65], exit: [90, 30],
  sign: { name: 'La pierre du tertre', text: ['"Ici dort un roi. Il a froid. Ne le réveillez pas pour si peu."', 'L\'herbe ne pousse pas devant l\'entrée, mais elle est chaude.', 'Les bergers contournent la colline depuis toujours.'] },
  light: [2, 1.2, 0.5],
  rooms: [
    { name: 'Le Seuil', shape: { round: [48, 65, 10, 6] } },
    { name: 'La Chambre commune', shape: { round: [48, 38, 14, 10] } },
    { name: 'La Chambre des troupeaux', shape: { round: [14, 40, 11, 9] } },
    { name: 'La Niche aux offrandes', shape: { round: [15, 13, 10, 7] } },
    { name: 'La Chambre du vent', shape: { round: [48, 12, 13, 8] } },
    { name: 'La Chambre des épées', shape: { round: [80, 62, 11, 7] } },
    { name: 'La Salle du roi', shape: { round: [81, 34, 14, 13] } },
  ],
  halls: [
    { width: 2, points: [[48, 62], [48, 46]] }, { width: 1, points: [[36, 38], [24, 40]] }, { width: 1, points: [[14, 33], [14, 18]] }, { width: 1, points: [[23, 13], [37, 12]] },
    { width: 1, points: [[48, 18], [48, 30]] }, { width: 1, points: [[60, 37], [70, 35]] }, { width: 1, points: [[56, 44], [62, 54], [72, 61]] },
  ],
  monuments: [
    { model: 'rockA', paint: 'rock', wide: 1.6, tall: 2.8, ring: { at: [81, 34], radius: 11, count: 12 } },
    { model: 'pillar', paint: 'rock', wide: 1, tall: 2.6, at: [[41, 32], [55, 32], [41, 44], [54, 45], [42, 8], [54, 8], [42, 16], [55, 16]] },
    { model: 'rib', paint: 'bone', wide: 1.8, tall: 1.8, at: [[8, 37], [20, 45], [8, 44], [11, 9], [20, 16]] },
    { model: 'crystal', paint: 'metal', wide: 0.5, tall: 1.8, at: [[74, 58], [77, 57], [84, 58], [87, 61], [75, 66], [85, 66]] },
  ],
  torches: [[41, 62], [55, 62], [45, 53], [51, 53], [38, 35], [58, 36], [7, 41], [19, 34], [8, 12], [22, 9], [39, 12], [57, 12], [72, 63], [88, 64], [72, 42], [90, 42], [72, 27]],

  devices: [
    { id: 'foyer-a', kind: 'flame', group: 'foyers', skin: 'hearth', at: [48, 37], name: 'Le foyer commun', tint: [1, 0.55, 0.18], already: ['Le feu est déjà ici. Il ronronne.'], text: ['Le feu arrive d\'un coup, comme un chien qu\'on appelle.', 'Les portes gravées d\'un cercle s\'ouvrent. Partout ailleurs, il fait froid.'] },
    { id: 'foyer-b', kind: 'flame', group: 'foyers', skin: 'hearth', at: [12, 40], name: 'Le foyer des troupeaux', tint: [1, 0.75, 0.25], already: ['Le feu est déjà ici, couché en rond.'], text: ['Le feu quitte la grande salle et vient s\'installer ici.', 'Les portes gravées d\'une corne s\'ouvrent. Celles du cercle se ferment.'] },
    { id: 'foyer-c', kind: 'flame', group: 'foyers', skin: 'hearth', at: [48, 10], name: 'Le foyer du vent', tint: [0.6, 0.85, 1], already: ['Le feu est déjà ici. Il penche un peu.'], text: ['Le feu monte, bleu, couché par un vent qui ne vient de nulle part.', 'Les portes gravées d\'une vague s\'ouvrent.'] },
    { id: 'epees', skin: 'brazier', weakens: true, at: [82, 60], name: 'Le brasero des épées', text: ['Vous y jetez une poignée de bruyère. Les épées du roi se couvrent de rouille.', 'Il se battra avec ce qui lui reste.'] },
  ],
  gates: [
    { id: 'cercle-ouest', box: [29, 37, 1, 5], skin: 'slab', name: 'La porte au cercle', when: { set: { 'foyer-a': true } }, text: ['Un cercle est gravé dans la pierre, froid.', 'Elle s\'ouvre quand le feu est au foyer commun.'] },
    { id: 'cercle-sud', box: [61, 50, 5, 1], skin: 'slab', name: 'La porte au cercle', when: { set: { 'foyer-a': true } }, text: ['Un cercle est gravé dans la pierre, froid.', 'Elle s\'ouvre quand le feu est au foyer commun.'] },
    { id: 'corne', box: [12, 26, 5, 1], skin: 'slab', name: 'La porte à la corne', when: { set: { 'foyer-b': true } }, text: ['Une corne de bélier est gravée dans la pierre.', 'Elle s\'ouvre quand le feu est chez les troupeaux.'] },
    { id: 'vague-nord', box: [46, 25, 5, 1], skin: 'slab', name: 'La porte à la vague', when: { set: { 'foyer-c': true } }, text: ['Une vague est gravée dans la pierre, ou peut-être le vent.', 'Elle s\'ouvre quand le feu est dans la chambre du vent.'] },
    { id: 'vague-roi', box: [64, 33, 1, 7], skin: 'slab', name: 'La porte du roi', when: { set: { 'foyer-c': true } }, text: ['La vague est couronnée. Derrière, quelqu\'un ronfle.', 'Elle s\'ouvre quand le feu est dans la chambre du vent.'] },
  ],
  foes: [[48, 54, 0], [41, 39, 1], [56, 40, 0], [18, 43, 0], [14, 30, 1, 1], [18, 11, 1, 1], [30, 13, 0, 1], [43, 13, 1, 1], [76, 63, 0, 1], [85, 63, 1, 1]],
  warden: { name: 'Le Chien du tertre', at: [53, 12], pattern: ['attack', 'attack', 'heavy', 'drain'], look: { model: 'wolf', tall: 2.5, tint: '#c8b890', wears: ['spines'], glow: '#f0e0c0' },
    bestiary: ['On l\'a enterré avec son maître. Il a trouvé ça normal. Il l\'est moins, maintenant.', 'Deux morsures, un coup lourd ; gardez au troisième temps, attaquez au quatrième.', 'Feu'] },
  boss: { name: 'Le Roi du tertre', at: [81, 32], art: 'sentinel', pattern: ['attack', 'heavy', 'drain', 'attack', 'sunder'], rage: ['heavy', 'drain', 'heavy', 'sunder'],
    look: { model: 'skeleton', tall: 3.9, tint: '#c8b48c', wears: ['crown'], glow: '#ffc860', light: [1.8, 1, 0.4] },
    bestiary: ['On l\'a couché sur son or, loin du feu. Il aurait préféré l\'inverse.', 'Le coup lourd arrive tôt ; rouillez ses épées avant d\'entrer.', 'Feu'],
    fall: ['Le roi baisse son épée et tend les mains vers la chambre voisine.', '"Vous l\'avez rallumé. Merci. C\'est tout ce que je demandais." Il s\'assoit près du feu.'] },
  prize: { slot: 'armor', name: 'Manteau du roi frileux', text: 'Triple épaisseur. Il savait de quoi il parlait.', trait: { calm: 0.3 } },
  chests: [
    { id: 'coffre-offrandes', at: [9, 15], name: 'Les offrandes des bergers', loot: { elixir: 1 }, material: 3, gold: 46 },
    { id: 'coffre-epees', at: [89, 62], name: 'Le rang des écuyers', loot: { elixir: 1 }, gold: 52 },
    { id: 'coffre-vent', at: [38, 14], name: 'Un sac qui siffle', loot: { tonic: 3 }, gold: 36 },
  ],
  camps: [{ id: 'feu-seuil', at: [43, 67], name: 'Un feu de voyageur', text: 'Celui-là, vous l\'avez apporté. Il ne bougera pas.' }, { id: 'feu-offrande', at: [20, 12], name: 'La veilleuse des bergers', text: 'Un peu de suif, une mèche. Quelqu\'un vient encore la remplir.' }],
  signs: [
    { id: 'dalle', at: [44, 63], name: 'La dalle du seuil', text: ['"Il n\'y a qu\'un feu dans le tertre. Où il est, les portes s\'ouvrent."', '"Le cercle, la corne, la vague."', '"Le roi est derrière la vague."'] },
    { id: 'conseil', at: [19, 36], name: 'Un bâton gravé', text: ['"Bouge le feu, et regarde ce qui se ferme derrière toi."', '"Ne t\'inquiète pas. Il y a toujours une autre porte."'] },
  ],
  quest: {
    giver: 'folk1', name: 'Une couverture pour le roi',
    offer: ['Iselle roule une pelote qui s\'enfuit toute seule. Vous la rattrapez.', '"Sous le Cercle des vents, il y a un roi qui grelotte. On l\'entend, l\'hiver. Personne ne dort."', '"Je lui ferais bien une couverture. Il me faut le vent que les bergers ont laissé là-bas, dans un sac, et un roi qui ne frappe plus."'],
    reminder: 'Le tertre est au Cercle des vents, au nord-est des Landes. Le sac siffle, vous l\'entendrez.',
    needs: [{ take: 'coffre-vent', label: 'Sac de vent rapporté' }],
    complete: ['Iselle ouvre le sac d\'un doigt, file ce qui en sort, et tricote toute la nuit.', 'Au matin, la couverture pèse à peu près autant qu\'un soupir. Elle est très chaude.', 'On la dépose devant le tertre. Le lendemain, elle n\'y est plus, et tout le monde a dormi.'],
    after: 'Iselle tricote des chaussettes. De très grandes chaussettes. Vous ne demandez pas pour qui.',
  },
  steps: [
    { until: { slain: ['warden'] }, text: 'Un seul feu pour trois foyers : le déplacer, du cercle à la corne, puis à la vague.' },
    { until: { set: { 'foyer-c': true } }, text: 'Allumer le foyer du vent, au nord, pour ouvrir la porte du roi.' },
    { until: { slain: ['boss'] }, text: 'La porte du roi est ouverte, à l\'est. Vaincre le Roi du tertre.' },
  ],
};
