// Walking ahead of somebody who only moves when nobody looks: grandmother's footsteps, backwards.
// A quest carries `lead` (docs/REGION_FORMAT.md). Nothing here speaks: engine.mjs tells what happened.
// Saved: { quest, x, y, looks, from }. The way walked since is kept in memory only.
const GAP = 2.6, LOST = 16;
const trails = new WeakMap();
const apart = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

export function beginLead(quest, home, steps) { return { quest: quest.id, x: home.x, y: home.y, looks: 0, from: steps }; }
/** Whether a place is in the light of somebody who looks for them. */
export const seekerNear = (seekers, spot, more = 0) => seekers.find(one => apart(one, spot) <= one.sight + more);

/**
 * One small stride of the traveller, heading (ux, uy). `lead` is changed in place.
 * Returns what happened: 'seen' (they looked back), 'lit' (a seeker's light), 'lost', 'home', or null.
 */
export function leadStep(lead, hero, [ux, uy], seekers, goal) {
  if (apart(lead, hero) > LOST) return 'lost';
  let trail = trails.get(lead);
  // After a save is read, the way between the two is simply straight.
  if (!trail) trails.set(lead, trail = { way: [{ x: hero.x, y: hero.y }], back: true, lit: !!seekerNear(seekers, lead) });
  const { way } = trail, last = way.at(-1), here = { x: hero.x, y: hero.y }, walked = apart(last, here);
  const dx = lead.x - hero.x, dy = lead.y - hero.y, far = Math.hypot(dx, dy) || 1, looking = (dx * ux + dy * uy) / far > 0.5;
  // Coming back over one's own steps is not a detour to be walked twice.
  const again = way.findIndex(p => apart(p, here) < 0.25); if (again >= 0 && again < way.length - 3) way.length = again + 1; else if (walked > 0.2) way.push(here);
  let said = null;
  if (looking) { if (!trail.back) { trail.back = true; lead.looks++; said = 'seen'; } return said; }
  trail.back = false;
  const length = () => way.reduce((sum, p, i) => sum + apart(p, i ? way[i - 1] : lead), 0);
  let step = Math.min(Math.max(0, length() - GAP), 0.28);
  while (step > 1e-6 && way.length) {
    const d = apart(way[0], lead);
    if (d <= step) { lead.x = way[0].x; lead.y = way[0].y; step -= d; if (way.length === 1) break; way.shift(); }
    else { lead.x += (way[0].x - lead.x) / d * step; lead.y += (way[0].y - lead.y) / d * step; step = 0; }
  }
  if (apart(hero, goal) <= 1.7 && apart(lead, goal) < 5) return 'home';
  const lit = !!seekerNear(seekers, lead); if (lit && !trail.lit) { lead.looks++; said = 'lit'; } trail.lit = lit;
  return said;
}
