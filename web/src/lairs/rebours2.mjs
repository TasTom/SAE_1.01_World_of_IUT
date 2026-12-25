// The second dungeon of le Pays à reculons: the kitchen where the quarrel took place. Its
// corridors will only let in whoever turns their back on them (`backward`: one goes the other
// way), and the quarrel is unsaid from its end to its beginning.
const said = (id, step, at, name, tint, text) => ({ id, kind: 'order', step, group: 'dispute', skin: 'phrase', at, name, tint, text, wrong: ["Vous reprenez la phrase. Celle d'après, qui n'est pas encore reprise, se retrouve toute seule, et tout repart de plus belle.", "On ne reprend pas une dispute par le milieu. Il faut commencer par la dernière chose qui a été dite, et remonter."] });
const pinch = (id, at, name, holds, skin, tint, text) => ({ id, kind: 'fill', group: 'pincees', skin, at, name, holds, tint, text, already: [`Vous tenez déjà ${holds}, entre deux doigts. Vous n'osez plus vous gratter.`] });
const bowl = (id, wants, at, name, tint, text, wrong, empty) => ({ id, kind: 'pour', wants, skin: 'mixbowl', at, name, tint, text, wrong, empty, already: ["La pincée est dedans. On ne la voit plus. C'est cela, une pincée."] });
export default {
  part: 'lair2',
  name: "La Cuisine du dimanche", subtitle: "On n'y entre qu'en lui tournant le dos", walls: 'wood', floor: 'plank',
  door: [199, 148], size: [108, 90], out: [54, 85], entry: [54, 82], exit: [61, 17],
  sign: { name: "La porte de derrière, chez Suzette", text: ["Elle est peinte en bleu. Il y a un clou, avec deux casquettes d'enfant. Le paillasson est posé à l'envers.", "Quand vous avancez, le couloir recule. Quand vous vous retournez pour partir, il se rapproche, tout doucement, comme quelqu'un qui n'aime pas que l'on s'en aille fâché."] },
  tone: { wall: [186, 150, 126], rock: [140, 112, 104], paving: [230, 214, 190], wood: [182, 128, 88] }, light: [2.4, 1.8, 1.2],
  rooms: [
    { name: "Le Perron de derrière", shape: [44, 76, 20, 11], floor: 'cloth1' },
    { name: "La Cuisine", shape: [32, 42, 44, 19], floor: 'cloth3' },
    { name: "Le Cellier", shape: [5, 40, 20, 24], floor: 'stonefloor' },
    { name: "La Buanderie", shape: [83, 40, 20, 24], floor: 'cloth1' },
    { name: "Le Salon des dimanches", shape: [8, 8, 24, 22], floor: 'cloth4' },
    { name: "La Chambre des garçons", shape: [76, 8, 24, 22], floor: 'cloth1' },
    { name: "Le Vestibule", shape: { round: [54, 18, 15, 10], even: true }, floor: 'cloth2' },
  ],
  halls: [[51, 60, 6, 17], [24, 50, 9, 6], [75, 50, 9, 6], [17, 29, 6, 12], [86, 29, 6, 12], [51, 26, 6, 17]],
  floors: [{ color: 'china', at: [[40, 47, 28, 10]] }, { color: 'cloth3', at: [{ round: [54, 17, 8, 5], even: true }, [12, 14, 16, 10]] }, { color: 'cloth3', at: [[82, 14, 12, 9]] }],
  // Where one only gets by turning one's back. The kitchen forgives once the quarrel is unsaid.
  backward: { color: 'cloth4', at: [{ box: [51, 62, 6, 13], until: { done: ['sel1'] } }, { box: [25, 50, 6, 6], until: { done: ['sel1'] } }, { box: [77, 50, 6, 6], until: { done: ['sel1'] } }, { box: [86, 31, 6, 8] }, { box: [17, 31, 6, 8] }, { box: [51, 33, 6, 8] }] },
  columns: [[46, 78], [60, 78], [34, 44], [72, 44], [34, 57], [72, 57]],
  monuments: [
    { model: 'kitchentable', blocks: [4, 2], wide: 5, tall: 2.6, even: true, at: [[54, 51], [20, 19]] },
    { model: 'breadoven', blocks: [4, 3], wide: 5, tall: 4.6, even: true, at: [[46, 44], [62, 44]] },
    { model: 'loafrack', blocks: [3, 1], wide: 3.4, tall: 3, even: true, at: [[8, 41], [15, 41], [21, 63], [12, 9], [27, 9]] },
    { model: 'floursacks', blocks: [2, 1], wide: 2.8, tall: 2, even: true, at: [[8, 50], [22, 46], [12, 63], [44, 59], [66, 59]] },
    { model: 'boybed', blocks: [2, 3], wide: 3, tall: 2.6, even: true, at: [[80, 11], [95, 11]] },
    { model: 'laundry', blocks: [4, 1], wide: 5, tall: 3, even: true, at: [[90, 44], [97, 52], [89, 60]] },
    { model: 'bootheap', blocks: [2, 1], wide: 2.6, tall: 1.8, even: true, at: [[62, 77], [45, 13], [98, 26]] },
    { model: 'bench', wide: 2.2, tall: 1.1, blocks: [2, 1], at: [[12, 27], [28, 27]] },
  ],
  torches: [[46, 81], [62, 81], [51, 68], [56, 68], [40, 43], [68, 43], [37, 52], [70, 52], [54, 59], [7, 46], [22, 56], [7, 58], [85, 46], [101, 58], [85, 58], [101, 46], [10, 20], [30, 20], [20, 10], [78, 20], [98, 18], [88, 10], [42, 18], [66, 18], [48, 25], [60, 25], [54, 36], [20, 35], [89, 35]],

  passages: [
    { id: 'buffet', at: [30, 12], to: [38, 57], skin: 'closet', name: "Le fond d'un buffet", tint: [1, 0.8, 0.5], text: "Petits, ils passaient par là pour voler des biscuits. Vous débouchez dans la cuisine, entre deux boîtes en fer. On a grignoté le coin de la porte." },
    { id: 'lingere', at: [78, 27], to: [69, 57], skin: 'closet', name: "La trappe à linge", tint: [0.7, 0.86, 1], text: "Vous tombez dans un panier de draps propres. Quelqu'un avait prévu que l'on tomberait. Cela devait arriver souvent." },
  ],
  devices: [
    said('prefere', 0, [38, 47], "Une phrase, en l'air : \"Elle t'a toujours préféré.\"", [0.94, 0.42, 0.44], ["Elle est encore toute chaude. Vous la prenez par un bout, et vous la rentrez, mot après mot, comme une corde.", "C'était presque la fin. Après celle-là, il n'y en a plus eu qu'une. Elle n'est pas ici : elle est sortie avec lui."]),
    said('trois', 1, [8, 60], "Une phrase, derrière les pots : \"Et qui se lève à trois heures ?\"", [0.96, 0.66, 0.38], ["Elle s'était cachée au cellier. Elle avait un peu honte : ils se levaient à trois heures tous les deux.", "Vous la reprenez. Elle a un goût de café froid."]),
    said('ecoutes', 2, [99, 61], "Une phrase, pendue au fil : \"Du sucre ! Tu n'écoutes jamais !\"", [0.6, 0.78, 0.98], ["On l'a dite en tordant un torchon. Elle a séché comme cela, avec tous les plis.", "Vous la décrochez, vous la pliez en quatre. Repassée, elle disait seulement : \"Écoute-moi.\""]),
    said('sel1', 3, [70, 47], "Une phrase toute simple : \"C'est du sel.\"", [0.98, 0.9, 0.62], ["Celle-là, vous la tenez un moment. Il n'y a rien dedans. Pas une épine. Elle parlait de cuisine.", "Vous la reprenez. La Cuisine respire. Au bout du cellier et de la buanderie, deux portes se décoincent. Et dans les couloirs du bas, le carrelage se remet à l'endroit."]),
    pinch('sel', [12, 12], "Une salière en forme de coq", "une pincée de sel", 'shaker', [0.94, 0.94, 0.98], ["Dessous, on a gravé avec un clou, très mal : \"À GASTON\". Le coq a perdu un œil, à force d'être le préféré.", "Vous en prenez une pincée. Une petite. De la taille d'une main de sept ans."]),
    pinch('sucre', [97, 27], "Un sucrier en forme de poule", "une pincée de sucre", 'shaker', [1, 0.8, 0.86], ["Dessous, la même écriture, encore plus mal : \"À LOUIS\". On avait dû lui tenir le clou.", "Vous en prenez une pincée. Il vous en colle un peu au pouce. Exactement comme à lui, sans doute."]),
    bowl('bolgaston', 'sel', [47, 53], "Le côté gauche du saladier", [0.98, 0.94, 0.86], ["Vous ouvrez les doigts à gauche. Le sel tombe. Il y a une marque de coude sur la table, à la bonne hauteur, et un tabouret dessous.", "Le saladier fait : \"Ah.\""], ["Vous alliez l'ouvrir de ce côté. Un petit coup sur la main, qui ne fait pas mal. \"Non\", semble dire la table. \"Chacun son côté.\"", "Gaston se mettait à gauche."], ["Un grand saladier. Il est vide, et il attend des deux côtés à la fois.", "À gauche, sur le bord, une initiale au couteau : \"G\". Il y a une salière dans le Salon des dimanches."]),
    bowl('bollouis', 'sucre', [61, 53], "Le côté droit du saladier", [0.98, 0.94, 0.86], ["Vous ouvrez les doigts à droite. Le sucre tombe. De ce côté, il y a deux tabourets l'un sur l'autre.", "On entend, très loin, une femme qui compte : \"Un pour toi. Un pour toi. Et maintenant, on mélange.\""], ["Un petit coup sur la main. \"Chacun son côté.\"", "Louis se mettait à droite, sur deux tabourets."], ["Le saladier attend. De ce côté, le bord est tout mordillé.", "À droite, une initiale au couteau : \"L\", à l'envers. Il y a un sucrier dans la chambre des garçons."]),
    { id: 'boudin', skin: 'bolster', weakens: true, at: [86, 62], name: "Un boudin de porte, en forme de chien", tint: [0.72, 0.52, 0.4], text: ["C'est un long chien de chiffon, plein de sable. On le met au bas des portes, contre les courants d'air. Contre les claquements, aussi.", "Vous le prenez sous le bras. Au nord, dans le Vestibule, quelque chose de lourd s'arrête de battre, et renifle."] },
  ],
  gates: [
    { id: 'salon', box: [17, 38, 6, 1], skin: 'softdoor', name: "La porte du Salon, coincée", when: { done: ['prefere', 'trois', 'ecoutes', 'sel1'] }, text: ["Elle est gonflée, comme un visage qui a pleuré. Elle ne frotte pas : elle boude.", "Tant que la dispute est en l'air, dans la Cuisine et à côté, rien ne s'ouvrira de ce côté-là."] },
    { id: 'chambre', box: [86, 38, 6, 1], skin: 'softdoor', name: "La porte des garçons, coincée", when: { done: ['prefere', 'trois', 'ecoutes', 'sel1'] }, text: ["\"DÉFENSE D'ENTRER\", en rouge. Dessous, en bleu : \"SAUF LOUIS\". Dessous, en rouge : \"SAUF GASTON\".", "Elle est coincée. Il y a trop de choses dites, dans cette maison, et pas encore reprises."] },
    { id: 'vestibule', box: [51, 30, 6, 1], skin: 'takenback', name: "Un sol que l'on reprend", when: { done: ['bolgaston', 'bollouis'], slain: ['warden'] }, text: ["Vous avancez vers le Vestibule, et le parquet se replie devant vous, lame après lame, par discrétion.", "On n'entre pas ici le ventre vide et le cœur gros. Il manque deux pincées dans le saladier, et il y a une soupière à calmer, au Salon."] },
  ],
  foes: [[50, 79, 2], [59, 84, 3], [43, 55, 2], [64, 48, 3], [14, 45, 3, 1], [18, 59, 0, 1], [94, 56, 1, 1], [88, 49, 2, 1], [27, 23, 3, 1], [84, 25, 1, 1], [93, 20, 0, 1], [54, 40, 2, 1]],
  warden: { name: "La Soupière recollée", at: [20, 14], pattern: ['heavy', 'rewind', 'attack', 'attack', 'sunder'], look: { body: 'tureen', tall: 2.8, tint: '#f4efe6', glow: '#a8d0ff', light: [1.4, 1.4, 1.7], emitter: 'spark' },
    bestiary: ["On l'a jetée une seule fois, contre ce mur-là. Tous les soirs, elle se recolle. Tous les matins, elle se rappelle, et elle se jette elle-même.", "Elle commence par un coup lourd, qu'elle reprend aussitôt. Laissez passer : vous retrouverez tout. Gardez au deuxième temps seulement si vous l'avez bien fêlée au premier.", "Un peu de colle, et des excuses"] },
  boss: { name: "La Porte claquée", at: [54, 16], art: 'sentinel', pattern: ['attack', 'heavy', 'rewind', 'heavy', 'attack', 'bind'], rage: ['heavy', 'rewind', 'heavy', 'gather', 'crush', 'rewind'],
    look: { body: 'slamdoor', great: true, tall: 4.6, tint: '#5a86b8', glow: '#ffd8a0', light: [1.8, 1.5, 1.1], emitter: 'spark' },
    bestiary: ["Elle a claqué une fois, à trois heures onze. Elle recommence toutes les nuits, un peu plus fort, en espérant que quelqu'un se retourne.", "Elle claque au deuxième temps, elle se rouvre au troisième, et elle reclaque au quatrième. Frappez quand elle se rouvre. En colère, elle écrase au cinquième temps, et elle reprend tout au sixième : si vous tenez debout, vous retrouvez vos forces.", "Un pied dans l'entrebâillement"],
    fall: ["Elle s'arrête. Elle grince un peu, pour voir. Vous posez le chien de chiffon contre elle, ou bien votre pied, et elle s'appuie dessus de tout son poids.", "Vous regardez la serrure. Il n'y a pas de clé. Il n'y en a jamais eu. En neuf ans, personne n'avait essayé la poignée."] },
  prize: { slot: 'armor', name: "Veste retournée", text: "L'envers est plus beau que l'endroit. Il y a de la farine dans la poche.", trait: { hp: 0.05, patience: 0.12 } },
  chests: [
    { id: 'coffre-perron', at: [46, 85], name: "Un pot de géranium, avec la clé dessous", loot: { elixir: 1 }, gold: 188 },
    { id: 'coffre-confiture', at: [23, 41], name: "La confiture de l'année d'avant", loot: { elixir: 1 }, material: 3, gold: 194 },
    { id: 'coffre-lit', at: [88, 12], name: "Sous le lit de Louis", loot: { elixir: 1 }, gold: 190 },
  ],
  keepsakes: [{ id: 'tabliers', at: [81, 17], name: "Deux petits tabliers, noués ensemble", text: ["Un nœud double, très serré, par les cordons. C'était les jours de marché, pour ne pas se perdre. L'un ne pouvait aller nulle part sans que l'autre arrive aussi, sur le derrière.", "On n'a jamais réussi à défaire le nœud. Le plus petit des deux a du sucre plein la poche. Il a durci. Il a gardé la forme d'un poing."] }],
  camps: [{ id: 'feu-perron', at: [59, 79], name: "Une chaufferette, sur la marche", text: "Vous vous asseyez, le dos contre la porte. De l'autre côté, on dirait que quelqu'un s'est assis aussi." }, { id: 'feu-cuisine', at: [54, 45], name: "La cuisinière de Suzette", text: "Il reste une braise, sous la cendre. Suzette disait qu'il ne fallait jamais laisser mourir un feu, ni se coucher fâché. Elle réussissait toujours le premier." }],
  signs: [
    { id: 'consigne', at: [48, 77], name: "Un mode d'emploi, à la craie, sur la marche", text: ["\"Sur les carreaux rouges, tournez le dos à l'endroit où vous voulez aller. Puis avancez.\"", "\"Haut va en bas, gauche va à droite. Au début, on se cogne. Ensuite, on trouve cela normal, et il est temps de rentrer.\""] },
    { id: 'dispute', at: [54, 58], name: "Quatre phrases, dans l'air", text: ["Elles flottent, chacune dans son coin : deux ici, une au cellier, une à la buanderie. Elles se répondent sans se regarder. C'est la dispute. Elle recommence toutes les nuits.", "Pour la reprendre, il faut remonter le fil : de la plus méchante à la plus simple. Une dispute, cela commence toujours par quelque chose que l'on aurait pu dire à table."] },
    { id: 'dessin-mur', at: [89, 26], name: "Un dessin, à même le mur, sous un lit", text: ["Au crayon gras. Une dame, très grande, avec un chignon. Elle tient un saladier à deux mains. À gauche, un garçon lève une pincée de blanc : \"GASTON SEL\". À droite, un plus petit lève une pincée de blanc : \"LOUIS SUCRE\".", "Il y a un gros soleil, et une brioche plus grosse que le soleil. Tout le monde sourit.", "Dessous, d'une écriture de grande personne, un tout petit mot : \"Une chacun.\""] },
  ],
  quest: {
    place: 'hamlet', giver: 'folk2', name: "Quand ils rigolaient",
    offer: ["Camille tourne autour de vous, à reculons, en comptant les pavés. Elle s'arrête d'un coup.", "\"Papa a un frère\", dit-elle. \"C'est tante Marthe qui l'a dit, elle croyait que je dormais. Il ne m'en a jamais parlé. Quand je demande, il va regarder la lumière.\"", "\"Je ne veux pas savoir pourquoi ils se sont fâchés, c'est toujours bête. Je veux savoir s'ils rigolaient, avant. Dans la cuisine de mamie, à l'est, il doit y avoir quelque chose. Rapportez-moi une chose de quand ils rigolaient. Il en reste forcément une.\""],
    reminder: "La Cuisine du dimanche s'ouvre au sud-est de la Rive d'en face. Chercher, dans la chambre des garçons, quelque chose de quand ils rigolaient.",
    needs: [{ take: 'tabliers', label: "Tabliers noués retrouvés" }],
    complete: ["Camille prend les deux tabliers. Elle tire sur le nœud. Rien ne bouge. Elle en met un. L'autre pend dans son dos, tout seul.", "\"Alors, quand il y en avait un qui tombait...\" Elle réfléchit. Elle voit très bien. Elle rit tellement qu'elle s'assied par terre, et l'autre tablier s'assied aussi, juste après elle.", "\"Le monsieur de la brioche\", dit-elle, une fois calmée. \"Il a le même nœud. À son tablier. Dans le dos, je l'ai vu dans la vitrine. Je ne sais pas faire ce nœud-là. Il n'y a que papa.\" Elle ne rit plus du tout. \"Oh\", dit-elle."],
    after: "Camille marche en avant, maintenant, pour s'exercer. Elle tombe beaucoup. Quand elle tombe, il y a deux boulangers qui se précipitent, et qui se cognent la tête.",
  },
  steps: [
    { until: { done: ['prefere'] }, text: "Sur les carreaux rouges, on avance en tournant le dos. Dans la Cuisine, reprendre la dispute par la fin : la phrase la plus méchante d'abord." },
    { until: { done: ['trois'] }, text: "Remonter le fil de la dispute : la phrase suivante s'est cachée au cellier, à l'ouest." },
    { until: { done: ['ecoutes'] }, text: "Remonter encore : une phrase a séché dans la buanderie, à l'est." },
    { until: { done: ['sel1'] }, text: "Reprendre la toute première phrase, dans la Cuisine. Elle ne parlait que de sel." },
    { until: { slain: ['warden'] }, text: "Les portes du nord se sont décoincées. Calmer la Soupière recollée, dans le Salon des dimanches." },
    { until: { done: ['bolgaston', 'bollouis'] }, text: "Une pincée chacun : le sel est au Salon, le sucre dans la chambre des garçons. Les porter de part et d'autre du saladier, dans la Cuisine." },
    { until: { slain: ['boss'] }, text: "Le Vestibule est ouvert, au nord. Rouvrir la Porte claquée." },
  ],
};
