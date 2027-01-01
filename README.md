# poko-life

A single-player puzzle game for phones and computers. Place pieces to lay out habitats, invite residents, and use their moves to shape the rest of the board. Nothing runs on a timer. It runs entirely in the browser, with no server or login.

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
| `src/rules/data.ts` | Residents, what they like, and who comes to each habitat |
| `src/rules/engine.ts` | The rules, with the layouts, moves and star scores at the top. It takes a state and commands, and never touches the page or a clock |
| `src/rules/bot.ts` | Automatic players, used to check balance |
| `src/game.svelte.ts` | The board being played: selection, undo and saves |
| `src/ui/` | The screens. `art.ts` has the piece drawings and icons, `motion.ts` every animation |
| `public/sprites/` | Pictures from PokéAPI. `models/` has the moving 3D models from Brilliant Diamond and Shining Pearl, shrunk to 160 pixels and 15 frames a second, used everywhere except the board unless the player changes it in the Notebook. `models-large/` has them at 320 pixels for large pictures, loaded when needed. `models-still/` is for devices that ask for reduced motion. `moving/` has the animated Black and White sprites for the board. If either fails to load, or the device asks for reduced motion on the board, the game shows the still sprite, then a plain icon. Each still sprite is the first frame of its moving one, so they match in size |
| `docs/design-notes.md` | The notes from the earlier idle game, with what the board changed at the top |

## Saves

Saves live in the browser under `poko-life-board-1`, with a version number, `v`. Saves from the earlier idle game are not read.

## Credits

A personal fan project. Pokémon and the sprites belong to Nintendo, Game Freak, Creatures and The Pokémon Company. Sprites come from [PokéAPI](https://github.com/PokeAPI/sprites).
