// Pure visual dressing in Lumiere +: regional plaza furniture, unique silhouettes
// for Clairval's twelve guild workshops, facade ivy/bunting and extra smoke vents.
// Never touches gameplay grids, doors, NPCs, saves or Lumiere C.
import { CLS } from './materials.mjs';

const TAU = 2 * Math.PI;
const BRASS = [238, 184, 78];
const LINEN = [250, 232, 188];
const LEAF = [66, 134, 54];
const shade = (c, f) => c.map(v => Math.max(0, Math.min(255, Math.round(v * f))));

// ---------------------------------------------------------------------------
// Pillar 2: Bespoke architectural crowns & side pieces for Clairval's 12 guilds
// ---------------------------------------------------------------------------
// Called inside villageHouse(sculpture) so each workshop has an unmistakable
// Dofus-style silhouette from the street AND from above. Half=0 keeps chimney
// at (0.9, -0.4) as the undisputed maxY; tall spires/domes/towers sit on half=1.
export function workshopCrown(g, craft, eave, ridge, style, half, hash) {
  if (!craft) return;
  const { box, slab, limb, quad, tri } = g;
  const roof = style.roof, shut = style.shutter, wood = style.timber, trim = style.trim, stone = style.stone, iron = style.iron;

  if (craft === 'fours') {
    if (!half) {
      // Brick bakehouse dome oven beside the western flank with glowing mouth.
      limb([-1.58, 0, .58], [-1.58, .72, .58], .58, .54, stone, CLS.STONE, 8);
      limb([-1.58, .72, .58], [-1.58, 1.38, .58], .56, .24, [186, 86, 48], CLS.STONE, 8);
      limb([-1.58, 1.38, .58], [-1.58, 2.04, .58], .16, .13, [152, 68, 42], CLS.STONE, 6);
      slab(-1.58, .78, 1.12, .48, .44, .08, [34, 24, 22], CLS.STONE, 'b');
      slab(-1.58, .72, 1.15, .34, .22, .05, [255, 134, 34], CLS.EMISSIVE, 'b');
      // Crossed wooden baker peels tucked against the facade.
      limb([-1.28, .25, 1.30], [-.96, 1.48, 1.30], .04, .04, trim, CLS.WOOD, 4);
      slab(-.96, 1.54, 1.30, .24, .30, .04, [218, 174, 108], CLS.WOOD, 'b');
    } else {
      // Stacked flour sacks and stepped gable crest.
      for (let i = 0; i < 3; i++)
        limb([1.22 + (i % 2) * .30, .06 + Math.floor(i / 2) * .34, 1.56], [1.22 + (i % 2) * .30, .42 + Math.floor(i / 2) * .34, 1.56], .22, .16, LINEN, CLS.CLOTH, 7);
      slab(.35, ridge + .18, -.06, .76, .28, .36, [186, 86, 48], CLS.STONE, 'd');
    }
  } else if (craft === 'halles') {
    if (!half) {
      // Stacked wheat sheaves & grain crate.
      for (let i = 0; i < 3; i++) {
        const x = -1.55 + i * .24;
        limb([x, .04, 1.56], [x, .78, 1.52], .14, .10, [226, 184, 76], CLS.GRASS, 6);
        limb([x, .38, 1.55], [x, .45, 1.55], .15, .15, shut, CLS.CLOTH, 6);
      }
    } else {
      // Projecting grain hoist beam + golden weighing balance on the gable peak.
      slab(.28, ridge - .16, .95, .20, .20, 1.72, wood, CLS.WOOD, 'd');
      limb([.28, ridge - .68, 1.24], [.28, ridge - .16, 1.62], .06, .05, trim, CLS.WOOD, 4);
      limb([.28, ridge - .20, 1.74], [.28, ridge - 1.05, 1.74], .025, .025, iron, CLS.METAL, 4);
      box(.28, ridge - 1.12, 1.74, .34, .32, .30, LINEN, CLS.CLOTH);
      // Giant gilded balance atop the ridge (below 5.38).
      const top = Math.min(5.32, ridge + .72);
      limb([.28, ridge + .08, -.06], [.28, top - .18, -.06], .06, .04, BRASS, CLS.METAL, 5);
      box(.28, top - .16, -.06, 1.38, .08, .08, BRASS, CLS.METAL);
      for (const s of [-1, 1]) {
        limb([.28 + s * .64, top - .18, -.06], [.28 + s * .64, top - .56, -.06], .02, .02, iron, CLS.METAL, 4);
        limb([.28 + s * .64, top - .62, -.06], [.28 + s * .64, top - .54, -.06], .22, .20, BRASS, CLS.METAL, 6);
      }
    }
  } else if (craft === 'relais') {
    if (half) {
      // Tall courier signal mast with glowing blue wayfinder lantern & arrow vane.
      const mx = 1.48, top = Math.min(5.36, eave + 1.56);
      limb([mx, eave - .18, .22], [mx, top - .22, .22], .10, .06, iron, CLS.METAL, 6);
      slab(mx, top - .52, .22, .44, .10, .10, iron, CLS.METAL, 'b');
      box(mx + .24, top - .74, .22, .28, .36, .28, [108, 206, 252], CLS.EMISSIVE);
      box(mx + .24, top - .54, .22, .34, .07, .34, iron, CLS.METAL);
      box(mx + .24, top - .92, .22, .34, .07, .34, iron, CLS.METAL);
      box(mx, top - .12, .22, .96, .09, .05, BRASS, CLS.METAL);
      tri([mx + .46, top - .01, .22], [mx + .72, top - .12, .22], [mx + .46, top - .23, .22], BRASS, CLS.METAL);
    } else {
      // Leather mail chest & satchel stand.
      slab(-1.42, .34, 1.58, .78, .56, .46, [126, 72, 38], CLS.WOOD, 'bd');
      slab(-1.42, .64, 1.58, .82, .12, .50, shade([126, 72, 38], 1.18), CLS.WOOD, 'd');
      slab(-1.42, .42, 1.82, .14, .16, .04, BRASS, CLS.METAL, 'b');
    }
  } else if (craft === 'cierges') {
    if (half) {
      // Golden candle-lantern belfry crowning the wax-maker's wing.
      const cx = 1.18, base = eave + .18, top = Math.min(5.38, base + 1.72);
      limb([cx, base, .16], [cx, base + .96, .16], .42, .38, LINEN, CLS.CLOTH, 8);
      for (const a of [0, 1.57, 3.14, 4.71])
        limb([cx + Math.cos(a) * .42, base, .16 + Math.sin(a) * .42], [cx + Math.cos(a) * .42, base + .98, .16 + Math.sin(a) * .42], .05, .05, trim, CLS.WOOD, 4);
      limb([cx, base + .96, .16], [cx, base + 1.38, .16], .58, .08, roof, CLS.ROOF, 8);
      limb([cx, base + 1.34, .16], [cx, top, .16], .14, .01, [255, 186, 56], CLS.EMISSIVE, 6);
    } else {
      // Warm candle-rack glowing beneath the front window.
      slab(-1.08, .72, 1.52, .88, .10, .30, trim, CLS.WOOD, 'bd');
      for (let i = -2; i <= 2; i++) {
        const x = -1.08 + i * .16, h = .24 + .18 * hash(i, 7);
        limb([x, .78, 1.52], [x, .78 + h, 1.52], .055, .05, LINEN, CLS.CLOTH, 5);
        limb([x, .78 + h, 1.52], [x, .92 + h, 1.52], .042, .006, [255, 178, 48], CLS.EMISSIVE, 4);
      }
    }
  } else if (craft === 'tisserands') {
    if (half) {
      // Giant wooden thread spools stacked on the corner + horizontal drying rack.
      for (let i = 0; i < 2; i++) {
        const sx = 1.34 + i * .42, col = i ? [182, 68, 50] : [42, 108, 132];
        limb([sx, .02, 1.56], [sx, .12, 1.56], .22, .22, trim, CLS.WOOD, 7);
        limb([sx, .12, 1.56], [sx, .64, 1.56], .16, .16, col, CLS.CLOTH, 7);
        limb([sx, .64, 1.56], [sx, .74, 1.56], .22, .22, trim, CLS.WOOD, 7);
      }
      slab(.12, eave + .22, 1.14, 2.38, .10, .10, trim, CLS.WOOD, 'b');
      for (let i = 0; i < 5; i++)
        slab(-.88 + i * .50, eave - .32, 1.14, .42, .96, .04, i % 2 ? LINEN : [46, 122, 146], CLS.CLOTH, 'b');
    }
  } else if (craft === 'teintures') {
    if (!half) {
      // Pair of wide pigment vats (pastel blue & madder crimson) outside the left flank.
      for (const [vx, col] of [[-1.62, [46, 138, 162]], [-.98, [162, 58, 114]]]) {
        limb([vx, .02, 1.58], [vx, .72, 1.58], .28, .32, wood, CLS.WOOD, 8);
        limb([vx, .70, 1.58], [vx, .74, 1.58], .27, .27, col, CLS.CRYSTAL, 8);
        limb([vx, .20, 1.58], [vx, .26, 1.58], .30, .30, iron, CLS.METAL, 8);
      }
    } else {
      // High drying pergola with rainbow-dyed fabrics cascading down.
      for (const s of [-1, 1]) limb([s * .85 + .45, eave - .10, 1.12], [s * .85 + .45, eave + .92, 1.12], .06, .05, trim, CLS.WOOD, 4);
      slab(.45, eave + .92, 1.12, 1.92, .10, .10, trim, CLS.WOOD, 'b');
      const dyes = [[58, 152, 168], [166, 62, 122], [238, 186, 68], [76, 156, 86]];
      for (let i = 0; i < 4; i++)
        slab(-.22 + i * .45, eave + .34, 1.12, .38, 1.06, .04, dyes[i], CLS.CLOTH, 'b');
    }
  } else if (craft === 'moulin') {
    if (half) {
      // Tall cylindrical stone windmill tower projecting from the right wing.
      // Separate spinning sails ('craft-sail:moulin') attach at local (0.45, 3.38, 1.68) -> world y = 3.38 * 1.4 = 4.73.
      const mx = .45, mz = .62;
      limb([mx, 0, mz], [mx, 3.74, mz], .98, .76, style.plaster, CLS.STONE, 10);
      limb([mx, 0, mz], [mx, .56, mz], 1.06, 1.02, stone, CLS.STONE, 10);
      limb([mx, 3.70, mz], [mx, 3.86, mz], .86, .86, wood, CLS.WOOD, 10);
      limb([mx, 3.84, mz], [mx, 5.26, mz], .94, .08, roof, CLS.ROOF, 10);
      limb([mx, 5.20, mz], [mx, 5.38, mz], .08, .02, BRASS, CLS.METAL, 5);
      // Timber drive shaft hub facing south toward the street.
      limb([mx, 3.38, mz + .62], [mx, 3.38, 1.64], .18, .15, wood, CLS.WOOD, 6);
      limb([mx, 3.38, 1.58], [mx, 3.38, 1.70], .22, .18, BRASS, CLS.METAL, 6);
    } else {
      // Flour sack pile beside the mill door.
      for (let i = 0; i < 3; i++)
        limb([-1.58 + (i % 2) * .32, .02 + Math.floor(i / 2) * .30, 1.56], [-1.58 + (i % 2) * .32, .34 + Math.floor(i / 2) * .30, 1.56], .21, .16, LINEN, CLS.CLOTH, 7);
    }
  } else if (craft === 'cloches') {
    if (half) {
      // Timber belfry / campanile with a large suspended bronze bell.
      const bx = 1.12, base = eave + .06;
      for (const [dx, dz] of [[-.44, -.26], [.44, -.26], [-.44, .36], [.44, .36]])
        limb([bx + dx, base, dz], [bx + dx * .86, 4.46, dz * .86], .085, .07, wood, CLS.WOOD, 4);
      slab(bx, 4.50, .05, 1.06, .14, .82, wood, CLS.WOOD, 'd');
      limb([bx, 4.54, .05], [bx, 5.36, .05], .78, .05, [58, 108, 94], CLS.ROOF, 8);
      // Bronze bell hanging in the open belfry arch.
      limb([bx, 3.55, .05], [bx, 4.18, .05], .36, .18, BRASS, CLS.METAL, 10);
      limb([bx, 3.45, .05], [bx, 3.58, .05], .40, .36, shade(BRASS, .82), CLS.METAL, 10);
      box(bx, 3.40, .05, .14, .16, .14, iron, CLS.METAL);
    } else {
      // Ground timber cradle displaying a freshly cast bronze bell.
      for (const s of [-1, 1]) limb([-1.48 + s * .38, .02, 1.56], [-1.48 + s * .32, 1.04, 1.56], .06, .05, wood, CLS.WOOD, 4);
      slab(-1.48, 1.06, 1.56, .82, .12, .14, wood, CLS.WOOD, 'b');
      limb([-1.48, .28, 1.56], [-1.48, .92, 1.56], .34, .16, BRASS, CLS.METAL, 10);
      limb([-1.48, .18, 1.56], [-1.48, .32, 1.56], .38, .34, shade(BRASS, .84), CLS.METAL, 10);
      box(-1.48, .16, 1.56, .12, .12, .12, iron, CLS.METAL);
    }
  } else if (craft === 'arpenteurs') {
    if (half) {
      // Verdigris copper observatory dome with a brass telescope peeking out.
      const ax = .96, mz = .12;
      limb([ax, eave - .18, mz], [ax, eave + .32, mz], .92, .92, stone, CLS.STONE, 10);
      for (let j = 0; j < 4; j++) {
        const y0 = eave + .30 + j * .24, y1 = y0 + .24;
        const r0 = .94 * Math.cos(j * .36), r1 = .94 * Math.cos((j + 1) * .36);
        limb([ax, y0, mz], [ax, y1, mz], r0, r1, [66, 134, 132], CLS.METAL, 10);
      }
      const peak = Math.min(5.38, eave + 1.54);
      limb([ax, eave + 1.24, mz], [ax, peak, mz], .10, .02, BRASS, CLS.METAL, 5);
      // Brass telescope angled south-east across the sky.
      limb([ax + .14, eave + .68, mz + .42], [ax + .58, eave + 1.22, mz + 1.18], .14, .09, BRASS, CLS.METAL, 7);
    }
  } else if (craft === 'refuge') {
    if (half) {
      // Timber ranger's gable crowned by sculpted stag antlers + stacked firewood.
      const fx = .24, fy = ridge + .26, fz = .26;
      slab(fx, fy - .14, fz, .22, .22, .20, [212, 198, 174], CLS.STONE, 'b');
      for (const s of [-1, 1]) {
        limb([fx + s * .08, fy - .06, fz + .05], [fx + s * .62, fy + .38, fz + .10], .06, .035, [224, 206, 168], CLS.WOOD, 4);
        limb([fx + s * .36, fy + .16, fz + .08], [fx + s * .42, fy + .48, fz + .12], .04, .02, [224, 206, 168], CLS.WOOD, 4);
      }
      for (let r = 0; r < 3; r++) for (let i = 0; i < 4 - r; i++)
        limb([1.06 + i * .20 + r * .10, .10 + r * .18, 1.38], [1.06 + i * .20 + r * .10, .10 + r * .18, 1.72], .095, .095, shade(wood, .85 + .25 * (i % 2)), CLS.WOOD, 6);
    }
  } else if (craft === 'verger') {
    if (half) {
      // Leafy orchard pergola draped with bright green foliage and red apples.
      for (const [px, pz] of [[-.28, 1.44], [1.46, 1.44]])
        limb([px, 0, pz], [px, 2.28, pz], .085, .075, trim, CLS.WOOD, 4);
      for (let i = 0; i < 4; i++)
        slab(.59, 2.30, 1.24 + i * .22, 2.02, .09, .09, trim, CLS.WOOD, 'b');
      for (let i = 0; i < 6; i++) {
        const ax = -.20 + i * .32, az = 1.38 + (i % 2) * .36;
        box(ax, 2.46, az, .44, .28, .44, shade(LEAF, .88 + .25 * (i % 2)), CLS.FOLIAGE);
        if (i % 2 === 0) box(ax + .08, 2.36, az + .14, .14, .14, .14, [226, 56, 46], CLS.FLOWER);
      }
      // Orchard apple baskets at the base.
      for (let i = 0; i < 2; i++) {
        const bx = 1.18 + i * .44;
        limb([bx, .02, 1.62], [bx, .36, 1.62], .20, .24, [168, 114, 58], CLS.WOOD, 7);
        limb([bx, .34, 1.62], [bx, .40, 1.62], .22, .18, i ? [154, 198, 62] : [224, 58, 46], CLS.FLOWER, 7);
      }
    }
  } else if (craft === 'ruches') {
    if (half) {
      // Cluster of woven golden straw bee skeps + honey jars + warm glowing bees.
      for (const [bx, bz, s] of [[1.38, 1.56, 1], [1.84, 1.50, .82], [.58, 2.34, .72]]) {
        const base = bx < .9 ? eave - .04 : .04;
        for (let j = 0; j < 4; j++)
          limb([bx, base + j * .14 * s, bz], [bx, base + (j + 1) * .14 * s, bz], (.26 - j * .04) * s, (.26 - (j + 1) * .045) * s, shade([234, 184, 72], .9 + .18 * (j % 2)), CLS.GRASS, 8);
      }
      for (const [dx, dy, dz] of [[1.28, .92, 1.72], [1.56, 1.06, 1.66], [1.76, .84, 1.74]])
        box(dx, dy, dz, .08, .08, .08, [255, 212, 72], CLS.EMISSIVE);
      // Tiny golden honeycomb crest over the ridge.
      box(.35, ridge + .26, -.06, .34, .34, .14, [244, 192, 52], CLS.CRYSTAL);
    }
  }
}

// Separate spinning sail wheel for Moulin des Saules (scale [1,1,1] so it stays circular).
export function windmillSailsMesh(sculpture) {
  return sculpture(({ limb }) => {
    const wood = [76, 44, 24], cloth = [250, 234, 198], trim = [156, 96, 48];
    limb([0, 0, -.12], [0, 0, .14], .22, .18, BRASS, CLS.METAL, 8);
    for (let i = 0; i < 4; i++) {
      const a = i * Math.PI / 2, ca = Math.cos(a), sa = Math.sin(a);
      limb([0, 0, 0], [ca * 1.62, sa * 1.62, 0], .085, .052, wood, CLS.WOOD, 4);
      // Framed lattice linen sail trailing each spar (stays clear of ground & doors).
      for (let k = 1; k <= 4; k++) {
        const r = .34 + k * .29, w = .28 + k * .05;
        const cx = ca * r - sa * (w * .52), cy = sa * r + ca * (w * .52);
        const col = k % 2 ? cloth : shade(cloth, .90);
        limb([cx - ca * .13, cy - sa * .13, .02], [cx + ca * .13, cy + sa * .13, .02], w * .52, w * .52, col, CLS.CLOTH, 4);
        limb([ca * r, sa * r, .05], [ca * r - sa * w, sa * r + ca * w, .05], .032, .032, trim, CLS.WOOD, 4);
      }
    }
  });
}

// ---------------------------------------------------------------------------
// Pillar 3: Living facade micro-details (ivy/vines, bunting, extra smoke/steam)
// ---------------------------------------------------------------------------
const BIOME_VINES = {
  frost: [[196, 226, 240], [228, 244, 255], CLS.CRYSTAL],
  peaks: [[112, 134, 118], [186, 196, 204], CLS.FOLIAGE],
  ash: [[224, 96, 36], [255, 168, 56], CLS.EMISSIVE],
  veil: [[102, 196, 218], [188, 224, 255], CLS.CRYSTAL],
  rust: [[194, 88, 42], [238, 158, 58], CLS.FOLIAGE],
  spore: [[74, 196, 178], [136, 255, 220], CLS.EMISSIVE],
  dunes: [[92, 158, 86], [244, 164, 88], CLS.FOLIAGE],
  gold: [[212, 168, 62], [255, 216, 112], CLS.FLOWER],
  coast: [[76, 148, 128], [238, 116, 98], CLS.FOLIAGE],
  reef: [[218, 96, 118], [108, 224, 212], CLS.FLOWER],
  quilt: [[182, 74, 112], [248, 212, 124], CLS.FLOWER],
  ink: [[98, 94, 168], [214, 196, 252], CLS.FLOWER],
};

// Climbing vines clinging tightly to the outer stone quoins (never obstructing doors).
function ivyMesh(sculpture, region, hash) {
  const [leaf, bloom, tag] = BIOME_VINES[region] || [LEAF, [242, 128, 146], CLS.FOLIAGE];
  return sculpture(({ box, limb }) => {
    limb([0, .06, 0], [.06, 2.38, .02], .05, .028, shade(leaf, .72), tag, 4);
    for (let i = 0; i < 8; i++) {
      const y = .32 + i * .26, side = i % 2 ? 1 : -1;
      const dx = side * (.12 + .18 * hash(i, region.length));
      box(dx, y, .05, .24 + .12 * hash(i, 3), .20, .14, shade(leaf, .82 + .34 * hash(i, 9)), tag);
      if (i % 3 === 1) box(dx + side * .06, y + .06, .11, .13, .12, .10, bloom, region === 'ash' || region === 'spore' ? CLS.EMISSIVE : CLS.FLOWER);
    }
  });
}

// Triangular pennant bunting anchored at local.y = 3.43 so MODEL_VS (uPlant > 2.5)
// waves only the free lower tips cleanly in the breeze.
function buntingMesh(sculpture, c1, c2, span) {
  return sculpture(({ limb, tri }) => {
    const n = Math.max(4, Math.round(span / .58));
    limb([-span / 2, 3.43, 0], [span / 2, 3.43, 0], .022, .022, [82, 62, 46], CLS.WOOD, 4);
    for (let i = 0; i < n; i++) {
      const x0 = -span / 2 + i * span / n + .04;
      const x1 = x0 + span / n - .08;
      const xm = (x0 + x1) / 2;
      const sag = .22 * Math.sin(Math.PI * (i + .5) / n);
      const col = i % 3 === 0 ? c1 : i % 3 === 1 ? c2 : LINEN;
      tri([x0, 3.43 - sag * .4, .02], [x1, 3.43 - sag * .4, .02], [xm, 2.92 - sag, .05], col, CLS.CLOTH);
    }
  });
}

export function facadeVines(out, area, library, sculpture, hash, heightGain = 1.4) {
  const region = area.region || 'valombre';
  const key = 'vine:' + region;
  if (!library.get(key)) library.models.set(key, ivyMesh(sculpture, region, hash));
  for (const h of area.houseLabels || []) {
    const slug = h.court?.slug || '';
    const extraLush = ['verger', 'ruches', 'refuge'].includes(slug) || h.label === 'HERBES';
    out.push({ model: 'block', detail: key, x: h.x + .06, y: 0, z: h.y + 2.69, scale: [1, extraLush ? 1.15 : .92, 1], yaw: 0, plant: 2, sway: .035, radius: 4 });
    if (extraLush || hash(h.x, h.y, 17) < .7)
      out.push({ model: 'block', detail: key, x: h.x + 7.94, y: 0, z: h.y + (h.label === 'ARCHIVES' ? 2.58 : 2.34), scale: [-1, .88, 1], yaw: 0, plant: 2, sway: .035, radius: 4 });
    // Secondary vine tucked by the center joint on lush guild houses.
    if (extraLush)
      out.push({ model: 'block', detail: key, x: h.x + 4.02, y: .12 * heightGain, z: h.y + 2.67, scale: [.82, .72, .82], yaw: 0, plant: 2, sway: .03, radius: 4 });
  }
}

function hubUrn(sculpture) {
  return sculpture(({ box, limb }) => {
    limb([0, 0, 0], [0, .26, 0], .34, .28, [178, 170, 154], CLS.STONE, 8);
    limb([0, .26, 0], [0, .72, 0], .24, .38, [194, 184, 166], CLS.STONE, 8);
    limb([0, .68, 0], [0, .76, 0], .42, .42, [158, 148, 134], CLS.STONE, 8);
    for (let i = 0; i < 4; i++) {
      const a = i * Math.PI / 2 + .4;
      limb([Math.cos(a) * .16, .74, Math.sin(a) * .16], [Math.cos(a) * .28, 1.06, Math.sin(a) * .28], .10, .03, LEAF, CLS.GRASS, 4);
      box(Math.cos(a) * .24, 1.08, Math.sin(a) * .24, .14, .12, .14, i % 2 ? [246, 128, 108] : BRASS, CLS.FLOWER);
    }
  });
}

function hubBollard(sculpture) {
  return sculpture(({ box, limb }) => {
    limb([0, 0, 0], [0, .58, 0], .24, .19, [166, 158, 144], CLS.STONE, 6);
    limb([0, .58, 0], [0, .76, 0], .23, .08, [196, 188, 172], CLS.STONE, 6);
    box(0, .54, 0, .42, .06, .42, [74, 72, 82], CLS.METAL);
  });
}

export function workshopExtras(out, area, library, sculpture) {
  const moulin = (area.houseLabels || []).find(h => h.court?.slug === 'moulin');
  if (moulin) {
    if (!library.get('craft-sail:moulin')) library.models.set('craft-sail:moulin', windmillSailsMesh(sculpture));
    out.push({
      model: 'block', detail: 'craft-sail:moulin',
      x: moulin.x + 6.45, y: 3.38 * 1.4, z: moulin.y + 1.45 + 1.68,
      scale: [1, 1, 1], yaw: 0, spinZ: .55, radius: 5,
    });
  }
  // Overhead market bunting strung across Clairval's historic & craft squares.
  // Prefix 'town-bunt:' keeps existing visual-life.test.mjs count of 'town:' flags at 12.
  const buntKey = 'town-bunt:garland';
  if (!library.get(buntKey)) library.models.set(buntKey, buntingMesh(sculpture, [196, 56, 42], [44, 128, 168], 5.9));
  for (const [x, z, yaw] of [[22.5, 16.44, 0], [57.0, 12.46, 0], [29.8, 42.2, 0], [82.0, 42.2, 0]])
    out.push({ model: 'block', detail: buntKey, x, y: .12, z, scale: [1, 1, 1], yaw, plant: 3, sway: .14, radius: 5 });

  // Hub forecourt urns & stone bollards (prefix 'hub-trim:' keeps 'town:' untouched).
  const urnKey = 'hub-trim:urn', bolKey = 'hub-trim:bollard';
  if (!library.get(urnKey)) library.models.set(urnKey, hubUrn(sculpture));
  if (!library.get(bolKey)) library.models.set(bolKey, hubBollard(sculpture));
  const blocked = area.blocked, entities = area.entities || [], doors = area.doors || [];
  const freeSpot = (x, z) => {
    const ix = Math.floor(x), iz = Math.floor(z);
    if (blocked[iz]?.[ix] !== false) return false;
    if (doors.some(d => Math.hypot(d.x + .5 - x, d.y + .5 - z) < 1.6)) return false;
    if (entities.some(e => Math.hypot(e.x + .5 - x, e.y + .5 - z) < 1.6)) return false;
    return true;
  };
  for (const [x, z] of [[39.1, 9.6], [48.7, 9.6], [28.4, 12.4], [34.6, 12.4], [26.6, 41.2], [34.2, 41.2], [52.2, 12.2]]) {
    if (freeSpot(x, z)) out.push({ model: 'block', detail: urnKey, x, y: 0, z, scale: [1, 1, 1], yaw: 0, radius: 2.6 });
  }
  for (const [x, z] of [[40.5, 11.4], [47.5, 11.4], [20.4, 11.4], [10.8, 11.4]]) {
    if (freeSpot(x, z)) out.push({ model: 'block', detail: bolKey, x, y: 0, z, scale: [1, 1, 1], yaw: 0, radius: 2.4 });
  }
}

// Secondary smoke / ember / steam plumes on Clairval's active guild workshops.
// Original mapped emitters remain first in the returned array so smoke[0] tests hold.
export function workshopEmitters(emitters, statics) {
  const extras = [];
  for (const o of statics) {
    if (!o.detail || !o.detail.endsWith('0')) continue;
    if (o.detail.includes(':fours')) {
      extras.push({ type: 'smoke', x: o.x - 1.58, y: 2.04 * 1.4, z: o.z + .58 });
      extras.push({ type: 'ember', x: o.x - 1.58, y: 1.15, z: o.z + 1.12 });
    } else if (o.detail.includes(':FORGE') || o.detail.includes(':forge')) {
      extras.push({ type: 'ember', x: o.x - 1.12, y: 1.25, z: o.z + 1.42 });
    } else if (o.detail.includes(':cloches')) {
      extras.push({ type: 'ember', x: o.x - 1.12, y: 1.30, z: o.z + 1.42 });
      extras.push({ type: 'smoke', x: o.x + .9, y: (o.stack || 7) + .2, z: o.z - .4 });
    } else if (o.detail.includes(':teintures')) {
      extras.push({ type: 'smoke', x: o.x - 1.30, y: 1.18, z: o.z + 1.58 });
    }
  }
  return extras.length ? [...emitters, ...extras] : emitters;
}

// ---------------------------------------------------------------------------
// Pillar 1: Rich regional town square dressing across all 33 .town maps
// ---------------------------------------------------------------------------
function regBanner(sculpture, style) {
  return sculpture(({ box, limb, quad, tri }) => {
    limb([0, 0, 0], [0, .38, 0], .19, .14, style.stone, CLS.STONE, 6);
    limb([0, .34, 0], [0, 3.80, 0], .075, .055, style.timber, CLS.WOOD, 6);
    limb([-.06, 3.45, 0], [1.06, 3.45, 0], .055, .042, style.iron, CLS.METAL, 5);
    limb([1.04, 3.45, 0], [1.18, 3.45, 0], .075, .016, BRASS, CLS.METAL, 5);
    limb([0, 3.76, 0], [0, 4.14, 0], .13, .014, BRASS, CLS.METAL, 6);
    const pin = (x, y) => [x, y, .04 + .065 * Math.sin(x * 11)];
    for (let i = 0; i < 6; i++) {
      const a = .08 + i * .15, b = a + .15;
      const col = i === 0 || i === 5 ? BRASS : i % 2 ? style.shutter : style.roof;
      const hem = x => 1.72 + .64 * Math.abs(x - .52);
      quad(pin(a, 3.43), pin(b, 3.43), pin(b, 2.50), pin(a, 2.50), col, CLS.CLOTH);
      quad(pin(a, 2.50), pin(b, 2.50), pin(b, hem(b)), pin(a, hem(a)), col, CLS.CLOTH);
      quad(pin(a, hem(a)), pin(b, hem(b)), pin(b, hem(b) - .08), pin(a, hem(a) - .08), BRASS, CLS.CLOTH);
    }
    for (const s of [-1, 1]) tri([.52, 3.16, .14], [.52 + s * .22, 2.72, .14], [.52, 2.40, .14], LINEN, CLS.CLOTH);
  });
}

function regLantern(sculpture, style) {
  return sculpture(({ limb }) => {
    // Stepped octagonal stone plinth + tapered fluted iron column.
    limb([0, 0, 0], [0, .24, 0], .38, .32, style.stone, CLS.STONE, 8);
    limb([0, .22, 0], [0, .50, 0], .28, .20, shade(style.stone, 1.12), CLS.STONE, 8);
    limb([0, .46, 0], [0, 2.34, 0], .13, .085, style.iron, CLS.METAL, 8);
    limb([0, 1.32, 0], [0, 1.44, 0], .15, .15, BRASS, CLS.METAL, 8);
    // Curved scroll gooseneck arm arching gracefully over the street.
    limb([0, 2.32, 0], [.22, 2.68, 0], .065, .055, style.iron, CLS.METAL, 6);
    limb([.22, 2.68, 0], [.54, 2.70, 0], .055, .05, style.iron, CLS.METAL, 6);
    limb([.54, 2.70, 0], [.56, 2.40, 0], .05, .04, style.iron, CLS.METAL, 6);
    limb([0, 1.88, 0], [.36, 2.54, 0], .042, .036, style.iron, CLS.METAL, 5);
    // Larger suspended hexagonal glowing lantern clearly visible from 50° camera.
    limb([.56, 1.76, 0], [.56, 2.28, 0], .24, .28, style.glass, CLS.EMISSIVE, 6);
    limb([.56, 1.68, 0], [.56, 1.78, 0], .18, .28, style.iron, CLS.METAL, 6);
    limb([.56, 2.28, 0], [.56, 2.40, 0], .31, .14, style.iron, CLS.METAL, 6);
    limb([.56, 2.38, 0], [.56, 2.62, 0], .10, .02, BRASS, CLS.METAL, 5);
  });
}

function regBooth(sculpture, style, dye) {
  const stripe = shade(dye ? style.roof : style.shutter, .86);
  return sculpture(({ box, limb, quad, tri }) => {
    for (const side of [-1, 1]) {
      limb([side * 1.18, 0, 0], [side * 1.18, 2.42, 0], .095, .062, style.timber, CLS.WOOD, 6);
      limb([side * 1.18, 2.38, 0], [side * 1.18, 2.62, 0], .11, .025, BRASS, CLS.METAL, 6);
      limb([side * 1.18, 1.72, 0], [side * 1.18, 2.18, .44], .05, .045, style.trim, CLS.WOOD, 4);
    }
    // Timber counter with recessed front apron & rounded wares.
    box(0, .38, 0, 2.52, .72, .76, style.timber, CLS.WOOD);
    box(0, .77, 0, 2.68, .09, .88, style.trim, CLS.WOOD);
    limb([-1.18, 1.44, .38], [-1.18, 1.74, .38], .14, .16, style.glass, CLS.EMISSIVE, 6);
    limb([-1.18, 1.72, .38], [-1.18, 1.88, .38], .20, .05, style.iron, CLS.METAL, 6);
    // Curved bell-cast scalloped market canopy!
    for (let i = 0; i < 8; i++) {
      const x0 = i * .35 - 1.40, x1 = x0 + .35, xm = (x0 + x1) / 2, c = i % 2 ? LINEN : stripe;
      for (const s of [-1, 1]) {
        quad([x0, 2.52, 0], [x1, 2.52, 0], [x1, 2.26, s * .38], [x0, 2.26, s * .38], shade(c, .94), CLS.CLOTH);
        quad([x0, 2.26, s * .38], [x1, 2.26, s * .38], [x1, 2.08, s * .74], [x0, 2.08, s * .74], c, CLS.CLOTH);
      }
      tri([x0, 2.08, .74], [x1, 2.08, .74], [xm, 1.86, .76], c, CLS.CLOTH);
      // Round wicker baskets & terracotta jars on the counter (no harsh cubes).
      const ware = i % 3 === 0 ? style.roof : i % 3 === 1 ? style.shutter : BRASS;
      if (i % 2 === 0) {
        limb([xm, .82, .12], [xm, .98, .12], .13, .16, style.trim, CLS.WOOD, 7);
        limb([xm, .96, .12], [xm, 1.06, .12], .14, .09, ware, CLS.FLOWER, 7);
      } else {
        limb([xm, .82, .10], [xm, 1.02, .10], .10, .14, ware, CLS.STONE, 7);
        limb([xm, 1.00, .10], [xm, 1.12, .10], .08, .05, shade(ware, 1.18), CLS.STONE, 6);
      }
    }
  });
}

function regFountain(sculpture, style) {
  return sculpture(({ limb, quad }) => {
    const drum = (a, b, r, s, c, tag = CLS.STONE) => limb([0, a, 0], [0, b, 0], r, s, c, tag, 10);
    drum(0, .18, 1.18, 1.10, style.stone);
    drum(.18, .50, 1.02, 1.08, shade(style.stone, 1.10));
    drum(.45, .51, .94, .94, style.glass, CLS.CRYSTAL);
    // Curved carved stone coping ring around the lower basin.
    for (let i = 0; i < 10; i++) {
      const a0 = i * TAU / 10, a1 = (i + .94) * TAU / 10;
      const p = (a, r, y) => [r * Math.sin(a), y, r * Math.cos(a)];
      quad(p(a0, 1.02, .44), p(a1, 1.02, .44), p(a1, 1.12, .64), p(a0, 1.12, .64), i % 2 ? style.stone : style.plaster, CLS.STONE);
    }
    // Sculpted fluted central pedestal & twin cascading water bowls.
    drum(.50, 1.24, .32, .20, shade(style.stone, .94));
    drum(1.20, 1.48, .22, .56, style.plaster, CLS.STONE);
    drum(1.46, 1.54, .50, .50, style.glass, CLS.CRYSTAL);
    drum(1.52, 1.88, .18, .10, shade(style.stone, 1.08));
    drum(1.86, 2.02, .09, .24, BRASS, CLS.METAL);
    limb([0, 2.00, 0], [0, 2.28, 0], .16, .06, style.glass, CLS.EMISSIVE, 8);
    // Soft water arcs spilling from the upper bowl into the basin.
    for (let i = 0; i < 4; i++) {
      const a = i * Math.PI / 2 + .4;
      limb([Math.cos(a) * .46, 1.48, Math.sin(a) * .46], [Math.cos(a) * .72, .52, Math.sin(a) * .72], .045, .065, style.glass, CLS.CRYSTAL, 5);
    }
  });
}

function regCrates(sculpture, style) {
  return sculpture(({ box, limb }) => {
    box(-.38, .34, 0, .64, .64, .60, style.timber, CLS.WOOD);
    box(-.38, .66, 0, .70, .07, .64, style.trim, CLS.WOOD);
    // Rounded iron-hooped barrel & terracotta amphora beside the crate.
    limb([.34, 0, 0], [.34, .44, 0], .26, .34, style.trim, CLS.WOOD, 8);
    limb([.34, .44, 0], [.34, .90, 0], .34, .26, style.trim, CLS.WOOD, 8);
    for (const h of [.16, .68]) limb([.34, h, 0], [.34, h + .06, 0], .32, .32, style.iron, CLS.METAL, 8);
    limb([-.06, 0, .42], [-.06, .38, .42], .14, .22, style.roof, CLS.STONE, 7);
    limb([-.06, .36, .42], [-.06, .58, .42], .20, .09, shade(style.roof, 1.12), CLS.STONE, 7);
  });
}

function regBench(sculpture, style) {
  return sculpture(({ box, limb }) => {
    // Rounded timber plank seat, scrolled stone ends & slightly reclined backrest.
    box(0, .42, 0, 1.72, .11, .46, style.trim, CLS.WOOD);
    for (const s of [-1, 1]) {
      limb([s * .68, 0, 0], [s * .68, .44, 0], .18, .13, style.stone, CLS.STONE, 6);
      limb([s * .78, .44, .18], [s * .78, .62, -.16], .055, .05, style.timber, CLS.WOOD, 4);
    }
    limb([-.82, .72, -.20], [.82, .72, -.20], .085, .085, style.timber, CLS.WOOD, 5);
    limb([-.82, .88, -.26], [.82, .88, -.26], .085, .085, style.trim, CLS.WOOD, 5);
  });
}

export function dressRegionalTown(statics, lights, area, library, style, sculpture, hash) {
  const isTown = area.id?.endsWith('.town'), isHamlet = area.id?.endsWith('.hamlet');
  if ((!isTown && !isHamlet) || area.plain || !style) return;
  const r = area.region;
  const blocked = area.blocked, h = blocked.length, w = blocked[0].length;
  const reserved = [
    ...(area.doors || []).map(p => [p.x + .5, p.y + .5, 1.9]),
    ...(area.entities || []).map(p => [p.x + .5, p.y + .5, p.type === 'portal' ? 2.6 : 1.9]),
    ...(area.folk || []).map(p => [p.x + .5, p.y + .5, 1.8]),
    ...(area.flora || []).filter(p => p.model).map(p => [p.x, p.z, 2.2]),
  ];
  const placed = [];
  const clear = (x, z, pad = 1.0) => {
    const ix = Math.floor(x), iz = Math.floor(z);
    if (ix < 2 || iz < 2 || ix >= w - 2 || iz >= h - 2) return false;
    for (let dy = -Math.floor(pad); dy <= Math.floor(pad); dy++)
      for (let dx = -Math.floor(pad); dx <= Math.floor(pad); dx++)
        if (blocked[iz + dy]?.[ix + dx]) return false;
    if (reserved.some(([rx, rz, d]) => Math.hypot(rx - x, rz - z) < d + pad * .4)) return false;
    if (placed.some(([px, pz, d]) => Math.hypot(px - x, pz - z) < d + pad)) return false;
    return true;
  };
  const ensure = (key, build) => {
    if (!library.get(key)) library.models.set(key, build());
    return key;
  };
  const add = (key, build, x, z, radius = 3.2, extra = {}, pad = .8) => {
    const detail = ensure(key, build);
    placed.push([x, z, pad]);
    statics.push({ model: 'block', detail, x, y: 0, z, scale: [1, 1, 1], yaw: 0, radius, ...extra });
  };

  // Facade climbing vines on every regional town or hamlet building.
  facadeVines(statics, area, library, sculpture, hash);

  if (isHamlet) {
    const bKey = 'reg-ham:banner:' + r;
    const lKey = 'reg-ham:lantern:' + r;
    const cKey = 'reg-ham:crates:' + r;
    const sKey = 'reg-ham:bench:' + r;
    const fKey = 'reg-ham:fountain:' + r;
    const gKey = 'reg-ham:bunting:' + r;
    let lamps = 0, wellPlaced = false, buntingPlaced = 0;
    for (const lot of area.houseLabels || []) {
      // Flank each hamlet house with crates/barrels, lanterns and banners (never on doors).
      for (const [cx, cz] of [[lot.x - 1.1, lot.y + 1.8], [lot.x + 9.1, lot.y + 1.8]]) {
        if (clear(cx, cz, .4)) add(cKey, () => regCrates(sculpture, style), cx, cz, 2.8, {}, .5);
      }
      if (lamps < 4 && clear(lot.x - .8, lot.y + 3.6, .45)) {
        add(lKey, () => regLantern(sculpture, style), lot.x - .8, lot.y + 3.6, 3.2, { yaw: 0 }, .55);
        lights.push({ x: lot.x - .8, y: 2.3, z: lot.y + 3.6, color: style.glass.map(v => v / 255 * 1.35), radius: 4.4, flicker: true });
        lamps++;
      } else if (clear(lot.x + 8.8, lot.y + 3.6, .4)) {
        add(bKey, () => regBanner(sculpture, style), lot.x + 8.8, lot.y + 3.6, 3.5, { plant: 3, sway: .2, yaw: 0 }, .55);
      }
      if (buntingPlaced < 2 && lot.label === 'LOGIS') {
        statics.push({ model: 'block', detail: ensure(gKey, () => buntingMesh(sculpture, style.roof, style.shutter, 6.2)), x: lot.x + 4.0, y: .25, z: lot.y + 3.8, scale: [1, 1, 1], yaw: 0, plant: 3, sway: .14, radius: 5 });
        buntingPlaced++;
      }
      // Keep the central walkway directly south of each house clear for the hero and crossings.
      const groundAt = (x, z) => area.colors?.[Math.floor(z)]?.[Math.floor(x)] || '';
      const offRoad = (x, z) => !['path', 'cobble', 'flagstone', 'thread', 'wood'].includes(groundAt(x, z));
      for (const [bx, bz] of [[lot.x - 1.6, lot.y + 5.6], [lot.x + 9.6, lot.y + 5.6]]) {
        if (offRoad(bx, bz) && clear(bx, bz, .55)) {
          add(sKey, () => regBench(sculpture, style), bx, bz, 2.8, {}, .65);
          break;
        }
      }
      if (!wellPlaced) {
        for (const [fx, fz] of [[lot.x + 12.2, lot.y + 6.4], [lot.x - 4.2, lot.y + 6.4], [lot.x + 12.2, lot.y + 2.4], [lot.x - 4.2, lot.y + 2.4]]) {
          if (offRoad(fx, fz) && clear(fx, fz, 1.1)) {
            add(fKey, () => regFountain(sculpture, style), fx, fz, 4.0, {}, 1.25);
            lights.push({ x: fx, y: 2.1, z: fz, color: style.glass.map(v => v / 255 * 1.2), radius: 4.0 });
            wellPlaced = true;
            break;
          }
        }
      }
    }
    return;
  }

  // 1. Pair of guild banners flanking the north rift road and building corners.
  const bKey = 'reg-town:banner:' + r;
  for (const [x, z, yaw] of [[27.4, 5.8, Math.PI], [34.2, 5.8, 0], [6.8, 9.6, Math.PI], [17.2, 9.6, 0], [43.8, 9.6, Math.PI], [54.2, 9.6, 0]]) {
    if (clear(x, z, .4)) add(bKey, () => regBanner(sculpture, style), x, z, 3.5, { plant: 3, sway: .2, yaw }, .5);
  }

  // 2. Overhead festive bunting flanking both building approaches (high above door canopies).
  const gKey = 'reg-town:bunting:' + r;
  for (const x of [12.5, 49.5])
    statics.push({ model: 'block', detail: ensure(gKey, () => buntingMesh(sculpture, style.roof, style.shutter, 6.2)), x, y: .25, z: 9.8, scale: [1, 1, 1], yaw: 0, plant: 3, sway: .14, radius: 5 });

  // 3. Up to 2 striped regional market booths off the main street (beside ATELIER/AUBERGE).
  let booths = 0;
  for (const [x, z] of [[20.2, 8.2], [41.2, 8.2], [19.8, 17.2], [41.6, 17.2]]) {
    if (booths >= 2) break;
    if (clear(x, z, 1.1)) {
      const dye = booths;
      add('reg-town:booth:' + r + ':' + dye, () => regBooth(sculpture, style, dye), x, z, 3.8, {}, 1.3);
      lights.push({ x: x - 1.1, y: 1.8, z: z + .6, color: [1.3, .85, .42], radius: 4.0, flicker: true });
      booths++;
    }
  }

  // 4. Boulevard wrought-iron lanterns set back off the main avenue corners.
  const lKey = 'reg-town:lantern:' + r;
  let lamps = 0;
  for (const [x, z, yaw] of [[21.8, 11.4, 0], [40.2, 11.4, Math.PI], [21.8, 16.6, 0], [40.2, 16.6, Math.PI], [17.4, 11.4, 0], [43.6, 11.4, Math.PI]]) {
    if (lamps >= 4) break;
    if (clear(x, z, .45)) {
      add(lKey, () => regLantern(sculpture, style), x, z, 3.2, { yaw }, .5);
      lights.push({ x, y: 2.3, z, color: style.glass.map(v => v / 255 * 1.5), radius: 4.6, flicker: true });
      lamps++;
    }
  }

  // 5. Regional square fountain positioned clearly beside the central crossing.
  for (const [x, z] of [[26.2, 16.2], [36.8, 16.2], [24.8, 18.8], [38.2, 18.8]]) {
    if (clear(x, z, 1.0)) {
      add('reg-town:fountain:' + r, () => regFountain(sculpture, style), x, z, 4.0, {}, 1.2);
      lights.push({ x, y: 2.1, z, color: style.glass.map(v => v / 255 * 1.25), radius: 4.2 });
      break;
    }
  }

  // 6. Regional benches and barrel/crate clusters tucked neatly at the plaza edges.
  for (const [x, z] of [[6.6, 7.6], [17.4, 7.6], [43.6, 7.6], [54.4, 7.6]]) {
    if (clear(x, z, .4)) add('reg-town:crates:' + r, () => regCrates(sculpture, style), x, z, 2.8, {}, .5);
  }
  for (const [x, z] of [[19.2, 11.6], [43.2, 11.6], [24.0, 17.6], [38.0, 17.6]]) {
    if (clear(x, z, .5)) add('reg-town:bench:' + r, () => regBench(sculpture, style), x, z, 2.8, {}, .6);
  }
}
