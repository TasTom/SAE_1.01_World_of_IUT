// Scenery only. All positions are tied to the rock face, never to the camera.
import { CLS } from './materials.mjs';

const gems = {
  wild: [0.44, 0.94, 0.62], spore: [0.16, 0.96, 1], ink: [0.52, 0.62, 1],
  moor: [1, 0.52, 0.16], reef: [0.22, 0.94, 0.92], bone: [1, 0.71, 0.36],
  quilt: [1, 0.47, 0.72], mimic: [0.88, 0.72, 0.42], quai: [0.42, 0.78, 0.94],
  murmure: [0.86, 0.62, 0.96], accord: [0.95, 0.80, 0.48], coque: [0.38, 0.82, 0.88],
  seuil: [0.96, 0.64, 0.34], craie: [0.82, 0.90, 0.98], franc: [1.0, 0.62, 0.74],
  appel: [0.76, 0.68, 1.0],
};
const tone = (rgb, gain) => [...rgb.map(v => Math.min(1, v * gain)), 1];
const blend = (a, b, k) => a.map((v, i) => Math.min(1, v * (1 - k) + b[i] * k));
const rocks = ['rockA', 'rockB', 'rockC'];
const reliefs = {
  spore(put, roll, sign, high) {
    // Attached shelves, not the freestanding blue/violet switches.
    for (let i = 0; i < 4; i++) {
      const x = sign * [0, -0.49, 0.42, -0.24][i];
      const y = 0.23 + high * [0.06, 0.28, 0.45, 0.68][i];
      const w = [0.88, 1.28, 1.54, 1.04][i] * (0.86 + roll(65 + i) * 0.27);
      put('cap', x, y, 0.62, [w, 0.21, w * 0.82], [0.57, 1, 0.77, 1], CLS.CRYSTAL);
      put('cap', x, y + 0.064, 0.61, [w * 0.96, w * 0.29, w * 0.8], [0.85, 0.31, 0.64, 1], CLS.CRYSTAL);
      if (i < 2) {
        put('crystal', x + sign * 0.14, y - 0.12, 0.78, [0.11, 0.22, 0.11], [0.36, 1, 0.94, 1], CLS.CRYSTAL);
      }
    }
  },
  bone(put, roll, sign, high) {
    for (let i = 0; i < 3; i++) {
      const h = Math.max(2.65, high) * (1.09 - i * 0.19);
      const x = sign * (i * 0.72 - 0.82);
      put('rib', x, 0.02, 0.88, [h * 0.59, h, 2.2],
        tone([1, 0.94, 0.76], 1 - i * 0.07), CLS.CRYSTAL, sign < 0 ? Math.PI : 0);
      put('stoneB', x, 0, 0.8, [0.51, 0.38, 0.55], [0.7, 0.51, 0.32, 1], CLS.STONE, roll(68 + i));
    }
    put('stoneA', -sign * 0.2, 0, 0.94, [0.34, 0.22, 0.3], [0.92, 0.84, 0.66, 1], CLS.STONE, roll(74) * 3);
  },
  reef(put, roll, sign, high) {
    put('coral', 0, 0.17, 0.65, [1.92, high * 0.85, 1.06], [1, 0.29, 0.27, 1], CLS.CRYSTAL, roll(69) * 6);
    put('coral', sign * 0.68, 0.04, 0.76, [1.13, 1.02, 0.86], [1, 0.6, 0.29, 1], CLS.CRYSTAL, roll(70) * 6);
    put('conch', -sign * 0.6, 0.1, 0.88, [0.66, 0.52, 0.57], [1, 0.84, 0.67, 1], CLS.STONE, roll(71));
    put('cap', -sign * 0.25, high * 0.52, 0.66, [0.92, 0.16, 0.62], [0.3, 0.88, 0.86, 1], CLS.CRYSTAL);
  },
  wild(put, roll, sign, high) {
    for (let i = -1; i <= 1; i++) {
      const h = high * (i ? 0.61 : 1.1);
      const k = i || sign;
      const root = put('rib', i * 0.16, h, 0.55, [1.48, h, 2.3],
        tone([0.77, 0.44, 0.21], 0.82 + 0.15 * i), CLS.WOOD);
      root.turn = [k, 0, 0, 0.1, -1, 0.13, 0, 0, -k];
      put('cap', i * 0.55, h * 0.86, 0.46, [1.3, 0.55 + roll(72 + i) * 0.33, 1.18],
        [0.38, 0.74, 0.26, 1], CLS.FOLIAGE);
    }
    put('cap', sign * 0.18, 0.26, 0.78, [0.76, 0.18, 0.62], [0.46, 0.92, 0.58, 1], CLS.CRYSTAL);
  },
  moor(put, roll, sign, high) {
    put('rockB', -sign * 0.36, 0.04, 0.68, [1.1, high * 0.74, 0.78], [0.24, 0.19, 0.18, 1], CLS.STONE, roll(66));
    put('crystal', sign * 0.28, 0.12, 0.74, [0.26, 0.64 + roll(67) * 0.34, 0.26], [1, 0.48, 0.14, 1], CLS.CRYSTAL);
    put('crystal', -sign * 0.08, high * 0.44, 0.7, [0.18, 0.42, 0.18], [1, 0.72, 0.26, 1], CLS.CRYSTAL);
  },
  ink(put, roll, sign, high) {
    for (let i = 0; i < 2; i++) {
      const h = Math.max(2.1, high) * (1 - i * 0.22);
      const q = put('rib', sign * (i * 0.56 - 0.24), 0.08, 0.78, [0.72, h, 1.15],
        tone([0.2, 0.22, 0.44], 0.9 + i * 0.22), CLS.STONE, sign < 0 ? Math.PI : 0);
      q.turn = [1, 0, 0, sign * 0.14 * (i ? -1 : 1), 1, 0, 0, 0, 1];
    }
    put('crystal', sign * 0.22, 0.24, 0.88, [0.2, 0.66, 0.2], [0.56, 0.68, 1, 1], CLS.CRYSTAL);
  },
  quilt(put, roll, sign, high) {
    for (let i = 0; i < 3; i++) {
      const y = 0.24 + i * (high * 0.26);
      put('block', 0, y, 0.62, [1.58 - i * 0.2, 0.28, 0.26],
        i % 2 ? [0.76, 0.38, 0.58, 1] : [0.92, 0.78, 0.84, 1], CLS.SOIL);
    }
    put('block', sign * 0.32, high * 0.56, 0.78, [0.68, 0.09, 0.09], [0.98, 0.94, 0.86, 1], CLS.SNOW, 0.72);
    put('block', sign * 0.32, high * 0.56, 0.78, [0.68, 0.09, 0.09], [0.98, 0.94, 0.86, 1], CLS.SNOW, -0.72);
  },
  coque(put, roll, sign, high) {
    put('rib', -sign * 0.2, 0.05, 0.78, [1.05, Math.min(2.6, high * 0.92), 1.4], [0.46, 0.66, 0.68, 1], CLS.STONE, sign < 0 ? Math.PI : 0);
    put('conch', sign * 0.42, 0.06, 0.86, [0.56, 0.44, 0.5], [0.78, 0.9, 0.9, 1], CLS.STONE, roll(70));
    put('cap', 0, high * 0.48, 0.68, [0.94, 0.14, 0.58], [0.36, 0.84, 0.9, 1], CLS.CRYSTAL);
  },
  quai(put, roll, sign, high) {
    put('pillar', sign * 0.45, 0, 0.74, [0.32, Math.min(2.2, high * 0.85), 0.32], [0.46, 0.36, 0.28, 1], CLS.WOOD);
    put('block', sign * 0.25, Math.min(1.8, high * 0.72), 0.8, [0.74, 0.12, 0.16], [0.54, 0.42, 0.32, 1], CLS.WOOD);
    put('crystal', sign * 0.08, Math.min(1.52, high * 0.58), 0.86, [0.22, 0.32, 0.22], [0.48, 0.82, 0.96, 1], CLS.CRYSTAL);
  },
  appel(put, roll, sign, high) {
    put('pillar', 0, 0, 0.68, [0.42, Math.min(2.4, high * 0.88), 0.32], [0.36, 0.32, 0.42, 1], CLS.STONE);
    put('cap', 0, Math.min(1.35, high * 0.55), 0.84, [0.58, 0.52, 0.54], [0.82, 0.72, 0.44, 1], CLS.METAL);
    put('crystal', 0, Math.min(1.22, high * 0.48), 0.9, [0.18, 0.28, 0.18], [0.78, 0.7, 1, 1], CLS.CRYSTAL);
  },
  franc(put, roll, sign, high) {
    for (let i = 0; i < 3; i++) {
      const y = 0.2 + i * (high * 0.25);
      put('cap', sign * (i - 1) * 0.36, y, 0.68, [0.78 + roll(65 + i) * 0.22, 0.18, 0.62],
        i % 2 ? [1, 0.74, 0.84, 1] : [0.96, 0.92, 0.96, 1], CLS.CRYSTAL);
    }
  },
  craie(put, roll, sign, high) {
    for (let i = 0; i < 3; i++) {
      const y = 0.22 + i * (high * 0.26);
      put('rockC', sign * (i - 1) * 0.3, y, 0.62, [1.24 - i * 0.14, 0.22, 0.64],
        tone([0.9, 0.93, 0.96], 0.92 + i * 0.05), CLS.STONE, roll(66 + i) * 0.5);
    }
  },
  mimic(put, roll, sign, high) {
    put('block', 0, 0, 0.66, [0.82, Math.min(2.1, high * 0.78), 0.22], [0.5, 0.36, 0.22, 1], CLS.WOOD);
    put('block', 0, Math.min(1.05, high * 0.42), 0.78, [0.52, 0.32, 0.12], [0.88, 0.72, 0.42, 1], CLS.METAL);
    put('rockA', sign * 0.52, 0, 0.8, [0.34, 0.24, 0.3], [0.64, 0.56, 0.46, 1], CLS.STONE);
  },
  murmure(put, roll, sign, high) {
    put('pillar', -sign * 0.3, 0, 0.66, [0.28, Math.min(2.2, high * 0.84), 0.28], [0.76, 0.68, 0.86, 1], CLS.STONE);
    put('cap', -sign * 0.3, Math.min(1.4, high * 0.58), 0.74, [0.62, 0.16, 0.56], [0.88, 0.66, 0.98, 1], CLS.CRYSTAL);
    put('stoneB', sign * 0.34, 0.02, 0.8, [0.46, 0.36, 0.42], [0.78, 0.74, 0.86, 1], CLS.STONE, roll(69));
  },
  accord(put, roll, sign, high) {
    put('block', 0, 0.02, 0.68, [1.26, 0.18, 0.42], [0.56, 0.42, 0.26, 1], CLS.WOOD);
    put('block', 0, Math.min(1.18, high * 0.46), 0.68, [1.14, 0.14, 0.36], [0.56, 0.42, 0.26, 1], CLS.WOOD);
    put('crystal', sign * 0.24, Math.min(1.3, high * 0.52), 0.78, [0.16, 0.3, 0.16], [0.98, 0.84, 0.48, 1], CLS.CRYSTAL);
  },
  seuil(put, roll, sign, high) {
    put('block', sign * 0.42, 0, 0.68, [0.28, Math.min(2.2, high * 0.82), 0.26], [0.52, 0.36, 0.24, 1], CLS.WOOD);
    put('block', -sign * 0.42, 0, 0.68, [0.28, Math.min(2.2, high * 0.82), 0.26], [0.52, 0.36, 0.24, 1], CLS.WOOD);
    put('block', 0, Math.min(1.5, high * 0.62), 0.74, [1.12, 0.16, 0.24], [0.88, 0.62, 0.34, 1], CLS.METAL);
  },
};

export function caveWall({ area, place, lights, open, hash, noise, salt, palette }) {
  const ore = gems[area.region] || palette.crystal.map(v => v / 255);
  const rock = palette.rock.map((v, c) => v / 315 + [0.035, 0.045, 0.085][c]);
  const deposits = new Set();
  const relief = reliefs[area.region];
  const ornaments = new Set();
  return (x, z) => {
    const roll = i => hash(x, z, salt + i);
    const facing = open(x, z + 1);
    // A narrow partition must stay low even when visible from both sides.
    const low = open(x, z - 1) || open(x - 1, z - 1) || open(x + 1, z - 1);
    const dx = Number(open(x + 1, z)) - Number(open(x - 1, z));
    const ridge = noise(x * 0.24, z * 0.28, salt + 54);
    const height = low ? 0.28 + roll(5) * 0.16 :
      (facing ? 1.16 : 0.68) + ridge * (facing ? 2.1 : 1.1) + roll(3) * 0.68;
    const px = x + 0.5 - dx * 0.12 + (roll(4) - 0.5) * 0.22;
    const pz = z + (facing ? 0.35 : 0.52);
    const id = 2 + (x + z * 3) % 50;
    const put = (model, u, h, v, scale, tint, cls = CLS.STONE, yaw = 0) =>
      place(model, px + u, pz + v, { y: h, scale, tint, cls, yaw, id, flat: low || scale[1] < 0.32 });
    const face = 0.41 + ridge * 0.28 + roll(7) * 0.22;
    put(rocks[Math.floor(roll(10) * 3)], 0, -0.04, 0,
      [1.45 + roll(6) * 0.37, height, 1.36 + roll(8) * 0.31], tone(rock, face), CLS.STONE, roll(12) * 6);
    // A darker second ridge only where there is real rock behind the wall.
    if (facing && !low && !open(x, z - 2) && roll(21) < 0.58) {
      put('rockB', -0.12, -0.16, -0.64, [2.1, height * 1.26, 1.52], tone(rock, 0.32), CLS.STONE, roll(9));
    }
    // Layered geological strata & overhanging stalactites on tall solid back walls.
    if (facing && !low && height > 1.55) {
      if (roll(41) < 0.52) {
        const sy = 0.42 + roll(42) * (height * 0.44);
        put('rockC', (roll(43) - 0.5) * 0.34, sy, 0.34, [1.28 + roll(44) * 0.46, 0.24, 0.72],
          tone(blend(rock, ore, 0.08), face + 0.26), CLS.STONE, (roll(45) - 0.5) * 0.6);
      }
      if (!open(x, z - 2) && height > 1.85 && roll(46) < 0.42) {
        const drop = 0.68 + roll(47) * 0.66;
        const spire = put('crystal', (roll(48) - 0.5) * 0.48, height * 0.94, 0.58,
          [0.24 + roll(49) * 0.1, drop, 0.28], tone(blend(rock, ore, 0.16), 0.72 + roll(50) * 0.26), CLS.STONE);
        spire.turn = [1, 0, 0, 0, -1, 0, 0, 0, 1];
      }
      if (roll(51) < 0.36) {
        const st = 0.46 + roll(52) * 0.56;
        put('crystal', (roll(53) - 0.5) * 0.72, -0.02, 0.68,
          [0.2 + st * 0.14, st, 0.22], tone(blend(rock, ore, 0.2), 0.88 + roll(54) * 0.22), CLS.STONE);
      }
    }
    if (facing || dx || low) {
      const side = facing || low ? 0 : dx;
      const lip = low ? -0.42 : facing ? 0.5 : 0;
      const s = 0.32 + roll(22) * 0.68;
      put('rockC', side * 0.52, -0.04, lip, [s * 1.32, low ? 0.2 : s * 0.55, s * 0.77],
        tone(rock, face + 0.14), CLS.STONE, roll(14) * 3);
      if (roll(18) < 0.56) {
        const k = 0.16 + roll(19) * 0.28;
        put('rockA', side * 0.8 + 0.22, -0.02, lip * 1.72, [k, k * 0.42, k],
          tone(low ? rock : blend(rock, ore, 0.12), 1.2), CLS.STONE, roll(17) * 5);
      }
    }
    if (low || (!facing && !dx)) return;
    // Keep reliefs on broad back walls, away from narrow passages.
    if (relief && facing && roll(28) > 0.24 && roll(60) < 0.54 &&
        !open(x - 1, z) && !open(x + 1, z) && !open(x, z - 2)) {
      let clear = true;
      for (let j = -2; j <= 0; j++) for (let i = -3; i <= 3; i++)
        if (ornaments.has((z + j) * 4096 + x + i)) clear = false;
      if (clear) {
        ornaments.add(z * 4096 + x);
        relief(put, roll, roll(64) < 0.5 ? -1 : 1, Math.min(3.15, height));
      }
    }
    // One pocket per stretch, never a regular line of lamps.
    if (roll(28) > 0.24) return;
    for (let j = -3; j <= 0; j++) for (let i = -3; i <= 3; i++)
      if (deposits.has((z + j) * 4096 + x + i)) return;
    deposits.add(z * 4096 + x);
    const u = facing ? 0 : dx * 0.55, v = facing ? 0.64 : 0.32;
    const size = 1.22 + roll(31) * 0.86;
    // Mineral collar stone grounding the glowing pocket into the cavern rock.
    put('rockB', u, -0.03, v + 0.08, [0.84, 0.24, 0.62], tone(blend(rock, ore, 0.26), 0.72), CLS.STONE, roll(32) * 5);
    for (let i = -1; i <= 1; i++) {
      const high = size * (i === 0 ? 1 : 0.35 + 0.4 * roll(34 + i));
      const shard = put('crystal', u + i * 0.23, 0.2, v + Math.abs(i) * 0.12,
        [0.32 + high * 0.21, high, 0.48], tone(ore, i ? 0.95 : 1.38), CLS.CRYSTAL);
      shard.turn = [1, 0, 0, i * 0.34, 1, 0.09, 0, 0, 1];
    }
    // Tiny secondary glint shards flanking the pocket.
    put('crystal', u + (roll(37) < 0.5 ? -0.44 : 0.44), 0.06, v + 0.26,
      [0.2, 0.42 + roll(38) * 0.22, 0.24], tone(ore, 1.28), CLS.CRYSTAL, roll(39) * 4);
    lights.push({ x: px + u * 1.7, y: 1.26, z: pz + v + 0.68, color: ore.map(a => a * 1.85), radius: 4.9 });
  };
}
