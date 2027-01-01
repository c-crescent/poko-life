/* Pictures and wording. Every sprite has a plain fallback, so the game still works if the sprites are removed. */
import { D, type HabitatName, type PokeType, type SpeciesName, type Zone } from '../rules/data';
import type { Piece } from '../rules/engine';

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

/* Simple shapes on a 24 by 24 grid. */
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
/* Morning, afternoon and night. */
export const SKY_ICON = [
  '<path d="M5 17a7 7 0 0 1 14 0z" fill="#f2a33c"/><path d="M2 20h20M12 4v3M4.500 8l2 2M19.500 8l-2 2" stroke="#f2a33c" stroke-width="2" stroke-linecap="round"/>',
  '<circle cx="12" cy="12" r="5.500" fill="#f2b51d"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.400 1.400M17.600 17.600 19 19M5 19l1.400-1.400M17.600 6.400 19 5" stroke="#f2b51d" stroke-width="2" stroke-linecap="round"/>',
  '<path d="M20 14.500A8.500 8.500 0 1 1 10 3.500a7 7 0 0 0 10 11z" fill="#7f88cf"/>',
];
export const listOf = (a: string[], word = 'and') => (a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ` ${word} ` + a[a.length - 1]);

export const PIECE_NAME: Record<Piece, string> = { grass: 'Grass', flower: 'Flowers', water: 'Water', tree: 'Tree', rock: 'Rock' };
/* Each board piece fills its square: a ground colour, then a picture on a 48 by 48 grid. */
export const PIECE_ART: Record<Piece, [string, string]> = {
  grass: ['#9bcf6b', '<path d="M6 42c1-9 0-14-3-19 6 3 8 9 8 19zM12 42c0-13 2-20 6-26 1 10 0 18-2 26zM20 42c-1-10-4-15-7-19 7 2 11 9 11 19zM27 42c0-12 3-19 8-24-1 10-2 17-4 24zM34 42c1-8 4-13 10-16-3 5-4 10-4 16z" fill="#4f9440"/><path d="M8 42c0-6-1-9-2-12 3 3 5 7 5 12zM22 42c1-7 2-11 5-15 1 6 0 11-1 15z" fill="#71b354"/>'],
  flower: ['#c3dd8a', '<path d="M14 40V24M33 42V26M24 34V16" stroke="#5c9a45" stroke-width="2.500"/><g fill="#e8658f"><circle cx="14" cy="17" r="4"/><circle cx="8.500" cy="21" r="4"/><circle cx="19.500" cy="21" r="4"/><circle cx="11" cy="27" r="4"/><circle cx="17" cy="27" r="4"/></g><g fill="#f4b23a"><circle cx="34" cy="20" r="4"/><circle cx="28.500" cy="24" r="4"/><circle cx="39.500" cy="24" r="4"/><circle cx="31" cy="30" r="4"/><circle cx="37" cy="30" r="4"/></g><g fill="#fff"><circle cx="24" cy="6.500" r="3.200"/><circle cx="19.700" cy="10" r="3.200"/><circle cx="28.300" cy="10" r="3.200"/><circle cx="21.500" cy="14.500" r="3.200"/><circle cx="26.500" cy="14.500" r="3.200"/></g><circle cx="14" cy="22.500" r="3" fill="#ffe08a"/><circle cx="34" cy="25.500" r="3" fill="#8a5316"/><circle cx="24" cy="10.700" r="2.400" fill="#f4b23a"/>'],
  water: ['#5ba9dc', '<path d="M5 14q5-5 10 0t10 0M23 25q5-5 10 0t10 0M7 37q5-5 10 0t10 0" fill="none" stroke="#d8f0fb" stroke-width="2.500" stroke-linecap="round"/><ellipse cx="36" cy="11" rx="6" ry="3.500" fill="#57ab6a"/><path d="m36 11 7-3v4z" fill="#5ba9dc"/>'],
  tree: ['#86b878', '<ellipse cx="24" cy="42" rx="15" ry="3.500" fill="#5f9160"/><path d="M21 42V30h6v12z" fill="#875a35"/><path d="M24 3 11 20h6L7 34h34L31 20h6z" fill="#2f7653"/><path d="M24 3 11 20h6L7 34h14z" fill="#3e8f66"/>'],
  rock: ['#d3c096', '<ellipse cx="25" cy="40" rx="19" ry="4" fill="#ab9a73"/><path d="M5 38 12 20l12-9 13 8 7 19z" fill="#8c8791"/><path d="m12 20 12-9 3 12-9 6z" fill="#bab5bf"/><path d="m27 23 10-4 7 19H30z" fill="#716c78"/>'],
};
/* A small view of each zone, 320 by 96. */
export const ZONE_ART: Record<Zone, string> = {
  meadow: '<path fill="#bfe3f2" d="M0 0h320v96H0z"/><circle cx="262" cy="26" r="13" fill="#ffd75e"/><path d="M0 62Q70 30 150 56T320 46v50H0z" fill="#a5d27a"/><path d="M0 76Q90 54 190 74t130-4v26H0z" fill="#7dba58"/><g fill="#e8658f"><circle cx="48" cy="80" r="4"/><circle cx="76" cy="86" r="4"/><circle cx="206" cy="84" r="4"/></g><g fill="#f4b23a"><circle cx="62" cy="76" r="4"/><circle cx="226" cy="78" r="4"/><circle cx="282" cy="86" r="4"/></g>',
  shore: '<path fill="#cdeaf3" d="M0 0h320v96H0z"/><path d="M0 44h320v52H0z" fill="#5ba9dc"/><path d="M20 58q8-7 16 0t16 0M120 54q8-7 16 0t16 0M232 62q8-7 16 0t16 0" fill="none" stroke="#d8f0fb" stroke-width="3" stroke-linecap="round"/><path d="M0 84q80-20 170-4t150-8v24H0z" fill="#ecd7a3"/><path d="m196 44 12-16 20-4 16 20z" fill="#8c8791"/><path d="m208 28 20-4-6 12z" fill="#bab5bf"/>',
  mountain: '<path fill="#d9dbee" d="M0 0h320v96H0z"/><path d="m-10 96 78-78 46 46 50-58 92 90z" fill="#8f8799"/><path d="m68 18-20 20 16-4 12 8 12-4zM164 6l-18 21 16-5 10 9 12-5z" fill="#fff"/><path d="m180 96 66-54 84 54z" fill="#756d80"/><path d="M0 86q90-14 170-2t150-4v16H0z" fill="#a89a6e"/><path d="m30 88 9-24 9 24zM46 90l8-20 8 20zM272 88l9-24 9 24z" fill="#2f7653"/>',
};
