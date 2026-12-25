// How what the tale of les Lueurs profondes brings is drawn: sleeping mushrooms, a thread of
// light on the ground, a hollow full of night-lights, a hole and what is put around it.
import { CLS } from '../materials.mjs';

const part = (model, dx, y, dz, scale, tint, cls = CLS.STONE, more = {}) => ({ model, dx, y, dz, scale, tint: [...tint, 1], cls, ...more });
const shine = (model, dx, y, dz, scale, tint) => part(model, dx, y, dz, scale, tint, CLS.EMISSIVE, { flat: true });
const ROCK = [0.42, 0.42, 0.58], DARK = [0.05, 0.05, 0.1], BLUE = [0.3, 0.42, 0.85], BRASS = [0.72, 0.52, 0.3], WARM = [1.8, 1.25, 0.55], THREAD = [0.55, 1.6, 1.35], WOOD = [0.52, 0.4, 0.34], PAPER = [0.95, 0.9, 0.76];
const told = (game, event) => !!game?.townQuests?.events.includes(event), WON = 'trial:spore.tale3';

// A night-light: a small brass dish, a glass, and its flame when there is oil.
const night = (x, z, lit, k = 1) => [part('pillar', x, 0, z, [0.26 * k, 0.12 * k, 0.26 * k], BRASS, CLS.METAL), (lit ? shine : part)('ball', x, 0.1 * k, z, [0.24 * k, 0.3 * k, 0.24 * k], lit ? WARM : [0.4, 0.42, 0.52], CLS.CRYSTAL)];
const print = (x, z, k, tint = BLUE) => part('disc', x, 0.05, z, [0.27 * k, 1, 0.44 * k], tint, CLS.SOIL, { flat: true });
// Round, black, with a lip of stones, wider than long.
const hole = () => [part('disc', 0, 0.05, 0, [2.1, 1, 1.55], [0.3, 0.32, 0.46], CLS.SOIL, { flat: true }), part('disc', 0, 0.1, 0, [1.75, 1, 1.22], DARK, CLS.STONE, { flat: true }),
  ...[[-0.86, -0.4, 0.4], [-0.2, -0.72, 0.46], [0.55, -0.6, 0.38], [0.95, -0.15, 0.34]].map(([x, z, w]) => part('rockB', x, 0, z, [w, w * 0.6, w * 0.8], ROCK))];
const rail = (z, high, w) => [...[-1, 0, 1].map(s => part('block', s * w, 0, z, [0.12, high, 0.12], WOOD, CLS.WOOD)), ...[0.55, 0.85].map(k => part('block', 0, high * k, z, [w * 2 + 0.24, 0.1, 0.08], [0.78, 0.6, 0.42], CLS.WOOD))];

export default {
  looks: {
    // It droops and is grey, with a blue rag; awake it stands up and shines.
    'spore-cap': (entity, game) => {
      const lit = !!entity.lit || told(game, WON), tone = [0.45, 1.55, 1.35], x = lit ? 0 : 0.2, y = lit ? 1 : 0.62;
      return { tall: lit ? 1.7 : 1.1, mark: lit ? null : '?', ...(lit ? { light: { color: [0.5, 1.5, 1.25], radius: 6, height: 1.5 } } : {}), parts: [
        part('pillar', 0, 0, 0, [0.3, 0.6, 0.3], [0.78, 0.76, 0.84], CLS.CRYSTAL), part('pillar', x * 0.5, 0.45, 0, [0.24, lit ? 0.7 : 0.32, 0.24], [0.84, 0.82, 0.9], CLS.CRYSTAL),
        lit ? shine('cap', x, y, 0, [1.35, 0.62, 1.35], tone) : part('cap', x, y, 0, [1.05, 0.5, 1.05], [0.34, 0.38, 0.52], CLS.CRYSTAL),
        ...[[-0.3, 0.2], [0.22, 0.32], [0.1, -0.2]].map(([a, b]) => (lit ? shine : part)('ball', x + a, y + (lit ? 0.42 : 0.33), b, [0.17, 0.12, 0.17], lit ? [1.5, 1.8, 1.7] : [0.5, 0.54, 0.68], CLS.CRYSTAL)),
        part('block', 0, 0.34, 0.02, [0.36, 0.13, 0.36], BLUE, CLS.CLOTH), part('block', 0.16, 0.12, 0.2, [0.15, 0.25, 0.05], BLUE, CLS.CLOTH)] };
    },
    // The thread: every tile walked, drawn from one thing that stands somewhere near.
    'spore-thread': entity => {
      const cells = (entity.trail.match(/.{4}/g) || []).map(cell => [parseInt(cell.slice(0, 2), 36) - entity.x, parseInt(cell.slice(2), 36) - entity.y]), parts = [];
      for (const [i, [x, z]] of cells.entries()) {
        if (Math.abs(x) > 24 || Math.abs(z) > 24) continue;
        const next = cells[i + 1], tint = i >= cells.length - 3 ? THREAD.map(v => v * 0.6) : THREAD;
        if (next && Math.abs(next[0] - x) + Math.abs(next[1] - z) === 1) parts.push(shine('block', (x + next[0]) / 2, 0.04, (z + next[1]) / 2, next[0] === x ? [0.2, 0.04, 1.1] : [1.1, 0.04, 0.2], tint));
        if (!(i % 3)) parts.push(shine('disc', x, 0.1, z, [0.42, 1, 0.42], tint));
      }
      return { parts: parts.length ? parts : [shine('disc', 0, 0.05, 0, [0.02, 1, 0.02], THREAD)], tall: 0.2, mark: null };
    },
    // Three stones leaning together over a nest of night-lights.
    'spore-den': (entity, game) => { const lit = told(game, WON);
      return { tall: 1.7, mark: '?', ...(lit ? { light: { color: [1.7, 1.15, 0.5], radius: 5, height: 1 } } : {}), parts: [part('rockA', -0.72, 0, -0.25, [0.75, 1.35, 0.8], ROCK), part('rockC', 0.72, 0, -0.25, [0.75, 1.25, 0.8], ROCK.map(v => v * 0.9)), part('rockB', 0, 1, -0.3, [1.75, 0.55, 0.95], ROCK.map(v => v * 1.15)), part('block', 0, 0, -0.35, [0.95, 1.05, 0.2], DARK),
        ...[[-0.38, 0.3], [0.02, 0.42], [0.4, 0.28], [-0.2, 0], [0.22, 0.02]].flatMap(([x, z], i) => night(x, z, lit, i === 1 ? 1.25 : 0.95))] }; },
    // Nine stolen lamps in a ring, all of them burnt out, and the hollow somebody slept in.
    'spore-lamps': () => ({ tall: 0.7, mark: '?', parts: [part('disc', 0, 0.05, 0, [1.05, 1, 0.8], [0.2, 0.22, 0.34], CLS.SOIL, { flat: true }), ...Array.from({ length: 9 }, (_, i) => { const a = i / 9 * Math.PI * 2; return night(Math.cos(a) * 0.78, Math.sin(a) * 0.62, false, 1.15); }).flat()] }),
    // Small careful steps, then the same ones back, running.
    'spore-tracks': () => ({ tall: 0.5, mark: '?', parts: [...[0, 1, 2, 3].map(i => print(i % 2 ? 0.02 : -0.3, 0.85 - i * 0.34, 0.8)), ...[0, 1, 2].map(i => print(i % 2 ? 0.72 : 0.42, -0.35 + i * 0.62, 1.05, [0.42, 0.56, 1])), part('disc', 0.16, 0.05, -0.62, [0.6, 1, 0.4], [0.24, 0.32, 0.66], CLS.SOIL, { flat: true })] }),
    // A rampart as high as a knee, neatly piled.
    'spore-wall': () => ({ tall: 0.9, mark: '?', parts: [0, 1, 2].flatMap(row => Array.from({ length: 5 - row }, (_, i) => part(['rockA', 'rockB', 'rockC'][(i + row) % 3], (i - (4 - row) / 2) * 0.38, row * 0.24, 0, [0.42, 0.3, 0.4], ROCK.map(v => v * (0.9 + ((i + row) % 3) * 0.16))))).concat(part('block', 0.1, 0.72, 0.02, [0.34, 0.2, 0.04], PAPER, CLS.CLOTH)) }),
    'spore-hole': () => ({ tall: 0.6, mark: '?', parts: [...hole(), print(-0.35, 1.2, 1), print(-0.05, 0.9, 1), print(-0.35, 0.62, 1), print(-0.02, 0.42, 1)] }),
    'spore-fence': () => ({ tall: 1.2, mark: '?', parts: [...hole(), ...rail(0.62, 0.9, 0.95), ...rail(1.02, 0.55, 1.1), part('block', 0, 0.82, 0.7, [0.62, 0.34, 0.05], PAPER, CLS.CLOTH), part('block', 0, 0.94, 0.74, [0.4, 0.07, 0.03], DARK, CLS.CLOTH)] }),
    'spore-board': () => ({ tall: 1.9, mark: '?', parts: [...hole(), part('block', 0.5, 0, 0.6, [0.13, 1.1, 0.13], WOOD, CLS.WOOD), part('block', 0.4, 1, 0.64, [1.3, 0.72, 0.1], PAPER, CLS.WOOD), part('block', 0.4, 1.42, 0.71, [0.95, 0.12, 0.04], [0.85, 0.2, 0.2], CLS.CLOTH), part('block', 0.36, 1.18, 0.71, [0.72, 0.12, 0.04], [0.85, 0.2, 0.2], CLS.CLOTH),
      ...[0, 1, 2].flatMap(i => [print(-0.95 + i * 0.34, 1.12 - (i % 2) * 0.22, 1), print(-0.85 + i * 0.34, 0.72 - (i % 2) * 0.12, 0.55, [0.42, 0.56, 1])])] }),
    'spore-ring': () => ({ tall: 0.8, mark: '?', light: { color: [1.7, 1.15, 0.5], radius: 5, height: 1 }, parts: [...hole(), ...[[-1.12, 0.1], [-0.82, 0.62], [-0.3, 0.88], [0.3, 0.88], [0.82, 0.62], [1.12, 0.1]].flatMap(([x, z], i) => night(x, z, true, i === 3 ? 0.8 : 1.2))] }),
  },
  // A cone of paper, and a crumb of blue that sticks out of it.
  charm: { id: 'miette', pieces: [['tube', [0, 0.08, 0], [0.05, 0.3, 0.05], '#8a6a48', CLS.CLOTH], ['cone', [0, 0.04, 0], [0.36, 0.62, 0.36], '#f0e4c8', CLS.CLOTH, [180, 0, 0]], ['hoop', [0, -0.02, 0], [0.38, 0.07, 0.38], '#c8b48c', CLS.CLOTH],
    ['ball', [0, -0.06, 0.02], [0.28, 0.26, 0.28], '#5a78f0', CLS.EMISSIVE], ['ball', [0.09, 0.08, 0.08], [0.12, 0.12, 0.12], '#a8c0ff', CLS.EMISSIVE]] },
  species: { 'spore.peur': { body: 'blot', tall: 3.2, tint: '#4a6ae0', glow: '#fff4c0', light: [0.4, 0.6, 1.5], emitter: 'spark' } },
};
