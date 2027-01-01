import City from '@civ-clone/core-city/City';
import { Game } from '@civ-clone/core-game';
import Captured from '@civ-clone/core-city/Rules/Captured';
import Destroyed from '@civ-clone/core-city/Rules/Destroyed';
import Transferred from '@civ-clone/core-city/Rules/Transferred';
import Player from '@civ-clone/core-player/Player';
import TurnStart from '@civ-clone/core-player/Rules/TurnStart';
export interface StrainOptions {
  /** Whether a city given to `player` goes on holding what it did against them. It doesn't, unless it's said. */
  outlastsGift?: (city: City, player: Player) => boolean;
}
/**
 * Each turn of its owner's, what a city holds against them is a turn nearer to being forgotten, and it holds
 *  nothing of it against the next. `prefix` is the rule set's own, for the rules' ids. Call it as the rule set's rules are
 *  registered: it also has saved games know the class.
 */
export declare const strainRules: (
  prefix: string,
  game: Pick<Game, 'classes' | 'extension'>,
  { outlastsGift }?: StrainOptions
) => (Captured | Destroyed | Transferred | TurnStart)[];
export default strainRules;
