// The live 3D view of the current place: follows the engine state, animates the
// figures between tiles and never owns any rule.
import { AsciiRenderer, supportsAscii3d } from './renderer.mjs';
import { alive, turnedBy } from './beasts.mjs';
import { sharedLibrary } from './models.mjs';
import { buildScene } from './world-scene.mjs';
import { environment } from './biomes.mjs';
import { entityLook, foeLook, partLook, heroLook, strayLook } from './actors.mjs';
import { packOf } from '../packs.mjs';
import { outfitOf } from './outfits.mjs';
import { Particles } from './particles.mjs';
import { entities, nearby } from '../engine.mjs';
import { Passage } from './transition.mjs';
import { areaFor, walkable, ENEMIES, REGION_BY_ID, WORLD } from '../world.mjs';
import { DIRECTION_VECTORS } from '../movement.mjs';
import { de } from '../words.mjs';

export const PITCH = (50 * Math.PI) / 180;
const TILES_ACROSS = [31, 23, 17];
const STEP_SECONDS = 0.19;
// Seen from above, a standing figure loses a third of its height. Stretch it back.
export const UPRIGHT = 1.22;
export const upright = part => {
  const [x, y, z] = Array.isArray(part.scale) ? part.scale : [part.scale, part.scale, part.scale];
  if (part.turn) return { ...part, turn: part.turn.map((v, i) => (i % 3 === 1 ? v * UPRIGHT : v)) };
  return { ...part, scale: [x, y * UPRIGHT, z] };
};

const angleTo = (from, to, amount) => from + Math.atan2(Math.sin(to - from), Math.cos(to - from)) * Math.min(1, amount);

export function cellSize(ratio) {
  // Small glyphs: a figure needs about fifteen rows to show head, arms and legs.
  return [Math.max(4, Math.round(4 * ratio)), Math.max(6, Math.round(7 * ratio))];
}

export function regionThemeOf(area, game) {
  const id = area.region || (area.generated ? game?.campaign.expedition.region : null);
  return id ? REGION_BY_ID[id]?.theme : null;
}

export class GameView {
  constructor({ interactive = true, onError } = {}) {
    this.element = document.createElement('div');
    this.element.className = 'view';
    this.canvas = document.createElement('canvas');
    this.canvas.className = 'view-canvas';
    this.labels = document.createElement('div');
    this.labels.className = 'view-labels';
    this.labels.setAttribute('aria-hidden', 'true');
    this.notice = document.createElement('p');
    this.notice.className = 'view-notice';
    this.notice.textContent = 'Le monde se dessine…';
    this.element.append(this.canvas, this.labels, this.notice);
    if (interactive) {
      this.canvas.tabIndex = 0;
      this.canvas.setAttribute('role', 'img');
    }
    this.options = { motion: true, night: true, zoom: 1 };
    this.onError = onError;
    this.supported = supportsAscii3d();
    this.figures = new Map();
    this.tags = new Map();
    this.particles = new Particles();
    this.camera = null;
    this.paused = false;
    this.time = 0;
    this.last = 0;
    this.fade = 0;
    if (!this.supported) return;
    this.observer = new ResizeObserver(() => this.#resize());
    this.observer.observe(this.element);
    sharedLibrary().then(library => {
      if (this.destroyed) return;
      this.library = library;
      this.renderer = new AsciiRenderer(this.canvas, library);
      this.notice.remove();
      this.#resize();
      if (this.pending) this.pending();
      this.#start();
    }).catch(error => {
      this.notice.textContent = 'Impossible de dessiner le monde en 3D. ' + error.message;
      this.onError?.(error);
    });
  }

  configure(options) {
    Object.assign(this.options, options);
    this.#resize();
    this.#wake();
  }

  update(game) {
    this.game = game;
    this.pending = () => this.#sync();
    if (this.library) this.#sync();
  }

  // Title screen: a slow walk of the camera through a place, no rules involved.
  // `told`: the scene stands above a few lines of story, with its own traveller or none.
  showcase(areaId, hero, { told = false, look = 'traveler', outfit = null } = {}) {
    this.pending = () => {
      const area = WORLD[areaId];
      this.#enter(areaId, area, area.entities);
      this.game = null;
      this.shown = area;
      this.hero = { x: hero.x + 0.5, z: hero.y + 0.5, tx: hero.x + 0.5, tz: hero.y + 0.5, yaw: -0.5, moving: 0, clock: 0 };
      this.heroLook = look ? heroLook(this.library, look, outfit || undefined) : { parts: [] };
      this.told = told; this.camera = null;
      this.figures.clear();
      for (const entity of [...area.entities, ...(area.crew || []).filter(e => !e.opens && !e.stray)]) this.#figure(entity, {});
      this.cinematic = true;
    };
    if (this.library) this.pending();
  }

  turn(direction) {
    const vector = DIRECTION_VECTORS[direction];
    if (vector && this.hero) this.hero.facing = Math.atan2(vector[0], vector[1]);
  }

  pause(paused) {
    this.paused = !!paused;
    this.#wake();
  }

  #enter(key, area, list) {
    if (this.sceneKey === key) return false;
    // Keep a still of the place being left, so the passage can fade from it.
    const leaving = this.scene && !this.cinematic && this.options.motion && this.game && this.element.isConnected;
    if (leaving) this.#frame(0);
    this.sceneKey = key;
    // Coming back from a house or a village must not rebuild a large zone.
    this.scenes ??= new Map();
    const scene = this.scenes.get(key) || buildScene(area, this.library, { regionTheme: regionThemeOf(area, this.game), entities: list });
    this.scenes.delete(key); this.scenes.set(key, scene);
    if (this.scenes.size > 4) this.scenes.delete(this.scenes.keys().next().value);
    this.scene = scene;
    this.renderer.setGround(scene.ground);
    // Started once the new place is built, so its timing is not eaten by that work.
    // Nothing has drawn since the frame above: the canvas still shows the old place.
    if (leaving) {
      this.passage ??= new Passage(this.element);
      this.passage.play(this.canvas, area.name, area.subtitle || area.province || '');
    }
    this.particles.reset(this.scene);
    this.figures.clear();
    this.camera = null;
    this.fade = 0;
    this.enteredAt = performance.now();
    return true;
  }

  #sync() {
    const game = this.game;
    if (!game) return;
    const area = areaFor(game);
    const key = area.generated ? `${area.id}:${game.campaign.expedition.region}:${game.campaign.expedition.seed}:${game.campaign.expedition.run}` : area.id;
    const list = entities(game);
    const entered = this.#enter(key, area, list);
    this.shown = area;
    this.cinematic = false;
    const tx = game.x + 0.5, tz = game.y + 0.5;
    if (entered || !this.hero) this.hero = { x: tx, z: tz, tx, tz, yaw: this.hero?.yaw || 0, moving: 0, clock: 0 };
    else this.#place(tx, tz);
    this.heroLook = heroLook(this.library, game.appearance, outfitOf(game));
    this.#company(game, entered);
    const seen = new Set();
    for (const entity of list) {
      seen.add(entity.id);
      this.#figure(entity, { game });
    }
    for (const id of this.figures.keys()) if (!seen.has(id)) this.figures.delete(id);
    this.canvas.setAttribute('aria-label', `Carte ${de(area.name)}. Vous : colonne ${Math.round(game.x)}, ligne ${Math.round(game.y)}. `
      + (nearby(game).map(e => e.name).join(', ') || 'Rien à portée.'));
    this.#wake();
  }

  // Walking updates only the hero; nothing else on screen needs rebuilding.
  follow(game) {
    if (!this.hero || this.game !== game || !this.scene) return this.update(game);
    this.#place(game.x + 0.5, game.y + 0.5);
  }

  // True while a passage to another place still hides the way.
  get travelling() { return !!this.passage?.busy; }

  #place(tx, tz) {
    const hero = this.hero, dx = tx - hero.x, dz = tz - hero.z, distance = Math.hypot(dx, dz);
    hero.tx = tx; hero.tz = tz;
    if (distance < 0.001) return;
    hero.facing = null;
    // A walked stride is shown at once; a longer jump is crossed or cut.
    if (distance < 0.6) { hero.x = tx; hero.z = tz; hero.heading = Math.atan2(dx, dz); hero.moving = 0.11; }
    else if (distance > 2.6) { hero.x = tx; hero.z = tz; }
  }

  // The companion walks where the traveller has walked, a little behind: never through a wall.
  #company(game, entered) {
    const id = game.strays?.friend || null;
    if (this.pet?.id === id && !entered) return;
    if (!id) { this.pet = null; return; }
    const { x, z } = this.hero, open = (i, j) => walkable(game.area, Math.round(game.x) + i, Math.round(game.y) + j, game.campaign.expedition);
    const [i, j] = [[-1, 0], [1, 0], [0, 1], [0, -1]].find(([a, b]) => open(a, b)) || [0, 0], far = open(i * 2, j * 2) ? 1.7 : 1, free = [i * far, j * far];
    const at = { x: x + free[0], z: z + free[1] };
    this.pet = { id, look: strayLook(this.library, id, true), ...at, yaw: this.hero.yaw || 0, trail: [at, { x, z }], moving: 0 };
  }
  #heel(delta, moving) {
    const { pet, hero } = this, last = pet.trail.at(-1);
    if (Math.hypot(hero.x - last.x, hero.z - last.z) > 0.12) pet.trail.push({ x: hero.x, z: hero.z });
    const left = () => pet.trail.reduce((sum, p, i, all) => sum + (i ? Math.hypot(p.x - all[i - 1].x, p.z - all[i - 1].z) : Math.hypot(p.x - pet.x, p.z - pet.z)), 0);
    // Far behind it runs, close by it stops: it never pushes.
    let step = Math.max(0, left() - 1.7); if (moving) step = Math.min(step, delta * (4 + step * 5));
    pet.moving = step > 0.001 ? 0.12 : Math.max(0, pet.moving - delta);
    while (step > 0.0001 && pet.trail.length) {
      const [next] = pet.trail, d = Math.hypot(next.x - pet.x, next.z - pet.z);
      if (d <= step) { pet.x = next.x; pet.z = next.z; step -= d; if (pet.trail.length === 1) break; pet.trail.shift(); }
      else { pet.heading = Math.atan2(next.x - pet.x, next.z - pet.z); pet.x += (next.x - pet.x) / d * step; pet.z += (next.z - pet.z) / d * step; step = 0; }
    }
    const want = pet.moving > 0 ? pet.heading ?? pet.yaw : Math.atan2(hero.x - pet.x, hero.z - pet.z);
    pet.yaw = moving ? angleTo(pet.yaw, want, delta * 9) : want;
  }

  #figure(entity, { game }) {
    const enemy = entity.enemy ? ENEMIES[entity.enemy] : null;
    const look = entityLook(this.library, entity, { enemy, game });
    // Those who travel together stand together, around the first, where there is ground.
    const pack = enemy ? packOf(entity).slice(1) : [];
    if (pack.length) {
      const open = ([i, j]) => walkable(game?.area ?? this.shown.id, entity.x + Math.sign(i), entity.y + Math.sign(j), game?.campaign.expedition), around = [[-0.95, -0.3], [0.95, -0.4], [0.1, -1], [-0.85, 0.7], [0.9, 0.65], [0, 1]].filter(open),
        // Long bodies need more room, without ever leaving the next tile.
        apart = Math.max(1, Math.min(1.45, ((look.ahead || 0) + (look.behind || 0)) * 0.7));
      look.company = pack.map((one, n) => ({ look: partLook(this.library, foeLook(this.library, ENEMIES[one.enemyId], one.enemyId), one.role), at: (around[n] || [0.3 * (n - 1), -0.3]).map(v => v * (around[n] ? apart : 1)), yaw: 0 }));
    }
    const old = this.figures.get(entity.id);
    this.figures.set(entity.id, {
      entity, look, id: old?.id ?? 2000 + this.figures.size,
      yaw: look.yaw ?? old?.yaw ?? ((entity.x * 7 + entity.y) % 5 - 2) * 0.35,
      phase: old?.phase ?? ((entity.x * 13 + entity.y * 7) % 17) / 5,
    });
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

  #start() {
    const tick = now => {
      this.frameRequest = 0;
      if (this.destroyed) return;
      const delta = Math.min(0.05, this.last ? (now - this.last) / 1000 : 0.016);
      this.last = now;
      this.#frame(delta);
      // A paused view (dialog open) finishes its fade, then rests.
      if ((!this.paused || this.fade < 1) && !document.hidden) this.frameRequest = requestAnimationFrame(tick);
    };
    this.tick = tick;
    this.visibility = () => this.#wake();
    document.addEventListener('visibilitychange', this.visibility);
    this.#wake();
  }

  #wake() {
    if (!this.tick || this.frameRequest || this.destroyed) return;
    this.last = 0;
    this.frameRequest = requestAnimationFrame(this.tick);
  }

  #frame(delta) {
    const { scene, hero } = this;
    if (!scene || !hero || !this.element.isConnected) return;
    const moving = this.options.motion;
    if (moving) this.time += delta;
    this.fade = moving ? Math.min(1, (performance.now() - this.enteredAt) / 280) : 1;

    // Constant walking speed, a little faster when a step was queued.
    const dx = hero.tx - hero.x, dz = hero.tz - hero.z, distance = Math.hypot(dx, dz);
    if (distance > 0.001) {
      const step = moving ? Math.min(distance, (delta / STEP_SECONDS) * Math.max(1, distance)) : distance;
      hero.x += (dx / distance) * step; hero.z += (dz / distance) * step;
      hero.heading = Math.atan2(dx, dz);
      hero.moving = 0.11;
    } else hero.moving = Math.max(0, hero.moving - delta);
    const want = hero.facing ?? hero.heading;
    if (want !== undefined && want !== null) hero.yaw = moving ? angleTo(hero.yaw, want, delta * 16) : want;
    hero.clock += delta;

    const [cw] = this.renderer.cell;
    const width = this.canvas.width, height = this.canvas.height;
    const cssWidth = width / this.ratio;
    const across = Math.max(9, Math.min(TILES_ACROSS[this.options.zoom], TILES_ACROSS[this.options.zoom] * Math.sqrt(cssWidth / 1400)));
    const upp = across / width;
    const halfX = (width * upp) / 2, halfZ = (height * upp) / 2 / Math.sin(PITCH);
    const clamp = (v, low, high) => (low > high ? (low + high) / 2 : Math.max(low, Math.min(high, v)));
    let goalX = clamp(hero.x, halfX - 5, scene.width - halfX + 5);
    let goalZ = clamp(hero.z - 0.7, halfZ - 6, scene.height - halfZ + 4);
    // On a tall screen a small map must not push the traveller under the controls.
    goalX = clamp(goalX, hero.x - halfX * 0.5, hero.x + halfX * 0.5);
    goalZ = clamp(goalZ, hero.z - halfZ * 0.22, hero.z + halfZ * 0.4);
    if (this.cinematic) {
      // Keep the camp fire clear of the title panel: beside it when wide, above it when narrow.
      const tall = height > width;
      goalX = hero.x + (this.told ? 0 : tall ? 1.5 : -halfX * 0.36) + Math.sin(this.time * 0.09) * 2.2;
      goalZ = hero.z + (this.told ? halfZ * 0.24 : tall ? halfZ * 0.3 : -2.5) + Math.cos(this.time * 0.07) * 1.2;
    }
    if (!this.camera || !moving) this.camera = { x: goalX, z: goalZ };
    else {
      const ease = 1 - Math.exp(-delta * 9);
      this.camera.x += (goalX - this.camera.x) * ease;
      this.camera.z += (goalZ - this.camera.z) * ease;
    }
    // Horizontally-moving figures are snapped to the cell grid so they stay crisp.
    const cell = cw * upp;
    const snap = v => Math.round(v / cell) * cell;

    const night = this.options.night;
    const actors = [], lights = [...scene.lights];
    const running = hero.moving > 0;
    for (const part of this.heroLook.parts) {
      actors.push({ ...upright(part), rim: 1, id: 1999, x: snap(hero.x), y: Math.max(0, scene.ground.heightAt(hero.x, hero.z)), z: hero.z, yaw: hero.yaw, clip: running ? 'run' : 'idle', clipTime: moving ? hero.clock : 0 });
    }
    if (this.pet && !this.cinematic) {
      this.#heel(delta, moving);
      const { pet } = this, { look } = pet, hop = moving ? (pet.moving > 0 ? Math.abs(Math.sin(this.time * 9)) * 0.13 : 0) + (look.hover ? Math.sin(this.time * 3) * 0.08 : 0) : 0;
      for (const part of alive(look, { t: moving ? this.time : 0 })) {
        const [dx, dz] = turnedBy(part, pet.yaw);
        actors.push({ ...upright(part), rim: 0.8, id: 1998, x: snap(pet.x) + dx, z: pet.z + dz, y: Math.max(0, scene.ground.heightAt(pet.x, pet.z)) + (part.y || 0) * UPRIGHT + (look.hover || 0) + hop, yaw: pet.yaw + (part.yaw || 0), clip: pet.moving > 0 ? 'run' : 'idle', clipTime: moving ? this.time : 0 });
      }
    }
    if (!scene.indoor) lights.push({ x: hero.x, y: 2.6, z: hero.z + 1.1, color: night ? [1.05, 0.82, 0.55] : [0.2, 0.18, 0.14], radius: 4.6 });

    for (const figure of this.figures.values()) {
      const { entity, look } = figure;
      const x = entity.x + 0.5, z = entity.y + 0.5;
      const reach = Math.hypot(hero.x - x, hero.z - z);
      if (look.facesHero && reach < (look.hostile ? 6 : 3.2)) figure.yaw = angleTo(figure.yaw, Math.atan2(hero.x - x, hero.z - z), delta * 6);
      const hover = (look.hover || 0) + (look.hover ? Math.sin(this.time * 3 + figure.phase) * 0.12 : 0);
      // Nobody sees a beast from the other end of the country: neither its breath nor its body.
      const near = Math.abs(x - this.camera.x) < halfX + 9 && Math.abs(z - this.camera.z) < halfZ + 9;
      for (const part of near ? alive(look, { t: moving ? this.time + figure.phase : 0 }) : []) {
        // A creature built of pieces turns as a whole.
        const [dx, dz] = look.built ? turnedBy(part, figure.yaw) : [part.dx || 0, part.dz || 0];
        actors.push({
          ...(look.rim ? upright(part) : part), ...(look.rim ? { rim: 0.7 } : {}), id: figure.id, giant: look.hostile && look.tall > 2.9,
          x: x + dx, z: z + dz,
          y: (part.y || 0) * (look.built ? UPRIGHT : 1) + hover + (part.bob ? Math.sin(this.time * 2.4 + figure.phase) * 0.14 : 0),
          yaw: part.spin ? this.time * 1.4 : look.parts[0].dx === undefined && (look.npc || look.hostile) || look.built ? figure.yaw + (part.yaw || 0) : part.yaw || 0,
          clip: 'idle', clipTime: moving ? this.time + figure.phase : 0,
        });
      }
      for (const [n, one] of near && look.company ? look.company.entries() : []) {
        const cx = x + one.at[0], cz = z + one.at[1], lift = (one.look.hover || 0) + (one.look.hover ? Math.sin(this.time * 3 + n * 2) * 0.12 : 0), k = one.look.live ? 0.8 : 0.88;
        one.yaw = reach < 6 ? Math.atan2(hero.x - cx, hero.z - cz) : figure.yaw + (n - 1) * 0.5;
        for (const part of alive(one.look, { t: moving ? this.time + figure.phase + n * 1.7 : 0 })) {
          const [dx, dz] = turnedBy(part, one.yaw), sized = { ...part, scale: Array.isArray(part.scale) ? part.scale.map(v => v * k) : part.scale * k };
          actors.push({ ...upright(sized), rim: 0.7, id: figure.id + 300 * (n + 1), x: cx + dx * k, z: cz + dz * k, y: ((part.y || 0) * UPRIGHT + lift) * k, yaw: one.yaw + (part.yaw || 0), clip: 'idle', clipTime: moving ? this.time + figure.phase + n : 0 });
        }
      }
      if (look.light) lights.push({ x, y: look.light.height, z: z + 0.2, color: look.light.color, radius: look.light.radius, flicker: look.light.flicker });
    }

    const statics = scene.statics;
    this.particles.step(moving ? delta : 0, this.time, this.camera, halfX, halfZ, [...this.figures.values()]);
    const environmentNow = environment(night, scene.indoor, scene.cave || scene.sunless);
    this.renderer.draw({
      camera: { x: this.camera.x, y: 0, z: this.camera.z, pitch: PITCH, unitsPerPixel: upp },
      time: this.time, environment: environmentNow, statics, actors, lights,
      particles: this.particles.data(), hero: [hero.x, 0.1, hero.z],
      mist: scene.mist * (night ? 1 : 0.5), wind: moving, night, moonX: this.camera.x + halfX * 0.42, fade: this.fade,
    });
    this.#tags(upp);
  }

  #tags() {
    if (!this.game || this.cinematic) { this.labels.replaceChildren(); this.tags.clear(); return; }
    const seen = new Set();
    const { hero } = this;
    const width = this.element.clientWidth, height = this.element.clientHeight;
    // A barrier is many bars and one name: only the nearest bar carries it.
    const away = e => Math.hypot(e.x + 0.5 - hero.x, e.y + 0.5 - hero.z), bars = new Map();
    for (const { entity } of this.figures.values()) {
      if (entity.type === 'gate' && !(away(entity) >= away(bars.get(entity.group) || { x: Infinity, y: 0 }))) bars.set(entity.group, entity);
    }
    for (const figure of this.figures.values()) {
      const { entity, look } = figure;
      if (entity.type === 'gate' && bars.get(entity.group) !== entity) continue;
      const reach = Math.max(Math.abs(entity.x + 0.5 - hero.x), Math.abs(entity.y + 0.5 - hero.z));
      const adjacent = reach < 1.6;
      const named = entity.type !== 'door' && (look.npc || look.hostile ? reach < (entity.type === 'townsfolk' ? 3.5 : 6.5) : adjacent);
      if (!named && !look.mark) continue;
      const [px, py] = this.renderer.project(entity.x + 0.5, look.tall * (look.rim ? UPRIGHT : 1) + 0.15, entity.y + 0.5).map(v => v / this.ratio);
      if (px < -40 || px > width + 40 || py < -20 || py > height + 20) continue;
      seen.add(entity.id);
      let tag = this.tags.get(entity.id);
      if (!tag) {
        tag = document.createElement('div');
        tag.append(document.createElement('b'), document.createElement('span'));
        this.labels.append(tag);
        this.tags.set(entity.id, tag);
      }
      const kind = look.hostile ? 'foe' : look.npc ? 'npc' : 'thing';
      const state = `tag ${kind}${named ? ' named' : ''}${adjacent ? ' adjacent' : ''}`;
      if (tag.className !== state) tag.className = state;
      const mark = look.hostile ? '' : look.mark || '';
      if (tag.firstChild.textContent !== mark) tag.firstChild.textContent = mark;
      const name = named ? entity.name + (look.company ? ` ×${look.company.length + 1}` : '') : '';
      if (tag.lastChild.textContent !== name) tag.lastChild.textContent = name;
      tag.style.transform = `translate(${Math.round(px)}px, ${Math.round(py)}px) translate(-50%, -100%)`;
    }
    for (const [id, tag] of this.tags) if (!seen.has(id)) { tag.remove(); this.tags.delete(id); }
  }

  destroy() {
    this.destroyed = true;
    cancelAnimationFrame(this.frameRequest);
    this.observer?.disconnect();
    if (this.visibility) document.removeEventListener('visibilitychange', this.visibility);
    this.renderer?.destroy();
    this.element.remove();
  }
}
