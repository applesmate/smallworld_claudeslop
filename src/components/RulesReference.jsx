import { TURNS_BY_PLAYERS } from '../core/constants.js';
import { STARTING_COINS } from '../coins/scoring.js';

export function RulesReference() {
  return (
    <ol className="rules">
      <li><b>Goal.</b> Hold the most coins after the last turn ({TURNS_BY_PLAYERS[2]} turns for 2–3 players, {TURNS_BY_PLAYERS[4]} for 4, {TURNS_BY_PLAYERS[5]} for 5–6). Everyone starts with {STARTING_COINS} coins.</li>
      <li><b>Pick a people.</b> With no active race, take a race-and-power pair from the six for hire. Each pair you skip costs 1 coin, placed on it; you pocket any coins sitting on the pair you take. Your tokens = race number + power number.</li>
      <li><b>Conquer.</b> Your first region must touch the map edge (or border a sea that does). After that, take regions next to ones you hold. A conquest costs <b>2 tokens + 1 per defending token</b>, plus 1 each for a mountain, lost tribe, encampment, fortress or troll lair (never less than 1). Seas and lakes are off-limits unless Seafaring.</li>
      <li><b>Losses.</b> A conquered active race loses one token (Elves none) and the rest return to it; they are redeployed automatically and evenly among its remaining regions. Tokens of a race in decline and lost tribes are simply removed.</li>
      <li><b>Final conquest.</b> When you are short of tokens for a region, you may roll the reinforcement die (0, 0, 0, 1, 2, 3) once to try anyway. Win or lose, conquests end.</li>
      <li><b>Later turns.</b> Gather all but one token from each region, optionally abandoning regions first, and conquer again.</li>
      <li><b>Redeploy.</b> At the end of your conquests, move tokens among your regions; each keeps at least one. Place encampments, fortresses or heroes if your power has them.</li>
      <li><b>Decline.</b> Instead of conquering, put your race into decline: one token stays per region and the power is lost. Your previous race in decline leaves the board. Next turn you choose a new race. You still score that turn.</li>
      <li><b>Score.</b> At the end of every turn: 1 coin per region held by any of your races, plus race and power bonuses. In online games you see only your own coins until the end.</li>
      <li><b>Undo.</b> Your moves in the current turn can be undone until a die is rolled.</li>
    </ol>
  );
}
