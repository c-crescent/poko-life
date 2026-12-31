/* A simple, sensible player. It uses only the public commands, so it also proves the engine runs without a screen. */
(function (root) {
const D = root.HabitatData || require('./data.js'), E = root.HabitatEngine || require('./engine.js');
const wanted = (s, hab) => D.HABITATS[hab].attracts.some(a => !E.isTaken(s, a[0]));
function turn(s, leaving) {
  const go = c => !E.act(s, c), blds = k => s.projects.filter(p => p.kind === k);
  for (const h of s.homes) if (h.visitor) go({ type: 'greet', home: h.id });
  for (const n in s.mons) if (s.mons[n].gift) go({ type: 'gift', who: n });
  // Free up habitats that still have someone to attract.
  for (const h of s.homes.filter(h => h.type === 'hab')) { const r = E.residents(s, h.id)[0], bed = s.homes.find(x => E.freeBeds(s, x) > 0 && !s.projects.some(p => p.home === x.id && p.kind === 'demolish'));
    if (r && bed && wanted(s, h.hab)) go({ type: 'move', who: r, home: bed.id }); }
  const wish = [], zones = Object.keys(s.zones);
  const building = hab => s.homes.some(h => h.hab === hab) || s.projects.some(p => p.hab === hab);
  for (const z of ['shore', 'mountain']) if (E.pathReady(s, z) && !s.projects.some(p => p.kind === 'path' && p.zone === z) && E.known(s, 'build')) wish.push([{ type: 'path', zone: z }, D.ZONES[z].path.cost]);
  for (const hab of s.plans) if (!building(hab) && wanted(s, hab) && s.zones[D.HABITATS[hab].zone]) wish.push([{ type: 'habitat', hab }, D.HABITATS[hab].cost, D.HABITATS[hab].zone]);
  const beds = s.homes.reduce((a, h) => a + E.freeBeds(s, h), 0) + blds('house').length + blds('upgrade').reduce((a, p) => a + p.to / 2, 0);
  const blocked = s.homes.filter(h => h.type === 'hab' && wanted(s, h.hab) && E.residents(s, h.id).length).length;
  if (E.known(s, 'build') && beds < Math.max(1, blocked)) {
    // Keep plots back for the habitats still to come; grow houses before adding more.
    const spare = z => E.freePlots(s, z) + D.MAX_PLOTS - s.zones[z].plots - Object.keys(D.HABITATS).filter(h => D.HABITATS[h].zone === z && !building(h)).length;
    const up = s.homes.find(h => h.type === 'house' && h.size < 4 && !s.projects.some(p => p.home === h.id)), plot = zones.find(z => E.freePlots(s, z) > 0 && (spare(z) > 0 || !E.known(s, 'craft')));
    if (up && (E.known(s, 'craft') || !plot)) wish.unshift([{ type: 'upgrade', home: up.id }, D.HOUSE[up.size * 2].cost]);
    if (plot && (!up || !E.known(s, 'craft'))) wish.unshift([{ type: 'house', zone: plot }, D.HOUSE[1].cost]);
  }
  // Nobody can build houses yet: another Tall Grass can only bring a builder in the end.
  if (!E.known(s, 'build') && !s.homes.some(h => E.vacant(s, h) && h.hab === 'Tall Grass') && !s.projects.some(p => p.hab === 'Tall Grass')) wish.unshift([{ type: 'habitat', hab: 'Tall Grass' }, D.HABITATS['Tall Grass'].cost, 'meadow']);
  const L = D.STORAGE[s.store + 1]; if (L && wish.some(w => Object.entries(w[1]).some(([r, n]) => n > E.cap(s, r)))) wish.unshift([{ type: 'storage' }, L.cost]);
  for (const z of zones) if (E.freePlots(s, z) < 2 && !s.projects.some(p => p.kind === 'terra' && p.zone === z)) go({ type: 'terraform', zone: z, name: 'Clear Land' });
  // Clear away finished habitats when a zone is out of room.
  for (const z of zones) if (E.freePlots(s, z) < 1 && s.zones[z].plots >= D.MAX_PLOTS) {
    const spent = h => h.type === 'hab' && h.zone === z && !h.visitor && (!wanted(s, h.hab) || s.homes.filter(x => x.hab === h.hab).length > 1);
    const h = s.homes.find(h => spent(h) && E.vacant(s, h)) || s.homes.find(spent), r = h && E.residents(s, h.id)[0], bed = s.homes.find(x => E.freeBeds(s, x) > 0);
    if (h && (!r || bed && go({ type: 'move', who: r, home: bed.id }))) go({ type: 'removeHabitat', home: h.id }); }
  const need = {};
  for (const [c, cost] of wish) if (!go(c)) for (const r in cost) need[r] = (need[r] || 0) + cost[r];
  for (const r in need) need[r] = Math.min(need[r], E.cap(s, r)) - s.res[r];
  for (const c in D.CRAFTED) if (need[c] > 0 && E.known(s, 'craft')) need[D.CRAFTED[c]] = Math.max(0, need[D.CRAFTED[c]] || 0) + need[c] * 3;
  // Hand out jobs.
  const free = new Set(E.workers(s)), give = (who, task) => { if (free.has(who) && go({ type: 'assign', who, task })) free.delete(who); };
  const pick = sk => [...free].filter(w => w !== 'Ditto' && D.SPECIES[w].skill === sk);
  for (const p of s.projects) if (p.fire) give(pick('fire')[0] || 'Ditto', { job: 'project', id: p.id, fire: true });
  for (const sk of ['build', 'terraform', 'demolish']) { const ps = s.projects.filter(p => E.projectSkill(p) === sk); pick(sk).forEach((w, i) => ps.length && give(w, { job: 'project', id: ps[i % ps.length].id })); }
  const lonely = s.projects.find(p => E.projectRate(s, p) === 0 || p.kind === 'terra'); if (lonely) give('Ditto', { job: 'project', id: lonely.id });
  const craft = Object.keys(D.CRAFTED).filter(c => need[c] > 0).sort((a, b) => need[b] - need[a]);
  if (craft.length) { if (!pick('craft').length && E.known(s, 'craft')) give('Ditto', { job: 'craft', res: craft[0] }); pick('craft').forEach((w, i) => give(w, { job: 'craft', res: craft[i % craft.length] })); }
  pick('scout').forEach(w => s.res.star < 4 && give(w, { job: 'scout' }));
  const basics = D.BASIC.filter(r => need[r] > 0).sort((a, b) => need[b] - need[a]), low = D.BASIC.slice().sort((a, b) => s.res[a] - s.res[b]);
  const list = basics.length && !leaving ? basics : [...basics, ...low.filter(r => !basics.includes(r))];
  if (need.berries > 60) { const n = Math.min(pick('grow').length, pick('water').length, 2); pick('grow').slice(0, n).forEach(w => give(w, { job: 'grow' })); pick('water').slice(0, n).forEach(w => give(w, { job: 'water' })); }
  const gatherers = [...free].sort((a, b) => (b === 'Ditto' || D.SPECIES[b].skill === 'gather') - (a === 'Ditto' || D.SPECIES[a].skill === 'gather'));
  gatherers.forEach((w, i) => { const res = list[i % list.length]; give(w, { job: 'gather', res, zone: zones.slice().sort((a, b) => E.gatherRate(s, b, res) - E.gatherRate(s, a, res))[0] }); });
}
/* Play one whole game: `visits` a day, `minutes` long. Days are real days. */
function game(seed, visits, minutes, maxDays = 60) {
  const s = E.create(seed), out = { shore: null, mountain: null, all: null }, day = () => s.t / 1440;
  for (let v = 0; v < maxDays * visits && out.all === null; v++) {
    for (let m = 0; m < minutes; m++) { turn(s); E.play(s, 1);
      if (out.shore === null && s.zones.shore) out.shore = day(); if (out.mountain === null && s.zones.mountain) out.mountain = day();
      if (E.collected(s) === 40) { out.all = day(); break; } }
    turn(s, true); E.away(s, 1440 / visits - minutes);
  }
  out.collected = E.collected(s); out.state = s; return out;
}
root.HabitatBot = { turn, game }; if (typeof module !== 'undefined') module.exports = root.HabitatBot;
})(typeof globalThis !== 'undefined' ? globalThis : this);
