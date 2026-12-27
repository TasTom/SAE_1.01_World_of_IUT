// Shows the drawing of world-map.mjs: a sheet of characters many screens wide, dragged
// and brought closer, with a button on each place. Workers draw it piece by piece, only
// where the reader looks; the whole view, stretched, waits under the missing pieces.
import { MAP_WIDTH, MAP_HEIGHT, drawWorldMap, mapSize, onMap } from '../world-map.mjs';

const CELL = [4, 7], FIRST = 32, COUNT = 95, CLOSER = [5.4, 9, 13.5], PIECE = { cols: 200, rows: 112 };
const alphabets = new Map(), drawings = new Map();
let crew = null, queue = [];

// The shape of every printable ASCII character at this size, as an ink mask.
function alphabet(w, h) {
  const key = w + 'x' + h;
  if (alphabets.has(key)) return alphabets.get(key);
  const canvas = document.createElement('canvas'); canvas.width = w * COUNT; canvas.height = h;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.font = `bold ${Math.round(h * 1.08)}px "Cascadia Mono", Consolas, "DejaVu Sans Mono", Menlo, monospace`;
  const advance = ctx.measureText('M').width || w;
  for (let i = 0; i < COUNT; i++) {
    ctx.save(); ctx.beginPath(); ctx.rect(i * w, 0, w, h); ctx.clip();
    ctx.translate(i * w + w / 2, h / 2); ctx.scale(Math.min(1.25, w * 1.02 / advance), 1);
    ctx.fillText(String.fromCharCode(FIRST + i), 0, 0); ctx.restore();
  }
  const pixels = ctx.getImageData(0, 0, canvas.width, h).data, mask = new Uint8Array(w * COUNT * h);
  for (let i = 0; i < mask.length; i++) mask[i] = pixels[i * 4 + 3];
  alphabets.set(key, mask); return mask;
}

export function paintMap(canvas, { cols, rows, glyphs, inks, backs }, ratio = 1) {
  const w = Math.max(3, Math.round(CELL[0] * ratio)), h = Math.max(5, Math.round(CELL[1] * ratio)), mask = alphabet(w, h), stride = w * COUNT;
  canvas.width = cols * w; canvas.height = rows * h;
  const ctx = canvas.getContext('2d'), image = ctx.createImageData(canvas.width, canvas.height), out = new Uint32Array(image.data.buffer);
  for (let row = 0; row < rows; row++) for (let col = 0; col < cols; col++) {
    const at = row * cols + col, ink = inks[at], back = backs[at], from = (glyphs[at] - FIRST) * w;
    const r = back >> 16, g = (back >> 8) & 255, b = back & 255, dr = (ink >> 16) - r, dg = ((ink >> 8) & 255) - g, db = (ink & 255) - b;
    for (let y = 0; y < h; y++) {
      let to = (row * h + y) * canvas.width + col * w, look = y * stride + from;
      for (let x = 0; x < w; x++, to++, look++) { const k = mask[look] / 255; out[to] = 0xff000000 | ((b + db * k) << 16) | ((g + dg * k) << 8) | (r + dr * k); }
    }
  }
  ctx.putImageData(image, 0, 0);
}

const draw = ({ known, scale, part }) => drawWorldMap({ state: id => known.state[id], lit: id => known.lit[id], lair: id => known.lair[id], scale, part });
function finish(job, drawing) {
  drawings.set(job.key, drawing);
  while (drawings.size > 90) drawings.delete(drawings.keys().next().value);
  job.done(drawing);
}
function hire() {
  if (crew) return;
  crew = [];
  try {
    for (let i = Math.max(1, Math.min(4, (navigator.hardwareConcurrency || 2) - 1)); i > 0; i--) {
      const member = { worker: new Worker(new URL('./map-worker.mjs', import.meta.url), { type: 'module' }), job: null };
      member.worker.onmessage = ({ data }) => { const { job } = member; member.job = null; if (job) finish(job, data.drawing); dispatch(); };
      // Without its worker, the page draws by itself, one piece at a time.
      member.worker.onerror = () => { crew = crew.filter(other => other !== member); if (member.job) queue.unshift(member.job); dispatch(); };
      crew.push(member);
    }
  } catch { crew = []; }
}
let alone = false;
function dispatch() {
  if (!queue.length) return;
  if (!crew.length) {
    if (alone) return;
    alone = true; setTimeout(() => { alone = false; const job = queue.shift(); if (job) finish(job, draw(job)); dispatch(); }, 20); return;
  }
  for (const member of crew) if (!member.job && queue.length) { member.job = queue.shift(); const { key, known, scale, part } = member.job; member.worker.postMessage({ key, known, scale, part }); }
}

// pins and letters: [{ id, at, element }]. `focus`: the spot to show first. `state` is
// kept by the caller, so the map comes back as it was when the panel is built again.
export function mapView({ known, pins, letters = [], focus, state }) {
  const make = (tag, name) => { const element = document.createElement(tag); element.className = name; return element; };
  const frame = make('div', 'map-frame'), sheet = make('div', 'map-sheet'), base = make('canvas', 'map-base'), tiles = make('div', 'map-tiles'), note = make('p', 'map-note');
  const mini = make('div', 'map-mini'), small = make('canvas', ''), lens = make('div', 'map-lens');
  for (const element of [base, tiles, mini]) element.setAttribute('aria-hidden', 'true');
  note.textContent = 'La carte se dessine…'; mini.append(small, lens); sheet.append(base, tiles); frame.append(sheet, note);
  state.zoom ??= 1; state.centre ??= onMap(focus);
  const knownKey = JSON.stringify(known), ratio = Math.min(2, window.devicePixelRatio || 1), shown = new Map();
  let perUnit = 0, baseScale = 0;
  for (const { at, element } of [...letters, ...pins]) { const [x, y] = onMap(at); element.style.left = x * 100 + '%'; element.style.top = y * 100 + '%'; sheet.append(element); }

  function ask(scale, part, done) {
    const key = [scale, part.col, part.row, part.cols, part.rows, knownKey].join('|'), ready = drawings.get(key);
    if (ready) { drawings.delete(key); drawings.set(key, ready); done(ready); return; }
    hire(); queue.push({ key, known, scale, part, done, owner: tiles }); dispatch();
  }
  const fit = () => Math.max(frame.clientWidth, frame.clientHeight * MAP_WIDTH / MAP_HEIGHT, 860) / MAP_WIDTH;
  // Asks for the pieces in sight, nearest to the middle first, and forgets the others.
  function fill() {
    if (!perUnit || !frame.isConnected) return;
    const wanted = new Map();
    if (state.zoom) {
      const scale = perUnit / CELL[0], whole = mapSize(scale), w = PIECE.cols * CELL[0], h = PIECE.rows * CELL[1], near = 60;
      for (let y = Math.max(0, Math.floor((frame.scrollTop - near) / h)); y * PIECE.rows < whole.rows && y * h < frame.scrollTop + frame.clientHeight + near; y++) for (let x = Math.max(0, Math.floor((frame.scrollLeft - near) / w)); x * PIECE.cols < whole.cols && x * w < frame.scrollLeft + frame.clientWidth + near; x++) {
        const part = { col: x * PIECE.cols, row: y * PIECE.rows, cols: Math.min(PIECE.cols, whole.cols - x * PIECE.cols), rows: Math.min(PIECE.rows, whole.rows - y * PIECE.rows) };
        wanted.set([scale, x, y].join(), { scale, part, away: Math.hypot((x + 0.5) * w - frame.scrollLeft - frame.clientWidth / 2, (y + 0.5) * h - frame.scrollTop - frame.clientHeight / 2) });
      }
    }
    // Pieces drawn earlier stay for a while; those of another zoom go.
    const now = state.zoom ? perUnit / CELL[0] + ',' : '';
    for (const [key, canvas] of shown) if (!wanted.has(key) && (!now || !key.startsWith(now) || shown.size > 24 || !canvas.width)) { canvas.remove(); shown.delete(key); }
    queue = queue.filter(job => job.owner !== tiles || job.base || shown.has(job.tile));
    for (const [key, { scale, part }] of [...wanted].sort((a, b) => a[1].away - b[1].away)) {
      if (shown.has(key)) continue;
      const canvas = document.createElement('canvas'); canvas.width = 0;
      canvas.style.cssText = `left:${part.col * CELL[0]}px;top:${part.row * CELL[1]}px;width:${part.cols * CELL[0]}px;height:${part.rows * CELL[1]}px`;
      shown.set(key, canvas); tiles.append(canvas);
      const before = queue.length;
      ask(scale, part, drawing => { if (shown.get(key) === canvas) paintMap(canvas, drawing, ratio); });
      if (queue.length > before) queue.at(-1).tile = key;
    }
  }
  function drawBase() {
    const scale = Math.round(fit() / CELL[0] * 200) / 200; if (scale === baseScale) return;
    baseScale = scale; const whole = mapSize(scale), before = queue.length;
    ask(scale, { col: 0, row: 0, ...whole }, drawing => {
      if (scale !== baseScale) return;
      paintMap(base, drawing, ratio); note.hidden = true;
      small.width = 520; small.height = Math.round(520 * MAP_HEIGHT / MAP_WIDTH); const ctx = small.getContext('2d'); ctx.imageSmoothingQuality = 'high'; ctx.drawImage(base, 0, 0, small.width, small.height);
    });
    if (queue.length > before) { queue.at(-1).base = true; queue.unshift(queue.pop()); }
  }
  const spot = (px = frame.clientWidth / 2, py = frame.clientHeight / 2) => [(frame.scrollLeft + px) / sheet.offsetWidth, (frame.scrollTop + py) / sheet.offsetHeight];
  function follow() {
    lens.style.cssText = `left:${frame.scrollLeft / sheet.offsetWidth * 100}%;top:${frame.scrollTop / sheet.offsetHeight * 100}%;width:${Math.min(1, frame.clientWidth / sheet.offsetWidth) * 100}%;height:${Math.min(1, frame.clientHeight / sheet.offsetHeight) * 100}%`;
    mini.hidden = !state.zoom;
  }
  // Keeps the same spot of the world under the same point of the frame.
  function layout(centre, px = frame.clientWidth / 2, py = frame.clientHeight / 2) {
    if (!frame.clientWidth) return;
    drawBase(); perUnit = state.zoom ? CLOSER[state.zoom - 1] : fit();
    const whole = mapSize(perUnit / CELL[0]); sheet.style.width = whole.cols * CELL[0] + 'px'; sheet.style.height = whole.rows * CELL[1] + 'px'; sheet.dataset.zoom = state.zoom;
    frame.scrollLeft = centre[0] * sheet.offsetWidth - px; frame.scrollTop = centre[1] * sheet.offsetHeight - py;
    state.centre = spot(); follow(); fill();
  }
  const zoom = (by, px, py) => {
    const next = Math.max(0, Math.min(CLOSER.length, state.zoom + by)); if (next === state.zoom || !perUnit) return;
    const centre = spot(px, py); state.zoom = next; layout(centre, px, py);
  };
  new ResizeObserver(() => { if (frame.isConnected) layout(state.centre); }).observe(frame);
  let soon = 0;
  frame.addEventListener('scroll', () => {
    if (!perUnit) return;
    state.centre = spot(); follow();
    soon ||= setTimeout(() => { soon = 0; fill(); }, 70);
  }, { passive: true });
  let turned = 0;
  frame.addEventListener('wheel', event => {
    event.preventDefault();
    if (event.timeStamp - turned < 180) return;
    turned = event.timeStamp; const box = frame.getBoundingClientRect(); zoom(event.deltaY < 0 ? 1 : -1, event.clientX - box.left, event.clientY - box.top);
  }, { passive: false });
  // A mouse drags the sheet; a finger scrolls it natively.
  let grip = null, dragged = false;
  frame.addEventListener('pointerdown', event => { if (event.pointerType !== 'mouse' || event.button) return; grip = [event.clientX, event.clientY, frame.scrollLeft, frame.scrollTop]; dragged = false; });
  frame.addEventListener('pointermove', event => {
    if (!grip) return;
    if (!event.buttons) { grip = null; return; }
    const dx = event.clientX - grip[0], dy = event.clientY - grip[1];
    if (!dragged && Math.hypot(dx, dy) < 5) return;
    if (!dragged) { dragged = true; frame.setPointerCapture(event.pointerId); frame.classList.add('dragging'); }
    frame.scrollLeft = grip[2] - dx; frame.scrollTop = grip[3] - dy;
  });
  const release = () => { grip = null; frame.classList.remove('dragging'); };
  frame.addEventListener('pointerup', release); frame.addEventListener('pointercancel', release);
  frame.addEventListener('click', event => { if (dragged) { dragged = false; event.preventDefault(); event.stopPropagation(); } }, true);
  frame.addEventListener('dblclick', event => { if (event.target.closest('.map-pin')) return; const box = frame.getBoundingClientRect(); zoom(1, event.clientX - box.left, event.clientY - box.top); });
  // The small map leads anywhere at once.
  const jump = event => { const box = mini.getBoundingClientRect(); layout([(event.clientX - box.left) / box.width, (event.clientY - box.top) / box.height]); };
  mini.addEventListener('pointerdown', event => { event.preventDefault(); mini.setPointerCapture(event.pointerId); jump(event); });
  mini.addEventListener('pointermove', event => { if (event.buttons) jump(event); });
  return { element: frame, mini, zoom, centre: at => layout(onMap(at)) };
}
