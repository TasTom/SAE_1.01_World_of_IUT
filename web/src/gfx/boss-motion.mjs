// Tracks are evaluated from the stage clock. They never advance the turn.
import { smooth } from './creature-motion.mjs';
import { CLS } from './materials.mjs';
import { FX_LANDS } from './spell-fx.mjs';
import { turnTo } from './fauna.mjs';
import { swung, spin } from './oddities.mjs';

const pulse = (t,a,b,c,d) => smooth(t,a,b) * (1 - smooth(t,c,d));
const { sin, cos, PI } = Math;
const quiet = fx => ['heal','aura','smoke'].includes(fx);

export function dragonMotion(key, age, down, fx = 'slash') {
  const dream = key === 'bone.boss', cub = key === 'bete.dernier';
  const land = FX_LANDS[fx] ?? .4, t = age - land;
  const dying = smooth(down, 0, .18), alive = 1 - dying;
  const load = pulse(age,0,land*.42,land*.46,land*.9) * alive;
  const strike = quiet(fx) ? 0 : pulse(t,-land*.59,-.018,.045,.36) * alive;
  const breath = !quiet(fx) && !cub && fx !== 'drain' && fx !== 'mud';
  const flare = breath ? pulse(t,-.155,-.048,.042,.215) * alive : 0;
  const last = pulse(down,0,.23,.25,.61);
  const buckle = smooth(down,cub ? .04 : .16,cub ? .43 : .62);
  const chin = smooth(down,dream ? .57 : .38,dream ? 1.04 : .83);
  const bounce = pulse(down,.81,.875,.89,.99) * (dream ? 0 : .035);
  return {
    dream, cub, down, age, t, land, breath, flare, load, strike, last, buckle, chin, bounce,
    // The hatchling springs before snapping. Adults brace to breathe.
    lift: cub ? .19 * pulse(t,-.207,-.062,-.033,.143) * alive * (quiet(fx) ? 0 : 1) : 0,
    sweep: dream ? .138 * sin(11*t + .25) * strike : cub ? .073 * strike : 0,
    wing: (dream ? .49 : .35) * load - (cub ? .38 : .61) * strike + .32 * last,
    curl: smooth(down,.4,1.09), dim: smooth(down,.52,1.07),
    gape: (cub ? pulse(t,-.19,-.08,-.05,.03) * alive * (quiet(fx) ? 0 : 1) : Math.max(flare,strike)) + .7 * last,
  };
}

function spark(model,x,y,z,scale,color,turn) {
  return { model, x,y,z, scale, turn, tint:[...color,1], flat:true, cls:CLS.EMISSIVE,
    yaw:0, clip:'idle', clipTime:0, radius:4 };
}

// The origin is the animated muzzle after facing, recoil and scaling.
// The leading edge arrives on the game's existing contact frame.
export function dragonFx(track, muzzle, target, mirror = false) {
  const { t,flare,dream,down } = track, parts = [];
  const color = mirror ? [.77,.45,1] : dream ? [.28,.87,1] : [1,.29,.045];
  const core = dream || mirror ? [.91,.96,1] : [1,.87,.34];
  const { x,y,z } = muzzle;
  if (flare > 0) {
    const front = smooth(t,-.145,0), tail = smooth(t,.04,.209);
    const at = u => [x+(target.x-x)*u,y+(target.y-y)*u+.085*sin(PI*u),z+(target.z-z)*u];
    for (let i=0;i<20;i++) {
      const u = tail + (front-tail)*i/20, v = tail + (front-tail)*(i+1)/20;
      const a = at(u), b = at(v), dir = b.map((n,j)=>n-a[j]), len = Math.hypot(...dir);
      if (len < .001) continue;
      const size = (.153 + u * (dream ? .47 : .61)) * flare;
      const phase = 17*u - t*28;
      parts.push(spark('tube',...a,[size*.94,len*1.18,size*.94],core,turnTo(dir)));
      for (const sign of [-1,1]) {
        const sway = size * sign * (.39 + .17*sin(phase*1.41));
        parts.push(spark(dream?'crystal':'flame',a[0],a[1]+sway*cos(phase),a[2]+sway*sin(phase),
          [size*.64,len*1.22+size*.71,size*.71],color,turnTo(dir)));
      }
    }
  }
  const lift = smooth(down,.33,1.29), life = sin(PI*lift);
  if (life > .001 && !track.cub) for(let i=0;i<12;i++) {
    const a=i*2.4, r=life*(.3+.17*(i%4));
    parts.push(spark(dream?'crystal':'ball',x+r*cos(a),y+lift*(.6+.25*(i%5)),z+r*sin(a),
      [.062*life,(dream ? .21 : .092)*life,.062*life],i%3?color:core));
  }
  return { parts, light: flare ? { x,y,z:z+.52,radius:4.8,color:color.map(v=>v*flare*2.2) } : null };
}

// Keep a common contact clock, not a common silhouette. Each family has
// its own joints, follow-through and way of losing its footing.
const families = {
  golem:'stone', machine:'gears', clock:'gears', mannequin:'doll', cake:'tiers',
  stag:'antlers', gnawer:'pounce', sphinx:'pounce', weevil:'shell',
  wreckcrab:'claws', octopus:'ink', angler:'fish', worm:'burrow',
  stump:'roots', toadstool:'roots', index:'pages', book:'book', blot:'ink',
};
const casters = new Set(['fen.boss','frost.boss','veil.boss','spore.boss','hour.boss','frost.lair.boss']);
export function keeperMotion(look, age, down, fx = 'slash', rage = 0) {
  const key = look.bossKey;
  if (!key || look.body === 'dragon') return null;
  const kind = families[look.body] || (key === 'kovak' ? 'prism' : key === 'sentinel' ? 'ash'
    : casters.has(key) ? 'mage' : key === 'ash.boss' || key === 'ash.lair.boss' ? 'forge' : 'duelist');
  const human = !!look.figure, tall = look.figure || look.tall;
  const land = FX_LANDS[fx] ?? .4, t = age - land;
  const awake = 1-smooth(down,0,.18), ready = quiet(fx) ? 0 : awake;
  const load = pulse(age,0,land*.42,land*.46,land*.86)*ready;
  const drive = pulse(t,-land*.49,0,.038,.328)*ready;
  const heavy = ['ash','forge','stone','roots','gears'].includes(kind);
  const magic = kind === 'prism' || kind === 'mage';
  const peak = heavy ? .56 : .46;
  const sink = smooth(down, .065, peak), drop = smooth(down,peak-.09,.91);
  const tremor = pulse(down,.89,.95,.96,1.065), out = smooth(down,.24,.98);
  const coil = pulse(down,0,.17,.19,.42);
  const horn = kind === 'antlers', low = kind === 'pounce' || horn;
  const clip = magic || fx !== 'slash' ? 'cast' : heavy ? 'smash' : 'thrust';
  const attack = age >= 0 && t < .39 && fx !== 'smoke';
  const strength = (1 + rage*.16) * drive;
  const hit = strength - load*(heavy ? .47 : .37);
  const twist = ({doll:1.09, claws:-.37, ink:.41, antlers:key==='rust.boss' ? -.39 : .2,
    duelist:.43, ash:-.32, forge:.32, prism:.56, mage:.28, stone:-.22, fish:.58, book:.15})[kind] ?? .25;
  let lift = 0;
  if (fx === 'slash') {
    if (low) lift = .14*pulse(t,-.22,-.105,-.082,.025)*ready;
    if (kind === 'fish' || kind === 'doll') lift = .097*drive;
  }
  if (kind === 'prism') lift = .058*load + .085*coil;
  // Articulated human ending: kneel, then tip over the hands. The glass
  // crown is independent, and falls a moment after its wearer.
  const flat = smooth(down, .643, .935);
  const fallAngle = .89*drop + .598*flat - .058*tremor;
  const dead = down >= 0;
  return {
    kind, down, age, t, key, tall, human, hit, load, drive, strength, sink, drop, out, coil, tremor,
    lift, dead, low, magic, yaw: twist*(strength-.72*load) + (kind==='doll' ? 1.9 : magic ? -.64 : .18)*drop,
    fold: low ? sink : 0,
    nod: horn ? (key==='rust.boss' ? 1.07 : .88)*strength - .31*load + .91*drop : 0,
    clip: dead ? 'settle' : attack ? clip : null,
    rest: dead ? 1-smooth(down,0,.165) : 1-pulse(age,0,.115,land+.095,land+.39),
    frame: dead ? 3+sink+smooth(down,peak,.65)+flat
      : (.29*smooth(age,0,land*.55)+.36*smooth(age,land*.55,land)+.35*smooth(t,0,.37))*8/18,
    angle: human ? fallAngle + .145*strength - .089*load : 0,
    rise: human ? tall*(.126*drop+.018*tremor) : 0,
  };
}

const identity = spin();
// Apply compression in world-up, including to each bone's basis so both
// ends of adjacent segments stay coincident even on the final frame.
function squash(part, factor) {
  if (factor === 1) return part;
  const turn = (part.turn || identity).map((v,i) => i%3===1 ? v*factor : v);
  return { ...part, y:(part.y || 0)*factor, turn };
}
function tip(p, angle, tall, height, roll = 0) {
  if (!angle && !roll) return p;
  return swung([{dx:0,y:0,dz:0,...p}], [0,0,0], [angle,0,roll], [0,tall*height,0])[0];
}
// Pieces separate only for assembled bodies, after the first loss of support.
function collapse(part, k, i) {
  const {kind,down,tall} = k;
  const a = i*2.39996, sign = Math.sign(part.dx) || Math.sign(cos(a));
  const h = (part.y || 0)/tall, delay = .13*(1-Math.min(1,h)) + .038*(i%4);
  const u = smooth(down,.145+delay,.785+delay);
  if (!u) return part;
  const s = part.scale, arc = sin(PI*u), stone = kind === 'stone';
  const r = (stone ? .17 : .12) + .13*sin(a) + h*.16;
  const y = (1-u)*part.y + tall*(arc*.103 + u*(.016 + .07*(1-Math.min(1,Math.abs(part.dx)/tall*2))));
  const p = swung([part],[part.dx,part.y,part.dz],[u*.92*sin(a),u*a*.044,sign*u*.81],
    [sign*tall*r*u, y-part.y, tall*.22*u*cos(a)])[0];
  // Long blocks and tubes must not sink when their base swings past the floor.
  p.y = Math.max(p.y, -p.turn[4]*s[1] + .017*tall);
  return p;
}

export function keeperPart(part, k, index) {
  const {kind,sink,drop,coil,drive,load,out,tall,tremor,down} = k;
  let p = part;
  if (k.human) {
    if (!Array.isArray(part.scale)) return tip(p,k.angle,tall,0);
    // Detached ornaments do not share the skeletal clips. Extinguish the
    // flames, spill the chain links and let the crown split into facets.
    const crown = part.model === 'crystal' && (kind === 'prism' || kind === 'mage');
    if (crown) {
      const arc = sin(PI*drop), spread = .97*load + .28*drive + 2.6*drop + 1.24*arc;
      p = { ...part, dx:part.dx*(1+spread), dz:part.dz*(1+spread) + drive*tall*.21,
        y:part.y*(1-drop) + tall*(.085*load+.124*arc+.018*drop), scale:part.scale.map(v=>v*(1-.89*drop)) };
      if (drop) p = swung([p],[p.dx,p.y,p.dz],[drop*1.29,index*.37*drop,0])[0];
    } else {
      const loose = smooth(down,.18,.82);
      const flame = part.model === 'flame';
      const shrink = flame || part.model==='disc' ? 1-.996*out : 1-.57*loose;
      p = { ...p, y:(part.y || 0)*(1-loose), scale:part.scale.map(v=>v*shrink),
        dz:(part.dz || 0)+tall*loose*(.13+.045*(index%6)) };
      p = tip(p, k.angle*(1-loose),tall,0);
    }
    if (k.rise) p.y = Math.max(.01,p.y) - k.rise;
  } else if (kind==='stone' || kind==='gears' || kind==='tiers') {
    if (down >= 0) p = collapse(p,k,index);
    else if (kind !== 'stone') p = tip(p,.17*drive-.089*load,tall,.036*drive);
  } else if (kind==='claws' || kind==='book' || k.low) {
    // These bodies fold at their own joints, not around the feet.
    if (kind==='claws') p = tip(p,0,tall,.023*drop,.065*drop);
  } else if (kind==='roots' || kind==='doll') {
    const angle = (kind==='roots' ? -1.42 : 1.46)*(drop-tremor*.05) + .085*drive;
    p = tip(squash(p,1-.21*sink),angle,tall,(kind==='roots' ? .223 : .16)*drop);
  } else if (kind==='fish' || kind==='shell') {
    p = tip(p,-.14*load+.18*drive,tall,.235*drop+.03*tremor,(kind==='fish'?1.54:2.76)*drop);
  } else {
    const factor = kind==='burrow' ? .94 : kind==='ink' ? .77 : .84;
    p = squash(p,1+.082*coil-factor*(.38*sink+.62*drop));
  }
  if (out && p.cls===CLS.EMISSIVE && p.tint)
    p = { ...p, sway:0, tint:p.tint.map((v,i)=>i===3?v:v*(1-.94*out)) };
  return p;
}

export function keeperFx(k, x, z, mirror, target) {
  const {kind,tall,down,t,load,drive,dead} = k, parts = [];
  const violet = mirror || kind==='prism', ash = kind==='ash' || kind==='forge';
  const stone = kind==='stone', leaf = kind==='antlers';
  if (!(violet || ash || stone || leaf || kind==='ink')) return parts;
  const color = violet ? [.72,.51,1] : ash ? [1,.44,.09] : leaf ? (k.key==='rust.boss' ? [1,.68,.21] : [.59,.92,.33])
    : stone ? [.82,.57,.28] : [.48,.32,.96];
  const u = dead ? smooth(down,.18,1.13) : smooth(t,-.16,.27);
  const strength = dead ? sin(PI*u) : Math.max(load,drive);
  if (strength < .005 || !dead && (leaf || stone)) return parts;
  if (target && kind === 'ash' && !dead && t > -.17 && t < .19) {
    // The last hot link reaches the raised guard on the contact frame.
    const reach = pulse(t,-.17,0,.028,.19);
    const origin = x - .215*tall;
    for (let i=0;i<13;i++) {
      const u = reach*i/12, w = (.136 + (i===12 ? .14 : 0)) * reach;
      const px = origin + (target.x+.25-origin)*u;
      const py = .57*tall*(1-u)+target.tall*.54*u + sin(PI*u)*(.72-4.8*(t+.11));
      const p = spark(i===12?'rockA':'block',px,py,z+(target.z-z)*u+.24,
        [w*1.49,w*(i%2 ? 1 : .66),w],i%2 ? color : [1,.77,.39],spin(0,i%2*.65,-.42));
      parts.push(p);
    }
  }
  if (target && kind === 'prism' && !dead && t > -.204 && t < .096) {
    // A converging fan. Only the normal attack uses it: the other spells
    // already have their own path to the hero.
    const size = pulse(t,-.204,-.132,0,.096);
    for (const side of [-1,0,1]) {
      const path = q => [x+(target.x-x)*q, tall*(1.15+.25*side)*(1-q)+target.tall*.53*q+.3*sin(PI*q),
        z+(target.z-z)*q + side*(1-q)*.63];
      for (let j=0;j<7;j++) {
        const q = smooth(t-.009*j,-.195,0), pos = path(q), next = path(q+.02);
        const w = (1-j*.127)*size*tall*.052;
        parts.push(spark('crystal',...pos,[w,w*2.88,w],j ? color : [.95,.89,1],
          turnTo(next.map((v,i)=>v-pos[i]))));
      }
    }
  }
  for (let i=0;i<14;i++) {
    const a = i*2.4 + (violet ? u*3.5 : u);
    const r = tall * (.147 + .083*(i%3) + (dead ? .24*u : -.087*u));
    const y = violet ? .52+.42*sin(a)+.07*u : stone ? .24*sin(PI*u) : leaf ? .88*(1-u) : u*(.47+.16*(i%4));
    const h = tall*strength*(.019+.006*(i%3));
    const p = spark(violet?'crystal':ash?'flame':stone?'rockA':'block',
      x+cos(a)*r,Math.max(.025,y*tall),z+sin(a)*r, [h,h*(violet?3:1.5),h],color,spin(a,0,a));
    if (stone || leaf) { p.flat = false; p.cls = stone ? CLS.STONE : CLS.GRASS; }
    parts.push(p);
  }
  return parts;
}
