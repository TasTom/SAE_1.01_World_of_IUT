// What the four tales of the inn share: needs, and the frame of a step.
export const event = (name, label) => ({ kind: 'event', event: name, label });
export const read = (id, label) => event('read:' + id, label);
export const heard = (quest, person, label) => event(`hear:${quest}:${person}`, label);
/** The rank from which each of the six steps of a house is told. */
export const OPENS = [1, 2, 3, 5, 7, 9];
export const stepOf = (house, tale, town, master, where) => (n, name, rest) => ({ id: `${house}.tale${n}`, tale: n, share: 'road', order: { id: house, rank: OPENS[n - 1] },
  requires: n > 1 ? [`${house}.tale${n - 1}`] : [], town, giver: `${town}.${master}`, name, where, reward: { gold: 40 + n * 20, xp: 20, item: 'elixir', count: 1 }, ...rest });
