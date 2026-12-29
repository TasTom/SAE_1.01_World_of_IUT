// What the files of the travelling companions share.
export const event = (name, label) => ({ kind: 'event', event: name, label });
export const read = (id, label) => event('read:' + id, label);
export const heard = (quest, person, label) => event(`hear:${quest}:${person}`, label);
/** A step of a companion's tale. The nth one is told once the trust has reached rank n; it pays by level. */
export const stepOf = (mate, town, where) => (n, name, rest) => ({ id: `${mate}.tale${n}`, tale: n, share: 'road', order: {}, mate: { id: mate, rank: n },
  requires: n > 1 ? [`${mate}.tale${n - 1}`] : [], town, giver: 'route.' + mate, name, where, reward: { gold: 40 + n * 20, xp: 20, item: 'elixir', count: 1 }, ...(n === 4 ? { along: true } : {}), ...rest });
/** Something to look at together: it says nothing to whoever comes without the companion. */
export const sight = (mate, key, area, x, y, name, look, text, more = {}) => ({ area, id: `route.${mate}.${key}`, x, y, type: 'notice', glyph: '?', name, look: 'route-' + look, text: [text].flat(), mate, ...more });
export const thing = (mate, key, area, x, y, name, look, text, more = {}) => ({ area, id: `route.${mate}.${key}`, x, y, type: 'notice', glyph: '?', name, look: 'route-' + look, text: [text].flat(), ...more });
export const person = (key, area, x, y, name, text, more = {}) => ({ area, id: 'route.' + key, x, y, type: 'townsfolk', glyph: 'N', name, like: 'route-' + key, art: 'hero', text: [text].flat(), ...more });
/** Seen only while a step is under way. */
export const during = quest => ({ after: { asked: quest }, gone: { finished: [quest] } });
/** A creature of a tale: as strong as whoever comes, and won by standing until it has said everything. */
export const foe = (id, area, x, y, name, quest, more) => ({ area, id, x, y, type: 'enemy', glyph: 'G', name: name + ' niv. 12', enemy: id, measured: true, minor: { name, level: 12, brute: true, xp: 0, gold: 36 }, after: { asked: quest }, hold: 7, ...more });
