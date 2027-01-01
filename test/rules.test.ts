import { expect, test } from 'vitest';
import { D, type HabitatName, type SpeciesName } from '../src/rules/data';
import * as E from '../src/rules/engine';
import { play } from '../src/rules/bot';

/* A board drawn with letters: g grass, f flowers, w water, t tree, r rock, . empty. */
const LETTER: Record<string, E.Piece> = { g: 'grass', f: 'flower', w: 'water', t: 'tree', r: 'rock' };
function board(rows: string, met: SpeciesName[] = []) {
  const s = E.create(1, met);
  s.cells = [...rows.replace(/\s/g, '').padEnd(E.B.SIDE ** 2, '.')].map(c => ({ piece: LETTER[c] ?? null, of: null }));
  return s;
}
const all = Object.keys(D.SPECIES) as SpeciesName[];
const who = (s: E.State) => E.invites(s).map(v => v.who);

test('content: 40 species, all reachable, and every layout has at least three pieces', () => {
  const habs = Object.keys(D.HABITATS) as HabitatName[];
  expect(all).toHaveLength(40);
  expect(new Set(habs.flatMap(h => D.HABITATS[h].attracts.map(a => a[0]))).size).toBe(40);
  expect(E.known(all).sort()).toEqual(habs.sort());
  for (const h of habs) for (const [n, tier] of D.HABITATS[h].attracts) {
    const count = Object.values(E.needs(E.create(1), h, n, tier)).reduce((a, b) => a + b, 0);
    expect(count).toBeGreaterThanOrEqual(3); expect(count).toBeLessThanOrEqual(5);
  }
});
test('the next habitat can always be reached with the ones already known', () => {
  for (const [n, h] of D.MILESTONES) if (!E.B.START.includes(h)) {
    const before = [...E.B.START, ...D.MILESTONES.filter(m => m[0] < n && !E.B.START.includes(m[1])).map(m => m[1])];
    expect(new Set(before.flatMap(b => D.HABITATS[b].attracts.map(a => a[0]))).size, h).toBeGreaterThanOrEqual(n);
  }
});
test('placing fills the square, refills the hand and moves the day on', () => {
  const s = board('g');
  const p = s.hand[1];
  expect(E.act(s, { type: 'place', slot: 1, at: 0 })).toBeTruthy();
  expect(E.act(s, { type: 'place', slot: 1, at: 5 })).toBeNull();
  expect(s.cells[5].piece).toBe(p); expect(s.hand).toHaveLength(E.B.HAND); expect(s.turn).toBe(1);
  s.turn = 2 * E.B.PERIOD; expect(E.period(s)).toBe(2);
});
test('pieces must touch along their edges, and night residents wait for night', () => {
  expect(who(board('gg....g.....'))).toContain('Pidgey');
  expect(who(board('g.g...g.....'))).not.toContain('Pidgey');
  const s = board('gggg'); expect(who(s)).not.toContain('Meowth');
  s.turn = 2 * E.B.PERIOD; expect(who(s)).toContain('Meowth');
});
test('a lower stage makes its evolution easier to bring', () => {
  const s = board('fgw...'); expect(who(s)).toContain('Bulbasaur');
  E.act(s, { type: 'invite', hab: 'Sunny Garden', who: 'Bulbasaur' });
  s.cells[24] = { piece: 'flower', of: null }; s.cells[25] = { piece: 'grass', of: null }; s.cells[26] = { piece: 'water', of: null };
  expect(who(s)).toContain('Ivysaur');
  delete s.mons.Bulbasaur; expect(who(s)).not.toContain('Ivysaur');
});
test('a habitat is used up, and hearts count liked pieces around the resident', () => {
  const s = board('wgw www');
  s.cells = s.cells.map((c, i) => ({ ...c, piece: i < 3 || (i > 5 && i < 9) ? (i === 1 ? 'grass' : 'water') : null }));
  s.met = all.slice(0, 20);
  const v = E.invites(s).find(v => v.who === 'Psyduck')!;
  expect(v.hearts).toBe(5);
  expect(E.act(s, { type: 'invite', hab: v.hab, who: v.who })).toBeNull();
  expect(s.cells.filter(c => c.of === 'Psyduck')).toHaveLength(3); expect(E.hearts(s, 'Psyduck')).toBe(5);
  expect(E.act(s, { type: 'invite', hab: v.hab, who: v.who })).toBeTruthy();
});
test('moves: each works once, and Ditto copies them', () => {
  const s = board('ggg .r.');
  s.cells[12] = { piece: 'rock', of: null };
  E.act(s, { type: 'invite', hab: 'Tall Grass', who: 'Mankey' });
  const at = s.mons.Mankey!.at;
  expect(E.act(s, { type: 'move', by: 'Mankey', skill: 'build', at })).toBeNull();
  expect(s.cells.filter(c => c.of)).toHaveLength(1);
  expect(E.act(s, { type: 'move', by: 'Mankey', skill: 'build', at })).toBeTruthy();
  const add = (n: SpeciesName) => { s.mons[n] = { at, hab: 'Pond', used: false }; };
  add('Geodude'); add('Diglett'); add('Squirtle');
  expect(E.act(s, { type: 'move', by: 'Diglett', skill: 'terraform', at: 12, to: 20 })).toBeNull(); expect(s.cells[20].piece).toBe('rock'); expect(s.cells[12].piece).toBeNull();
  expect(E.act(s, { type: 'move', by: 'Squirtle', skill: 'water', at: 20 })).toBeNull(); expect(s.cells[20].piece).toBe('water');
  expect(E.act(s, { type: 'move', by: 'Geodude', skill: 'demolish', at })).toBeTruthy();
  expect(E.act(s, { type: 'move', by: 'Ditto', skill: 'demolish', at: 20 })).toBeNull(); expect(s.cells[20].piece).toBeNull();
  expect(E.act(s, { type: 'move', by: 'Ditto', skill: 'demolish', at: 12 })).toBeTruthy();
});
test('a board is plain JSON and replays the same from its seed', () => {
  const s = E.create(9); expect(JSON.parse(JSON.stringify(s))).toEqual(s); expect(E.create(9)).toEqual(s);
});
test('balance: thinking ahead pays, nobody gets stuck, and the notebook fills up', () => {
  const mid = (a: number[]) => a.sort((x, y) => x - y)[Math.floor(a.length / 2)];
  const careless = Array.from({ length: 60 }, (_, i) => play(i + 1, 'careless')), careful: ReturnType<typeof play>[] = [];
  let met: SpeciesName[] = [];
  for (let i = 1; i <= 12; i++) { const r = play(i, 'careful', met); met = r.met; careful.push(r); }
  for (const r of [...careless, ...careful]) { expect(E.over(r.state)).toBe(true); expect(r.residents).toBeGreaterThan(0); }
  expect(mid(careful.map(r => r.score))).toBeGreaterThan(1.5 * mid(careless.map(r => r.score)));
  expect(careful.some(r => E.stars(r.state) === 3)).toBe(true);
  expect(met.length).toBeGreaterThan(15);
}, 60000);
