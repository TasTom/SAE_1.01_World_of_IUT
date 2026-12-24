// The plates of the bestiary: one small still picture per creature, drawn by a single
// renderer of its own, one at a time, and kept. The large portrait is the stage's work.
import { AsciiRenderer } from './renderer.mjs';
import { environment } from './biomes.mjs';
import { sharedLibrary } from './models.mjs';
import { alive, turnedBy } from './beasts.mjs';
import { cellSize } from './game-view.mjs';

export const PLATE = 132;
const YAW = -0.5, PITCH = 0.2, SIDE = 32;
/** How many units a square picture spans, at a first guess. */
export const plateSpan = look => Math.max((look.figure || look.tall) * 1.18 + (look.figure ? 0.25 : 0), (look.around || 0) * 2.1, 1.2);

export class Plates {
  done = new Map(); queue = [];
  constructor() {
    const canvas = this.canvas = document.createElement('canvas'); canvas.width = canvas.height = PLATE;
    const sight = document.createElement('canvas'); sight.width = sight.height = PLATE; this.sight = sight.getContext('2d', { willReadFrequently: true });
    this.ready = sharedLibrary().then(library => {
      this.library = library; this.renderer = new AsciiRenderer(canvas, library); this.renderer.setCell(...cellSize(1));
      const colors = new Uint8Array(SIDE * SIDE * 4), kinds = new Uint8Array(SIDE * SIDE).fill(17); for (let i = 0; i < SIDE * SIDE; i++) colors.set([26, 26, 32, 255], i * 4);
      // The floor is far below: a plate shows nothing but the creature.
      this.renderer.setGround({ colors, kinds, width: SIDE, height: SIDE, rect: [-32, -1.2, 64, 2.4], heightAt: () => -30 });
      this.#next();
    }).catch(() => { this.broken = true; });
  }
  /** A canvas that fills itself when its turn comes. `look`: library => what to draw. */
  picture(key, look) {
    const canvas = document.createElement('canvas'); canvas.width = canvas.height = PLATE; canvas.setAttribute('aria-hidden', 'true');
    const kept = this.done.get(key);
    if (kept) canvas.getContext('2d').drawImage(kept, 0, 0); else { this.queue.push({ key, look, canvas }); this.#next(); }
    return canvas;
  }
  /** Another page is turned: what was not drawn yet no longer matters. */
  clear() { this.queue = []; }
  #next() {
    if (!this.renderer || this.frame || !this.queue.length) return;
    this.frame = requestAnimationFrame(() => {
      this.frame = 0; const one = this.queue.shift();
      if (one) {
        try { this.#draw(one.look(this.library)); one.canvas.getContext('2d').drawImage(this.canvas, 0, 0); this.done.set(one.key, one.canvas); } catch (error) { console.error('Vignette ' + one.key, error); }
      }
      this.#next();
    });
  }
  #draw(look) {
    const actors = alive(look, { t: 0.8 }).map(part => {
      const [dx, dz] = turnedBy(part, YAW);
      return { ...part, rim: 0.7, id: 2001, x: dx, y: part.y || 0, z: dz, yaw: YAW + (part.yaw || 0), clip: 'idle', clipTime: 0.8, radius: 60 };
    });
    const shoot = ({ x, y, span }) => this.renderer.draw({
      camera: { x, y, z: 0, pitch: PITCH, unitsPerPixel: span / PLATE }, time: 0, environment: environment(false, false, false), statics: [], actors,
      lights: [{ x: -4, y: 6, z: 7, color: [0.8, 0.72, 0.58], radius: 40 }], particles: null, hero: null, mist: 0, wind: false, night: false, fade: 1,
    });
    // A first picture, from afar, tells how much room it really takes; the second is framed on it.
    const wide = { x: 0, y: (look.tall || 2.4) * 0.5, span: plateSpan(look) * 1.8 };
    shoot(wide); this.sight.drawImage(this.canvas, 0, 0);
    shoot(framed(wide, this.sight.getImageData(0, 0, PLATE, PLATE).data));
  }
}
/** The view that holds what is lit in a picture taken from `wide`, with a margin all around. */
export function framed(wide, data, size = PLATE) {
  const columns = new Uint16Array(size), rows = new Uint16Array(size), unit = wide.span / size;
  for (let i = 0; i < size * size; i++) if (data[i * 4] + data[i * 4 + 1] + data[i * 4 + 2] > 90) { columns[i % size]++; rows[Math.floor(i / size)]++; }
  const bounds = list => { const lit = [...list.keys()].filter(i => list[i] > 2); return [lit[0], lit.at(-1) + 1]; };
  const [left, right] = bounds(columns), [top, bottom] = bounds(rows);
  if (left === undefined || top === undefined) return wide;
  return { x: wide.x + ((left + right) / 2 - size / 2) * unit, y: wide.y - ((top + bottom) / 2 - size / 2) * unit / Math.cos(PITCH), span: Math.max(right - left, bottom - top) * unit * 1.16 };
}
