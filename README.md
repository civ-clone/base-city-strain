# base-city-strain

What a city's people hold against their owner for a while, in any rule set that spends them.

- `CityStrain`: the turns left until those spent on hurrying are forgotten, the same for those drafted, and how many a
  rival's propaganda won over. `cityStrains` is the game's registry of them, and saved with it.
- `HurryWithCitizens` and `DraftCitizen`: the orders to spend a city's people on finishing what it builds, and to make a
  soldier of one. What each costs, and when it may be given, is for the rule set.
- `strainRules(prefix, game)`: the rules that have it fade, and be forgotten when the city is taken, given away or lost.
  `outlastsGift` says when a city given away still holds it.

How many turns each is worth, and how unhappy it makes anybody, is for the rule set too. Civilization III and IV's rules
use it.
