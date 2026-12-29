// The first dungeon of le Pays où l'on ne ment plus: a building whose walls let everything through.
// One draws the door curtains as the concierge likes them (`toggle`), answers two questions
// truthfully (`riddle`) and finds the one drinking glass that still has something to say (`seek`).
// In the back bedroom lies what the doctor wrote to the joiner, and what he did not read to his child.
const curtain = (id, at, name) => ({ id, kind: 'toggle', skin: 'doorcurtain', at, name, tint: [0.96, 0.62, 0.5],
  text: ["Vous tirez le rideau devant la porte. On entend un peu moins bien ce qui se dit derrière."],
  off: ["Vous l'ouvrez. Aussitôt tout le palier vous arrive aux oreilles."] });
const question = (id, at, name, options, answer, text, done) => ({ id, kind: 'riddle', skin: 'phrase', at, name, tint: [0.96, 0.9, 0.7], options, answer, text,
  done: [done], wrong: ["La voix pouffe : \"Vous ne le pensez pas.\" Et elle recommence depuis le début."] });
const glass = (id, at, name, found = false) => ({ id, kind: 'seek', group: 'verres', skin: 'wallglass', at, name, tint: [0.7, 0.86, 0.98], ...(found ? { found: true } : {}),
  text: ["Vous collez l'oreille au verre. Rien. Puis une petite voix, très loin : \"Elle rentre quand ?\""],
  wrong: ["Une dispute sur le prix du gaz. Très franche, très longue.", "Quelqu'un explique à quelqu'un qu'il ronfle.", "Une grand-mère donne son avis sur la coiffure de tout l'étage."] });

export default {
  name: "L'Immeuble aux murs minces", subtitle: "Tout s'entend, surtout le reste", walls: 'block', floor: 'wood',
  door: [155, 154], size: [104, 92], out: [52, 87], entry: [52, 84], exit: [43, 11],
  sign: { name: "Un immeuble aux cloisons fendues", text: ["\"ON VOUS ENTEND. ESSUYEZ VOS PIEDS.\"", "La plaque est signée : la concierge."] },
  tone: { wall: [150, 118, 96], rock: [116, 108, 112], paving: [204, 196, 186], wood: [170, 122, 80] }, light: [2.3, 2.0, 1.7],
  rooms: [
    { name: "La Cage d'escalier", shape: [42, 76, 20, 13], floor: 'paving' },
    { name: "Le Couloir des portes", shape: [22, 50, 60, 18], floor: 'wood' },
    { name: "La Loge de la concierge", shape: [88, 50, 14, 24], floor: 'cloth4' },
    { name: "La Buanderie commune", shape: [2, 50, 14, 24], floor: 'cloth2' },
    { name: "La Salle à manger", shape: [30, 26, 44, 16], floor: 'wood' },
    { name: "L'Appartement aux verres", shape: [2, 20, 22, 22], floor: 'cloth1' },
    { name: "La Chambre de Rose", shape: [82, 20, 20, 20], floor: 'plank' },
    { name: "Le Toit aux cheminées", shape: { round: [52, 11, 22, 10], even: true }, floor: 'cloth3' },
  ],
  halls: [[49, 66, 6, 12], [80, 56, 10, 6], [14, 56, 10, 6], [49, 40, 6, 12], [22, 30, 10, 6], [72, 30, 12, 6], [49, 18, 6, 10]],
  floors: [{ color: 'cloth3', at: [[30, 56, 44, 8]] }, { color: 'cloth4', at: [{ round: [52, 11, 12, 5], even: true }] }, { color: 'paving', at: [[36, 30, 32, 8]] }],
  columns: [[43, 79], [60, 79], [25, 52], [78, 52], [25, 66], [78, 66], [32, 28], [71, 28], [37, 9], [65, 9]],
  monuments: [
    { model: 'veiledmirror', wide: 2, tall: 2.8, even: true, at: [[97, 72], [91, 52], [100, 62], [43, 80], [75, 62], [29, 62]] },
    { model: 'applestall', blocks: [3, 1], wide: 3.2, tall: 2, even: true, at: [[65, 28], [35, 28], [8, 39], [18, 22]] },
    { model: 'mirrorstand', wide: 1.8, tall: 2.6, even: true, at: [[73, 52], [33, 52], [57, 80], [4, 72], [99, 38]] },
    { model: 'plainbench', blocks: [2, 1], wide: 2.4, tall: 1.2, even: true, at: [[5, 52], [12, 72], [84, 22], [62, 8]] },
    { model: 'noticeboard', wide: 2.2, tall: 3, even: true, at: [[78, 58], [25, 58], [59, 8], [42, 4]] },
  ],
  torches: [[60, 77], [42, 77], [23, 51], [80, 51], [23, 66], [80, 66], [100, 51], [89, 72], [14, 51], [3, 72], [72, 27], [31, 27], [72, 40], [31, 40], [22, 21], [3, 21], [100, 21], [83, 21], [65, 5], [37, 5], [65, 17], [37, 17]],

  devices: [
    curtain('rideaugauche', [34, 58], "La portière de gauche"),
    curtain('rideaumilieu', [52, 58], "La portière du milieu"),
    curtain('rideaudroite', [70, 58], "La portière de droite"),
    question('judasun', [97, 60], "Un judas : \"Comment vas-tu ?\"", ["\"Très bien, merci.\"", "Comment on va, pour de bon", "\"Et toi ?\", très vite"], 1,
      ["Un œil-de-bœuf cligne dans la porte de la loge : \"Que répond-on à qui demande comment l'on va ?\""], "\"Comment on va, pour de bon.\" Le judas se ferme, content."),
    question('judasdeux', [7, 60], "Une voix : \"Et quand on ne sait pas si ça ira ?\"", ["On dit qu'on ne sait pas, et on reste là", "On dit que ça ira", "On parle d'autre chose"], 0,
      ["Un tuyau du séchoir chuchote : \"Et quand on ne sait pas si ça ira ?\""], "\"On dit qu'on ne sait pas, et on reste là.\" Le tuyau se tait longtemps."),
    glass('verreun', [7, 38], "Un verre à eau contre le mur"),
    glass('verredeux', [19, 34], "Un verre à vin ébréché"),
    glass('verretrois', [20, 27], "Un petit verre à dents", true),
    glass('verrequatre', [7, 26], "Un bocal à cornichons"),
    { id: 'torchon', skin: 'birdcage', weakens: true, at: [97, 36], name: "La cage du perroquet", tint: [0.96, 0.86, 0.5], text: ["Vous jetez un torchon sur la cage vide. Sur le toit, quelque chose qui répétait tout s'interrompt au milieu d'un mot.", "Il a l'air d'avoir sommeil."] },
  ],
  gates: [
    { id: 'porte-salle', box: [49, 46, 6, 1], skin: 'softdoor', name: "La porte de la Salle à manger", when: { set: { rideaugauche: true, rideaumilieu: false, rideaudroite: true } }, text: ["\"ON NE DÎNE PAS AVEC LES PORTIÈRES N'IMPORTE COMMENT.\"", "Trois portières dans le couloir. La concierge a ses habitudes, et elle les a écrites."] },
    { id: 'porte-verres', box: [27, 30, 1, 6], skin: 'thread', name: "Un fil à linge tendu en travers", when: { done: ['judasun', 'judasdeux'] }, text: ["\"ON N'ENTRE PAS CHEZ LES GENS SANS AVOIR RÉPONDU FRANCHEMENT.\"", "Deux voix vous attendent, l'une à la Loge, l'autre à la Buanderie."] },
    { id: 'porte-chambre', box: [77, 30, 1, 6], skin: 'softdoor', name: "La porte de la Chambre", when: { done: ['verretrois'] }, text: ["\"ON NE RÉVEILLE PAS. ÉCOUTEZ D'ABORD.\"", "Il y a des verres partout, dans l'Appartement. Un seul a encore quelque chose à dire."] },
    { id: 'porte-buanderie', box: [19, 56, 1, 6], name: "La porte de la Buanderie", text: ["Une porte en planches, fermée à clef. À travers, on entend clairement quelqu'un se gratter.", "La clef est sûrement à la Loge."] },
    { id: 'porte-toit', box: [49, 22, 6, 1], skin: 'softdoor', name: "La trappe du Toit", when: { slain: ['warden'] }, text: ["\"TOIT INTERDIT AUX LOCATAIRES.\"", "La concierge est assise sur l'escalier, son cornet à la main. Elle ne laisse monter personne."] },
  ],
  key: { name: "Clef de la buanderie", text: "Une grosse clef avec une étiquette : NE PAS PERDRE. Elle précise : comme la dernière fois." },
  foes: [[46, 80, 0], [59, 83, 1], [73, 62, 0], [29, 54, 1, 1], [93, 60, 2], [97, 56, 0, 1], [9, 56, 3, 1], [8, 68, 1, 1], [41, 36, 2, 1], [61, 37, 3, 1], [13, 30, 2, 1], [15, 38, 1, 1], [93, 30, 3, 1], [89, 24, 2, 1]],
  warden: { name: "La Concierge qui répète tout", at: [51, 29], pattern: ['attack', 'candid', 'attack', 'heavy', 'sunder'], look: { body: 'concierge', tall: 2.9, tint: '#8a5470', glow: '#ffd8e8', light: [1.6, 1.2, 1.4], emitter: 'spark' },
    bestiary: ["Elle a un cornet à chaque oreille et ne sait rien garder pour elle. Elle le regrette, et le dit à tout le monde.", "Elle dit la vérité au deuxième temps, frappe lourd au quatrième et brise la garde au cinquième.", "Qu'on lui confie un jour quelque chose et qu'elle le garde"] },
  boss: { name: "Le Grand Rapporteur", at: [52, 8], art: 'colossus', pattern: ['attack', 'candid', 'attack', 'heavy', 'venom', 'sunder'], rage: ['heavy', 'candid', 'attack', 'gather', 'crush', 'attack'],
    look: { body: 'tattler', great: true, tall: 4.5, tint: '#3c9c6c', glow: '#e8ffd8', light: [1.3, 2.2, 1.6], emitter: 'spark' },
    bestiary: ["Un perroquet grand comme une cheminée. Il répète ce qu'on a dit la veille, avec la voix exacte, devant la personne exacte.", "Il dit la vérité au deuxième temps : soignez-vous avant, ou gardez. Il frappe lourd au quatrième et empoisonne au cinquième.", "Qu'on lui apprenne un seul mot gentil, et qu'il s'y tienne"],
    fall: ["Il perd une plume, puis deux, puis ouvre le bec pour répéter quelque chose, et le referme.", "Pour la première fois depuis six ans, il garde quelque chose pour lui."] },
  prize: { slot: 'weapon', name: "Marteau du commissaire-priseur", text: "Il n'a jamais adjugé qu'au juste prix. Il frappe une fois, et c'est dit.", trait: { attack: 0.08, opener: 0.12 } },
  chests: [
    { id: 'coffre-clef', key: true, at: [99, 70], name: "La boîte à clefs de la loge", loot: { elixir: 1 }, gold: 228 },
    { id: 'coffre-lessive', at: [5, 52], name: "Un panier à linge sale", loot: { elixir: 1 }, material: 3, gold: 242 },
    { id: 'coffre-caves', at: [59, 86], name: "Une caisse sous l'escalier", loot: { tonic: 3 }, gold: 206 },
  ],
  keepsakes: [{ id: 'peigne', at: [4, 24], name: "Un peigne en écaille", text: ["Un peigne d'écaille, avec encore quelques cheveux roux pris dedans.", "Sur le manche, au poinçon, trois petites lettres qui ne disent rien à personne."] }],
  camps: [{ id: 'feu-palier', at: [47, 86], name: "Un poêle au pied de l'escalier", text: "La concierge entretient le feu en disant que personne ne la remercie. C'est exact." }, { id: 'feu-salle', at: [45, 38], name: "La suspension de la salle à manger", text: "Une lampe basse au-dessus d'une table à trois couverts." }],
  signs: [
    { id: 'note-portieres', at: [45, 64], name: "Le règlement de la maison", text: ["\"La portière de GAUCHE et celle de DROITE restent tirées.\"", "\"Celle du MILIEU reste ouverte : la concierge doit bien voir quelque chose.\""] },
    { id: 'note-judas', at: [33, 38], name: "Un mot punaisé", text: ["\"Ici on répond franchement, ou on ne répond pas.\"", "Dessous : \"Depuis peu, on répond franchement.\""] },
    { id: 'lettre', at: [92, 26], name: "La lettre du docteur", text: ["Une lettre pliée en trois, lue et relue jusqu'à la trame.", "\"Monsieur, je ne peux pas vous dire qu'elle ira mieux. Elle n'ira pas mieux. Préparez l'enfant.\"", "En marge, au crayon de menuisier : \"Demain.\" Le mot est repassé plusieurs fois."] },
  ],
  quest: {
    giver: 'folk1', name: "Le peigne de Rose",
    offer: ["Armand s'arrête de raboter et reste le rabot en l'air.", "\"Il y avait son peigne, à l'appartement. Je n'ai pas pu y retourner depuis qu'on a déménagé.\"", "\"Si vous le trouvez, rapportez-le. Je ne sais pas encore ce que j'en ferai.\""],
    reminder: "L'Immeuble aux murs minces est au Marché aux quatre vérités, à l'est de la rivière. Le peigne est à l'Appartement aux verres.",
    needs: [{ take: 'peigne', label: "Peigne retrouvé" }],
    complete: ["Armand prend le peigne. Il regarde longtemps les cheveux roux, sans les enlever.", "\"Clémence a les mêmes, dit-il. Elle ne le sait pas, elle n'ose plus me demander.\"", "Il le pose sur l'établi, les dents en l'air. \"Ce soir, je le lui montrerai.\""],
    after: "Clémence s'attache les cheveux avec le peigne. Son père fait semblant de ne pas regarder, et le dit.",
  },
  steps: [
    { until: { opened: 'porte-salle' }, text: "Tirer les trois portières comme le règlement le dit, dans le Couloir." },
    { until: { opened: 'porte-verres' }, text: "Répondre franchement aux deux voix, à la Loge et à la Buanderie." },
    { until: { opened: 'porte-chambre' }, text: "Trouver le verre qui a encore quelque chose à dire, dans l'Appartement." },
    { until: { slain: ['warden'] }, text: "Lire la lettre dans la Chambre, et passer la Concierge." },
    { until: { slain: ['boss'] }, text: "Faire taire le Grand Rapporteur, sur le Toit." },
  ],
};
