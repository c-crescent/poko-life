# poko-life

A single-player collecting puzzle for phones and computers. Each zone has its own dex and a limited number of boards. Place pieces to lay out habitats, invite residents, and plan across the boards to earn everyone's three hearts. Nothing runs on a timer.

Play it at https://c-crescent.github.io/poko-life/ once GitHub Pages is on.

## Work on it

You need Node 22.12 or newer.

| Command | What it does |
|---|---|
| `npm install` | Installs the tools, once |
| `npm run dev` | Runs the game locally and reloads as you edit. Open the address it prints |
| `npm test` | Checks the rules and plays whole boards automatically |
| `npm run check` | Checks types |
| `npm run build` | Builds the site into `dist/` |

## Publishing

In Settings > Pages, set the source to **GitHub Actions**, once. After that, every push to `main` is checked and published by `.github/workflows/pages.yml`. If a check fails, the live game stays as it was.

## Files

| Path | What it holds |
|---|---|
| `src/rules/data.ts` | Regions, zones, residents, and who comes to each habitat. Board limits, each zone's mix of pieces and its own two tiles are here |
| `src/rules/engine.ts` | The rules, for one board, with the layouts, the zones' own tiles and the moves at the top. It takes a state and commands, and never touches the page or a clock |
| `src/rules/progress.ts` | What lasts between boards: dexes, hearts, results and replays |
| `src/rules/bot.ts` | Automatic players, used to check balance |
| `src/game.svelte.ts` | The running game: the board on screen, undo and saves |
| `src/ui/` | The screens. `art.ts` has the piece drawings and icons, `motion.ts` every animation |
| `public/sprites/` | Pictures from PokéAPI. `models/` has the moving 3D models from Brilliant Diamond and Shining Pearl, shrunk to 160 pixels and 15 frames a second, used everywhere except the board unless the player changes it in a zone's dex. `models-large/` has them at 320 pixels for large pictures, loaded when needed. `models-still/` is for devices that ask for reduced motion. `moving/` has the animated Black and White sprites for the board. If either fails to load, or the device asks for reduced motion on the board, the game shows the still sprite, then a plain icon. Each still sprite is the first frame of its moving one, so they match in size. 32 of the 61 residents have no pictures yet and show as a plain token: two letters in their type's colour, with a dot for each stage. To add someone's pictures, put all five files in, named by dex number, and add the size of the moving sprite to `MOVING_SIZE` in `art.ts` |
| `docs/design-notes.md` | The notes from the earlier idle game, with what the board changed at the top |

## Adding a zone or region

Add the zone to `ZONES` in `data.ts` with its region, habitats, mix of pieces, own tiles and number of boards. In `art.ts`, add a view to `ZONE_ART` and a place on the map to `MAP_SPOT`. A new kind of tile also needs its text in `TILES` and what it counts as in `counts`, both in `engine.ts`, and a picture in `PIECE_ART`. Species that no zone uses yet can stay in `SPECIES`. A new region also goes in `REGIONS`. The tests check that each species is in one zone with the rest of its line, and that every heart in a zone can be earned within its boards.

## Saves

Saves live in the browser under `poko-life-zones-2`, with a version number, `v`. From the save with the three earlier zones, everyone met is kept and hearts start again. Anyone met whose zone isn't built yet waits in the save until it is. Saves from the earlier idle game and the first puzzle board are not read.

## Credits

A personal fan project. Pokémon and the sprites belong to Nintendo, Game Freak, Creatures and The Pokémon Company. Sprites come from [PokéAPI](https://github.com/PokeAPI/sprites).
