// The evening before. In each hall of the Court a looking-glass leads to the evening
// when the thing under glass was given. Nothing there can be prevented: one makes the
// gestures of that evening again, and finds what Kovak left behind, because he only
// takes what he is given. Brought back, it troubles the reflection of whoever gave.
//
// The places are stage sets: only what somebody remembered, laid on dark water.
// Nothing new is saved: gestures and finds go to `looted`, like any device.
import { HALLS, bandXp, hallId, hallLevels } from './court.mjs';
import { buildLair, holds } from './lair-builder.mjs';

const SIZE = [36, 26], ENTRY = [18, 21], OUT = [18, 23], STEP = [15, 19, 7, 6];
const FIELD = { round: [18, 12, 14, 8], even: true }, ROOM = [6, 5, 25, 15];
const m = (model, paint, blocks, wide, tall, at, more) => ({ model, ...(paint ? { paint } : {}), blocks, wide, tall, at, even: true, ...more });
// A thing to touch: where, its name, what happens, then its look: [shape, paint] of a
// glass case of the Court, or ['@model', height, tint] for a piece of scenery.
const g = (at, name, text, look) => ({ at, name, text: [text], look });
const person = (variant, colors, tall = 2.45, { human, ...more } = {}) => ({ human: { variant, hood: false, cape: false, colors, ...human }, tall, ...more });

// kind: all = every gesture, in any way; order = in the order the giver tells;
// find = one is right, the others say why they are not; set = on or off, as told.
const evening = (name, who, look, intro, say, after, gestures, kept, cry, place) => ({ name, who, look, intro, say, after, gestures, kept, cry, place });
const LIST = [
  evening('Le premier tour de garde', 'Le garde', person('guard', ['#d8a888', '#6a4020', '#5a3a28', '#8a3a28', '#2a2228', '#5a2420', '#d06030', '#ffb050']),
    'Un corps de garde, au-dessus de Clairval. Le garde a dix-neuf ans, et une veste trop grande.',
    ['"C\'est ma première nuit", dit-il. "On m\'a confié la dernière braise. À moi. Vous vous rendez compte ?"', '"Je fais ma ronde : la braise, la fenêtre, la porte. La braise d\'abord. Toujours."'],
    ['On frappe à la porte. Trois coups, puis une voix : "C\'est la relève !"', 'Le garde ne bouge pas. "Si j\'ouvre, il y aura un courant d\'air", dit-il. "Encore un peu. Juste encore un peu."'],
    { kind: 'order', wrong: '"Non, non", dit le garde. "La braise d\'abord, puis la fenêtre, puis la porte. Sinon je m\'embrouille."', list: [
      g([18, 7], 'La braise', 'Vous soufflez dessus, doucement. Elle rougit, contente.', ['lantern', 'metal']), g([9, 9], 'La fenêtre', 'Fermée. Dehors, des feux partout dans la vallée. Il y en avait partout, à l\'époque.', ['mirror', 'wood']), g([27, 12], 'La porte', 'Fermée. De l\'autre côté, quelqu\'un monte l\'escalier en faisant attention de ne rien renverser.', ['@gate', 2.4])] },
    ['La soupe de la relève', 'cup', ['Elle est restée derrière la porte, avec un couvercle dessus. Sur le couvercle, un mot : "Tu dois avoir faim. Je prends la suite."', 'Kovak ne l\'a pas prise. On ne la lui avait pas donnée.']],
    'Vous posez la soupe entre vous deux. Le reflet la regarde. "C\'était pour moi ?" Sa garde s\'ouvre d\'un pas.',
    { who: [21, 11], room: 'flagstone', set: [m('barrel', null, [1, 1], 1.1, 1.3, [[8, 17], [9, 18]]), m('bench', null, [2, 1], 2, 0.9, [[13, 16]]), m('crate', null, [1, 1], 1.1, 1, [[28, 17], [28, 7]]), m('pillar', 'rock', [1, 1], 1, 3.4, [[7, 6], [29, 6]])] }),
  evening('La crue', 'Le Roi des vannes', person('mystic', ['#d8b090', '#3a4a3a', '#5a4a30', '#3a6a5a', '#2a3a3a', '#2f6a5a', '#a8c890', '#d8e8a0'], 2.6, { wears: ['crown'], glow: '#d8c868' }),
    'Il pleut sur les Marches depuis neuf jours. Le roi est en chemise, dans l\'eau jusqu\'aux chevilles.',
    ['"La rouge envoie l\'eau au moulin, la verte aux prés. Ouvrez-les, ouvrez-les !"', '"La bleue va vers la chambre de ma fille. Celle-là, on n\'y touche pas."'],
    ['L\'eau baisse. Le roi respire. Puis il regarde le ciel, et il compte les nuages.', '"Et demain ?" dit-il à voix basse. Dans la flaque, à ses pieds, quelqu\'un lève poliment la main.'],
    { kind: 'set', want: [true, false, true], list: [
      { ...g([10, 11], 'La vanne rouge', 'La vanne rouge s\'ouvre. Au loin, une roue se met à tourner.', ['wheel', [0.9, 0.3, 0.24]]), off: 'La vanne rouge se referme. L\'eau remonte d\'un doigt.' },
      { ...g([18, 6], 'La vanne bleue', 'La vanne bleue s\'ouvre. Un petit cri, à l\'étage. Le roi devient blanc.', ['wheel', [0.3, 0.5, 1]]), off: 'Vous refermez la vanne bleue. Le roi reprend des couleurs.' },
      { ...g([26, 11], 'La vanne verte', 'La vanne verte s\'ouvre. Des grenouilles applaudissent, ou quelque chose d\'approchant.', ['wheel', [0.4, 0.85, 0.4]]), off: 'La vanne verte se referme. Les grenouilles sont déçues.' }] },
    ['Une paire de bottes minuscules', 'box', ['Elles sont prêtes, à côté du berceau, déjà boueuses. Taille : deux ans et demi.', 'Elle n\'avait pas peur de l\'eau. Elle attendait qu\'on la laisse sauter dedans.']],
    'Vous posez deux petites bottes devant le reflet du roi. "Elle sautait dans les flaques ?" demande-t-il. Il a l\'air de l\'apprendre.',
    { who: [17, 12], ground: 'moss', pools: [{ round: [10, 16, 3, 2] }, { round: [27, 16, 3, 2] }, { round: [18, 3, 5, 1.6] }], set: [m('willow', null, [2, 2], 3.4, 4.6, [[9, 8], [28, 8]], { giant: true }), m('stilthut', null, [3, 2], 4, 4.4, [[23, 8]]), m('floodpost', null, [1, 1], 1.4, 3.4, [[13, 7]])] }),
  evening('L\'éboulement', 'Le Colosse', { body: 'golem', tint: '#b08a70', glow: '#ffc060', tall: 3 },
    'Une galerie des Monts de Fer. Une machine, haute comme trois hommes, tient le plafond à bout de bras.',
    ['"QUARANTE", dit la machine. "ILS SONT QUARANTE, DERRIÈRE. SI JE LÂCHE, TOUT TOMBE. SI JE TIENS, ILS RESTENT."', '"ILS PARLENT DANS LES TUYAUX. ÉCOUTEZ POUR MOI. TOUS LES TUYAUX. JE N\'AI PLUS LE COURAGE."'],
    ['La machine écoute les tuyaux avec vous. Des noms, des noms, encore des noms.', '"FAITES QUE JE N\'ENTENDE PLUS", dit-elle à personne. Personne répond : "Bien sûr."'],
    { kind: 'all', list: [
      g([9, 9], 'Le premier tuyau', '"Joseph, présent. Dites à Hermance que j\'ai mangé."', ['bell', [0.72, 0.5, 0.3]]), g([18, 6], 'Le deuxième tuyau', '"Présents tous les huit. On a une lampe. On a même un jeu de cartes, mais Paul triche."', ['bell', [0.8, 0.56, 0.3]]),
      g([27, 9], 'Le troisième tuyau', 'Rien. Puis, très loin, des hommes qui chantent. C\'est mal chanté, c\'est en rythme, et cela n\'a pas l\'air triste.', ['bell', [0.66, 0.46, 0.34]])] },
    ['L\'ardoise des présents', 'books', ['Quarante noms, et en bas, d\'une autre main : "On va bien. On chante pour passer le temps. Dites-le au Colosse, il s\'inquiète."', 'Personne ne l\'a lue à la machine. Elle n\'écoutait plus.']],
    'Vous lisez l\'ardoise à voix haute. "ILS CHANTAIENT ?" demande le reflet. Il a baissé les bras pour mieux entendre.',
    { room: 'rockfloor', set: [m('headframe', null, [3, 2], 3.6, 5, [[12, 12]]), m('wagons', null, [3, 1], 4, 1.8, [[25, 16]]), m('rockA', 'metal', [2, 2], 2.4, 2.2, [[8, 17], [29, 13]]), m('pillar', 'wood', [1, 1], 0.8, 3.6, [[7, 6], [14, 6], [22, 6], [29, 6]])] }),
  evening('Le dernier soir en mer', 'L\'Amiral', person('guard', ['#d0a080', '#d8d4cc', '#4a3a30', '#2f4a78', '#22304a', '#22406a', '#d8b050', '#ffe0a0'], 2.6),
    'Le pont d\'un navire, au large. Tout l\'équipage se peigne. On sent le savon, et la terre.',
    ['"On rentre", dit l\'Amiral. "Il faut seulement trouver quel feu est le nôtre. Il y en a cinq, ce soir."', '"Chez nous, le gardien de phare est bègue. Cela aide."'],
    ['"C\'est lui !" dit tout l\'équipage. L\'Amiral regarde ses hommes, si beaux, si peignés.', '"Attendons un peu", dit-il. "Que tout le monde soit prêt. Qu\'il ne manque personne." Il en manquera un, toujours un, à peigner.'],
    { kind: 'find', right: 2, list: [
      g([7, 11], 'Un feu qui brûle droit', 'Il éclaire sans hésiter. Ce n\'est pas quelqu\'un de chez vous.', ['lantern', 'metal']), g([12, 7], 'Un feu qui tourne', 'Il tourne très bien. Trop bien. C\'est un phare de capitale.', ['lantern', 'metal']),
      g([18, 6], 'Un feu qui se reprend', 'Il éclaire, s\'arrête, s\'excuse, recommence. Sur le pont, un vieux matelot enlève son bonnet.', ['lantern', 'metal']),
      g([24, 7], 'Un feu qui clignote', 'Vite, vite, vite. Celui-là est pressé, ou c\'est une fête.', ['lantern', 'metal']), g([29, 11], 'Un feu qui baisse', 'C\'est une étoile. Tout le monde s\'est déjà trompé une fois avec celle-là.', ['lantern', 'metal'])] },
    ['Une rame de la chaloupe', 'ship', ['La chaloupe était prête. Le port était à vingt minutes de rame.', 'Personne n\'avait voulu arriver décoiffé.']],
    'Vous jetez la rame aux pieds de l\'Amiral. "Vingt minutes ?" répète-t-il. Son sabre pend, tout à coup, comme un objet qu\'on tient pour quelqu\'un.',
    { who: [20, 11], ground: 'plank', shapes: [[6, 5, 23, 13], [29, 6, 3, 11], [32, 8, 2, 7], [4, 7, 2, 9]], set: [m('mast', null, [1, 1], 2.4, 8, [[11, 12], [25, 12]]), m('barrel', null, [1, 1], 1.1, 1.3, [[7, 16], [8, 15], [29, 16]]), m('crate', null, [1, 1], 1.2, 1.1, [[28, 14]])] }),
  evening('Le bal des miroirs', 'Le Prince', person('scout', ['#e8b890', '#2a1a14', '#8a6a3a', '#e8c878', '#7a3a4a', '#c86a4a', '#f0d890', '#fff0c0']),
    'Un palais de sable, tard. Les invités sont partis. Le Prince se regarde dans sept miroirs, et il n\'aime plus aucun des sept.',
    ['"J\'ai trouvé une ride", dit le Prince. "Là. Non, là. Elle change de place selon le miroir."', '"Couvrez-les. Tous les quatre qui restent. Je ne veux plus les voir. Je veux dire : je ne veux plus qu\'ils me voient."'],
    ['Le dernier miroir couvert, il fait presque sombre. Le Prince se touche le visage du bout des doigts.', '"Si je pouvais le garder comme ce soir", dit-il. Un des draps bouge. Il n\'y a pas de vent.'],
    { kind: 'all', list: [
      g([8, 9], 'Le miroir de l\'entrée', 'Vous le couvrez. Il flattait tout le monde. C\'était son métier.', ['mirror', 'wheat']), g([14, 6], 'Le miroir du matin', 'Vous le couvrez. Celui-là disait la vérité, et on l\'avait mis derrière une plante.', ['mirror', 'metal']),
      g([22, 6], 'Le miroir à main', 'Vous le retournez. Au dos, quelqu\'un a gravé : "Souris, idiot."', ['mirror', 'metal']), g([28, 9], 'Le grand miroir', 'Vous tirez le drap. Pendant une seconde, dans le reflet, le Prince a soixante ans, et il a l\'air bien.', ['mirror', 'wheat'])] },
    ['Un croquis de cuisine', 'letter', ['Dessiné au charbon sur un papier gras, par la cuisinière. Le Prince y rit la bouche pleine, avec le nez de travers.', 'C\'est le seul portrait où on le reconnaît.']],
    'Vous dépliez le croquis. Le reflet se penche, puis il porte la main à son nez. Il est de travers. Il rit, et il oublie de se tenir.',
    { who: [18, 11], room: 'sand', light: [1.7, 0.9, 0.7], set: [m('pillar', 'sand', [1, 1], 1.2, 4.2, [[7, 6], [11, 6], [25, 6], [29, 6]]), m('waterjar', null, [2, 2], 2, 2.4, [[8, 16], [28, 16]]), m('lookingglass', 'metal', [2, 1], 1.9, 3, [[12, 14], [24, 14]])] }),
  evening('Le jardin, à huit heures', 'La Reine', person('mystic', ['#f0d8d0', '#f0f0f8', '#7a8aa8', '#c8d8f0', '#5a6a90', '#8aa8d8', '#e8f0ff', '#ffffff'], 2.5, { wears: ['crown'], glow: '#cfe8ff', human: { cape: true } }),
    'Un jardin blanc. Quelqu\'un vient de passer : il y a des pas partout, et ils ne vont jamais tout droit.',
    ['"Ma sœur repart ce matin", dit la Reine. "Elle a fait le tour du jardin. Je voudrais le refaire, exactement."', '"Elle s\'est assise. Elle a bu à la fontaine, elle avait soif d\'avoir couru. Et puis, devant la rose, elle a ri."'],
    ['À l\'endroit exact où sa sœur a ri, la Reine s\'arrête. Elle ne bouge plus. Elle respire à peine.', '"Voilà. Ici", dit-elle. "Que plus rien ne bouge." Et plus rien ne bouge.'],
    { kind: 'order', wrong: '"Pas dans cet ordre", dit la Reine, très droite. "Elle s\'est assise, elle a bu, elle a ri. Il faut que ce soit exact."', list: [
      g([10, 14], 'Le banc', 'Il y a encore deux places creusées dans la neige. Une petite, et une plus petite qui bougeait sans arrêt.', ['@bench', 1]), g([26, 14], 'La fontaine', 'L\'eau est si froide qu\'elle fait mal aux dents. On rit un peu, malgré soi.', ['conch', 'crystal']), g([18, 6], 'La rose', 'Une rose de givre. Elle est ridicule, elle a un chapeau. Quelqu\'un lui a mis un chapeau.', ['flower', 'crystal'])] },
    ['Une boule de neige', 'egg', ['Elle est posée sur le mur, bien ronde, avec des traces de moufles. Prête à partir.', 'Sa sœur l\'avait gardée pour elle. Elle attendait que la Reine se retourne.']],
    'Vous lancez la boule de neige. Le reflet de la Reine la reçoit en pleine couronne. Il y a un silence. Puis, pour la première fois depuis un siècle, elle cherche de quoi répondre.',
    { ground: 'snow', set: [m('birch', null, [2, 2], 3, 4.4, [[9, 8], [28, 8]], { giant: true }), m('iceflower', null, [2, 2], 2.2, 2.2, [[13, 7], [24, 7]]), m('crystal', 'snow', [1, 1], 0.9, 2, [[7, 12], [30, 12], [12, 17], [25, 17]]), m('snowfolk', null, [2, 1], 2.4, 2.2, [[22, 17]])] }),
  evening('La clairière aux papiers', 'Le Cerf', { body: 'stag', tint: '#7a8a50', glow: '#d8f0a0', tall: 3 },
    'Une clairière. Des papiers pliés pendent aux branches, par centaines. Un cerf très vieux en accroche un de plus.',
    ['"Ce sont les souvenirs de ceux que personne ne pleure", dit le Cerf. "Quelqu\'un doit bien les porter."', '"Il y en a tant que j\'ai perdu le mien. C\'était un matin. J\'étais debout depuis peu, et tout était beaucoup trop haut."'],
    ['Le Cerf lit le papier. Il le relit. Ses yeux vont vers les autres, les trois mille autres, qui attendent.', '"Je n\'ai pas de place pour celui-ci", dit-il enfin. "Vous le garderiez ?" Ce n\'est pas à vous qu\'il parle.'],
    { kind: 'find', right: 3, list: [
      g([8, 10], 'Un papier jauni', '"Elle chantait faux, et fort." Non. Le Cerf hoche la tête : il connaît celui-là par cœur.', ['letter', 'page']), g([13, 6], 'Un papier taché', '"Il a dit qu\'il revenait tout de suite, et il a laissé la porte ouverte." Ce n\'est pas un souvenir de cerf.', ['letter', 'wheat']),
      g([19, 6], 'Un papier plié en quatre', '"Le goût des prunes, l\'été où il y en a eu trop." Vous le remettez vite. Vous avez faim.', ['letter', 'page']), g([25, 7], 'Un papier plié petit', '"Quatre pattes, toutes trop longues. Je tombe. Une langue chaude me relève. Je retombe exprès."', ['letter', 'linen']),
      g([29, 11], 'Un papier neuf', 'Il est blanc. "Celui-là n\'est pas encore arrivé", dit le Cerf.', ['letter', 'linen'])] },
    ['Une touffe de poils doux', 'sheep', ['Accrochée à une ronce, à la hauteur d\'un faon. Ce ne sont pas les siens. C\'est plus clair, et plus chaud.', 'Quelqu\'un se tenait juste à côté.']],
    'Vous tendez la touffe de poils. Le reflet du Cerf la sent longtemps. Ses pattes, tout à coup, ont l\'air trop longues pour lui.',
    { islets: true, ground: 'forestfloor', set: [m('ancient', null, [2, 2], 3.6, 5.4, [[9, 8], [28, 8]], { giant: true }), m('nametree', null, [2, 2], 3.6, 5.2, [[22, 14]]), m('stump', null, [1, 1], 1.5, 0.9, [[11, 16], [26, 17]]), m('mushrooms', null, [1, 1], 1.4, 0.9, [[9, 14], [28, 14]])] }),
  evening('La bague', 'Le Fondeur', person('original', ['#b87a5a', '#2a1a14', '#4a2a20', '#5a2a20', '#2a2020', '#8a3a20', '#e07030', '#ffb060'], 2.6),
    'Une petite forge, le soir. Il fait bon. Sur l\'enclume, un tout petit bout d\'or.',
    ['"J\'ai promis", dit le Fondeur en s\'essuyant le front. "Ce soir. J\'ai promis ce soir."', '"Aidez-moi. On chauffe, on frappe, on trempe. Pas dans le désordre, c\'est de l\'or, pas de la soupe."'],
    ['La bague est finie. Elle brille. Le Fondeur la tourne, la retourne, trouve un défaut, et la remet au feu.', '"Je ne veux pas rompre ma promesse", dit-il aux braises. Les braises lui demandent laquelle. Il ne sait déjà plus très bien.'],
    { kind: 'order', wrong: '"Du calme", dit le Fondeur. "On chauffe. Puis on frappe. Puis on trempe. Je recommence."', list: [
      g([10, 9], 'Le foyer', 'L\'or devient rouge, puis blanc. Il a l\'air d\'une petite étoile qu\'on dérange.', ['hearth', [1, 0.62, 0.2]]), g([18, 7], 'L\'enclume', 'Trois coups. Pas plus : la bague est pour un doigt de six ans.', ['anvil', 'metal']), g([26, 9], 'Le baquet', 'Pschh. Dans la vapeur, on sent le dîner. Il vient de la maison d\'à côté.', ['cup', 'wood'])] },
    ['Un mot sous la porte', 'letter', ['"Papa, tu avais promis de rentrer manger. La bague c\'est pas grave. Il y a de la purée."', 'Voilà donc laquelle c\'était.']],
    'Vous lisez le mot. "De la purée ?" dit le reflet du Fondeur. Son marteau descend tout doucement. "C\'était ÇA, la promesse ?"',
    { round: true, room: 'ash', light: [2.1, 0.9, 0.35], set: [m('forge', null, [2, 2], 3, 3, [[13, 7]]), m('crucible', null, [2, 2], 2.2, 2.4, [[24, 7]]), m('barrel', null, [1, 1], 1.1, 1.3, [[29, 13], [28, 15]]), m('crate', null, [1, 1], 1.2, 1.1, [[7, 14], [8, 16]])] }),
  evening('La page d\'avant', 'Le Bibliothécaire', person('mystic', ['#d8c0b0', '#c8c0d0', '#5a4a6a', '#8a78b0', '#3a3050', '#6a50a0', '#c8a8f0', '#e8d8ff']),
    'Une bibliothèque, tard. Un homme lit debout. Il a un doigt sur une page qu\'il ne tourne pas.',
    ['"Je sais ce qu\'il y a derrière celle-ci", dit le Bibliothécaire. "Je l\'ai lue une fois. C\'est elle, et c\'est la fin."', '"Elle écrivait dans mes marges. Partout. Cela me rendait fou. Retrouvez-les, s\'il vous plaît. Toutes."'],
    ['Il écoute les trois phrases. Il sourit à la première, il rit à la deuxième, et il ferme les yeux à la troisième.', '"Je ne veux plus jamais lire la suivante", dit-il. L\'encre remue. "C\'est faisable", dit l\'encre.'],
    { kind: 'all', list: [
      g([9, 9], 'Un traité d\'étoiles', 'Dans la marge : "Il ronfle. Je mets cela ici, il ne relira jamais ce chapitre."', ['book', [0.72, 0.55, 1]]), g([18, 6], 'Un livre de cuisine', 'Dans la marge : "Ne pas le laisser essayer. Vraiment. On a perdu les rideaux."', ['book', [0.9, 0.6, 0.4]]),
      g([27, 9], 'Un dictionnaire', 'À la lettre T : "Toi. Tu regardes quoi, là ? Je suis dans la pièce d\'à côté."', ['book', [0.5, 0.75, 0.95]])] },
    ['Un marque-page', 'quill', ['Un ruban, juste avant la page. Dessus, de la même écriture : "On s\'arrête là pour ce soir. Viens te coucher."', 'Kovak a pris la page. Il n\'a pas vu le ruban.']],
    'Vous posez le ruban dans la main du reflet. Il le lit avec les doigts. "Elle m\'attendait", dit-il. Il referme son livre.',
    { islets: true, ground: 'wood', set: [m('shelf', null, [3, 1], 3, 3, [[12, 6], [24, 6], [8, 13], [28, 13]]), m('books', null, [1, 1], 1.2, 1.2, [[13, 10], [24, 11], [11, 17]]), m('armillary', null, [2, 2], 2.2, 2.8, [[27, 17]])] }),
  evening('La plume du roi', 'Le Dernier Roi', person('guard', ['#d8a888', '#a87038', '#6a4a30', '#a83a30', '#3a2a30', '#8a2030', '#f0c050', '#ffe8a0'], 2.6, { wears: ['crown'], glow: '#f0c040', human: { cape: true } }),
    'Une salle du trône pleine de chaises. Trois personnes attendent depuis ce matin. Le roi signe des choses.',
    ['"Je veux qu\'aucune histoire de ce royaume ne se perde", dit le roi sans lever les yeux. "C\'est le dernier papier. Après, j\'écoute tout le monde."', '"Dites-leur que j\'arrive. Dites-le à tous les trois."'],
    ['Le roi signe. Il n\'a pas lu. Il se lève enfin, et il va vers les chaises, les bras ouverts.', 'Elles sont vides. Quelqu\'un de très soigné rebouche la plume. "Elles sont en sécurité", dit-il.'],
    { kind: 'all', list: [
      g([10, 12], 'Une marchande qui attend', '"C\'est l\'histoire de ma grand-mère et de l\'ours. Il faut les gestes. Dites-lui que j\'ai besoin de place."', ['chair', 'cloth1']), g([18, 17], 'Un soldat qui attend', '"La mienne est courte : on a perdu. Mais il y avait un chien. C\'est surtout l\'histoire du chien."', ['chair', 'cloth2']),
      g([26, 12], 'Une petite fille qui attend', '"La mienne, je l\'invente en même temps. Pour l\'instant, il y a une chaise."', ['chair', 'cloth3'])] },
    ['Une histoire drôle', 'books', ['Notée sur une serviette, avec trois ratures et une tache. La chute manque.', 'Il faut la raconter pour la connaître. Elle change à chaque fois. C\'est comme cela qu\'on sait qu\'elle est vivante.']],
    'Vous racontez l\'histoire drôle. Mal. Le reflet du Dernier Roi la connaît autrement, et il ne peut pas s\'empêcher de vous reprendre.',
    { round: true, room: 'cloth1', light: [1.9, 1.3, 0.5], set: [m('pillar', 'wheat', [1, 1], 1.2, 4.6, [[10, 8], [14, 6], [23, 6], [27, 8]]), m('candle', 'linen', [1, 1], 0.8, 2.4, [[15, 7], [21, 7], [8, 17], [28, 17]])] }),
  evening('La nuit de l\'orage', 'Le Berger', person('scout', ['#c89878', '#8a8078', '#4a3a28', '#8a7a58', '#3a3428', '#6a6248', '#a89a70', '#e0d0a0']),
    'Une lande, l\'orage au bord. On entend des cloches de tous les côtés, et aucune au même endroit.',
    ['"Cent trente-six", dit le Berger. "Il m\'en manque quatre. Elles ne sont pas loin, je les entends."', '"Ramenez-les-moi avant l\'éclair. Toutes. Je ne dors pas, s\'il en manque une."'],
    ['"Cent quarante." Le Berger s\'assoit, enfin. Puis le tonnerre roule, et le troupeau frémit comme de l\'herbe.', '"Que plus une seule ne bouge", dit-il. "Rien que cette nuit." Le vent s\'arrête pour écouter.'],
    { kind: 'all', list: [
      g([7, 9], 'Une brebis vexée', 'Elle vous suit à trois pas, pour bien montrer que c\'est son idée.', ['sheep', 'linen']), g([14, 6], 'Un agneau perché', 'Il est monté sur le rocher. Il n\'a pas prévu la descente. Vous le portez. Il est très chaud.', ['sheep', 'linen']),
      g([28, 8], 'Un vieux bélier', 'Il regardait l\'orage. Il l\'a regardé encore un peu, puis il est venu.', ['sheep', 'rock']), g([28, 15], 'Une brebis qui dort', 'Dans tout ce bruit. Vous la réveillez en vous excusant.', ['sheep', 'linen'])] },
    ['Un sifflet de berger', 'conch', ['Il est resté autour du piquet. Il avait un chien. Le chien les aurait gardées toute la nuit, sans pacte, pour rien, en remuant la queue.', 'Il n\'a pas sifflé. Il n\'a pas voulu le réveiller.']],
    'Vous sifflez. Quelque part, très loin, quelque chose aboie de joie. Le reflet du Berger tourne la tête, et cela craque comme un caillou qui s\'ouvre.',
    { who: [17, 11], ground: 'grass', light: [0.9, 1.1, 1.5], set: [m('rockC', 'rock', [2, 2], 2.2, 3.4, [[11, 14], [24, 6]]), m('rockA', 'rock', [1, 1], 1.4, 1, [[21, 16], [8, 13], [30, 11]]), m('dead', null, [1, 1], 2.4, 3.8, [[13, 17]]), m('signpile', null, [1, 1], 1.6, 2.4, [[22, 9]])] }),
  evening('Le dernier pain', 'L\'enfant aux comptes', person('original', ['#d8a888', '#8a6030', '#5a4028', '#a08050', '#4a3a28', '#7a5a30', '#c8a050', '#e8d090'], 1.75),
    'Une cuisine, un hiver sans grain. Trois bols, un pain. Un petit garçon très maigre coupe avec une règle.',
    ['"Je sais compter", dit l\'enfant. "Alors c\'est moi qui partage. Les petits d\'abord. Puis grand-mère. Puis moi."', '"Après, c\'est l\'addition, et l\'addition, elle tombe toujours sur moi."'],
    ['Il reste des miettes. L\'enfant les compte. Il y en a onze. Il mange la onzième, et il range les autres.', '"Je ne veux plus jamais avoir faim", dit-il à la soupe vide, où il y a déjà quelqu\'un.'],
    { kind: 'order', wrong: '"Non", dit l\'enfant, sévère. "Les petits, grand-mère, moi. Il y a un ordre. Sans ordre, il n\'y a que des gens qui ont faim."', list: [
      g([9, 11], 'Les bols des petits', 'Ils mangent sans parler. Puis ils parlent sans s\'arrêter.', ['cup', 'cloth4']), g([18, 6], 'Le bol de grand-mère', 'Elle dit qu\'elle n\'a pas faim. Elle le dit très bien. Elle l\'a beaucoup dit.', ['cup', 'cloth3']), g([27, 11], 'Le bol de l\'enfant', 'Le morceau est plus petit que prévu. Il recompte. Il ne s\'est pas trompé.', ['cup', 'wood'])] },
    ['Un quignon caché', 'corn', ['Derrière le bol de grand-mère, dans un torchon : la moitié de sa part. "Pour celui qui compte."', 'Il ne l\'a jamais trouvé. Il avait déjà fini l\'addition.']],
    'Vous donnez le quignon au reflet du Régisseur. Il le pèse, il le mesure, puis il mord dedans. Il a faim. Il pleure de joie.',
    { who: [18, 12], room: 'wood', set: [m('sideboard', null, [3, 1], 3.4, 2.8, [[12, 6]]), m('bench', null, [2, 1], 2, 0.9, [[24, 7], [13, 15]]), m('crate', null, [1, 1], 1.1, 1, [[8, 17], [29, 7]]), m('barrel', null, [1, 1], 1.1, 1.3, [[29, 16]])] }),
  evening('Le grand sommeil', 'La Dragonne', { model: 'dragon', tint: '#d8c8a8', tall: 3.4 },
    'Une grève blanche, très loin. Une dragonne est couchée en rond autour de rien.',
    ['"Ils étaient sept", dit la Dragonne sans ouvrir les yeux. "Je les revois quand je dors. Alors je dors."', '"Le matin me gêne. Il commence toujours pareil : l\'eau, puis l\'oiseau, puis quelqu\'un qui appelle. Faites-les taire."'],
    ['Plus un bruit. La Dragonne soupire, et la grève entière monte et descend.', '"Encore une fois", dit-elle. "Une seule." Quelqu\'un emporte le réveil sur la pointe des pieds.'],
    { kind: 'order', wrong: 'La Dragonne grogne. "L\'eau, d\'abord. Puis l\'oiseau. Puis celui qui appelle. J\'ai l\'oreille fine."', list: [
      g([8, 11], 'Le filet d\'eau', 'Vous posez un caillou. L\'eau fait un détour, vexée, et se tait.', ['conch', 'crystal']), g([18, 5], 'L\'oiseau du matin', 'Vous mettez un doigt sur vos lèvres. L\'oiseau est très étonné. Personne ne le lui avait jamais demandé.', ['leafgold', 'linen']), g([28, 11], 'Ce qui appelle', 'C\'est tout petit. Cela appelle "maman". Vous croyez à un écho. Vous dites chut.', ['egg', 'bone'])] },
    ['Un éclat de coquille', 'egg', ['Il est neuf. Il est tiède. À l\'intérieur, des traces de griffes minuscules.', 'Ce n\'était pas un écho. Quelqu\'un est né pendant qu\'elle rêvait des autres.']],
    'Vous montrez la coquille. Le reflet de la Dragonne ouvre un œil, puis l\'autre, puis tout le reste. "On m\'a appelée ?" dit-elle.',
    { islets: true, ground: 'sand', set: [m('rib', 'bone', [1, 1], 3, 4.6, [[10, 7], [14, 16], [23, 16], [26, 7]]), m('crystal', 'bone', [1, 1], 0.8, 1.6, [[13, 5], [24, 5], [30, 14], [6, 14]]), m('rockA', 'linen', [1, 1], 1.4, 0.8, [[11, 14], [26, 14]])] }),
  evening('La nuit de fièvre', 'La malade', person('scout', ['#f0c8b8', '#e8e0d8', '#5a7a7a', '#d8e8e0', '#4a6a6a', '#6ab0a8', '#a8f0e0', '#e0fff0'], 1.8),
    'Une chambre sous la terre. Une petite fille a trop chaud, et les lampes lui font mal aux yeux.',
    ['"Éteignez", dit-elle. "Les grandes. Elles sont toutes les trois méchantes."', '"Pas la petite. La petite, elle est gentille. Elle reste."'],
    ['Il fait noir, et au milieu du noir, une seule petite lumière. La fillette la regarde. Ses yeux se ferment.', '"Je peux la garder ?" demande-t-elle. "Juste cette nuit ?" Le noir dit oui.'],
    { kind: 'set', want: [true, true, false, true], list: [
      { ...g([8, 10], 'La grande lampe rouge', 'Vous la soufflez. Elle s\'éteint en râlant.', ['candle', 'cloth1']), off: 'Vous la rallumez. "Aïe", dit la petite voix.' }, { ...g([13, 6], 'La grande lampe jaune', 'Vous la soufflez. On voit déjà mieux les étoiles du plafond.', ['candle', 'wheat']), off: 'Vous la rallumez. "Non, elle aussi", dit la petite voix.' },
      { ...g([20, 6], 'La toute petite lampe', 'Vous la soufflez. "Oh", dit la fillette. C\'est le plus petit "oh" du monde.', ['candle', 'linen']), off: 'Vous la rallumez. La fillette ne dit rien, mais on l\'entend sourire.' }, { ...g([28, 10], 'La grande lampe blanche', 'Vous la soufflez. L\'ombre du lit cesse de faire peur.', ['candle', 'crystal']), off: 'Vous la rallumez. "Elle recommence", dit la petite voix.' }] },
    ['Un mot du médecin', 'letter', ['Glissé sous le verre d\'eau, daté du lendemain matin : "37. Guérie. La laisser dormir, puis la laisser courir."', 'Personne n\'a osé la réveiller pour le lui lire.']],
    'Vous lisez le mot du médecin. "Guérie ?" dit le reflet de la Reine d\'en bas. "Depuis QUAND ?" Elle cherche ses chaussures.',
    { islets: true, ground: 'moss', set: [m('glowcap', 'glow', [2, 2], 2.6, 3.4, [[7, 14], [29, 14]], { light: [0.35, 1.3, 1.3] }), m('glowcap', 'crystal', [1, 1], 1.2, 1.5, [[11, 9], [25, 7], [24, 16]]), m('mushrooms', null, [1, 1], 1.4, 0.9, [[12, 16], [30, 10]])] }),
  evening('Le dernier jour d\'automne', 'Le Grand Cerf roux', { body: 'stag', tint: '#c86a30', glow: '#ffd080', tall: 3 },
    'Un village au pied des arbres rouges. On a sorti des chaises. Trois vieux regardent une feuille, la seule qui reste.',
    ['"Quand elle tombera, ils rentreront", dit le Cerf. "Et il fera froid, et je ne les reverrai peut-être pas."', '"Asseyez-vous avec eux. Un moment avec chacun. Moi, je surveille la feuille."'],
    ['Le Cerf n\'a pas quitté la feuille des yeux. Derrière lui, on replie les chaises, une à une. On lui dit bonsoir. Il n\'entend pas.', '"Qu\'elle tienne", dit-il. Elle tient.'],
    { kind: 'all', list: [
      g([10, 14], 'La chaise d\'Ambre', '"Je la vois à peine, cette feuille", dit-elle. "Je viens pour le cerf. Il est beau, hein ?"', ['chair', 'cloth1']), g([18, 16], 'La chaise de Colin', '"Tous les ans on dit que c\'est la dernière. Et puis il y a de la soupe, et on oublie."', ['chair', 'cloth4']),
      g([26, 14], 'La chaise de Suzon', '"Vous savez ce que j\'aime ? Après. Quand elles sont toutes par terre, et qu\'on marche dedans."', ['chair', 'cloth3'])] },
    ['Un bourgeon', 'leafgold', ['Sur la même branche, juste derrière la feuille. Il est déjà là. Il pousse un peu dessus, d\'ailleurs, depuis des semaines.', 'Le Cerf l\'aurait vu, en regardant deux doigts plus loin.']],
    'Vous montrez le bourgeon. Le reflet du Cerf roux quitte la feuille des yeux, juste une seconde. Cela suffit : elle tombe, et c\'est très joli.',
    { ground: 'forestfloor', set: [m('oak', null, [2, 2], 3.4, 4.8, [[7, 9], [29, 9]], { giant: true }), m('ancient', null, [2, 2], 3.6, 5.4, [[13, 6]], { giant: true }), m('leaf', null, [1, 1], 1.4, 0.8, [[22, 13], [14, 12], [24, 17], [11, 17]]), m('bench', null, [2, 1], 2, 0.9, [[23, 6]])] }),
  evening('Le noir de l\'eau', 'Le petit crabe', { body: 'wreckcrab', back: 'shell', tint: '#e07050', glow: '#ffd0a0', tall: 1.5 },
    'Le fond de la mer, la nuit. Un crabe pas plus grand qu\'un chien se tient au milieu d\'un rond de sable. Il ne le quitte pas.',
    ['"Il y a trois choses", dit le petit crabe, sans bouger les yeux. "Là, là et là. Elles me regardent."', '"Allez voir, vous. Vous êtes grand. Toutes les trois. Et revenez me dire."'],
    ['"C\'est tout ?" dit le petit crabe. Il réfléchit. "Mais demain soir, il fera encore noir."', '"Je ne veux plus avoir peur", dit-il. Le noir de l\'eau s\'approche, très gentiment, et prend la peur. Il prend aussi l\'eau.'],
    { kind: 'all', list: [
      g([8, 8], 'La première chose', 'C\'est une ancre. Elle est là depuis cent ans. Elle ne regarde rien, elle se repose.', ['@rockC', 2.2, [0.2, 0.24, 0.34]]), g([18, 5], 'La deuxième chose', 'C\'est un poisson très gros et très endormi. Il a de la mousse sur le dos, et il fait des bulles.', ['@rockB', 1.7, [0.24, 0.3, 0.4]]),
      g([28, 8], 'La troisième chose', 'Il n\'y a rien. Ah, si : deux petits yeux, tout en bas, qui vous regardent, terrifiés.', ['@rockA', 1.5, [0.26, 0.22, 0.36]])] },
    ['Un coquillage habité', 'conch', ['Il y a quelqu\'un dedans : un autre petit crabe. Il tremble.', '"Il y a un monstre, là-bas, au milieu du rond de sable", chuchote-t-il. "Il ne bouge jamais. Il me regarde."']],
    'Vous posez le coquillage. Une petite pince en sort et fait signe. "C\'était toi, le monstre ?" dit le reflet du Crabe. "Non, toi !" Ils rient.',
    { islets: true, ground: 'sand', light: [0.5, 1.1, 1.8], set: [m('coral', 'pink', [2, 2], 2.6, 3, [[7, 14], [29, 14]]), m('coral', 'teal', [1, 1], 1.4, 1.8, [[12, 8], [24, 8], [13, 17], [25, 17]]), m('oyster', null, [2, 2], 2.4, 1.6, [[23, 13]])] }),
  evening('La diligence de quatre heures', 'Le Maire', person('original', ['#d8a888', '#b8b0a8', '#4a3a3a', '#6a5a7a', '#3a3040', '#4a3a5a', '#d8b060', '#f0d890']),
    'Une place, quatre heures moins une. Une diligence attend. Une jeune femme aussi, et son père ne trouve plus ses mots.',
    ['"Elle part étudier les étoiles", dit le Maire. "J\'avais préparé un discours. Je l\'ai mis dans le chapeau. Il est resté dans la malle."', '"La malle, vite. Puis le chapeau. Puis je lui tiens la main, et je parle."'],
    ['Le Maire tient la main de sa fille. Il ouvre la bouche. La cloche de quatre heures prend son élan.', '"Une minute", dit-il. "Une seule minute de plus." La cloche reste en l\'air.'],
    { kind: 'order', wrong: '"Non, non, la malle d\'abord !" dit le Maire. "Le chapeau est dedans. Puis la main. Ah, mon Dieu, l\'heure."', list: [
      g([9, 13], 'La malle', 'Des livres, des bas, une lunette, et un chapeau de maire que quelqu\'un a mis là pour faire une farce.', ['box', 'wood']), g([18, 6], 'Le chapeau', 'Le discours est plié dedans. Il fait neuf pages. Il commence par "Mesdames, messieurs, ma fille".', ['cake', 'metal']), g([27, 13], 'La main de sa fille', 'Elle a mis des gants. Elle en enlève un.', ['chair', 'cloth2'])] },
    ['Un billet de diligence', 'letter', ['Il est tombé sous le marchepied. Aller-retour. Le retour est pour le dimanche.', 'Elle allait le lui dire. Il ne lui a pas laissé le temps.']],
    'Vous tendez le billet au reflet du Maire. "Dimanche ?" lit-il. "Elle revenait DIMANCHE ?" Il se met à préparer la chambre.',
    { who: [21, 12], ground: 'cobble', shapes: [{ round: [18, 12, 14, 8], even: true }], light: [1.8, 1.3, 0.6], set: [m('clocktower', null, [3, 2], 3.2, 6, [[13, 7]], { light: [2, 1.4, 0.6] }), m('supplywagon', null, [4, 2], 5, 3.8, [[25, 7]]), m('lamp', null, [1, 1], 0.8, 2.8, [[7, 9], [29, 9], [13, 17], [24, 17]])] }),
  evening('Trois coups de ciseaux', 'Le Patron', { body: 'mannequin', tint: '#e0cfa8', glow: '#e06060', tall: 2.5 },
    'Un atelier de couture, au fond du Pays Cousu. Un patron de papier attend sur la table, parfaitement plat.',
    ['"Je suis un modèle", dit le Patron. "Tout le monde me trouve juste. Personne ne m\'a jamais porté."', '"Faites comme si. On coupe, on épingle, on coud. Une fois. Pour voir ce que cela fait."'],
    ['C\'est une très petite chemise, un peu de travers. Le Patron la regarde comme on regarde la mer.', '"Je voudrais servir", dit-il. "Une fois." Quelqu\'un le déplie, le trouve parfait, et cherche un clou.'],
    { kind: 'order', wrong: '"On ne coud pas ce qu\'on n\'a pas épinglé", dit le Patron. "On coupe, on épingle, on coud. C\'est la seule chose dont je sois sûr."', list: [
      g([9, 9], 'Les ciseaux', 'Vous suivez les pointillés. Vous dépassez. Le Patron ne dit rien, il est très bien élevé.', ['@block', 0.9, [0.75, 0.75, 0.85]]), g([18, 7], 'Les épingles', 'Une dans le tissu, une dans le tissu, une dans votre doigt.', ['flower', 'cloth1']), g([27, 9], 'Le fil', 'Rouge. Il n\'y avait plus que du rouge. Cela se voit beaucoup, et c\'est tant mieux.', ['spool', 'cloth1'])] },
    ['Une chemise usée', 'box', ['Trouvée derrière la porte. Le col est mordu, les coudes sont troués, il y a de la confiture partout.', 'Quelqu\'un l\'a faite d\'après lui, et un enfant l\'a portée trois ans. Il avait servi. Personne ne le lui a dit.']],
    'Vous dépliez la chemise trouée. "De la confiture ?" dit le reflet du Patron. "Sur MOI ?" C\'est le plus beau jour de sa vie.',
    { who: [18, 12], room: 'cloth4', set: [m('spool', 'cloth2', [2, 2], 2, 2.4, [[8, 15], [28, 15]]), m('button', 'cloth1', [1, 1], 1.1, 1.1, [[13, 17], [23, 17], [29, 11]]), m('needle', 'cloth3', [1, 1], 0.8, 3.6, [[7, 7], [29, 7]])] }),
  evening('Le point final', 'L\'auteur', person('mystic', ['#d8b8a0', '#4a4a5a', '#3a3a4a', '#d8d0c0', '#2a2a3a', '#4a4a7a', '#b8b0d8', '#f0e8d8']),
    'Une chambre pleine de papier. Un homme a écrit neuf cent douze pages. Il lui manque un signe.',
    ['"Il me faut le point final", dit l\'auteur. "Il est par là. Je les ai tous fait tomber de la boîte."', '"C\'est celui qui n\'attend rien. Les autres attendent tous quelque chose."'],
    ['Le point est dans sa main. L\'auteur l\'approche de la page. Sa main tremble. Il l\'éloigne.', '"Si je le pose, ils meurent tous", dit-il. "Et si elle ne finissait pas ?" L\'encrier trouve l\'idée très belle.'],
    { kind: 'find', right: 4, list: [
      g([8, 9], 'Un signe qui se retourne', 'C\'est un point d\'interrogation. Il vous demande si vous êtes sûr.', ['quill', 'page']), g([13, 6], 'Un signe qui retient son souffle', 'C\'est une virgule. Elle attend la suite. Elle attendra toujours la suite.', ['quill', 'cloth2']),
      g([20, 6], 'Trois signes qui se suivent', 'Des points de suspension… Vous les reposez. Ils n\'ont pas l\'air d\'avoir remarqué…', ['quill', 'cloth4']), g([28, 9], 'Un signe qui crie', 'Un point d\'exclamation ! Il attend qu\'on le regarde !', ['quill', 'cloth1']),
      g([26, 15], 'Un tout petit signe, assis', 'Il ne demande rien. Il est rond, il est calme. Il a fini.', ['coal', 'metal'])] },
    ['Une page blanche', 'letter', ['La neuf cent quatorzième. Il l\'avait déjà glissée dans la machine, sans y penser. En haut, il y a écrit : "Le lendemain,"', 'Ses mains savaient. C\'est la tête qui avait peur.']],
    'Vous tendez la page blanche. "Le lendemain", lit le reflet du Correcteur. Il cherche son crayon. Il ne vous regarde presque plus.',
    { islets: true, ground: 'page', set: [m('inkwell', null, [2, 2], 2, 2, [[9, 14]]), m('quill', 'page', [1, 1], 1, 3.4, [[7, 6], [29, 6]]), m('books', null, [1, 1], 1.2, 1.3, [[12, 11], [23, 10], [13, 16]]), m('letter', null, [2, 1], 2, 3, [[24, 17]])] }),
  evening('La partie de cache-cache', 'Le petit dernier', person('scout', ['#f0c0a0', '#c87830', '#6a4a30', '#e07a7a', '#4a5a8a', '#7ab0d8', '#f0d870', '#fff0b0'], 3),
    'La nappe des géants, un jour d\'anniversaire. Un enfant grand comme une maison est assis, les mains sur les yeux.',
    ['"Quatre-vingt-dix-sept", dit l\'enfant. "Quatre-vingt-dix-huit. Ils jouent avec moi. C\'est moi qui compte."', '"J\'ai le droit de regarder ? Non. Regardez, vous. Partout où on peut se cacher."'],
    ['"Quatre-vingt-dix-neuf." L\'enfant s\'arrête. Il ne dit pas le dernier. S\'il le dit, il faudra se lever, et peut-être qu\'il n\'y aura personne.', '"On m\'a dit de rester assis", dit-il. On frappe à la porte, tout doucement.'],
    { kind: 'all', list: [
      g([8, 13], 'Derrière la grande tasse', 'Personne. Mais la porcelaine est tiède, là où quelqu\'un s\'est appuyé.', ['cup', 'china']), g([18, 6], 'Derrière le gâteau', 'Personne. Il manque un peu de crème, à la hauteur d\'un doigt.', ['cake', 'cloth1']), g([28, 13], 'Sous la serviette', 'Personne. Un rire étouffé, tout près, ou alors c\'est le vent dans la nappe.', ['box', 'linen'])] },
    ['Un mouchoir noué', 'flower', ['C\'était le bandeau du jeu. Dedans, un petit mot : "On est derrière le grand sel. Dépêche-toi, il y en a un qui a envie de faire pipi."', 'Ils l\'ont attendu longtemps. C\'était une très bonne cachette.']],
    '"CENT !" criez-vous. Le reflet du Convive ouvre les yeux d\'un coup. "J\'arrive !" dit-il. Il a complètement oublié qu\'il se battait.',
    { shapes: [{ round: [18, 12, 16, 9], even: true }], ground: 'cloth1', set: [m('cake', 'cloth4', [3, 3], 3.4, 4, [[12, 8]]), m('cup', 'china', [2, 2], 2.4, 2.4, [[24, 8]]), m('candle', 'cloth4', [1, 1], 0.9, 3.2, [[7, 9], [29, 9], [13, 17], [24, 17]])] }),
  evening('Une assiette de plus', 'La mère des géants', person('guard', ['#e8b898', '#8a4a28', '#6a4a30', '#d87a5a', '#4a3a4a', '#a84a4a', '#f0d0a0', '#fff0d0'], 4),
    'Midi, à la Table. On met le couvert. On rit déjà, sans savoir encore de quoi.',
    ['"Vous tombez bien", dit la mère des géants. "Il y a quelqu\'un à la porte, un petit monsieur très poli. On l\'invite."', '"La nappe, les tasses, et puis on appelle tout le monde. Allez, allez, cela va être froid."'],
    ['Ils rient. C\'est un rire énorme, chaud, avec de la soupe dedans. Sur le pas de la porte, le petit monsieur n\'a jamais rien entendu d\'aussi beau.', '"Il ne faut pas que cela s\'arrête", dit Kovak. Il ne l\'a dit à personne. C\'est la seule fois où il a demandé pour lui.'],
    { kind: 'order', wrong: '"La nappe d\'abord, mon cœur", dit la mère des géants. "Puis les tasses. On appelle quand c\'est prêt, sinon ils mangent debout."', list: [
      g([9, 10], 'La nappe', 'Vous tirez de toutes vos forces. Elle avance d\'un doigt. On vous félicite.', ['bed', 'linen']), g([18, 6], 'Les tasses', 'Vous en poussez une. C\'est comme pousser un puits. On vous félicite encore.', ['cup', 'china']), g([27, 10], 'La cloche du repas', 'Vous vous pendez à la corde. DONG. Le sol tremble : ils arrivent, tous, en courant.', ['bell', [0.95, 0.7, 0.3]])] },
    ['Une toute petite assiette', 'pearl', ['Posée au bout de la table. Il a fallu la fabriquer exprès, avec un bouton. Une miette est déjà dedans. À côté, un nom sur un carton : "Le monsieur poli".', 'On lui avait mis une place. Il ne l\'a pas vue. Il n\'était jamais venu à l\'idée de Kovak de regarder en bas.']],
    'Vous posez la toute petite assiette. Le reflet de la Tablée s\'arrête de mâcher. "Il n\'a pas eu sa miette ?" Toute la salle se tait, très embêtée.',
    { shapes: [{ round: [18, 12, 16, 9], even: true }], ground: 'linen', set: [m('cup', 'china', [3, 3], 3.2, 3.6, [[12, 13], [25, 14]]), m('fork', null, [1, 1], 1.1, 5, [[7, 13], [13, 6]]), m('knife', null, [1, 1], 1.1, 5, [[23, 6], [30, 13]])] }),
  evening('Le jour de l\'ouverture', 'La première visiteuse', person('scout', ['#d8a890', '#5a3a28', '#5a4a3a', '#a86a8a', '#3a3a4a', '#6a8a7a', '#d8c080', '#f0e0b0']),
    'Une galerie toute neuve. Cela sent la peinture. Une femme est debout devant une vitrine, son manteau sur le bras.',
    ['"Je ne reste pas", dit-elle. "Je viens reprendre une chose, et je rentre. Mais il n\'y a personne à la caisse."', '"C\'est triste, ces chaises. Elles tournent toutes le dos aux gens. Aidez-moi, on va les mettre en face."'],
    ['Quatre chaises en rond, comme à la maison. La femme s\'assoit, pour essayer. "Oh, on est bien", dit-elle.', '"Je vous apporte du thé ?" demande quelqu\'un derrière elle. "Une tasse, alors", dit-elle. "Une seule."'],
    { kind: 'all', list: [
      g([10, 10], 'Une chaise tournée vers le mur', 'Vous la tournez. Elle grince de soulagement.', ['chair', 'wood']), g([26, 10], 'Une chaise tournée vers la vitrine', 'Vous la tournez. Le siège est encore tiède, alors que rien n\'a ouvert.', ['chair', 'wood']), g([11, 16], 'Une chaise tournée vers la porte', 'Vous la tournez. Vous auriez peut-être dû laisser celle-là.', ['chair', 'cloth1']), g([25, 16], 'Une chaise à votre taille', 'Vous la tournez, sans vous asseoir. Elle vous attend, elle a l\'habitude.', ['chair', 'wood'])] },
    ['La clé de la sortie', 'mirror', ['Elle est sur la porte, côté intérieur. Une petite étiquette pend au bout : "Quand vous voulez."', 'Kovak ne ferme jamais. Personne n\'a jamais essayé la poignée.']],
    'Vous faites tinter la clé. Dans le reflet du Public, vingt têtes se tournent en même temps. "C\'était ouvert ?" demandent-ils, tous, un peu gênés.',
    { who: [18, 8], room: 'cloth3', set: [m('lookingglass', 'wood', [2, 1], 1.9, 3.2, [[12, 6], [24, 6]]), m('bench', null, [2, 1], 2, 0.9, [[18, 5]]), m('candle', 'linen', [1, 1], 0.8, 2.4, [[7, 7], [29, 7], [7, 17], [29, 17]])] }),
  evening('Le casier de Personne', 'Personne', person('mystic', ['#c8c0d8', '#d8d0e8', '#5a5070', '#a8a0c0', '#4a4460', '#7a70a0', '#c8c0e8', '#f0ecff'], 2.4),
    'Une remise pleine de petites cases. Une ombre très polie cherche, une bougie à la main.',
    ['"J\'avais un nom en entrant", dit l\'ombre. "Je l\'ai posé une seconde. On m\'a dit qu\'on me le garderait."', '"Appelez-les, s\'il vous plaît. Un nom, quand c\'est le bon, cela se retourne."'],
    ['L\'ombre lève l\'étiquette vers la bougie. Elle remue les lèvres. Puis elle repose tout, très vite.', '"Il est joli", dit-elle. "Gardez-le encore un peu. J\'aurais peur de le perdre." Et voilà.'],
    { kind: 'find', right: 1, list: [
      g([8, 10], 'Une case qui brille', 'Vous appelez. Elle brille un peu plus. C\'est un nom de théâtre, il ne se retourne que pour être vu.', ['letter', 'crystal']), g([14, 6], 'Une case poussiéreuse', 'Vous appelez, à tout hasard. Au fond, quelque chose se retourne d\'un coup, comme un chat qui dormait.', ['letter', 'page']),
      g([22, 6], 'Une case fermée à clé', 'Vous appelez. Silence. Quelqu\'un a perdu ce nom exprès.', ['letter', 'metal']), g([28, 10], 'Une case pleine à craquer', 'Vous appelez. Ils répondent tous "présent". C\'est un prénom à la mode.', ['letter', 'cloth4']), g([27, 16], 'Une case marquée "voyageur"', 'Vous appelez. Il n\'y a rien dedans. C\'est vous qui vous retournez.', ['letter', 'linen'])] },
    ['Une étiquette vierge', 'quill', ['Il y a un crayon attaché à la ficelle. C\'est tout.', 'Un nom, cela se perd, cela se retrouve. Cela peut aussi s\'écrire à la main, un soir, sur un genou.']],
    'Vous tendez l\'étiquette et le crayon. "N\'importe lequel ?" demande le reflet de Personne. Il en écrit un. Il pleure. Il le trouve magnifique.',
    { islets: true, ground: 'linen', set: [m('shelf', null, [3, 1], 3, 3, [[18, 5], [9, 13], [28, 13]]), m('letter', null, [2, 1], 2, 3, [[11, 17], [22, 17]]), m('pillar', 'page', [1, 1], 0.9, 1.6, [[7, 7], [29, 7]])] }),
  evening('La nuit de Lou', 'Alban', person('scout', ['#d8a888', '#8a5a30', '#5a4030', '#6a7a9a', '#3a3a4a', '#4a5a8a', '#d8a050', '#ffd890']),
    'La petite maison, à Clairval. Vous la connaissez. La fenêtre n\'est pas encore murée. Dans le petit lit, quelqu\'un respire vite.',
    ['"Chut", dit Alban. "Lou s\'endort si on fait tout comme il faut. La couverture, l\'histoire, et la veilleuse à la fin."', '"Il ne faut pas se tromper. Je crois que si on ne se trompe pas, le matin peut attendre un peu."'],
    ['Lou dort. Alban ne dort pas. Il descend au puits, il se penche, et il dit quelque chose à son reflet.', 'Personne n\'a frappé à la porte, ce soir-là. Il n\'y avait encore personne pour frapper.'],
    { kind: 'order', wrong: '"Non", dit une petite voix dans le lit. "D\'abord la couverture. Après l\'histoire. Après la veilleuse. Papa le sait, d\'habitude."', list: [
      g([11, 9], 'La couverture', 'Vous la remontez jusqu\'au menton. "Plus haut", dit la petite voix. Vous la remontez jusqu\'au nez.', ['bed', 'linen']), g([18, 6], 'L\'histoire', '"C\'est l\'histoire de sept bonshommes et d\'un feu", lit Alban. "Et du soleil", dit la petite voix. "Tu oublies toujours le soleil."', ['books', 'page']), g([26, 9], 'La veilleuse', 'Elle fait un rond sur le plafond. "On dirait le matin", dit la petite voix. Puis plus rien.', ['candle', 'linen'])] },
    ['Le dos du dessin', 'letter', ['Le dessin, vous l\'avez déjà vu : un feu, sept bonshommes, un soleil. Personne ne l\'avait jamais retourné.', 'Derrière, il y a écrit : "Pour papa. Demain, tu ouvres la fenêtre. Même si je dors."']],
    'Vous retournez le dessin. Le reflet d\'Alban lit, et relit. Puis il regarde le mur, à l\'endroit où il y avait une fenêtre, et ses bras retombent.',
    { who: [14, 11], room: 'wood', light: [1.5, 1, 0.55], set: [m('sideboard', null, [3, 1], 3.2, 2.6, [[23, 5]]), m('bench', null, [2, 1], 2, 0.9, [[12, 14]]), m('candle', 'linen', [1, 1], 0.7, 1.4, [[8, 7], [29, 14]]), m('barrel', null, [1, 1], 1, 1.2, [[29, 6]])] }),
];
if (LIST.length !== HALLS.length) throw new Error('Il faut un soir par salle de la Cour.');

export const eveningId = number => 'court.s' + number;
export const EVENINGS = LIST.map((entry, i) => ({ ...entry, number: i + 1, id: eveningId(i + 1), hall: hallId(i + 1), foe: hallId(i + 1) + '.boss', keep: eveningId(i + 1) + '.laisse', xp: Math.round(bandXp(i + 1) * 0.06) }));
export const EVENING_OF = Object.fromEntries(EVENINGS.map(one => [one.id, one]));
const BY_FOE = Object.fromEntries(EVENINGS.map(one => [one.foe, one]));
export const broughtBack = (game, one) => game.looted.includes(one.keep);
export const eveningsBack = game => EVENINGS.filter(one => broughtBack(game, one));
// What was found, if this foe is the one it was left by.
export const troubledBy = (game, foe) => (BY_FOE[foe] && broughtBack(game, BY_FOE[foe]) ? BY_FOE[foe] : null);

// What must be true for the evening to be over: the condition of a lair.
const gestureId = i => 'geste-' + (i + 1);
function conditionOf({ kind, list, right, want }) {
  if (kind === 'find') return { done: [gestureId(right)] };
  if (kind === 'set') return { set: Object.fromEntries(list.map((_, i) => [gestureId(i), want[i]])) };
  return { done: list.map((_, i) => gestureId(i)) };
}

// Walls behind and beside a room; everywhere else the set ends on dark water.
function float(area, walls) {
  const { width, height, blocked, tiles, colors } = area, open = (x, y) => blocked[y]?.[x] === false || colors[y]?.[x] === 'slate';
  const sea = [];
  for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) {
    if (!blocked[y][x] || tiles[y][x] === 'I' || tiles[y][x] === '~') continue;
    const wall = walls && (open(x, y + 1) || open(x - 1, y + 1) || open(x + 1, y + 1)) && !open(x, y - 1) && y < 8;
    if (!wall) sea.push([x, y]);
  }
  for (const [x, y] of sea) { tiles[y][x] = (x + y * 2) % 5 ? '~' : '-'; colors[y][x] = 'water'; }
}

// The set stands in the middle of a map of the common size, with water all round.
const WIDE = 65, HIGH = 27, SHIFT = 14;
function moor(area) {
  const { width, height } = area, pad = (rows, value) => [...rows.map(row => [...Array(SHIFT).fill(value), ...row, ...Array(WIDE - width - SHIFT).fill(value)]), ...Array.from({ length: HIGH - height }, () => Array(WIDE).fill(value))];
  const partAt = area.partAt;
  Object.assign(area, { width: WIDE, height: HIGH, tiles: pad(area.tiles, '~'), colors: pad(area.colors, 'water'), blocked: pad(area.blocked, true), entry: [area.entry[0] + SHIFT, area.entry[1]], partAt: (x, y) => partAt(x - SHIFT, y) });
  for (const thing of [...area.entities, ...area.flora, ...area.lightPoints]) thing.x += SHIFT;
  for (const plant of area.flora) plant.cells = plant.cells.map(([x, y]) => [x + SHIFT, y]);
}

export function buildEvenings(themeOf) {
  return EVENINGS.map(one => {
    const { place, gestures, number } = one, { kind, list, right = 0, wrong } = gestures, hall = HALLS[number - 1], { from, to } = hallLevels(number), light = place.light || [1.7, 1.15, 0.6];
    const who = place.who || [18, 10], keep = [who[0], who[1] + 3];
    // Pieces of ground in the dark, one for each thing remembered, and planks between.
    const isle = ([x, y], wide) => ({ round: [x, y, wide, wide * 0.8], even: true }), stands = [...list.map(entry => entry.at), ...place.set.flatMap(group => group.at)];
    const shapes = place.shapes || (place.islets ? [{ round: [18, 12, 6.5, 5], even: true }, ...stands.map(at => isle(at, 2.7))] : place.round ? [{ round: [18, 12, 13, 8.4], even: true }] : [place.room ? ROOM : FIELD]);
    const planks = place.islets ? list.map(entry => ({ points: [who, entry.at], width: 1 })) : [], bridges = planks.concat(place.islets ? place.set.flatMap(group => group.at).map(at => ({ points: [[18, 12], at], width: 1 })) : []);
    if (place.islets || place.shapes) bridges.push({ points: [[18, 15], [18, 20]], width: 1 }); // The gangway.
    const device = (entry, i) => {
      const [shape, paint, tint] = entry.look, own = Array.isArray(paint);
      return { id: gestureId(i), at: entry.at, name: entry.name, text: entry.text, ...(own ? { skin: shape, tint: paint } : { skin: 'keep', show: shape, paint, tint }),
        ...(kind === 'order' ? { kind: 'order', group: 'gestes', step: i, wrong: [wrong] } : kind === 'set' ? { kind: 'toggle', group: 'gestes', off: [entry.off] }
          : kind === 'find' && i !== right ? { kind: 'order', group: 'leurre-' + i, step: 9, wrong: entry.text } : { kind: 'once', ...(kind === 'all' ? { group: 'gestes' } : {}) }) };
    };
    const area = buildLair({ story: { id: 'court', name: 'la Cour', rank: 34, foes: [] }, lair: {
      part: 's' + number, name: one.name, subtitle: 'Le soir d\'avant, ' + number + ' sur ' + HALLS.length, levels: { from, to }, door: [0, 0], size: SIZE, out: OUT, entry: ENTRY, exit: [16, 22],
      rooms: [{ name: one.name, shapes: [...shapes, STEP] }], halls: bridges.map(way => ({ ...way, floor: 'plank' })), light, tone: place.room ? { wall: [132, 112, 104], paving: [126, 112, 104] } : undefined,
      floors: [{ color: place.room || place.ground, at: [...shapes, STEP] }], pools: place.pools ? [{ at: place.pools }] : [],
      torches: place.islets ? [[16, 9], [21, 14]] : [[12, 12], [24, 12]], monuments: place.set, devices: list.map(device), foes: [], warden: { name: '-', at: [17, 21] }, boss: { name: '-', at: [19, 21] },
      signs: [{ id: 'mot', at: [20, 20], name: 'Le cartel', text: [one.intro, hall.kept[0]] }],
      steps: [{ until: conditionOf(gestures), text: 'Parler à celui qui est là, puis refaire les gestes de ce soir-là.' }, { until: { done: ['laisse'] }, text: 'Quelque chose est resté. Kovak n\'a pas pensé à le prendre.' }],
    } });
    delete area.region;
    area.entities = area.entities.filter(e => !/\.(warden|boss|exit)$/.test(e.id));
    float(area, !!place.room);
    Object.assign(area, { evening: number, open: true, theme: themeOf(hall.like), chapter: 'LE SOIR D\'AVANT / ' + number + ' SUR ' + HALLS.length });
    const local = condition => ({ ...(condition.done ? { done: condition.done.map(id => one.id + '.' + id) } : {}), ...(condition.set ? { set: Object.fromEntries(Object.entries(condition.set).map(([id, on]) => [one.id + '.' + id, on])) } : {}) });
    area.entities.push({ id: one.id + '.donneur', x: who[0], y: who[1], type: 'giver', glyph: 'o', name: one.who, evening: one.id },
      { id: one.keep, x: keep[0], y: keep[1], type: 'leftthing', glyph: '*', name: one.kept[0], evening: one.id, after: local(conditionOf(gestures)) });
    moor(area);
    ENDS.set(one.id, area.entities.at(-1).after);
    return area;
  });
}
const ENDS = new Map();
// Whether the gestures of that evening have been made.
export const eveningDone = (game, one) => broughtBack(game, one) || holds(ENDS.get(one.id), game);

// In the hall, the glass stands in the first gallery room where there is place for it.
export function hangGlasses(world) {
  for (const one of EVENINGS) {
    const hall = world[one.hall], area = world[one.id], spots = [];
    const start = hall.entities.find(e => e.id === hall.id + '.eclat-2'), open = (x, y) => hall.blocked[y]?.[x] === false, far = new Map([[start.y * hall.width + start.x, 0]]), queue = [[start.x, start.y]];
    const gate = new Set(hall.entities.filter(e => e.type === 'gate').map(e => e.y * hall.width + e.x));
    for (const [x, y] of queue) for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const k = (y + j) * hall.width + x + i; if (!open(x + i, y + j) || gate.has(k) || far.has(k)) continue; far.set(k, far.get(y * hall.width + x) + 1); queue.push([x + i, y + j]); }
    for (const [x, y] of queue) {
      const d = far.get(y * hall.width + x);
      if (d < 5 || !open(x, y + 1) || !open(x, y + 2) || !open(x - 1, y + 1) || !open(x + 1, y + 1) || open(x, y - 1) && open(x, y - 2) || !open(x - 1, y) || !open(x + 1, y)) continue;
      if (hall.entities.some(e => Math.hypot(e.x - x, e.y - y) < 3.2)) continue;
      spots.push([d, x, y]);
    }
    if (!spots.length) throw new Error('Pas de place pour la glace : ' + hall.name);
    const [, x, y] = spots.sort((a, b) => a[0] - b[0])[0];
    hall.entities.push({ id: hall.id + '.glace', x, y, type: 'portal', glyph: '>', name: 'La glace : ' + one.name, to: one.id, tx: area.entry[0], ty: area.entry[1], skin: 'mirror', tint: [1, 0.78, 0.42], after: { done: [hall.id + '.eclat-2'] } });
    start.text = [...start.text, 'Tout près, une glace que vous n\'aviez pas vue s\'est mise à luire, toute dorée.'];
    Object.assign(area.entities.find(e => e.id === one.id + '.out'), { name: 'Revenir à : ' + hall.name, to: hall.id, tx: x, ty: y + 2, skin: 'mirror', tint: [0.72, 0.56, 1] });
  }
}
