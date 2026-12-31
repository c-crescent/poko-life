/* All tunable content and numbers. No logic, no display. Times are real minutes. */
export type Basic = 'wood' | 'stone' | 'fibre' | 'berries';
export type Crafted = 'logs' | 'bricks' | 'rope';
export type Meal = 'mealW' | 'mealS';
export type Res = Basic | Crafted | Meal | 'star';
export type Cost = Partial<Record<Res, number>>;
export type Zone = 'meadow' | 'shore' | 'mountain';
export type Axis = 'wet' | 'high' | 'bright' | 'warm';
export type LandWord = 'dry' | 'wet' | 'low' | 'high' | 'dark' | 'bright' | 'cool' | 'warm';
export type Land = Record<Axis, number>;
export type Tier = 'common' | 'rare' | 'very';
export type Skill = 'gather' | 'scout' | 'grow' | 'craft' | 'build' | 'water' | 'terraform' | 'demolish' | 'fire';
export type PokeType = keyof typeof LIKES;
export type SpeciesName = keyof typeof SPECIES;
export type HabitatName = keyof typeof HABITATS;
export type TerraName = keyof typeof TERRA;
export type DecorName = keyof typeof DECOR;
export type HouseSize = 1 | 2 | 4;

export interface Species { types: PokeType[]; skill: Skill; from: string[] }
interface HabitatInfo { zone: Zone; cost: Cost; min: number; fire?: boolean; attracts: [SpeciesName, Tier, 1?][] }
interface ZoneInfo { name: string; plots: number; land: Land; revealedBy?: HabitatName; path?: { cost: Cost; min: number } }

const mon = (types: string, skill: Skill, from = ''): Species => ({ types: types.split('/') as PokeType[], skill, from: from ? from.split('/') : [] });

const LIKES = { Grass: 'bright', Electric: 'bright', Fire: 'warm', Normal: 'warm', Fairy: 'warm', Water: 'wet', Dragon: 'wet',
    Ice: 'cool', Psychic: 'cool', Bug: 'low', Poison: 'low', Flying: 'high', Fighting: 'high', Steel: 'high',
    Ground: 'dry', Rock: 'dry', Ghost: 'dark', Dark: 'dark' } satisfies Record<string, LandWord>;
const TERRA = { 'Clear Land': null, 'Dig Channels': ['wet', 1], 'Drain Land': ['wet', -1], 'Raise Hill': ['high', 1], 'Level Ground': ['high', -1],
    'Open Clearing': ['bright', 1], 'Plant Shade': ['bright', -1], 'Raise Windbreak': ['warm', 1], 'Open Wind Gap': ['warm', -1] } satisfies Record<string, [Axis, 1 | -1] | null>;
const DECOR = { Rug: 'rope', Hammock: 'rope', Bench: 'logs', Shelf: 'logs', Lamp: 'bricks', Planter: 'bricks' } satisfies Record<string, Crafted>;

const SPECIES = {
    Pidgey: mon('Normal/Flying', 'scout'), Charmander: mon('Fire', 'fire'), Mankey: mon('Fighting', 'build'), Meowth: mon('Normal', 'gather'),
    Bulbasaur: mon('Grass/Poison', 'grow'), Poliwag: mon('Water', 'water'), Ivysaur: mon('Grass/Poison', 'grow', 'Bulbasaur'), Gloom: mon('Grass/Poison', 'grow', 'Oddish'),
    Rattata: mon('Normal', 'gather'), Jigglypuff: mon('Normal/Fairy', 'gather'), Pikachu: mon('Electric', 'craft'), Abra: mon('Psychic', 'craft'),
    Caterpie: mon('Bug', 'gather'), Paras: mon('Bug/Grass', 'gather'), Oddish: mon('Grass/Poison', 'grow'), Butterfree: mon('Bug/Flying', 'gather', 'Caterpie'),
    Magikarp: mon('Water', 'water'), Psyduck: mon('Water', 'water'), Ekans: mon('Poison', 'gather'), Poliwhirl: mon('Water', 'water', 'Poliwag'), "Farfetch'd": mon('Normal/Flying', 'gather'),
    Squirtle: mon('Water', 'water'), Staryu: mon('Water', 'water'), Gastly: mon('Ghost/Poison', 'scout'), Dratini: mon('Dragon', 'terraform'),
    Gyarados: mon('Water/Flying', 'water', 'Magikarp'), Poliwrath: mon('Water/Fighting', 'build', 'Poliwag/Poliwhirl'),
    Geodude: mon('Rock/Ground', 'demolish'), Sandshrew: mon('Ground', 'terraform'), Onix: mon('Rock/Ground', 'demolish'), Vulpix: mon('Fire', 'fire'),
    Diglett: mon('Ground', 'terraform'), Zubat: mon('Poison/Flying', 'scout'), Graveler: mon('Rock/Ground', 'demolish', 'Geodude'), Clefairy: mon('Fairy', 'grow'),
    Charmeleon: mon('Fire', 'fire', 'Charmander'), Cubone: mon('Ground', 'terraform'), Machop: mon('Fighting', 'build'), Machoke: mon('Fighting', 'build', 'Machop'), Magnemite: mon('Electric/Steel', 'craft') } satisfies Record<string, Species>;

/* attracts: [species, tier, night only] */
const HABITATS = {
    'Tall Grass': { zone: 'meadow', cost: { wood: 20, fibre: 20 }, min: 5, attracts: [['Pidgey', 'common'], ['Charmander', 'common'], ['Mankey', 'common'], ['Meowth', 'rare', 1]] },
    'Sunny Garden': { zone: 'meadow', cost: { wood: 40, berries: 30 }, min: 5, attracts: [['Bulbasaur', 'common'], ['Poliwag', 'common'], ['Ivysaur', 'rare'], ['Gloom', 'rare', 1]] },
    'Quiet Clearing': { zone: 'meadow', cost: { wood: 60, stone: 40, fibre: 40 }, min: 10, attracts: [['Rattata', 'common'], ['Jigglypuff', 'common'], ['Pikachu', 'rare'], ['Abra', 'rare']] },
    'Flower Bed': { zone: 'meadow', cost: { wood: 80, fibre: 80, berries: 80, star: 1 }, min: 15, attracts: [['Caterpie', 'common'], ['Paras', 'common'], ['Oddish', 'common', 1], ['Butterfree', 'very']] },
    'Pond': { zone: 'shore', cost: { stone: 200, fibre: 100, rope: 20 }, min: 20, attracts: [['Magikarp', 'common'], ['Poliwag', 'common'], ['Psyduck', 'common']] },
    'Reed Bed': { zone: 'shore', cost: { wood: 150, fibre: 250, logs: 30, rope: 30 }, min: 20, attracts: [['Ekans', 'common'], ['Poliwhirl', 'rare'], ["Farfetch'd", 'rare']] },
    'Tide Pool': { zone: 'shore', cost: { stone: 300, fibre: 150, bricks: 40, rope: 40 }, min: 30, attracts: [['Squirtle', 'common'], ['Magikarp', 'common'], ['Staryu', 'rare', 1]] },
    'Misty Cove': { zone: 'shore', cost: { wood: 300, stone: 300, logs: 60, rope: 60, star: 3 }, min: 40, attracts: [['Gastly', 'common', 1], ['Dratini', 'very'], ['Gyarados', 'very'], ['Poliwrath', 'very']] },
    'Rocky Slope': { zone: 'mountain', cost: { wood: 200, stone: 500, bricks: 80 }, min: 40, attracts: [['Geodude', 'common'], ['Sandshrew', 'common'], ['Onix', 'rare'], ['Vulpix', 'rare']] },
    'Cave': { zone: 'mountain', cost: { stone: 700, logs: 60, bricks: 100 }, min: 50, attracts: [['Diglett', 'common'], ['Zubat', 'common', 1], ['Graveler', 'rare'], ['Clefairy', 'rare', 1]] },
    'Campfire': { zone: 'mountain', cost: { wood: 700, stone: 300, berries: 300, logs: 120 }, min: 60, fire: true, attracts: [['Charmander', 'common'], ['Vulpix', 'common'], ['Charmeleon', 'rare'], ['Cubone', 'rare', 1]] },
    'Training Ground': { zone: 'mountain', cost: { wood: 600, stone: 600, logs: 100, bricks: 100, rope: 100 }, min: 60, attracts: [['Machop', 'common'], ['Mankey', 'common'], ['Machoke', 'rare'], ['Magnemite', 'rare']] } } satisfies Record<string, HabitatInfo>;

export const D = {
  DAY: 24, PERIOD: 8, ROLL: 4, PERIODS: ['Morning', 'Afternoon', 'Night'],
  TIERS: { common: 0.20, rare: 0.044, very: 0.0067 } as Record<Tier, number>,
  TIER_RANK: { common: 0, rare: 1, very: 2 } as Record<Tier, number>,
  TIER_NAME: { common: 'common', rare: 'rare', very: 'very rare' } as Record<Tier, string>,
  BASIC: ['wood', 'stone', 'fibre', 'berries'] as Basic[],
  CRAFTED: { logs: 'wood', bricks: 'stone', rope: 'fibre' } as Record<Crafted, Basic>,
  MEALS: { mealW: 'Work meals', mealS: 'Scouting meals' } as Record<Meal, string>,
  START: { wood: 30, fibre: 20 } as Cost,
  STORAGE: [
    { basic: 150, crafted: 37 },
    { basic: 400, crafted: 100, cost: { wood: 120, stone: 120 } },
    { basic: 900, crafted: 225, cost: { wood: 350, stone: 350, logs: 40 } }] as { basic: number; crafted: number; cost?: Cost }[],
  STAR_CAP: 10,
  RATE: { gather: 2, favoured: 3, offSkill: 0.25, craft: 1, perItem: 3, crops: 8, scout: 1 / 240 },
  DITTO: { maxCharges: 3, boost: 3, boostMin: 2 },
  FOOD: { lasts: 1440, berries: 2, tableBerries: 80, tableMeals: 40, mealBoost: 1.25 },
  GIFT: { chance: 0.05, hearts: 4, perRegion: 5, cooldown: 1440, decor: 0.13, star: 0.02, basic: 20, crafted: 5 },
  // Each axis runs from -1 to +1. Names are [low end, high end].
  AXES: { wet: ['dry', 'wet'], high: ['low', 'high'], bright: ['dark', 'bright'], warm: ['cool', 'warm'] } as Record<Axis, [LandWord, LandWord]>,
  LIKES: LIKES as Record<PokeType, LandWord>,
  FAVOURS: { wood: 'bright', berries: 'warm', fibre: 'wet', stone: 'high' } as Record<Basic, LandWord>,
  ZONES: {
    meadow: { name: 'Meadow', plots: 6, land: { bright: 1, warm: 1, wet: 0, high: 0 } },
    shore: { name: 'Shore', plots: 4, land: { wet: 1, warm: -1, high: -1, bright: 0 }, revealedBy: 'Pond',
      path: { cost: { wood: 130, stone: 100, fibre: 80 }, min: 40 } },
    mountain: { name: 'Mountain', plots: 4, land: { wet: -1, bright: -1, high: 1, warm: 0 }, revealedBy: 'Rocky Slope',
      path: { cost: { wood: 350, stone: 350, logs: 60, bricks: 60 }, min: 120 } } } as Record<Zone, ZoneInfo>,
  MAX_PLOTS: 8, MAX_CHANGED: 2, TERRA_MIN: 4,
  TERRA: TERRA as Record<TerraName, [Axis, 1 | -1] | null>,
  HOUSE: { 1: { cost: { wood: 60, fibre: 30 }, min: 10 }, 2: { cost: { wood: 100, logs: 20, rope: 10 }, min: 20 }, 4: { cost: { wood: 200, logs: 40, bricks: 30 }, min: 40 } } as Record<HouseSize, { cost: Cost; min: number }>,
  DEMOLISH_MIN: 10,
  DECOR: DECOR as Record<DecorName, Crafted>, DECOR_COST: 10, DECOR_MIN: 1,
  MILESTONES: [[1, 'Sunny Garden'], [2, 'Quiet Clearing'], [4, 'Flower Bed'], [6, 'Pond'], [9, 'Reed Bed'], [12, 'Tide Pool'], [15, 'Misty Cove'],
    [18, 'Rocky Slope'], [22, 'Cave'], [26, 'Campfire'], [30, 'Training Ground']] as [number, HabitatName][],
  HABITATS: HABITATS as Record<HabitatName, HabitatInfo>,
  SPECIES: SPECIES as Record<SpeciesName, Species>,
  SKILLS: { gather: 'gathering', scout: 'scouting', grow: 'growing', craft: 'crafting', build: 'building', water: 'watering', terraform: 'terraforming', demolish: 'demolishing', fire: 'fire making' } as Record<Skill, string>,
};
