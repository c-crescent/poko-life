# poko-life

A single-player, browser-based incremental game about building habitats that invite creatures in. This is the first playable prototype. It is text only.

## Play

Open `index.html` in a browser. There is nothing to install or build.

## Test

`npm test` checks the rules. It needs Node and no packages.

## Files

| File | What it holds |
|---|---|
| `data.js` | Species, habitats, costs, speeds and odds. Tune the game here. |
| `engine.js` | The rules. It takes a state, commands and minutes, and never touches the page or the clock. |
| `bot.js` | A simple automatic player, used to check pacing. |
| `ui.js`, `index.html` | The plain interface. |
| `test.js` | Rule checks. |
| `docs/design-notes.md` | The design notes, as of 31 December 2026. |

## Choices the notes don't cover

- The food table holds 80 berries and 40 meals.
- A decoration takes 1 minute to make.
- Pokémon can move into houses, not into empty habitats.
- A gift is 20 of a basic resource or 5 of a crafted one, with a 13% chance of a decoration and 2% of a Star Piece.
- While nobody can demolish, a zone's last plot can't become a house if the zone has no habitat. Otherwise a shore full of houses leaves the game stuck.
