// The first dungeon of le Pays où rien ne casse: the great hatchery where the country keeps its
// eggs warm. One carries each nest what it asks for (`fill` and `pour`), answers for the chick
// (`riddle`), and finds the only egg that is still warm (`seek`). Under the hen lies the note the
// father wrote that night.
const source = (id, at, name, holds, tint, text) => ({ id, kind: 'fill', group: 'chaleur', skin: 'floursack', at, name, holds, tint, text: [text],
  already: [`Vous tenez déjà ${holds}. Une chose chaude à la fois : on a deux mains, pas six.`] });
const nest = (id, wants, at, name, text, wrong) => ({ id, kind: 'pour', wants, skin: 'nest', at, name, tint: [0.98, 0.86, 0.56], text: [text], wrong: [wrong],
  empty: ["Le nid est tiède à peine. La poule vous regarde les mains vides."], already: ["Ce nid est bien. La poule dedans a fermé les yeux."] });
const chick = (id, at, name, options, answer, text, done) => ({ id, kind: 'riddle', skin: 'phrase', at, name, tint: [0.96, 0.9, 0.7], options, answer, text,
  done: [done], wrong: ["La coquille reste muette. Ce n'était pas cela."] });
const egg = (id, at, name, found = false) => ({ id, kind: 'seek', group: 'oeufs', skin: 'egg', at, name, tint: [0.96, 0.92, 0.78], ...(found ? { found: true } : {}),
  text: ["Vous posez la joue contre la coquille. Il y fait chaud, et quelque chose tape, très doucement, de l'autre côté."],
  wrong: ["La coquille est tiède, sans plus. Personne ne répond.", "Un œuf peint à la main, pour faire croire à la poule. Elle n'est pas dupe.", "Il est lourd et froid comme un galet."] });

export default {
  name: "La Grande Couveuse", subtitle: "On garde au chaud, à tout hasard", walls: 'block', floor: 'wood',
  door: [84, 154], size: [104, 92], out: [52, 87], entry: [52, 84], exit: [60, 11],
  sign: { name: "Une grande porte doublée de paille", text: ["\"GRANDE COUVEUSE. Entrez à pas de loup. Ne rien réveiller, sauf ce qui doit l'être.\"", "Dessous, un thermomètre peint : il indique huit ans."] },
  tone: { wall: [202, 160, 108], rock: [140, 106, 80], paving: [224, 204, 164], wood: [152, 108, 66] }, light: [2.6, 1.9, 1.1],
  rooms: [
    { name: "Le Couloir des coquetiers", shape: [42, 76, 20, 13], floor: 'cloth3' },
    { name: "La Salle des nids", shape: [22, 50, 60, 18], floor: 'wood' },
    { name: "La Grange à paille", shape: [2, 50, 14, 24], floor: 'cloth1' },
    { name: "Le Cellier aux briques", shape: [88, 50, 14, 24], floor: 'cloth4' },
    { name: "La Salle de la chaleur", shape: [30, 26, 44, 16], floor: 'paving' },
    { name: "La Pouponnière des œufs", shape: [80, 20, 22, 22], floor: 'cloth2' },
    { name: "Le Poulailler des réveils", shape: [2, 20, 20, 20], floor: 'moss' },
    { name: "Le Grand Nid", shape: { round: [52, 11, 22, 10], even: true }, floor: 'cloth1' },
  ],
  halls: [[49, 66, 6, 12], [14, 56, 10, 6], [80, 56, 10, 6], [49, 40, 6, 12], [72, 30, 10, 6], [20, 30, 12, 6], [49, 18, 6, 10]],
  floors: [{ color: 'cloth1', at: [[30, 56, 44, 8]] }, { color: 'cloth3', at: [{ round: [52, 11, 12, 5], even: true }] }, { color: 'wood', at: [[36, 30, 32, 8]] }],
  columns: [[60, 79], [43, 79], [78, 52], [25, 52], [78, 66], [25, 66], [71, 28], [32, 28], [66, 9], [38, 9]],
  monuments: [
    { model: 'bales', blocks: [3, 1], wide: 3.6, tall: 2.6, even: true, at: [[6, 72], [12, 52], [3, 62], [60, 80], [28, 62], [74, 62]] },
    { model: 'incubator', blocks: [3, 1], wide: 3.8, tall: 2.6, even: true, at: [[36, 28], [66, 28], [93, 39], [83, 22]] },
    { model: 'eggstall', blocks: [2, 1], wide: 2.8, tall: 2.2, even: true, at: [[30, 52], [70, 52], [46, 80], [99, 72], [4, 38]] },
    { model: 'nutpile', blocks: [2, 1], wide: 2.4, tall: 2, even: true, at: [[97, 52], [90, 72], [18, 22], [40, 8]] },
    { model: 'paddedtree', wide: 2.2, tall: 3.4, even: true, at: [[25, 58], [78, 58], [44, 8], [61, 4]] },
  ],
  torches: [[43, 77], [61, 77], [80, 51], [23, 51], [80, 66], [23, 66], [3, 51], [14, 72], [89, 51], [100, 72], [31, 27], [72, 27], [31, 40], [72, 40], [81, 21], [100, 21], [3, 21], [20, 21], [38, 5], [66, 5], [38, 17], [66, 17]],

  devices: [
    source('paille', [8, 66], "Une botte de paille sèche", "une botte de paille", [0.96, 0.82, 0.42], "Vous prenez la paille à pleins bras. Elle sent l'été d'avant."),
    source('brique', [96, 64], "Une brique sortie du four", "une brique chaude", [0.9, 0.46, 0.32], "Vous roulez la brique dans un torchon. Elle vous chauffe jusqu'aux coudes."),
    source('edredon', [46, 86], "Un édredon plié sur un tabouret", "un édredon", [0.9, 0.9, 0.96], "Vous chargez l'édredon sur l'épaule. Quelqu'un y a dormi longtemps."),
    nest('nidun', 'paille', [34, 58], "Le nid de la poule rousse", "La poule rousse tasse la paille en tournant trois fois, et se rassied avec un soupir.", "Elle repousse la chose du bec. Elle veut de quoi faire son lit."),
    nest('niddeux', 'brique', [52, 58], "Le nid de l'oie", "L'oie s'assoit contre la brique et ferme les yeux pour la première fois depuis longtemps.", "L'oie siffle. Elle a froid au ventre."),
    nest('nidtrois', 'edredon', [70, 58], "Le nid de la cane", "La cane disparaît sous l'édredon. On entend un petit bruit content.", "La cane secoue la tête. Elle a froid sur le dos."),
    chick('devineun', [40, 32], "Une coquille qui pose une question : \"Qui doit casser le premier ?\"", ["La poule", "Le poussin, de l'intérieur", "Le fermier, avec une cuillère"], 1,
      ["Une coquille posée sur un coussin. Une écriture de craie : \"Qui doit casser le premier ?\""], "\"Le poussin, de l'intérieur.\" La coquille frémit, et la craie s'efface."),
    chick('devinedeux', [64, 32], "Une autre coquille : \"Que faire d'un poussin qui a peur de sortir ?\"", ["Casser pour lui", "Le recouvrir d'un autre édredon", "Attendre à côté, et parler doucement"], 2,
      ["Une coquille toute lisse. La question est écrite en petit : \"Que faire d'un poussin qui a peur de sortir ?\""], "\"Attendre à côté, et parler doucement.\" Au loin, une porte se décolle."),
    egg('oeufun', [84, 34], "Un œuf sous une cloche de verre"),
    egg('oeufdeux', [96, 26], "Un œuf peint en bleu"),
    egg('oeuftrois', [83, 27], "Un œuf au creux d'un bonnet", true),
    egg('oeufquatre', [96, 38], "Un œuf posé sur une balance"),
    { id: 'reveil', skin: 'shopbell', weakens: true, at: [6, 36], name: "Le réveil du coq", tint: [0.96, 0.86, 0.56], text: ["Vous arrêtez le réveil. Huit ans qu'il sonne l'aube dans une pièce sans fenêtre.", "Quelque part, une très vieille poule peut enfin s'assoupir à moitié."] },
  ],
  gates: [
    { id: 'porte-chaleur', box: [49, 46, 6, 1], skin: 'softdoor', name: "La porte de la Salle de la chaleur", when: { done: ['nidun', 'niddeux', 'nidtrois'] }, text: ["\"ON N'ENTRE PAS TANT QU'UN NID A FROID.\"", "Trois nids dans la salle, chacun avec ses goûts."] },
    { id: 'porte-pouponniere', box: [76, 30, 1, 6], skin: 'thread', name: "Une ficelle à clochettes", when: { done: ['devineun', 'devinedeux'] }, text: ["\"POUPONNIÈRE. Réservée à qui sait attendre.\"", "Deux coquilles posent des questions, dans la salle de la chaleur."] },
    { id: 'porte-poulailler', box: [26, 30, 1, 6], skin: 'softdoor', name: "La porte du Poulailler", when: { done: ['oeuftrois'] }, text: ["\"ON ENTRE QUAND ON A TROUVÉ CELUI QUI EST ENCORE CHAUD.\"", "Des œufs, à la Pouponnière. Un seul répond."] },
    { id: 'porte-cellier', box: [84, 56, 1, 6], name: "La porte du Cellier aux briques", text: ["Une porte de fer, chaude au toucher, fermée à clef.", "La clef des briques traîne sûrement dans la paille."] },
    { id: 'porte-grandnid', box: [49, 22, 6, 1], skin: 'softdoor', name: "La porte du Grand Nid", when: { slain: ['warden'] }, text: ["\"CHUT. ELLE COUVE.\"", "Le gardien des coquetiers est là, un doigt sur les lèvres."] },
  ],
  key: { name: "Clef des briques", text: "Une petite clef tiède, pleine de brins de paille." },
  foes: [[57, 80, 0], [44, 83, 1], [30, 62, 0], [74, 54, 1, 1], [10, 60, 2], [6, 56, 0, 1], [94, 56, 3, 1], [95, 68, 1, 1], [62, 36, 2, 1], [42, 37, 3, 1], [90, 30, 2, 1], [88, 38, 1, 1], [10, 30, 3, 1], [14, 24, 2, 1]],
  warden: { name: "Le Gardien des coquetiers", at: [52, 29], pattern: ['attack', 'harden', 'attack', 'heavy', 'sunder'], look: { body: 'hatcher', tall: 2.9, tint: '#b08858', glow: '#ffe0b0', light: [1.5, 1.2, 0.9], emitter: 'spark' },
    bestiary: ["Il range les coquetiers vides par rangées de cent. Aucun n'a servi depuis huit ans. Il les astique quand même.", "Il durcit au deuxième temps, frappe lourd au quatrième et brise la garde au cinquième.", "Un coup de petite cuillère, bien placé"] },
  boss: { name: "La Poule de huit ans", at: [52, 8], art: 'colossus', pattern: ['attack', 'harden', 'attack', 'heavy', 'mend', 'sunder'], rage: ['heavy', 'harden', 'attack', 'gather', 'crush', 'attack'],
    look: { body: 'broodhen', great: true, tall: 4.4, tint: '#c87848', glow: '#ffd8a8', light: [2.1, 1.5, 1], emitter: 'spark' },
    bestiary: ["Elle couve les mêmes œufs depuis huit ans, sans se lever. Elle a oublié à quoi ressemble un poussin, pas qu'elle en attend un.", "Elle durcit au deuxième temps : gardez vos techniques pour ce tour-là. Elle frappe lourd au quatrième et se répare au cinquième.", "Qu'on lui dise qu'elle peut se lever"],
    fall: ["Elle se lève, très raide, et regarde sous elle comme si elle l'avait oublié.", "Puis elle pousse les œufs vers vous, l'un après l'autre, et va boire."] },
  prize: { slot: 'weapon', name: "Diamant de vitrier", text: "Il ne coupe plus le verre depuis huit ans. Il se souvient très bien comment.", trait: { opener: 0.15, attack: 0.07 } },
  chests: [
    { id: 'coffre-clef', key: true, at: [4, 70], name: "Une mangeoire sous la paille", loot: { elixir: 1 }, gold: 204 },
    { id: 'coffre-briques', at: [98, 52], name: "Une caisse de briques tièdes", loot: { elixir: 1 }, material: 3, gold: 218 },
    { id: 'coffre-coquetiers', at: [44, 86], name: "Un tiroir de coquetiers d'argent", loot: { tonic: 3 }, gold: 182 },
  ],
  keepsakes: [{ id: 'coquille', at: [99, 24], name: "Une coquille en deux moitiés", text: ["La coquille d'un poussin d'avant, gardée dans un mouchoir.", "Au crayon, à l'intérieur : \"Mon premier. Il a cassé tout seul. J'ai failli l'aider.\""] }],
  camps: [{ id: 'feu-coquetiers', at: [56, 86], name: "Un poêle à couveuses", text: "Il ronfle tout bas. Des chaussettes y sèchent en rond." }, { id: 'feu-chaleur', at: [58, 38], name: "La grande lampe chauffante", text: "Elle n'a pas été éteinte une seule fois. On y a mis un abat-jour, par gentillesse." }],
  signs: [
    { id: 'note-nids', at: [58, 64], name: "Le mot de la fermière, sur une poutre", text: ["\"LA ROUSSE veut sa paille. L'OIE veut du chaud sous le ventre.\"", "\"LA CANE ne veut rien sous elle : couvrez-la.\""] },
    { id: 'note-oeufs', at: [86, 22], name: "Une ardoise de pouponnière", text: ["\"Un seul bouge encore. Les autres dorment pour de bon.\"", "\"Posez la joue. Ne frappez pas : on ne sait plus ce que ça ferait.\""] },
    { id: 'billet', at: [11, 26], name: "Un billet glissé sous la paille", text: ["Une page de cahier, pliée en huit, d'une écriture d'homme qui tremble.", "\"Lucien. Si tu remontes dans le noyer, je serai dessous. Avec les bras.\"", "\"Je te le dirai demain.\" La page n'a jamais été dépliée."] },
  ],
  quest: {
    giver: 'folk1', name: "La première coquille",
    offer: ["Mauricette essuie ses mains à son tablier, longtemps.", "\"Mon tout premier poussin, j'ai gardé sa coquille. Elle est à la Grande Couveuse, avec les affaires qu'on n'ose plus sortir.\"", "\"Rapportez-la-moi. Je voudrais me rappeler à quoi ça ressemble, une chose qui s'est ouverte.\""],
    reminder: "La Grande Couveuse est au Marché des œufs, à l'ouest de la rivière. La coquille est dans la Pouponnière.",
    needs: [{ take: 'coquille', label: "Coquille retrouvée" }],
    complete: ["Mauricette ouvre le mouchoir. Les deux moitiés tiennent dans sa paume.", "Elle essaie de les remettre ensemble. Elles ne joignent plus tout à fait, et elle sourit.", "\"Voilà\", dit-elle. \"C'est ça. Ça ne se recolle pas, et c'est bien.\""],
    after: "La coquille est sur la cheminée de Mauricette, sous un verre retourné.",
  },
  steps: [
    { until: { opened: 'porte-chaleur' }, text: "Porter à chacun des trois nids ce qu'il demande, dans la Salle des nids." },
    { until: { opened: 'porte-pouponniere' }, text: "Répondre aux deux coquilles, dans la Salle de la chaleur." },
    { until: { opened: 'porte-poulailler' }, text: "Trouver l'œuf encore chaud, à la Pouponnière." },
    { until: { slain: ['warden'] }, text: "Lire le billet au Poulailler, et passer le gardien des coquetiers." },
    { until: { slain: ['boss'] }, text: "Faire se lever la Poule de huit ans, au Grand Nid." },
  ],
};
