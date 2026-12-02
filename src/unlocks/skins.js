// Token skins: how your race chips look on the map. One more unlocks at each level up to 8.
export const SKINS = [
  { id: 'classic',   name: 'Classic',   level: 1, fill: 'race', ink: 'auto' },
  { id: 'parchment', name: 'Parchment', level: 2, fill: '#f3e7c9', ink: 'race', inner: true },
  { id: 'bronze',    name: 'Bronze',    level: 3, gradient: ['#f6d29a', '#b07a35', '#6e4a1f'], ink: '#2b1a08' },
  { id: 'jade',      name: 'Jade',      level: 4, gradient: ['#b6f0d4', '#2f9e6e', '#155c3e'], ink: '#ffffff' },
  { id: 'frost',     name: 'Frost',     level: 5, gradient: ['#ffffff', '#c6e8ff', '#6aa9d8'], ink: 'race', inner: true },
  { id: 'ember',     name: 'Ember',     level: 6, gradient: ['#ffe08a', '#f26b1d', '#9c1c0c'], ink: '#fff7e0' },
  { id: 'obsidian',  name: 'Obsidian',  level: 7, fill: '#15121a', ink: 'race', inner: true },
  { id: 'starlight', name: 'Starlight', level: 8, gradient: ['#5a4bc2', '#241c66', '#0b0826'], ink: '#ffd76a', stars: true },
];
export const SKIN = Object.fromEntries(SKINS.map((s) => [s.id, s]));
export const skinFor = (id) => SKIN[id] || SKIN.classic;
