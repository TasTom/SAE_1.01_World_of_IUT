// The trials of gesture: the hardest spells ask for a movement of the hand before they
// leave. How well it is done changes the damage and the chance of a critical blow.
// Pure data and small judges, without a clock nor a screen: trial-view.mjs draws them,
// the engine only hears a grade. Without a trial the grade is 'ok', which changes nothing.

export const CRIT = { chance: 0.05, force: 1.5 }; // every blow of the traveller
export const GRADES = ['miss', 'ok', 'good', 'perfect'];
export const GRADE_NAMES = { miss: 'Geste manqué', ok: 'Geste correct', good: 'Beau geste', perfect: 'Geste parfait' };
export const HARD_NAMES = ['', 'simple', 'difficile', 'redoutable'];
// By difficulty: what the blow is worth, and what is added to the chance.
const WORTH = [null,
  { miss: [0.9, -0.05], ok: [1, 0], good: [1.08, 0.1], perfect: [1.15, 0.2] },
  { miss: [0.85, -0.05], ok: [1, 0], good: [1.12, 0.15], perfect: [1.22, 0.3] },
  { miss: [0.8, -0.05], ok: [1, 0], good: [1.16, 0.2], perfect: [1.3, 0.4] }];

export const FORMS = {
  instant: { name: 'L\'instant', how: 'Une marque va et vient. Appuyez quand elle passe sur le @.', touch: 'Frapper' },
  hold: { name: 'Le souffle', how: 'Appuyez et gardez appuyé : la force monte. Relâchez sur le @, pas après.', touch: 'Tenir' },
  trace: { name: 'Le tracé', how: 'Dessinez le signe : les flèches, dans l\'ordre, avant la fin du temps. ZQSD marche aussi.', touch: '' },
  beats: { name: 'Les battements', how: 'Les battements arrivent de la droite. Appuyez à chaque fois que l\'un passe entre les crochets.', touch: 'Frapper' },
};
const t = (form, hard) => ({ form, hard });
export const TRIALS = {
  'braisier.a3': t('beats', 1), 'braisier.a5': t('trace', 2), 'braisier.b5': t('trace', 2),
  'passeur.a3': t('beats', 1), 'passeur.a5': t('hold', 2), 'passeur.b5': t('trace', 2),
  'carrier.a3': t('instant', 1), 'carrier.b3': t('hold', 1), 'carrier.a5': t('hold', 2), 'carrier.b5': t('instant', 2),
  'courlis.a3': t('beats', 1), 'courlis.b5': t('instant', 2), 'courlis.a5': t('beats', 3),
  'ronceur.a3': t('instant', 1), 'ronceur.a5': t('trace', 3), 'ronceur.b5': t('hold', 3),
  'horloger.a3': t('instant', 1), 'horloger.b5': t('trace', 2), 'horloger.a5': t('beats', 3),
  semis: t('trace', 1), cloche: t('beats', 1), gel: t('hold', 1), averse: t('beats', 2), fond: t('hold', 2),
  comptes: t('instant', 2), derniermot: t('hold', 2), pointfinal: t('instant', 3),
};
export const trialLine = id => (TRIALS[id] ? `Geste ${HARD_NAMES[TRIALS[id].hard]} : ${FORMS[TRIALS[id].form].name.toLowerCase()}` : '');

/** What a grade is worth: the factor on the damage and the chance of a critical blow. */
export function worthOf(trial, grade = 'ok') {
  const [factor, more] = trial ? WORTH[trial.hard][grade] || WORTH[trial.hard].ok : [1, 0];
  return { factor, chance: Math.max(0, CRIT.chance + more) };
}

// --- One trial, laid out ------------------------------------------------------------
// Three ways to play them: as written, slower and without a penalty, or not at all.
export const MODES = {
  full: { name: 'Normaux', text: 'Le geste compte, en bien comme en mal.' },
  soft: { name: 'Doux', text: 'Plus lents, plus larges. Un geste manqué ne coûte rien.' },
  off: { name: 'Sans', text: 'Pas de geste à faire : chaque sort part comme un geste correct.' },
};
export const DIRECTIONS = ['up', 'left', 'down', 'right'];
// By difficulty, the first being the soft way.
const PASS = [2100, 1500, 1250, 1050], FILL = [2400, 1800, 1500, 1250], ZONES = [[0.07, 0.16, 0.28], [0.05, 0.12, 0.22], [0.045, 0.1, 0.18], [0.04, 0.085, 0.15]];
const SIGNS = [3, 4, 5, 6], TIME = [6500, 4400, 4000, 3700], BEAT = [950, 740, 620, 520], COUNT = [3, 3, 4, 5], WINDOWS = [[110, 200, 300], [75, 140, 210], [68, 125, 190], [60, 110, 170]];
const LIMP = [1, 0.8, 1.25, 0.9, 1.1];
export const PASSES = 4;
export function setUp(trial, mode = 'full', random = Math.random) {
  const at = mode === 'soft' ? 0 : trial.hard, { form } = trial;
  if (form === 'instant') return { form, pass: PASS[at], limit: PASS[at] * PASSES, center: 0.35 + random() * 0.45, zone: ZONES[at] };
  if (form === 'hold') return { form, fill: FILL[at], limit: 6000, center: 0.66 + random() * 0.14, zone: ZONES[at] };
  if (form === 'trace') {
    const signs = [];
    // Never three times the same in a row.
    while (signs.length < SIGNS[at]) { const left = signs.length > 1 && signs.at(-1) === signs.at(-2) ? DIRECTIONS.filter(way => way !== signs.at(-1)) : DIRECTIONS; signs.push(left[Math.floor(random() * left.length) % left.length]); }
    return { form, signs, limit: TIME[at] };
  }
  const beats = [1300]; while (beats.length < COUNT[at]) beats.push(Math.round(beats.at(-1) + BEAT[at] * (at > 1 ? LIMP[beats.length % LIMP.length] : 1)));
  return { form, beats, windows: WINDOWS[at], limit: beats.at(-1) + WINDOWS[at][2] };
}
const within = (distance, [perfect, good, ok]) => (distance <= perfect ? 'perfect' : distance <= good ? 'good' : distance <= ok ? 'ok' : 'miss');
/** Where the mark is, from 0 to 1, going there and back. */
export const markAt = (spec, time) => { const lap = (time / spec.pass) % 2; return lap > 1 ? 2 - lap : lap; };
/** How far the breath has risen: slowly, then faster. */
export const breathAt = (spec, held) => Math.min(1, (held / spec.fill) ** 1.35);
export const gradeAt = (spec, place) => within(Math.abs(place - spec.center), spec.zone);
// A breath let go too late is lost at once.
export const gradeBreath = (spec, held) => (breathAt(spec, held) >= 1 ? 'miss' : gradeAt(spec, breathAt(spec, held)));
export const gradeTrace = (spec, { done, errors, spent }) => (done < spec.signs.length || errors > 2 ? 'miss' : !errors && spent <= spec.limit * 0.6 ? 'perfect' : !errors || errors === 1 && spent <= spec.limit * 0.6 ? 'good' : 'ok');
export const gradeBeat = (spec, late) => within(Math.abs(late), spec.windows);
export function gradeBeats(marks) {
  const mean = marks.reduce((sum, mark) => sum + GRADES.indexOf(mark), 0) / marks.length;
  return mean >= 2.6 ? 'perfect' : mean >= 1.7 ? 'good' : mean >= 0.9 ? 'ok' : 'miss';
}
export const settle = (grade, mode) => (mode === 'soft' && grade === 'miss' ? 'ok' : grade);
