/* The rules. No DOM, no wall clock, no Math.random: state in, commands in, minutes in.
   State is plain JSON. act(state, command) returns null or a message saying why not. */
(function (root) {
const D = root.HabitatData || require('./data.js');
const has = (o, k) => Object.prototype.hasOwnProperty.call(o, k);

function create(seed = 1) {
  const s = { v: 1, rng: seed >>> 0, t: 0, res: {}, table: { berries: 0, mealW: 0, mealS: 0 }, store: 0, scoutPart: 0,
    zones: {}, plans: ['Tall Grass'], homes: [], mons: {}, projects: [], decor: {}, groups: [], nextId: 1,
    ditto: { task: null, charges: 1, boostUntil: 0 }, speed: 1, log: [], away: null };
  for (const r of [...D.BASIC, ...Object.keys(D.CRAFTED), 'mealW', 'mealS', 'star']) s.res[r] = D.START[r] || 0;
  openZone(s, 'meadow');
  for (let i = 0; i < 2; i++) addHabitat(s, 'Tall Grass', {});
  return s;
}
function rand(s) { let a = s.rng = (s.rng + 0x6D2B79F5) >>> 0; a = Math.imul(a ^ a >>> 15, a | 1); a ^= a + Math.imul(a ^ a >>> 7, a | 61); return ((a ^ a >>> 14) >>> 0) / 4294967296; }
const pickOne = (s, a) => a[Math.floor(rand(s) * a.length)];
const shuffle = (s, a) => { a = a.slice(); for (let i = a.length; i > 1;) { const j = Math.floor(rand(s) * i--); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const log = (s, text) => { s.log.push([Math.round(s.t * 10) / 10, text]); if (s.log.length > 60) s.log.shift(); };
const openZone = (s, z) => { s.zones[z] = { plots: D.ZONES[z].plots, land: { ...D.ZONES[z].land } }; };
const addHabitat = (s, hab, spent) => s.homes.push({ id: s.nextId++, type: 'hab', hab, zone: D.HABITATS[hab].zone, visitor: null, spent });

/* ---------- questions ---------- */
const collected = s => Object.keys(s.mons).length;
const home = (s, id) => s.homes.find(h => h.id === id);
const residents = (s, id) => Object.keys(s.mons).filter(n => s.mons[n].home === id);
const freeBeds = (s, h) => h.type === 'house' ? h.size - residents(s, h.id).length : 0;
const period = t => Math.floor((t % D.DAY) / D.PERIOD);
function cap(s, r) { const l = D.STORAGE[s.store]; return r === 'star' ? D.STAR_CAP : D.BASIC.includes(r) ? l.basic : l.crafted; }
function room(s, r) { const have = r === 'mealW' || r === 'mealS' ? s.res.mealW + s.res.mealS : s.res[r]; return Math.max(0, cap(s, r) - have); }
const canPay = (s, c) => Object.entries(c).every(([r, n]) => s.res[r] >= n - 1e-9);
const add = (s, r, n) => { const got = Math.min(n, room(s, r)); s.res[r] += got; return got; };
function landHas(s, z, word) { const land = s.zones[z] && s.zones[z].land; if (!land) return false;
  for (const a in D.AXES) { if (D.AXES[a][1] === word) return land[a] > 0; if (D.AXES[a][0] === word) return land[a] < 0; } return false; }
const suits = (s, name, z) => D.SPECIES[name].types.some(t => landHas(s, z, D.LIKES[t]));
const comfy = h => h.type === 'hab' || new Set(h.decor).size >= 3;
const fed = (s, m) => m.food && m.fedUntil > s.t ? m.food : null;
function hearts(s, name) { const m = s.mons[name], h = home(s, m.home), f = fed(s, m);
  return 1 + (suits(s, name, h.zone) ? 2 : 0) + (comfy(h) ? 1 : 0) + (f === 'berries' ? 0.5 : f ? 1 : 0); }
function usedPlots(s, z) { return s.homes.filter(h => h.zone === z).length + s.projects.filter(p => p.zone === z && ['habitat', 'house'].includes(p.kind) || p.kind === 'move' && p.to === z).length; }
const freePlots = (s, z) => s.zones[z] ? s.zones[z].plots - usedPlots(s, z) : 0;
/* Guard against a dead end: a zone's 8 plots cannot all become houses while nobody can demolish one. */
const lastHabitatPlot = (s, z) => freePlots(s, z) === 1 && s.zones[z].plots >= D.MAX_PLOTS && !known(s, 'demolish') &&
  !s.homes.some(h => h.zone === z && h.type === 'hab') && !s.projects.some(p => p.zone === z && p.kind === 'habitat');
const KEEP = 'Keep this last plot for a habitat until you have someone who can demolish houses.';
const projectSkill = p => p.kind === 'terra' ? 'terraform' : p.kind === 'demolish' || p.kind === 'move' ? 'demolish' : p.kind === 'decor' ? 'craft' : 'build';
const known = (s, skill) => Object.keys(s.mons).some(n => D.SPECIES[n].skill === skill);
const canDo = (s, who, skill) => who === 'Ditto' ? skill === 'gather' || skill === 'terraform' || known(s, skill) : skill === 'gather' || D.SPECIES[who].skill === skill;
const taskOf = (s, who) => who === 'Ditto' ? s.ditto.task : s.mons[who].task;
const workers = s => ['Ditto', ...Object.keys(s.mons)];
function taskProblem(s, who, k) {
  if (!k) return null;
  if (k.job === 'gather') return !D.BASIC.includes(k.res) ? 'No such resource.' : !s.zones[k.zone] ? 'That zone is not open yet.' : null;
  if (k.job === 'project') { const p = s.projects.find(p => p.id === k.id); if (!p) return 'That project is gone.';
    if (k.fire) return !p.fire ? 'That project needs no fire maker.' : canDo(s, who, 'fire') ? null : who + ' cannot make fire.';
    if (who === 'Ditto' && p.kind === 'habitat') return null;
    return canDo(s, who, projectSkill(p)) ? null : who + ' does not have the ' + D.SKILLS[projectSkill(p)] + ' skill.'; }
  if (k.job === 'craft' && !has(D.CRAFTED, k.res) || k.job === 'fire' && !has(D.MEALS, k.res)) return 'No such recipe.';
  if (!['craft', 'fire', 'grow', 'water', 'scout'].includes(k.job)) return 'No such job.';
  return canDo(s, who, k.job) ? null : who + ' does not have the ' + D.SKILLS[k.job] + ' skill.';
}
/* Every job this worker could be given right now. Interfaces and bots build their menus from this. */
function jobs(s, who) {
  const all = [];
  for (const p of s.projects) { all.push({ job: 'project', id: p.id }); if (p.fire) all.push({ job: 'project', id: p.id, fire: true }); }
  for (const z in s.zones) for (const res of D.BASIC) all.push({ job: 'gather', res, zone: z });
  for (const res in D.CRAFTED) all.push({ job: 'craft', res });
  for (const res in D.MEALS) all.push({ job: 'fire', res });
  for (const job of ['grow', 'water', 'scout']) all.push({ job });
  return all.filter(k => !taskProblem(s, who, k));
}
function power(s, who, job) {
  if (who === 'Ditto') return s.t < s.ditto.boostUntil ? D.DITTO.boost : 1;
  const f = fed(s, s.mons[who]); let x = 1 + (hearts(s, who) - 1) * 0.1;
  if (job === 'scout' ? f === 'mealS' : f === 'mealW') x *= D.FOOD.mealBoost;
  if (job === 'gather' && D.SPECIES[who].skill !== 'gather') x *= D.RATE.offSkill;
  return x;
}
const gatherRate = (s, z, r) => landHas(s, z, D.FAVOURS[r]) ? D.RATE.favoured : D.RATE.gather;
function projectRate(s, p) { let n = 0, fire = !p.fire;
  for (const w of workers(s)) { const k = taskOf(s, w); if (k && k.job === 'project' && k.id === p.id) k.fire ? fire = true : n += power(s, w, 'project'); }
  return fire ? n : 0; }
function evoBoost(s, name) { let b = 1; for (const f of D.SPECIES[name].from) if (s.mons[f]) b = Math.max(b, 1.2 + 0.075 * (hearts(s, f) - 1)); return b; }
const isTaken = (s, n) => has(s.mons, n) || s.homes.some(h => h.visitor === n);
function draw(s, h, per) { return D.HABITATS[h.hab].attracts.filter(a => !isTaken(s, a[0]) && (!a[2] || per === 2))
  .map(([name, tier]) => ({ name, tier, p: D.TIERS[tier] * evoBoost(s, name) })); }
const vacant = (s, h) => h.type === 'hab' && !h.visitor && !residents(s, h.id).length;
const pathReady = (s, z) => D.ZONES[z].path && !s.zones[z] && s.plans.includes(D.ZONES[z].revealedBy);
const changed = (s, z, land) => Object.keys(D.AXES).filter(a => land[a] !== D.ZONES[z].land[a]).length;
function plannedLand(s, z) { const land = { ...s.zones[z].land }; for (const p of s.projects) if (p.kind === 'terra' && p.zone === z && D.TERRA[p.name]) land[D.TERRA[p.name][0]] += D.TERRA[p.name][1]; return land; }
function terraProblem(s, z, name) {
  if (!s.zones[z]) return 'That zone is not open yet.'; if (!has(D.TERRA, name)) return 'No such project.';
  const e = D.TERRA[name];
  if (!e) return s.zones[z].plots + s.projects.filter(p => p.kind === 'terra' && p.zone === z && p.name === name).length >= D.MAX_PLOTS ? 'This zone already has its 8 plots.' : null;
  if (s.projects.some(p => p.kind === 'terra' && p.zone === z && D.TERRA[p.name] && D.TERRA[p.name][0] === e[0])) return 'That part of the land is already being changed.';
  const land = plannedLand(s, z); land[e[0]] += e[1];
  if (Math.abs(land[e[0]]) > 1) return 'The land is already like that.';
  return changed(s, z, land) > D.MAX_CHANGED ? 'Only two land pairs can differ from how the zone started. Undo one first.' : null;
}

/* ---------- commands ---------- */
function start(s, p, cost = {}) {
  if (!canPay(s, cost)) return 'Not enough resources.';
  for (const r in cost) s.res[r] -= cost[r];
  s.projects.push({ id: s.nextId++, done: 0, spent: cost, ...p }); return null;
}
const ACTIONS = {
  assign(s, { who, task }) {
    if (who !== 'Ditto' && !has(s.mons, who)) return 'No such worker.';
    const e = taskProblem(s, who, task); if (e) return e;
    (who === 'Ditto' ? s.ditto : s.mons[who]).task = task || null; return null; },
  greet(s, { home: id }) {
    const h = home(s, id); if (!h || !h.visitor) return 'Nobody is waiting there.';
    const n = h.visitor; h.visitor = null; s.mons[n] = { home: h.id, task: null, food: null, fedUntil: 0, gift: null, giftFrom: 0 };
    log(s, n + ' joined at the ' + h.hab + '.');
    for (const [need, plan] of D.MILESTONES) if (collected(s) >= need && !s.plans.includes(plan)) { s.plans.push(plan); log(s, 'New plan: ' + plan + '.'); }
    for (const hab in D.HABITATS) if (!s.groups.includes(hab) && D.HABITATS[hab].attracts.every(a => has(s.mons, a[0]))) {
      s.groups.push(hab); const d = hab + ' Keepsake'; s.decor[d] = (s.decor[d] || 0) + 1; log(s, hab + ' group complete. You got a ' + d + '.'); }
    return null; },
  habitat(s, { hab }) {
    if (!has(D.HABITATS, hab) || !s.plans.includes(hab)) return 'You do not have that plan yet.';
    const c = D.HABITATS[hab]; if (!s.zones[c.zone]) return 'The ' + D.ZONES[c.zone].name + ' is not open yet.';
    if (freePlots(s, c.zone) < 1) return 'No free plot there.';
    return start(s, { kind: 'habitat', hab, zone: c.zone, need: c.min, fire: !!c.fire }, c.cost); },
  house(s, { zone }) { return freePlots(s, zone) < 1 ? 'No free plot there.' : lastHabitatPlot(s, zone) ? KEEP : start(s, { kind: 'house', zone, need: D.HOUSE[1].min }, D.HOUSE[1].cost); },
  upgrade(s, { home: id }) {
    const h = home(s, id); if (!h || h.type !== 'house' || h.size === 4) return 'That cannot be upgraded.';
    if (s.projects.some(p => p.home === id)) return 'Work is already under way there.';
    const to = h.size * 2; return start(s, { kind: 'upgrade', home: id, zone: h.zone, to, need: D.HOUSE[to].min }, D.HOUSE[to].cost); },
  path(s, { zone }) {
    if (!has(D.ZONES, zone) || !pathReady(s, zone)) return 'That path is not known yet.';
    if (s.projects.some(p => p.kind === 'path' && p.zone === zone)) return 'That path is already being built.';
    const c = D.ZONES[zone].path; return start(s, { kind: 'path', zone, need: c.min }, c.cost); },
  terraform(s, { zone, name }) { return terraProblem(s, zone, name) || start(s, { kind: 'terra', zone, name, need: D.TERRA_MIN }); },
  demolish(s, { home: id }) {
    const h = home(s, id); if (!h || h.type !== 'house') return 'Only houses need demolishing.';
    if (s.projects.some(p => p.home === id)) return 'Work is already under way there.';
    if (residents(s, id).length) return 'Move the residents out first.';
    return start(s, { kind: 'demolish', home: id, zone: h.zone, need: D.DEMOLISH_MIN }); },
  moveHouse(s, { home: id, to }) {
    const h = home(s, id); if (!h || h.type !== 'house') return 'Only houses can be moved.';
    if (h.zone === to) return 'It is already there.';
    if (s.projects.some(p => p.home === id)) return 'Work is already under way there.';
    if (freePlots(s, to) < 1) return 'No free plot there.';
    return start(s, { kind: 'move', home: id, zone: h.zone, to, need: D.DEMOLISH_MIN }); },
  makeDecor(s, { name }) { return has(D.DECOR, name) ? start(s, { kind: 'decor', name, need: D.DECOR_MIN }, { [D.DECOR[name]]: D.DECOR_COST }) : 'No such decoration.'; },
  cancel(s, { id }) { const p = s.projects.find(p => p.id === id); if (!p) return 'That project is gone.';
    for (const r in p.spent) s.res[r] += p.spent[r]; endProject(s, p); return null; },
  removeHabitat(s, { home: id }) {
    const h = home(s, id); if (!h || h.type !== 'hab') return 'Not a habitat.';
    if (!vacant(s, h)) return h.visitor ? 'Greet the visitor first.' : 'Move the resident out first.';
    if (h.spent.star) s.res.star += h.spent.star;
    s.homes = s.homes.filter(x => x !== h); return null; },
  move(s, { who, home: id }) {
    const h = home(s, id); if (!has(s.mons, who) || !h) return 'No such move.';
    if (s.mons[who].home === id) return 'Already living there.';
    if (s.projects.some(p => p.home === id && p.kind === 'demolish')) return 'That house is being demolished.';
    if (freeBeds(s, h) < 1) return h.type === 'hab' ? 'Pokémon can only move into houses.' : 'That house is full.';
    s.mons[who].home = id; return null; },
  place(s, { home: id, name }) { const h = home(s, id); if (!h || h.type !== 'house') return 'Decorations go in houses.';
    if (!has(s.decor, name) || !s.decor[name]) return 'You have none of those.'; if (h.decor.includes(name)) return 'That house has one already.';
    if (!--s.decor[name]) delete s.decor[name]; h.decor.push(name); return null; },
  unplace(s, { home: id, name }) { const h = home(s, id); if (!h || h.type !== 'house' || !h.decor.includes(name)) return 'It is not there.';
    h.decor = h.decor.filter(d => d !== name); s.decor[name] = (s.decor[name] || 0) + 1; return null; },
  storage(s) { const l = D.STORAGE[s.store + 1]; if (!l) return 'Storage is at its largest.'; if (!canPay(s, l.cost)) return 'Not enough resources.';
    for (const r in l.cost) s.res[r] -= l.cost[r]; s.store++; log(s, 'Storage upgraded to level ' + (s.store + 1) + '.'); return null; },
  stock(s, { food, n }) { if (!has(s.table, food) || !(n > 0)) return 'That is not food.';
    const max = food === 'berries' ? D.FOOD.tableBerries - s.table.berries : D.FOOD.tableMeals - s.table.mealW - s.table.mealS;
    n = Math.floor(Math.min(n, s.res[food], max)); if (n < 1) return max < 1 ? 'The table is full.' : 'You have none in store.';
    s.res[food] -= n; s.table[food] += n; eat(s); return null; },
  gift(s, { who }) { const m = has(s.mons, who) && s.mons[who]; if (!m || !m.gift) return 'No gift there.'; const g = m.gift;
    if (g.decor) s.decor[g.decor] = (s.decor[g.decor] || 0) + 1; else if (!(add(s, g.res, g.n) > 0)) return 'Storage is full.';
    m.gift = null; m.giftFrom = s.t + D.GIFT.cooldown; log(s, who + ' gave you ' + (g.decor || g.n + ' ' + g.res) + '.'); return null; },
  boost(s) { if (!s.ditto.charges) return 'No charges ready.'; if (s.t < s.ditto.boostUntil) return 'Ditto is already hurrying.';
    s.ditto.charges--; s.ditto.boostUntil = s.t + D.DITTO.boostMin; return null; },
  speed(s, { x }) { if (x !== 1 && x !== 2) return 'Speeds are 1x and 2x.'; if (x === 2 && !s.zones.shore) return '2x unlocks when the shore opens.'; s.speed = x; return null; },
};
const act = (s, c) => has(ACTIONS, c.type) ? ACTIONS[c.type](s, c) : 'No such command.';

/* ---------- time ---------- */
function endProject(s, p) { s.projects = s.projects.filter(x => x !== p);
  for (const w of workers(s)) { const k = taskOf(s, w); if (k && k.job === 'project' && k.id === p.id) (w === 'Ditto' ? s.ditto : s.mons[w]).task = null; } }
function finish(s, p) {
  const h = home(s, p.home), Z = D.ZONES[p.zone];
  if (p.kind === 'habitat') { addHabitat(s, p.hab, p.spent); log(s, p.hab + ' built.'); }
  if (p.kind === 'house') { s.homes.push({ id: s.nextId++, type: 'house', size: 1, zone: p.zone, decor: [], spent: { ...p.spent } }); log(s, 'House built in the ' + Z.name + '.'); }
  if (p.kind === 'upgrade') { h.size = p.to; for (const r in p.spent) h.spent[r] = (h.spent[r] || 0) + p.spent[r]; log(s, 'House now holds ' + p.to + '.'); }
  if (p.kind === 'path') { openZone(s, p.zone); log(s, 'The ' + Z.name + ' is open.'); }
  if (p.kind === 'terra') { const e = D.TERRA[p.name]; if (e) s.zones[p.zone].land[e[0]] += e[1]; else s.zones[p.zone].plots++; log(s, p.name + ' finished in the ' + Z.name + '.'); }
  if (p.kind === 'demolish') { for (const r in h.spent) s.res[r] += h.spent[r]; for (const d of h.decor) s.decor[d] = (s.decor[d] || 0) + 1; s.homes = s.homes.filter(x => x !== h); log(s, 'House demolished. Its materials are back.'); }
  if (p.kind === 'move') { h.zone = p.to; log(s, 'House moved to the ' + D.ZONES[p.to].name + '.'); }
  if (p.kind === 'decor') { s.decor[p.name] = (s.decor[p.name] || 0) + 1; log(s, p.name + ' made.'); }
  endProject(s, p);
}
/* What each job yields per minute, before storage limits. */
function flows(s) {
  const f = { gather: { wood: 0, stone: 0, fibre: 0, berries: 0 }, make: { logs: 0, bricks: 0, rope: 0, mealW: 0, mealS: 0 }, grow: 0, water: 0, scout: 0 };
  for (const w of workers(s)) { const k = taskOf(s, w); if (!k || k.job === 'project') continue; const x = power(s, w, k.job);
    if (k.job === 'gather') f.gather[k.res] += x * gatherRate(s, k.zone, k.res);
    else if (k.job === 'craft' || k.job === 'fire') f.make[k.res] += x * D.RATE.craft;
    else f[k.job] += x; }
  f.gather.berries += D.RATE.crops * Math.min(f.grow, f.water); return f;
}
function produce(s, dt) {
  const f = flows(s);
  for (const b of D.BASIC) {
    const before = s.res[b], avail = before + f.gather[b] * dt; let left = avail;
    for (const o of b === 'berries' ? ['mealW', 'mealS'] : Object.keys(D.CRAFTED).filter(c => D.CRAFTED[c] === b)) {
      const n = Math.min(f.make[o] * dt, room(s, o), left / D.RATE.perItem); if (n > 0) { s.res[o] += n; left -= n * D.RATE.perItem; } }
    s.res[b] = Math.max(Math.min(cap(s, b), left), Math.min(before, left)); // refunds may sit above the limit
  }
  if (s.res.star < D.STAR_CAP) { s.scoutPart += f.scout * D.RATE.scout * dt; while (s.scoutPart >= 1 - 1e-9 && s.res.star < D.STAR_CAP) { s.scoutPart = Math.max(0, s.scoutPart - 1); s.res.star++; log(s, 'A scout found a Star Piece.'); } }
}
function eat(s) {
  const T = s.table; if (T.berries < D.FOOD.berries && T.mealW + T.mealS < 1) return;
  for (const n of shuffle(s, Object.keys(s.mons).filter(n => s.mons[n].fedUntil <= s.t))) {
    const m = s.mons[n], order = D.SPECIES[n].skill === 'scout' ? ['mealS', 'mealW'] : ['mealW', 'mealS'];
    const food = order.find(x => T[x] >= 1) || (T.berries >= D.FOOD.berries ? 'berries' : null); if (!food) return;
    T[food] -= food === 'berries' ? D.FOOD.berries : 1; m.food = food; m.fedUntil = s.t + D.FOOD.lasts;
  }
}
function weighted(s, list) { let u = rand(s) * list.reduce((a, x) => a + x.p, 0); for (const x of list) if ((u -= x.p) < 0) return x; return list[list.length - 1]; }
function roll(s, per) {
  const hits = [];
  for (const h of shuffle(s, s.homes.filter(h => vacant(s, h)))) { const list = draw(s, h, per); if (list.length && rand(s) < list.reduce((a, x) => a + x.p, 0)) hits.push([h, list]); }
  for (const [h, list] of hits) {
    if (s.away) { const x = weighted(s, list), a = s.away.came[h.id] = s.away.came[h.id] || []; if (!a.some(y => y[0] === x.name)) a.push([x.name, x.tier]); continue; }
    const open = list.filter(x => !isTaken(s, x.name)); if (open.length) { h.visitor = weighted(s, open).name; log(s, 'Someone is waiting at the ' + h.hab + '.'); }
  }
}
/* After time away each habitat keeps the rarest that came. The habitat with fewest choices goes first when two want the same one. */
function settle(s) {
  for (const [id, came] of Object.entries(s.away.came).sort((a, b) => a[1].length - b[1].length)) {
    const h = home(s, +id), best = came.filter(c => !isTaken(s, c[0])).sort((a, b) => D.TIER_RANK[b[1]] - D.TIER_RANK[a[1]])[0];
    if (h && best) { h.visitor = best[0]; log(s, 'Someone is waiting at the ' + h.hab + '.'); } }
  s.away = null;
}
function gifts(s) {
  for (const n of shuffle(s, Object.keys(s.mons))) {
    if (Object.values(s.mons).filter(m => m.gift).length >= D.GIFT.perRegion) return;
    const m = s.mons[n]; if (m.gift || m.giftFrom > s.t || hearts(s, n) < D.GIFT.hearts || rand(s) >= D.GIFT.chance) continue;
    const u = rand(s), k = D.SPECIES[n].skill;
    if (u < D.GIFT.star) m.gift = { res: 'star', n: 1 };
    else if (u < D.GIFT.star + D.GIFT.decor) m.gift = { decor: pickOne(s, Object.keys(D.DECOR)) };
    else { const res = k === 'craft' ? pickOne(s, Object.keys(D.CRAFTED)) : k === 'fire' ? 'mealW' : k === 'grow' || k === 'water' ? 'berries' : k === 'terraform' || k === 'demolish' ? 'stone' : k === 'build' ? pickOne(s, ['wood', 'stone']) : pickOne(s, D.BASIC);
      m.gift = { res, n: D.BASIC.includes(res) ? D.GIFT.basic : D.GIFT.crafted }; }
  }
}
function run(s, minutes) {
  const end = s.t + minutes; eat(s);
  while (s.t < end - 1e-9) {
    const mark = (Math.floor(s.t / D.ROLL + 1e-9) + 1) * D.ROLL, rates = s.projects.map(p => [p, projectRate(s, p)]);
    let next = Math.min(end, mark); if (s.ditto.boostUntil > s.t) next = Math.min(next, s.ditto.boostUntil);
    for (const [p, r] of rates) if (r > 0) next = Math.min(next, s.t + (p.need - p.done) / r);
    const dt = Math.max(0, next - s.t); produce(s, dt);
    for (const [p, r] of rates) p.done += r * dt;
    s.t = next;
    for (const [p, r] of rates) if (r > 0 && p.done >= p.need - 1e-6) finish(s, p);
    if (Math.abs(s.t - mark) < 1e-9) { s.t = mark;
      if (mark % D.PERIOD === 0) s.ditto.charges = Math.min(D.DITTO.maxCharges, s.ditto.charges + 1);
      if (mark % D.DAY === 0) gifts(s);
      roll(s, period(mark - 1)); eat(s); }
  }
}
const play = (s, minutes) => run(s, minutes);
function away(s, minutes) { s.away = { came: {} }; run(s, minutes); settle(s); }

/* ---------- saves ---------- */
const pack = s => btoa(unescape(encodeURIComponent(JSON.stringify(s))));
function unpack(code) {
  const s = JSON.parse(decodeURIComponent(escape(atob(String(code).trim())))), num = x => typeof x === 'number' && isFinite(x) && x >= 0;
  const ok = s && s.v === 1 && num(s.t) && num(s.rng) && num(s.nextId) && s.res && Object.keys(create().res).every(r => num(s.res[r])) && has(D.STORAGE, s.store) && s.table && ['berries', 'mealW', 'mealS'].every(r => num(s.table[r])) &&
    s.zones && Object.keys(s.zones).every(z => has(D.ZONES, z)) && s.zones.meadow && Array.isArray(s.plans) && s.plans.every(p => has(D.HABITATS, p)) && Array.isArray(s.groups) && s.decor && s.ditto && num(s.ditto.charges) && Array.isArray(s.log) &&
    Array.isArray(s.homes) && s.homes.every(h => num(h.id) && s.zones[h.zone] && h.spent && (h.type === 'hab' ? has(D.HABITATS, h.hab) && (!h.visitor || has(D.SPECIES, h.visitor)) : num(h.size) && Array.isArray(h.decor))) &&
    s.mons && Object.keys(s.mons).every(n => has(D.SPECIES, n) && s.homes.some(h => h.id === s.mons[n].home)) && Array.isArray(s.projects) && s.projects.every(p => num(p.id) && num(p.need) && num(p.done) && has(D.ZONES, p.zone || 'meadow'));
  if (!ok) throw new Error('Not a save from this game.');
  for (const w of workers(s)) if (taskProblem(s, w, taskOf(s, w))) (w === 'Ditto' ? s.ditto : s.mons[w]).task = null;
  return s;
}
const E = { create, act, play, away, jobs, hearts, suits, collected, residents, freeBeds, freePlots, usedPlots, period, cap, room, canPay, landHas, comfy, fed, power, gatherRate, projectRate, projectSkill, evoBoost, draw, vacant, pathReady, terraProblem, flows, home, isTaken, known, canDo, taskProblem, taskOf, workers, pack, unpack };
root.HabitatEngine = E; if (typeof module !== 'undefined') module.exports = E;
})(typeof globalThis !== 'undefined' ? globalThis : this);
