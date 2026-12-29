// Draws one trial of gesture in the place of the choices of a fight, and listens to it.
// Pure ASCII rhythm & timing instruments with clear zone legends and impact feedback.
import { FORMS, GRADE_NAMES, HARD_NAMES, PASSES, breathAt, gradeAt, gradeBeat, gradeBeats, gradeBreath, gradeTrace, markAt, settle, worthOf } from './trials.mjs';

const WIDE = 31, GATE = 4, PACE = 14; // characters; characters a second
const ARROWS = { up: '↑', left: '←', down: '↓', right: '→' };
const FORM_BADGE = { instant: '[INSTANT]', hold: '[SOUFFLE]', trace: '[TRACÉ]', beats: '[RYTHME]' };
const percent = value => Math.round(value * 100) + ' %';
export const worthLine = (trial, grade) => { const { factor, chance } = worthOf(trial, grade), gain = Math.round((factor - 1) * 100); return `${gain ? (gain > 0 ? '+' : '-') + Math.abs(gain) + ' % de dégâts' : 'dégâts normaux'}, ${percent(chance)} de critique`; };

export class TrialView {
  /** `first`: this form was never played, so it waits until the traveller is ready. */
  constructor({ h, trial, spec, mode, name, first, noise, done }) {
    Object.assign(this, { h, trial, spec, mode, noise, done, waits: first, stage: 'ready', since: null, held: null, signs: 0, errors: 0, marks: [], frame: 0 });
    const form = FORMS[spec.form];
    this.board = h('div', { class: 'trial-board trial-form-' + spec.form, 'aria-hidden': 'true' });
    this.word = h('p', { class: 'trial-word', role: 'status' });
    this.hand = spec.form === 'trace'
      ? h('div', { class: 'trial-keys' }, ['left', 'up', 'down', 'right'].map(way => h('button', { type: 'button', 'data-way': way, 'aria-label': { left: 'Gauche', up: 'Haut', down: 'Bas', right: 'Droite' }[way] }, ARROWS[way])))
      : h('button', { type: 'button', class: 'trial-hand', 'data-way': 'hit' }, form.touch, h('small', {}, 'ou Espace'));
    this.element = h('div', { class: 'trial hard-' + trial.hard, tabindex: '-1', role: 'group', 'aria-label': `${name}, ${form.name}` },
      h('p', { class: 'trial-name' }, h('span', { class: 'trial-badge' }, FORM_BADGE[spec.form] || '[GESTE]'), ' ', h('strong', {}, name), h('span', {}, ` · ${form.name} · ${HARD_NAMES[trial.hard]} ${'◆'.repeat(trial.hard)}`)),
      h('p', { class: 'trial-how' }, form.how),
      this.board,
      ['instant', 'hold'].includes(spec.form) ? h('p', { class: 'trial-legend', 'aria-hidden': 'true' },
        h('span', { class: 'q-miss' }, '-'), ' raté · ',
        h('span', { class: 'q-ok' }, '='), ' bien · ',
        h('span', { class: 'q-good' }, '#'), ' fort · ',
        h('span', { class: 'q-perfect' }, '@'), ' PARFAIT') : null,
      this.word, this.hand);
    this.element.addEventListener('pointerdown', event => { const way = event.target.closest('[data-way]')?.dataset.way; if (!way && spec.form === 'trace' && this.stage === 'play') return; event.preventDefault(); this.press(way || 'hit'); });
    this.lift = () => this.release(); addEventListener('pointerup', this.lift); addEventListener('pointercancel', this.lift);
    this.#lay(); this.#ready();
  }
  #ready() {
    this.stage = 'ready'; this.since = null; this.held = null; this.signs = 0; this.errors = 0; this.marks = [];
    this.word.textContent = this.waits ? 'Appuyez quand vous êtes prêt.' : 'Préparez-vous...';
    this.#draw(0); cancelAnimationFrame(this.frame); this.frame = requestAnimationFrame(now => this.#tick(now));
  }
  // The page was left in the middle: the trial starts again when the traveller says so.
  rest() { if (this.stage !== 'told') { this.waits = true; this.#ready(); } }
  stop() { cancelAnimationFrame(this.frame); clearTimeout(this.timer); removeEventListener('pointerup', this.lift); removeEventListener('pointercancel', this.lift); }
  #begin() { this.stage = 'play'; this.zero = performance.now(); this.word.textContent = this.spec.form === 'hold' ? 'Tenez, puis relâchez sur @ !' : 'À vous !'; }
  #tick(now) {
    this.since ??= now;
    if (this.stage === 'ready' && !this.waits && now - this.since > 800) this.#begin();
    if (this.stage === 'play') {
      const { spec } = this, time = Math.max(0, now - this.zero);
      if (spec.form === 'beats') while (this.marks.length < spec.beats.length && time > spec.beats[this.marks.length] + spec.windows[2]) this.#beat('miss');
      if (this.stage === 'play' && this.held !== null && breathAt(spec, now - this.held) >= 1) return this.#end('miss', 1);
      if (this.stage === 'play' && this.held === null && spec.form !== 'beats' && time > spec.limit) return this.#end('miss', time);
      if (this.stage === 'play') this.#draw(time, now);
    }
    if (this.stage !== 'told') this.frame = requestAnimationFrame(next => this.#tick(next));
  }
  /** `way`: a direction, or 'hit' for the one key of the other forms. */
  press(way) {
    if (this.stage === 'ready') { if (this.waits) { this.waits = false; this.since = null; this.word.textContent = 'Préparez-vous...'; } return; }
    if (this.stage !== 'play') return;
    const { spec } = this, now = performance.now(), time = now - this.zero;
    if (spec.form === 'instant') this.#end(gradeAt(spec, markAt(spec, time)), time);
    else if (spec.form === 'hold') this.held ??= now;
    else if (spec.form === 'beats') { const late = time - spec.beats[this.marks.length]; if (late > -spec.windows[2] * 1.4) this.#beat(gradeBeat(spec, late)); }
    else if (way !== 'hit') {
      if (way === spec.signs[this.signs]) { this.signs++; this.noise('draw', { gain: 0.35 }); } else { this.errors++; this.noise('hurt', { gain: 0.25 }); }
      this.#draw(time, now);
      if (this.signs === spec.signs.length || this.errors > 2) this.#end(gradeTrace(spec, { done: this.signs, errors: this.errors, spent: time }), time);
    }
  }
  release() { if (this.stage === 'play' && this.held !== null) { const held = performance.now() - this.held; this.#end(gradeBreath(this.spec, held), held); } }
  #beat(mark) {
    this.marks.push(mark); this.noise(mark === 'miss' ? 'hurt' : 'parry', { gain: mark === 'miss' ? 0.2 : 0.4 });
    if (this.gate) {
      this.gate.className = 'trial-gate pulse-' + mark;
      setTimeout(() => { if (this.gate) this.gate.className = 'trial-gate'; }, 180);
    }
    if (this.marks.length === this.spec.beats.length) this.#end(gradeBeats(this.marks), performance.now() - this.zero);
  }
  #end(raw, time) {
    this.#draw(time, performance.now()); this.stage = 'told'; cancelAnimationFrame(this.frame);
    const grade = settle(raw, this.mode); this.element.classList.add('grade-' + grade);
    const tag = { perfect: '[***] ', good: '[++] ', ok: '[=] ', miss: '[x] ' }[grade] || '';
    this.word.textContent = `${tag}${GRADE_NAMES[grade]} : ${worthLine(this.trial, grade)}.`;
    this.noise({ miss: 'smoke', ok: 'draw', good: 'jewel', perfect: 'find' }[grade], { gain: 0.6 });
    this.timer = setTimeout(() => { this.stop(); this.done(grade); }, 850);
  }
  // --- What is seen ---
  #lay() {
    const { h, spec } = this, line = text => h('div', { class: 'trial-line' }, text);
    if (spec.form === 'trace') {
      this.cells = spec.signs.map(way => h('span', {}, ARROWS[way]));
      this.clock = h('span', { class: 'trial-fill' }, '='.repeat(WIDE));
      this.board.append(
        h('div', { class: 'trial-line trial-signs' }, this.cells),
        h('div', { class: 'trial-line trial-clock-wrap' }, h('span', { class: 'q-out' }, '['), h('span', { class: 'trial-clock-track' }, this.clock), h('span', { class: 'q-out' }, ']')),
      );
      return;
    }
    if (spec.form === 'beats') {
      this.notes = spec.beats.map(() => h('span', { class: 'trial-note' }, '@'));
      this.gate = h('span', { class: 'trial-gate' }, '[ ]');
      this.board.append(
        h('div', { class: 'trial-line trial-road' }, h('span', { class: 'q-out' }, '-'.repeat(WIDE)), this.gate, this.notes),
        this.tally = line('\u00a0'),
      );
      return;
    }
    // The road is written once, each character with the grade it is worth.
    const cells = Array.from({ length: WIDE }, (_, n) => gradeAt(spec, n / (WIDE - 1))), best = Math.round(spec.center * (WIDE - 1)); cells[best] = 'perfect';
    const road = h('div', { class: 'trial-line trial-track' },
      h('span', { class: 'q-frame' }, '['),
      ...cells.map(grade => h('span', { class: 'q-' + grade }, { miss: '-', ok: '=', good: '#', perfect: '@' }[grade])),
      h('span', { class: 'q-frame' }, ']'));
    this.mark = [h('span', { class: 'trial-mark' }, 'v'), h('span', { class: 'trial-mark' }, '^')];
    this.board.append(h('div', { class: 'trial-line' }, '\u00a0', this.mark[0]), road, h('div', { class: 'trial-line' }, '\u00a0', this.mark[1]));
  }
  #draw(time, now) {
    const { spec } = this, slide = (element, at) => { element.style.transform = `translateX(${at.toFixed(2)}ch)`; };
    if (spec.form === 'instant' || spec.form === 'hold') {
      const place = spec.form === 'instant' ? markAt(spec, Math.min(time, spec.pass * PASSES)) : this.held === null ? 0 : breathAt(spec, now - this.held);
      // Offset +1ch to align inside the '[' frame bracket
      for (const mark of this.mark) slide(mark, 1 + place * (WIDE - 1));
    } else if (spec.form === 'trace') {
      this.cells.forEach((cell, n) => { cell.className = n < this.signs ? 'q-good' : n === this.signs ? 'next' : 'q-out'; });
      this.clock.style.width = `${Math.max(0, 1 - time / spec.limit) * WIDE}ch`;
    } else {
      this.notes.forEach((note, n) => { const at = GATE + 1 + (spec.beats[n] - time) / 1000 * PACE; note.hidden = n < this.marks.length || at > WIDE - 1 || at < 0; if (!note.hidden) slide(note, at); });
      this.tally.replaceChildren(...spec.beats.map((_, n) => this.h('span', { class: 'q-' + (this.marks[n] || 'out') }, { miss: 'x ', ok: '= ', good: '# ', perfect: '@ ' }[this.marks[n]] || '. ')));
    }
  }
}
