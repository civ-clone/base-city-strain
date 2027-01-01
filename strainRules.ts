import City from '@civ-clone/core-city/City';
import CityStrain, { cityStrains } from './CityStrain';
import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import Captured from '@civ-clone/core-city/Rules/Captured';
import Criterion from '@civ-clone/core-rule/Criterion';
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
export const strainRules = (
  prefix: string,
  game: Pick<Game, 'classes' | 'extension'>,
  { outlastsGift = () => false }: StrainOptions = {}
): (Captured | Destroyed | Transferred | TurnStart)[] => {
  game.classes.register(CityStrain);

  const forget = new Effect((city: City): void => {
    const strain = game.extension(cityStrains).getByCity(city);

    if (strain !== null) {
      game.extension(cityStrains).unregister(strain);
    }
  });

  return [
    new TurnStart(
      `${prefix}:player/turn-start/strain`,
      new Effect((player: Player): void => {
        const strains = game.extension(cityStrains);

        strains
          .filter((strain) => strain.city().player() === player)
          .forEach((strain) => {
            strain.pass();

            if (strain.isOver()) {
              strains.unregister(strain);
            }
          });
      })
    ),
    new Captured(`${prefix}:city/captured/strain`, forget),
    new Destroyed(`${prefix}:city/destroyed/strain`, forget),
    new Transferred(
      `${prefix}:city/transferred/strain`,
      new Criterion(
        (city: City, player: Player): boolean => !outlastsGift(city, player)
      ),
      forget
    ),
  ];
};

export default strainRules;
