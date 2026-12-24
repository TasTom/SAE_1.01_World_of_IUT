// The second dungeon of la Table des Geants: a sideboard. The tray in the middle turns
// to one dish at a time and opens the drawers of that dish only. And one lays the
// silver the way one uses it, from the outside in.
const wrong = ["Un tintement scandalisé. Toute l'argenterie se recouche dans ses écrins.", "On met le couvert dans l'ordre où l'on s'en sert : de l'extérieur vers l'intérieur."];
const cover = (id, step, at, name, tint, text) => ({ id, kind: 'order', step, group: 'couvert', skin: 'shard', at, name, tint, text, wrong });
const dish = (id, drives, at, name, tint, text) => ({ id, kind: 'flame', group: 'plateau', ...(drives ? { drives } : {}), skin: 'dial', at, name, tint, text });
const crumbs = (id, at, to, text) => ({ id, at, to, skin: 'pit', name: "Un ramasse-miettes", tint: [0.9, 0.85, 1], text });
const starter = ["Le plateau tourne et s'arrête sur les entrées. Des tiroirs s'ouvrent ; d'autres se ferment, vexés."], main = ["Le plateau tourne et s'arrête sur le plat. Ça sent le rôti, très loin dans le temps."], sweet = ["Le plateau tourne, hésite, et s'arrête sur le dessert. Vous êtes traversé par une joie d'enfant."];
export default {
  part: 'lair2',
  name: "Le Buffet des grands jours", subtitle: "Ce qu'on garde pour une occasion", walls: 'wood', floor: 'plank',
  door: [108, 22], size: [112, 86], out: [55, 79], entry: [55, 76], exit: [70, 13],
  sign: { name: "Une clé dans une serrure", text: ["La clé est tournée depuis des siècles. Elle n'a jamais servi qu'à fermer.", "Un carton : \"Beau service. NE PAS TOUCHER. C'est pour quand il y aura du monde.\"", "Il n'y a jamais eu assez de monde."] },
  tone: { wall: [132, 78, 54], rock: [112, 66, 48], paving: [176, 136, 100], wood: [148, 92, 58] }, light: [2, 1.5, 0.9],
  rooms: [
    { name: "Le Vestiaire des serviettes", shape: [43, 65, 25, 15], floor: 'cloth1' },
    { name: "Le Plateau tournant", shape: { round: [55, 43, 18, 14] } },
    { name: "Le Tiroir des coquillages", shape: [6, 20, 24, 16], floor: 'cloth2' },
    { name: "Le Tiroir des cristaux", shape: [82, 20, 24, 16], floor: 'china' },
    { name: "Le Tiroir à poissons", shape: [82, 52, 24, 16], floor: 'cloth2' },
    { name: "Le Tiroir du beau linge", shape: [6, 52, 24, 16], floor: 'linen' },
    { name: "La Table d'honneur", shape: [36, 4, 39, 17], floor: 'linen' },
  ],
  halls: [[53, 56, 5, 9], [51, 21, 9, 10], { points: [[30, 30], [40, 37]], width: 1.8 }, { points: [[81, 30], [71, 37]], width: 1.8 }, { points: [[81, 58], [70, 50]], width: 1.8 }, { points: [[30, 58], [41, 50]], width: 1.8 }],
  floors: [{ color: 'cloth1', at: [{ round: [55, 43, 11, 8], even: true }] }, { color: 'china', at: [{ round: [55, 43, 8, 5.6], even: true }] }, { color: 'cloth4', at: [{ round: [55, 12, 9, 5], even: true }] }],
  runners: [[[55, 79], [55, 60]], [[55, 28], [55, 18]]],
  columns: [[45, 67], [65, 67], [40, 7], [70, 7], [40, 16], [70, 16]],
  monuments: [
    { model: 'candle', blocks: [2, 2], wide: 1.5, tall: 5, even: true, at: [[43, 35], [68, 35], [43, 52], [67, 52], [48, 7], [64, 7]] },
    { model: 'cup', blocks: [3, 3], wide: 2.6, tall: 3, even: true, at: [[86, 23], [102, 23], [102, 33], [86, 33]] },
    { model: 'fork', wide: 1, tall: 4.6, at: [[9, 22], [13, 22], [17, 22], [21, 22], [25, 22]] },
    { model: 'knife', wide: 1, tall: 4.6, at: [[85, 65], [89, 65], [93, 65], [97, 65], [101, 65]] },
    { model: 'spool', paint: 'linen', blocks: [3, 2], wide: 2.6, tall: 1.8, even: true, at: [[10, 55], [10, 65], [26, 65], [18, 54]] },
    { model: 'crystal', paint: 'crystal', wide: 0.9, tall: 1.8, at: [[94, 22], [104, 28], [84, 28], [46, 78], [65, 78]] },
    { model: 'coral', paint: 'cloth1', wide: 1.4, tall: 1.6, at: [[8, 33], [27, 33], [14, 34], [84, 54], [104, 55]] },
  ],
  torches: [[45, 73], [66, 73], [52, 60], [58, 60], [38, 43], [72, 43], [55, 30], [7, 27], [20, 34], [92, 21], [104, 35], [84, 60], [104, 60], [8, 60], [28, 54], [38, 12], [73, 12], [52, 24], [59, 24]],

  passages: [
    crumbs('miettes-coquillages', [8, 25], [50, 47], "Un rouleau vous attrape, vous brosse, et vous dépose au centre du plateau. Vous n'avez plus une poussière."),
    crumbs('miettes-cristaux', [104, 31], [60, 47], "Vous partez avec les miettes de cristal. Ça tinte. On dirait des applaudissements."),
    crumbs('miettes-poissons', [104, 63], [60, 39], "Le rouleau hésite entre vous et une arête. Il vous prend tous les deux."),
    crumbs('miettes-linge', [8, 60], [50, 39], "Vous glissez entre deux draps. Ça sent la lavande et l'enfance de quelqu'un d'autre."),
  ],
  devices: [
    dish('entree', null, [49, 43], "Le cran des entrées", [0.5, 0.8, 1], starter), dish('plat', null, [61, 43], "Le cran du plat", [1, 0.65, 0.35], main),
    dish('dessert', null, [96, 28], "Le cran du dessert", [1, 0.6, 0.85], sweet),
    cover('fourchette', 0, [14, 27], "Une fourchette à huîtres", [0.6, 0.85, 1], ["Vous la posez tout à l'extérieur. Elle frissonne de la pointe : on commence !"]),
    cover('cuillere', 1, [91, 27], "Une cuillère à soupe", [1, 0.85, 0.5], ["Vous la posez à côté. Elle est large, bonne, un peu bavarde."]),
    cover('couteau', 2, [96, 59], "Un couteau à poisson", [0.7, 0.9, 0.9], ["Il ne coupe rien, il écarte. Il se couche contre l'assiette avec beaucoup de tact."]),
    cover('petite', 3, [18, 60], "Une petite cuillère", [1, 0.7, 0.9], ["Vous la posez tout près, au-dessus. Celle qu'on attend depuis le début.", "Au nord, un rideau de sucre se fend."]),
    { id: 'chantilly', skin: 'lever', weakens: true, at: [88, 57], name: "Un siphon de crème", text: ["Vous videz le siphon dans la rainure du meuble. Psschhhh.", "À la Table d'honneur, quelque chose de très haut vient de perdre son équilibre."] },
  ],
  gates: [
    { id: 'tiroir-coquillages', box: [33, 28, 1, 9], skin: 'gears', name: "Un tiroir fermé", when: { set: { entree: true } }, text: ["Une étiquette de porcelaine : \"Entrées\".", "Le tiroir s'ouvrira quand le plateau tournera de son côté."] },
    { id: 'tiroir-cristaux', box: [77, 28, 1, 9], skin: 'gears', name: "Un tiroir fermé", when: { set: { plat: true } }, text: ["Une étiquette de porcelaine : \"Plat\".", "Le tiroir s'ouvrira quand le plateau tournera de son côté."] },
    { id: 'tiroir-poissons', box: [76, 51, 1, 9], skin: 'gears', name: "Un tiroir fermé", when: { set: { entree: true } }, text: ["Une étiquette de porcelaine : \"Entrées (poisson)\"."] },
    { id: 'tiroir-linge', box: [35, 51, 1, 9], skin: 'gears', name: "Un tiroir fermé", when: { set: { dessert: true } }, text: ["Une étiquette de porcelaine : \"Dessert\".", "Il n'y a pas de cran \"dessert\" sur le plateau. On l'aura rangé avec les beaux verres."] },
    { id: 'sucre', box: [51, 25, 9, 1], skin: 'sugar', name: "Un rideau de sucre filé", when: { done: ['fourchette', 'cuillere', 'couteau', 'petite'], slain: ['warden'] }, text: ["Du sucre filé, doré, fin comme des cheveux d'ange, dur comme du fil de fer.", "Quatre couverts, dans l'ordre. Et le Maître d'hôtel, qui n'a pas trouvé votre nom sur la liste."] },
  ],
  foes: [[55, 62, 2], [47, 41, 2], [63, 45, 3], [22, 30, 2, 1], [12, 31, 3, 1], [88, 29, 3, 1], [100, 26, 2, 1], [90, 61, 2, 1], [100, 58, 3, 1], [22, 57, 3, 1], [14, 63, 2, 1]],
  warden: { name: "Le Maître d'hôtel", at: [55, 33], pattern: ['attack', 'sunder', 'gather', 'crush'], look: { human: { variant: 'scout', hood: false, colors: ['#e0c8b0', '#2a2430', '#18161e', '#f0f0f0', '#18161e', '#24202c', '#d8b050', '#fff0c0'] }, tall: 3.2, glow: '#ffe0a0', light: [1.6, 1.3, 0.8], emitter: 'spark' },
    bestiary: ["\"Vous avez réservé ?\" Il pose la question depuis mille ans. Personne n'a jamais réservé.", "Il ouvre votre armure avant de prendre son élan : frappez-le très fort au troisième temps.", "Un pourboire"] },
  boss: { name: "La Pièce montée", at: [55, 11], art: 'sentinel', pattern: ['attack', 'gather', 'crush', 'attack', 'mend'], rage: ['gather', 'crush', 'attack', 'heavy'],
    look: { body: 'cake', tall: 4.4, tint: '#e87890', glow: '#ffd060', light: [2.3, 1.4, 1], emitter: 'spark' },
    bestiary: ["Faite pour un anniversaire. Les bougies brûlent toujours. Il n'y a jamais eu personne pour les souffler.", "En colère, elle ouvre chaque ronde par un élan : ayez toujours un coup puissant en réserve.", "Un souhait"],
    fall: ["Elle penche, elle penche encore, et elle s'assied, étage par étage, avec une grâce infinie.", "Il reste une bougie allumée. Vous la soufflez. Vous faites un vœu, mais pas pour vous."] },
  prize: { slot: 'weapon', name: "Pelle à tarte d'apparat", text: "Elle a servi une fois. On s'en souvient encore.", trait: { opener: 0.35, leech: 0.05 } },
  chests: [
    { id: 'coffre-argenterie', at: [93, 54], name: "L'écrin de l'argenterie", loot: { elixir: 1 }, material: 3, gold: 146 },
    { id: 'coffre-huitre', at: [26, 24], name: "Une huître fermée", loot: { elixir: 1 }, gold: 138 },
    { id: 'coffre-verre', at: [98, 33], name: "Une carafe bouchée", loot: { tonic: 3 }, gold: 110 },
  ],
  keepsakes: [{ id: 'bavette', at: [26, 57], name: "Une petite bavette", text: ["Elle est grande comme un drapeau. On y a brodé un canard, un peu de travers, et des lettres : \"A N A T O L E\".", "Le canard a été recousu. Souvent. C'était donc sa préférée."] }],
  camps: [{ id: 'feu-vestiaire', at: [48, 75], name: "Une bougie de vestiaire", text: "Vous dormez dans une serviette pliée en cygne. Au matin, elle est pliée en bateau." }, { id: 'feu-plateau', at: [60, 52], name: "Un chauffe-plat", text: "La petite flamme garde les choses tièdes, en attendant. C'est tout ce qu'on lui demande." }],
  signs: [
    { id: 'couvert', at: [59, 74], name: "Le manuel du beau couvert", text: ["\"On met le couvert comme on s'en sert : de l'extérieur vers l'intérieur. Huîtres, soupe, poisson, dessert.\"", "\"Le plateau ne sert qu'un plat à la fois. Pour revenir, prendre le ramasse-miettes. Ce n'est pas digne, mais c'est rapide.\""] },
    { id: 'mot', at: [14, 57], name: "Un mot plié dans une nappe", text: ["\"Mon Anatole. Si tu lis ceci, c'est que la porte ne s'est pas rouverte, et que tu nous as attendus trop longtemps. Pardon.\"", "\"Tu as été très sage. Tu n'as pas besoin de finir. Tu peux sortir de table.\""] },
  ],
  quest: {
    place: 'hamlet', giver: 'folk2', name: "Un cadeau pour le grand monsieur",
    offer: ["Pom vous fait baisser, encore, encore, jusqu'à son oreille.", "\"Le grand monsieur, il a une serviette toute sale autour du cou. Moi, quand j'ai une serviette sale, je pleure. Alors il faut lui en trouver une propre.\"", "\"Césaire dit que dans le Buffet des grands jours, au nord du Surtout, il y a du linge de quand il était petit. Tu peux ? Moi j'ai pas le droit après la soupe.\""],
    reminder: "Le Buffet des grands jours s'ouvre au nord du Surtout. La bavette doit être au Tiroir du beau linge.",
    needs: [{ take: 'bavette', label: "Bavette au canard retrouvée" }],
    complete: ["Pom étale la bavette sur la place. Elle couvre la place. Elle s'assied sur le canard.", "\"On va la mettre au bord, avec des cailloux dessus. Comme ça, quand il passera, il la verra.\"", "Le lendemain, elle a disparu. Il y a, à la place, une cerise grande comme une maison, et, dans la sauce, un mot très mal écrit : \"MERSI\"."],
    after: "Pom a creusé une porte dans la cerise. C'est sa maison, maintenant. On entre si on enlève ses chaussures.",
  },
  steps: [
    { until: { done: ['fourchette'] }, text: "Tourner le plateau sur les entrées, et poser la fourchette à huîtres, au nord-ouest." },
    { until: { done: ['cuillere'] }, text: "Puis le plat : la cuillère à soupe est avec les cristaux, au nord-est, et le cran du dessert aussi." },
    { until: { done: ['couteau'] }, text: "Revenir aux entrées : le couteau à poisson est au sud-est." },
    { until: { done: ['petite'] }, text: "Mettre le plateau sur le dessert, depuis les cristaux : la petite cuillère est dans le beau linge, au sud-ouest." },
    { until: { slain: ['warden'] }, text: "Se présenter au Maître d'hôtel, au nord du plateau." },
    { until: { slain: ['boss'] }, text: "Le sucre s'est fendu. Affronter la Pièce montée." },
  ],
};
