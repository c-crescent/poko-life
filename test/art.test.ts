import { existsSync } from 'node:fs';
import { expect, test } from 'vitest';
import { DEX, MOVING_SIZE } from '../src/ui/art';

test('everyone with pictures has a model, a moving sprite and a still one', () => {
  for (const n of Object.keys(MOVING_SIZE) as (keyof typeof DEX)[]) for (const f of [`models/${DEX[n]}.webp`, `models-large/${DEX[n]}.webp`, `models-still/${DEX[n]}.webp`, `moving/${DEX[n]}.gif`, `${DEX[n]}.png`])
    expect(existsSync(new URL(`../public/sprites/${f}`, import.meta.url)), `${n}: ${f}`).toBe(true);
});
test('dex numbers are Kanto ones, each used once', () => {
  const ids = Object.values(DEX);
  expect(new Set(ids).size).toBe(ids.length); expect(ids.every(i => i >= 1 && i <= 151)).toBe(true);
});
