import { legalActions } from '../game/kuhn.js';
import { secureRandom } from '../game/rng.js';
import { STRATEGIES } from './strategies.js';

// The bot is only ever given its own card and the betting so far.
export function chooseAction({ level, card, history }, random = secureRandom) {
  const [passive, aggressive] = legalActions(history);
  return random() < STRATEGIES[level][history][card] ? aggressive : passive;
}
