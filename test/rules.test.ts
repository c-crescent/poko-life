import { expect, test } from 'vitest';
import { D, type HabitatName, type SpeciesName, type TerraName } from '../src/rules/data';
import * as E from '../src/rules/engine';
import { game } from '../src/rules/bot';

/* A game where these species have already joined, each in its own Tall Grass. */
function withMons(names: SpeciesName[], s = E.create(5)) {
  for (const n of names) {
    const id = s.nextId++;
    s.homes.push({ id, type: 'hab', hab: 'Tall Grass', zone: 'meadow', visitor: null, spent: {} });
    s.mons[n] = { home: id, task: null, food: null, fedUntil: 0, gift: null, giftFrom: 0 };
  }
  return s;
}
const habitatsOf = (s: E.State) => s.homes.filter(h => h.type === 'hab');
const onlyHabitat = (s: E.State, hab: HabitatName) => { s.homes.length = 1; habitatsOf(s)[0].hab = hab; };

test('content: 40 species, skill counts, evolutions and land match the notes', () => {
  const pairs = new Set(Object.values(D.HABITATS).flatMap(h => h.attracts.map(a => `${h.zone}|${a[0]}`)));
  expect(new Set([...pairs].map(p => p.split('|')[1])).size).toBe(40);
  const skills: Record<string, number> = {};
  for (const x of Object.values(D.SPECIES)) {
    skills[x.skill] = (skills[x.skill] || 0) + 1;
    for (const f of x.from) expect(Object.keys(D.SPECIES)).toContain(f);
    for (const t of x.types) expect(Object.keys(D.LIKES)).toContain(t);
  }
  expect(skills).toEqual({ scout: 3, fire: 3, build: 4, gather: 8, grow: 5, water: 7, craft: 3, terraform: 4, demolish: 3 });
  const s = E.create();
  for (const z of ['shore', 'mountain'] as const) s.zones[z] = { plots: 4, land: { ...D.ZONES[z].land } };
  const suits = [...pairs].filter(p => { const [z, n] = p.split('|'); return E.suits(s, n as SpeciesName, z as 'meadow'); });
  expect([suits.length, pairs.size]).toEqual([33, 43]);
  for (const n of E.keys(D.SPECIES)) expect(E.keys(s.zones).some(z => E.suits(s, n, z)), n).toBe(true);
});

test('odds per roll add up the listed tiers', () => {
  let hits = 0;
  for (let i = 0; i < 20000; i++) { const s = E.create(i * 7919); onlyHabitat(s, 'Sunny Garden'); E.play(s, 4); if (habitatsOf(s)[0].visitor) hits++; }
  expect(Math.abs(hits / 20000 - 0.444)).toBeLessThan(0.012);
});

test('night-only species stay away by day', () => {
  for (let i = 0; i < 300; i++) { const s = E.create(i); E.play(s, 16); expect(habitatsOf(s).every(h => h.visitor !== 'Meowth')).toBe(true); }
});

test('two habitats never bring the same species', () => {
  for (let i = 0; i < 300; i++) {
    const s = E.create(i); if (i % 2) E.play(s, 60); else E.away(s, 480);
    const v = habitatsOf(s).map(h => h.visitor).filter(Boolean);
    expect(new Set(v).size).toBe(v.length);
    if (!(i % 2)) expect(v.length).toBe(2);
  }
});

test('time away keeps the rarest that came', () => {
  const saved = D.HABITATS['Tall Grass'].attracts; let very = 0;
  D.HABITATS['Tall Grass'].attracts = [['Rattata', 'common'], ['Pikachu', 'rare'], ['Dratini', 'very']];
  try { for (let i = 0; i < 3000; i++) { const s = E.create(i * 31); s.homes.length = 1; E.away(s, 480); if (habitatsOf(s)[0].visitor === 'Dratini') very++; } }
  finally { D.HABITATS['Tall Grass'].attracts = saved; }
  expect(Math.abs(very / 3000 - 0.55)).toBeLessThan(0.03);
});

test('gathering speeds: favoured land, hurried Ditto and off-skill workers', () => {
  let s = E.create();
  E.act(s, { type: 'assign', who: 'Ditto', task: { job: 'gather', res: 'wood', zone: 'meadow' } });
  E.play(s, 3); expect(s.res.wood).toBeCloseTo(39);
  E.act(s, { type: 'boost' }); E.play(s, 3); expect(s.res.wood).toBeCloseTo(60);
  s = withMons(['Mankey']);
  E.act(s, { type: 'assign', who: 'Mankey', task: { job: 'gather', res: 'stone', zone: 'meadow' } });
  E.play(s, 3); expect(s.res.stone).toBeCloseTo(3 * 2 * 0.25 * 1.1);
});

test('hearts come from land, home and food', () => {
  const s = withMons(['Rattata']); expect(E.hearts(s, 'Rattata')).toBe(4);
  s.res.berries = 2; E.act(s, { type: 'stock', food: 'berries', n: 2 }); expect(E.hearts(s, 'Rattata')).toBe(4.5);
  E.play(s, 1441); expect(E.hearts(s, 'Rattata')).toBe(4);
});

test('any lower stage boosts an evolution, strongest only', () => {
  const s = withMons(['Poliwag']);
  expect(E.evoBoost(s, 'Poliwrath')).toBeCloseTo(1.275); expect(E.evoBoost(s, 'Rattata')).toBe(1);
});

test('Ditto starts able to terraform and build habitats, but not houses', () => {
  const s = E.create(); expect(E.canDo(s, 'Ditto', 'terraform')).toBe(true); expect(E.canDo(s, 'Ditto', 'build')).toBe(false);
  expect(E.act(s, { type: 'habitat', hab: 'Tall Grass' })).toBeNull();
  expect(E.act(s, { type: 'assign', who: 'Ditto', task: { job: 'project', id: s.projects[0].id } })).toBeNull();
  E.play(s, 5); expect(s.homes.length).toBe(3); expect(s.ditto.task).toBeNull();
});

test('the Campfire waits for a fire maker', () => {
  const s = withMons(['Mankey', 'Charmander']);
  s.projects.push({ id: 99, kind: 'habitat', hab: 'Campfire', zone: 'meadow', need: 60, done: 0, fire: true, spent: {} });
  E.act(s, { type: 'assign', who: 'Mankey', task: { job: 'project', id: 99 } }); E.play(s, 1); expect(s.projects[0].done).toBe(0);
  expect(E.act(s, { type: 'assign', who: 'Charmander', task: { job: 'project', id: 99, fire: true } })).toBeNull();
  E.play(s, 1); expect(s.projects[0].done).toBeGreaterThan(0);
});

test('terraforming limits and undoing', () => {
  const s = E.create();
  const go = (name: TerraName) => {
    const e = E.act(s, { type: 'terraform', zone: 'meadow', name });
    if (!e) { E.act(s, { type: 'assign', who: 'Ditto', task: { job: 'project', id: s.projects[0].id } }); E.play(s, 4); }
    return !e;
  };
  expect(go('Raise Hill')).toBe(true); expect(E.gatherRate(s, 'meadow', 'stone')).toBe(3);
  expect(['Dig Channels', 'Plant Shade', 'Drain Land', 'Plant Shade', 'Clear Land', 'Clear Land', 'Clear Land'].map(n => go(n as TerraName)))
    .toEqual([true, false, true, true, true, true, false]);
});

test('storage limits, crafting and crops', () => {
  const s = withMons(['Pikachu', 'Bulbasaur', 'Poliwag']); s.res.wood = 150;
  E.act(s, { type: 'assign', who: 'Pikachu', task: { job: 'craft', res: 'logs' } });
  E.act(s, { type: 'assign', who: 'Bulbasaur', task: { job: 'grow' } }); E.play(s, 2); expect(s.res.berries).toBe(0);
  E.act(s, { type: 'assign', who: 'Poliwag', task: { job: 'water' } }); E.play(s, 1); expect(s.res.berries).toBeGreaterThanOrEqual(8);
  E.play(s, 200); expect(s.res.berries).toBeCloseTo(150); expect(s.res.logs).toBeCloseTo(37);
});

test('demolishing returns everything', () => {
  const s = withMons(['Geodude']), wood = s.res.wood;
  s.homes.push({ id: 500, type: 'house', size: 2, zone: 'meadow', decor: ['Rug'], spent: { wood: 160, logs: 20 } });
  E.act(s, { type: 'demolish', home: 500 }); E.act(s, { type: 'assign', who: 'Geodude', task: { job: 'project', id: s.projects[0].id } });
  E.play(s, 10); expect(s.res.wood).toBe(wood + 160); expect(s.decor.Rug).toBe(1);
});

test('at most 5 gifts wait', () => {
  const s = withMons(E.keys(D.SPECIES).filter(x => E.suits(E.create(), x, 'meadow')));
  E.play(s, 24 * 300); expect(Object.values(s.mons).filter(m => m.gift).length).toBe(5);
});

test('saves survive a round trip, and bad codes are refused', () => {
  const a = game(3, 2, 20, 2).state;
  expect(E.unpack(E.pack(a))).toEqual(a); expect(() => E.unpack('zzz')).toThrow();
});

test("a zone's last plot stays a habitat until someone can demolish", () => {
  const s = withMons(['Mankey']); s.zones.shore = { plots: 8, land: { ...D.ZONES.shore.land } };
  for (let i = 0; i < 7; i++) s.homes.push({ id: 600 + i, type: 'house', size: 1, zone: 'shore', decor: [], spent: {} });
  s.res.wood = s.res.fibre = 100;
  expect(E.act(s, { type: 'house', zone: 'shore' })).toMatch(/^Keep/);
  withMons(['Geodude'], s); expect(E.act(s, { type: 'house', zone: 'shore' })).toBeNull();
});
