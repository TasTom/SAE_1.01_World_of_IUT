// How hard the foes are. The world, its stories and its experience never change,
// only the fights. `voyage` is the reference every balance figure is made for.
export const DEFAULT_DIFFICULTY = 'voyage';
export const DIFFICULTIES = {
  conte: { name: 'Conte', hp: 0.8, attack: 0.7, gold: 1, text: 'Pour suivre l’histoire. Les adversaires sont moins solides et frappent moins fort.' },
  voyage: { name: 'Voyage', hp: 1, attack: 1, gold: 1, text: 'L’équilibre prévu. Finissable sans tout explorer.' },
  epreuve: { name: 'Épreuve', hp: 1.3, attack: 1.15, gold: 1.25, fury: true, text: 'Pour voyageurs bien équipés. Adversaires plus solides, et tous les gardiens s’enragent à mi-vie. +25 % d\'or.' },
};

export function harden(enemy, id) {
  const mode = DIFFICULTIES[id];
  if (!enemy || !mode || id === DEFAULT_DIFFICULTY) return enemy;
  const pattern = enemy.pattern || ['attack', 'attack', 'heavy'];
  return { ...enemy, hp: Math.round(enemy.hp * mode.hp), attack: Math.max(1, Math.round(enemy.attack * mode.attack)), gold: Math.round(enemy.gold * mode.gold),
    // A keeper without a rage of its own strikes one more heavy blow per round.
    ...(mode.fury && enemy.boss && !enemy.rage ? { rage: { attack: Math.ceil(enemy.attack * 0.08), pattern: [...pattern, 'heavy'] } } : {}) };
}
