// Persistent accessibility and UI display preferences (kept outside game saves).
export const PREFS_KEY = 'kavok.ui.prefs.v1';

export const TEXT_SCALES = {
  normal: { label: '100 %', value: '1' },
  large: { label: '115 %', value: '1.15' },
  xlarge: { label: '130 %', value: '1.3' },
};

export const COLORBLIND_MODES = {
  none: { label: 'Standard', note: 'Palette d’origine du jeu.' },
  deuteranopia: { label: 'Deutéranopie', note: 'Contraste renforcé vert/rouge.' },
  protanopia: { label: 'Protanopie', note: 'Rouges déplacés vers l’ambre et le cyan.' },
  tritanopia: { label: 'Tritanopie', note: 'Contraste renforcé bleu/jaune.' },
};

export const HUD_OPACITIES = {
  light: { label: 'Aéré', alpha: '0.74' },
  normal: { label: 'Équilibré', alpha: '0.88' },
  solid: { label: 'Opaque', alpha: '0.97' },
};

export const SAFE_MARGINS = {
  normal: { label: 'Standard', px: '14px' },
  wide: { label: 'Large (TV)', px: '28px' },
};

export const MOTION_MODES = {
  system: { label: 'Système', note: 'Suit la préférence de l’appareil.' },
  on: { label: 'Normal', note: 'Transitions et animations actives.' },
  reduced: { label: 'Réduit', note: 'Coupe les animations d’interface.' },
};

export const ASCII_STYLES = {
  organic: { label: 'Multi-échelles', note: 'Caractères multi-tailles décalés et gravure directionnelle (Lumière +).' },
  grid: { label: 'Grille classique', note: 'Grille uniforme 3×5 d’origine sur toute l’image.' },
};

export const MINIMAP_MODES = {
  on: { label: 'Affichée', note: 'Affiche la minicarte ASCII et la boussole d’objectif.' },
  off: { label: 'Masquée', note: 'Libère le coin bas-droit pendant l’exploration.' },
};

export const AUDIO_MIX = {
  off: { label: 'Coupé', note: 'Silencieux pour cette piste.' },
  low: { label: 'Doux', note: 'Volume réduit (45 %).' },
  full: { label: 'Normal', note: 'Volume plein (100 %).' },
};

export const DEFAULT_PREFS = Object.freeze({
  textScale: 'normal',
  colorblind: 'none',
  hudOpacity: 'normal',
  safeMargin: 'normal',
  motion: 'system',
  asciiStyle: 'organic',
  showMinimap: 'on',
  musicMix: 'full',
  sfxMix: 'full',
});

export function sanitizePrefs(raw) {
  const src = raw && typeof raw === 'object' ? raw : {};
  return {
    textScale: Object.hasOwn(TEXT_SCALES, src.textScale) ? src.textScale : DEFAULT_PREFS.textScale,
    colorblind: Object.hasOwn(COLORBLIND_MODES, src.colorblind) ? src.colorblind : DEFAULT_PREFS.colorblind,
    hudOpacity: Object.hasOwn(HUD_OPACITIES, src.hudOpacity) ? src.hudOpacity : DEFAULT_PREFS.hudOpacity,
    safeMargin: Object.hasOwn(SAFE_MARGINS, src.safeMargin) ? src.safeMargin : DEFAULT_PREFS.safeMargin,
    motion: Object.hasOwn(MOTION_MODES, src.motion) ? src.motion : DEFAULT_PREFS.motion,
    asciiStyle: Object.hasOwn(ASCII_STYLES, src.asciiStyle) ? src.asciiStyle : DEFAULT_PREFS.asciiStyle,
    showMinimap: Object.hasOwn(MINIMAP_MODES, src.showMinimap) ? src.showMinimap : DEFAULT_PREFS.showMinimap,
    musicMix: Object.hasOwn(AUDIO_MIX, src.musicMix) ? src.musicMix : DEFAULT_PREFS.musicMix,
    sfxMix: Object.hasOwn(AUDIO_MIX, src.sfxMix) ? src.sfxMix : DEFAULT_PREFS.sfxMix,
  };
}

export function loadPrefs(storage) {
  try {
    return sanitizePrefs(JSON.parse(storage?.getItem(PREFS_KEY) || 'null'));
  } catch {
    return { ...DEFAULT_PREFS };
  }
}

export function savePrefs(storage, prefs) {
  const clean = sanitizePrefs(prefs);
  try { storage?.setItem(PREFS_KEY, JSON.stringify(clean)); } catch { /* session only */ }
  return clean;
}

export function applyPrefs(rootEl, prefs, osReducedMotion = false) {
  if (!rootEl) return;
  const clean = sanitizePrefs(prefs);
  rootEl.style.setProperty('--ui-scale', TEXT_SCALES[clean.textScale].value);
  rootEl.style.setProperty('--hud-alpha', HUD_OPACITIES[clean.hudOpacity].alpha);
  rootEl.style.setProperty('--safe-gap', SAFE_MARGINS[clean.safeMargin].px);
  rootEl.dataset.cb = clean.colorblind;
  rootEl.dataset.motion = clean.motion === 'reduced' || (clean.motion === 'system' && osReducedMotion) ? 'reduced' : 'full';
  rootEl.dataset.ascii = clean.asciiStyle;
  rootEl.dataset.minimap = clean.showMinimap;
}

export function settingsPanel({ h, button, modalHeader, prefs, game, difficultyChoice, trialMode, modes, soundName, onSound }) {
  const row = (label, note, options, key) => h('div', { class: 'setting-row' },
    h('div', { class: 'setting-copy' }, h('strong', {}, label), note ? h('small', { class: 'muted' }, note) : null),
    h('div', { class: 'pref-group', role: 'group', 'aria-label': label },
      Object.entries(options).map(([id, meta]) => button(meta.label, 'ui-pref', {
        'data-pref': key, 'data-id': id,
        class: prefs[key] === id ? 'active' : '',
        'aria-pressed': String(prefs[key] === id),
        title: meta.note || '',
      }))));

  return [
    modalHeader('Réglages et accessibilité'),
    h('p', { class: 'muted' }, 'Ces préférences s’appliquent immédiatement à cet appareil et restent indépendantes de vos sauvegardes.'),
    h('h3', {}, 'Lisibilité et confort'),
    row('Taille du texte', 'Agrandit l’interface, les menus et les infobulles.', TEXT_SCALES, 'textScale'),
    row('Palette daltonien', 'Adapte les couleurs critiques en plus des icônes.', COLORBLIND_MODES, 'colorblind'),
    row('Opacité des panneaux', 'Ajuste la transparence des blocs du HUD.', HUD_OPACITIES, 'hudOpacity'),
    row('Marges sûres', 'Éloigne le HUD des bords sur grand écran ou TV.', SAFE_MARGINS, 'safeMargin'),
    row('Animations', 'Réduit les transitions si besoin de confort visuel.', MOTION_MODES, 'motion'),
    row('Moteur ASCII', 'Multi-échelles organiques (4×6 / 5×7 / 6×10) ou grille uniforme 3×5.', ASCII_STYLES, 'asciiStyle'),
    row('Minicarte HUD', 'Affiche ou masque le radar ASCII et la boussole en exploration.', MINIMAP_MODES, 'showMinimap'),
    h('h3', {}, 'Audio'),
    h('div', { class: 'setting-row' },
      h('div', { class: 'setting-copy' }, h('strong', {}, 'Volume général'), h('small', { class: 'muted' }, 'Raccourci : touche O.')),
      h('div', { class: 'pref-group' }, onSound ? button(soundName, 'sound', { class: 'active' }) : h('span', { class: 'muted' }, soundName))),
    row('Musique', 'Règle indépendamment l’orchestre et les thèmes régionaux.', AUDIO_MIX, 'musicMix'),
    row('Bruitages', 'Règle indépendamment les pas, coups, sorts et effets d’interface.', AUDIO_MIX, 'sfxMix'),
    h('h3', {}, 'Gestes de combat'),
    h('div', { class: 'difficulty' }, Object.entries(modes).map(([id, one]) =>
      h('button', { type: 'button', 'data-act': 'trials', 'data-id': id, 'aria-pressed': String(id === trialMode), class: id === trialMode ? 'active' : '' },
        h('strong', {}, one.name), h('small', {}, one.text)))),
    game ? [
      h('h3', {}, 'Difficulté'),
      h('p', { class: 'muted' }, 'Elle se change quand vous voulez, hors combat. L’histoire et l’expérience restent les mêmes.'),
      difficultyChoice('difficulty', game.difficulty),
    ] : null,
    h('div', { class: 'row' },
      button('Réinitialiser les réglages', 'ui-pref-reset'),
      button('Aide et raccourcis', 'help')),
  ];
}
