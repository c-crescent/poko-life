/* Pictures and wording. Every sprite has a plain fallback, so the game still works if the sprites are removed. */
import { D, type HabitatName, type PokeType, type Res, type SpeciesName, type Zone } from '../rules/data';

export const DEX: Record<SpeciesName | 'Ditto', number> = {
  Ditto: 132, Pidgey: 16, Charmander: 4, Mankey: 56, Meowth: 52, Bulbasaur: 1, Poliwag: 60, Ivysaur: 2, Gloom: 44, Rattata: 19,
  Jigglypuff: 39, Pikachu: 25, Abra: 63, Caterpie: 10, Paras: 46, Oddish: 43, Butterfree: 12, Magikarp: 129, Psyduck: 54, Ekans: 23,
  Poliwhirl: 61, "Farfetch'd": 83, Squirtle: 7, Staryu: 120, Gastly: 92, Dratini: 147, Gyarados: 130, Poliwrath: 62, Geodude: 74,
  Sandshrew: 27, Onix: 95, Vulpix: 37, Diglett: 50, Zubat: 41, Graveler: 75, Clefairy: 35, Charmeleon: 5, Cubone: 104, Machop: 66,
  Machoke: 67, Magnemite: 81,
};
/* Width and height of each moving sprite. */
export const MOVING_SIZE: Record<SpeciesName | 'Ditto', [number, number]> = {
  Ditto: [47, 32], Pidgey: [42, 48], Charmander: [41, 42], Mankey: [65, 61], Meowth: [48, 65], Bulbasaur: [37, 38], Poliwag: [53, 34], Ivysaur: [58, 51],
  Gloom: [50, 45], Rattata: [43, 43], Jigglypuff: [47, 46], Pikachu: [50, 46], Abra: [62, 53], Caterpie: [36, 37], Paras: [45, 37], Oddish: [37, 50],
  Butterfree: [61, 58], Magikarp: [47, 64], Psyduck: [39, 46], Ekans: [59, 45], Poliwhirl: [74, 55], "Farfetch'd": [45, 49], Squirtle: [39, 43], Staryu: [57, 49],
  Gastly: [67, 75], Dratini: [44, 51], Gyarados: [102, 84], Poliwrath: [81, 57], Geodude: [61, 45], Sandshrew: [35, 39], Onix: [74, 74], Vulpix: [60, 50],
  Diglett: [38, 31], Zubat: [53, 46], Graveler: [71, 44], Clefairy: [47, 42], Charmeleon: [69, 56], Cubone: [49, 43], Machop: [50, 50], Machoke: [61, 71],
  Magnemite: [37, 33],
};
const TYPE_COLOUR: Record<PokeType, string> = {
  Grass: '#5aa65a', Electric: '#d9a514', Fire: '#d9622b', Normal: '#8d8a78', Fairy: '#d77fa6', Water: '#3f82c4', Dragon: '#5b5fc7', Ice: '#5fb3b8',
  Psychic: '#d1588a', Bug: '#8a9a2b', Poison: '#8f58a8', Flying: '#7a8fd0', Fighting: '#b34a3c', Steel: '#7b8c99', Ground: '#b08a45', Rock: '#94834a', Ghost: '#625a94', Dark: '#5c5048',
};
export const colourOf = (n: SpeciesName | 'Ditto') => (n === 'Ditto' ? '#a779c4' : TYPE_COLOUR[D.SPECIES[n].types[0]]);
const base = import.meta.env.BASE_URL;
export const spriteUrl = (n: SpeciesName | 'Ditto') => `${base}sprites/${DEX[n]}.png`;
export const modelUrl = (n: SpeciesName | 'Ditto', kind: '' | '-large' | '-still' = '') => `${base}sprites/models${kind}/${DEX[n]}.webp`;
export const movingUrl = (n: SpeciesName | 'Ditto') => `${base}sprites/moving/${DEX[n]}.gif`;

export const RES_NAME: Record<Res, string> = {
  wood: 'Wood', stone: 'Stone', fibre: 'Fibre', berries: 'Berries', logs: 'Logs', bricks: 'Bricks', rope: 'Rope', mealW: 'Work meals', mealS: 'Scout meals', star: 'Star Pieces',
};
/* PokéAPI item sprites where one fits. The rest are drawn below. */
export const RES_SPRITE: Partial<Record<Res, string>> = {
  stone: 'hard-stone', berries: 'oran-berry', rope: 'escape-rope', mealW: 'packaged-curry', mealS: 'sandwich', star: 'star-piece',
};
export const itemUrl = (file: string) => `${base}sprites/items/${file}.png`;

/* Simple shapes on a 24 by 24 grid. */
export const RES_ICON: Record<Res, string> = {
  wood: '<path d="M4 20 15 5l4 3L8 22z" fill="#a8703d"/><path d="m11 10-6-2 1-2 7 2zM14 12l6 1-1 3-7-2z" fill="#7d4f28"/>',
  stone: '<path d="m3 17 4-9 7-3 6 6 1 7-6 2H6z" fill="#8b939b"/><path d="m7 8 7-3 6 6-7 1z" fill="#b5bcc3"/>',
  fibre: '<path d="M12 22C5 16 5 9 4 5c4 2 8 7 8 17zM12 22c7-6 7-13 8-17-4 2-8 7-8 17zM12 22c-3-8-2-15 0-20 2 5 3 12 0 20z" fill="#5fa352"/>',
  berries: '<circle cx="8" cy="15" r="5" fill="#3f6fc4"/><circle cx="16" cy="15" r="5" fill="#5585da"/><path d="M12 11c0-4 2-7 6-7-1 4-3 6-6 7z" fill="#5fa352"/>',
  logs: '<rect x="2" y="13" width="20" height="7" rx="3.500" fill="#8f5c30"/><rect x="5" y="5" width="16" height="7" rx="3.500" fill="#a8703d"/><circle cx="18.500" cy="16.500" r="2.300" fill="#e3bd8c"/><circle cx="17.500" cy="8.500" r="2.300" fill="#e3bd8c"/>',
  bricks: '<path d="M2 14h9v6H2zM13 14h9v6h-9zM7 6h10v6H7z" fill="#b9573d"/>',
  rope: '<circle cx="12" cy="12" r="7.500" fill="none" stroke="#c19a5b" stroke-width="4"/>',
  mealW: '<path d="M3 11h18a9 9 0 0 1-18 0z" fill="#c2553a"/><path d="M6 10a6 5 0 0 1 12 0z" fill="#f2d28b"/>',
  mealS: '<path d="M3 11h18a9 9 0 0 1-18 0z" fill="#4a7fb5"/><path d="M6 10a6 5 0 0 1 12 0z" fill="#d9e6a0"/>',
  star: '<path d="m12 2 3 7 7 .6-5.400 4.800L18.300 22 12 17.800 5.700 22l1.700-7.600L2 9.600 9 9z" fill="#d6483f"/>',
};
export const HAB_ICON: Record<HabitatName, [string, string]> = {
  'Tall Grass': ['#cfe8b8', '<path d="M5 21C4 14 3 10 2 6c4 3 6 8 6 15zM12 21c-2-8-2-13 0-18 2 5 2 10 0 18zM16 21c0-7 2-12 6-15-1 4-2 8-3 15z" fill="#4c9447"/>'],
  'Sunny Garden': ['#fdeeb5', '<path d="M12 21v-8" stroke="#4c9447" stroke-width="2"/><path d="M12 19c-4 0-6-2-7-5 4 0 6 1 7 5zM12 19c4 0 6-2 7-5-4 0-6 1-7 5z" fill="#4c9447"/><circle cx="12" cy="8" r="5" fill="#eda425"/><circle cx="12" cy="8" r="2" fill="#8a5316"/>'],
  'Quiet Clearing': ['#dbead3', '<path d="M6 3 1 13h3v4h4v-4h3zM18 3l-5 10h3v4h4v-4h3z" fill="#3e7f55"/><path d="M2 20h20" stroke="#8fb77e" stroke-width="3"/>'],
  'Flower Bed': ['#fbdce8', '<g fill="#d85f93"><circle cx="12" cy="6" r="3.500"/><circle cx="17" cy="10" r="3.500"/><circle cx="15" cy="16" r="3.500"/><circle cx="9" cy="16" r="3.500"/><circle cx="7" cy="10" r="3.500"/></g><circle cx="12" cy="11.500" r="3" fill="#ffe08a"/>'],
  Pond: ['#cde6f5', '<ellipse cx="12" cy="15" rx="10" ry="6" fill="#4a90c9"/><path d="M7 14a4 2 0 0 1 8 0l-4 .5z" fill="#5aa65a"/>'],
  'Reed Bed': ['#d5ead9', '<path d="M7 22V7M12 22V4M17 22V8" stroke="#5d8d3f" stroke-width="1.600"/><path d="M5.800 5h2.400v6H5.800zM10.800 2h2.400v6h-2.400zM15.800 6h2.400v6h-2.400z" fill="#84512a"/><path d="M2 20h20" stroke="#4a90c9" stroke-width="3"/>'],
  'Tide Pool': ['#d3eeee', '<path d="M2 14c3-3 5 0 7-2s4-2 6 0 4-1 7 1v8H2z" fill="#3b98a6"/><path d="m12 13 1.300 2.700 3 .3-2.200 2 .6 3-2.700-1.500L9.300 21l.6-3-2.200-2 3-.3z" fill="#f3b562"/>'],
  'Misty Cove': ['#dcdff0', '<path d="M3 20c0-12 4-16 9-16s9 4 9 16z" fill="#6a7199"/><path d="M8 20c0-6 1-9 4-9s4 3 4 9z" fill="#343a5e"/><path d="M2 16h13M8 20h14" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".8"/>'],
  'Rocky Slope': ['#e9e0d0', '<path d="m2 21 8-15 5 8 2-3 5 10z" fill="#9a8560"/><path d="m10 6 3 5-3 1-2-2z" fill="#d6c7a5"/>'],
  Cave: ['#ddd6d0', '<path d="M1 21c1-12 5-17 11-17s10 5 11 17z" fill="#7d6f66"/><path d="M7 21c0-7 2-10 5-10s5 3 5 10z" fill="#2c2522"/>'],
  Campfire: ['#fbdfc4', '<path d="M12 2c1 5 6 7 6 12a6 6 0 0 1-12 0c0-3 2-4 2-7 2 1 3 2 3 4 1-2 2-5 1-9z" fill="#e2682c"/><path d="M12 12c1 2 3 3 3 5a3 3 0 0 1-6 0c0-2 2-2 3-5z" fill="#ffd56b"/><path d="m4 22 16-3M4 19l16 3" stroke="#7d4f28" stroke-width="2"/>'],
  'Training Ground': ['#f0d9d3', '<path d="M4 10h16" stroke="#6b5145" stroke-width="2"/><path d="M2 5h4v10H2zM18 5h4v10h-4z" fill="#a4483b"/><path d="M3 20h18" stroke="#c79a7c" stroke-width="3"/>'],
};
export const HOUSE_ICON: [string, string] = ['#efe3d6', '<path d="M5 21v-9l7-6 7 6v9z" fill="#fffaf0"/><path d="M2 12 12 3l10 9-1.500 1.700L12 6 3.500 13.700z" fill="#c2553a"/><path d="M10 21v-5a2 2 0 0 1 4 0v5z" fill="#5b4636"/>'];
export const NAV_ICON = {
  zone: '<path d="M3 20c4-8 7-8 9-4 2-7 5-8 9 4z"/>',
  workers: '<circle cx="8" cy="8" r="4"/><path d="M1 20a7 7 0 0 1 14 0zM16 12a4 4 0 1 0-1-7.900M17 20h6a7 7 0 0 0-6-6.500"/>',
  plans: '<path d="M5 3h11l4 4v14H5zM9 11h7v1.500H9zM9 15h7v1.500H9z" fill-rule="evenodd"/>',
  stores: '<path d="M2 8 12 3l10 5v3H2zM4 12h16v9H4z"/>',
  more: '<circle cx="5" cy="12" r="2.500"/><circle cx="12" cy="12" r="2.500"/><circle cx="19" cy="12" r="2.500"/>',
};
/* A paw print for visitors, a wrapped box for gifts. */
export const BADGE_ICON = {
  visitor: '<ellipse cx="4.500" cy="11.500" rx="2.500" ry="3.200"/><ellipse cx="9" cy="6" rx="2.600" ry="3.500"/><ellipse cx="15" cy="6" rx="2.600" ry="3.500"/><ellipse cx="19.500" cy="11.500" rx="2.500" ry="3.200"/><path d="M12 11.500c3.500 0 6.500 4 6.500 7 0 2-1.500 3-3.200 3-1.300 0-2-.700-3.300-.700s-2 .700-3.300 .700c-1.700 0-3.200-1-3.200-3 0-3 3-7 6.500-7z"/>',
  gift: '<path d="M3 7.500h8v4H3zM13 7.500h8v4h-8zM4 13h7v8H4zM13 13h7v8h-7z"/><path d="M12 7C9 7 6 6 6 4s4-3 6 2c2-5 6-4 6-2s-3 3-6 3z"/>',
};
/* Morning, afternoon and night. */
export const SKY_ICON = [
  '<path d="M5 17a7 7 0 0 1 14 0z" fill="#f2a33c"/><path d="M2 20h20M12 4v3M4.500 8l2 2M19.500 8l-2 2" stroke="#f2a33c" stroke-width="2" stroke-linecap="round"/>',
  '<circle cx="12" cy="12" r="5.500" fill="#f2b51d"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.400 1.400M17.600 17.600 19 19M5 19l1.400-1.400M17.600 6.400 19 5" stroke="#f2b51d" stroke-width="2" stroke-linecap="round"/>',
  '<path d="M20 14.500A8.500 8.500 0 1 1 10 3.500a7 7 0 0 0 10 11z" fill="#7f88cf"/>',
];
export const ZONES = Object.keys(D.ZONES) as Zone[];
export const listOf = (a: string[], word = 'and') => (a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ` ${word} ` + a[a.length - 1]);
export const time = (m: number) => (m >= 90 ? `${+(m / 60).toFixed(1)} h` : `${Math.max(1, Math.ceil(m - 1e-6))} min`);
