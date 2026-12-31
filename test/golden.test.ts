import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { expect, test } from 'vitest';
import golden from './golden.json';
import { game } from '../src/rules/bot';
import * as E from '../src/rules/engine';

/* Recorded from the first prototype. A refactor must not change these.
   A deliberate rule or balance change will, and then golden.json is recorded again: UPDATE_GOLDEN=1 npm test */
const play = (g: { seed: number; visits: number; minutes: number }) => {
  const r = game(g.seed, g.visits, g.minutes);
  return { seed: g.seed, visits: g.visits, minutes: g.minutes, shore: r.shore, mountain: r.mountain, all: r.all,
    hash: createHash('sha256').update(JSON.stringify(r.state)).digest('hex') };
};

test('whole games play out exactly as recorded', async () => {
  const now = golden.map(play);
  if (process.env.UPDATE_GOLDEN) (await import('node:fs')).writeFileSync(new URL('./golden.json', import.meta.url), JSON.stringify(now, null, 2) + '\n');
  else expect(now).toEqual(golden);
});

test('a save code from the first prototype still loads and plays on', () => {
  const s = E.unpack(readFileSync(new URL('./prototype-save.txt', import.meta.url), 'utf8'));
  expect(E.collected(s)).toBeGreaterThan(5);
  const t = s.t; E.away(s, 480); expect(s.t).toBeCloseTo(t + 480);
});
