export default {
  id: 'commando', name: 'Commando', tokens: 4, botValue: 2.5,
  icon: 'M12 2l2 4v9h-4V6zM7 15h10M12 15v6',
  description: 'Every conquest costs 1 fewer token.',
  conquestDiscount: () => 1,
};
