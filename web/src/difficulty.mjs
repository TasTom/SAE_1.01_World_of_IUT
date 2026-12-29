// How hard the foes are. The world, its stories and its experience never change,
// only the fights. `voyage` is the reference every balance figure is made for.
export const DEFAULT_DIFFICULTY = 'voyage';
export const DIFFICULTIES = {
  conte: { name: 'Conte', hp: 0.8, attack: 0.7, gold: 1, text: 'Pour suivre l’histoire. Les adversaires sont moins solides et frappent moins fort.' },
  voyage: { name: 'Voyage', hp: 1, attack: 1, gold: 1, text: 'L’équilibre prévu. Finissable sans tout explorer.' },
  epreuve: { name: 'Épreuve', hp: 1.3, attack: 1.15, gold: 1.25, fury: true,
    // Gear, sets and techniques outgrow the foes in the second half of the levels: the trial catches up there,
    // gradually between the two levels below, on top of the figures above.
    late: { from: 100, full: 120, hp: 1.15, attack: 1.2 },
    text: 'Pour voyageurs bien équipés. Adversaires plus solides, surtout après le niveau 100, et tous les gardiens s’enragent à mi-vie. +25 % d\'or.' },
};

// `level` is the foe's, for what a difficulty only asks of the higher ones.
export function harden(enemy, id, level = 1) {
  const mode = DIFFICULTIES[id];
  if (!enemy || !mode || id === DEFAULT_DIFFICULTY) return enemy;
  const pattern = enemy.pattern || ['attack', 'attack', 'heavy'];
  const late = mode.late, ramp = late ? Math.min(1, Math.max(0, (level - late.from) / (late.full - late.from))) : 0;
  const more = key => (ramp ? 1 + (late[key] - 1) * ramp : 1);
  return { ...enemy, hp: Math.round(enemy.hp * mode.hp * more('hp')), attack: Math.max(1, Math.round(enemy.attack * mode.attack * more('attack'))), gold: Math.round(enemy.gold * mode.gold),
    // A keeper without a rage of its own strikes one more heavy blow per round.
    ...(mode.fury && enemy.boss && !enemy.rage ? { rage: { attack: Math.ceil(enemy.attack * 0.08), pattern: [...pattern, 'heavy'] } } : {}) };
}
