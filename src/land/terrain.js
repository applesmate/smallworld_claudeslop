// Terrain types, map symbols and lost tribes: what each looks like and how it plays.

export const TERRAINS = {
  farm:   { id: 'farm',   name: 'Farmland',  color: '#e3c869', defense: 0, icon: 'M12 21V7M12 9c-2-1-3-3-3-5 2 1 3 3 3 5zM12 9c2-1 3-3 3-5-2 1-3 3-3 5zM12 14c-2-1-3-3-3-5 2 1 3 3 3 5zM12 14c2-1 3-3 3-5-2 1-3 3-3 5z', note: 'Plain land.' },
  forest: { id: 'forest', name: 'Forest',    color: '#4a8a4c', defense: 0, icon: 'M12 3l6 9h-3l4 6H5l4-6H6zM12 18v3', note: 'Plain land.' },
  hill:   { id: 'hill',   name: 'Hills',     color: '#a9c45d', defense: 0, icon: 'M2 19c3-6 7-6 10 0M8 19c3-8 9-9 14 0M2 19h20', note: 'Plain land.' },
  mount:  { id: 'mount',  name: 'Mountains', color: '#a19584', defense: 1, icon: 'M2 20 9 7l4 6 2-3 7 10zM7.5 10l1.5 1 1.5-1', note: '+1 defense.' },
  swamp:  { id: 'swamp',  name: 'Swamp',     color: '#6e8c73', defense: 0, icon: 'M6 21V10M12 21V5M18 21v-8M6 10c-1-2 0-4 1-5M12 5c-1-1-1-2 0-3M3 21h18', note: 'Plain land.' },
  sea:    { id: 'sea',    name: 'Sea',       color: '#2f6fa6', defense: 0, water: true, icon: 'M2 9c3-3 5 3 8 0s5 3 8 0 3 1 4 0M2 15c3-3 5 3 8 0s5 3 8 0 3 1 4 0', note: 'Cannot be conquered (except by Seafaring).' },
  lake:   { id: 'lake',   name: 'Lake',      color: '#4f9cc9', defense: 0, water: true, icon: 'M2 9c3-3 5 3 8 0s5 3 8 0 3 1 4 0M2 15c3-3 5 3 8 0s5 3 8 0 3 1 4 0', note: 'Cannot be conquered (except by Seafaring).' },
};
export const LAND_TERRAINS = ['farm', 'forest', 'hill', 'mount', 'swamp'];
export const isWaterTerrain = (t) => !!(TERRAINS[t] && TERRAINS[t].water);

export const SYMBOLS = {
  magic:  { id: 'magic',  name: 'Magic Source', color: '#7b3fc4', icon: 'M12 2l5 7-5 13-5-13zM7 9h10M12 2v20', note: 'Worth +1 coin to Wizards.' },
  mine:   { id: 'mine',   name: 'Mine',         color: '#8a5a1c', icon: 'M4 9c5-5 11-5 16 0M12 5 7 21', note: 'Worth +1 coin to Dwarves.' },
  cavern: { id: 'cavern', name: 'Cavern',       color: '#333333', icon: 'M3 20c0-8 4-14 9-14s9 6 9 14M9 20c0-4 1-7 3-7s3 3 3 7', note: 'Underworld races travel between Caverns.' },
};

export const LOST_TRIBE = {
  name: 'Lost Tribe',
  icon: 'M9 3h6v18H9zM9 8h6M9 13h6M11 5.5h.5M13 5.5h.5M7 10h2M15 10h2',
  color: '#6b5332',
  note: 'A neutral token: +1 defense, removed when conquered.',
};
