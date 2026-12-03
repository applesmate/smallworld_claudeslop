// The line of race-and-power pairs for hire, and the coins paid to skip along it.
import { RACES, RACE } from '../races/index.js';
import { POWERS, POWER } from '../powers/index.js';
import { shuffle } from '../core/random.js';
import { currentPlayer, addLog } from '../core/queries.js';
import { comboName } from '../core/abilities.js';

export const MARKET_SIZE = 6;

/** Fills the decks with the base game plus any expansion packs in play. */
export function setUpMarket(g, rnd) {
  const packs = new Set(['base', ...(g.expansions || [])]);
  g.raceDeck = shuffle(RACES.filter((r) => packs.has(r.pack || 'base')).map((r) => r.id), rnd);
  g.powerDeck = shuffle(POWERS.filter((p) => packs.has(p.pack || 'base')).map((p) => p.id), rnd);
  g.market = [];
  for (let i = 0; i < MARKET_SIZE; i++) g.market.push({ race: g.raceDeck.shift(), power: g.powerDeck.shift(), coins: 0 });
}

/** Cost in coins of taking the pair at `index`: one coin left on each pair skipped. */
export const pickCost = (index) => index;

/**
 * The current player hires the pair at `index`. Returns the new combo, or an error message.
 */
export function hireFromMarket(g, index) {
  const p = currentPlayer(g);
  if (index < 0 || index >= g.market.length) return 'No such combo';
  if (p.coins < pickCost(index)) return 'Not enough coins to skip that far';
  for (let k = 0; k < index; k++) g.market[k].coins++;
  p.coins -= pickCost(index);
  const [offer] = g.market.splice(index, 1);
  p.coins += offer.coins;
  p.earned = (p.earned || 0) + offer.coins;
  const id = 'c' + g.nextComboId++;
  const combo = { id, race: offer.race, power: offer.power, owner: g.cur, dec: false, hand: RACE[offer.race].tokens + POWER[offer.power].tokens, holes: 0, wealthPaid: false };
  g.combos[id] = combo;
  p.active = id;
  if (g.raceDeck.length && g.powerDeck.length) g.market.push({ race: g.raceDeck.shift(), power: g.powerDeck.shift(), coins: 0 });
  addLog(g, `${p.name} takes the ${comboName(combo)}${index ? ` (paid ${index})` : ''}${offer.coins ? `, collecting ${offer.coins}` : ''}.`);
  return combo;
}

/** A race leaving the board goes back under its deck, as does its power. */
export function returnToDecks(g, combo) {
  g.raceDeck.push(combo.race);
  g.powerDeck.push(combo.power);
}
