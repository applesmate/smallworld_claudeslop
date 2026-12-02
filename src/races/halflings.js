const HOLES = 2;

/** Halflings arrive anywhere and dig in: their first two regions are immune. */
export default {
  id: 'halflings', name: 'Halflings', tokens: 6, maxTokens: 11, color: '#8fbf4f', botValue: 1,
  icon: 'M5 21v-9a7 7 0 0 1 14 0v9zM3 21h18M15 15v1',
  description: 'May enter the map anywhere. Their first two regions get Holes-in-the-Ground and are immune. Holes vanish in decline.',
  entersAnywhere: true,
  markers: [{ field: 'hole', name: 'Halfling hole', immune: true, clearOnDecline: true, blockedBy: 'Protected by a Halfling hole',
    icon: 'M3 15c0-3 4-5 9-5s9 2 9 5-4 5-9 5-9-2-9-5zM7 15c1-1 3-2 5-2s4 1 5 2', bg: '#5b4a2e', fg: '#f0e2c0', note: 'Region immune.' }],
  onRegionTaken({ g, combo }, r) {
    if ((combo.holes || 0) < HOLES) {
      g.regions[r].hole = 1;
      combo.holes = (combo.holes || 0) + 1;
    }
  },
};
