/* A simple, sensible player. It uses only the public commands, so it also proves the engine runs without a screen. */
import { D } from './data';
import type { Basic, Cost, Crafted, HabitatName, HouseSize, Res, Skill, SpeciesName, Zone } from './data';
import * as E from './engine';
import type { Command, State, Task, Worker } from './engine';

const wanted = (s: State, hab: HabitatName) => D.HABITATS[hab].attracts.some(a => !E.isTaken(s, a[0]));
export function turn(s: State, leaving = false) {
  const go = (c: Command) => !E.act(s, c), blds = (k: string) => s.projects.filter(p => p.kind === k);
  for (const h of s.homes) if (h.type === 'hab' && h.visitor) go({ type: 'greet', home: h.id });
  for (const n of E.keys(s.mons)) if (s.mons[n].gift) go({ type: 'gift', who: n });
  // Free up habitats that still have someone to attract.
  for (const h of s.homes.filter(h => h.type === 'hab')) { const r = E.residents(s, h.id)[0], bed = s.homes.find(x => E.freeBeds(s, x) > 0 && !s.projects.some(p => p.kind === 'demolish' && p.home === x.id));
    if (r && bed && wanted(s, h.hab)) go({ type: 'move', who: r, home: bed.id }); }
  const wish: [Command, Cost, Zone?][] = [], zones = E.keys(s.zones);
  const building = (hab: HabitatName) => s.homes.some(h => h.type === 'hab' && h.hab === hab) || s.projects.some(p => p.kind === 'habitat' && p.hab === hab);
  for (const z of ['shore', 'mountain'] as const) if (E.pathReady(s, z) && !s.projects.some(p => p.kind === 'path' && p.zone === z) && E.known(s, 'build')) wish.push([{ type: 'path', zone: z }, D.ZONES[z].path!.cost]);
  for (const hab of s.plans) if (!building(hab) && wanted(s, hab) && s.zones[D.HABITATS[hab].zone]) wish.push([{ type: 'habitat', hab }, D.HABITATS[hab].cost, D.HABITATS[hab].zone]);
  const beds = s.homes.reduce((a, h) => a + E.freeBeds(s, h), 0) + blds('house').length + blds('upgrade').reduce((a, p) => a + (p.kind === 'upgrade' ? p.to / 2 : 0), 0);
  const blocked = s.homes.filter(h => h.type === 'hab' && wanted(s, h.hab) && E.residents(s, h.id).length).length;
  if (E.known(s, 'build') && beds < Math.max(1, blocked)) {
    // Keep plots back for the habitats still to come; grow houses before adding more.
    const spare = (z: Zone) => E.freePlots(s, z) + D.MAX_PLOTS - s.zones[z].plots - E.keys(D.HABITATS).filter(h => D.HABITATS[h].zone === z && !building(h)).length;
    const up = s.homes.find((h): h is E.House => h.type === 'house' && h.size < 4 && !s.projects.some(p => 'home' in p && p.home === h.id)), plot = zones.find(z => E.freePlots(s, z) > 0 && (spare(z) > 0 || !E.known(s, 'craft')));
    if (up && (E.known(s, 'craft') || !plot)) wish.unshift([{ type: 'upgrade', home: up.id }, D.HOUSE[up.size * 2 as HouseSize].cost]);
    if (plot && (!up || !E.known(s, 'craft'))) wish.unshift([{ type: 'house', zone: plot }, D.HOUSE[1].cost]);
  }
  // Nobody can build houses yet: another Tall Grass can only bring a builder in the end.
  if (!E.known(s, 'build') && !s.homes.some(h => E.vacant(s, h) && h.hab === 'Tall Grass') && !s.projects.some(p => p.kind === 'habitat' && p.hab === 'Tall Grass')) wish.unshift([{ type: 'habitat', hab: 'Tall Grass' }, D.HABITATS['Tall Grass'].cost, 'meadow']);
  const L = D.STORAGE[s.store + 1]; if (L && wish.some(w => (Object.entries(w[1]) as [Res, number][]).some(([r, n]) => n > E.cap(s, r)))) wish.unshift([{ type: 'storage' }, L.cost!]);
  for (const z of zones) if (E.freePlots(s, z) < 2 && !s.projects.some(p => p.kind === 'terra' && p.zone === z)) go({ type: 'terraform', zone: z, name: 'Clear Land' });
  // Clear away finished habitats when a zone is out of room.
  for (const z of zones) if (E.freePlots(s, z) < 1 && s.zones[z].plots >= D.MAX_PLOTS) {
    const spent = (h: E.Home) => h.type === 'hab' && h.zone === z && !h.visitor && (!wanted(s, h.hab) || s.homes.filter(x => x.type === 'hab' && x.hab === h.hab).length > 1);
    const h = s.homes.find(h => spent(h) && E.vacant(s, h)) || s.homes.find(spent), r = h && E.residents(s, h.id)[0], bed = s.homes.find(x => E.freeBeds(s, x) > 0);
    if (h && (!r || bed && go({ type: 'move', who: r, home: bed.id }))) go({ type: 'removeHabitat', home: h.id }); }
  const need: Cost = {};
  for (const [c, cost] of wish) if (!go(c)) for (const r of E.keys(cost)) need[r] = (need[r] || 0) + cost[r]!;
  for (const r of E.keys(need)) need[r] = Math.min(need[r]!, E.cap(s, r)) - s.res[r];
  const lack = (r: Res) => need[r] ?? NaN;
  for (const c of E.keys(D.CRAFTED)) if (lack(c) > 0 && E.known(s, 'craft')) need[D.CRAFTED[c]] = Math.max(0, need[D.CRAFTED[c]] || 0) + lack(c) * 3;
  // Hand out jobs.
  const free = new Set(E.workers(s)), give = (who: Worker, task: Task) => { if (free.has(who) && go({ type: 'assign', who, task })) free.delete(who); };
  const pick = (sk: Skill) => ([...free].filter(w => w !== 'Ditto') as SpeciesName[]).filter(w => D.SPECIES[w].skill === sk);
  for (const p of s.projects) if (p.kind === 'habitat' && p.fire) give(pick('fire')[0] || 'Ditto', { job: 'project', id: p.id, fire: true });
  for (const sk of ['build', 'terraform', 'demolish'] as const) { const ps = s.projects.filter(p => E.projectSkill(p) === sk); pick(sk).forEach((w, i) => ps.length && give(w, { job: 'project', id: ps[i % ps.length].id })); }
  const lonely = s.projects.find(p => E.projectRate(s, p) === 0 || p.kind === 'terra'); if (lonely) give('Ditto', { job: 'project', id: lonely.id });
  const craft = E.keys(D.CRAFTED).filter((c: Crafted) => lack(c) > 0).sort((a, b) => lack(b) - lack(a));
  if (craft.length) { if (!pick('craft').length && E.known(s, 'craft')) give('Ditto', { job: 'craft', res: craft[0] }); pick('craft').forEach((w, i) => give(w, { job: 'craft', res: craft[i % craft.length] })); }
  pick('scout').forEach(w => s.res.star < 4 && give(w, { job: 'scout' }));
  const basics = D.BASIC.filter((r: Basic) => lack(r) > 0).sort((a, b) => lack(b) - lack(a)), low = D.BASIC.slice().sort((a, b) => s.res[a] - s.res[b]);
  const list = basics.length && !leaving ? basics : [...basics, ...low.filter(r => !basics.includes(r))];
  if (lack('berries') > 60) { const n = Math.min(pick('grow').length, pick('water').length, 2); pick('grow').slice(0, n).forEach(w => give(w, { job: 'grow' })); pick('water').slice(0, n).forEach(w => give(w, { job: 'water' })); }
  const gatherers = [...free].sort((a, b) => Number(b === 'Ditto' || D.SPECIES[b].skill === 'gather') - Number(a === 'Ditto' || D.SPECIES[a].skill === 'gather'));
  gatherers.forEach((w, i) => { const res = list[i % list.length]; give(w, { job: 'gather', res, zone: zones.slice().sort((a, b) => E.gatherRate(s, b, res) - E.gatherRate(s, a, res))[0] }); });
}
/* Play one whole game: `visits` a day, `minutes` long. Days are real days. */
export interface Result { shore: number | null; mountain: number | null; all: number | null; collected: number; state: State }
export function game(seed: number, visits: number, minutes: number, maxDays = 60): Result {
  const s = E.create(seed), out: Result = { shore: null, mountain: null, all: null, collected: 0, state: s }, day = () => s.t / 1440;
  for (let v = 0; v < maxDays * visits && out.all === null; v++) {
    for (let m = 0; m < minutes; m++) { turn(s); E.play(s, 1);
      if (out.shore === null && s.zones.shore) out.shore = day(); if (out.mountain === null && s.zones.mountain) out.mountain = day();
      if (E.collected(s) === 40) { out.all = day(); break; } }
    turn(s, true); E.away(s, 1440 / visits - minutes);
  }
  out.collected = E.collected(s); return out;
}
