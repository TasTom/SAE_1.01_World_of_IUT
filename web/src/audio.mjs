// The sound of the game. The music is an orchestra, recorded piece by piece (`Orchestra`);
// the noises and the air of the places are recordings too (`Noises`). `Synth` makes a simpler
// version of all this on the spot, for what cannot be loaded. `Sound` keeps it all in step with the game and is silent
// until the first key or click, as browsers ask.
import { barOf } from './music.mjs';
import { PIECES } from './music-files.mjs';
import { AIRS, NOISES } from './noise-files.mjs';
import { STAND_IN } from './noises.mjs';

const hertz = note => 440 * 2 ** ((note - 69) / 12);
const BEDS = { none: null, wind: [420, 0.7, 0.05, 0.11], sea: [520, 0.5, 0.075, 0.09], rain: [2600, 0.4, 0.028, 0.5], fire: [900, 0.6, 0.03, 2.3], cave: [180, 1.2, 0.06, 0.05], night: [3400, 9, 0.02, 0.7], clock: [1200, 6, 0.012, 1] };

export class Synth {
  constructor(context, out = context.destination) {
    this.context = context;
    const limit = context.createDynamicsCompressor(); limit.threshold.value = -14; limit.ratio.value = 6;
    this.master = context.createGain(); this.master.connect(limit); limit.connect(out);
    this.effects = context.createGain(); this.effects.gain.value = 0.5; this.effects.connect(this.master);
    const rate = context.sampleRate, noise = this.noise = context.createBuffer(1, rate * 4, rate), data = noise.getChannelData(0);
    let seed = 7; const random = () => { seed = Math.imul(seed ^ (seed >>> 15), 2246822519) + 0x9e3779b9 | 0; return (seed >>> 0) / 2147483648 - 1; };
    for (let i = 0; i < data.length; i++) data[i] = random();
    // A stone room, two seconds and a half long.
    const room = context.createBuffer(2, rate * 2.5, rate);
    for (let side = 0; side < 2; side++) { const wall = room.getChannelData(side); for (let i = 0; i < wall.length; i++) wall[i] = random() * (1 - i / wall.length) ** 3; }
    this.room = context.createConvolver(); this.room.buffer = room; const wet = context.createGain(); wet.gain.value = 0.5; this.room.connect(wet); wet.connect(this.master);
  }
  // A place to play in; it can be faded out as a whole when the mood changes.
  scene() { const gain = this.context.createGain(); gain.gain.value = 0; gain.connect(this.master); const send = this.context.createGain(); send.gain.value = 0.4; gain.connect(send); send.connect(this.room); return gain; }
  fade(gain, value, seconds, at = this.context.currentTime) { gain.gain.cancelScheduledValues(at); gain.gain.setValueAtTime(gain.gain.value, at); gain.gain.linearRampToValueAtTime(value, at + seconds); }

  tone(out, { wave = 'sine', from, to = from, at, long, gain, rise = 0.005, cut = 0 }) {
    const { context } = this, osc = context.createOscillator(), env = context.createGain();
    osc.type = wave; osc.frequency.setValueAtTime(from, at); if (to !== from) osc.frequency.exponentialRampToValueAtTime(Math.max(20, to), at + long);
    env.gain.setValueAtTime(0.0001, at); env.gain.linearRampToValueAtTime(gain, at + rise); env.gain.exponentialRampToValueAtTime(0.0001, at + long);
    let last = osc; if (cut) { const low = context.createBiquadFilter(); low.type = 'lowpass'; low.frequency.value = cut; osc.connect(low); last = low; }
    last.connect(env); env.connect(out); osc.start(at); osc.stop(at + long + 0.05);
  }
  hiss(out, { at, long, gain, from, to = from, type = 'bandpass', sharp = 1 }) {
    const { context } = this, source = context.createBufferSource(), filter = context.createBiquadFilter(), env = context.createGain();
    source.buffer = this.noise; filter.type = type; filter.Q.value = sharp; filter.frequency.setValueAtTime(from, at); filter.frequency.exponentialRampToValueAtTime(to, at + long);
    env.gain.setValueAtTime(gain, at); env.gain.exponentialRampToValueAtTime(0.0001, at + long);
    source.connect(filter); filter.connect(env); env.connect(out); source.start(at, (at * 1.7) % 3); source.stop(at + long + 0.05);
  }
  // One bar of music, in `out`, from the moment `at`.
  bar(out, mood, number, at) {
    for (const { at: beat, long, note, voice, gain } of barOf(mood, number)) {
      const start = at + beat * mood.beat, length = long * mood.beat, pitch = hertz(note);
      if (voice === 'pad') for (const drift of [-0.996, 1.004]) this.tone(out, { wave: mood.wave, from: pitch * Math.abs(drift), at: start, long: length, gain: gain * 0.09, rise: Math.min(1.2, length * 0.35), cut: 1100 });
      else if (voice === 'bass') this.tone(out, { wave: 'triangle', from: pitch, at: start, long: length, gain: gain * 0.2, rise: 0.03, cut: 500 });
      else if (voice === 'bell') { this.tone(out, { from: pitch, at: start, long: length, gain: gain * 0.2 }); this.tone(out, { from: pitch * 3.01, at: start, long: length * 0.4, gain: gain * 0.04 }); }
      else { this.tone(out, { from: 120, to: 42, at: start, long: 0.22, gain: gain * 0.4 }); this.hiss(out, { at: start, long: 0.08, gain: gain * 0.09, from: 900, sharp: 0.6 }); }
    }
    return 4 * mood.beat;
  }
  // The air of a place: a loop of noise that breathes. Returns what stops it.
  bed(out, name) {
    const bed = BEDS[name]; if (!bed) return () => {};
    const { context } = this, [cut, sharp, gain, breath] = bed, source = context.createBufferSource(), filter = context.createBiquadFilter(), env = context.createGain(), slow = context.createOscillator(), depth = context.createGain();
    source.buffer = this.noise; source.loop = true; filter.type = 'bandpass'; filter.frequency.value = cut; filter.Q.value = sharp; env.gain.value = gain;
    slow.frequency.value = breath; depth.gain.value = gain * 0.55; slow.connect(depth); depth.connect(env.gain);
    source.connect(filter); filter.connect(env); env.connect(out); source.start(); slow.start();
    return at => { source.stop(at); slow.stop(at); };
  }
  play(name, at = this.context.currentTime + 0.01) {
    const out = this.effects, chime = (notes, step, gain = 0.3, long = 0.9) => notes.forEach((note, i) => { this.tone(out, { from: hertz(note), at: at + i * step, long, gain }); this.tone(out, { from: hertz(note) * 2.01, at: at + i * step, long: long * 0.5, gain: gain * 0.25 }); });
    switch (name) {
      case 'blade': this.hiss(out, { at, long: 0.16, gain: 0.5, from: 3600, to: 900, sharp: 1.4 }); this.tone(out, { wave: 'triangle', from: 210, to: 70, at: at + 0.05, long: 0.16, gain: 0.4 }); break;
      case 'spark': this.hiss(out, { at, long: 0.45, gain: 0.35, from: 500, to: 3800, sharp: 0.8 }); this.tone(out, { wave: 'sawtooth', from: 180, to: 720, at, long: 0.3, gain: 0.14, cut: 1600 }); break;
      case 'guard': this.tone(out, { wave: 'triangle', from: 330, to: 300, at, long: 0.3, gain: 0.3 }); this.tone(out, { from: 791, at, long: 0.35, gain: 0.12 }); break;
      case 'hurt': this.tone(out, { wave: 'triangle', from: 150, to: 46, at, long: 0.3, gain: 0.6 }); this.hiss(out, { at, long: 0.12, gain: 0.3, from: 600, sharp: 0.7 }); break;
      case 'flask': [0, 0.09, 0.18].forEach((late, i) => this.tone(out, { from: 420 + i * 140, to: 560 + i * 160, at: at + late, long: 0.12, gain: 0.25 })); break;
      case 'meet': chime([50, 51, 44], 0.13, 0.35, 0.7); this.hiss(out, { at, long: 0.6, gain: 0.2, from: 200, to: 1200, sharp: 0.7 }); break;
      case 'victory': chime([62, 66, 69, 74], 0.12, 0.28); break;
      case 'fall': chime([57, 53, 50, 45], 0.3, 0.3, 1.6); break;
      case 'level': chime([62, 69, 67, 71, 74], 0.13, 0.32, 1.4); break;
      case 'deed': chime([74, 81, 86], 0.1, 0.22, 1.2); break;
      case 'coin': chime([88, 93], 0.06, 0.14, 0.3); break;
      case 'find': chime([69, 74, 78], 0.09, 0.2, 0.7); break;
      case 'talk': this.tone(out, { wave: 'triangle', from: 294, to: 330, at, long: 0.12, gain: 0.16 }); break;
      case 'page': this.hiss(out, { at, long: 0.13, gain: 0.12, from: 2400, to: 4200, sharp: 0.6 }); break;
      case 'door': this.tone(out, { wave: 'triangle', from: 98, to: 62, at, long: 0.45, gain: 0.35 }); this.hiss(out, { at, long: 0.4, gain: 0.12, from: 500, to: 220 }); break;
      default: return false;
    }
    return true;
  }
}
export const EFFECTS = ['blade', 'spark', 'guard', 'hurt', 'flask', 'meet', 'victory', 'fall', 'level', 'deed', 'coin', 'find', 'talk', 'page', 'door'];

const LOUDNESS = [0, 0.55, 1], KEPT = 3;
/** Plays the recorded pieces: loops cut inside the music, and a piece left for a fight goes on where it was. */
export class Orchestra {
  constructor(context, read = file => fetch(new URL('../assets/music/' + file, import.meta.url)).then(answer => { if (!answer.ok) throw new Error(file); return answer.arrayBuffer(); }), out = context.destination) {
    this.context = context; this.read = read; this.sounds = new Map(); this.left = new Map(); this.now = null; this.wanted = null;
    this.bus = context.createGain(); this.bus.gain.value = 0; this.bus.connect(out);
    this.hall = context.createGain(); this.hall.connect(this.bus);
  }
  // Decoded sound is heavy: only the last few pieces are kept.
  load(name) {
    let sound = this.sounds.get(name); this.sounds.delete(name);
    sound ??= this.read(PIECES[name].file).then(bytes => this.context.decodeAudioData(bytes)); this.sounds.set(name, sound);
    sound.catch(() => { if (this.sounds.get(name) === sound) this.sounds.delete(name); });
    const long = [...this.sounds.keys()].filter(key => PIECES[key].to && key !== this.now?.name); while (long.length > KEPT - 1) this.sounds.delete(long.shift());
    return sound;
  }
  slide(gain, value, seconds) { const at = this.context.currentTime; gain.cancelScheduledValues(at); gain.setValueAtTime(gain.value, at); gain.linearRampToValueAtTime(value, at + seconds); }
  /** Resolves to true once the piece plays (or no longer matters), false when it cannot. */
  async enter(name, slow) {
    if (this.wanted === name) return this.coming; this.wanted = name;
    return this.coming = (async () => {
      const sound = await this.load(name).catch(() => null); if (this.wanted !== name) return true;
      this.leave(slow); if (!sound) { this.wanted = null; return false; }
      const { from, to } = PIECES[name], source = this.context.createBufferSource(), gain = this.context.createGain(), at = this.context.currentTime;
      const start = this.left.get(name) || 0; this.left.delete(name);
      source.buffer = sound; source.loop = true; source.loopStart = from; source.loopEnd = to; source.connect(gain); gain.connect(this.hall);
      gain.gain.value = 0; this.slide(gain.gain, 1, start ? slow : Math.min(0.3, slow)); source.start(at, start); this.now = { name, source, gain, at, start };
      return true;
    })();
  }
  leave(slow) {
    const old = this.now; if (!old) return; this.now = null;
    const { from, to } = PIECES[old.name]; let heard = old.start + this.context.currentTime - old.at; if (heard > to) heard = from + (heard - from) % (to - from);
    if (!/^(battle|boss|kovak|fight-.*)$/.test(old.name)) this.left.set(old.name, heard);
    this.slide(old.gain.gain, 0, slow); old.source.stop(this.context.currentTime + slow + 0.1); old.source.onended = () => old.gain.disconnect();
  }
  /** A few bars over the rest, which makes room. False when they are not there yet. */
  async flourish(name) {
    const sound = await this.load(name).catch(() => null); if (!sound || this.context.state !== 'running') return false;
    const source = this.context.createBufferSource(); source.buffer = sound; source.connect(this.bus); source.start();
    this.slide(this.hall.gain, 0.25, 0.15); clearTimeout(this.back); this.back = setTimeout(() => this.slide(this.hall.gain, 1, 1.6), Math.max(0.5, sound.duration - 2) * 1000); return true;
  }
}
/** Recorded noises, cut out of one file, and the loops of air of the places. */
export class Noises {
  constructor(context, read = file => fetch(new URL('../assets/sound/' + file, import.meta.url)).then(answer => { if (!answer.ok) throw new Error(file); return answer.arrayBuffer(); }), out = context.destination) {
    this.context = context; this.read = read; this.band = null; this.last = {}; this.airs = new Map(); this.air = null; this.wanted = null;
    this.bus = context.createGain(); this.bus.gain.value = 0; this.bus.connect(out);
  }
  load() { return this.loading ??= this.read('noises.mp3').then(bytes => this.context.decodeAudioData(bytes)).then(band => { this.band = band; return true; }).catch(() => { this.loading = null; return false; }); }
  /** False when the noise is not there (yet). Never the same take twice in a row, never quite the same pitch. */
  play(name, { at = 0, gain = 1, rate = 1 } = {}) {
    const takes = NOISES[name]; if (!takes || !this.band) return false;
    let take = Math.floor(Math.random() * (takes.length - (takes.length > 1 && name in this.last))); if (takes.length > 1 && take >= this.last[name]) take++; this.last[name] = take;
    const [from, long] = takes[take], source = this.context.createBufferSource(), level = this.context.createGain();
    source.buffer = this.band; source.playbackRate.value = rate * (0.96 + Math.random() * 0.08); level.gain.value = gain * (0.88 + Math.random() * 0.12);
    source.connect(level); level.connect(this.bus); source.start(this.context.currentTime + 0.005 + at, from, long); source.onended = () => level.disconnect();
    return true;
  }
  /** The air of a place, from one to the next. False when it cannot be played. */
  async breathe(name, slow) {
    this.wanted = name; if (this.air?.name === name) return true;
    const { context } = this, bed = AIRS[name]; let sound = null;
    if (bed) { if (!this.airs.has(name)) this.airs.set(name, this.read(bed.file).then(bytes => context.decodeAudioData(bytes))); sound = await this.airs.get(name).catch(() => { this.airs.delete(name); return null; }); if (this.wanted !== name) return true; }
    const at = context.currentTime, old = this.air, slide = (gain, to) => { gain.cancelScheduledValues(at); gain.setValueAtTime(gain.value, at); gain.linearRampToValueAtTime(to, at + slow); };
    if (old) { this.air = null; slide(old.level.gain, 0); old.source.stop(at + slow + 0.1); old.source.onended = () => old.level.disconnect(); }
    if (!sound) return !bed;
    const source = context.createBufferSource(), level = context.createGain(); source.buffer = sound; source.loop = true; source.loopStart = bed.from; source.loopEnd = bed.to;
    source.connect(level); level.connect(this.bus); level.gain.value = 0; slide(level.gain, 0.4); source.start(at, bed.from); this.air = { name, source, level }; return true;
  }
}
const FLOURISHES = ['victory', 'fall', 'level'];

export const VOLUMES = [0, 0.8, 1.9];
export const MIX_GAINS = Object.freeze({ off: 0, low: 0.45, full: 1 });
const OVER = 1.3; // Noises stand a little in front of the orchestra.
export class Sound {
  constructor(level = 1) { this.level = level; this.musicMix = 'full'; this.sfxMix = 'full'; this.synth = null; this.mood = null; this.scene = null; this.timer = null; }
  get supported() { return typeof AudioContext === 'function'; }
  get musicGain() { return MIX_GAINS[this.musicMix] ?? 1; }
  get sfxGain() { return MIX_GAINS[this.sfxMix] ?? 1; }
  // Called from a key or a click: the only moment a page may start to sound.
  wake() {
    if (!this.supported || !this.level) return;
    if (!this.synth) { try { this.synth = new Synth(new AudioContext()); } catch { return; } this.synth.master.gain.value = VOLUMES[this.level];
      this.synth.effects.gain.value = 0.5 * this.sfxGain;
      // The orchestra and the noises share one last guard, which only acts when both strike together.
      const { context } = this.synth, guard = context.createDynamicsCompressor(); guard.threshold.value = -4; guard.knee.value = 0; guard.ratio.value = 20; guard.attack.value = 0.002; guard.release.value = 0.12; guard.connect(context.destination);
      this.orchestra = new Orchestra(context, undefined, guard); this.orchestra.bus.gain.value = LOUDNESS[this.level] * this.musicGain;
      this.noises = new Noises(context, undefined, guard); this.noises.bus.gain.value = LOUDNESS[this.level] * OVER * this.sfxGain; this.noises.load();
      // Under a vault, every noise comes back from the walls.
      this.echo = context.createGain(); this.echo.gain.value = 0; this.noises.bus.connect(this.echo); this.echo.connect(this.synth.room);
       for (const name of FLOURISHES) this.orchestra.load(name).catch(() => {}); if (this.mood) this.#enter(); }
    if (this.synth.context.state === 'suspended' && !document.hidden) this.synth.context.resume();
  }
  #applyGains(fade = 0.2) {
    if (!this.synth) return;
    this.synth.fade(this.synth.master, VOLUMES[this.level], fade);
    this.synth.fade(this.synth.effects, 0.5 * this.sfxGain, fade);
    this.orchestra.slide(this.orchestra.bus.gain, LOUDNESS[this.level] * this.musicGain, fade);
    this.orchestra.slide(this.noises.bus.gain, LOUDNESS[this.level] * OVER * this.sfxGain, fade);
  }
  setLevel(level) {
    this.level = level; if (level) this.wake(); if (!this.synth) return;
    this.#applyGains(0.2);
    if (!level) setTimeout(() => { if (!this.level) this.synth.context.suspend(); }, 300);
  }
  setMix({ music, sfx } = {}) {
    if (music !== undefined && Object.hasOwn(MIX_GAINS, music)) this.musicMix = music;
    if (sfx !== undefined && Object.hasOwn(MIX_GAINS, sfx)) this.sfxMix = sfx;
    this.#applyGains(0.15);
  }
  rest(hidden) { if (this.synth) { if (hidden) this.synth.context.suspend(); else if (this.level) this.synth.context.resume(); } }
  /** `at` seconds from now, louder or softer with `gain`, deeper with `rate` under 1. */
  play(name, how) {
    if (!this.level || !this.sfxGain || this.synth?.context.state !== 'running') return;
    if (FLOURISHES.includes(name)) this.orchestra.flourish(name).then(done => { if (!done) this.synth.play(name); });
    else if (!this.noises.play(name, how) && STAND_IN[name]) this.synth.play(STAND_IN[name], this.synth.context.currentTime + 0.01 + (how?.at || 0));
  }
  enter(mood) { if (mood.key === this.mood?.key) return; this.mood = mood; if (this.synth) this.#enter(); }
  #enter() {
    const { synth } = this, now = synth.context.currentTime, slow = this.mood.key.startsWith('fight') ? 0.3 : 1.8;
    if (this.scene) { const old = this.scene; synth.fade(old.gain, 0, slow); old.stop(now + slow + 0.1); setTimeout(() => old.gain.disconnect(), (slow + 0.5) * 1000); }
    // Under the orchestra, the air of a place is only a breath.
    const gain = synth.scene(), scene = this.scene = { gain, stop: () => {}, bar: 0, next: now + 0.1 }, mood = this.mood;
    synth.fade(gain, 0.6, slow); clearInterval(this.timer);
    this.orchestra.slide(this.echo.gain, mood.bed === 'cave' ? 0.35 : 0, slow);
    this.noises.breathe(mood.bed, slow).then(heard => { if (!heard && this.scene === scene) scene.stop = synth.bed(gain, mood.bed); });
    this.orchestra.enter(mood.piece, slow).then(played => {
      // The battle of this land is made ready, so that it starts with the first blow.
      if (played && mood.ahead && this.scene === scene) this.orchestra.load(mood.ahead).catch(() => {});
      if (played || this.scene !== scene) return;
      // No orchestra: the notes are written a little ahead, so that a slow frame is never heard.
      synth.fade(gain, 1, slow); clearInterval(this.timer);
      const write = () => { const { currentTime } = synth.context; if (scene.next < currentTime) scene.next = currentTime + 0.1; while (scene.next < currentTime + 1.6) scene.next += synth.bar(gain, mood, scene.bar++, scene.next); };
      write(); this.timer = setInterval(write, 400);
    });
  }
}
