// The passage between two places: a still of the one being left fades to black,
// the name of the new one shows, then the view opens. Timings live in game.css.
const LENGTH = 1300, HIDDEN = 650; // ms: whole passage, and how long the way is barred

export class Passage {
  constructor(host) { this.host = host; this.until = 0; }

  get busy() { return performance.now() < this.until; }

  play(source, name, detail) {
    this.clear();
    const layer = document.createElement('div');
    layer.className = 'passage';
    layer.setAttribute('aria-hidden', 'true');
    const still = document.createElement('canvas');
    still.width = source.width; still.height = source.height;
    // Must run in the same task as the draw, while the WebGL image is still readable.
    still.getContext('2d').drawImage(source, 0, 0);
    const veil = document.createElement('div');
    veil.className = 'passage-veil';
    const title = document.createElement('div');
    title.className = 'passage-title';
    const heading = document.createElement('strong'), line = document.createElement('span');
    heading.textContent = name; line.textContent = detail;
    title.append(heading, line);
    layer.append(still, veil, title);
    this.host.append(layer);
    this.layer = layer;
    this.until = performance.now() + HIDDEN;
    this.timer = setTimeout(() => this.clear(), LENGTH);
  }

  clear() {
    clearTimeout(this.timer);
    this.layer?.remove();
    this.layer = null; this.until = 0;
  }
}
