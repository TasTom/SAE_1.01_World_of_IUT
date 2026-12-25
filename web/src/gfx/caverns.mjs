// Scenery only. All positions are tied to the rock face, never to the camera.
import { CLS } from './materials.mjs';

const gems = {
  wild: [0.44, 0.94, 0.62], spore: [0.16, 0.96, 1], ink: [0.52, 0.62, 1],
  moor: [1, 0.52, 0.16], reef: [0.22, 0.94, 0.92], bone: [1, 0.71, 0.36],
  quilt: [1, 0.47, 0.72],
};
const tone = (rgb, gain) => [...rgb.map(v => Math.min(1, v * gain)), 1];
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
  },
  reef(put, roll, sign, high) {
    put('coral', 0, 0.17, 0.65, [1.92, high * 0.85, 1.06], [1, 0.29, 0.27, 1], CLS.CRYSTAL, roll(69) * 6);
    put('coral', sign * 0.68, 0.04, 0.76, [1.13, 1.02, 0.86], [1, 0.6, 0.29, 1], CLS.CRYSTAL, roll(70) * 6);
    put('conch', -sign * 0.6, 0.1, 0.88, [0.66, 0.52, 0.57], [1, 0.84, 0.67, 1], CLS.STONE, roll(71));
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
    if (facing || dx || low) {
      const side = facing || low ? 0 : dx;
      const lip = low ? -0.42 : facing ? 0.5 : 0;
      const s = 0.32 + roll(22) * 0.68;
      put('rockC', side * 0.52, -0.04, lip, [s * 1.32, low ? 0.2 : s * 0.55, s * 0.77],
        tone(rock, face + 0.14), CLS.STONE, roll(14) * 3);
      if (roll(18) < 0.56) {
        const k = 0.16 + roll(19) * 0.28;
        put('rockA', side * 0.8 + 0.22, -0.02, lip * 1.72, [k, k * 0.42, k], tone(rock, 1.2), CLS.STONE, roll(17) * 5);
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
    for (let i = -1; i <= 1; i++) {
      const high = size * (i === 0 ? 1 : 0.35 + 0.4 * roll(34 + i));
      const shard = put('crystal', u + i * 0.23, 0.2, v + Math.abs(i) * 0.12,
        [0.32 + high * 0.21, high, 0.48], tone(ore, i ? 0.95 : 1.36), CLS.CRYSTAL);
      shard.turn = [1, 0, 0, i * 0.34, 1, 0.09, 0, 0, 1];
    }
    lights.push({ x: px + u * 1.7, y: 1.26, z: pz + v + 0.68, color: ore.map(a => a * 1.85), radius: 4.9 });
  };
}
