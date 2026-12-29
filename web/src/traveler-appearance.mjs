// Cosmetic silhouettes only. They never grant a class, stats or a gameplay rule.
// Hair styles (Ansenjeo "Hair Physics Test" / character creation): each style
// has a sway phase so hair moves with walking, like the grass bending.
export const HAIR_STYLES = Object.freeze([
  { id: 'hood', name: 'Capuche', sway: 0.0 },
  { id: 'short', name: 'Cheveux courts', sway: 0.3 },
  { id: 'long', name: 'Cheveux longs', sway: 0.8 },
  { id: 'braided', name: 'Tresses', sway: 0.6 },
  { id: 'topknot', name: 'Chignon', sway: 0.2 },
]);
export const HAIR_STYLE_IDS = new Set(HAIR_STYLES.map(s => s.id));
export function hairSwayFor(styleId, gaitPhase = 0) {
  const style = HAIR_STYLES.find(s => s.id === styleId) || HAIR_STYLES[0];
  return Math.sin(gaitPhase * 0.02) * style.sway;
}
export const DEFAULT_TRAVELER_APPEARANCE = 'traveler';

export const TRAVELER_APPEARANCES = Object.freeze([
  {
    id: 'traveler',
    name: 'Voyageur',
    tagline: 'Cape de route et broche solaire',
    description: 'Tunique ivoire, cape bleu pétrole et bandoulière de cuir. La capuche se choisit dans Coiffure.',
  },
  {
    id: 'scout',
    name: 'Éclaireur',
    tagline: 'Silhouette fine, cape courte',
    description: 'Une tenue plus légère, pensée pour les chemins étroits. Aucun effet sur les statistiques.',
  },
  {
    id: 'guard',
    name: 'Garde',
    tagline: 'Corps large, cape moyenne',
    description: 'Une carrure plus protectrice et un tabard clair. Aucun effet sur la défense.',
  },
  {
    id: 'mystic',
    name: 'Mystique',
    tagline: 'Silhouette haute, cape longue',
    description: 'Une cape plus ample et une silhouette plus haute. Aucun effet sur l\'aura.',
  },
]);

export const TRAVELER_APPEARANCE_IDS = new Set(TRAVELER_APPEARANCES.map(item => item.id));

export function normalizeTravelerAppearance(value) {
  return TRAVELER_APPEARANCE_IDS.has(value) ? value : DEFAULT_TRAVELER_APPEARANCE;
}

export function travelerAppearance(value) {
  const id = normalizeTravelerAppearance(value);
  return TRAVELER_APPEARANCES.find(item => item.id === id);
}
