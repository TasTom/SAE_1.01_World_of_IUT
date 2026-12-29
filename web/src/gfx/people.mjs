// What tells one person from another at a dozen characters tall: hair, beards, hats,
// skirts, aprons, what they carry. Each is one more model on the skeleton of the figure,
// coloured by its palette, so any of them goes with any colours. Baked the first time
// somebody wears it.
import { bake } from './wardrobe.mjs';
import { sculpt } from './hero-shape.mjs';

const HAIR = 1, LEATHER = 2, SHIRT = 3, TROUSERS = 4, CLOAK = 5, LINING = 6, CLASP = 7;
export const INK = 10; // a tag of its own: the colour of the piece, whatever the palette
const p = (on, shape, at, size, tag, turn, color = '#ffffff') => ({ on, shape, at, size, cls: tag, turn, color });
const mane = (size = [0.86, 0.5, 0.92], at = [0, 0.44, -0.07]) => p('head', 'helm', at, size, HAIR);

// The four cuts share the same head anchor, not the same silhouette.
const fringe = (x, y, z, length, lean) =>
  p('head', 'cone', [x, y, z], [0.23, length, 0.24], HAIR, [166, 0, lean]);
const EXTRAS = {
  'hero-traveler': () => [mane([0.88, 0.44, 0.91], [0, 0.54, -0.12]),
    p('head', 'ball', [-0.04, 0.72, 0.11], [0.72, 0.23, 0.38], HAIR, [0, 0, 12]),
    fringe(-0.32, 0.61, 0.12, 0.47, -12), fringe(0.32, 0.61, 0.13, 0.39, 11),
    fringe(-0.11, 0.72, 0.2, 0.21, -42),
    p('head', 'cone', [-0.16, 0.72, -0.04], [0.34, 0.52, 0.34], HAIR, [-54, 0, 30])],
  'hero-scout': () => [mane([0.87, 0.43, 0.92], [0, 0.52, -0.11]), p('head', 'hoop', [0, 0.58, -0.08], [0.93, 0.12, 0.97], LINING),
    p('head', 'ball', [0, 0.6, -0.52], [0.3, 0.33, 0.32], CLASP),
    p('head', 'cone', [0, 0.6, -0.63], [0.46, 1.14, 0.44], HAIR, [147, 0, 9]),
    fringe(-0.32, 0.51, 0.17, 0.55, -14), fringe(0.32, 0.51, 0.17, 0.55, 14)],
  'hero-guard': () => [mane([0.85, 0.34, 0.86], [0, 0.55, -0.09]), p('head', 'block', [0, -0.025, 0.22], [0.53, 0.21, 0.28], HAIR),
    ...[-1, 1].map(s => p('head', 'block', [s * 0.27, 0.02, 0.16], [0.14, 0.32, 0.21], HAIR, [0, 0, -s * 13]))],
  'hero-mystic': () => [mane([0.85, 0.41, 0.94], [0, 0.53, -0.11]), p('head', 'ball', [0, 0.77, -0.26], [0.57, 0.49, 0.56], HAIR),
    p('head', 'hoop', [0, 0.77, -0.26], [0.5, 0.1, 0.46], CLASP),
    ...[-1, 1].map(s => p('head', 'cone', [s * 0.32, 0.62, 0.1], [0.28, 0.91, 0.29], HAIR, [185, 0, s * 8]))],
  // Two eyes, larger than they are: the real ones are lost below a character.
  eyes: (iris='#292233',space=.146,opening=.092,angle=9,nose=.094) => [
    ...[-1,1].flatMap(s=>[
      p('head','block',[s*space,.294,.346],[.158,opening,.034],INK,[0,s*14,0],'#ffe8c5'),
      p('head','block',[s*(space-.007),.293,.371],[.094,opening+.005,.031],INK,[0,s*14,0],iris),
      p('head','block',[s*(space-.01),.295,.389],[.045,opening*.76,.014],INK,[0,s*14,0],'#211925'),
      p('head','block',[s*(space-.021),.297+opening*.49,.397],[.03,.028,.015],INK,[0,s*14,0],'#fff1d9'),
      p('head','block',[s*space,.335+opening*.55,.338],[.174,angle>10?.042:.029,.032],HAIR,[0,s*15,s*angle]),
      p('head','ball',[s*.332,.176,-.009],[.131,.21,.144],0)]),
    p('head','bell',[0,.197,.35],[nose,.12,nose*1.12],0,[-9,0,0]),
    p('head','block',[0,.132,.348],[.143,.022,.032],INK,[0,0,0],'#7d3932')],
  'eyes-slate':()=>EXTRAS.eyes('#236079',.139,.075,15,.137),
  'eyes-leaf':()=>EXTRAS.eyes('#297257',.155,.113,-6,.076),
  'eyes-honey':()=>EXTRAS.eyes('#98531e',.143,.096,3,.09),
  'eyes-dusk':()=>EXTRAS.eyes('#54427f',.158,.101,7,.081),
  wayfarer:()=>[
    p('chest','mantle',[0,-.45,-.046],[1.48,.67,1.17],CLOAK),
    p('chest','mantle',[0,-.45,-.05],[1.52,.098,1.19],CLASP),
    p('chest','hoop',[0,-.02,.01],[1.04,.22,.99],LINING,[7,0,0]),
    p('chest','ball',[.31,-.29,.46],[.26,.25,.11],CLASP),
    p('chest','ball',[.31,-.26,.51],[.144,.147,.083],INK,[0,0,0],'#23958d'),
    p('hips','tube',[0,-.107,.015],[1.095,.223,.875],LEATHER),
    p('hips','block',[0,-.099,.443],[.31,.21,.072],CLASP),
    p('hips','block',[0,-.096,.478],[.196,.122,.047],LEATHER),
    p('hips','pleats',[0,-.65,0],[1.28,.56,1.02],CLOAK),
    ...[-1,1].flatMap(s=>[
      p(s<0?'rarm':'larm','tube',[0,.26,0],[.331,.52,.34],LEATHER),
      p(s<0?'rarm':'larm','tube',[0,.59,0],[.356,.092,.358],CLASP),
      p(s<0?'rshin':'lshin','bell',[0,.3,0],[.532,.76,.55],LEATHER),
      p(s<0?'rshin':'lshin','tube',[0,.33,0],[.565,.118,.57],LINING)])],
  'atelier-baker':()=>[
    p('head','coif',[0,.645,-.123],[1.03,.36,.91],LINING,[0,0,-7]),
    p('head','hoop',[0,.59,-.054],[.99,.122,.93],SHIRT),
    p('chest','mantle',[0,-.34,-.02],[1.33,.46,1.11],CLOAK),
    p('hips','block',[-.25,-.65,.437],[.29,.35,.081],SHIRT,[0,0,-8])],
  'atelier-weaver':()=>[
    p('head','hoop',[0,.58,-.04],[.997,.139,.97],LINING),
    p('chest','mantle',[0,-.54,-.02],[1.6,.72,1.16],CLOAK),
    p('chest','mantle',[0,-.56,-.02],[1.633,.12,1.19],CLASP),
    p('chest','ball',[0,-.57,.542],[.23,.27,.104],CLASP),
    ...[-1,1].flatMap(s=>[0,1,2,3].map(i=>p('head','braid',[s*(.371+.038*(i%2)),.021-i*.223,.115+i*.063],[.219,.335,.245],i===3?CLASP:HAIR,[4,0,s*13])))],
  'atelier-smith':()=>[
    p('chest','mantle',[0,-.36,-.09],[1.72,.54,1.17],LEATHER),
    p('hips','tube',[0,-.06,.021],[1.18,.24,.93],TROUSERS),
    ...[-1,1].flatMap(s=>[
      p(s===1?'lshoulder':'rshoulder','bell',[0,-.046,0],[.66,.52,.71],CLOAK),
      p(s===1?'lshoulder':'rshoulder','tube',[0,.011,0],[.687,.087,.715],CLASP),
      p(s===1?'larm':'rarm','tube',[0,.18,0],[.39,.56,.398],LEATHER),
      p('chest','ball',[s*.335,-.42,.379],[.105,.103,.074],CLASP)])],
  'atelier-orchard':()=>[
    p('head','brim',[0,.644,-.104],[1.58,.42,1.36],CLASP,[-10,0,6]),
    p('head','coif',[0,.58,-.079],[.928,.42,.91],CLASP),
    p('head','hoop',[0,.63,-.03],[1.01,.111,.983],CLOAK),
    ...[0,1,2,3,4].map(i=>p('head','leafy',[.323,.69,.31],[.075,.282,.139],i%2?LINING:SHIRT,[0,67,i*72])),
    p('head','ball',[.323,.687,.329],[.16,.163,.134],CLASP)],
  'atelier-scribe':()=>[
    p('head','coif',[0,.47,-.012],[1.04,.39,1.03],CLOAK,[0,0,10]),
    p('head','leafy',[.302,.62,-.09],[.064,.721,.264],CLASP,[19,35,-34]),
    p('chest','mantle',[0,-.53,-.07],[1.55,.73,1.22],CLOAK),
    p('chest','block',[0,-.71,.46],[.226,.87,.101],LINING,[0,0,-11]),
    p('chest','ball',[.083,-.34,.532],[.21,.21,.079],CLASP)],
  // Hair
  long: () => [mane(),p('head','coif',[0,-.53,-.324],[.91,1.16,.54],HAIR),
    ...sides(s=>[p('head','braid',[s*.366,.652,.035],[.212,1.023,.35],HAIR,[178,0,s*8]),
      p('head','braid',[s*.391,.348,.079],[.144,.688,.218],HAIR,[159,0,-s*6]),
      p('head','leafy',[s*.064,.678,.314],[.079,.39,.136],HAIR,[9,78,s*121])])],
  bun: () => [mane(),p('head','ball',[.183,.542,-.419],[.511,.403,.53],HAIR),
    p('head','hoop',[.183,.665,-.409],[.538,.061,.529],CLASP)],
  curls: () => [p('head', 'ball', [0, 0.3, -0.12], [1.08, 0.82, 1], HAIR), p('head', 'ball', [0.34, 0.12, -0.2], [0.42, 0.42, 0.5], HAIR), p('head', 'ball', [-0.34, 0.12, -0.2], [0.42, 0.42, 0.5], HAIR)],
  tail: () => [mane(), p('head', 'ball', [0, 0.5, -0.5], [0.3, 0.3, 0.3], CLASP), p('head', 'cone', [0, 0.6, -0.55], [0.34, 1.2, 0.34], HAIR, [168, 0, 0])],
  plaits: () => [mane(), ...[-1, 1].flatMap(s => [
    ...[0,1,2,3].map(i=>p('head','braid',[s*(.346+.031*(i%2)),.29-i*.232,.097+i*.065],[.203,.34,.211],HAIR,[162,0,9*s])),
    p('head','hoop',[s*.374,-.574,.343],[.224,.091,.22],CLASP),
    p('head','cone',[s*.38,-.58,.34],[.203,.243,.21],HAIR,[170,0,s*7])])],
  // Beards
  beard: () => [p('head', 'block', [0, -0.12, 0.24], [0.52, 0.34, 0.26], HAIR)],
  greatbeard: () => [
    ...[-2,-1,0,1,2].map(i=>p('head','braid',[i*.114,.118,.321-.039*Math.abs(i)],[.243,.61-.11*Math.abs(i),.246],HAIR,[164,0,-i*7])),
    ...[-1,1].map(s=>p('head','braid',[s*.015,.193,.388],[.127,.31,.13],HAIR,[0,0,s*112])),
    p('head','hoop',[0,-.262,.434],[.29,.079,.21],CLASP)],
  // On the head
  hat: () => [p('head', 'brim', [0, 0.55, -0.04], [1.4, 0.6, 1.4], CLOAK), p('head', 'tube', [0, 0.58, -0.04], [0.76, 0.4, 0.8], CLOAK), p('head', 'tube', [0, 0.59, -0.04], [0.8, 0.12, 0.84], CLASP)],
  straw: () => [p('head', 'brim', [0, 0.55, -0.04], [1.75, 0.7, 1.75], CLASP), p('head', 'cap', [0, 0.52, -0.04], [0.92, 0.42, 0.92], CLASP), p('head', 'tube', [0, 0.6, -0.04], [0.86, 0.1, 0.88], LEATHER)],
  kerchief: () => [p('head', 'helm', [0, 0.42, -0.08], [0.92, 0.56, 0.98], LINING), p('head', 'leafy', [0, 0.5, -0.45], [0.36, 0.7, 0.12], LINING, [160, 0, 0])],
  cap: () => [p('head', 'cap', [0, 0.5, -0.1], [1.06, 0.44, 1.1], CLOAK), p('head', 'block', [0, 0.52, 0.42], [0.6, 0.08, 0.3], LEATHER)],
  // On the body
  gown: () => [p('hips','pleats',[0,-2.02,.04],[1.72,2.35,1.53],CLOAK),
    p('hips','pleats',[0,-2.031,.04],[1.76,.126,1.56],LINING),
    p('hips','tube',[0,.16,.02],[.98,.16,.81],CLASP)],
  skirt: () => [p('hips', 'gown', [0, -1.35, 0.04], [1.5, 1.65, 1.3], LINING), p('hips', 'tube', [0, 0.16, 0.02], [0.92, 0.16, 0.76], LEATHER)],
  apron: () => [p('hips', 'block', [0, -1.0, 0.36], [0.78, 1.15, 0.08], LINING), p('chest', 'block', [0, -0.78, 0.33], [0.62, 0.72, 0.08], LINING), p('hips', 'tube', [0, 0.1, 0], [0.94, 0.12, 0.76], LEATHER)],
  leatherapron: () => [p('hips', 'block', [0, -1.15, 0.36], [0.86, 1.3, 0.08], LEATHER), p('chest', 'block', [0, -0.78, 0.33], [0.7, 0.86, 0.08], LEATHER)],
  belly: () => [p('chest', 'ball', [0, -1.3, 0.1], [1.12, 1.1, 1.02], SHIRT), p('hips', 'tube', [0, 0.02, 0.02], [1, 0.16, 0.9], LEATHER)],
  satchel: () => [p('hips', 'block', [0.54, -0.42, 0.1], [0.24, 0.5, 0.56], LEATHER), p('hips', 'block', [0.67, -0.12, 0.1], [0.04, 0.2, 0.5], CLASP), p('chest', 'block', [0, -0.75, 0.33], [0.12, 1.35, 0.06], LEATHER, [0, 0, -34])],
  basket: () => [p('chest', 'tube', [0, -0.95, -0.56], [0.86, 1, 0.66], LEATHER), p('chest', 'ball', [0.12, -0.05, -0.56], [0.5, 0.4, 0.5], LINING), p('chest', 'ball', [-0.16, -0.08, -0.52], [0.44, 0.4, 0.44], CLASP)],
  shawl: () => [p('chest', 'gown', [0, -0.55, -0.02], [1.75, 0.95, 1.25], LINING), p('chest', 'ball', [0, 0, 0.4], [0.2, 0.2, 0.16], CLASP)],
  staff: () => [p('grip', 'tube', [0, -1.7, 0], [0.13, 3.7, 0.13], LEATHER), p('grip', 'ball', [0, 1.9, 0], [0.34, 0.36, 0.34], CLASP)],
  hammer: () => [p('grip', 'tube', [0, -0.4, 0], [0.13, 1.5, 0.13], LEATHER), p('grip', 'block', [0, 1, 0], [0.34, 0.36, 0.74], TROUSERS)],
  // A wedding on the road (tales/noce.mjs): wreath, veil and dry bouquet; a train on the shoulder; a fiddle; a chair on the back; two covered plates.
  bride: () => [...[0, 1, 2, 3, 4, 5, 6, 7].map(i => p('head', 'ball', [Math.sin(i * 0.785) * 0.42, 0.62, Math.cos(i * 0.785) * 0.44 - 0.05], [0.19, 0.17, 0.19], INK, [0, 0, 0], i % 2 ? '#f08a96' : '#fff4dc')),
    p('head', 'gown', [0, -1.7, -0.42], [1.3, 2.35, 0.3], INK, [0, 0, 0], '#f4f0ff'), p('grip', 'ball', [0, 0.1, 0.1], [0.34, 0.32, 0.34], INK, [0, 0, 0], '#d8a07a'), p('grip', 'ball', [0.13, 0.22, 0.14], [0.2, 0.2, 0.2], INK, [0, 0, 0], '#f0b0a0'), p('grip', 'cone', [0, -0.1, 0.1], [0.24, 0.4, 0.24], INK, [180, 0, 0], '#8a9a58')],
  trainload: () => [p('chest', 'ball', [-0.42, 0.02, 0], [0.62, 0.44, 0.72], INK, [0, 0, 0], '#fbf8ff'), p('chest', 'block', [-0.46, -1.1, 0.3], [0.4, 1.15, 0.12], INK, [0, 0, 0], '#f4f0fa'), p('chest', 'block', [-0.46, -1.5, -0.36], [0.44, 1.6, 0.12], INK, [0, 0, 0], '#e8e4f4')],
  fiddle: () => [p('grip', 'ball', [0, 0.25, 0.1], [0.36, 0.5, 0.16], INK, [0, 0, 0], '#b8622c'), p('grip', 'ball', [0, 0.6, 0.1], [0.28, 0.36, 0.15], INK, [0, 0, 0], '#c8743a'), p('grip', 'block', [0, 0.7, 0.13], [0.07, 0.66, 0.07], INK, [0, 0, 0], '#3a241c'), p('grip', 'block', [0.24, 0.2, 0.24], [0.04, 1.2, 0.04], INK, [0, 0, 38], '#fff4dc')],
  backchair: () => [...[-1, 1].map(s => p('chest', 'tube', [s * 0.36, -1.15, -0.62], [0.1, 1.9, 0.1], INK, [0, 0, 0], '#a87040')), ...[0.1, 0.4, 0.66].map(y => p('chest', 'block', [0, y, -0.62], [0.74, 0.12, 0.09], INK, [0, 0, 0], '#b87c48')), p('chest', 'block', [0, -0.55, -0.88], [0.82, 0.12, 0.62], INK, [0, 0, 0], '#e8c070'), p('chest', 'block', [0.2, 0.1, -0.7], [0.2, 0.4, 0.05], INK, [0, 0, 0], '#f08a96')],
  buttonhole: () => [p('chest', 'ball', [-0.24, -0.2, 0.4], [0.17, 0.17, 0.12], INK, [0, 0, 0], '#e8b0a0'), p('chest', 'block', [-0.24, -0.4, 0.38], [0.05, 0.18, 0.05], INK, [0, 0, 0], '#8a9a58')],
  platters: () => ['l', 'r'].flatMap(s => [p(s + 'hand', 'tube', [0, 0.02, 0.24], [0.74, 0.07, 0.74], INK, [0, 0, 0], '#dfe6f2'), p(s + 'hand', 'cap', [0, 0.06, 0.24], [0.62, 0.42, 0.62], INK, [0, 0, 0], '#c4cede'), p(s + 'hand', 'ball', [0, 0.36, 0.24], [0.12, 0.12, 0.12], INK, [0, 0, 0], '#f0c860')]),
  watchfire: () => [
    p('chest', 'mantle', [0, -0.27, -0.07], [1.72, 0.77, 1.23], LINING),
    p('chest','mantle',[0,-.17,-.07],[1.62,.66,1.19],CLOAK),
    p('head','crystal',[0,.55,.437],[.128,.168,.087],CLASP),
    ...sides(s=>q('head','braid',[s*.375,.128,.129],[.062,.247,.06],'#dda642',[180,0,0])),
    p('chest', 'hoop', [0, -0.25, -0.07], [1.79, 0.12, 1.29], CLASP),
    p('chest', 'crystal', [0, -0.38, 0.55], [0.36, 0.49, 0.2], CLASP),
    p('head', 'hoop', [0, 0.56, -0.045], [0.94, 0.085, 1], CLASP),
    p('grip', 'tube', [0, -1.7, 0], [0.13, 3.37, 0.13], LEATHER),
    p('grip', 'ball', [0, 1.44, 0], [0.35, 0.27, 0.35], CLASP),
    ...sides(s => p('grip', 'rib', [s * 0.36, 1.55, 0], [0.32, 0.86, 0.41], CLASP, [0, s > 0 ? 180 : 0, 0])),
    p('grip', 'flame', [0, 1.61, 0], [0.48, 0.72, 0.48], LIT),
  ],
  forgeKit: () => [
    ...EXTRAS.hammer(),
    ...sides((s, l) => [
      q('grip', 'block', [0, 0.96, s * 0.36], [0.42, 0.44, 0.19], '#869099'),
      q(l + 'arm', 'tube', [0, 0.05, 0], [0.46, 0.73, 0.48], '#482823'),
      q(l + 'arm', 'hoop', [0, 0.09, 0], [0.49, 0.17, 0.51], '#a5aab0'),
      p('chest', 'ball', [s * 0.26, -0.03, 0.38], [0.13, 0.13, 0.12], CLASP),
      q('head', 'tube', [s * 0.19, 0.66, 0.29], [0.30, 0.11, 0.30], '#ce883e', [90, 0, 0]),
      q('head', 'cap', [s * 0.19, 0.67, 0.39], [0.22, 0.10, 0.22], '#225060', [90, 0, 0]),
    ]),
    p('hips', 'hoop', [0, 0, 0], [1.12, 0.2, 0.92], TROUSERS),
    p('hips', 'block', [0, -0.01, 0.45], [0.31, 0.24, 0.1], CLASP),
  ],
  herbalist: () => [
    p('head', 'hoop', [0, 0.55, -0.05], [0.95, 0.11, 0.99], CLOAK),
    ...[-2, -1, 0, 1, 2].map(i => q('head', 'ball', [i * 0.18, 0.53 + Math.abs(i) * 0.024, 0.41 - i * i * 0.044],
      [0.19, 0.16, 0.14], i % 2 ? '#fff0c8' : '#fe895c')),
    ...sides(s => q('head', 'leafy', [s * 0.29, 0.58, 0.17], [0.13, 0.28, 0.09], '#97c66b', [-25, 0, -s * 61])),
    p('hips', 'hoop', [0, 0, 0], [1.05, 0.19, 0.95], LEATHER),
    ...[-1, 0, 1].flatMap(i => [
      q('hips', 'ball', [i * 0.23, -0.25, 0.49], [0.22, 0.29, 0.21], ['#a0edcf', '#f6b054', '#8bd6f8'][i + 1]),
      p('hips', 'tube', [i * 0.23, 0, 0.49], [0.12, 0.13, 0.12], CLASP),
    ]),
  ],
};
// What makes a stranger of a figure: worn by the hostile ones, in colours of its own.
const LIT = 29; // shines, in the colour of the clasp
const q = (on, shape, at, size, color, turn) => p(on, shape, at, size, INK, turn, color);
const sides = make => [-1, 1].flatMap(s => make(s, s > 0 ? 'l' : 'r'));
const claws = color => ['r', 'l'].flatMap(s => [-1, 0, 1].map(k => q(s + 'hand', 'cone', [k * 0.1, 0.42, 0.06], [0.1, 0.36, 0.1], color, [0, 0, k * -10])));
const leaves = (color, other) => sides((s, l) => [0, 1, 2].map(i => q(l + 'shoulder', 'leafy', [s * 0.12, 0.05 - i * 0.05, 0.1 - i * 0.12], [0.1, 0.55, 0.34], i % 2 ? other : color, [0, 0, -s * (35 + i * 25)])));
export const STRANGE = {
  lit: () => sides(s => [p('head', 'block', [s * 0.155, 0.31, 0.33], [0.17, 0.13, 0.1], LIT)]),
  claws: () => claws('#e8dcc0'),
  weed: () => [mane([0.88, 0.5, 0.94]), ...[-0.34, -0.12, 0.14, 0.36].flatMap((x, i) => [q('head', 'leafy', [x, 0.6, i % 2 ? 0.36 : -0.3], [0.2, 1.1 + (i % 2) * 0.35, 0.09], i % 2 ? '#4a8a4a' : '#2f6a4a', [180, 0, x * 20])]), ...leaves('#3f7a4a', '#6a9a50'), q('hips', 'leafy', [0.3, 0.1, 0.32], [0.22, 1.3, 0.1], '#4a8a4a', [180, 0, 8]), q('hips', 'leafy', [-0.26, 0.1, 0.34], [0.2, 0.95, 0.1], '#6a9a50', [180, 0, -6])],
  barnacles: () => [[0.3, 0.05, 0.3], [-0.28, -0.35, 0.34], [0.12, -0.7, 0.36], [-0.32, 0.12, 0.2]].map(([x, y, z], i) => q('chest', 'cone', [x, y, z], [0.26, 0.2, 0.26], i % 2 ? '#f0d8c8' : '#d8a898', [70, 0, 0])).concat(sides((s, l) => [q(l + 'shoulder', 'coral', [s * 0.12, 0, 0], [0.8, 0.8, 0.7], '#e88a78', [180, 0, 0])])),
  net: () => [...[-50, -20, 10, 40].map(a => q('chest', 'tube', [0.1, -0.5, 0.36], [0.05, 0.95, 0.05], '#d8c890', [0, 0, a])), ...[0, 1, 2].map(i => q('chest', 'ball', [0.36 - i * 0.34, -0.75 - (i % 2) * 0.12, 0.42], [0.2, 0.2, 0.2], i % 2 ? '#e87048' : '#f0e0b0')), q('hips', 'gown', [0, -1.1, 0.04], [1.35, 1.35, 1.2], '#8a8a60')],
  harpoon: () => [q('grip', 'tube', [0, -1.6, 0], [0.12, 3.9, 0.12], '#8a6a44'), q('grip', 'cone', [0, 2.2, 0], [0.2, 0.85, 0.2], '#e0e8f0'), ...[-1, 1].map(s => q('grip', 'cone', [0, 2.45, s * 0.12], [0.1, 0.5, 0.12], '#c0ccd8', [s * -150, 0, 0]))],
  pithelm: () => [q('head', 'helm', [0, 0.38, -0.02], [1, 0.52, 1.06], '#c89040'), q('head', 'brim', [0, 0.4, 0], [1.3, 0.6, 1.36], '#a87430'), q('head', 'tube', [0, 0.62, 0.42], [0.36, 0.16, 0.36], '#6a4a30', [80, 0, 0]), p('head', 'ball', [0, 0.5, 0.62], [0.32, 0.34, 0.16], LIT)],
  crust: () => [[0.3, 0.1, 0.2, 0.55], [-0.34, -0.1, 0.12, 0.6], [0.1, -0.7, 0.3, 0.5], [-0.24, -0.9, 0.24, 0.44]].map(([x, y, z, w], i) => q('chest', i % 2 ? 'rockB' : 'rockA', [x, y - 0.2, z], [w, w * 0.8, w * 0.7], i % 2 ? '#8f8a86' : '#b0aaa2')).concat(sides((s, l) => [q(l + 'shoulder', 'rockA', [s * 0.12, -0.2, 0], [0.74, 0.62, 0.72], '#a09a94', [180, 0, 0]), q(l + 'shin', 'rockB', [0, 0.35, 0], [0.56, 0.62, 0.56], '#8a8480')])),
  pick: () => [q('grip', 'tube', [0, -0.8, 0], [0.13, 2.4, 0.13], '#7a5434'), q('grip', 'cone', [0, 1.35, 0.05], [0.2, 0.95, 0.24], '#d8dce4', [100, 0, 0]), q('grip', 'cone', [0, 1.35, -0.05], [0.2, 0.85, 0.24], '#b8bcc8', [-100, 0, 0])],
  faceless: () => [q('head', 'ball', [0, -0.08, 0.05], [0.76, 0.86, 0.78], '#f4ece4'), q('head', 'brim', [0, 0.52, -0.02], [1.35, 0.6, 1.3], '#1e3350'), q('head', 'tube', [0, 0.52, -0.04], [0.8, 0.34, 0.82], '#28456a'), q('head', 'tube', [0, 0.54, -0.04], [0.84, 0.12, 0.86], '#f0d070'), q('chest', 'gown', [0, -0.25, 0], [1.5, 0.62, 1.15], '#e8ecf4'), q('chest', 'leafy', [0, 0.1, 0.42], [0.3, 0.85, 0.1], '#c83a3a', [180, 0, 0])],
  turban: () => [q('head', 'ball', [0, 0.38, -0.05], [1.12, 0.62, 1.14], '#f4dca0'), q('head', 'hoop', [0, 0.5, -0.05], [1.14, 0.15, 1.16], '#d88a3a'), p('head', 'crystal', [0, 0.58, 0.5], [0.2, 0.4, 0.14], LIT), q('head', 'block', [0, -0.12, 0.24], [0.62, 0.34, 0.32], '#d88a3a'), q('head', 'leafy', [0.1, 0.4, -0.5], [0.42, 1.3, 0.12], '#d88a3a', [168, 0, 0])],
  frozen: () => [...[-0.34, -0.12, 0.12, 0.34].map((x, i) => q('head', 'crystal', [x, 0.62, -0.05], [0.26, 0.55 + (i % 3 ? 0.35 : 0), 0.26], i % 2 ? '#e8f8ff' : '#90d0ff', [0, 0, -x * 60])), ...sides((s, l) => [0, 1, 2].map(i => q(l + 'shoulder', 'crystal', [s * (0.05 + i * 0.14), -0.05, (i - 1) * 0.16], [0.28, 0.75 - i * 0.12, 0.28], i % 2 ? '#e8f8ff' : '#90d0ff', [180, 0, s * (12 + i * 22)]))), ...[-0.3, 0, 0.3].map((x, i) => q('hips', 'cone', [x, 0, 0.32], [0.2, 0.7 + (i % 2) * 0.3, 0.16], '#b0e0ff', [180, 0, 0]))],
  bark: () => [q('chest', 'tube', [0, -1.15, 0], [1.02, 1.35, 0.84], '#7a5630'), ...[-0.3, 0, 0.3].map((x, i) => q('chest', 'block', [x, -1.1, 0.42], [0.1, 1.2, 0.06], i % 2 ? '#a07a48' : '#543818')), q('head', 'tube', [0, 0.0, 0], [0.86, 0.72, 0.86], '#8a6438'), ...sides(s => [q('head', 'cone', [s * 0.26, 0.55, 0], [0.2, 1.0, 0.2], '#8a6438', [0, 0, -s * 34]), q('head', 'cone', [s * 0.62, 1.0, 0], [0.14, 0.6, 0.14], '#a07a48', [0, 0, s * 25]), q('head', 'leafy', [s * 0.8, 1.2, 0], [0.42, 0.55, 0.12], '#8ac048', [0, 0, -s * 40])]), ...leaves('#6a9a38', '#a8c850'), ...sides((s, l) => [q(l + 'shin', 'tube', [0, 0, 0], [0.5, 0.95, 0.5], '#6a4826'), q(l + 'arm', 'tube', [0, 0.05, 0], [0.42, 0.8, 0.42], '#7a5630')])],
  furnace: () => [q('chest', 'block', [0, -0.66, 0], [1.08, 0.95, 0.72], '#4a4048'), ...[[-0.24, -0.6, 28], [0.2, -0.5, -22], [0, -0.95, 60]].map(([x, y, a]) => p('chest', 'block', [x, y, 0.38], [0.1, 0.6, 0.06], LIT, [0, 0, a])), q('head', 'helm', [0, -0.08, 0], [0.96, 1.05, 1], '#5a4c50'), p('head', 'block', [0, 0.28, 0.45], [0.66, 0.13, 0.12], LIT), p('head', 'flame', [0, 0.78, -0.05], [0.5, 0.95, 0.5], LIT), ...sides((s, l) => [q(l + 'shoulder', 'cap', [s * 0.12, 0.14, 0], [0.86, 0.6, 0.86], '#5a4c50', [180, 0, 0]), p(l + 'arm', 'hoop', [0, 0.1, 0], [0.48, 0.16, 0.48], LIT), q(l + 'shin', 'tube', [0, 0.1, 0.02], [0.46, 0.75, 0.48], '#4a4048')])],
  straws: () => [q('head', 'ball', [0, -0.12, 0.02], [0.86, 0.94, 0.86], '#d8b878'), ...sides(s => [q('head', 'block', [s * 0.17, 0.28, 0.4], [0.2, 0.06, 0.08], '#2a1a14', [0, 0, 45]), q('head', 'block', [s * 0.17, 0.28, 0.4], [0.2, 0.06, 0.08], '#2a1a14', [0, 0, -45])]), ...[-0.2, 0, 0.2].map(x => q('head', 'block', [x, 0.02 + Math.abs(x) * 0.4, 0.41], [0.07, 0.15, 0.06], '#2a1a14')), q('head', 'brim', [0, 0.52, -0.04], [1.7, 0.6, 1.7], '#8a5a2c'), q('head', 'cone', [0, 0.55, -0.06], [0.84, 0.95, 0.84], '#a8703a', [-14, 0, 8]), q('chest', 'tube', [-2.1, -0.3, -0.35], [0.14, 4.2, 0.14], '#7a5430', [0, 0, -90]), ...['r', 'l'].flatMap(l => [-1, 0, 1].map(i => q(l + 'hand', 'cone', [i * 0.09, -0.05, 0], [0.12, 0.65, 0.12], '#f0d060', [0, 0, -i * 18]))), ...[-1, 0, 1].map(i => q('chest', 'cone', [i * 0.2, 0.12, 0.25], [0.12, 0.5, 0.12], '#f0d060', [70, 0, i * -30]))],
  sprouted: () => [q('head', 'cap', [0, 0.22, 0], [1.9, 0.95, 1.9], '#9a58d8'), ...[[0.5, 0.75, 0.42], [-0.45, 0.8, 0.45], [0, 0.9, 0.68], [0.1, 1.05, -0.2]].map(([x, y, z]) => p('head', 'ball', [x, y, z], [0.24, 0.16, 0.24], LIT)), ...sides((s, l) => [q(l + 'shoulder', 'cap', [s * 0.12, 0.1, 0], [0.85, 0.5, 0.85], '#48b0a8', [180, 0, 0]), q('chest', 'cap', [s * 0.32, -0.75, 0.3], [0.44, 0.3, 0.44], '#d070c8')]), p('chest', 'ball', [0, -0.45, 0.38], [0.22, 0.22, 0.14], LIT)],
  rake: () => [q('grip', 'tube', [0, -1.7, 0], [0.13, 3.9, 0.13], '#8a5a34'), q('grip', 'block', [0, 2.1, 0], [0.14, 0.14, 1.25], '#7a7a84'), ...[-0.54, -0.27, 0, 0.27, 0.54].map(z => q('grip', 'cone', [0.02, 2.16, z], [0.12, 0.5, 0.12], '#c0c4cc', [0, 0, -110]))],
  windfall: () => [...leaves('#e07028', '#f0b838'), q('chest', 'tube', [0, -0.95, -0.56], [0.95, 0.95, 0.75], '#7a4c2c'), ...[[0.2, -0.05], [-0.22, -0.02], [0, 0.12]].map(([x, y], i) => q('chest', 'ball', [x, y, -0.55], [0.55, 0.45, 0.5], ['#e07028', '#f0b838', '#b84428'][i])), q('head', 'brim', [0, 0.52, -0.04], [1.5, 0.6, 1.5], '#5a3a28'), q('head', 'helm', [0, 0.54, -0.04], [0.8, 0.4, 0.84], '#7a4c2c'), q('head', 'leafy', [0.34, 0.66, 0.2], [0.34, 0.5, 0.1], '#f0a030', [0, 0, -30])],
  spade: () => [q('grip', 'tube', [0, -1.5, 0], [0.13, 3.2, 0.13], '#7a5838'), q('grip', 'leafy', [0, 1.5, 0], [0.12, 1.1, 0.7], '#b0b4c0'), q('grip', 'tube', [0, -1.55, -0.25], [0.12, 0.5, 0.12], '#7a5838', [90, 0, 0])],
  lantern: () => [q('offhand', 'hoop', [0, 0.06, 0], [0.34, 0.08, 0.34], '#8a7a50'), q('lhand', 'tube', [0, 0.35, 0.05], [0.5, 0.12, 0.5], '#8a7a50'), p('lhand', 'ball', [0, 0.45, 0.05], [0.42, 0.52, 0.42], LIT), q('lhand', 'tube', [0, 0.95, 0.05], [0.5, 0.1, 0.5], '#8a7a50')],
  tomorrow: () => [q('head', 'helm', [0, 0.3, -0.02], [1.08, 0.72, 1.12], '#c8d8e8'), p('head', 'block', [0, 0.26, 0.42], [0.84, 0.2, 0.2], LIT), q('head', 'tube', [0.4, 0.8, -0.1], [0.08, 0.7, 0.08], '#a8b8c8'), p('head', 'ball', [0.4, 1.45, -0.1], [0.2, 0.2, 0.2], LIT), p('chest', 'hoop', [0, -0.3, 0], [1.06, 0.12, 0.84], LIT), p('chest', 'hoop', [0, -0.75, 0], [0.98, 0.12, 0.8], LIT), ...sides((s, l) => [p(l + 'arm', 'hoop', [0, 0.2, 0], [0.46, 0.12, 0.46], LIT)])],
  shackled: () => sides((s, l) => [q(l + 'arm', 'tube', [0, 0.5, 0], [0.5, 0.22, 0.5], '#b0acb8'), ...[0, 1, 2, 3].map(i => q(l + 'hand', 'block', [s * 0.18, 0.2 + i * 0.22, 0], [i % 2 ? 0.08 : 0.2, 0.22, i % 2 ? 0.2 : 0.08], '#a8a4b0'))]).concat([q('chest', 'tube', [0, 0.16, 0], [0.8, 0.26, 0.72], '#b0acb8')]),
  mask: () => [q('head', 'ball', [0, -0.1, 0.12], [0.72, 0.9, 0.72], '#f0e4d0'), ...sides(s => [q('head', 'block', [s * 0.16, 0.28, 0.45], [0.18, 0.1, 0.06], '#201420')]), q('head', 'cone', [0, 0.2, 0.4], [0.14, 0.4, 0.14], '#e0c8a0', [90, 0, 0])],
  quills: () => [...[-40, -14, 14, 40].map((a, i) => q('head', 'leafy', [a / 90, 0.5, -0.2], [0.3, 1, 0.08], i % 2 ? '#f4ead8' : '#c8b8e8', [-20, 0, -a])), q('chest', 'gown', [0, -0.2, 0], [1.3, 0.55, 1.05], '#f4ead8')],
  // The companions of the road: what one knows them by from afar.
  sentry: () => [q('head', 'helm', [0, 0.34, -0.04], [1.02, 0.7, 1.08], '#6e7488'), q('head', 'brim', [0, 0.36, 0], [1.42, 0.5, 1.44], '#8a90a4'), q('head', 'cone', [0, 0.9, -0.04], [0.16, 0.6, 0.16], '#d8923c'), q('chest', 'tube', [0, -1.05, 0], [0.98, 1.1, 0.8], '#a8acb8'), q('chest', 'block', [0, -0.5, 0.42], [0.12, 0.5, 0.05], '#e8c060'), q('hips', 'hoop', [0.5, -0.3, 0.2], [0.42, 0.1, 0.42], '#d8a040', [90, 0, 0]), ...[0, 1, 2].map(i => q('hips', 'block', [0.42 + i * 0.09, -0.85, 0.2], [0.06, 0.46, 0.05], '#e8c060'))],
  bigsack: () => [q('chest', 'ball', [0, -1.15, -0.86], [1.7, 2, 1.25], '#a8623c'), q('chest', 'ball', [0, 0.45, -0.8], [0.72, 0.5, 0.66], '#8a4c2e'), q('chest', 'tube', [0.72, -0.5, -0.5], [0.24, 1.2, 0.24], '#e8d8b0', [18, 0, -14]), q('chest', 'ball', [-0.7, -0.2, -0.6], [0.6, 0.6, 0.6], '#6a9ab8'), q('chest', 'block', [0.1, -0.6, -1.5], [0.6, 0.5, 0.06], '#e0b04c'), ...sides(s => [q('chest', 'block', [s * 0.32, -0.75, 0.4], [0.13, 1.1, 0.07], '#6a3a24')])],
  maprolls: () => [...[[-0.34, 0.1, 16], [-0.1, 0.34, 5], [0.14, 0.2, -7], [0.38, 0, -18]].map(([x, y, a], i) => q('chest', 'tube', [x, -0.75 + y, -0.6], [0.24, 1.9, 0.24], i % 2 ? '#e8d8b0' : '#fff8e4', [-8, 0, a])), ...[0.05, 0.6].map(y => q('chest', 'block', [0, -0.75 + y, -0.6], [1.1, 0.11, 0.34], '#7a4a34')), ...[[0.32, 24], [-0.3, -26], [0.1, 8]].map(([x, a], i) => q('head', 'leafy', [x, 0.52, -0.2], [0.13, 0.95, 0.06], ['#fff8f0', '#8ab8d8', '#f0c060'][i], [-20, 0, -a])), q('lhand', 'block', [0, 0.1, 0.2], [0.9, 0.06, 0.66], '#fff4d8')],
  oddgloves: () => [q('lhand', 'ball', [0, 0.05, 0.02], [0.44, 0.6, 0.44], '#fff4f8'), q('rhand', 'ball', [0, 0.05, 0.02], [0.44, 0.6, 0.44], '#c83c4c'), q('lhand', 'tube', [0, -0.12, 0.02], [0.46, 0.16, 0.46], '#e8c060'), q('rhand', 'tube', [0, -0.12, 0.02], [0.46, 0.16, 0.46], '#7a2030'), q('head', 'block', [0, 0.22, 0.4], [0.8, 0.2, 0.16], '#241c30'), q('head', 'brim', [0.05, 0.56, -0.02], [1.5, 0.5, 1.4], '#3a2c50'), q('head', 'tube', [0.05, 0.58, -0.04], [0.8, 0.36, 0.82], '#3a2c50'), q('head', 'leafy', [0.42, 0.7, -0.2], [0.24, 0.9, 0.06], '#c83c4c', [-30, 0, -34])],
  puppet: () => [q('lhand', 'tube', [0, 0.28, 0.12], [0.62, 0.72, 0.5], '#d83c34'), q('lhand', 'ball', [0, 0.98, 0.14], [0.72, 0.74, 0.68], '#d89a5c'), q('lhand', 'cap', [0, 1.52, 0.1], [0.78, 0.4, 0.76], '#c84428'), ...sides(s => [q('lhand', 'ball', [s * 0.15, 1.36, 0.46], [0.13, 0.17, 0.08], '#241814'), q('lhand', 'ball', [s * 0.4, 0.5, 0.26], [0.2, 0.42, 0.2], '#d89a5c', [0, 0, s * 38]), q('lhand', 'tube', [s * 0.16, -0.34, 0.2], [0.18, 0.66, 0.18], '#34406a')]), q('lhand', 'ball', [0, 1.2, 0.5], [0.14, 0.14, 0.16], '#e85c44'), q('lhand', 'block', [0, 1.06, 0.46], [0.34, 0.06, 0.06], '#7a2418'), q('lhand', 'ball', [0, 0.86, 0.42], [0.28, 0.14, 0.1], '#f8e8b0')],
  tophat: () => [q('head', 'brim', [0, 0.52, -0.02], [1.36, 0.5, 1.36], '#3c2c34'), q('head', 'tube', [0, 0.54, -0.04], [0.82, 0.76, 0.84], '#4a3640'), q('head', 'tube', [0, 0.56, -0.04], [0.86, 0.16, 0.88], '#d86a4a')],
  onlyeyes: () => [q('head', 'ball', [0, -0.06, 0.05], [0.84, 0.92, 0.84], '#1c1430'), ...sides(s => [p('head', 'ball', [s * 0.18, 0.3, 0.46], [0.19, 0.25, 0.1], LIT)]), q('chest', 'gown', [0, -1.6, -0.1], [1.7, 2, 1.3], '#2c2048'), ...[-0.5, -0.17, 0.17, 0.5].map((x, i) => q('hips', 'cone', [x, -1.55, 0.1 - (i % 2) * 0.3], [0.5, 1.7, 0.4], i % 2 ? '#3c2c60' : '#241a3c', [180, 0, 0]))],
};
// A face has its own geometry on the head bone. Eyelids swap at a blink,
// without swapping the body, gaze direction or animation clock.
function faceDetails(closed){
  const ink=(shape,at,size,colour,turn)=>q('head',shape,at,size,colour,turn);
  return [
    p('head','ball',[0,.012,.124],[.58,.567,.427],0),
    ...sides(s=>[
      ink('block',[s*.154,.443,.319],[.162,.031,.043],'#583333',[0,s*16,s*7]),
      ink('block',[s*.147,closed?.328:.364,.349],[.155,.033,.04],'#371f28',[0,s*17,s*5]),
      ...closed?[]:[
        ink('ball',[s*.144,.286,.338],[.154,.091,.065],'#fff0d0'),
        ink('ball',[s*.139,.286,.365],[.086,.093,.041],'#25333c'),
        ink('ball',[s*.139-.016,.34,.389],[.04,.034,.021],'#fff3cf')],
      p('head','ball',[s*.341,.164,-.017],[.127,.231,.152],0),
      ink('ball',[s*.36,.15,.038],[.056,.133,.064],'#a25b47'),
    ]),
    p('head','bell',[0,.196,.352],[.097,.147,.108],0,[-9,0,0]),
    ink('block',[0,.134,.342],[.142,.024,.036],'#884436'),
    ink('block',[0,.107,.326],[.097,.019,.046],'#c57763')
  ];
}
EXTRAS['portrait-open']=()=>faceDetails(false);
EXTRAS['portrait-closed']=()=>faceDetails(true);
Object.assign(EXTRAS, STRANGE);
export const EXTRA_IDS = Object.keys(EXTRAS);

const UPRIGHT = new Set(['staff', 'watchfire', 'harpoon', 'pick', 'rake', 'spade']); // held like a pole
/** The model of one of them. Coloured like the figure itself. */
const fittedCuts=new Set(['plaits','long','bun','curls','beard','greatbeard']);
function fittedHair(rig,id){
  return sculpt(rig,({loft,oval})=>{
    const lock=(points,color=HAIR)=>loft('Head',color,points.map(([x,y,z,r])=>[y,r,r*.83,z,x]),7);
    if(id==='beard'||id==='greatbeard'){
      for(let i=-6;i<=6;i++){
        const x=i*.025,z=.304-3.9*x*x;
        const h=(id==='beard'?.065:.33)*(1-.53*Math.abs(i)/6);
        lock([[x,.152+3*x*x,z,.032],[x,.094+3*x*x,z-.01,.037],[x*.69,.09-h,z-.003,0]]);
      }
      return;
    }
    // The brow, temples and nape have different lengths. Each braid begins
    // behind the ear and crosses strands on the way down to its clasp.
    for(let i=0;i<32;i++){
      const a=2*Math.PI*i/32,u=Math.sin(a),v=Math.cos(a);
      const end=.347+.22*v+.013*Math.sin(5*a);
      const radius=id==='curls'?.087:.054;
      lock([[.018*u,.805,.02*v-.025,.042],[.143*u,.765,.17*v-.026,.068],
        [.219*u,.667,.258*v-.026,radius],[.244*u,.573,.294*v-.027,radius],
        [.236*u,end,.292*v-.028,.041],[.213*u,end-.052,.268*v-.026,0]]);
      if(id==='curls')oval('Head',HAIR,.25*u,end+.053,.29*v-.025,.082,.09,.083,7);
      if(id==='long'&&v<.12)lock([[.222*u,.525,.268*v-.022,.065],
        [.242*u,.232,.29*v-.034,.067],[.287*u,-.17,.327*v-.076,.065],[.33*u,-.52+.06*Math.sin(3*a),.36*v-.095,0]]);
    }
    if(id==='bun'){
      oval('Head',HAIR,0,.692,-.277,.178,.167,.163,14);
      loft('Head',CLASP,[[.627,.161,.142,-.262],[.659,.178,.15,-.266]],14);
    }
    if(id==='plaits')for(const side of [-1,1]){
      for(let j=0;j<3;j++){
        const rows=Array.from({length:27},(_,i)=>{
          const t=i/26,a=t*7*Math.PI+j*2*Math.PI/3;
          return [side*(.235+t*.113+.033*Math.cos(a)),.47-.92*t,.013+.372*t+.025*Math.sin(a*2),.048-.017*t];
        });
        lock(rows);
      }
      loft('Head',CLASP,[[-.46,.069,.063,.382,side*.346],[-.411,.071,.064,.377,side*.344]],10);
      lock([[side*.346,-.457,.381,.052],[side*.351,-.507,.387,.061],[side*.38,-.645,.397,0]]);
    }
  },false,true);
}
export function extraModel(library, id,adult=false) {
  const name = 'extra:' + (fittedCuts.has(id)&&!adult?'town:':'')+id;
  if (!library.rig || !EXTRAS[id]) return null;
  if (!library.get(name)) {
    if(adult&&fittedCuts.has(id)){
      library.models.set(name,fittedHair(library.rig,id));
      return name;
    }
    const pieces = EXTRAS[id]();
    const model = bake(library, pieces, UPRIGHT.has(id) ? 'long' : 'heavy');
    model.meta.kind = 'human'; library.models.set(name, model);
  }
  return name;
}

const HEADS = ['long', 'bun', 'curls', 'tail', 'plaits', 'hat', 'straw', 'kerchief', 'cap', null, null], BODIES = [['gown'], ['skirt', 'apron'], ['skirt', 'shawl'], ['gown', 'shawl'], ['apron'], ['satchel'], ['belly'], ['belly', 'apron'], ['basket'], [], []];
/** Somebody nobody described: always the same for the same number. */
export function drawnBy(seed, hood) {
  const head = HEADS[(seed >>> 9) % HEADS.length], body = BODIES[(seed >>> 15) % BODIES.length];
  const bearded = !['long', 'bun', 'plaits'].includes(head) && !body.includes('gown') && !body.includes('skirt') && (seed >>> 19) % 5 < 2;
  return [...(hood || !head ? [] : [head]), ...body, ...(bearded ? [(seed >>> 21) & 1 ? 'beard' : 'greatbeard'] : [])];
}
