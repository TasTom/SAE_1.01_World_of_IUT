// The inn « L'Auberge des Quatre »: its yard, the three houses sawn out of it, and the room in the middle.
// Also who lives there, and the three creatures of the long quests. The quests: tales-*.mjs.
import { HOUSE_BY_ID } from './orders.mjs';

export const YARD = 'ordre.cour';
const at = (place, key) => `ordre.${place}.${key}`;
const NAMES = { jacquemine: 'Jacquemine, des Rendeurs', romuald: 'Romuald, coursier', philibert: 'Philibert, des Gardeurs', irenee: 'Irénée, étiqueteuse', violaine: 'Violaine, des Souffleurs', balthus: 'Balthus, éteigneur de lampes', sel: 'Le marchand de sel', sylvestre: 'Sylvestre, cuisinier' };
const person = (place, who, x, y, text, more = {}) => ({ id: at(place, who), x, y, type: 'townsfolk', glyph: 'N', name: NAMES[who], like: 'ordre-' + who, art: 'hero', text: [text].flat(), ...more });
const thing = (place, key, x, y, name, look, text, more = {}) => ({ id: at(place, key), x, y, type: 'notice', glyph: '?', name, look: 'ordre-' + look, text: [text].flat(), ...more });
const over = n => ({ finished: ['quatre.tale' + n] });
// Between the opening of the middle room and the four bowls, the three masters are in there.
const GATHERED = { ...over(1), not: over(3) };

// --- The yard ----------------------------------------------------------------------------------------
export function buildYard() {
  const W = 57, H = 33, grid = value => Array.from({ length: H }, () => Array(W).fill(value)), tiles = grid(','), colors = grid('grass'), blocked = grid(false), flora = [];
  let key = 1; const plant = (kind, x, y, wide = 1.3) => { blocked[y][x] = true; flora.push({ x: x + 0.5, z: y + 0.5, kind, wide, key: key++, cells: [[x, y]] }); };
  const pave = (x, y) => { tiles[y][x] = ':'; colors[y][x] = 'path'; };
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    if (x < 3 || y < 3 || x > W - 4 || y > H - 3 || y >= 4 && y <= 8 && x >= 7 && x <= 49) blocked[y][x] = true;
    if (y >= 9 && y <= 11 && x >= 6 && x <= 50 || x >= 27 && x <= 29 && y > 11 && y < H - 2 || Math.hypot((x - 28) / 1.5, y - 17) < 5.2 || y === 17 && x > 33 && x < 41) pave(x, y);
  }
  for (let x = 2; x < W - 2; x += 2) { plant('bush', x, 2, 1.9); if (Math.abs(x - 28) > 2) plant('bush', x, H - 3, 1.9); }
  for (let y = 4; y < H - 3; y += 2) { plant('bush', 2, y, 1.9); plant('bush', W - 3, y, 1.9); }
  for (const [x, y, wide] of [[7, 26, 3], [49, 26, 3], [6, 13, 2.4], [51, 14, 2.6], [18, 27, 2.6]]) plant('oak', x, y, wide);
  for (const [kind, x, y] of [['bush', 15, 21], ['bush', 41, 25], ['rock', 20, 23], ['rock', 45, 28], ['bush', 36, 28]]) plant(kind, x, y);
  const here = (...what) => thing('cour', ...what), jar = (key, x, y, text) => here('bocal-' + key, x, y, 'De la terre remuée', 'terre', text, { verb: 'Creuser :', buried: 'garder.tale2', after: { asked: 'garder.tale2' }, gone: { finished: ['garder.tale2'] } });
  const salt = (key, x, text) => here('sel-' + key, x, 9, 'Un petit tas de sel', 'sel', text), lamp = (n, x, y, text) => here('lanterne-' + n, x, y, 'Une lanterne', 'lanterne', text, { stop: 'souffle.tale2', verb: 'Éteindre :' });
  const crew = [
    ...['rendre', 'quatre', 'souffle'].map((house, i) => here('facade-' + house, 14 + i * 14, 6, ['L\'aile des Rendeurs', 'Le milieu, et l\'étage des Gardeurs', 'L\'aile des Souffleurs'][i], 'facade', 'Un mur de l\'auberge.', { house, wide: 7 })),
    here('enseigne', 28, 13, 'L\'enseigne', 'enseigne', ['Une grande enseigne de bois, peinte à la main : "L\'Auberge des Quatre". Elle a été sciée en trois. Les morceaux tiennent encore, avec des ficelles de trois couleurs.', 'Le mot "Quatre" est coupé entre le U et le A. Personne n\'a voulu du T : il pend tout seul, au bout de son clou.'], { gone: { chose: { 'quatre.tale3': ['one'] } }, wide: 1.4 }),
    here('enseigne-neuve', 28, 13, 'L\'enseigne', 'enseigne', ['"L\'Auberge des Quatre". On voit très bien les deux traits de scie, et la colle. Quelqu\'un a ajouté, en dessous, au crayon : "et des autres".'], { after: { chose: { 'quatre.tale3': ['one'] } }, whole: true, wide: 1.4 }),
    salt('r', 11, ['Un petit tas, sur le rebord de la porte ouverte. Le sel est très fin. Il a été posé avec une cuillère, et lissé du dos de la cuillère.']),
    salt('g', 21, ['Un petit tas, sur la première marche de l\'escalier. Celui-ci est du gros sel. Les grains sont tous de la même taille : quelqu\'un les a choisis.']),
    salt('s', 39, ['Un petit tas, devant les volets fermés. Du sel fin. Une plume est posée à côté, pour qu\'on sache d\'où vient le vent.']),
    salt('m', 31, ['Un petit tas, devant la porte que personne n\'ouvre. C\'est le même que les autres. Il y a un bol retourné dessus, pour la pluie.', 'Sous le bol, le sel d\'hier, d\'avant-hier, et ainsi de suite. Il fait un petit escalier.']),
    here('fenetre', 34, 9, 'La fenêtre du milieu', 'fenetre', ['Une fenêtre noire. Derrière la vitre, un rond clair dans la poussière du rebord : une lampe a été posée là longtemps, et on l\'a enlevée.', 'En dessous, dehors, la pierre est usée. Deux creux, côte à côte. Quelqu\'un s\'est tenu là, debout, assez souvent pour que la pierre s\'en souvienne.']),
    here('serrures', 29, 9, 'La porte aux trois serrures', 'serrures', ['Trois serrures : une bleue, une jaune, une violette. Elles se touchent presque. On a dû les poser le même jour, en se tournant le dos.', 'Quelqu\'un a gravé, tout en bas, très petit : "Frapper, c\'est ouvert." C\'est d\'avant.'], { verb: 'Regarder :', gone: over(1) }),
    person('cour', 'sel', 36, 17, ['Le marchand de sel soulève son chapeau. Il en vend deux sous, en petits sacs. Il parle si bas qu\'on croit qu\'il s\'excuse.', '"C\'est un bon endroit", souffle-t-il. "On entend la maison."'], { gone: { ...over(2), not: { during: 'souffle.tale3' } } }),
    here('etal', 38, 17, 'L\'étal de sel', 'etal', ['Une planche, des petits sacs, une balance. Un des deux plateaux est un bol. Il est ébréché, et très propre.'], { wide: 0.9, gone: over(2) }),
    here('etal-ferme', 38, 17, 'L\'étal de sel', 'etal', ['Une ardoise est posée sur la planche : "Fermé. Je mange." La date est rajoutée à la craie tous les matins. Cela fait beaucoup de craie.'], { wide: 0.9, after: over(2) }),
    lamp(1, 44, 12, ['Vous la coiffez de l\'éteignoir. Elle soupire. Une étoile s\'allume, juste derrière, à la même place.']), lamp(2, 48, 21, ['Celle-ci résiste. Vous attendez avec elle. Elle finit par avoir sommeil.']),
    lamp(3, 32, 23, ['Un papillon en sort. Il a l\'air de se demander ce qu\'il faisait là.']), lamp(4, 12, 16, ['La dernière. Vous dites merci, bonne nuit. La cour fait un grand bruit de drap qu\'on remonte.']),
    jar('un', 9, 22, ['La terre sent l\'oignon frit. À un pied de profondeur, un bocal. L\'étiquette tient encore : "La soupe, premier mois. Je n\'arrive plus à la sentir dans la cuisine."']),
    jar('deux', 24, 26, ['Un bocal, tout près des racines. Il bourdonne un peu : quatre pas dans un escalier. L\'étiquette dit : "Les siens. La troisième marche craque."']),
    jar('trois', 47, 24, ['Le verre est couvert de buée, à l\'intérieur. Quelqu\'un avait dessiné dedans avec le doigt : quatre ronds, comme des bols. L\'étiquette dit : "Ne pas essuyer."']),
    here('banc', 22, 18, 'Un banc de pierre', 'banc', ['Un banc pour quatre. On voit bien où s\'asseyait chacun. La place du bout est à peine usée : celui-là se levait tout le temps.'], { wide: 1.4 }),
  ];
  const door = (key, x, name, to, more = {}) => ({ id: at('cour', key), x, y: 9, type: 'door', glyph: '+', name, to, tx: 16, ty: 15, ...more });
  return { id: YARD, name: 'L\'Auberge des Quatre', subtitle: 'Une maison, sciée en trois', width: W, height: H, large: true, open: true, safe: true, overview: 34, plain: true, theme: 'valombre', chapter: 'LES CONFRÉRIES', entry: [28, 28], tiles, colors, blocked, flora,
    entities: [{ id: at('cour', 'out'), x: 28, y: 30, type: 'portal', glyph: '<', name: 'Carrefour des Veilleurs', to: 'crossroads', tx: 57, ty: 11 }], crew,
    doors: [door('porte-r', 14, 'Chez les Rendeurs', 'ordre.rendeurs'), door('porte-g', 24, 'L\'escalier des Gardeurs', 'ordre.gardeurs'), door('porte-s', 42, 'Chez les Souffleurs', 'ordre.souffleurs'), door('porte-m', 29, 'La pièce du milieu', 'ordre.milieu', { after: over(1) })],
    tone: { grass: [88, 104, 76], path: [188, 168, 132], wood: [150, 106, 70] }, partAt: () => ({ name: 'L\'Auberge des Quatre' }), lightPoints: [[14, 11], [24, 11], [42, 11], [29, 11], [28, 17], [38, 17]].map(([x, y]) => ({ x, y, r: 10, power: 0.65, color: [1.6, 1.2, 0.7] })) };
}

// --- The rooms ----------------------------------------------------------------------------------------
const ROOM = { w: 32, h: 20, x: 16 };
function room(id, name, subtitle, back, { walls = [], rug = [], furniture = [], glow = 0.8, warm = [1.5, 1.1, 0.8], cloths }, crew) {
  const { w: W, h: H, x: X } = ROOM, grid = value => Array.from({ length: H }, () => Array(W).fill(value));
  const area = { id, name, subtitle, province: 'Valombre', tiles: grid('.'), colors: grid('plank'), blocked: grid(false), interior: true, cabin: true, safe: true, interiorTheme: 'valombre', entities: [], doors: [], flora: [], crew, cloths, lightPoints: [[9, 6], [23, 6], [9, 13], [23, 13], [X, 9], [X, 15]].map(([x, y]) => ({ x, y, r: 26, power: glow * 0.9, color: warm })) };
  const paint = ([x, y, w, h], glyph, color, solid) => { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) { area.tiles[j][i] = glyph; area.colors[j][i] = color; area.blocked[j][i] = solid; } };
  for (const side of [[0, 0, W, 2], [0, H - 2, W, 2], [0, 0, 4, H], [W - 4, 0, 4, H], ...walls]) paint(side, '#', 'stone', true);
  paint([X - 1, H - 2, 3, 1], '=', 'wood', false);
  rug.forEach((cells, i) => paint(cells, ':', ['cloth4', 'cloth1'][i % 2], false));
  furniture.forEach(([model, x, y, w, h, tall = 1], i) => { if (y > 1) paint([x, y, w, h], '=', 'wood', true); area.flora.push({ model, x: x + w / 2, z: y + h / 2, wide: w, tall, key: i + 1, cells: Array.from({ length: w * h }, (_, n) => [x + n % w, y + Math.floor(n / w)]) }); });
  area.doors.push({ id: id + '.sortie', x: X, y: H - 3, type: 'door', glyph: '+', name: 'La cour', to: YARD, tx: back, ty: 11 });
  return area;
}
const fire = (place, x, y, rest) => ({ id: at(place, 'feu'), x, y, type: 'camp', glyph: '*', name: 'La cheminée', rest });
const board = (place, id, x, y) => thing(place, 'tableau', x, y, 'Le tableau ' + HOUSE_BY_ID[id].of, 'tableau', [HOUSE_BY_ID[id].motto], { board: id, house: id });
const drawer = (key, x, name, text) => thing('gardeurs', 'tiroir-' + key, x, 13, name, 'tiroir', text, { row: 'garder.tale3', verb: 'Refermer :', after: { asked: 'garder.tale3' }, gone: { finished: ['garder.tale3'] } });
const bowl = (who, x, y, name, text) => thing('milieu', 'bol-' + who, x, y, name, 'bol', text, { row: 'quatre.tale3', verb: 'Poser :', after: { asked: 'quatre.tale3' }, gone: over(3), who });

export const buildRooms = () => [
  room('ordre.rendeurs', 'Chez les Rendeurs', 'La porte ne ferme pas, c\'est exprès', 14, { cloths: [[70, 104, 176], [188, 208, 232]], warm: [1.35, 1.2, 1.05], rug: [[12, 7, 9, 6], [13, 8, 7, 4]], furniture: [['chimney', 6, 1, 3, 1, 2.5], ['bare', 13, 3, 7, 1], ['bare', 5, 8, 2, 4], ['bare', 25, 8, 2, 5]] }, [
    fire('rendeurs', 7, 3, 'Jacquemine a rendu le soufflet. Le feu se débrouille.'),
    person('rendeurs', 'jacquemine', 16, 8, 'Jacquemine a une botte aux pieds et l\'autre à la main. Elle vous regarde de haut en bas : elle cherche ce que vous avez perdu.', { house: 'rendre', master: true, gone: GATHERED }),
    person('rendeurs', 'romuald', 10, 13, 'Romuald reprend son souffle. Il le perd souvent. Il le retrouve toujours.', { house: 'rendre' }),
    board('rendeurs', 'rendre', 24, 3),
    thing('rendeurs', 'table', 16, 4, 'Un tiers de table', 'table', ['Un tiers de table, scié net. Le bord coupé a été verni. On mange dessus de profil.'], { part: 0, wide: 3.4 }),
    thing('rendeurs', 'recus', 20, 3, 'Le mur des reçus', 'recus', ['"Un gant. Payé en gant." "Une dette. Payée en larmes, et en or." "Un nom. La dame ne savait plus qu\'on pouvait le lui rendre."', 'Tout en haut, un reçu est vide. Il n\'y a que la date : il y a vingt ans, un soir d\'hiver.'], {}),
    thing('rendeurs', 'bottes', 6, 10, 'Des bottes, par rang d\'usure', 'bottes', ['Quarante paires. Les plus vieilles n\'ont plus de semelle. Elles sont toutes à Jacquemine, et toutes pointées vers la porte.'], { wide: 1 }),
    thing('rendeurs', 'casiers', 25, 10, 'Les casiers', 'casiers', ['Un casier par village. Il y a des parapluies, une jambe de bois, une promesse sous enveloppe. Sur le dernier, on lit : "À qui ?" Il déborde.'], { wide: 1 }),
  ]),
  room('ordre.gardeurs', 'Chez les Gardeurs', 'À l\'étage, parce que c\'est sec', 24, { cloths: [[176, 116, 48], [240, 214, 150]], warm: [1.7, 1.2, 0.6], rug: [[12, 8, 9, 4]], furniture: [['chimney', 6, 1, 3, 1, 2.5], ['bare', 13, 3, 7, 1], ['bare', 5, 6, 2, 9], ['bare', 25, 6, 2, 9], ['bare', 10, 14, 12, 1]] }, [
    fire('gardeurs', 7, 3, 'Le bois est rangé par longueur. Vous n\'osez pas remuer les braises.'),
    person('gardeurs', 'philibert', 16, 8, 'Philibert aligne trois crayons. Il vous regarde, et il déplace un peu le troisième.', { house: 'garder', master: true, gone: GATHERED }),
    person('gardeurs', 'irenee', 21, 11, 'Irénée a une étiquette collée à la manche. Il est écrit : "Irénée".', { house: 'garder' }),
    board('gardeurs', 'garder', 24, 3),
    thing('gardeurs', 'table', 16, 4, 'Un tiers de table', 'table', ['Un tiers de table, scié des deux côtés. Une étiquette pend à un clou : "Table (fragment). Les autres morceaux sont en dépôt chez des tiers."'], { part: 1, wide: 3.4 }),
    thing('gardeurs', 'registre', 20, 6, 'Le registre', 'registre', ['Le registre est ouvert à la bonne page. Philibert sait toujours laquelle vous voudrez.', '"Quatrième soir. Neige. 21 h 10 : cris (moi aussi). 21 h 14 : V. éteint la lampe du milieu. 21 h 15 : un bruit dehors, comme un sac qu\'on pose. Le chat, sans doute."', 'Dans la marge, d\'une encre plus récente : "Nous n\'avons jamais eu de chat."']),
    thing('gardeurs', 'bocaux', 6, 10, 'Les bocaux', 'bocaux', ['"Pluie sur toile, 4e année." "Premier café." "Odeur de Jacquemine quand elle rentre (bottes)." Ils sont tous fermés. En collant l\'oreille, on entend une foule très bien élevée.'], { wide: 1 }),
    thing('gardeurs', 'etageres', 25, 10, 'Les étagères', 'bocaux', ['Du sel. Des centaines de bocaux de sel, datés. Un par matin. Sur le premier, on lit : "Provenance inconnue. Gros. Exactement comme je l\'aime."'], { wide: 1, salt: true }),
    drawer('neige', 11, 'Tiroir : "neige"', ['La neige qui tombe sur de la neige. Il faut arrêter de respirer pour l\'entendre.']), drawer('page', 14, 'Tiroir : "page"', ['Une page qu\'on tourne, et quelqu\'un qui se mouille le doigt.']),
    drawer('porte', 17, 'Tiroir : "porte"', ['Une porte qui claque. Toute la maison a sursauté, et sursaute encore.']), drawer('rien', 20, 'Tiroir : "rien"', ['Rien. Un rien énorme. On a envie de parler à voix basse, et de demander pardon.']),
  ]),
  room('ordre.souffleurs', 'Chez les Souffleurs', 'On s\'habitue au noir', 42, { rug: [[11, 7, 11, 6], [12, 8, 9, 4]], glow: 0.5, warm: [0.95, 0.75, 1.5], cloths: [[98, 66, 150], [190, 168, 226]], furniture: [['chimney', 6, 1, 3, 1, 2.5], ['bare', 13, 3, 7, 1], ['bare', 5, 8, 2, 4], ['bare', 24, 8, 3, 4]] }, [
    fire('souffleurs', 7, 3, 'Trois braises, sous la cendre. "Il dort", souffle quelqu\'un. "Nous aussi, en principe."'),
    person('souffleurs', 'violaine', 16, 8, 'Violaine est assise dans le noir, très droite. On voit surtout ses mains.', { house: 'souffle', master: true, gone: GATHERED }),
    person('souffleurs', 'balthus', 20, 12, 'Balthus porte un éteignoir au bout d\'une canne. Il s\'en sert aussi pour se gratter le dos.', { house: 'souffle' }),
    board('souffleurs', 'souffle', 24, 3),
    thing('souffleurs', 'table', 16, 4, 'Un tiers de table', 'table', ['Un tiers de table, scié d\'un côté. Il y a de la cire dessus, vingt ans de cire, en couches. On dirait un petit pays, vu de haut.'], { part: 2, wide: 3.4 }),
    thing('souffleurs', 'lampe', 11, 8, 'Une lampe à la mèche coupée', 'lampe', ['Une lampe de fenêtre, enveloppée dans un linge. La mèche a été soufflée d\'un coup : elle est restée couchée, toute noire, du côté de la pièce.', 'Celui qui l\'a éteinte était dedans. Il tournait le dos aux autres, et il regardait dehors.']),
    thing('souffleurs', 'bougies', 6, 10, 'Les bougies soufflées', 'bougies', ['Des bouts de bougie, alignés. Chacun a un petit papier : "Une boutique." "Un cheval, et sa mauvaise humeur." "La peur du docteur." Aucun ne dit : "Lui."'], { wide: 1 }),
    thing('souffleurs', 'lit', 25, 11, 'Un lit très bien fait', 'lit', ['Le lit est bordé si serré qu\'il faudrait une lettre de recommandation pour y entrer. Il y a deux oreillers. Un des deux n\'a jamais servi.'], { wide: 1.4 }),
  ]),
  room('ordre.milieu', 'La pièce du milieu', 'Personne n\'y est entré depuis vingt ans', 29, { cloths: [[150, 84, 72], [226, 206, 160]], rug: [[12, 7, 9, 7]], furniture: [['chimney', 6, 1, 3, 1, 2.5], ['bare', 14, 9, 5, 2]] }, [
    fire('milieu', 7, 3, 'Le feu a pris du premier coup. Quelqu\'un avait laissé le bois tout prêt, il y a vingt ans.'),
    person('milieu', 'jacquemine', 10, 9, 'Jacquemine a gardé ses deux bottes. Elle regarde la porte, puis elle se rappelle que c\'est dedans qu\'il faut regarder.', { house: 'rendre', master: true, after: over(1), gone: over(3) }),
    person('milieu', 'philibert', 22, 9, 'Philibert n\'a rien touché. Il a les mains dans le dos, pour être sûr.', { house: 'garder', master: true, after: over(1), gone: over(3) }),
    person('milieu', 'violaine', 16, 13, 'Violaine a ouvert les rideaux. La poussière danse. "Elle nous attendait", dit-elle.', { house: 'souffle', master: true, after: over(1), gone: over(3) }),
    person('milieu', 'sylvestre', 13, 5, ['Sylvestre goûte, debout. Il sourit d\'un côté.', '"Asseyez-vous, asseyez-vous", dit-il. Il ne s\'assoit pas.'], { after: over(2) }),
    thing('milieu', 'table', 16, 10, 'La table des quatre', 'table', ['Le milieu de la table. Il manque les deux bouts et la rallonge. Dans le bois, il y a quatre ronds plus clairs, à l\'endroit des bols.'], { part: 3, wide: 2.4 }),
    thing('milieu', 'manteau', 24, 3, 'Le manteau sur le crochet', 'manteau', ['Un manteau brun, à sa place. Il a gardé la forme de quelqu\'un qui se penche. Il n\'y a pas un grain de poussière dessus : elle n\'a pas osé.', 'Dans la poche droite, une cuillère à goûter. La poche gauche est trouée. Le trou est vieux, le bord est doux. On passait la main dedans pour se réchauffer.'], { gone: over(2) }),
    thing('milieu', 'crochet', 24, 3, 'Le crochet', 'crochet', ['Le crochet est vide. Il y a quatre crochets, en fait. On n\'avait jamais remarqué les trois autres.'], { after: over(2) }),
    thing('milieu', 'sac', 20, 3, 'Un sac sous la fenêtre', 'sac', ['Un sac de sel, posé dehors, qu\'on voit très bien d\'ici, par la vitre du bas. La neige l\'a pris, puis l\'herbe. Il est cousu avec du fil à rôti.', 'Trois jours de marche pour l\'apporter, et vingt ans à trois pas de la porte.']),
    bowl('jacquemine', 14, 12, 'Un bol à l\'anse recollée', ['Un bol bleu. L\'anse a été recollée trois fois. Dessous, il est écrit : "Jacquemine. Le rendre."']), bowl('sylvestre', 18, 7, 'Un bol sans couleur', ['Un bol si usé qu\'il n\'a plus de couleur. C\'est celui de quelqu\'un qui goûte.']),
    bowl('violaine', 14, 7, 'Un bol très léger', ['Un bol violet, si fin qu\'on voit la lumière à travers. Il n\'a jamais été rempli jusqu\'en haut.']), bowl('philibert', 18, 12, 'Un bol avec couvercle', ['Un bol jaune, avec un couvercle, et une étiquette sur le couvercle : "Couvercle".']),
  ]),
];

// --- Along the roads ------------------------------------------------------------------------------------
const foe = (id, x, y, name, enemy, more) => ({ id, x, y, type: 'enemy', glyph: 'G', name: name + ' niv. 12', enemy, measured: true, minor: { name, level: 12, brute: true, xp: 0, gold: 36 }, ...more });
const REST = {
  crossroads: [
    { id: 'crossroads.quatre', x: 57, y: 10, type: 'portal', glyph: '>', name: 'L\'Auberge des Quatre', to: YARD, tx: 28, ty: 28 },
    { id: 'ordre.route.panneau', x: 59, y: 9, type: 'notice', glyph: '?', name: 'Un poteau à trois flèches', look: 'ordre-panneau', text: ['Trois flèches, trois couleurs, et la même direction. "Rendeurs : on vous rapporte ce qui est à vous." "Gardeurs : on vous garde ce qui compte." "Souffleurs : on vous aide à poser le reste."', 'Dessous, à moitié effacée, une quatrième flèche, plus ancienne : "Soupe."'] },
    { id: 'ordre.route.diligence', x: 44, y: 23, type: 'notice', glyph: '?', name: 'La diligence de midi', look: 'ordre-diligence', race: 'rendre.tale3', wide: 1.4, after: { asked: 'rendre.tale3' }, gone: { finished: ['rendre.tale3'] },
      text: ['La diligence est prête. Un monsieur sans chapeau regarde par la portière. Il n\'a pas l\'air de quelqu\'un qui a oublié quelque chose. Il a l\'air de quelqu\'un qui attend qu\'on le lui rapporte.'],
      won: ['"Ah !" dit monsieur Médéric. "J\'ai failli partir sans." Il prend le chapeau, et votre main avec. "Vous direz à la petite dame aux bottes que je n\'ai rien oublié d\'autre. C\'est bien dommage."'] },
  ],
  'fen.wild': [foe('rendre.reclamation', 16, 33, 'La Réclamation', 'rendre.reclamation', { after: { asked: 'rendre.tale4' }, hold: 7,
    wait: ['Elle déplie une feuille très longue. La Réclamation aura tout dit', 'La Réclamation aura tout dit', 'La feuille touche le sol. Elle cherche la dernière ligne.'],
    says: ['"Une dent", dit-elle. "Une clef. Un parapluie, noir, poignée en T."', '"Une place à table. Je l\'avais prêtée. On me l\'a rendue occupée."', '"Un été entier. J\'ai le numéro."', '"La figure de mon frère, quand il riait. Je voudrais la même."', '"Je sais que ce n\'est pas vous", dit-elle, plus bas. "Vous êtes la première personne qui reste jusqu\'au bas de la page."', '"Et mon nom, en haut. On ne m\'a jamais demandé mon nom."'],
    dawn: 'Vous dites que c\'est noté. Vous demandez son nom. Elle le cherche dans la feuille, en haut, en bas, dans la marge. Il n\'y est pas. Elle rit. C\'est un petit rire, un peu rouillé. Puis la feuille se replie toute seule, et il n\'y a plus, dans l\'herbe, qu\'un accusé de réception.' })],
  'peaks.wild': [foe('garder.capharnaum', 24, 75, 'Le Capharnaüm', 'garder.capharnaum', { after: { asked: 'garder.tale4' }, hold: 7,
    wait: ['Quelque chose tombe, à l\'intérieur. Le Capharnaüm aura tout sorti', 'Le Capharnaüm aura tout sorti', 'On voit le fond. Il est très joli, en fait.'],
    says: ['Il en sort une bicyclette, deux chaises, et un discours de mariage.', 'Il en sort onze clefs. Aucune n\'est la bonne. Il a l\'air de vous demander laquelle.', 'Il en sort un sapin, avec ses boules. Il est encore allumé.', 'Il en sort un tiroir plein d\'autres tiroirs. Il s\'arrête un instant, gêné.', 'Il en sort des plumes. Beaucoup de plumes. On ne saura jamais.', 'Il en sort un tablier, plié en quatre. Il le pose à part, tout doucement.'],
    dawn: 'Tout est dehors, étalé dans la neige. Le Capharnaüm se regarde. Il n\'y a plus rien dedans, qu\'une petite odeur de placard. Il fait un tour sur lui-même, léger, comme une armoire en vacances. Puis il range tout, dans l\'ordre, du premier coup. Il savait. Il n\'avait jamais eu la place de le montrer.' })],
  'coast.wild': [foe('souffle.veilleuse', 19, 22, 'La Veilleuse', 'souffle.veilleuse', { after: { asked: 'souffle.tale4' }, hold: 7,
    wait: ['La mer est noire. La Veilleuse verra le jour', 'La Veilleuse verra le jour', 'Il y a une ligne grise, à l\'est. Elle l\'a vue avant vous.'],
    says: ['"Vous rentrez ?" demande-t-elle. "Ce n\'est pas vous. Cela ne fait rien. Rentrez quand même."', '"On m\'a dit : juste ce soir. C\'était il y a quarante ans. Je n\'ai pas voulu insister."', '"Vous avez froid ?" Elle brûle plus fort. Cela fait très mal. C\'est gentil.', '"Si je m\'éteins, il croira qu\'on dort."', '"Ou il croira qu\'on ne l\'attend plus. Je ne sais pas ce qui est pire. Vous savez, vous ?"', '"Il est rentré ?" demande-t-elle. Elle a une toute petite voix. "Dites. Il est rentré ?"'],
    dawn: '"Oui", dites-vous. Le soleil sort de l\'eau. La Veilleuse le regarde. Elle regarde sa propre flamme : on ne la voit plus. "Oh", dit-elle. "Alors ce n\'était pas moi qui éclairais. C\'était seulement en attendant." Elle s\'éteint, comme on s\'assoit.' })],
};
// From the road of the dunes down to the yard.
const LANE = [6, 7, 8, 9, 10, 11].flatMap(y => (y < 9 ? [57, 58] : [56, 57, 58]).map(x => [x, y]));
export function layOrders(world) { for (const [x, y] of LANE) if (!world.crossroads.blocked[y][x]) { world.crossroads.tiles[y][x] = ':'; world.crossroads.colors[y][x] = 'path'; }
  for (const [id, list] of Object.entries(REST)) for (const e of list) (e.type === 'notice' ? (world[id].crew ??= []) : world[id].entities).push(e); }
/** A creature of these quests is as strong as whoever comes. */
export const atMeasure = (e, game) => { const level = Math.max(12, Math.min(200, game.player.level)); return { ...e, name: `${e.minor.name} niv. ${level}`, minor: { ...e.minor, level, gold: level * 3 } }; };

/** Two banners in every village, one on each side of the square. */
export function bannersOf(areaId) {
  const region = areaId === 'village' ? 'village' : /^([a-z]+)\.town$/.exec(areaId)?.[1]; if (!region) return [];
  return (region === 'village' ? [[24, 10], [38, 10]] : [[27, 10], [44, 10]]).map(([x, y], i) => ({ id: `ordre.banniere.${region}-${i + 1}`, x, y, type: 'notice', glyph: '|', name: 'Une bannière', look: 'ordre-banniere', banner: region, text: ['Une bannière.'] }));
}

export const orderEnemies = ENEMIES => ({
  'rendre.reclamation': { ...ENEMIES['fen.foe0'], name: 'La Réclamation', pattern: ['attack', 'bind', 'attack', 'gather', 'crush'], element: 'eau' },
  'garder.capharnaum': { ...ENEMIES['peaks.foe0'], name: 'Le Capharnaüm', pattern: ['attack', 'attack', 'gather', 'crush', 'bind'], element: 'terre' },
  'souffle.veilleuse': { ...ENEMIES['coast.foe0'], name: 'La Veilleuse', pattern: ['attack', 'drain', 'gather', 'crush', 'attack'], element: 'feu' },
});
