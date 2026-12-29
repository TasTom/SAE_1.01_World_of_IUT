// One shared stride for the body, clothes and held objects. Distance is in
// world tiles, not frames: stopping to read a sign cannot advance the feet.
export function travelPose(hero, dt, distance, enabled) {
  if (!enabled) {
    hero.gait = 0;
    hero.stride = 0;
    return { clip: 'idle', clipTime: 0 };
  }
  const walking = distance > 0.0001;
  const speed = walking ? 1 / 0.15 : -1 / 0.21;
  hero.gait = Math.max(0, Math.min(1, (hero.gait || 0) + dt * speed));
  // 14 frames at 21 fps, a full stride every 3.2 tiles.
  hero.stride = ((hero.stride || 0) + distance / 3.2) % 1;
  const t = hero.gait;
  if (t === 0) return { clip: 'idle', clipTime: hero.clock };
  if (t === 1) return { clip: 'run', clipTime: hero.stride * 14 / 21 };
  return { clip: 'idle', clipTime: hero.clock, stride: hero.stride, gait: t * t * (3 - 2 * t) };
}

// Work in the export's local coordinates (+Z forward, hips at 2.6).
const ramp = (lo, hi, v) => {
  const t = Math.max(0, Math.min(1, (v - lo) / (hi - lo)));
  return t * t * (3 - 2 * t);
};

function posture(x, y, z, motion) {
  const { run, breath, shift, twist, load } = motion;
  const chest = ramp(2.45, 3.8, y), neck = ramp(4, 4.42, y);
  const shoulder = chest * (1 - neck), waist = ramp(1.1, 2.6, y);
  const spread = (1 - ramp(0.65, 2.21, y)) * (run ? 0 : 1);
  // Open the stance in X and bring the rear boot slightly forward. In
  // this rest pose the two shins lie on opposite sides of the Z plane.
  const foot = spread * (ramp(-0.24, 0.35, z) * 2 - 1);
  const width = 0.05 * waist * (1 - neck) + 0.17 * shoulder;
  const dx = 0.33 * foot + Math.max(-0.85, Math.min(0.85, x)) * width + waist * shift;
  const dy = chest * (0.036 * breath - 0.022) - 0.035 * neck;
  const dz = -0.14 * foot + shoulder * (0.09 * z + 0.021 * breath) - 0.085 * neck;
  if (!run) return [dx, dy, dz];
  // Drive from the hips. The shoulders counter-rotate over each support
  // leg, while the head keeps looking forward. Leave foot contacts alone.
  const lean = ramp(2.15, 4.48, y);
  const turn = twist * shoulder;
  return [dx + turn * z,
    dy - lean * (0.105 + 0.035 * load) - 0.085 * shoulder * z,
    dz + lean * (0.48 + 0.044 * load) - turn * x];
}

// Prepared once per GPU mesh, not per draw. Preserve all combat samples
// verbatim and never edit the shared NPC buffers. The exported idle clip
// alternates high/low every frame; a circular filter removes that judder.
export function travellerPositions({ meta, positions, grips = [] }) {
  // The player clip already contains spine pitch, stride, breathing and
  // ground contact. A second per-vertex warp would separate mitts and grips.
  if(meta.balanced)return positions;
  const { vertices, quantum: q, clips } = meta, stride = vertices * 3;
  const out = positions.slice();
  for (const clip of ['idle', 'run']) {
    if (!clips[clip]) continue;
    const [first, count] = clips[clip], run = clip === 'run';
    for (let i = 0; i < count; i++) {
      const f = first + i, phase = i * 2 * Math.PI / count;
      const motion = {
        run, breath: run ? 0 : Math.sin(phase),
        shift: run ? -0.045 * Math.sin(phase) : 0.043 * Math.sin(phase - 0.7),
        twist: 0.105 * Math.cos(phase - 0.8),
        load: Math.cos(2 * phase + 0.9),
      };
      const prev = (i ? -1 : count - 1) * stride, next = (i + 1 < count ? 1 : 1 - count) * stride;
      const sample = j => run ? positions[j] : (positions[j + prev] + 2 * positions[j] + positions[j + next]) / 4;
      let group = 0, held;
      for (let v = 0; v < vertices; v++) {
        const j = f * stride + v * 3, grip = grips[group];
        if (v === grip?.start) {
          const origin = grip.origins[f];
          const centre = run ? origin : origin.map((c, k) =>
            (grip.origins[f + prev / stride][k] + 2 * c + grip.origins[f + next / stride][k]) / 4);
          // Filter the attachment point, not the blade or bow itself.
          held = posture(...centre, motion).map((d, k) => Math.round((d + centre[k] - origin[k]) / q));
        }
        if (held) {
          for (let k = 0; k < 3; k++) out[j + k] = positions[j + k] + held[k];
          if (v + 1 === grip.end) { group++; held = null; }
          continue;
        }
        const x = sample(j), y = sample(j + 1), z = sample(j + 2);
        const delta = posture(x * q, y * q, z * q, motion);
        out[j] = Math.round(x + delta[0] / q);
        out[j + 1] = Math.round(y + delta[1] / q);
        out[j + 2] = Math.round(z + delta[2] / q);
      }
    }
  }
  return out;
}

// Keep the original shoulder fixings and lining. Weights come from the rest
// pose so a fold always travels with the same bit of fabric, even in combat.
export function travellingCape(library, name) {
  const key = 'travelling:' + name;
  if (library.get(key)) return key;
  const source = library.get(name);
  if (!source?.positions || !library.models) return name;
  const { meta, positions } = source, n = meta.vertices, q = meta.quantum;
  const out = new Int16Array(positions.length), colors = source.colors.slice();
  const quantum = 7 / 32000, fit = v => Math.round(v / quantum);
  const weight = i => Math.max(0, Math.min(1, (3.95 - positions[i * 3 + 1] * q) / (3.95 - meta.min[1])));
  const widths = Array.from({ length: n }, (_, i) => positions[3 * i] * q - 0.32 * weight(i));
  const weights = Array.from({ length: n }, (_, i) => weight(i));
  const min = [Infinity, Infinity, Infinity], max = [-Infinity, -Infinity, -Infinity];
  for (let i = 0; i < n; i += 3) {
    const d = Math.min(weights[i], weights[i + 1], weights[i + 2]);
    // An embroidered border in the clasp colour, one face at a time.
    if (d > 0.84 && meta.layer!=='cape') for (let j = i; j < i + 3; j++) colors[4 * j + 3] = 7;
  }
  for (const [clip, [start, count]] of Object.entries(meta.clips)) for (let f = 0; f < count; f++) {
    const phase = 2 * Math.PI * f / count, run = clip === 'run', idle = clip === 'idle';
    const swing = run ? 0.31 : idle ? 0.09 : 0.14;
    for (let i = 0; i < n; i++) {
      const j = 3 * ((start + f) * n + i), w = weights[i], side = widths[i];
      const wave = Math.sin(phase - 2.1 * w + 0.6 * side);
      const hem = w * w;
      const x = positions[j] * q + w * (side * (meta.painted?.15:.43) + swing * wave);
      const y = positions[j + 1] * q + hem * ((run ? -0.14 : meta.painted?-.28:-.55) + 0.26 * Math.abs(side) + swing * 0.48 * wave);
      const z = positions[j + 2] * q + w * (0.10 * Math.cos(side * 8) - (run ? 0.55 : 0.16) + swing * 0.34 * wave);
      out[j] = fit(x); out[j + 1] = fit(y); out[j + 2] = fit(z);
      if (start + f === 0) [x, y, z].forEach((v, k) => { min[k] = Math.min(min[k], v); max[k] = Math.max(max[k], v); });
    }
  }
  library.models.set(key, { ...source, meta: { ...meta, quantum, min, max }, positions: out, colors });
  return key;
}
