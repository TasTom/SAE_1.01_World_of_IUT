import test from 'node:test';
import assert from 'node:assert/strict';
import { normalizeQuery, filterAndSortBag, filterBestiaryEntries, BESTIARY_FILTERS } from '../src/ui/bag-view.mjs';
import { DEFAULT_PREFS, sanitizePrefs, applyPrefs, AUDIO_MIX, MINIMAP_MODES } from '../src/ui/settings.mjs';
import { Sound, MIX_GAINS } from '../src/audio.mjs';
import { Particles } from '../src/gfx/particles.mjs';

test('normalizeQuery and filterAndSortBag match accented French item names and descriptions', () => {
  assert.equal(normalizeQuery('  Épée d’Été  '), 'epee d’ete');
  const items = {
    blade: { name: 'Épée de cendre', kind: 'weapon', description: 'Forgée dans les braises.' },
    elixir: { name: 'Fiole de soin', kind: 'consumable', description: 'Rend de la vie.' },
    ring: { name: 'Anneau d’ambre', kind: 'ring', description: 'Luit faiblement.' },
  };
  const bag = { blade: 1, elixir: 3, ring: 1 };
  const byAccent = filterAndSortBag(bag, { tab: 'all', sort: 'power', query: 'epee', items, powerOf: () => 10, isWorn: () => false });
  assert.deepEqual(byAccent.map(([id]) => id), ['blade']);
  const byDesc = filterAndSortBag(bag, { tab: 'all', sort: 'name', query: 'braises', items, powerOf: () => 10, isWorn: () => false });
  assert.deepEqual(byDesc.map(([id]) => id), ['blade']);
  const none = filterAndSortBag(bag, { tab: 'all', sort: 'power', query: 'introuvable', items, powerOf: () => 10, isWorn: () => false });
  assert.equal(none.length, 0);
});

test('filterBestiaryEntries supports known, unknown, boss, and accent-insensitive text search', () => {
  assert.equal(BESTIARY_FILTERS.length, 4);
  const list = [
    { id: 'wolf', name: 'Loup des ronces', kind: 'Bête', defeated: true, boss: false },
    { id: 'king', name: 'Le Dernier Roi', kind: 'Gardien', defeated: false, boss: true },
    { id: 'epee', name: 'Ombre affamée', kind: 'Créature', defeated: true, boss: false },
  ];
  assert.equal(filterBestiaryEntries(list, { filter: 'known' }).length, 2);
  assert.equal(filterBestiaryEntries(list, { filter: 'unknown' }).length, 1);
  assert.deepEqual(filterBestiaryEntries(list, { filter: 'boss', isBoss: e => e.boss }).map(e => e.id), ['king']);
  assert.deepEqual(filterBestiaryEntries(list, { query: 'affamee' }).map(e => e.id), ['epee']);
});

test('audio mix settings and minimap preference sanitize and drive Sound multipliers', () => {
  assert.equal(DEFAULT_PREFS.musicMix, 'full');
  assert.equal(DEFAULT_PREFS.sfxMix, 'full');
  assert.equal(DEFAULT_PREFS.showMinimap, 'on');
  assert.ok(Object.hasOwn(AUDIO_MIX, 'off') && Object.hasOwn(MINIMAP_MODES, 'off'));

  const clean = sanitizePrefs({ musicMix: 'low', sfxMix: 'bad', showMinimap: 'off' });
  assert.equal(clean.musicMix, 'low');
  assert.equal(clean.sfxMix, 'full');
  assert.equal(clean.showMinimap, 'off');

  const stub = { dataset: {}, style: { setProperty() {} } };
  applyPrefs(stub, clean, false);
  assert.equal(stub.dataset.minimap, 'off');

  const s = new Sound(1);
  s.setMix({ music: 'off', sfx: 'low' });
  assert.equal(s.musicGain, MIX_GAINS.off);
  assert.equal(s.sfxGain, MIX_GAINS.low);
});

test('Particles emits finite indoor/dungeon ambient motes and interactive chest/hearth/beacon sparkles', () => {
  const p = new Particles();
  p.reset({ air: 'dust', emitters: [] });
  const figures = [
    { entity: { type: 'chest', x: 5, y: 5 }, look: {} },
    { entity: { type: 'delve-brazier', x: 6, y: 5 }, look: {} },
    { entity: { type: 'delve-shrine', x: 7, y: 5 }, look: {} },
  ];
  p.step(0.016, 4.2, { x: 6, z: 5 }, 10, 8, figures, 0, null, [], null, null);
  const baseLen = p.data().length;
  p.step(0.016, 4.2, { x: 6, z: 5 }, 10, 8, figures, 0, null, [], null, 'dungeon');
  const rich = p.data();
  assert.ok(rich.length > baseLen, 'dungeon mode + interactive props should emit additional ASCII motes');
  assert.equal(rich.length % 7, 0);
  for (let i = 0; i < rich.length; i++) assert.ok(Number.isFinite(rich[i]));
});
