export default {
  id: 'merchant', name: 'Merchant', tokens: 2, botValue: 0,
  icon: 'M9 3h6l-2 3h-2zM12 6c-5 1-8 6-7 10 1 4 13 4 14 0 1-4-2-9-7-10M10 14h4M12 12v4',
  description: '+1 coin for every region this race holds.',
  holdValue: () => 1,
  score: (ctx, regions) => [['Merchant', regions.length]],
};
