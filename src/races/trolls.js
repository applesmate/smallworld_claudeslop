/** Trolls build a lair wherever they settle; lairs outlast the race's decline. */
export default {
  id: 'trolls', name: 'Trolls', tokens: 5, maxTokens: 10, color: '#4e6b3a', botValue: 1.5,
  icon: 'M3 19c0-7 4-12 9-12s9 5 9 12zM9 13h1M14 13h1M10 16h4',
  description: 'Each region they take gets a Lair: +1 defense that lasts into decline.',
  markers: [{ field: 'lair', name: 'Troll lair', defense: 1,
    icon: 'M4 19c0-5 3-8 8-8s8 3 8 8zM8 11l2-4 2 3 2-4 2 5', bg: '#5b6b4a', fg: '#ffffff', note: '+1 defense.' }],
  onRegionTaken({ g }, r) {
    g.regions[r].lair = 1;
  },
};
