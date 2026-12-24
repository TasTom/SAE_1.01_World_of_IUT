// Painter for the tile atlas. One authored tile becomes two characters wide and
// one row tall, which keeps the cell square, so the whole map reads at once.
//
// Layers, from back to front:
//   1. a smoothed terrain-colour field with no glyph marks,
//   2. the authored glyphs, lit by moon or sun and local fires,
//   3. drifting cloud shadows,
//   4. animated water, travellers and landmarks,
//   5. a vignette that closes the frame.

import { INKS } from './ascii-scene.mjs';
import { WIDTH, HEIGHT } from './world.mjs';
import { TILE_COLS, labelIsBaked } from './tile-scene.mjs';

const rgbOf = ink => [1, 3, 5].map(i => parseInt(INKS[ink].slice(i, i + 2), 16));
const clamp = (value, low, high) => Math.max(low, Math.min(high, value));

const ENTITY_COLOR = {
  enemy: [224, 113, 95], portal: [127, 195, 217], chest: [224, 185, 117],
  herb: [166, 209, 138], resource: [224, 185, 117], runes: [201, 182, 242],
  puzzle: [201, 182, 242], rift: [201, 182, 242], lore: [201, 182, 242],
  npc: [240, 215, 154], door: [226, 224, 194],
};

export class TileCanvas {
  constructor(canvas, scene) {
    this.canvas = canvas;
    this.scene = scene;
    this.ctx = canvas.getContext ? canvas.getContext('2d', { alpha: false }) : null;
    this.width = 1; this.height = 1; this.dpr = 1;
    this.fontSize = 12; this.night = true; this.dirty = true;
    this.base = null; this.baseKey = '';
    this.tileColor = new Uint8Array(WIDTH * HEIGHT * 3);
    this.camera = { x: 0, y: 0 };
  }

  get cells() {
    const size = this.fontSize;
    const cw = size * 0.6;
    return { size, cw, ch: cw * 2 };
  }

  resize(width, height, dpr = 1) {
    this.width = Math.max(1, width);
    this.height = Math.max(1, height);
    this.dpr = Math.min(2, dpr);
    this.canvas.width = Math.round(this.width * this.dpr);
    this.canvas.height = Math.round(this.height * this.dpr);
    this.dirty = true;
  }

  warmAt(x, y) {
    let warm = 0;
    for (const light of this.scene.lights) {
      const d = Math.hypot(x - light.x, (y - light.y) * 0.55) / Math.max(1, light.r);
      if (d < 1) warm += (1 - d) ** 2 * light.power;
    }
    return warm;
  }

  shade(tx, ty, ink, warm, shadowed) {
    const [br, bg, bb] = rgbOf(ink);
    const night = this.night;
    const ambient = night ? 0.95 : 1.02;
    // Daylight casts a crisper shadow than moonlight.
    const lit = clamp(ambient + warm * 2.5, 0, 1.8) * (shadowed ? (night ? 0.82 : 0.72) : 1);
    const r = clamp(br * lit * (night ? 0.92 : 1) + 150 * Math.min(0.92, warm), 0, 255);
    const g = clamp(bg * lit * (night ? 0.98 : 1) + 96 * Math.min(0.86, warm), 0, 255);
    const b = clamp(bb * lit * (night ? 1.05 : 1) + 40 * Math.min(0.72, warm), 0, 255);
    return [Math.round(r), Math.round(g), Math.round(b)];
  }

  buildBase(cw, ch) {
    const scene = this.scene;
    const width = scene.width * cw, height = scene.height * ch;
    const layer = document.createElement('canvas');
    layer.width = Math.max(1, Math.round(width * this.dpr));
    layer.height = Math.max(1, Math.round(height * this.dpr));
    const ctx = layer.getContext('2d');
    if (!ctx) return null;
    ctx.scale(this.dpr, this.dpr);
    ctx.fillStyle = '#0a1110';
    ctx.fillRect(0, 0, width, height);

    // Terrain colour field, smoothed from one pixel per tile.
    const fieldCanvas = document.createElement('canvas');
    fieldCanvas.width = WIDTH; fieldCanvas.height = HEIGHT;
    const fieldCtx = fieldCanvas.getContext('2d');
    if (fieldCtx) {
      const image = fieldCtx.createImageData(WIDTH, HEIGHT);
      // The scene stores RGB; ImageData is RGBA, so the copy is strided. The
      // ground stays under the glyphs' brightness in both lights, otherwise a
      // sunlit field swallows the walls and roofs drawn on top of it.
      const dim = this.night ? 0.74 : 0.86;
      for (let i = 0, p = 0; i < WIDTH * HEIGHT; i++, p += 3) {
        image.data[i * 4] = scene.ground[p] * dim;
        image.data[i * 4 + 1] = scene.ground[p + 1] * dim;
        image.data[i * 4 + 2] = scene.ground[p + 2] * dim;
        image.data[i * 4 + 3] = 255;
      }
      fieldCtx.putImageData(image, 0, 0);
      // Nearest neighbour keeps each authored tile's colour its own; a short
      // blur rounds the tile borders so surfaces read as ground, not squares.
      ctx.imageSmoothingEnabled = false;
      ctx.filter = `blur(${Math.max(1.5, this.fontSize * 0.22) * this.dpr}px)`;
      ctx.drawImage(fieldCanvas, 0, 0, WIDTH, HEIGHT, 0, 0, width, height);
      ctx.filter = 'none';
    }

    // Cast shadows, drawn before the glyphs so structures sit on the ground.
    ctx.fillStyle = 'rgba(4,8,8,0.28)';
    for (let ty = 0; ty < HEIGHT; ty++) {
      for (let tx = 0; tx < WIDTH; tx++) {
        if (!scene.area.blocked[ty][tx]) continue;
        ctx.fillRect((tx * TILE_COLS + 0.55) * cw, (ty + 0.55) * ch, TILE_COLS * cw, ch * 0.72);
      }
    }

    ctx.font = `700 ${this.fontSize}px Consolas, "Liberation Mono", monospace`;
    ctx.textBaseline = 'middle';
    const blockedAt = (x, y) => x >= 0 && y >= 0 && x < WIDTH && y < HEIGHT && scene.area.blocked[y][x];
    for (let ty = 0; ty < HEIGHT; ty++) {
      for (let tx = 0; tx < WIDTH; tx++) {
        const ink = scene.inks[ty * scene.width + tx * TILE_COLS];
        const warm = this.warmAt(tx, ty);
        const shadowed = !blockedAt(tx, ty) && (blockedAt(tx - 1, ty) || blockedAt(tx, ty - 1));
        const [r, g, b] = this.shade(tx, ty, ink, warm, shadowed);
        const index = (ty * WIDTH + tx) * 3;
        this.tileColor[index] = r; this.tileColor[index + 1] = g; this.tileColor[index + 2] = b;
        ctx.fillStyle = `rgb(${r},${g},${b})`;
        for (let c = 0; c < TILE_COLS; c++) {
          const code = scene.glyphs[ty * scene.width + tx * TILE_COLS + c];
          if (code === 32) continue;
          ctx.fillText(String.fromCharCode(code), (tx * TILE_COLS + c) * cw, ty * ch + ch / 2);
        }
      }
    }
    this.base = layer;
    this.baseKey = `${this.fontSize}:${this.night}:${this.dpr}`;
    return layer;
  }

  layout() {
    const { cw, ch } = this.cells;
    return { cw, ch, mapW: this.scene.width * cw, mapH: this.scene.height * ch };
  }

  paint(state = {}, visual = { x: 0, y: 0 }, time = 0, animate = true, reduced = false) {
    const ctx = this.ctx;
    if (!ctx) return { cameraMoving: false };
    const { cw, ch, mapW, mapH } = this.layout();
    const key = `${this.fontSize}:${this.night}:${this.dpr}`;
    if (!this.base || this.baseKey !== key) this.buildBase(cw, ch);

    const vx = (visual?.x ?? 0) * TILE_COLS * cw + cw;
    const vy = (visual?.y ?? 0) * ch + ch;
    const targetX = mapW <= this.width ? (mapW - this.width) / 2 : clamp(vx - this.width / 2, 0, mapW - this.width);
    const targetY = mapH <= this.height ? (mapH - this.height) / 2 : clamp(vy - this.height / 2, 0, mapH - this.height);
    const moving = Math.abs(this.camera.x - targetX) > 0.5 || Math.abs(this.camera.y - targetY) > 0.5;
    this.camera.x += (targetX - this.camera.x) * 0.35;
    this.camera.y += (targetY - this.camera.y) * 0.35;
    if (Math.abs(this.camera.x - targetX) < 0.5) this.camera.x = targetX;
    if (Math.abs(this.camera.y - targetY) < 0.5) this.camera.y = targetY;

    ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    ctx.fillStyle = '#060b0b';
    ctx.fillRect(0, 0, this.width, this.height);
    ctx.imageSmoothingEnabled = true;
    if (this.base) {
      // The cached layer is rasterised at device resolution, so the source
      // rectangle is converted back with the base's own scale.
      const sx = this.base.width / Math.max(1, mapW);
      const sy = this.base.height / Math.max(1, mapH);
      ctx.drawImage(this.base, this.camera.x * sx, this.camera.y * sy, this.width * sx, this.height * sy, 0, 0, this.width, this.height);
    }

    const scene = this.scene;
    ctx.textBaseline = 'middle';
    ctx.font = `700 ${this.fontSize}px Consolas, "Liberation Mono", monospace`;

    // Animated water: only the cells inside the viewport are repainted.
    const phase = Math.floor(time / 420);
    const firstCol = Math.max(0, Math.floor(this.camera.x / cw));
    const lastCol = Math.min(scene.width - 1, Math.ceil((this.camera.x + this.width) / cw));
    const firstRow = Math.max(0, Math.floor(this.camera.y / ch));
    const lastRow = Math.min(scene.height - 1, Math.ceil((this.camera.y + this.height) / ch));
    for (let ty = firstRow; ty <= lastRow; ty++) {
      for (let tx = firstCol; tx <= lastCol; tx++) {
        const index = ty * scene.width + tx;
        if (!scene.water[index]) continue;
        const tileX = Math.floor(tx / TILE_COLS);
        const colour = this.tileColor.slice((ty * WIDTH + tileX) * 3, (ty * WIDTH + tileX) * 3 + 3);
        const wave = Math.sin(tx * 0.6 + ty * 0.9 + phase * 1.7);
        const glyph = wave > 0.55 ? '~' : wave < -0.5 ? '-' : '~';
        ctx.fillStyle = `rgb(${colour[0]},${colour[1]},${colour[2]})`;
        ctx.fillText(glyph, (tx - this.camera.x / cw) * cw, (ty - this.camera.y / ch) * ch + ch / 2);
      }
    }

    // Cloud shadows drift across the whole map, so the light has weather in it.
    if (animate && !reduced) {
      ctx.save();
      ctx.globalCompositeOperation = 'multiply';
      for (let c = 0; c < 3; c++) {
        const cx = ((time / 90 + c * 900) % (mapW + 900)) - 450 - this.camera.x;
        const cy = (mapH * (0.2 + 0.28 * c)) - this.camera.y;
        const radius = 260 + 80 * c;
        const grad = ctx.createRadialGradient(cx, cy, radius * 0.2, cx, cy, radius);
        grad.addColorStop(0, 'rgba(126,134,146,0.88)');
        grad.addColorStop(1, 'rgba(255,255,255,1)');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, this.width, this.height);
      }
      ctx.restore();
    }

    // Fire bloom sits over the glyphs, not under them.
    if (this.night) {
      for (const light of scene.lights) {
        if (light.power < 0.5) continue;
        const cx = light.x * TILE_COLS * cw - this.camera.x;
        const cy = light.y * ch - this.camera.y;
        const radius = light.r * TILE_COLS * cw * 1.2;
        if (cx + radius < 0 || cy + radius < 0 || cx - radius > this.width || cy - radius > this.height) continue;
        const flicker = 0.9 + 0.1 * Math.sin(time / 130 + light.x);
        const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, radius);
        grad.addColorStop(0, `rgba(255,178,92,${0.2 * light.power * flicker})`);
        grad.addColorStop(0.45, `rgba(214,122,50,${0.08 * light.power * flicker})`);
        grad.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = grad;
        ctx.fillRect(cx - radius, cy - radius, radius * 2, radius * 2);
      }
    }

    // Landmarks and townsfolk.
    const drawGlyph = (gx, gy, glyph, colour) => {
      const px = gx * TILE_COLS * cw - this.camera.x;
      const py = gy * ch - this.camera.y;
      if (px < -cw * 3 || py < -ch * 3 || px > this.width + cw * 3 || py > this.height + ch * 3) return;
      ctx.fillStyle = 'rgba(3,7,8,0.85)';
      ctx.fillText(glyph, px + 1.5, py + ch / 2 + 1.5);
      ctx.fillStyle = `rgb(${colour.join(',')})`;
      ctx.fillText(glyph, px, py + ch / 2);
    };
    for (const entity of scene.area.entities || []) {
      if (entity.glyph) drawGlyph(entity.x, entity.y, entity.glyph, ENTITY_COLOR[entity.type] || [226, 224, 194]);
    }

    // The traveller: two rows of character art with a contact shadow.
    const heroX = (visual?.x ?? 0) * TILE_COLS * cw + cw - this.camera.x;
    const heroY = (visual?.y ?? 0) * ch - this.camera.y;
    const bob = visual?.walking && !reduced && animate ? Math.round(Math.sin((visual.gaitPhase || 0) / 90) * 1.5) : 0;
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.beginPath();
    ctx.ellipse(heroX, heroY + ch * 1.05, cw * 1.5, ch * 0.35, 0, 0, Math.PI * 2);
    ctx.fill();
    const art = [' o ', '/|\\'];
    const heroColours = ['#ffe9b5', '#d7e2f0'];
    for (let r = 0; r < art.length; r++) {
      for (let c = 0; c < 3; c++) {
        const glyph = art[r][c];
        if (glyph === ' ') continue;
        const px = heroX - cw * 1.5 + c * cw;
        const py = heroY - (2 - r) * ch + bob;
        ctx.fillStyle = heroColours[r];
        ctx.fillText(glyph, px, py + ch / 2);
      }
    }
    if (!reduced && animate) {
      const glow = ctx.createRadialGradient(heroX, heroY, 0, heroX, heroY, cw * 5);
      glow.addColorStop(0, 'rgba(255,226,160,0.16)');
      glow.addColorStop(1, 'rgba(255,226,160,0)');
      ctx.fillStyle = glow;
      ctx.fillRect(heroX - cw * 5, heroY - cw * 5, cw * 10, cw * 10);
    }
    // A small marker keeps the traveller findable in the middle of a crowd.
    ctx.fillStyle = 'rgba(255,233,181,0.9)';
    ctx.fillText('v', heroX - cw * 0.5, heroY - ch * 2.1);

    // Signage that is not already written into the level matrix.
    if (scene.labels.length) {
      ctx.font = `700 ${Math.max(9, this.fontSize - 2)}px Consolas, monospace`;
      ctx.fillStyle = 'rgba(240,231,198,0.9)';
      for (const label of scene.labels) {
        if (labelIsBaked(scene.area, label.text)) continue;
        const px = label.x * TILE_COLS * cw - this.camera.x;
        const py = label.y * ch - this.camera.y;
        if (py < 0 || py > this.height) continue;
        ctx.fillText(label.text, px, py);
      }
    }

    const vignette = ctx.createRadialGradient(this.width / 2, this.height / 2, Math.min(this.width, this.height) * 0.35, this.width / 2, this.height / 2, Math.max(this.width, this.height) * 0.78);
    vignette.addColorStop(0, 'rgba(0,0,0,0)');
    vignette.addColorStop(1, 'rgba(3,7,10,0.42)');
    ctx.fillStyle = vignette;
    ctx.fillRect(0, 0, this.width, this.height);
    this.dirty = false;
    return { cameraMoving: moving };
  }

  dispose() {
    if (this.base) this.base.width = 0;
    this.base = null;
    this.canvas.width = 0;
  }
}
