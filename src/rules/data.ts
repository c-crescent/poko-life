/* Who there is, what they like and where they come. No logic, no display. */
export type LandWord = 'dry' | 'wet' | 'low' | 'high' | 'dark' | 'bright' | 'cool' | 'warm';
export type Tier = 'common' | 'rare' | 'very';
export type Skill = 'gather' | 'scout' | 'grow' | 'craft' | 'build' | 'water' | 'terraform' | 'demolish' | 'fire';
export type PokeType = keyof typeof LIKES;
export type SpeciesName = keyof typeof SPECIES;
export type Piece = 'grass' | 'flower' | 'water' | 'tree' | 'rock';
export type Zone = keyof typeof ZONES;
export type HabitatName = keyof typeof HABITATS;
interface ZoneInfo { name: string; region: string; habitats: HabitatName[]; bag: Partial<Record<Piece, number>>; boards: number }
interface HabitatInfo { attracts: [SpeciesName, Tier, 1?][] }
export interface Species { types: PokeType[]; skill: Skill; from: string[] }

const mon = (types: string, skill: Skill, from = ''): Species => ({ types: types.split('/') as PokeType[], skill, from: from ? from.split('/') : [] });

const LIKES = { Grass: 'bright', Electric: 'bright', Fire: 'warm', Normal: 'warm', Fairy: 'warm', Water: 'wet', Dragon: 'wet',
    Ice: 'cool', Psychic: 'cool', Bug: 'low', Poison: 'low', Flying: 'high', Fighting: 'high', Steel: 'high',
    Ground: 'dry', Rock: 'dry', Ghost: 'dark', Dark: 'dark' } satisfies Record<string, LandWord>;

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

/* attracts: [species, tier, night only]. A species belongs to one zone, together with the rest of its line. */
const HABITATS = {
    'Tall Grass': { attracts: [['Pidgey', 'common'], ['Meowth', 'rare', 1]] },
    'Flower Bed': { attracts: [['Caterpie', 'common'], ['Paras', 'common'], ['Oddish', 'common', 1], ['Butterfree', 'very']] },
    'Sunny Garden': { attracts: [['Bulbasaur', 'common'], ['Ivysaur', 'rare'], ['Gloom', 'rare', 1]] },
    'Quiet Clearing': { attracts: [['Rattata', 'common'], ['Jigglypuff', 'common'], ['Pikachu', 'rare'], ['Abra', 'rare']] },
    'Pond': { attracts: [['Magikarp', 'common'], ['Poliwag', 'common'], ['Psyduck', 'common']] },
    'Reed Bed': { attracts: [['Ekans', 'common'], ['Poliwhirl', 'rare'], ["Farfetch'd", 'rare']] },
    'Tide Pool': { attracts: [['Squirtle', 'common'], ['Magikarp', 'common'], ['Staryu', 'rare', 1]] },
    'Misty Cove': { attracts: [['Gastly', 'common', 1], ['Dratini', 'very'], ['Gyarados', 'very'], ['Poliwrath', 'very']] },
    'Rocky Slope': { attracts: [['Geodude', 'common'], ['Sandshrew', 'common'], ['Onix', 'rare'], ['Vulpix', 'common']] },
    'Cave': { attracts: [['Diglett', 'common'], ['Zubat', 'common', 1], ['Graveler', 'rare'], ['Clefairy', 'rare', 1]] },
    'Campfire': { attracts: [['Charmander', 'common'], ['Vulpix', 'common'], ['Charmeleon', 'rare'], ['Cubone', 'rare', 1]] },
    'Training Ground': { attracts: [['Machop', 'common'], ['Mankey', 'common'], ['Machoke', 'rare'], ['Magnemite', 'rare']] } } satisfies Record<string, HabitatInfo>;

/* Regions hold zones. Each zone is played on its own: its own habitats, dex, boards and mix of pieces. */
const ZONES = {
    meadow: { name: 'Meadow', region: 'Kanto', habitats: ['Tall Grass', 'Flower Bed', 'Sunny Garden', 'Quiet Clearing'], bag: { grass: 5, flower: 4, water: 2, tree: 2 }, boards: 5 },
    shore: { name: 'Shore', region: 'Kanto', habitats: ['Pond', 'Reed Bed', 'Tide Pool', 'Misty Cove'], bag: { water: 6, grass: 3, rock: 3, tree: 2 }, boards: 6 },
    mountain: { name: 'Mountain', region: 'Kanto', habitats: ['Rocky Slope', 'Cave', 'Campfire', 'Training Ground'], bag: { rock: 5, tree: 3, grass: 2, flower: 2 }, boards: 7 } } satisfies Record<string, ZoneInfo>;

export const D = {
  PERIODS: ['Morning', 'Afternoon', 'Night'],
  TIER_NAME: { common: 'common', rare: 'rare', very: 'very rare' } as Record<Tier, string>,
  LIKES: LIKES as Record<PokeType, LandWord>,
  HABITATS: HABITATS as Record<HabitatName, HabitatInfo>,
  REGIONS: ['Kanto'],
  ZONES: ZONES as Record<Zone, ZoneInfo>,
  SPECIES: SPECIES as Record<SpeciesName, Species>,
};
