// The year of Kavok, day after day, and what a day is worth. Pure data and dates: nothing here
// reads the clock. The interface says which day it is (`dawn` in rules.mjs); the save remembers it.
// Notes: docs/ALMANAC.md.
import { JANUARY, FEBRUARY, MARCH } from './days-winter.mjs';
import { APRIL, MAY, JUNE } from './days-spring.mjs';
import { JULY, AUGUST, SEPTEMBER } from './days-summer.mjs';
import { OCTOBER, NOVEMBER, DECEMBER } from './days-autumn.mjs';

export const MONTHS = ['Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin', 'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'];

// What a day gives to everyone, from midnight to midnight. `trait`: counted with what is worn
// (never life nor aura: the greatest life must not change while somebody sleeps).
export const GIFTS = {
  l: { name: 'Jour de leçon', text: 'Les combats apprennent davantage : +15 % d\'expérience.', learn: 0.15 },
  o: { name: 'Jour de bourse', text: '+25 % d\'or au combat.', trait: { gold: 0.25 } },
  m: { name: 'Jour de cueillette', text: '+1 à chaque récolte, et +1 matériau par adversaire qui en laisse.', pick: 1, trait: { gather: 1 } },
  a: { name: 'Jour d\'atelier', text: 'Les métiers s\'apprennent moitié plus vite.', craft: 0.5 },
  f: { name: 'Jour de tisane', text: 'Les fioles soignent mieux : +20 %.', trait: { flask: 0.2 } },
  c: { name: 'Jour de parole', text: 'Les contrats d\'auberge paient un tiers de plus.', pay: 1 / 3 },
  r: { name: 'Jour de sève', text: 'Ce qui a été cueilli repousse deux fois plus vite.', grow: 2 },
  h: { name: 'Jour de chance', text: 'Coups critiques : +4 % de chances.', trait: { luck: 0.04 } },
  e: { name: 'Jour d\'élan', text: 'Le premier coup de chaque combat est plus fort : +20 %.', trait: { opener: 0.2 } },
  s: { name: 'Jour de repos', text: 'Chaque victoire rend 6 % de la vie.', trait: { after: 0.06 } },
};
// What a day would like. `count`: how much of it.
export const WISHES = {
  b: { count: 4, say: 'Quelque chose du pays', bring: 'material' },
  f: { count: 2, say: 'De quoi se soigner', bring: 'tonic' },
  o: { count: 1, say: 'Une petite pièce', bring: 'gold' },
  c: { count: 3, say: 'Trois combats gagnés aujourd\'hui', deed: 'fights' },
  r: { count: 4, say: 'Quatre récoltes faites aujourd\'hui', deed: 'picks' },
  m: { count: 900, say: 'Neuf cents pas faits aujourd\'hui', deed: 'walk' },
};

export const DAYS = [JANUARY, FEBRUARY, MARCH, APRIL, MAY, JUNE, JULY, AUGUST, SEPTEMBER, OCTOBER, NOVEMBER, DECEMBER].flatMap((lines, month) => lines.trim().split('\n').map((line, i) => {
  const [code, name, text] = line.split('|');
  return { month, day: i + 1, gift: GIFTS[code[0]], wish: WISHES[code[1]], name, text };
}));
DAYS.forEach((day, index) => { day.index = index; });
export const YEAR = DAYS.length;
export const LEAP_DAY = 59;
const FIRST = MONTHS.map((_, month) => DAYS.findIndex(day => day.month === month));
export const nameOfDay = ({ month, day }) => `${day === 1 ? '1er' : day} ${MONTHS[month].toLowerCase()}`;

// A date as one number, 20261228: easy to save, to compare, and no clock behind it.
export const stamp = date => date.getFullYear() * 10000 + (date.getMonth() + 1) * 100 + date.getDate();
export const isStamp = n => { if (!Number.isInteger(n) || n < 20000101 || n > 99991231) return false; const date = new Date(Math.floor(n / 10000), Math.floor(n / 100) % 100 - 1, n % 100, 12); return stamp(date) === n; };
export const dayAt = n => (n ? DAYS[FIRST[Math.floor(n / 100) % 100 - 1] + n % 100 - 1] : null);

// The four feasts of the year: from one day to another, both included, across New Year if need be.
export const SEASONS = [
  { id: 'hiver', from: [12, 20], to: [1, 3] }, { id: 'printemps', from: [3, 20], to: [4, 2] },
  { id: 'ete', from: [6, 19], to: [7, 2] }, { id: 'automne', from: [9, 21], to: [10, 4] },
];
const within = (n, { from, to }) => { const at = n % 10000, a = from[0] * 100 + from[1], b = to[0] * 100 + to[1]; return a <= b ? at >= a && at <= b : at >= a || at <= b; };
export const seasonAt = n => (n ? SEASONS.find(season => within(n, season))?.id || null : null);

export const today = game => dayAt(game.almanac?.date);
export const season = game => seasonAt(game.almanac?.date);
/** What the day gives under one name: 0 when it gives something else, or when nobody knows the day. */
export const given = (game, key) => today(game)?.gift[key] || 0;
/** Whether a feast is on: one of the four, or `any` of them. Read by `holds` (lair-builder.mjs). */
export const feasting = (game, id) => { const now = season(game); return !!now && (id === 'any' || id === now); };
