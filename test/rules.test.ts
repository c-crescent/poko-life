import { expect, test } from 'vitest';
import { D, type HabitatName, type SpeciesName, type Zone } from '../src/rules/data';
import * as E from '../src/rules/engine';
import * as P from '../src/rules/progress';
import { play } from '../src/rules/bot';

/* A board drawn with letters: g grass, f flowers, w water, t tree, r rock, . empty. */
const LETTER: Record<string, E.Piece> = { g: 'grass', f: 'flower', w: 'water', t: 'tree', r: 'rock' };
function board(rows: string, zone: Zone = 'meadow') {
  const s = E.create(1, zone);
  s.cells = [...rows.replace(/\s/g, '').padEnd(E.B.SIDE ** 2, '.')].map(c => ({ piece: LETTER[c] ?? null, of: null }));
  return s;
}
const who = (s: E.State) => E.invites(s).map(v => v.who);
const invite = (s: E.State, n: SpeciesName) => { const v = E.invites(s).find(v => v.who === n)!; return E.act(s, { type: 'invite', hab: v.hab, who: n, cells: v.cells }); };
/* Ends a board with exactly these residents on it. */
function end(p: P.ZoneProgress, zone: Zone, slot: number, here: SpeciesName[]) {
  const s = P.open(zone, p, slot, slot);
  here.forEach((n, i) => (s.mons[n] = { at: i, hab: 'Tall Grass', used: false }));
  return P.finish(p, slot);
}

test('content: each of the 40 species is in one zone, with the rest of its line', () => {
  const zoneOf = new Map<SpeciesName, Zone>();
  for (const z of P.ZONES) { expect(D.REGIONS).toContain(D.ZONES[z].region); for (const n of P.dex(z)) { expect(zoneOf.has(n), n).toBe(false); zoneOf.set(n, z); } }
  expect([...zoneOf.keys()].sort()).toEqual(Object.keys(D.SPECIES).sort());
  expect(zoneOf.size).toBe(40);
  for (const [n, z] of zoneOf) for (const f of D.SPECIES[n].from) expect(zoneOf.get(f as SpeciesName), `${f} and ${n}`).toBe(z);
  expect(P.ZONES.flatMap(z => D.ZONES[z].habitats).sort()).toEqual((Object.keys(D.HABITATS) as HabitatName[]).sort());
});
test('content: habitats take 3 to 6 pieces, rarer is bigger, and the zone deals every piece they need', () => {
  for (const z of P.ZONES) for (const h of D.ZONES[z].habitats) for (const [n, tier] of D.HABITATS[h].attracts) {
    const need = E.needs(E.create(1, z), h, n, tier);
    expect(Object.values(need).reduce((a, b) => a + b, 0)).toBe({ common: 3, rare: 5, very: 6 }[tier]);
    for (const q of Object.keys(need) as E.Piece[]) expect(D.ZONES[z].bag[q], `${z} ${q}`).toBeGreaterThan(0);
    expect(E.likes(n).some(q => D.ZONES[z].bag[q]), `${n} can be comfortable`).toBe(true);
  }
});
test('placing fills the square, refills the hand and moves the day on', () => {
  const s = board('g'), p = s.hand[1];
  expect(E.act(s, { type: 'place', slot: 1, at: 0 })).toBeTruthy();
  expect(E.act(s, { type: 'place', slot: 1, at: 5 })).toBeNull();
  expect(s.cells[5].piece).toBe(p); expect(s.hand).toHaveLength(E.B.HAND); expect(s.turn).toBe(1);
  s.turn = 2 * E.B.PERIOD; expect(E.period(s)).toBe(2);
});
test('pieces must touch along their edges, night residents wait for night, and zones keep to their own', () => {
  expect(who(board('gg....g.....'))).toContain('Pidgey');
  expect(who(board('g.g...g.....'))).not.toContain('Pidgey');
  expect(who(board('ggg', 'shore'))).toEqual([]);
  const s = board('ggggg'); expect(who(s)).not.toContain('Meowth');
  s.turn = 2 * E.B.PERIOD; expect(who(s)).toContain('Meowth');
});
test('a lower stage makes its evolution one piece smaller', () => {
  const s = board('fgw... ...... ...... ...... ffgw..');
  expect(who(s)).toContain('Bulbasaur'); expect(who(s)).not.toContain('Ivysaur');
  expect(E.act(s, { type: 'invite', hab: 'Sunny Garden', who: 'Bulbasaur', cells: [0, 1, 2] })).toBeNull();
  expect(who(s)).toContain('Ivysaur');
});
test('an invitation uses up its pieces, and only takes pieces that fit', () => {
  const s = board('gggg');
  expect(E.act(s, { type: 'invite', hab: 'Tall Grass', who: 'Pidgey', cells: [0, 1, 3] })).toBeTruthy();
  expect(E.act(s, { type: 'invite', hab: 'Pond', who: 'Magikarp', cells: [0, 1, 2] })).toBeTruthy();
  expect(E.act(s, { type: 'invite', hab: 'Tall Grass', who: 'Pidgey', cells: [3, 2, 1] })).toBeNull();
  expect(s.cells.map(c => c.of).slice(0, 4)).toEqual([null, 'Pidgey', 'Pidgey', 'Pidgey']);
  expect(E.act(s, { type: 'invite', hab: 'Tall Grass', who: 'Pidgey', cells: [1, 2, 3] })).toBeTruthy();
});
test('pieces that include the chosen square come first', () => {
  const s = board('ggg... ...... ...ggg');
  expect(E.invites(s, 17).find(v => v.who === 'Pidgey')!.cells).toContain(17);
  expect(E.invites(s, 0).find(v => v.who === 'Pidgey')!.cells).toContain(0);
});
test('moves: a comfortable resident lends its move once, and Ditto copies any', () => {
  const s = board('grg ... ttt ... r', 'mountain');
  expect(invite(s, 'Mankey')).toBeNull();
  const at = s.mons.Mankey!.at, build = { type: 'move', by: 'Mankey', skill: 'build', at } as const;
  s.cells = s.cells.map((c, i) => (c.of ? c : { piece: i === 20 ? 'rock' : null, of: null }));
  expect(E.comfy(s, 'Mankey')).toBe(false); expect(E.act(s, build)).toBeTruthy();
  for (const j of E.AROUND[at].filter(j => !s.cells[j].of).slice(0, 3)) s.cells[j].piece = 'tree';
  expect(E.ready(s)).toEqual(['Mankey']); expect(E.act(s, build)).toBeNull();
  expect(s.cells.filter(c => c.of)).toHaveLength(1); expect(E.act(s, build)).toBeTruthy();
  s.mons.Geodude = { at: 35, hab: 'Cave', used: false };
  expect(E.act(s, { type: 'move', by: 'Geodude', skill: 'demolish', at: 20 })).toBeTruthy();
  expect(E.act(s, { type: 'move', by: 'Ditto', skill: 'demolish', at: 20 })).toBeNull(); expect(s.cells[20].piece).toBeNull();
  expect(E.act(s, { type: 'move', by: 'Ditto', skill: 'demolish', at: 1 })).toBeTruthy();
});
test('hearts: one for each board, three at most, and zones do not affect each other', () => {
  const all = P.create(), p = all.meadow, other = JSON.stringify(all.shore);
  expect(end(p, 'meadow', 0, ['Pidgey', 'Abra'])).toEqual(['Pidgey', 'Abra']);
  for (const i of [1, 2, 3]) expect(end(p, 'meadow', i, ['Pidgey'])).toEqual([]);
  expect(P.hearts(p, 'Pidgey')).toBe(3); expect(P.hearts(p, 'Abra')).toBe(1); expect(P.total('meadow', p)).toBe(4);
  expect(JSON.stringify(all.shore)).toBe(other);
});
test('a replay can take the place of a result but never adds to it, and the dex keeps everyone', () => {
  const p = P.create().meadow;
  end(p, 'meadow', 0, ['Pidgey', 'Abra']);
  expect(end(p, 'meadow', 0, ['Pidgey', 'Paras'])).toEqual(['Paras']);
  expect(P.total('meadow', p)).toBe(2); expect(P.hearts(p, 'Paras')).toBe(0);
  P.choose(p, 0, false); expect(P.hearts(p, 'Abra')).toBe(1);
  end(p, 'meadow', 0, ['Pidgey', 'Paras']); P.choose(p, 0, true);
  expect([P.hearts(p, 'Pidgey'), P.hearts(p, 'Paras'), P.hearts(p, 'Abra')]).toEqual([1, 1, 0]);
  expect(p.met).toEqual(['Pidgey', 'Abra', 'Paras']);
});
test('a board is plain JSON, and a seed always deals the same one', () => {
  const s = E.create(9, 'shore'); expect(JSON.parse(JSON.stringify(s))).toEqual(s); expect(E.create(9, 'shore')).toEqual(s); expect(E.create(10, 'shore')).not.toEqual(s);
});
test.each(P.ZONES)('balance in the %s: meeting nearly everyone is easy, full hearts are hard but possible', zone => {
  const mid = (a: number[]) => a.sort((x, y) => x - y)[Math.floor(a.length / 2)], seeds = Array.from({ length: 15 }, (_, i) => i + 1);
  const casual = seeds.map(i => play(i, zone, 'casual')), planner = seeds.map(i => play(i, zone, 'planner')), size = P.dex(zone).length;
  expect(mid(casual.map(r => r.met))).toBeGreaterThanOrEqual(size - 2);
  expect(mid(casual.map(r => r.first))).toBeLessThan(0.9 * P.most(zone));
  expect(mid(planner.map(r => r.first))).toBeGreaterThan(mid(casual.map(r => r.first)));
  // Someone reaches every heart with replays, within the board limit.
  expect(seeds.some(i => play(i, zone, 'planner', 60).hearts === P.most(zone))).toBe(true);
}, 60000);
