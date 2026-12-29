// Filterable, searchable, sortable Inventory & Bestiary helpers and comparison badges.
export const BAG_TABS = [
  ['all', 'Tout'],
  ['weapon', 'Armes'],
  ['armor', 'Armures'],
  ['jewel', 'Bijoux'],
  ['consumable', 'Soins'],
  ['material', 'Ressources'],
  ['sets', 'Panoplies'],
];

export const BAG_SORTS = [
  ['power', 'Force'],
  ['delta', 'Gain'],
  ['name', 'Nom'],
];

export const BESTIARY_FILTERS = [
  ['all', 'Tout'],
  ['known', 'Vaincus'],
  ['unknown', 'Inconnus'],
  ['boss', 'Boss'],
];

export function normalizeQuery(text) {
  return String(text || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
}

export function bagTabMatch(tab, item) {
  if (!item) return false;
  if (tab === 'all') return true;
  if (tab === 'weapon') return item.kind === 'weapon';
  if (tab === 'armor') return item.kind === 'armor';
  if (tab === 'jewel') return ['ring', 'charm'].includes(item.kind);
  if (tab === 'consumable') return item.kind === 'consumable';
  if (tab === 'material') return ['material', 'key', 'trophy'].includes(item.kind) || !['weapon', 'armor', 'ring', 'charm', 'consumable'].includes(item.kind);
  return false;
}

export function bagCounts(bag, items, setsCount = 0) {
  const counts = { all: 0, weapon: 0, armor: 0, jewel: 0, consumable: 0, material: 0, sets: setsCount };
  for (const [id, count] of Object.entries(bag || {})) {
    if (!count || !items[id]) continue;
    counts.all++;
    for (const key of ['weapon', 'armor', 'jewel', 'consumable', 'material']) {
      if (bagTabMatch(key, items[id])) { counts[key]++; break; }
    }
  }
  return counts;
}

export function filterAndSortBag(bag, { tab = 'all', sort = 'power', query = '', items, powerOf, isWorn, deltaOf }) {
  const needle = normalizeQuery(query);
  const rows = Object.entries(bag || {}).filter(([id, count]) => {
    if (!(count > 0) || !bagTabMatch(tab, items[id])) return false;
    if (!needle) return true;
    const item = items[id];
    return normalizeQuery(`${item.name} ${item.description || ''} ${id}`).includes(needle);
  });
  rows.sort(([a], [b]) => {
    const wornDiff = Number(!!isWorn(b)) - Number(!!isWorn(a));
    if (wornDiff) return wornDiff;
    if (sort === 'delta') {
      const dd = (deltaOf?.(b) ?? -9999) - (deltaOf?.(a) ?? -9999);
      if (dd) return dd;
    }
    if (sort === 'name') return items[a].name.localeCompare(items[b].name, 'fr');
    const dp = (powerOf(b) || 0) - (powerOf(a) || 0);
    return dp || items[a].name.localeCompare(items[b].name, 'fr');
  });
  return rows;
}

export function filterBestiaryEntries(entries, { query = '', filter = 'all', isBoss = () => false } = {}) {
  const needle = normalizeQuery(query);
  return (entries || []).filter(entry => {
    if (filter === 'known' && !entry.defeated) return false;
    if (filter === 'unknown' && entry.defeated) return false;
    if (filter === 'boss' && !isBoss(entry)) return false;
    if (!needle) return true;
    return normalizeQuery(`${entry.name || ''} ${entry.kind || ''} ${entry.text || ''} ${entry.id || ''}`).includes(needle);
  });
}

export function deltaBadge(h, label, now, then) {
  const diff = then - now;
  const cls = diff > 0 ? 'delta-badge better' : diff < 0 ? 'delta-badge worse' : 'delta-badge';
  const sign = diff > 0 ? `▲ +${diff}` : diff < 0 ? `▼ ${diff}` : '= 0';
  return h('p', { class: 'versus-row' },
    h('span', { class: 'muted' }, `${label} ${now} → ${then} `),
    h('span', { class: cls }, sign));
}
