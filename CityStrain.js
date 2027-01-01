"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.cityStrains = exports.CityStrainRegistry = exports.CityStrain = void 0;
const DataObject_1 = require("@civ-clone/core-data-object/DataObject");
const EntityRegistry_1 = require("@civ-clone/core-registry/EntityRegistry");
const Extension_1 = require("@civ-clone/core-game/Extension");
/**
 * What a city's people still hold against its owner: turns of unhappiness left for citizens spent on hurrying, and for
 *  those drafted, each a counter that a rule set adds to as it sees fit, and every turn takes one from. And those who listened to a
 *  rival's propaganda while too few others did, all of them for the same few turns.
 */
class CityStrain extends DataObject_1.DataObject {
    constructor(city) {
        super();
        this._drafted = 0;
        this._draftedOn = -1;
        this._draftedThen = 0;
        this._hurried = 0;
        this._swayed = 0;
        this._swayedTurns = 0;
        this._city = city;
        this.addKey('city', 'drafted', 'draftedOn', 'draftedThen', 'hurried', 'swayed', 'swayedTurns');
    }
    city() {
        return this._city;
    }
    drafted() {
        return this._drafted;
    }
    /** The turn anybody was last drafted. */
    draftedOn() {
        return this._draftedOn;
    }
    /** How many were drafted that turn. */
    draftedThen() {
        return this._draftedThen;
    }
    hurried() {
        return this._hurried;
    }
    /** How many a rival's propaganda won over in vain, while they're unhappy for it. */
    swayed() {
        return this._swayedTurns > 0 ? this._swayed : 0;
    }
    /** For how many more turns they are. */
    swayedTurns() {
        return this._swayedTurns;
    }
    /** Whether there is nothing left to hold against anybody. */
    isOver() {
        return this._hurried + this._drafted + this.swayedTurns() === 0;
    }
    /** Somebody is drafted on `turn`, and it's `turns` more before that's forgotten. */
    draft(turn, turns) {
        this._draftedThen = this._draftedOn === turn ? this._draftedThen + 1 : 1;
        this._draftedOn = turn;
        this._drafted += turns;
    }
    /** People are spent on hurrying, and it's `turns` more, for all of them together, before that's forgotten. */
    hurry(turns) {
        this._hurried += turns;
    }
    /**
     * `citizens` listened to propaganda, and are unhappy for `turns`. Another try finds many of the same people, so the
     *  most at once counts.
     */
    sway(citizens, turns) {
        if (citizens > 0) {
            this._swayed = Math.max(this.swayed(), citizens);
            // It happens in the rival's turn, and the owner's next takes one off before anybody is asked how they feel.
            this._swayedTurns = turns + 1;
        }
    }
    pass() {
        this._drafted = Math.max(0, this._drafted - 1);
        this._hurried = Math.max(0, this._hurried - 1);
        this._swayedTurns = Math.max(0, this.swayedTurns() - 1);
    }
}
exports.CityStrain = CityStrain;
class CityStrainRegistry extends EntityRegistry_1.EntityRegistry {
    constructor() {
        super(CityStrain);
        this._byCity = this.index((strain) => strain.city());
    }
    getByCity(city) {
        var _a;
        return (_a = this._byCity.get(city)[0]) !== null && _a !== void 0 ? _a : null;
    }
    /** The city's, made the first time it is asked for: only to add to, as one made is saved. */
    forCity(city) {
        const existing = this.getByCity(city);
        if (existing !== null) {
            return existing;
        }
        const strain = new CityStrain(city);
        this.register(strain);
        return strain;
    }
}
exports.CityStrainRegistry = CityStrainRegistry;
/** Saved with the game. */
exports.cityStrains = (0, Extension_1.defineExtension)('base-city-strain:strain', {
    create: () => new CityStrainRegistry(),
    disposition: 'state',
});
exports.default = CityStrain;
//# sourceMappingURL=CityStrain.js.map