import CityStrain, { cityStrains } from '../CityStrain';
import City from '@civ-clone/core-city/City';
import { Game } from '@civ-clone/core-game';
import Captured from '@civ-clone/core-city/Rules/Captured';
import Destroyed from '@civ-clone/core-city/Rules/Destroyed';
import Transferred from '@civ-clone/core-city/Rules/Transferred';
import Player from '@civ-clone/core-player/Player';
import TurnStart from '@civ-clone/core-player/Rules/TurnStart';
import { DataObject } from '@civ-clone/core-data-object/DataObject';
import { DraftCitizen, HurryWithCitizens } from '../PlayerActions';
import Unit from '@civ-clone/core-unit/Unit';
import { hydrate } from '@civ-clone/core-save-game/hydrate';
import { registerClasses } from '@civ-clone/core-save-game/registerClasses';
import { save } from '@civ-clone/core-save-game/save';
import { expect } from 'chai';
import strainRules, { StrainOptions } from '../strainRules';

/** Somewhere to hold it that a save can have without a world about it. */
class Town extends DataObject {}

const play = (outlastsGift?: StrainOptions['outlastsGift']) => {
  const game = new Game(),
    [player, other] = [new Player(game.rules), new Player(game.rules)],
    city = { player: () => player } as unknown as City;

  game.rules.register(...strainRules('test', game, { outlastsGift }));

  return {
    city,
    game,
    other,
    player,
    strain: (): CityStrain | null =>
      game.extension(cityStrains).getByCity(city),
  };
};

describe('what a city holds against its owner', (): void => {
  it('should be forgotten a turn at a time, in its owner’s turns', (): void => {
    const { city, game, other, player, strain } = play();

    expect(strain()).to.equal(null);
    game.extension(cityStrains).forCity(city).hurry(1);
    game.extension(cityStrains).forCity(city).hurry(1);
    game.extension(cityStrains).forCity(city).draft(5, 3);
    game.rules.process(TurnStart, other);
    expect([strain()!.hurried(), strain()!.drafted()]).to.eql([2, 3]);
    game.rules.process(TurnStart, player);
    game.rules.process(TurnStart, player);
    expect([strain()!.hurried(), strain()!.drafted()]).to.eql([0, 1]);
    game.rules.process(TurnStart, player);
    expect(strain()).to.equal(null);
  });

  it('should add up, and count those drafted each turn', (): void => {
    const { city, game, strain } = play();

    [5, 5, 6].forEach((turn) =>
      game.extension(cityStrains).forCity(city).draft(turn, 10)
    );
    expect([
      strain()!.drafted(),
      strain()!.draftedOn(),
      strain()!.draftedThen(),
    ]).to.eql([30, 6, 1]);
    strain()!.draft(6, 10);
    expect(strain()!.draftedThen()).to.equal(2);
  });

  it('should be the most ever won over at once, for a while after the last', (): void => {
    const { city, game, player, strain } = play();

    game.extension(cityStrains).forCity(city).sway(0, 2);
    expect(strain()!.isOver()).to.equal(true);
    strain()!.sway(3, 2);
    strain()!.sway(1, 2);
    strain()!.hurry(9);
    game.rules.process(TurnStart, player);
    game.rules.process(TurnStart, player);
    expect(strain()!.swayed()).to.equal(3);
    game.rules.process(TurnStart, player);
    expect(strain()!.swayed()).to.equal(0);
    // Those are forgotten: who's won over next doesn't bring them back.
    strain()!.sway(1, 2);
    expect(strain()!.swayed()).to.equal(1);
  });

  it('should go with the city, and not to whoever has it next', (): void => {
    const { city, game, other, player, strain } = play();

    [Captured, Transferred, Destroyed].forEach((Rule: any) => {
      game.extension(cityStrains).forCity(city).hurry(2);
      game.rules.process(Rule, city, other, player);
      expect(strain()).to.equal(null);
    });
  });

  it('should outlast being given away, where the rules say so', (): void => {
    const { city, game, other, player, strain } = play(
      (_, to): boolean => to === other
    );

    game.extension(cityStrains).forCity(city).hurry(2);
    game.rules.process(Transferred, city, other, player);
    expect(strain()!.hurried()).to.equal(2);
    game.rules.process(Transferred, city, player, other);
    expect(strain()).to.equal(null);
  });

  it('should be kept in a saved game', (): void => {
    const { game, strain } = (() => {
        const played = play(),
          town = new Town();

        played.game.extension(cityStrains).forCity(town as unknown as City);

        return {
          game: played.game,
          strain: played.game.extension(cityStrains).entries()[0],
        };
      })(),
      loaded = play().game;

    strain.hurry(4);
    strain.draft(7, 10);
    strain.sway(3, 5);
    [game, loaded].forEach((each) => {
      each.classes.register(Town);
      each.engine.registerPlugins({ test: '0.1.0' } as any);
      registerClasses(each);
    });
    hydrate(JSON.parse(JSON.stringify(save(game))), loaded);

    const [again] = loaded.extension(cityStrains).entries();

    expect([
      again.hurried(),
      again.drafted(),
      again.draftedOn(),
      again.draftedThen(),
      again.swayed(),
      again.swayedTurns(),
    ]).to.eql([4, 10, 7, 1, 3, 6]);
    expect(
      loaded.extension(cityStrains).getByCity(again.city()) === again
    ).to.equal(true);
  });
});

describe('the orders', (): void => {
  it('should say who, and how many', (): void => {
    const { city, player } = play();

    expect(new HurryWithCitizens(player, city, 3).citizens()).to.equal(3);
    expect(new DraftCitizen(player, city, Unit).unit() === Unit).to.equal(true);
  });
});
