/** Elves never lose a token when they are conquered. */
export default {
  id: 'elves', name: 'Elves', tokens: 6, maxTokens: 11, color: '#2e9e5b', botValue: 1,
  icon: 'M5 19C5 9 11 4 20 4c0 9-5 15-15 15zM5 19l9-9',
  description: 'Never lose a token when conquered: every token returns to hand.',
  tokensLostWhenDefeated: 0,
};
