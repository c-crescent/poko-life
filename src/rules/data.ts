/* Who there is, what they like and where they come. No logic, no display. */
export type LandWord = 'dry' | 'wet' | 'low' | 'high' | 'dark' | 'bright' | 'cool' | 'warm';
export type Tier = 'common' | 'rare' | 'very';
export type Skill = 'gather' | 'scout' | 'grow' | 'craft' | 'build' | 'water' | 'terraform' | 'demolish' | 'fire';
export type PokeType = keyof typeof LIKES;
export type SpeciesName = keyof typeof SPECIES;
export type Shared = 'grass' | 'flower' | 'water' | 'tree' | 'rock';
/* `sand` is what a sandbar counts as. The rest are the zones' own tiles, held or fixed. */
export type Held = 'path' | 'log' | 'burrow' | 'current' | 'rubble';
export type Fixed = 'bush' | 'ancient' | 'crystal' | 'sand' | 'boulder';
export type Piece = Shared | Held | Fixed;
export type Zone = keyof typeof ZONES;
export type HabitatName = keyof typeof HABITATS;
interface ZoneInfo { name: string; region: string; habitats: HabitatName[]; bag: Partial<Record<Shared | Held, number>>; held: Held; fixed: Fixed; count: number; boards: number }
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
    Charmeleon: mon('Fire', 'fire', 'Charmander'), Cubone: mon('Ground', 'terraform'), Machop: mon('Fighting', 'build'), Machoke: mon('Fighting', 'build', 'Machop'), Magnemite: mon('Electric/Steel', 'craft'),
    Pidgeotto: mon('Normal/Flying', 'scout', 'Pidgey'), Pidgeot: mon('Normal/Flying', 'scout', 'Pidgey/Pidgeotto'), Spearow: mon('Normal/Flying', 'scout'), Fearow: mon('Normal/Flying', 'scout', 'Spearow'),
    Raticate: mon('Normal', 'gather', 'Rattata'), Persian: mon('Normal', 'gather', 'Meowth'), Venusaur: mon('Grass/Poison', 'grow', 'Bulbasaur/Ivysaur'),
    Metapod: mon('Bug', 'gather', 'Caterpie'), Weedle: mon('Bug/Poison', 'gather'), Kakuna: mon('Bug/Poison', 'gather', 'Weedle'), Beedrill: mon('Bug/Poison', 'scout', 'Weedle/Kakuna'),
    Raichu: mon('Electric', 'craft', 'Pikachu'), Vileplume: mon('Grass/Poison', 'grow', 'Oddish/Gloom'),
    Golbat: mon('Poison/Flying', 'scout', 'Zubat'), Clefable: mon('Fairy', 'grow', 'Clefairy'), Sandslash: mon('Ground', 'terraform', 'Sandshrew'), Parasect: mon('Bug/Grass', 'grow', 'Paras'),
    Wigglytuff: mon('Normal/Fairy', 'gather', 'Jigglypuff'), Venonat: mon('Bug/Poison', 'gather'), Venomoth: mon('Bug/Poison', 'scout', 'Venonat'),
    Wartortle: mon('Water', 'water', 'Squirtle'), Blastoise: mon('Water', 'water', 'Squirtle/Wartortle'), Golduck: mon('Water', 'craft', 'Psyduck'), Goldeen: mon('Water', 'water'), Seaking: mon('Water', 'water', 'Goldeen'),
    Krabby: mon('Water', 'demolish'), Kingler: mon('Water', 'demolish', 'Krabby'),
    Dugtrio: mon('Ground', 'terraform', 'Diglett'), Marowak: mon('Ground', 'terraform', 'Cubone'), Primeape: mon('Fighting', 'build', 'Mankey'), Golem: mon('Rock/Ground', 'demolish', 'Geodude/Graveler'), Arbok: mon('Poison', 'gather', 'Ekans') } satisfies Record<string, Species>;

/* attracts: [species, tier, night only]. A habitat and a species each belong to one zone, and a species lives with the rest of its line. */
const HABITATS = {
    'Tall Grass': { attracts: [['Pidgey', 'common'], ['Pidgeotto', 'rare'], ['Pidgeot', 'very'], ['Meowth', 'common', 1]] },
    'Flower Bed': { attracts: [['Bulbasaur', 'common'], ['Ivysaur', 'rare'], ['Venusaur', 'very']] },
    'Roadside': { attracts: [['Rattata', 'common'], ['Raticate', 'rare'], ['Persian', 'rare', 1]] },
    'Orchard': { attracts: [['Spearow', 'common'], ['Fearow', 'rare']] },

    'Leafy Canopy': { attracts: [['Caterpie', 'common'], ['Metapod', 'rare'], ['Butterfree', 'very']] },
    'Hollow Log': { attracts: [['Weedle', 'common'], ['Kakuna', 'rare'], ['Beedrill', 'very']] },
    'Quiet Clearing': { attracts: [['Pikachu', 'common'], ['Raichu', 'rare']] },
    'Shady Glade': { attracts: [['Oddish', 'common', 1], ['Gloom', 'rare', 1], ['Vileplume', 'very']] },

    'Cave': { attracts: [['Zubat', 'common', 1], ['Golbat', 'rare', 1], ['Paras', 'common'], ['Parasect', 'rare']] },
    'Stony Ledge': { attracts: [['Sandshrew', 'common'], ['Sandslash', 'rare']] },
    'Moonlit Hollow': { attracts: [['Clefairy', 'common', 1], ['Clefable', 'very', 1], ['Jigglypuff', 'common'], ['Wigglytuff', 'rare']] },
    'Mossy Bank': { attracts: [['Venonat', 'common'], ['Venomoth', 'rare', 1]] },

    'Pond': { attracts: [['Poliwag', 'common'], ['Poliwhirl', 'rare'], ['Poliwrath', 'very'], ['Magikarp', 'common']] },
    'Reed Bed': { attracts: [['Psyduck', 'common'], ['Golduck', 'rare']] },
    'Sandy Beach': { attracts: [['Krabby', 'common'], ['Kingler', 'rare'], ['Squirtle', 'common'], ['Wartortle', 'rare'], ['Blastoise', 'very']] },
    'Rushing Stream': { attracts: [['Goldeen', 'common'], ['Seaking', 'rare'], ['Gyarados', 'very']] },

    'Rocky Slope': { attracts: [['Geodude', 'common'], ['Graveler', 'rare'], ['Golem', 'very'], ['Onix', 'rare']] },
    'Dig Site': { attracts: [['Diglett', 'common'], ['Dugtrio', 'rare'], ['Cubone', 'common', 1], ['Marowak', 'rare', 1]] },
    'Training Ground': { attracts: [['Mankey', 'common'], ['Primeape', 'rare']] },
    'Dry Gully': { attracts: [['Ekans', 'common'], ['Arbok', 'rare']] } } satisfies Record<string, HabitatInfo>;

/* Regions hold zones. Each zone is played on its own: its own habitats, dex, boards and mix of pieces. It also has two tiles
   found nowhere else: `held` is drawn into the hand, and `count` of `fixed` are on every board from the start. */
const ZONES = {
    pallet: { name: 'Pallet Fields', region: 'Kanto', habitats: ['Tall Grass', 'Flower Bed', 'Roadside', 'Orchard'], bag: { grass: 5, flower: 3, tree: 2, path: 2 }, held: 'path', fixed: 'bush', count: 3, boards: 6 },
    forest: { name: 'Viridian Forest', region: 'Kanto', habitats: ['Leafy Canopy', 'Hollow Log', 'Quiet Clearing', 'Shady Glade'], bag: { tree: 5, grass: 4, flower: 1, log: 2 }, held: 'log', fixed: 'ancient', count: 3, boards: 5 },
    moon: { name: 'Mt. Moon', region: 'Kanto', habitats: ['Cave', 'Stony Ledge', 'Moonlit Hollow', 'Mossy Bank'], bag: { rock: 5, grass: 3, flower: 2, burrow: 2 }, held: 'burrow', fixed: 'crystal', count: 2, boards: 5 },
    cape: { name: 'Cerulean Cape', region: 'Kanto', habitats: ['Pond', 'Reed Bed', 'Sandy Beach', 'Rushing Stream'], bag: { water: 6, grass: 2, rock: 2, current: 2 }, held: 'current', fixed: 'sand', count: 5, boards: 7 },
    tunnel: { name: 'Rock Tunnel', region: 'Kanto', habitats: ['Rocky Slope', 'Dig Site', 'Training Ground', 'Dry Gully'], bag: { rock: 5, grass: 3, tree: 2, rubble: 2 }, held: 'rubble', fixed: 'boulder', count: 5, boards: 6 } } satisfies Record<string, ZoneInfo>;

export const D = {
  PERIODS: ['Morning', 'Afternoon', 'Night'],
  TIER_NAME: { common: 'common', rare: 'rare', very: 'very rare' } as Record<Tier, string>,
  LIKES: LIKES as Record<PokeType, LandWord>,
  HABITATS: HABITATS as Record<HabitatName, HabitatInfo>,
  REGIONS: ['Kanto'],
  ZONES: ZONES as Record<Zone, ZoneInfo>,
  SPECIES: SPECIES as Record<SpeciesName, Species>,
};
