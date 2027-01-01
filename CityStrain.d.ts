import City from '@civ-clone/core-city/City';
import { DataObject } from '@civ-clone/core-data-object/DataObject';
import { EntityRegistry } from '@civ-clone/core-registry/EntityRegistry';
/**
 * What a city's people still hold against its owner: turns of unhappiness left for citizens spent on hurrying, and for
 *  those drafted, each a counter that a rule set adds to as it sees fit, and every turn takes one from. And those who listened to a
 *  rival's propaganda while too few others did, all of them for the same few turns.
 */
export declare class CityStrain extends DataObject {
  private _city;
  private _drafted;
  private _draftedOn;
  private _draftedThen;
  private _hurried;
  private _swayed;
  private _swayedTurns;
  constructor(city: City);
  city(): City;
  drafted(): number;
  /** The turn anybody was last drafted. */
  draftedOn(): number;
  /** How many were drafted that turn. */
  draftedThen(): number;
  hurried(): number;
  /** How many a rival's propaganda won over in vain, while they're unhappy for it. */
  swayed(): number;
  /** For how many more turns they are. */
  swayedTurns(): number;
  /** Whether there is nothing left to hold against anybody. */
  isOver(): boolean;
  /** Somebody is drafted on `turn`, and it's `turns` more before that's forgotten. */
  draft(turn: number, turns: number): void;
  /** People are spent on hurrying, and it's `turns` more, for all of them together, before that's forgotten. */
  hurry(turns: number): void;
  /**
   * `citizens` listened to propaganda, and are unhappy for `turns`. Another try finds many of the same people, so the
   *  most at once counts.
   */
  sway(citizens: number, turns: number): void;
  pass(): void;
}
export declare class CityStrainRegistry extends EntityRegistry<CityStrain> {
  private _byCity;
  constructor();
  getByCity(city: City): CityStrain | null;
  /** The city's, made the first time it is asked for: only to add to, as one made is saved. */
  forCity(city: City): CityStrain;
}
/** Saved with the game. */
export declare const cityStrains: import('@civ-clone/core-game/Extension').Extension<CityStrainRegistry>;
export default CityStrain;
