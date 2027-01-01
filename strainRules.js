"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.strainRules = void 0;
const CityStrain_1 = require("./CityStrain");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const Captured_1 = require("@civ-clone/core-city/Rules/Captured");
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const Destroyed_1 = require("@civ-clone/core-city/Rules/Destroyed");
const Transferred_1 = require("@civ-clone/core-city/Rules/Transferred");
const TurnStart_1 = require("@civ-clone/core-player/Rules/TurnStart");
/**
 * Each turn of its owner's, what a city holds against them is a turn nearer to being forgotten, and it holds
 *  nothing of it against the next. `prefix` is the rule set's own, for the rules' ids. Call it as the rule set's rules are
 *  registered: it also has saved games know the class.
 */
const strainRules = (prefix, game, { outlastsGift = () => false } = {}) => {
    game.classes.register(CityStrain_1.default);
    const forget = new Effect_1.default((city) => {
        const strain = game.extension(CityStrain_1.cityStrains).getByCity(city);
        if (strain !== null) {
            game.extension(CityStrain_1.cityStrains).unregister(strain);
        }
    });
    return [
        new TurnStart_1.default(`${prefix}:player/turn-start/strain`, new Effect_1.default((player) => {
            const strains = game.extension(CityStrain_1.cityStrains);
            strains
                .filter((strain) => strain.city().player() === player)
                .forEach((strain) => {
                strain.pass();
                if (strain.isOver()) {
                    strains.unregister(strain);
                }
            });
        })),
        new Captured_1.default(`${prefix}:city/captured/strain`, forget),
        new Destroyed_1.default(`${prefix}:city/destroyed/strain`, forget),
        new Transferred_1.default(`${prefix}:city/transferred/strain`, new Criterion_1.default((city, player) => !outlastsGift(city, player)), forget),
    ];
};
exports.strainRules = strainRules;
exports.default = exports.strainRules;
//# sourceMappingURL=strainRules.js.map