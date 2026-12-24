// A small 3D set for close-ups: the duel of a combat, or the bust of the person
// who is speaking. It only replays what the engine already decided.
import { AsciiRenderer, supportsAscii3d } from './renderer.mjs';
import { sharedLibrary } from './models.mjs';
import { biome, environment } from './biomes.mjs';
import { CLS } from './materials.mjs';
import { alive, turnedBy } from './beasts.mjs';
import { hash, noise, raiseThing } from './world-scene.mjs';
import { weave } from '../zone-builder.mjs';
import { cellSize } from './game-view.mjs';
import { drawFx, FX_LANDS, FX_SECONDS } from './spell-fx.mjs';

const RECT = [-16, -12, 32, 20];
const STRIKE_SECONDS = 0.5, FALL_SECONDS = 0.6;
// How far into its blow a creature is: drawn back first (-0.4), then through (1), then at rest.
export function striking(since) {
  const k = since / STRIKE_SECONDS; if (!(k > 0 && k < 1.3)) return 0;
  const ease = v => v * v * (3 - 2 * v);
  return k < 0.25 ? -0.4 * ease(k / 0.25) : k < 0.55 ? -0.4 + 1.4 * ease((k - 0.25) / 0.3) : 1 - ease((k - 0.55) / 0.75);
}
const sideOf = index => (index ? 'foe' + index : 'foe');

function stageGround(palette, indoor, hall, walls) {
  const planks = hall && walls === 'wood', cave = hall && walls === 'rock';
  const texels = 8;
  const width = RECT[2] * texels, height = RECT[3] * texels;
  // Clamped: a pale stone in full light must stay pale, not start again from black.
  const colors = new Uint8ClampedArray(width * height * 4), kinds = new Uint8Array(width * height);
  for (let j = 0; j < height; j++) for (let i = 0; i < width; i++) {
    const x = RECT[0] + i / texels, z = RECT[1] + j / texels;
    const worn = Math.hypot(x * 0.55, z * 1.3) + (noise(x, z, 5) - 0.5) * 2;
    const [kind, tone] = planks ? [CLS.WOOD, palette.wood] : cave ? [CLS.PATH, palette.paving] : hall ? [CLS.PAVING, palette.paving] : indoor ? [CLS.WOOD, [118, 82, 54]] : worn < 2.6 ? [CLS.PATH, palette.path] : palette.street ? [CLS.PAVING, palette.paving] : palette.corals ? [CLS.SAND, palette.sand] : [CLS.GRASS, palette.grass];
    let shade = 0.8 + noise(x * 0.7, z * 0.7, 9) * 0.4;
    // Cloth, page or table: the ground of a great region is woven, under a worn path.
    const woven = palette.set && !hall && !indoor && kind !== CLS.PATH ? weave(palette.set.cloth, Math.floor(x * 1.6) + 64, Math.floor(z * 2) + 64)[1] : null;
    if (woven) { const [r, g, b] = palette[woven === 'thread' ? (i + j) % 6 < 3 ? 'thread' : 'seam' : woven]; const dim = shade * 0.82; colors.set([r * dim, g * dim, b * dim, 255], (j * width + i) * 4); kinds[j * width + i] = CLS.SOIL; continue; }
    if (hall && !cave) {
      // Flagstones, set in offset courses.
      const row = Math.floor(z * 1.1), slab = x * 0.75 + (row & 1) * 0.5;
      shade *= 0.86 + hash(Math.floor(slab), row, 3) * 0.28;
      if (z * 1.1 - row < 0.1 || slab - Math.floor(slab) < 0.07) shade *= 0.62;
    }
    colors.set([tone[0] * shade, tone[1] * shade, tone[2] * shade, 255], (j * width + i) * 4);
    kinds[j * width + i] = kind;
  }
  return { colors: new Uint8Array(colors.buffer), kinds, width, height, rect: RECT, heightAt: () => 0 };
}

export class StageView {
  constructor() {
    this.element = document.createElement('div');
    this.element.className = 'stage-view';
    this.canvas = document.createElement('canvas');
    this.canvas.className = 'view-canvas';
    this.canvas.setAttribute('aria-hidden', 'true');
    this.element.append(this.canvas);
    this.supported = supportsAscii3d();
    this.figures = {};
    this.time = 0;
    this.paused = true;
    this.night = true;
    this.motion = true;
    if (!this.supported) return;
    this.observer = new ResizeObserver(() => this.#resize());
    this.observer.observe(this.element);
    this.ready = sharedLibrary().then(library => {
      if (this.destroyed) return;
      this.library = library;
      this.renderer = new AsciiRenderer(this.canvas, library);
      this.#resize();
      this.pending?.();
      this.#wake();
    }).catch(() => { this.element.hidden = true; });
  }

  // cast: { key, biomeName, indoor, hall, mode: 'duel' | 'bust', hero?, foe | foes }
  // foes: [{ look, down, target }], in the order the engine keeps them.
  show(cast) {
    const apply = () => {
      if (this.castKey !== cast.key) {
        this.castKey = cast.key;
        const palette = { ...biome(cast.biomeName), ...cast.tone };
        this.renderer.setGround(stageGround(palette, cast.indoor, cast.hall, cast.walls));
        this.statics = cast.plain ? [] : this.#backdrop(palette, cast);
        this.indoor = cast.indoor;
        this.hall = cast.hall; this.sunless = cast.sunless;
        this.air = 0;
        this.enteredAt = performance.now();
        this.figures = {};
      }
      this.mode = cast.mode;
      const before = this.figures, keep = side => before[side] || {};
      this.figures = {
        hero: cast.hero && { ...keep('hero'), look: cast.hero(this.library) },
        foe: cast.foe && { ...keep('foe'), look: cast.foe(this.library) },
        friend: cast.friend && { ...keep('friend'), look: cast.friend(this.library) },
      };
      this.crowd = cast.foes?.length || 1; this.aim = 'foe';
      cast.foes?.forEach((one, index) => {
        const side = sideOf(index), old = before[side] || {};
        this.figures[side] = { ...old, look: one.look(this.library), fell: one.down ? old.fell ?? this.time + (before[side] ? 1.1 : -9) : undefined };
        if (one.target) this.aim = side;
      });
      this.#seat();
      this.#wake();
    };
    this.pending = apply;
    if (this.library) apply();
  }

  // Where each one stands. Alone, a foe has its half of the stage; several stand in two
  // ranks, each far enough from the next to be aimed at.
  #seat() {
    const size = side => this.figures[side]?.look.tall || 2.4, ahead = side => this.figures[side]?.look.ahead || 0, behind = side => this.figures[side]?.look.behind || 0;
    this.seats = { hero: { x: -Math.max(2.1, size('hero') * 0.85), z: 0 }, foe: { x: Math.max(2.1, size('foe') * 0.85, ahead('foe') + 0.7), z: this.crowd > 1 ? 0.55 : 0 } };
    let x = this.seats.foe.x;
    for (let index = 1; index < this.crowd; index++) {
      const side = sideOf(index); x += Math.max(1.35, (size(side) + size(sideOf(index - 1))) * 0.36, (ahead(side) + behind(sideOf(index - 1))) * 0.92);
      this.seats[side] = { x, z: index % 2 ? -0.75 : 0.55 };
    }
    // What the camera must hold: from behind the traveller to past the last one.
    const left = this.seats.hero.x - (this.figures.friend ? 1.9 : 1.1), last = sideOf(this.crowd - 1);
    this.span = this.crowd > 1 || behind('foe') ? { left, right: this.seats[last].x + Math.max(size(last) * 0.5, behind(last)) + 0.3 } : null;
    this.#spots();
  }
  // One invisible button over each foe still standing, for the hand and the mouse.
  #spots() {
    for (const old of this.element.querySelectorAll('.aim-spot')) old.remove();
    if (this.crowd < 2 || this.mode !== 'duel') return;
    for (let index = 0; index < this.crowd; index++) {
      const side = sideOf(index), figure = this.figures[side]; if (!figure || figure.fell !== undefined) continue;
      const spot = document.createElement('button');
      Object.assign(spot, { type: 'button', className: 'aim-spot' + (side === this.aim ? ' on' : ''), tabIndex: -1 }); spot.dataset.act = 'aim'; spot.dataset.index = index; spot.dataset.side = side;
      spot.setAttribute('aria-hidden', 'true'); this.element.append(spot);
    }
  }
  /** Where someone stands, as a share of the width of the picture. */
  #across(side) {
    const seat = this.seats?.[side]; if (!seat || !this.upp || !this.canvas.width) return side === 'hero' ? 0.32 : 0.68;
    return 0.5 + (seat.x - this.lookAt) / (this.canvas.width * this.upp);
  }

  #backdrop(palette, cast) {
    const statics = [];
    // The Court hangs its looking-glasses behind every fight.
    const glass = (x, z) => raiseThing({ model: 'lookingglass', key: Math.round(x * 3) + 50, wide: 2.5, tall: 4 }, palette, 5, (model, dx, y, dz, scale, paint, extra = {}) => statics.push({ model, x: x + dx, y, z: z + dz, scale, yaw: 0, radius: 6, cls: CLS.STONE, ...paint, ...extra, tint: [...paint.tint.slice(0, 3).map(v => v * 0.5), paint.tint[3]] }));
    if (cast.mirrors) for (const x of cast.hall ? [-8, -4, 0, 4, 8] : [-7.5, 7.5, 0]) glass(x, cast.hall ? -5.2 : -4.6);
    if (cast.hall) {
      // A stone hall: a far wall, columns before it, fires between them.
      // The hull of a ship is all planks; a cave has boulders for columns.
      const planks = cast.walls === 'wood', cave = cast.walls === 'rock', matter = planks ? CLS.WOOD : CLS.STONE;
      const stone = amount => [...(planks ? palette.wood : cave ? palette.rock : palette.wall).map(v => v / 255 * amount), 1];
      statics.push({ model: 'block', x: 0, y: 0, z: -6, scale: [32, 7, 0.6], yaw: 0, radius: 20, tint: stone(cave ? 0.35 : cast.mirrors ? 0.8 : 0.55), cls: matter });
      if (cave) {
        for (let i = 0; i < 15; i++) {
          const model = i % 2 ? 'rockA' : 'rockC', size = this.library.size(model), wide = 2.4 + hash(i, 31), tall = 2.4 + hash(i, 32) * 3;
          statics.push({ model, x: -11.2 + i * 1.6, y: 0, z: -5 + hash(i, 33) * 0.6, scale: [wide / size[0], tall / size[1], 1.6 / size[2]], yaw: 0, radius: 5, tint: stone(0.6 + hash(i, 34) * 0.3), cls: CLS.STONE });
        }
      }
      const column = this.library.size('column');
      if (!cave) for (const x of [-10, -6, -2, 2, 6, 10]) statics.push({ model: 'column', x, y: 0, z: -4.8, scale: [1.4 / column[0], 5 / column[1], 1.4 / column[2]], yaw: 0, radius: 5, tint: stone(0.85), cls: matter });
      for (const x of [-4, 4]) {
        statics.push({ model: 'pillar', x, y: 0, z: -3.6, scale: [0.5, 0.9, 0.5], yaw: 0, radius: 2, tint: [0.3, 0.27, 0.32, 1], cls: CLS.METAL });
        statics.push({ model: 'flame', x, y: 0.85, z: -3.6, scale: [0.8, 1.3, 0.8], yaw: 0, radius: 2, tint: [1, 0.62, 0.2, 1], cls: CLS.EMISSIVE, flat: true, sway: 0.1 });
      }
      for (let i = 0; i < 14; i++) statics.push({ model: hash(i, 21) > 0.5 ? 'rockA' : 'rockC', x: -10 + hash(i, 22) * 20, y: 0, z: -3.8 + hash(i, 23) * 0.8, scale: [0.4, 0.18, 0.35], yaw: i, radius: 1, tint: stone(0.6), cls: CLS.STONE });
    } else if (cast.indoor) {
      statics.push({ model: 'block', x: 0, y: 0, z: -5, scale: [30, 6, 0.6], yaw: 0, radius: 20, tint: [0.42, 0.34, 0.3, 1], cls: CLS.STONE });
      for (const x of [-6, -2.5, 2.5, 6]) statics.push({ model: x % 1 ? 'barrel' : 'crate', x, y: 0, z: -3.6, scale: 2, yaw: x, radius: 2 });
    } else {
      // In a great region the horizon is made of its own large things.
      if (palette.set) {
        for (const [n, [model, x, z, spec]] of palette.set.things.entries()) raiseThing({ model, key: n * 7 + 3, ...spec }, palette, 5,
          (piece, dx, y, dz, scale, paint, extra = {}) => { const tint = extra.flat ? paint.tint : [...paint.tint.slice(0, 3).map(v => v * 0.5), paint.tint[3]]; statics.push({ model: piece, x: x + dx, y, z: z - 1.6 + dz, scale, yaw: 0, radius: 6, cls: CLS.STONE, ...paint, tint, ...extra }); });
        return statics;
      }
      // A street has a row of houses for a horizon, close together but never aligned.
      if (palette.street) for (let row = 0; row < 2; row++) for (let i = 0; i < 6; i++) {
        const model = palette.street[Math.floor(hash(i, 41 + row) * palette.street.length)], size = this.library.size(model), wide = 3.5 + hash(i, 43 + row) * 0.8;
        statics.push({ model, x: -11 + i * 4.4 + row * 2.2 + (hash(i, 45 + row) - 0.5), y: 0, z: -5 - row * 3 - hash(i, 47 + row) * 0.8, scale: [wide / size[0], (4.2 + row * 1.6 + hash(i, 49)) / size[1], 3 / size[2]], yaw: (hash(i, 51 + row) - 0.5) * 0.2, radius: 5 });
      }
      for (let i = 0; i < (palette.street ? 0 : 26); i++) {
        const x = -14 + i * 1.12 + (hash(i, 1) - 0.5), z = -4.2 - hash(i, 2) * 6;
        let model = palette.far[Math.floor(hash(i, 3) * palette.far.length)];
        const size = this.library.size(model);
        const wide = model === 'rock' ? 2 : model === 'bush' ? 1.6 : model === 'crystal' ? 0.8 : model === 'coral' ? 1.6 + hash(i, 6) * 1.6 : 2.3 + hash(i, 4);
        const scale = Math.min(wide / size[0], (model === 'rock' ? 1.6 : 4.2) / size[1]);
        const tint = model === 'rock' ? [...palette.rock.map(v => v / 255), 0.7] : model === 'coral' ? [...palette.corals[i % palette.corals.length].map(v => v / 255), 1] : palette.leaves && !model.startsWith('dead') ? [...palette.leaves[Math.floor(hash(i, 7) * palette.leaves.length)].map(v => v / 255), 2] : palette.leaf ? [...palette.leaf.map(v => v / 255), 0.55] : undefined;
        statics.push({ model, x, y: 0, z, scale, yaw: hash(i, 5) * 6.3, sway: 0.05, radius: 5, ...(tint ? { tint } : {}), ...(model === 'coral' ? { cls: CLS.STONE, sway: 0 } : {}), ...(model === 'crystal' ? { tint: [0.6, 0.65, 1, 1], scale: [0.8, 2.6, 0.8] } : {}) });
      }
      for (let i = 0; i < 40; i++) {
        const x = -9 + hash(i, 11) * 18, z = -3.5 + hash(i, 12) * 6.5;
        if (Math.abs(x) < 4 && Math.abs(z) < 1.6) continue;
        if (palette.leaves && i % 2 || (palette.street || palette.corals) && i % 5) continue;
        statics.push({ model: hash(i, 13) > 0.85 && !palette.leaves ? 'flowers' : 'tuft', x, y: 0, z, scale: 0.6, yaw: i, sway: 0.08, radius: 1 });
      }
    }
    return statics;
  }

  setOptions({ night, motion }) {
    if (night !== undefined) this.night = night;
    if (motion !== undefined) this.motion = motion;
    this.#wake();
  }

  /**
   * Replays one turn. hero, foe: { clip, fx, element, hits, dealt, note } or null.
   * `dealt` is written above whoever takes it; `note` under it. Against several, hero has
   * `struck` ([{ index, dealt, after, note }]) and `foes` lists what each one does.
   * `friend`: the same as hero, for the beast that walks along.
   */
  play({ hero, foe, foes, friend }) {
    if (!this.motion || !this.figures.hero) return 0;
    this.effects = [];
    let start = this.time, told = 0;
    const act = (side, one, targets, wait) => {
      const figure = this.figures[side]; if (!figure || !one) return;
      const lands = start + (FX_LANDS[one.fx] || 0.4), aims = targets.length ? targets : [{ side: side === 'hero' || side === 'friend' ? this.aim : 'hero', dealt: 0 }];
      Object.assign(figure, { strike: start, act: one, toward: aims[0].side });
      for (const [n, { side: other, dealt, after, note }] of aims.entries()) {
        this.effects.push({ ...one, at: start + n * 0.05, from: side, to: other });
        if (dealt > 0) { this.figures[other].hurt = lands; this.#say(other, '-' + dealt, { ...one, note, beside: other === 'hero' ? [0, -6, 6, -3][told++ % 4] : 0 }, lands - this.time); }
        // Wounds, flames and thorns come after the blow, in a smaller voice.
        if (after > 0) this.#say(other, '-' + after, { element: 'after' }, lands - this.time + 0.45);
        if (after < 0) this.#say(other, '+' + -after, { element: 'soin' }, lands - this.time + 0.9);
      }
      if (one.healed > 0) this.#say(side, '+' + one.healed, { element: 'soin' }, lands - this.time);
      start += wait;
    };
    act('friend', friend, (friend?.struck || []).map(one => ({ ...one, side: sideOf(one.index) })), 0.8);
    act('hero', hero, hero?.struck ? hero.struck.map(one => ({ ...one, side: sideOf(one.index) })) : hero ? [{ side: 'foe', dealt: hero.dealt, after: hero.after, note: hero.note }] : [], 0.8);
    const replies = foes || (foe ? [{ ...foe, index: 0 }] : []);
    for (const one of replies) act(sideOf(one.index), one, [{ side: 'hero', dealt: one.dealt, note: one.note }], replies.length > 1 ? 0.42 : 0);
    this.#wake();
    return start - this.time;
  }
  // A number over someone's head, for a second.
  #say(side, text, { element, note, beside = 0 }, delay) {
    const word = document.createElement('div'); word.className = `blow-number tone-${element || 'none'}${Number(side.slice(3)) % 2 ? ' odd' : ''}`; word.textContent = text; word.style.animationDelay = `${Math.max(0, delay)}s`; word.style.left = `${(this.#across(side) * 100 + beside).toFixed(1)}%`;
    if (note) { const small = document.createElement('small'); small.textContent = note; word.append(small); }
    this.element.append(word); setTimeout(() => word.remove(), 1500 + delay * 1000);
  }

  strike(side, delay = 0) { const f = this.figures[side]; if (f) f.strike = this.time + delay; this.#wake(); }
  hit(side, delay = 0) { const f = this.figures[side]; if (f) f.hurt = this.time + delay; this.#wake(); }

  pause(paused) {
    this.paused = !!paused;
    if (!paused) this.#wake();
  }

  #resize() {
    const ratio = Math.min(2, globalThis.devicePixelRatio || 1);
    const width = this.element.clientWidth, height = this.element.clientHeight;
    if (!width || !height) return;
    this.ratio = ratio;
    this.canvas.width = Math.round(width * ratio);
    this.canvas.height = Math.round(height * ratio);
    this.renderer?.setCell(...cellSize(ratio));
    this.#wake();
  }

  #wake() {
    if (!this.renderer || this.frameRequest || this.destroyed) return;
    this.last = 0;
    const tick = now => {
      this.frameRequest = 0;
      if (this.destroyed) return;
      const delta = Math.min(0.05, this.last ? (now - this.last) / 1000 : 0.016);
      this.last = now;
      this.#frame(delta);
      if ((!this.paused || this.fade < 1) && !document.hidden && this.element.isConnected) this.frameRequest = requestAnimationFrame(tick);
    };
    this.frameRequest = requestAnimationFrame(tick);
  }

  #frame(delta) {
    const { hero, foe } = this.figures;
    if (!this.statics || !foe && !hero) return;
    if (!this.element.clientWidth) return;
    this.time += this.motion ? delta : 0;
    this.fade = this.motion ? Math.min(1, (performance.now() - this.enteredAt) / 250) : 1;
    const duel = this.mode === 'duel';
    const actors = [], lights = [];
    const place = (figure, side, id) => {
      if (!figure) return;
      const { look } = figure;
      const direction = side === 'hero' ? 1 : -1;
      const seat = duel ? this.seats[side] : { x: 0, z: 0 }, z = seat.z;
      // The fallen sink, then are gone.
      const sunk = figure.fell === undefined ? 0 : Math.max(0, (this.motion ? this.time : Infinity) - figure.fell) / FALL_SECONDS;
      if (sunk >= 1) return;
      let x = seat.x, clip = 'idle', clipTime = this.motion ? this.time + id : 0, once = false;
      const since = this.time - (figure.strike ?? -10);
      if (since >= 0 && since < STRIKE_SECONDS) {
        // Only whoever strikes with the hand crosses the ground; a spell is sent from afar.
        const near = !figure.act || figure.act.fx === 'slash' || ['smash', 'thrust', 'slash'].includes(figure.act.clip);
        if (near && duel) x += direction * Math.sin((since / STRIKE_SECONDS) * Math.PI) * (side === 'hero' ? 1.5 : 1.3);
        clip = side === 'hero' && figure.act?.clip || 'strike'; clipTime = since; once = true;
      }
      const hurt = this.time - (figure.hurt ?? -10);
      const flash = hurt >= 0 && hurt < 0.35 ? (1 - hurt / 0.35) * 0.85 : 0;
      if (flash) x -= direction * Math.sin(hurt * 45) * 0.12;
      if (side === 'hero' && hurt >= 0 && hurt < STRIKE_SECONDS && clip === 'idle') { clip = 'hurt'; clipTime = hurt; once = true; }
      const hover = look.hover ? look.hover + Math.sin(this.time * 3) * 0.12 : 0, low = sunk * (look.tall || 2.4);
      if (duel && side === this.aim && this.crowd > 1 && !sunk) actors.push({ model: 'disc', id: 2004, x: seat.x, y: 0.03, z, yaw: this.time * 0.8, scale: [1.5, 1, 1.1], tint: [1, 0.78, 0.3, 1], cls: CLS.EMISSIVE, flat: true, clip: 'idle', clipTime: 0, radius: 3 });
      const yaw = duel ? direction * (Math.PI / 2) * (look.faced ? 0.5 : 0.82) : look.turning ? 0.35 + (this.motion ? Math.sin(this.time * 0.5) * 1.1 : 0) : 0.35;
      // It gathers itself, strikes at half the run-up, and gives under a blow.
      const pose = { t: this.motion ? this.time + id : 0, hit: striking(since) - (flash ? 0.45 * flash : 0) };
      for (const part of alive(look, pose)) {
        if (part.far) continue;
        const [dx, dz] = turnedBy(part, yaw);
        actors.push({ ...part, id, x: x + dx, y: (part.y || 0) + hover - low, z: z + dz, yaw: yaw + (part.yaw || 0), clip, clipTime, once, flash, radius: 8 });
      }
    };
    place(hero, 'hero', 1999);
    place(foe, 'foe', 2001);
    if (duel) for (let index = 1; index < this.crowd; index++) place(this.figures[sideOf(index)], sideOf(index), 2010 + index);
    // The companion stays behind the traveller, and has an opinion.
    if (duel && this.figures.friend) {
      const { look } = this.figures.friend, yaw = 1.15, since = this.time - (this.figures.friend.strike ?? -10), run = since >= 0 && since < 0.7 && this.figures.friend.act?.fx !== 'heal' ? Math.sin(since / 0.7 * Math.PI) : 0,
        home = this.seats.hero.x - 1.25, back = home + ((this.seats[this.figures.friend.toward]?.x ?? 0) - 1 - home) * run;
      for (const part of alive(look, { t: this.motion ? this.time : 0, hit: striking(since) })) { const [dx, dz] = turnedBy(part, yaw); actors.push({ ...part, id: 2003, x: back + dx, y: (part.y || 0) + (look.hover || 0) + (this.motion ? Math.abs(Math.sin(this.time * 2.2)) * 0.05 : 0), z: 0.75 + dz, yaw: yaw + (part.yaw || 0), clip: 'idle', clipTime: this.motion ? this.time : 0, radius: 8 }); }
    }
    if (duel && this.effects?.length) {
      const stand = side => ({ x: side === 'friend' ? this.seats.hero.x - 1.25 : this.seats[side]?.x ?? 0, z: this.seats[side]?.z || 0, tall: this.figures[side]?.look.tall || 2.4 });
      this.effects = this.effects.filter(one => this.time - one.at < FX_SECONDS);
      for (const [n, one] of this.effects.entries()) {
        const from = stand(one.from), to = stand(one.to), { parts, light } = drawFx(one.fx, one.element, this.time - one.at, from, to, one.hits);
        // The effects are drawn on one line; the ranks bend it.
        const depth = x => from.z + (to.z - from.z) * Math.max(0, Math.min(1, (x - from.x) / (to.x - from.x || 1)));
        for (const part of parts) actors.push({ ...part, z: part.z + depth(part.x), id: 2100 + n });
        if (light) lights.push(light);
      }
    }
    // In a fight the second lamp is almost white: a creature is known by its colours.
    lights.push({ x: -2.5, y: 3, z: 3, color: [1.1, 0.75, 0.45], radius: 9 }, { x: 3.5, y: 2.5, z: 2.5, color: duel ? [0.78, 0.76, 0.86] : [0.35, 0.5, 1], radius: 8 });

    const width = this.canvas.width, height = this.canvas.height;
    const all = Array.from({ length: this.crowd || 1 }, (_, index) => this.figures[sideOf(index)]?.look.tall || 0), tallest = Math.max(2.4, ...all, hero?.look.tall || 0), span = duel && this.span;
    const bustTall = foe?.look.figure || foe?.look.tall || 2.4;
    // Frame both fighters whatever the size of the panel.
    const upp = duel
      ? Math.max((span ? span.right - span.left : tallest * 0.85 * 2 + 4.5) / width, (tallest * 1.3 + 0.6) / height)
      : Math.max((bustTall * (foe?.look.crest ? 1.42 : foe?.look.whole ? 1.3 : 0.95)) / height, foe?.look.whole ? ((foe.look.around || 0) * 2.15) / width : 0);
    // Several: the picture slides toward them, no further than it must.
    this.lookAt = span ? Math.max(0, (span.left + span.right) / 2) : 0; this.upp = upp;
    for (const spot of this.element.querySelectorAll('.aim-spot')) { const side = spot.dataset.side, half = Math.max(0.5, (this.figures[side]?.look.tall || 2) * 0.32) / (width * upp); spot.style.left = `${((this.#across(side) - half) * 100).toFixed(1)}%`; spot.style.width = `${(half * 200).toFixed(1)}%`; }
    this.renderer.draw({
      camera: { x: this.lookAt, y: duel ? tallest * 0.62 : bustTall * (foe?.look.crest ? 0.62 : foe?.look.whole ? 0.55 : 0.7) + (foe?.look.hover || 0), z: 0, pitch: duel ? 0.3 : 0.14, unitsPerPixel: upp },
      time: this.time, environment: environment(this.night, this.indoor, this.hall || this.sunless), statics: this.statics, actors, lights,
      particles: null, hero: null, mist: this.night ? 0.22 : 0.1, wind: this.motion, night: this.night, moonX: 3, fade: this.fade,
    });
  }

  destroy() {
    this.destroyed = true;
    cancelAnimationFrame(this.frameRequest);
    this.observer?.disconnect();
    this.renderer?.destroy();
    this.element.remove();
  }
}
