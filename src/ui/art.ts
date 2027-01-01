/* Pictures and wording. Every sprite has a plain fallback, so the game still works if the sprites are removed. */
import { D, type PokeType, type SpeciesName, type Zone } from '../rules/data';
import type { Piece } from '../rules/engine';

export const DEX: Record<SpeciesName | 'Ditto', number> = {
  Ditto: 132, Pidgey: 16, Charmander: 4, Mankey: 56, Meowth: 52, Bulbasaur: 1, Poliwag: 60, Ivysaur: 2, Gloom: 44, Rattata: 19,
  Jigglypuff: 39, Pikachu: 25, Abra: 63, Caterpie: 10, Paras: 46, Oddish: 43, Butterfree: 12, Magikarp: 129, Psyduck: 54, Ekans: 23,
  Poliwhirl: 61, "Farfetch'd": 83, Squirtle: 7, Staryu: 120, Gastly: 92, Dratini: 147, Gyarados: 130, Poliwrath: 62, Geodude: 74,
  Sandshrew: 27, Onix: 95, Vulpix: 37, Diglett: 50, Zubat: 41, Graveler: 75, Clefairy: 35, Charmeleon: 5, Cubone: 104, Machop: 66,
  Machoke: 67, Magnemite: 81,
  Pidgeotto: 17, Pidgeot: 18, Spearow: 21, Fearow: 22, Raticate: 20, Persian: 53, Venusaur: 3, Metapod: 11, Weedle: 13, Kakuna: 14, Beedrill: 15,
  Raichu: 26, Vileplume: 45, Golbat: 42, Clefable: 36, Sandslash: 28, Parasect: 47, Wigglytuff: 40, Venonat: 48, Venomoth: 49, Wartortle: 8, Blastoise: 9,
  Golduck: 55, Goldeen: 118, Seaking: 119, Krabby: 98, Kingler: 99, Dugtrio: 51, Marowak: 105, Primeape: 57, Golem: 76, Arbok: 24,
};
/* Width and height of each moving sprite. Anyone who isn't listed has no pictures yet, and shows as a plain token. */
export const MOVING_SIZE: Partial<Record<SpeciesName | 'Ditto', [number, number]>> = {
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
/* Morning, afternoon and night. */
export const SKY_ICON = [
  '<path d="M5 17a7 7 0 0 1 14 0z" fill="#f2a33c"/><path d="M2 20h20M12 4v3M4.500 8l2 2M19.500 8l-2 2" stroke="#f2a33c" stroke-width="2" stroke-linecap="round"/>',
  '<circle cx="12" cy="12" r="5.500" fill="#f2b51d"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.400 1.400M17.600 17.600 19 19M5 19l1.400-1.400M17.600 6.400 19 5" stroke="#f2b51d" stroke-width="2" stroke-linecap="round"/>',
  '<path d="M20 14.500A8.500 8.500 0 1 1 10 3.500a7 7 0 0 0 10 11z" fill="#7f88cf"/>',
];
export const listOf = (a: string[], word = 'and') => (a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ` ${word} ` + a[a.length - 1]);

export const PIECE_NAME: Record<Piece, string> = { grass: 'Grass', flower: 'Flowers', water: 'Water', tree: 'Tree', rock: 'Rock',
  path: 'Path', log: 'Fallen log', burrow: 'Burrow', current: 'Current', rubble: 'Rubble', bush: 'Berry bush', ancient: 'Ancient tree', crystal: 'Glowing crystal', sand: 'Sandbar', boulder: 'Boulder' };
/* Each board piece fills its square: a ground colour, then a picture on a 48 by 48 grid. */
export const PIECE_ART: Record<Piece, [string, string]> = {
  grass: ['#9bcf6b', '<path d="M6 42c1-9 0-14-3-19 6 3 8 9 8 19zM12 42c0-13 2-20 6-26 1 10 0 18-2 26zM20 42c-1-10-4-15-7-19 7 2 11 9 11 19zM27 42c0-12 3-19 8-24-1 10-2 17-4 24zM34 42c1-8 4-13 10-16-3 5-4 10-4 16z" fill="#4f9440"/><path d="M8 42c0-6-1-9-2-12 3 3 5 7 5 12zM22 42c1-7 2-11 5-15 1 6 0 11-1 15z" fill="#71b354"/>'],
  flower: ['#c3dd8a', '<path d="M14 40V24M33 42V26M24 34V16" stroke="#5c9a45" stroke-width="2.500"/><g fill="#e8658f"><circle cx="14" cy="17" r="4"/><circle cx="8.500" cy="21" r="4"/><circle cx="19.500" cy="21" r="4"/><circle cx="11" cy="27" r="4"/><circle cx="17" cy="27" r="4"/></g><g fill="#f4b23a"><circle cx="34" cy="20" r="4"/><circle cx="28.500" cy="24" r="4"/><circle cx="39.500" cy="24" r="4"/><circle cx="31" cy="30" r="4"/><circle cx="37" cy="30" r="4"/></g><g fill="#fff"><circle cx="24" cy="6.500" r="3.200"/><circle cx="19.700" cy="10" r="3.200"/><circle cx="28.300" cy="10" r="3.200"/><circle cx="21.500" cy="14.500" r="3.200"/><circle cx="26.500" cy="14.500" r="3.200"/></g><circle cx="14" cy="22.500" r="3" fill="#ffe08a"/><circle cx="34" cy="25.500" r="3" fill="#8a5316"/><circle cx="24" cy="10.700" r="2.400" fill="#f4b23a"/>'],
  water: ['#5ba9dc', '<path d="M5 14q5-5 10 0t10 0M23 25q5-5 10 0t10 0M7 37q5-5 10 0t10 0" fill="none" stroke="#d8f0fb" stroke-width="2.500" stroke-linecap="round"/><ellipse cx="36" cy="11" rx="6" ry="3.500" fill="#57ab6a"/><path d="m36 11 7-3v4z" fill="#5ba9dc"/>'],
  tree: ['#86b878', '<ellipse cx="24" cy="42" rx="15" ry="3.500" fill="#5f9160"/><path d="M21 42V30h6v12z" fill="#875a35"/><path d="M24 3 11 20h6L7 34h34L31 20h6z" fill="#2f7653"/><path d="M24 3 11 20h6L7 34h14z" fill="#3e8f66"/>'],
  rock: ['#d3c096', '<ellipse cx="25" cy="40" rx="19" ry="4" fill="#ab9a73"/><path d="M5 38 12 20l12-9 13 8 7 19z" fill="#8c8791"/><path d="m12 20 12-9 3 12-9 6z" fill="#bab5bf"/><path d="m27 23 10-4 7 19H30z" fill="#716c78"/>'],
  path: ['#a9cf7c', '<path d="M0 15q12-5 24 0t24 0v19q-12 5-24 0T0 34z" fill="#e5cd98"/><g fill="#c2a56c"><ellipse cx="9" cy="23" rx="4" ry="2.500"/><ellipse cx="22" cy="29" rx="4.500" ry="2.500"/><ellipse cx="32" cy="20" rx="3.500" ry="2"/><ellipse cx="41" cy="27" rx="4" ry="2.500"/></g><path d="M7 11V5M11 11V7M38 44v-5M42 44v-4" stroke="#4f9440" stroke-width="2.500" stroke-linecap="round"/>'],
  log: ['#8fbd7d', '<ellipse cx="24" cy="37" rx="21" ry="4" fill="#5f9160"/><path d="M8 16h31q6 0 6 9t-6 9H8z" fill="#8a5c38"/><path d="M16 21h20M20 28h19" stroke="#6b4426" stroke-width="2.500" stroke-linecap="round"/><ellipse cx="9" cy="25" rx="6.500" ry="9" fill="#e0b983"/><ellipse cx="9" cy="25" rx="3.500" ry="5.500" fill="none" stroke="#a97845" stroke-width="2"/><path d="M26 16q3-7 9-7-1 6-6 7z" fill="#3e8f66"/>'],
  burrow: ['#c9ab7c', '<path d="M3 39q3-27 21-27t21 27z" fill="#94714a"/><path d="M12 39q0-18 12-18t12 18z" fill="#2f2118"/><g fill="#b18d60"><circle cx="8" cy="39" r="4"/><circle cx="40" cy="39" r="4"/><circle cx="15" cy="42" r="3"/><circle cx="33" cy="42" r="3"/></g>'],
  current: ['#3b86c4', '<path d="M4 12h23M4 24h30M4 36h23" stroke="#a9dcf5" stroke-width="4" stroke-linecap="round"/><path d="m29 10 14 14-14 14" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>'],
  rubble: ['#b9a888', '<g fill="#6f6a76"><path d="m4 40 5-12 10-2 6 14zM25 41l4-13 10 1 6 12z"/></g><g fill="#918b99"><path d="m14 27 5-11 11 2 2 10-9 4zM6 18l5-6 6 4-3 7z"/></g><g fill="#c3becb"><path d="m19 16 11 2-6 4zM9 28l10-2-5 6zM33 14l6-3 4 5-5 4z"/></g>'],
  bush: ['#b5da7e', '<ellipse cx="24" cy="41" rx="18" ry="4" fill="#7fae55"/><path d="M6 32a9 9 0 0 1 5-15 13 13 0 0 1 25-1 9 9 0 0 1 6 16q-2 9-18 9T6 32z" fill="#3f8a4a"/><path d="M12 20a11 11 0 0 1 19-5q-11-1-19 5z" fill="#63ad5d"/><g fill="#d93a5a"><circle cx="14" cy="27" r="3.500"/><circle cx="24" cy="22" r="3.500"/><circle cx="34" cy="27" r="3.500"/><circle cx="20" cy="34" r="3.500"/><circle cx="30" cy="35" r="3.500"/></g>'],
  ancient: ['#5d8d69', '<path d="M15 45q5-6 4-17h10q-1 11 4 17l-7-3-2 4-3-4z" fill="#6a452b"/><path d="M24 2C9 2 2 11 5 19c-4 8 5 14 12 11 4 4 10 4 14 0 8 3 16-4 12-11C46 10 38 2 24 2z" fill="#1f5b45"/><path d="M24 5C14 5 8 10 9 16q8-7 23-9-4-2-8-2z" fill="#3b8265"/><circle cx="24" cy="35" r="2.500" fill="#2c1a10"/><path d="M11 24v9M37 24v8" stroke="#86c08f" stroke-width="2" stroke-linecap="round"/>'],
  crystal: ['#5a5480', '<ellipse cx="24" cy="41" rx="18" ry="4" fill="#3f3a60"/><path d="m17 41-5-22 8-13 8 13-3 22z" fill="#8fe3ee"/><path d="m20 6 8 13-3 22h-5z" fill="#55b9d6"/><path d="m28 41 2-15 6-7 5 8-5 14z" fill="#d7a6f2"/><path d="m36 19 5 8-5 14h-3z" fill="#ab74d6"/><path d="M40 6v6M37 9h6M8 30v5M5.500 32.500h5" stroke="#fff" stroke-width="2" stroke-linecap="round"/>'],
  sand: ['#5ba9dc', '<path d="M3 28Q5 12 20 12t24 9q4 13-14 17T3 28z" fill="#f4e0a8"/><path d="M12 24q5-4 10 0t10 0M16 32q5-4 10 0t10 0" fill="none" stroke="#d3b671" stroke-width="2.500" stroke-linecap="round"/><path d="m32 13 2 4 4 .500-3 3 1 4-4-2-4 2 1-4-3-3 4-.500z" fill="#ef8a5b"/>'],
  boulder: ['#8d8175', '<ellipse cx="24" cy="42" rx="21" ry="4" fill="#5f564d"/><circle cx="24" cy="23" r="20" fill="#5a5560"/><path d="M7 19A19 19 0 0 1 38 9Q20 9 7 19z" fill="#8f8a97"/><path d="m22 12 4 8-6 6 5 9M26 20l9 3" fill="none" stroke="#34303a" stroke-width="2.500" stroke-linecap="round" stroke-linejoin="round"/>'],
};
/* A small view of each zone, 320 by 96. */
export const ZONE_ART: Record<Zone, string> = {
  pallet: '<path fill="#bfe3f2" d="M0 0h320v96H0z"/><circle cx="262" cy="24" r="13" fill="#ffd75e"/><path d="M0 62Q70 30 150 56T320 46v50H0z" fill="#a5d27a"/><path d="M0 76Q90 54 190 74t130-4v26H0z" fill="#7dba58"/><path d="M132 96q28-16 12-26t14-16h8q-20 9-4 17t4 25z" fill="#e5cd98"/><g fill="#3f8a4a"><ellipse cx="52" cy="76" rx="15" ry="10"/><ellipse cx="226" cy="78" rx="17" ry="11"/><ellipse cx="288" cy="70" rx="12" ry="8"/></g><g fill="#d93a5a"><circle cx="46" cy="75" r="2.500"/><circle cx="56" cy="72" r="2.500"/><circle cx="59" cy="79" r="2.500"/><circle cx="219" cy="77" r="2.500"/><circle cx="229" cy="73" r="2.500"/><circle cx="234" cy="81" r="2.500"/><circle cx="286" cy="70" r="2.500"/></g>',
  forest: '<path fill="#b9d8b8" d="M0 0h320v96H0z"/><g fill="#6fa683"><path d="m20 80 18-62 18 62zM78 80l16-54 16 54zM190 80l18-60 18 60zM262 80l16-58 16 58z"/></g><g fill="#2f7653"><path d="m-6 88 24-66 24 66zM50 90l22-58 22 58zM224 90l24-64 24 64zM286 88l22-60 22 60z"/></g><path d="M146 90q6-12 5-30h18q-1 18 5 30z" fill="#6a452b"/><path d="M160 6c-28 0-42 15-37 30-5 14 10 25 24 20 7 6 19 6 26 0 14 5 30-7 24-20 5-16-10-30-37-30z" fill="#1f5b45"/><path d="M0 86q80-10 160-2t160-2v14H0z" fill="#4d8a57"/>',
  moon: '<path fill="#3c3a63" d="M0 0h320v96H0z"/><circle cx="250" cy="24" r="15" fill="#fbefb8"/><circle cx="244" cy="21" r="13" fill="#3c3a63"/><g fill="#fff"><circle cx="30" cy="18" r="1.500"/><circle cx="96" cy="12" r="1.500"/><circle cx="196" cy="20" r="1.500"/><circle cx="294" cy="40" r="1.500"/></g><path d="m-10 96 70-68 30 26 50-48 60 56 34-20 96 54z" fill="#6c6791"/><path d="M124 96q0-34 22-34t22 34z" fill="#1f1d38"/><path d="m60 92 6-20 6 20zM72 94l5-13 5 13zM214 92l7-24 7 24zM204 94l5-14 5 14z" fill="#8fe3ee"/><path d="m228 94 5-15 5 15z" fill="#d7a6f2"/>',
  cape: '<path fill="#cdeaf3" d="M0 0h320v96H0z"/><path d="M0 40h320v56H0z" fill="#5ba9dc"/><path d="M180 44q50-26 140-22v34q-80 6-140-12z" fill="#86b878"/><path d="M180 44q60 14 140 8v10q-90 6-140-18z" fill="#8c8791"/><path d="M288 24V8h10v16z" fill="#fff"/><path d="M285 9h16l-8-7z" fill="#d85f4c"/><g fill="#f4e0a8"><ellipse cx="54" cy="80" rx="36" ry="7"/><ellipse cx="136" cy="68" rx="24" ry="5"/><ellipse cx="220" cy="84" rx="34" ry="6"/></g><path d="M20 56q8-7 16 0t16 0M110 52q8-7 16 0t16 0M140 86q8-7 16 0t16 0M270 76q8-7 16 0t16 0" fill="none" stroke="#d8f0fb" stroke-width="3" stroke-linecap="round"/>',
  tunnel: '<path fill="#ead9c0" d="M0 0h320v96H0z"/><path d="M0 96V38l46-22 54 14 52-24 66 22 50-14 52 26v56z" fill="#9b8571"/><path d="m46 16 54 14-30 20zM152 6l66 22-44 18z" fill="#bda890"/><path d="M116 96q0-50 44-50t44 50z" fill="#2c2522"/><path d="M134 96q0-34 26-34t26 34z" fill="#171210"/><g fill="#5a5560"><circle cx="62" cy="78" r="17"/><circle cx="246" cy="80" r="15"/><circle cx="284" cy="84" r="11"/></g><path d="M48 73a15 15 0 0 1 25-7q-14 0-25 7zM234 76a13 13 0 0 1 22-7q-12 1-22 7z" fill="#8f8a97"/><path d="M0 92q160-8 320 0v4H0z" fill="#7a6655"/>',
};
/* The region map, 320 by 170, and where each zone's button sits on it, in percent. */
export const MAP_ART = '<path fill="#8ec9e8" d="M0 0h320v170H0z"/><path d="M14 150Q-2 96 12 44 24 8 84 12t102-2q82-10 118 20 20 50 4 96-22 30-66 20-32-8-58-4-12-20-40-12t-34 24q-56 20-96-4z" fill="#a5d27a" stroke="#f4e0a8" stroke-width="6"/><path d="M28 92Q24 50 62 44t32 34-34 36-32-22z" fill="#5f9f68"/><path d="m92 66 24-44 16 20 14-22 32 46z" fill="#8d869b"/><path d="m116 22 6 14h-12zM146 20l7 13h-13z" fill="#fff"/><path d="m216 124 26-46 18 24 14-16 24 38z" fill="#a8917a"/><path d="M60 138V98q6-44 62-44t110-16q28 16 30 62" fill="none" stroke="#e5cd98" stroke-width="5" stroke-linecap="round" stroke-dasharray="1 9"/>';
export const MAP_SPOT: Record<Zone, [number, number]> = { pallet: [20, 79], forest: [19, 44], moon: [47, 24], cape: [77, 21], tunnel: [79, 65] };
