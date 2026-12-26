// The first dungeon of le Pays grand ouvert: a house made of nothing but doors, where the wind
// lives. One leaves the shutters as the note says (`toggle`), hangs the washing back in its order
// (`order`), answers for two knocks (`riddle`), and finds the one little door that still latches
// (`seek`). In the daughter's room lies the note her mother never sent.
const shutter = (id, at, name, text, off) => ({ id, kind: 'toggle', skin: 'window', at, name, tint: [0.56, 0.76, 0.94], text: [text], off: [off] });
const linen = (id, step, at, name, tint, text) => ({ id, kind: 'order', step, group: 'linge', skin: 'linen', at, name, tint, text: [text],
  wrong: ["Le vent arrache tout ce que vous aviez pendu. Ce n'est pas dans cet ordre qu'on étend."] });
const knock = (id, at, name, options, answer, text, done) => ({ id, kind: 'riddle', skin: 'phrase', at, name, tint: [0.96, 0.9, 0.7], options, answer, text,
  done: [done], wrong: ["Le heurtoir retombe tout seul. Ce n'était pas cela."] });
const latch = (id, at, name, found = false) => ({ id, kind: 'seek', group: 'loquets', skin: 'latchdoor', at, name, tint: [0.62, 0.8, 0.98], ...(found ? { found: true } : {}),
  text: ["Vous poussez la petite porte. Elle se referme toute seule, avec un bruit net. Vous la poussez encore, pour le bruit."],
  wrong: ["La porte bat mollement et reste ouverte.", "Elle n'a plus de loquet, seulement quatre trous de vis.", "Un loquet est peint dessus, très bien imité."] });

export default {
  name: "La Maison aux cent portes", subtitle: "Aucune ne ferme, toutes battent", walls: 'block', floor: 'wood',
  door: [84, 21], size: [104, 92], out: [51, 87], entry: [51, 84], exit: [43, 11],
  sign: { name: "Une façade qui n'est faite que de portes", text: ["\"MAISON AUX CENT PORTES. Entrée par n'importe laquelle.\"", "Dessous, gratté au couteau : \"Sortie aussi, c'est tout le problème.\""] },
  tone: { wall: [112, 142, 188], rock: [98, 108, 134], paving: [218, 214, 204], wood: [158, 110, 70] }, light: [2.3, 2.1, 1.7],
  rooms: [
    { name: "Le Vestibule des paillassons", shape: [42, 76, 20, 13], floor: 'cloth3' },
    { name: "La Salle des volets", shape: [22, 50, 60, 18], floor: 'wood' },
    { name: "Le Cellier aux verrous", shape: [88, 50, 14, 24], floor: 'cloth4' },
    { name: "La Lingerie", shape: [2, 50, 14, 24], floor: 'cloth2' },
    { name: "La Buanderie au vent", shape: [30, 26, 44, 16], floor: 'paving' },
    { name: "La Galerie des petites portes", shape: [2, 20, 22, 22], floor: 'cloth1' },
    { name: "La Chambre de Flore", shape: [82, 20, 20, 20], floor: 'plank' },
    { name: "La Cheminée du vent", shape: { round: [51, 11, 22, 10], even: true }, floor: 'cloth2' },
  ],
  halls: [[49, 66, 6, 12], [80, 56, 10, 6], [14, 56, 10, 6], [49, 40, 6, 12], [22, 30, 10, 6], [72, 30, 12, 6], [49, 18, 6, 10]],
  floors: [{ color: 'cloth1', at: [[30, 56, 44, 8]] }, { color: 'cloth3', at: [{ round: [51, 11, 12, 5], even: true }] }, { color: 'wood', at: [[36, 30, 32, 8]] }],
  columns: [[43, 79], [60, 79], [25, 52], [78, 52], [25, 66], [78, 66], [32, 28], [71, 28], [37, 9], [65, 9]],
  monuments: [
    { model: 'washline', blocks: [3, 1], wide: 3.4, tall: 2.6, even: true, at: [[97, 72], [91, 52], [100, 62], [43, 80], [75, 62], [29, 62]] },
    { model: 'opentrunk', blocks: [3, 1], wide: 3.6, tall: 2.2, even: true, at: [[67, 28], [37, 28], [10, 39], [20, 22]] },
    { model: 'doorpile', blocks: [2, 1], wide: 2.6, tall: 2.2, even: true, at: [[73, 52], [33, 52], [57, 80], [4, 72], [99, 38]] },
    { model: 'lidstall', blocks: [2, 1], wide: 2.4, tall: 2, even: true, at: [[6, 52], [13, 72], [85, 22], [63, 8]] },
    { model: 'lonedoor', wide: 2.2, tall: 3.4, even: true, at: [[78, 58], [25, 58], [59, 8], [42, 4]] },
  ],
  torches: [[60, 77], [42, 77], [23, 51], [80, 51], [23, 66], [80, 66], [100, 51], [89, 72], [14, 51], [3, 72], [72, 27], [31, 27], [72, 40], [31, 40], [22, 21], [3, 21], [100, 21], [83, 21], [65, 5], [37, 5], [65, 17], [37, 17]],

  devices: [
    shutter('volet-nord', [69, 58], "Le volet du nord", "Vous tirez le volet. Le vent cogne derrière, vexé.", "Vous le rouvrez. Le vent rentre comme chez lui."),
    shutter('volet-milieu', [51, 58], "Le volet du milieu", "Vous tirez le volet. La pièce devient d'un coup très calme.", "Vous le rouvrez. Tous les papiers s'envolent."),
    shutter('volet-sud', [33, 58], "Le volet du sud", "Vous tirez le volet. On entend enfin ses propres pas.", "Vous le rouvrez. L'air sent le foin."),
    linen('drap', 0, [39, 32], "Le grand drap", [0.98, 0.98, 0.94], "Le drap claque une fois, comme une voile, puis se tient tranquille."),
    linen('nappe', 1, [51, 32], "La nappe à carreaux", [0.92, 0.5, 0.42], "La nappe se pose à côté du drap. Elle garde une tache de prune."),
    linen('robe', 2, [63, 32], "La robe d'été", [0.62, 0.8, 0.98], "La robe se balance doucement. Elle est trop petite pour la personne qui l'attend."),
    knock('frappeun', [97, 60], "Un heurtoir qui pose une question : \"Que fait-on avant d'entrer ?\"", ["On s'essuie les pieds", "On frappe, et on attend", "On tousse un peu"], 1,
      ["Un heurtoir sans porte, vissé dans le mur. Une étiquette : \"Que fait-on avant d'entrer ?\""], "\"On frappe, et on attend.\" Le heurtoir se tient enfin droit."),
    knock('frappedeux', [7, 60], "Un autre heurtoir : \"Et si personne ne répond ?\"", ["On entre quand même", "On s'en va pour toujours", "On laisse un mot"], 2,
      ["Un second heurtoir. L'étiquette est écrite en tout petit : \"Et si personne ne répond ?\""], "\"On laisse un mot.\" Quelque part, un verrou se souvient de son métier."),
    latch('portun', [7, 38], "Une porte à lucarne"),
    latch('portdeux', [19, 34], "Une porte peinte en vert"),
    latch('porttrois', [20, 27], "Une porte à peine plus haute qu'un chat", true),
    latch('portquatre', [7, 26], "Une porte d'armoire"),
    { id: 'girouette', skin: 'shopbell', weakens: true, at: [97, 36], name: "La girouette", tint: [0.86, 0.9, 0.98], text: ["Vous bloquez la girouette avec une cuillère. Cinq ans qu'elle tourne sans choisir.", "Là-haut, quelque chose de très grand s'essouffle un peu."] },
  ],
  gates: [
    { id: 'porte-lingerie', box: [49, 46, 6, 1], skin: 'softdoor', name: "La porte de la Buanderie", when: { set: { 'volet-nord': true, 'volet-milieu': false, 'volet-sud': true } }, text: ["\"BUANDERIE. Laisser les volets comme elle les laissait le soir.\"", "Trois volets dans la salle. Quelqu'un a écrit comment."] },
    { id: 'porte-galerie', box: [27, 30, 1, 6], skin: 'thread', name: "Un fil à linge en travers", when: { done: ['drap', 'nappe', 'robe'] }, text: ["\"ON NE PASSE PAS TANT QUE LE LINGE TRAÎNE.\"", "Un drap, une nappe et une robe attendent, dans la buanderie."] },
    { id: 'porte-chambre', box: [77, 30, 1, 6], skin: 'softdoor', name: "La porte de la Chambre", when: { done: ['porttrois'] }, text: ["\"LA CHAMBRE. On n'y entre que si l'on sait fermer derrière soi.\"", "Des petites portes, dans la Galerie. Une seule ferme encore."] },
    { id: 'porte-cellier', box: [19, 56, 1, 6], name: "La porte de la Lingerie", text: ["Une porte de chêne avec une serrure qui ne sert à rien, et pourtant fermée : la seule.", "Sa clef traîne sûrement au Cellier."] },
    { id: 'porte-cheminee', box: [49, 22, 6, 1], skin: 'softdoor', name: "La porte de la Cheminée", when: { slain: ['warden'] }, text: ["\"DÉFENSE DE FAIRE COURANT D'AIR.\"", "Le portier est là, la main tendue vers une poignée qui n'existe pas."] },
  ],
  key: { name: "Clef de la lingerie", text: "Une clef au bout d'un ruban bleu. Elle sent la lavande." },
  foes: [[46, 80, 0], [59, 83, 1], [73, 62, 0], [29, 54, 1, 1], [93, 60, 2], [97, 56, 0, 1], [9, 56, 3, 1], [8, 68, 1, 1], [41, 36, 2, 1], [61, 37, 3, 1], [13, 30, 2, 1], [15, 38, 1, 1], [93, 30, 3, 1], [89, 24, 2, 1]],
  warden: { name: "Le Portier sans porte", at: [51, 29], pattern: ['attack', 'ajar', 'attack', 'heavy', 'sunder'], look: { body: 'porter', tall: 2.9, tint: '#4c5c8c', glow: '#d8e4ff', light: [1.2, 1.3, 1.8], emitter: 'spark' },
    bestiary: ["Il salue les gens qui passent et leur tient une porte qu'il n'a plus. La casquette, elle, tient très bien.", "Il ouvre derrière lui au deuxième temps, frappe lourd au quatrième et brise la garde au cinquième.", "Qu'on lui claque au nez, une fois"] },
  boss: { name: "Le Grand Courant d'air", at: [51, 8], art: 'colossus', pattern: ['attack', 'ajar', 'attack', 'heavy', 'mend', 'sunder'], rage: ['heavy', 'ajar', 'attack', 'gather', 'crush', 'attack'],
    look: { body: 'bigdraught', great: true, tall: 4.5, tint: '#d8e6f2', glow: '#f2fbff', light: [1.6, 1.9, 2.2], emitter: 'spark' },
    bestiary: ["Il a emporté tout le linge du canton et le porte sur lui. Il tourne dans la cheminée depuis cinq ans, sans jamais trouver de porte à claquer derrière lui.", "Il ouvre au deuxième temps : gardez et claquez. Il frappe lourd au quatrième et se refait au cinquième.", "Qu'il y ait enfin un dehors"],
    fall: ["Il retombe d'un seul coup. Les chemises, les bas et les torchons redescendent en planant.", "Dans le silence qui suit, on entend pour la première fois une goutte tomber."] },
  prize: { slot: 'weapon', name: "Passe-partout du serrurier", text: "Il ouvre tout. C'est devenu si inutile qu'on s'en sert pour taper.", trait: { opener: 0.16, attack: 0.07 } },
  chests: [
    { id: 'coffre-clef', key: true, at: [99, 70], name: "Une boîte à boutons", loot: { elixir: 1 }, gold: 214 },
    { id: 'coffre-verrous', at: [5, 52], name: "Une caisse de verrous jamais posés", loot: { elixir: 1 }, material: 3, gold: 228 },
    { id: 'coffre-patins', at: [59, 86], name: "Un tiroir sous les paillassons", loot: { tonic: 3 }, gold: 192 },
  ],
  keepsakes: [{ id: 'portefour', at: [4, 24], name: "Une petite porte de fonte", text: ["La porte d'un four à pain, avec sa poignée de cuivre polie par la main.", "Elle ferme encore, sur rien, avec un bruit de cloche."] }],
  camps: [{ id: 'feu-vestibule', at: [47, 86], name: "Un poêle derrière un paravent", text: "Le paravent penche dans tous les sens, mais il fait ce qu'il peut." }, { id: 'feu-buanderie', at: [45, 38], name: "La lessiveuse sur son feu", text: "L'eau frémit. Le couvercle saute toutes les minutes, avec une grande régularité." }],
  signs: [
    { id: 'note-volets', at: [45, 64], name: "Une note sur une poutre", text: ["\"Le soir, je ferme au NORD et au SUD.\"", "\"Celui du MILIEU reste ouvert : c'est par lui qu'on voit la route.\""] },
    { id: 'note-linge', at: [33, 38], name: "Un mot épinglé", text: ["\"D'abord le plus grand, ensuite ce qu'on salit, à la fin ce qu'on aime.\"", "L'épingle est rouillée. Le mot, lui, n'a pas bougé."] },
    { id: 'billet', at: [92, 26], name: "Un billet sous l'oreiller", text: ["Une feuille pliée en quatre, jamais cachetée, d'une écriture qui s'applique.", "\"Flore. Pour l'école, c'est oui. Il me fallait une nuit. Reviens chercher ton oui.\"", "En bas : \"Je n'ai pas ton adresse.\""] },
  ],
  quest: {
    giver: 'folk1', name: "La porte du four",
    offer: ["Honorin fait des moulinets avec sa pelle.", "\"La vraie porte de mon four, celle qui fermait, je l'ai portée à la Maison aux cent portes pour qu'on me la répare. Elle y est restée.\"", "\"Rapportez-la-moi. Elle connaît le chemin du pain.\""],
    reminder: "La Maison aux cent portes est au Marché sans couvercles, à l'ouest de la rivière. La porte du four est dans la Galerie des petites portes.",
    needs: [{ take: 'portefour', label: "Porte du four retrouvée" }],
    complete: ["Honorin prend la petite porte de fonte contre lui.", "Il souffle sur la poignée, la frotte avec sa manche, et la pose près du four, sans l'accrocher.", "\"Pas encore\", dit-il. \"Quand ça tiendra. Je ne veux pas qu'elle voie l'autre.\""],
    after: "La porte de fonte attend contre le mur, sur un torchon propre.",
  },
  steps: [
    { until: { opened: 'porte-lingerie' }, text: "Laisser les trois volets comme la note le dit, dans la Salle des volets." },
    { until: { opened: 'porte-galerie' }, text: "Étendre le drap, la nappe et la robe dans l'ordre, à la Buanderie." },
    { until: { opened: 'porte-chambre' }, text: "Trouver la petite porte qui ferme encore, dans la Galerie." },
    { until: { slain: ['warden'] }, text: "Lire le billet dans la Chambre, et passer le portier sans porte." },
    { until: { slain: ['boss'] }, text: "Faire tomber le Grand Courant d'air, à la Cheminée." },
  ],
};
