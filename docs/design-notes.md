# Habitat game: design notes

## Changed on 1 January 2027: the first five Kanto zones

Meadow, Shore and Mountain are replaced by five zones with names from Kanto. Where the sections below disagree with this one, this one wins.

| Zone | Residents | Boards | Fixed tile, on every board | Held tile, drawn into the hand |
|---|---|---|---|---|
| Pallet Fields | 12 | 6 | 3 berry bushes: count as grass or flowers | Path: joins the pieces on either side |
| Viridian Forest | 11 | 5 | 3 ancient trees: count as a tree for every habitat touching them, never used up | Fallen log: covers two squares, each half counts as a tree |
| Mt. Moon | 12 | 5 | 2 glowing crystals: at night count as any shared piece | Burrow: any two burrows touch, however far apart. The Cave needs two |
| Cerulean Cape | 14 | 7 | 5 sandbars: needed as sand, or flooded with water | Current: counts as water, and can push a piece |
| Rock Tunnel | 12 | 6 | 5 boulders: break into rock when someone moves in beside them | Rubble: counts as rock, and can cover a loose piece |

- **Fixed tiles** land in new places on each board and are never dealt. They can't be moved, changed or covered, apart from what the table says. Smash can clear a boulder.
- **Held tiles** are 1 in 6 of the pieces dealt. At least one habitat in each zone needs one.
- **Board limits come from automatic players.** A casual one meets nearly everyone on a first pass but earns under 90% of the hearts. A careful one can earn them all with replays.
- **Dex kept, hearts restarted.** Everyone met in the three earlier zones is still met. Eleven species have no zone yet, and wait for later ones: Abra, Farfetch'd, Staryu, Gastly, Dratini, Vulpix, Charmander, Charmeleon, Machop, Machoke and Magnemite.

## Changed on 1 January 2027: zone dexes and habitat boards

The idle game wasn't fun, so the game is now a collecting puzzle. Where the notes below disagree with this section, this section wins.

**Collecting**

- **Regions hold zones, and each zone is separate:** its own dex, habitats, mix of pieces, boards and hearts. Nothing in one zone affects another. All zones are open from the start.
- **Each species is in one zone,** with the rest of its line. So Poliwag is only in the Shore, and Charmander and Mankey are only in the Mountain.
- **Each resident has 3 hearts.** Living on a finished board earns one.
- **Boards are limited:** Meadow 5, Shore 6, Mountain 7. Meeting everyone should be fairly easy. Full hearts are the challenge.
- **Any board can be replayed, with new pieces.** A board holds one result, so the player keeps either the old or the new one. Everyone met stays in the dex either way.

**A board**

- **No waiting.** Nothing runs on a timer, and nothing happens while the game is closed.
- **6 by 6 squares.** The player holds 3 pieces and places one at a time. It ends when the board is full.
- **A habitat is a group of touching pieces,** in any shape: 3 for a common resident, 5 for a rare one, 6 for a very rare one, and one fewer with a lower stage on the board. Inviting a resident uses the pieces up.
- **Any resident of the zone can come on any of its boards.** Some come only at night, which comes round every few pieces.
- **Skills are one-use moves.** A resident lends its move while 3 pieces it likes are around it. Ditto copies any resident's move.
- **Undo goes back one step,** enough for a slip.

**Gone:** gathering, resources, storage, building times, arrival odds, worker assignment, feeding, gifts, Hurry and speed-ups. Old saves are ignored.

Last updated: 31 December 2026

You are building this by hand. Claude only takes notes.

## Decided

### The game

- **Goal:** collect creatures by building habitats that invite them in. No combat.
- **Creatures:** Pokémon, and a lot of them. *(Replaces the original creatures.)*
- **Format:** web-based incremental game, single player only.
- **Main loop:** assigning tasks, terraforming and building.
- **The player is a Ditto** that can do the basic jobs. This is how the game starts, before any Pokémon have arrived. Later, Ditto can transform into any Pokémon the player has attracted and use its skill, so it is one flexible extra worker.
- **Ditto is Kanto's number 132,** filled in from the start. It doesn't count towards plan milestones, and no Ditto habitat is needed.
- **Opening:** the game starts with two free habitats that both attract Mankey. Ditto can gather, make more habitats and terraform, but every other skill comes from a Pokémon arriving, including building houses. Mankey is common in the Tall Grass. This shouldn't get stuck: if Pidgey, Charmander and even Meowth take Tall Grass habitats, one more can only bring Mankey, and Ditto can add plots to make room. It does need a free plot, enough resources and the Tall Grass plan.
- **Ditto can terraform from the start,** so the player can always make room. Pokémon with the skill make projects faster rather than possible.
- **Ditto's speed:** full speed at gathering and at any skill it copies. Its limit is that there is only one of it.
- **Controlling Ditto:** it works on an assigned task by itself, and the player can speed it up now and then. Never encourage button spamming. The speed-up uses charges that build up over time, holding up to 3, which the player spends whenever they like. One charge builds every 8 minutes, at each change of morning, afternoon and night, and makes Ditto work at triple speed for 2 minutes.
- **Pace:** kept as simulated, about 19 days at one visit a day, 11 at two and 7 at three. Checking in more is rewarded, never required.
- **No time pressure.** The game is very light to check, and nothing is lost by leaving it.
- **Audience:** just you. A personal project, not released.
- **Devices:** phones and computers. Tapping on phones, with hotkeys for keyboard players.
- **Saving:** automatic in the browser, with a save code to copy between devices or keep as a backup. No server or login.
- **Interface:** habitat cards, not a tile map. The main screen shows one zone at a time: its scene and conditions on top, its plots as cards below, and a swipe or tab to other zones. Visitors waiting in other zones need a badge.
- **Data:** the free PokéAPI.
- **Art:** simple colours and icons for zones and habitats. PokéAPI sprites for the Pokémon, and for items where it has a fitting one.
- **Left out for now:** an ending or continuing goal after species 40, because the first version is only an MVP, and a tutorial.

### World

- **World:** regions contain zones. Zones differ in wetness, light, temperature and height.
- **Regions are the Pokémon ones,** each bringing its own generation: Kanto with generation 1 first, then Johto with generation 2, and so on. Every region needs a full range of zones.
- **Opening a zone:** a small building project that leads there, such as a boardwalk to the shore or steps up the mountain. Earning a zone's first habitat plan reveals its path project: the first shore plan reveals the path to the shore. (Assumed to work the same way for the mountain.)
- **Moving between regions:** any Pokémon can move to a home with space in any region, and works in the region where it lives.
- **Earlier regions keep producing** after the player moves on.
- **Expansion:** the player starts in one region, then expands. A new region needs a species goal plus a large building project, such as a bridge or boat.
- **Zone space is plots.** Each habitat or house takes one, and terraforming projects add more. Extra plots don't get more expensive: habitats should usually be limited by resources, not plots. The meadow starts with 6 plots, including the two used by the free habitats. If both free habitats are Tall Grass, one of each meadow habitat leaves room for 1 house at first. Ditto can clear land for more. The shore and mountain start with 4 each and can grow to 8. The meadow can also grow to 8, for 24 plots in all.
- **Terraforming is done through one-off projects,** which take only time, never resources. Any number can run at once, with the workers shared between them. Examples: Dig Channels (wetter), Raise Hill (higher). A finished project can be undone with an opposite one, such as Drain Land (drier), which also takes time. Plots gained are always kept.
- **Terraforming projects in the first version:**

  | Project | Effect |
  |---|---|
  | Clear Land | Adds a plot, up to 8 in a zone |
  | Dig Channels / Drain Land | Wetter / drier |
  | Raise Hill / Level Ground | Higher / lower |
  | Open Clearing / Plant Shade | Brighter / darker |
  | Raise Windbreak / Open Wind Gap | Warmer / cooler |

  Only Clear Land adds plots, so repeating a pair gains nothing.
- **Limits on terraforming:** at most two of a zone's four land pairs can differ from how it started, so it keeps its character. Setting a neutral pair counts as a change. Undoing a change frees it up for something else.
- **Terraforming is not a prerequisite.** It matters for resource generation, extra space for habitats, and happiness.
- **Land and resources:** every zone gives every basic resource, but its land favours some: the meadow wood and berries, the shore fibre, the mountain stone. Consequence: the best land for output may not be what the residents like.
- **Eight kinds of land, in four opposite pairs:** wet or dry, bright or dark, warm or cool, high or low. Each type wants one of them. These replace the earlier mild land.
- **What each type wants,** and where it is found:

  | Land | Types | Zone that starts with it | Favours |
  |---|---|---|---|
  | Bright | Grass, Electric | Meadow | Wood |
  | Warm | Fire, Normal, Fairy | Meadow | Berries |
  | Wet | Water, Dragon | Shore | Fibre |
  | Cool | Ice, Psychic | Shore | Nothing |
  | Low | Bug, Poison | Shore | Nothing |
  | High | Flying, Fighting, Steel | Mountain | Stone |
  | Dry | Ground, Rock | Mountain | Nothing |
  | Dark | Ghost, Dark | Mountain | Nothing |

  - A zone is neutral on any pair it doesn't start with: the meadow on wet or dry and high or low, the shore on bright or dark, the mountain on warm or cool. Terraforming can change that.
  - Checked against the 40 species: 33 of 43 zone-and-species pairings suit the zone they arrive in, and every species suits at least one zone from the start.
  - Resources stay as they were in each zone, so the pacing check still holds.
  - In this set of 40, only Gastly likes dark and only Abra likes cool.
- **Dual types:** land that suits either type counts as suitable.
- **Land preferences come from type.** Living on unsuitable land lowers a Pokémon's happiness cap, so it can't get the full bonuses, but it isn't made unhappy. Consequence: who lives together in a zone matters.

### Habitats and homes

- **Prerequisite:** a bespoke habitat, built from resources. This is what makes a Pokémon eligible to appear.
- **Habitat groups:** each habitat attracts a small themed group of species, at different rarities and times of day. Early example: a Reed Pond for Poliwag, Psyduck and Magikarp. At 3 or 4 species each, 151 species need about 40 to 60 habitats.
- **Habitat plans are earned** mainly by the number of species collected, with plans close together at first and further apart later. The milestones are in the first version section. Any arrival counts, so progress never depends on one unlucky Pokémon. In the first version the milestones give all 12 plans, so completing a group, scouting and gifts don't give any. The Tall Grass plan is known from the start, because the opening needs it.
- **Where species appear:** decided line by line, wherever each stage's theme fits. A species can appear at several habitats, with a different rate at each.
- **Shared species count for every group they belong to.** One arrival fills them in on all of their plans. This applies to Charmander, Magikarp, Mankey, Poliwag and Vulpix.
- **After a habitat's group is collected:** completing the group gives a decoration (a one-off reward). To keep attracting new species, the player builds a different habitat.
- **What a plan shows:** a silhouette, the rarity and the time of day for each Pokémon it attracts. Each one is filled in once collected.
- **Removing a bespoke habitat** is free and easy. Claude's reading: no cost, no demolisher and no waiting, once its resident has moved out. The plan is kept, so it can be rebuilt. Rare finds used to build it are returned, but basic and crafted resources aren't. Demolishers are only for houses.
- **What builds cost:** meadow habitats, houses for 1 and the path to the shore use basic resources only, with one exception below. Shore and mountain habitats, the path to the mountain and houses for 2 or 4 also need crafted materials. So nothing early waits on a rare crafter.
- **Rare finds are Star Pieces,** found by scouts. They are needed only for the two habitats that attract very rares: the Flower Bed (the exception in the meadow) and the Misty Cove. The Flower Bed therefore needs a scout first, and Pidgey is a common one in the Tall Grass. Star Pieces stand in for more bespoke rare items, to come later. Spending extras on special decorations is also for later.
- **Decorations:** crafters can make six simple ones, as often as needed, for 10 of one material each: Rug and Hammock (rope), Bench and Shelf (logs), Lamp and Planter (bricks). Special ones come from completing habitat groups and from gifts.
- **Generic homes:** can also be built. Moving a Pokémon into one frees its habitat to attract someone new. Houses hold 1, 2 or 4 Pokémon at different costs, and smaller ones can be upgraded to bigger ones. With 12 habitats and 40 species, at least 28 Pokémon need housing, which is 7 of the largest. A house starts as a plainer home than a bespoke habitat. Any 3 different decorations bring it level. (Upgrades only add space.)

### Appearing and evolving

- **One of each species.** No duplicates.
- **Clock:** an in-game day lasts 24 real minutes. Morning, afternoon and night last 8 minutes each, with a roll every 4 minutes. All the odds use this.
- **Day and night:** some Pokémon appear only at certain times. Morning is 4 am to 12 pm, afternoon 12 pm to 8 pm, night 8 pm to 4 am.
- **Rolls:** chances are rolled every 4 hours. That is 6 rolls a day, 2 in each period.
- **Roll rules:** at its roll, a habitat first checks whether anyone comes, then picks one species, weighted by rarity. At most one arrival per habitat per roll. While playing, the first Pokémon to arrive takes the place and the habitat stops rolling. While away, the rarest one gets it. If two habitats would bring the same species at once, one gets it and the other picks again.
- **Who is in the draw:** Pokémon already collected drop out. The chance that anyone comes is the sum of the remaining active species' chances, so each keeps exactly its listed chance.
- **One Pokémon per habitat.** The habitat is that Pokémon's home, so it attracts nobody else until the resident moves out. To attract the next one, move the resident to a generic house or build another habitat. So at most one Pokémon per habitat per night.
- **Rarity and chance:** once a Pokémon's prerequisites are met, it has its own chance of appearing, set by a rarity system. Having its lower stage raises that chance, but isn't required: any stage can appear at its base odds once its habitat is built.
- **Rarity tiers:** only three, matching evolution stage: common, rare, very rare. Standalone Pokémon and two-stage lines are set by hand. A species' tier is set per habitat, so it can be common in one and rare in another. Only the three standard rates are used.
- **Average time to appear, before boosts:** common about 20 minutes, rare 1.5 hours, very rare 10 hours, counting only active times of day. With a roll every 4 minutes that is about 20%, 4.4% and 0.67% per roll. A species active in one period of three takes about three times as long overall.
- **Evolution:** lower-stage Pokémon help attract the next stage in their line.
- **When an evolution arrives, the lower stage stays.** Nothing is lost. Population can never exceed the number of species, because you can only have one of each.
- **Branching lines** such as Eevee: each branch comes to a habitat that suits it, and the lower stage boosts all of them. Every branch can be collected.
- **Lines that cross generations:** each Pokémon appears in the region of its own generation, so Crobat and Pichu both come to Johto. A lower stage boosts its evolution from any region. Kanto stays at 151 species.
- **Legendary and mythical Pokémon:** each has its own special habitat, with a plan earned late in the region and a high cost in Star Pieces and crafted items. Once it is built, that Pokémon is certain to come, with no roll. (Costs and milestones are still to be set.)
- **Lower-stage boost:** 1.2x the evolution's chance, rising to 1.5x when the lower stage is fully happy. For a very rare Pokémon over 8 hours away, that is 55% with no boost and 70% at most. Any lower stage counts, even with the middle one missing, so Caterpie boosts Butterfree without Metapod. Boosts don't stack: only the strongest applies.
- **Arrivals:** a silhouette waits at the habitat and is revealed when the player greets it. It never leaves. After time away, the player goes round greeting each one.
- **Time away:** away means any time you aren't actively playing, with no minimum absence. The chance per roll is the same whether you are playing or away. Tasks, crops and rolls continue while the game is closed, but each habitat brings at most one Pokémon a night: the rarest one whose roll succeeded while you were away. Active play should favour common species, time away should favour very rare ones, and rares sit in the middle.
- **Storage limit:** all time away counts, but each resource stops when its storage is full. The region has one shared store, which the player pays to upgrade. It takes no plot.
- **Long waits:** the player can unlock speed-ups at a certain point. These, not automatic bad-luck protection, are the answer to unlucky streaks. A speed-up runs the whole clock faster (such as 2x, then 4x), so rolls, tasks and crops all speed up together. They work only while playing: time away always runs at normal speed. The 2x speed-up unlocks when the shore opens. 4x is not in the first version.

### Tasks and resources

- **Tasks:**
  - Gathering
  - Terraforming
  - Building: makes houses and paths, and helps Ditto with habitats
  - Demolishing: destroys and moves houses. Destroying one takes 10 minutes and returns all its materials
  - Growing and watering: two separate skills, both needed to produce crops. Poliwag appears in the meadow's Sunny Garden as well as the shore's Pond, so crops can start in the first zone. Until it arrives, berries come from gathering.
  - Fire making: cooks food, and is needed as a job to build certain habitats. In the first version that is only the Campfire
  - Crafting
  - Scouting: finds rare resources
- **Task skills:** Pokémon have skills that decide what they are good at. Type strongly influences the skill, but doesn't fully decide it. Each Pokémon has **one skill, with no levels**, so an evolution is an extra worker rather than a stronger one.
- **Default skill by primary type,** with hand-picked exceptions:

  | Skill | Types |
  |---|---|
  | Fire making | Fire |
  | Watering | Water |
  | Growing | Grass, Fairy |
  | Building | Fighting |
  | Demolishing | Rock |
  | Terraforming | Ground, Ice, Dragon |
  | Gathering | Normal, Bug, Poison |
  | Scouting | Flying, Ghost, Dark |
  | Crafting | Electric, Psychic, Steel |
- **Jobs outside its skill:** any Pokémon can gather, at a quarter of normal speed. Gatherers do it at full speed. Every other job needs the matching skill.
- **Assigning tasks:** no job slots. Any job can be done in any zone, by as many Pokémon as the player has to staff it. The limits are things like resource caps: once storage is full, more workers add nothing. Projects (building, demolishing, terraforming) work the same way: anyone with the skill can join, and each one speeds it up. Gathering and other ongoing work continues until changed. When a project finishes, its workers sit idle until the player reassigns them. There is no build queue. Ditto simply joins whichever job it is given.
- **Where Pokémon work:** in any zone within their region, wherever they live.
- **Resources:** four basic ones shared by every zone, each with one crafted partner, plus Star Pieces from scouting. Every crafted item takes 3 of its basic resource. This list is for the first version.

  | Basic | Crafted | Made by |
  |---|---|---|
  | Wood | Logs | Crafting |
  | Stone | Bricks | Crafting |
  | Fibre | Rope | Crafting |
  | Berries | Meals | Fire making |

### Happiness and food

- **Happiness is 5 hearts, added up:**

  | From | Hearts |
  |---|---|
  | Everyone | 1 |
  | Suitable land | 2 |
  | A comfortable home (a bespoke habitat, or a house with 3 different decorations) | 1 |
  | Food | ½ for raw berries, 1 for a cooked meal |

  So a Pokémon on unsuitable land can reach 3 at most, and nobody can reach 5 until there is a cook. The first can be Charmander, from the Tall Grass. A half heart gives half the bonus.
- **Unhappy Pokémon never leave.**
- **What hearts do:** work is 10% faster for each heart after the first, up to +40%. The evolution boost climbs evenly over the same hearts: 1.2x, 1.275x, 1.35x, 1.425x, 1.5x.
- **Happiness gives:** better work, a further boost to its evolution's appearance chance, and occasional gifts.
- **Gifts:** each Pokémon at 4 or 5 hearts has a 5% chance per in-game day of leaving something: usually resources from its own job, sometimes a decoration, and very rarely a Star Piece. Four hearts is possible before cooking, with suitable land and a comfortable home.
- **Gift limits:** at most 5 gifts wait in each region, and each Pokémon holds at most 1. While a region's 5 places are full, nobody there rolls for a gift until one is collected. Collecting a gift starts that Pokémon's cooldown of 60 in-game days (one real day) before it can leave another.
- **Feeding:** one shared table for the region, which the player stocks with berries and meals. Each Pokémon eats one unit of food (2 berries or 1 meal), which lasts 24 real hours, then needs another. They eat in random order, taking meals first and berries once those run out. The table can run out, so some may go without. Nothing bad happens to those that do.
- **Food:** optional. Feeding raises happiness, and cooked food raises it more. Cooked meals also give one of two boosts for 24 hours: 25% faster work or 25% better scouting. The player chooses which when cooking the meal. Meals don't change appearance chances. Nothing bad happens without food.

### First version

- **First playable version:** three Kanto zones, about 40 species and roughly 12 habitats, lasting about 2 weeks for someone who plays a little each day (three habitats in the first two days, then roughly one a day). The zones are a meadow (bright, warm), a shore (wet, cool, low) and a mountain (dry, dark, high).
- **Choosing the first 40 species:** cover every skill. Whole evolution lines aren't required.

## First version: 40 species (confirmed)

Chosen to cover all nine skills. Evolution lines are not all complete. "Night" means night only; everything else is active all day.

| Zone | Habitat | Attracts |
|---|---|---|
| Meadow | Tall Grass | Pidgey (common), Charmander (common), Mankey (common), Meowth (rare, night) |
| Meadow | Flower Bed | Caterpie (common), Paras (common), Oddish (common, night), Butterfree (very rare) |
| Meadow | Sunny Garden | Bulbasaur (common), Poliwag (common), Ivysaur (rare), Gloom (rare, night) |
| Meadow | Quiet Clearing | Rattata (common), Jigglypuff (common), Pikachu (rare), Abra (rare) |
| Shore | Pond | Magikarp (common), Poliwag (common), Psyduck (common) |
| Shore | Reed Bed | Ekans (common), Poliwhirl (rare), Farfetch'd (rare) |
| Shore | Tide Pool | Squirtle (common), Magikarp (common), Staryu (rare, night) |
| Shore | Misty Cove | Gastly (common, night), Dratini (very rare), Gyarados (very rare), Poliwrath (very rare) |
| Mountain | Rocky Slope | Geodude (common), Sandshrew (common), Onix (rare), Vulpix (rare) |
| Mountain | Cave | Diglett (common), Zubat (common, night), Graveler (rare), Clefairy (rare, night) |
| Mountain | Campfire | Charmander (common), Vulpix (common), Charmeleon (rare), Cubone (rare, night) |
| Mountain | Training Ground | Machop (common), Mankey (common), Machoke (rare), Magnemite (rare) |

| Skill | Pokémon |
|---|---|
| Gathering | 8: Rattata, Caterpie, Butterfree, Paras, Jigglypuff, Meowth, Farfetch'd, Ekans |
| Scouting | 3: Pidgey*, Gastly, Zubat* |
| Growing | 5: Bulbasaur, Ivysaur, Oddish, Gloom, Clefairy |
| Crafting | 3: Pikachu, Abra, Magnemite |
| Building | 4: Mankey, Poliwrath*, Machop, Machoke |
| Watering | 7: Magikarp, Gyarados, Poliwag, Poliwhirl, Psyduck, Squirtle, Staryu |
| Terraforming | 4: Dratini, Diglett, Cubone, Sandshrew |
| Demolishing | 3: Geodude, Graveler, Onix |
| Fire making | 3: Charmander, Charmeleon, Vulpix |

\* Exception to the default skill for its primary type.

Plan milestones (confirmed). With each zone open and its habitats built, there are always at least 3 more species available than the next plan needs.

| Species collected | Plans earned, in order |
|---|---|
| Start | Tall Grass |
| 1, 2, 4 | Sunny Garden, Quiet Clearing, Flower Bed |
| 6, 9, 12, 15 | Pond, Reed Bed, Tide Pool, Misty Cove |
| 18, 22, 26, 30 | Rocky Slope, Cave, Campfire, Training Ground |

Skills available by zone:

- **Meadow:** gathering, scouting, growing, watering, crafting, building, fire making.
- **Shore** adds terraforming, and has most of the waterers. Its only terraformer is Dratini, which is very rare.
- **Mountain** adds demolishing, has the other two fire makers (Vulpix, Charmeleon), and has the common terraformers (Diglett, Sandshrew).

So until the player reaches the shore or mountain, nobody can demolish, and only Ditto can terraform.

The Campfire needs a fire maker to build it. This shouldn't be a dead end: Charmander is common in the Tall Grass, and Vulpix is also at the Rocky Slope, which comes before the Campfire.

## Starting numbers (confirmed, to tune once the game is played)

**Work speeds,** for one full-speed worker:

| Work | Speed |
|---|---|
| Gathering | 2 a minute (3 on land that favours it; a quarter of that without the skill) |
| Crafting or cooking | 1 item a minute, using 3 of the basic resource |
| Crops | 8 berries a minute from one grower and one waterer together, twice what two gatherers bring |
| Scouting | 1 Star Piece every 4 hours, as steady progress rather than luck |

**Storage,** for each resource. The game starts with 30 wood and 20 fibre.

| Level | Basic | Crafted | Upgrade cost |
|---|---|---|---|
| 1 | 150 | 37 | Start |
| 2 | 400 | 100 | 120 wood, 120 stone |
| 3 | 900 | 225 | 350 wood, 350 stone, 40 logs |

Star Pieces have their own limit of 10.

**Habitats.** Build time is for one worker, so two workers halve it.

| Habitat | Cost | Minutes |
|---|---|---|
| Tall Grass | 20 wood, 20 fibre | 5 |
| Sunny Garden | 40 wood, 30 berries | 5 |
| Quiet Clearing | 60 wood, 40 stone, 40 fibre | 10 |
| Flower Bed | 80 wood, 80 fibre, 80 berries, 1 Star Piece | 15 |
| Pond | 200 stone, 100 fibre, 20 rope | 20 |
| Reed Bed | 150 wood, 250 fibre, 30 logs, 30 rope | 20 |
| Tide Pool | 300 stone, 150 fibre, 40 bricks, 40 rope | 30 |
| Misty Cove | 300 wood, 300 stone, 60 logs, 60 rope, 3 Star Pieces | 40 |
| Rocky Slope | 200 wood, 500 stone, 80 bricks | 40 |
| Cave | 700 stone, 60 logs, 100 bricks | 50 |
| Campfire | 700 wood, 300 stone, 300 berries, 120 logs, and a fire maker on the job | 60 |
| Training Ground | 600 wood, 600 stone, 100 logs, 100 bricks, 100 rope | 60 |

**Houses, paths and plots**

| Project | Cost | Minutes |
|---|---|---|
| House for 1 | 60 wood, 30 fibre | 10 |
| Upgrade from 1 to 2 | 100 wood, 20 logs, 10 rope | 20 |
| Upgrade from 2 to 4 | 200 wood, 40 logs, 30 bricks | 40 |
| Path to the shore | 130 wood, 100 stone, 80 fibre | 40 |
| Path to the mountain | 350 wood, 350 stone, 60 logs, 60 bricks | 120 |
| Any terraforming project, including Clear Land | Nothing, only time | 4 (4 in-game hours) |
| Demolishing a house | Nothing, and all its materials come back | 10 |

**Pacing check** (simulated, 50 games per row, with Ditto terraforming for time only)

| How you play | Shore | Mountain | All 40 species | Games stuck |
|---|---|---|---|---|
| 1 visit of 30 minutes a day | day 3 | day 10 | about 19 days | 0 |
| 2 visits of 20 minutes a day | day 2 | day 6 | about 11 days | 0 |
| 3 visits of 20 minutes a day | day 1.4 | day 4 | about 7 days | 0 |

- Without Ditto terraforming, 86 of 300 games got stuck.
- The time per plot barely affects the pace: 1, 2, 4 and 8 hours for one worker were all within about a day of each other, with none stuck.
- These games were run before Charmander joined the Tall Grass, Rattata moved to the Quiet Clearing and the Campfire needed a fire maker. They were also run before Clear Land dropped from 4 real hours to 4 real minutes, and haven't been rerun. The Clear Land change is expected to matter little, but times under 1 hour are untested.
- Visits set the pace more than prices do, because each habitat brings one Pokémon per time away.
- The simulated player is sensible but simple. It ignores happiness, meals, gifts, decorations and Ditto's boost.

## Dropped

- Linked zones, for creatures that need two habitats. Built habitats decide who comes.
- Job slots, whether per zone or per task. Staffing and resource caps are the limits now.
- A habitat housing its whole group. Each one now houses a single Pokémon.
- Study, luring and caretaking as tasks. Luring and caretaking were offered and not chosen.
- Scouting to reveal zones. It finds rare resources instead.
- Terraforming a zone to match a Pokémon's needs in order to attract it. Built habitats do that now.
- One habitat per zone. A zone now has space for several.
- The arrival bar with no random roll. Replaced by rarity and chance.
- The invented creatures (Mossback, Puddlewick, Reedling and others).
- Claude building the prototype.

The mock-up still shows the old creatures. Its layout is reference only:
https://claude.ai/artifact/5j9aDjD6ACdq5omCLN8ksp

## PokéAPI facts

Counted from PokéAPI's public source data on 30 December 2026.

- 1,025 species in 540 evolution chains.
- 199 chains hold a single species, so the evolution mechanic can't apply to them.
- 19 species branch into more than one direct evolution.
- **Habitat is filled in only for generations 1 to 3** (386 species). It is empty for all 639 species from generation 4 on.
- The nine habitats: cave, forest, grassland, mountain, rare, rough-terrain, sea, urban, waters-edge.
- Where habitat is filled in, an evolution always has the same habitat as the species it evolves from (184 of 184).
- Kanto alone, ignoring later generations: 48 species are in three-stage lines, 78 in two-stage lines and 25 stand alone. So 103 species need their tier set by hand.

What that means for the design:

- Built habitats are now the prerequisite, so this data is at most a starting hint for which habitat suits which species. Later generations need your own assignments.
- Habitat alone won't separate evolution stages. Something else must make the evolved form harder to attract.

From memory, not checked:

- `/pokemon-species/{id}` has habitat, capture rate and a link to the evolution chain.
- `/evolution-chain/{id}` uses its own ID, not the species ID. Follow the link from the species.
- `/pokemon/{id}` has types, stats and sprites.
- `/item/{name}` has item details and a sprite. (Checked on 31 December 2026: there are pictures for Star Piece, Oran Berry and Hard Stone.)
- There is nothing on temperature or wetness preferences, so those need your own mapping.
- No key is needed. PokéAPI asks users to cache responses.

## Odds check

Chance that a given species has arrived, per habitat, with no boosts and a roll every 4 minutes. Calculated; the method was confirmed by simulation. Very rare was halved from 1.3% after the first check.

| Time | Rolls | Common (20%) | Rare (4.4%) | Very rare (0.67%) |
|---|---|---|---|---|
| 30 min play | 7.5 | 81% | 29% | 5% |
| 1 hour play | 15 | 96% | 49% | 10% |
| 2 hours play | 30 | 99.9% | 74% | 18% |
| 8 hours away | 120 | 100% | 99.6% | 55% |
| 8 hours away, active in one period only | 40 | 100% | 84% | 23% |

- The table is the chance for one species with nothing else competing. With one arrival per habitat per night, the species left to collect compete for that place.
- For a habitat with one common, one rare and one very rare species, all still uncollected and active all day, one 8-hour night gives (simulated):

  | Who gets the place | Common | Rare | Very rare | Nights to finish, without active play |
  |---|---|---|---|---|
  | First to arrive | 80% | 17% | 3% | about 3.7 |
  | Rarest that would have come | under 1% | 45% | 55% | about 3.2 |

- Decided: the rarest gets the place, which keeps the aim of very rares overnight.
- These figures are for one habitat at the tier's normal rate. A species in two built habitats rolls at both, so it arrives sooner.

## Still open

Nothing in this section is decided yet.

**Content for after the first version**

1. The other 110 Kanto species (Ditto is the player): habitats, tiers and skills.
2. Costs and milestones for the legendary and mythical habitats.
3. Johto: its zones, the species goal and the project that opens it.
4. The more bespoke rare items that Star Pieces stand in for, and special decorations that cost Star Pieces.
5. More habitats that need fire making as a job.
