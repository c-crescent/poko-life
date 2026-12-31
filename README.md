# poko-life

A single-player incremental game for phones and computers. Build habitats, see who moves in, and give everyone a job. It runs entirely in the browser, with no server or login.

Play it at https://c-crescent.github.io/poko-life/ once GitHub Pages is on.

## Work on it

You need Node 22.12 or newer.

| Command | What it does |
|---|---|
| `npm install` | Installs the tools, once |
| `npm run dev` | Runs the game locally and reloads as you edit. Open the address it prints |
| `npm test` | Checks the rules and replays recorded games |
| `npm run check` | Checks types |
| `npm run build` | Builds the site into `dist/` |

Add `?dev` to the address for tools that skip time and simulate the pacing.

## Publishing

In Settings > Pages, set the source to **GitHub Actions**, once. After that, every push to `main` is checked and published by `.github/workflows/pages.yml`. If a check fails, the live game stays as it was.

## Files

| Path | What it holds |
|---|---|
| `src/rules/data.ts` | Species, habitats, costs, speeds and odds. Tune the game here |
| `src/rules/engine.ts` | The rules. It takes a state, commands and minutes, and never touches the page or the clock |
| `src/rules/bot.ts` | A simple automatic player, used to check pacing |
| `src/game.svelte.ts` | The running game: real time, saves and time away |
| `src/ui/` | The screens. `art.ts` has the icons and wording, `motion.ts` every animation, `Select.svelte` the dropdown |
| `public/sprites/` | Pictures from PokéAPI. `models/` has the moving 3D models from Brilliant Diamond and Shining Pearl, shrunk to 160 pixels and 15 frames a second, used everywhere except the zone scene unless the player changes it under More > Settings. `models-large/` has them at 320 pixels for the arrival panel, loaded when needed. `models-still/` is for devices that ask for reduced motion. `moving/` has the animated Black and White sprites for the scene. If either fails to load, or the device asks for reduced motion in the scene, the game shows the still sprite, then a plain icon. Each still sprite is the first frame of its moving one, so they match in size |
| `test/golden.json` | Recorded games. After a deliberate balance change, run `UPDATE_GOLDEN=1 npm test` |
| `docs/design-notes.md` | The design notes |

## Changing the save format

Saves live under the name `habitat-prototype-1` and carry a version number, `v`. Keep the name. When the format changes, raise `v` and convert older saves in `unpack`, so nobody loses a game.

## Choices the notes don't cover

- The food table holds 80 berries and 40 meals.
- A decoration takes 1 minute to make.
- Pokémon can move into houses, not into empty habitats.
- A gift is 20 of a basic resource or 5 of a crafted one, with a 13% chance of a decoration and 2% of a Star Piece.
- While nobody can demolish, a zone's last plot can't become a house if the zone has no habitat. Otherwise a shore full of houses leaves the game stuck.
- Only one tab can play at a time, so two tabs can't overwrite each other's save.

## Credits

A personal fan project. Pokémon and the sprites belong to Nintendo, Game Freak, Creatures and The Pokémon Company. Sprites come from [PokéAPI](https://github.com/PokeAPI/sprites).
