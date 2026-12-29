// The passage between two places: a still of the one being left sweeps behind an
// animated pure-ASCII curtain and ornate cartouche before opening onto the new scene.
// Timings live in game.css.
const LENGTH = 1300, HIDDEN = 650; // ms: whole passage, and how long the way is barred

const CURTAIN_ROWS = Object.freeze([
  '  .   *      :     .    +     *    .      :    *   .   +  ',
  '    ~    .      /\\    .    ~     :   .  /\\   .    ~     ',
  '  :    +   .   *    :    .   +     *   .    :   +    .  : ',
  '     .   ~    .   *   :    ~    .   *    ~    .   :   *   ',
  '  +    :    .   /\\   .   +   :    .   *    /\\   .   +    ',
  '    *    .  ~    :    .   *    ~    .   :    .  *    ~   .',
]);

const ORNAMENTS = Object.freeze({
  safe:  { top: '*---===<<  /\\  >>===---*', bot: '`---===<<  \\/  >>===---`' },
  wild:  { top: '+---:::<< /\\/\\ >>:::---+', bot: '`---:::<< \\/\\/ >>:::---`' },
  delve: { top: '#---===<< [::] >>===---#', bot: '`---===<< [::] >>===---`' },
});

export function passageOrnament(meta = {}) {
  if (meta?.generated || meta?.deep) return ORNAMENTS.delve;
  if (meta?.safe) return ORNAMENTS.safe;
  return ORNAMENTS.wild;
}

export class Passage {
  constructor(host) { this.host = host; this.until = 0; }

  get busy() { return performance.now() < this.until; }

  play(source, name, detail, meta = {}) {
    this.clear();
    const kind = (meta?.generated || meta?.deep) ? 'delve' : meta?.safe ? 'safe' : 'wild';
    const ornament = passageOrnament(meta);
    const layer = document.createElement('div');
    layer.className = 'passage passage-' + kind;
    layer.setAttribute('aria-hidden', 'true');

    const still = document.createElement('canvas');
    still.width = source.width; still.height = source.height;
    // Must run in the same task as the draw, while the WebGL image is still readable.
    still.getContext('2d').drawImage(source, 0, 0);

    const veil = document.createElement('div');
    veil.className = 'passage-veil';

    const curtain = document.createElement('pre');
    curtain.className = 'passage-glyphs';
    curtain.textContent = Array.from({ length: 3 }, () => CURTAIN_ROWS.join('\n')).join('\n');

    const title = document.createElement('div');
    title.className = 'passage-title';
    const topOrn = document.createElement('code');
    topOrn.className = 'passage-orn';
    topOrn.textContent = ornament.top;
    const heading = document.createElement('strong');
    heading.textContent = name;
    const line = document.createElement('span');
    line.textContent = detail;
    const botOrn = document.createElement('code');
    botOrn.className = 'passage-orn';
    botOrn.textContent = ornament.bot;

    title.append(topOrn, heading, line);
    if (meta?.badge) {
      const badge = document.createElement('em');
      badge.className = 'passage-badge';
      badge.textContent = meta.badge;
      title.append(badge);
    }
    title.append(botOrn);

    layer.append(still, veil, curtain, title);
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
