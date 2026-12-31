import { existsSync } from 'node:fs';
import { expect, test } from 'vitest';
import { DEX } from '../src/ui/art';

test('every Pokémon has a model, a moving sprite and a still one', () => {
  for (const [n, id] of Object.entries(DEX)) for (const f of [`models/${id}.webp`, `models-large/${id}.webp`, `models-still/${id}.webp`, `moving/${id}.gif`, `${id}.png`])
    expect(existsSync(new URL(`../public/sprites/${f}`, import.meta.url)), `${n}: ${f}`).toBe(true);
});
