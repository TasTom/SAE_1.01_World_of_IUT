// How a careful player would fight: looks two turns ahead with the real rules.
import { combatAction, combatEnemy, stats, potionInfo, techniqueState, intent, sparkCost, foesOf, foeBlow, plainBlow, aimAt, beastState } from '../../src/engine.mjs';
const copy = game => ({ ...game, player: { ...game.player, skills: { ...game.player.skills } }, bag: { ...game.bag }, log: [], defeated: [...game.defeated], looted: [...game.looted],
  techniques: { bought: game.techniques.bought, ready: [...game.techniques.ready], uses: { ...game.techniques.uses } }, campaign: { ...game.campaign, checkpoint: { ...game.campaign.checkpoint }, expedition: { ...game.campaign.expedition, defeated: [...game.campaign.expedition.defeated] } }, ui: game.ui && { ...game.ui, rest: { ...game.ui.rest }, ...(game.ui.foes ? { foes: game.ui.foes.map(foe => ({ ...foe })) } : {}) } });
const flasks = g => (g.bag.tonic || 0) + 2.5 * (g.bag.elixir || 0);
function worth(game, id, spare = 0) {
  if (game.ui?.kind !== 'combat' && game.ui?.title !== 'Encore une aube') return 1000 + 50 * spare + game.player.hp / stats(game).maxHp * 30 + flasks(game) * 6;
  if (game.ui?.kind !== 'combat') return -1000;
  const e = combatEnemy(game), s = stats(game), ui = game.ui;
  const wound = skill => 2 + Math.floor(game.player.skills[skill] / 8) + Math.floor(Math.max(0, game.player.level - 10) / 4);
  const left = foe => Math.max(0.01, foe.hp - 0.8 * ((foe.burn || 0) * wound('ember') + (foe.bleed || 0) * wound('blade') + (foe.spores || 0) * s.magic * 0.2) - (foe.due || []).reduce((n, d) => n + d.damage, 0) * 0.85);
  // Several: what is left of their life, and what is left of their arms.
  const all = ui.foes && foesOf(game), whole = all && all.reduce((n, f) => n + f.enemy.hp, 0), arms = all && all.reduce((n, f) => n + (f.enemy.force || 1), 0);
  const danger = all ? all.reduce((n, f) => n + (f.hp > 0 ? 0.6 * left(f) / whole + 0.4 * (f.enemy.force || 1) / arms : 0), 0) : left(ui) / e.hp;
  return -100 * danger + 45 * Math.min(1, game.player.hp / s.maxHp) - (game.player.hp < s.maxHp * 0.25 ? 40 : 0) + 6 * game.player.mana / s.maxMana + flasks(game) * 6
    + (ui.might > 0 ? 6 * Math.min(ui.might, 3) : 0) + (ui.aim ? 9 : 0) + (ui.wall + ui.weaken) * 2.5 + ui.chill * 1.2 + (ui.shield ? 40 * ui.shield / s.maxHp : 0) + (ui.balm || 0) * 2;
}
const moves = g => ['attack', 'magic', 'guard', ...(potionInfo(g).count && g.player.hp < stats(g).maxHp * 0.6 ? ['potion'] : []), ...g.techniques.ready.filter(t => !techniqueState(g, t).blocked).map(t => 'tech:' + t)];
function look(game, id, depth) {
  if (!depth || game.ui?.kind !== 'combat') return [worth(game, id, depth)];
  let best = [-Infinity];
  for (const move of moves(game)) { const next = copy(game); if (!combatAction(next, move)) continue; const v = look(next, id, depth - 1)[0]; if (v > best[0]) best = [v, move]; }
  return best;
}
export function wise(game, id, depth = 2) {
  if (beastState(game)?.wait === 0) return 'beast';
  // Whom to strike: the one against whom the best single turn is worth the most.
  if (game.ui.foes) {
    let best = [-Infinity, game.ui.target];
    for (const foe of foesOf(game)) if (foe.hp > 0) { const next = copy(game); aimAt(next, foe.index); const [v] = look(next, id, 1); if (v > best[0]) best = [v, foe.index]; }
    aimAt(game, best[1]);
  }
  return look(game, id, depth)[1] || 'attack';
}
export function plain(game) {
  // Reads the cards, no more: the bodyguard first, then whoever is the weakest.
  if (game.ui.foes) { const up = foesOf(game).filter(f => f.hp > 0); aimAt(game, (up.find(f => f.role === 'guard') || up.sort((a, b) => a.hp - b.hp)[0]).index); }
  const s = stats(game), p = game.player, heavy = game.ui.foes ? foeBlow(game)?.bare >= Math.min(p.hp, s.maxHp * 0.25) : /^(COUP LOURD|ÉCRASEMENT)|UNE ÉTOILE TOMBE/.test(intent(game)), need = Number(/^ÉCRASEMENT.*Infligez (\d+)/.exec(intent(game))?.[1] || 0);
  // The two numbers written on the buttons.
  const blade = plainBlow(game, 'attack'), spark = p.mana >= sparkCost(game) ? plainBlow(game, 'magic') : 0, best = Math.max(blade, spark);
  if (need && best >= need) return blade >= need ? 'attack' : 'magic';
  if (/^ÉLAN/.test(intent(game)) && p.mana < sparkCost(game)) return 'guard';
  if (p.hp < s.maxHp * (heavy ? 0.3 : 0.4) && potionInfo(game).count) return 'potion';
  return heavy ? 'guard' : spark >= blade ? 'magic' : 'attack';
}

// Someone on their first evening: strikes with the bigger number, only guards when the card
// of the one aimed at says so, drinks late, and never thinks of changing target.
export function novice(game) {
  const s = stats(game), p = game.player, said = intent(game);
  if (p.hp < s.maxHp * 0.35 && potionInfo(game).count) return 'potion';
  if (/^(COUP LOURD|ÉCRASEMENT)/.test(said)) return 'guard';
  return p.mana >= sparkCost(game) && plainBlow(game, 'magic') > plainBlow(game, 'attack') ? 'magic' : 'attack';
}
