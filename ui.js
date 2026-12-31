/* Display only. Reads the state, sends commands to the engine, and feeds it time. */
{
const D = HabitatData, E = HabitatEngine, $ = i => document.getElementById(i), KEY = 'habitat-prototype-1';
const esc = x => String(x).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';'), attr = o => esc(JSON.stringify(o));
const cost = c => Object.entries(c).map(([r, n]) => n + ' ' + (r === 'star' ? 'Star Piece' + (n > 1 ? 's' : '') : r)).join(', ') || 'only time';
const mins = m => m >= 90 ? (m / 60).toFixed(1) + ' h' : Math.ceil(m) + ' min';
const btn = (label, c, off, cls = '') => `<button class="${cls}" data-c="${attr(c)}"${off ? ' disabled' : ''}>${label}</button>`;
let s, zone = 'meadow', last = Date.now(), down = false, dead = false, armed = 0;
const say = t => { $('msg').textContent = t; clearTimeout(say.t); say.t = setTimeout(() => $('msg').textContent = '', 9000); };

function put(id, html) {
  const el = $(id), f = document.activeElement; if (el._h === html) return;
  if (el.contains(f) && f.tagName === 'SELECT' && !put.force) return;
  const key = el.contains(f) ? ['data-c', 'data-job', 'data-bed', 'data-zone', 'id'].map(a => f.getAttribute(a) && `[${a}="${CSS.escape(f.getAttribute(a))}"]`).find(Boolean) : null;
  const keep = [...el.querySelectorAll('select[data-keep]')].map(x => [x.id, x.value]);
  el.innerHTML = el._h = html;
  for (const [i, v] of keep) if ($(i) && [...$(i).options].some(o => o.value === v)) $(i).value = v;
  if (key) { const n = el.querySelector(key); if (n) n.focus({ preventScroll: true }); }
}
const projectName = p => ({ habitat: p.hab, house: 'House', path: 'Path to the ' + (D.ZONES[p.zone] || {}).name, terra: p.name, demolish: 'Demolish house', move: 'Move house', decor: p.name, upgrade: 'House for ' + p.to }[p.kind]) + (['path', 'decor'].includes(p.kind) ? '' : ', ' + D.ZONES[p.zone].name);
function jobName(k) {
  if (k.job === 'project') { const p = s.projects.find(p => p.id === k.id); return (k.fire ? 'Make fire: ' : 'Project: ') + projectName(p); }
  if (k.job === 'gather') return `Gather ${k.res} in the ${D.ZONES[k.zone].name}${E.gatherRate(s, k.zone, k.res) > 2 ? ' (favoured)' : ''}`;
  return { craft: 'Craft ' + k.res, fire: 'Cook ' + (D.MEALS[k.res] || '').toLowerCase(), grow: 'Grow crops', water: 'Water crops', scout: 'Scout for Star Pieces' }[k.job];
}
const jobOptions = (who, cur) => '<option value="null">Idle</option>' + E.jobs(s, who).map(k => `<option value="${attr(k)}"${JSON.stringify(k) === JSON.stringify(cur) ? ' selected' : ''}>${esc(jobName(k))}</option>`).join('');
const homeName = h => (h.type === 'hab' ? h.hab : `House ${h.id} (${E.residents(s, h.id).length}/${h.size})`) + ', ' + D.ZONES[h.zone].name;
const land = z => Object.entries(D.AXES).map(([a, w]) => { const v = s.zones[z].land[a]; return v ? w[(v + 1) / 2] : null; }).filter(Boolean).join(', ');

function draw() {
  if (down) return;
  const p = E.period(s.t), left = D.PERIOD - s.t % D.PERIOD, waiting = s.homes.filter(h => h.visitor), hurry = s.ditto.boostUntil - s.t, gifts = Object.keys(s.mons).filter(n => s.mons[n].gift);
  const f = E.flows(s), L = D.STORAGE[s.store + 1];
  put('top', `<div class="row"><strong>Day ${Math.floor(s.t / D.DAY) + 1}, ${D.PERIODS[p].toLowerCase()}</strong><span>${Math.ceil(left)} min left</span><span>${E.collected(s)} of 40 collected</span>
    ${btn('Speed ' + s.speed + 'x', { type: 'speed', x: 3 - s.speed }, !s.zones.shore)}${btn(hurry > 0 ? 'Ditto hurrying' : `Hurry Ditto (${s.ditto.charges}/3)`, { type: 'boost' }, hurry > 0 || !s.ditto.charges)}
    ${waiting.length ? `<button class="hot" id="greet">Greet next (${waiting.length} waiting)</button>` : ''}${gifts.map(n => btn('Gift from ' + esc(n), { type: 'gift', who: n }, 0, 'hot')).join('')}</div>
    <div class="stores">${[...D.BASIC, ...Object.keys(D.CRAFTED), 'mealW', 'mealS', 'star'].map(r => `<div><span class="dim">${r === 'star' ? 'Star Pieces' : D.MEALS[r] || r}</span><b>${Math.floor(s.res[r] + 1e-6)}</b><span class="dim">of ${E.cap(s, r)}${f.gather[r] ? ', +' + f.gather[r].toFixed(1) + '/min' : ''}${r === 'star' && f.scout ? ', next ' + Math.floor(s.scoutPart * 100) + '%' : ''}</span></div>`).join('')}</div>
    ${L ? btn('Upgrade storage: ' + cost(L.cost), { type: 'storage' }, !E.canPay(s, L.cost)) : ''}`);
  drawZone(waiting);
  put('projects', s.projects.map(x => { const r = E.projectRate(s, x); return `<div class="card" style="margin-bottom:8px"><h3>${esc(projectName(x))}</h3><progress max="${x.need}" value="${x.done.toFixed(2)}"></progress><div class="row"><span class="dim">${r ? mins((x.need - x.done) / r) + ' left' : x.fire ? 'Needs a builder or Ditto, and a fire maker' : x.kind === 'habitat' ? 'Needs a builder or Ditto' : 'Needs someone ' + (E.projectSkill(x) === 'terraform' ? 'terraforming, or Ditto' : 'with the ' + D.SKILLS[E.projectSkill(x)] + ' skill')}</span>${r ? '' : `<button data-send="${x.id}">Send Ditto</button>`}${btn('Cancel, full refund', { type: 'cancel', id: x.id })}</div></div>`; }).join('') || '<p class="dim">Nothing under way.</p>');
  drawWorkers();
  put('log', '<ul>' + s.log.slice(-10).reverse().map(l => `<li>${esc(l[1])} <span class="dim">day ${Math.floor(l[0] / D.DAY) + 1}</span></li>`).join('') + '</ul>' || '');
  const T = s.table, fedN = Object.values(s.mons).filter(m => E.fed(s, m)).length;
  put('food', `<p>${fedN} of ${E.collected(s)} fed. On the table: ${T.berries} berries, ${T.mealW} work meals, ${T.mealS} scouting meals.</p><p class="dim">Each eats 2 berries or 1 meal, which lasts 24 real hours.</p><div class="row">${btn('Add 20 berries', { type: 'stock', food: 'berries', n: 20 }, s.res.berries < 1)}${btn('Add 5 work meals', { type: 'stock', food: 'mealW', n: 5 }, s.res.mealW < 1)}${btn('Add 5 scouting meals', { type: 'stock', food: 'mealS', n: 5 }, s.res.mealS < 1)}</div>`);
  put('decor', `<p>${Object.entries(s.decor).map(([d, n]) => esc(d) + ' x' + n).join(', ') || 'None in store.'}</p><p class="dim">Three different ones make a house comfortable. Each costs 10 of its material and needs a crafter.</p><div class="row">${Object.entries(D.DECOR).map(([d, r]) => btn(`${d} (${r})`, { type: 'makeDecor', name: d }, s.res[r] < 10)).join('')}</div>`);
  const next = D.MILESTONES.find(m => !s.plans.includes(m[1]));
  put('plans', (next ? `<p>Next plan at ${next[0]} collected.</p>` : '') + s.plans.map(h => `<details${s.groups.includes(h) ? '' : ' open'}><summary>${h}, ${D.ZONES[D.HABITATS[h].zone].name}${s.groups.includes(h) ? ' (complete)' : ''}</summary><ul>${D.HABITATS[h].attracts.map(a => `<li>${s.mons[a[0]] ? esc(a[0]) : 'Unknown'}, ${D.TIER_NAME[a[1]]}${a[2] ? ', night only' : ''}</li>`).join('')}</ul></details>`).join(''));
}
function drawZone(waiting) {
  if (!s.zones[zone]) zone = 'meadow';
  const Z = s.zones[zone], homes = s.homes.filter(h => h.zone === zone), free = E.freePlots(s, zone), per = E.period(s.t);
  let o = `<div class="row">${Object.keys(D.ZONES).map(z => { const n = waiting.filter(h => h.zone === z).length; return `<button data-zone="${z}" class="${z === zone ? 'on' : ''}"${s.zones[z] ? '' : ' disabled'}>${D.ZONES[z].name}${n ? ` (${n} waiting)` : ''}</button>`; }).join('')}
    ${Object.keys(D.ZONES).filter(z => E.pathReady(s, z) && !s.projects.some(p => p.kind === 'path' && p.zone === z)).map(z => btn(`Build path to the ${D.ZONES[z].name}: ${cost(D.ZONES[z].path.cost)}`, { type: 'path', zone: z }, !E.canPay(s, D.ZONES[z].path.cost))).join('')}</div>
    <p>Land: ${land(zone) || 'neutral'}. Favours ${D.BASIC.filter(r => E.landHas(s, zone, D.FAVOURS[r])).join(', ') || 'nothing'}. ${free} of ${Z.plots} plots free.</p><div class="cards">`;
  for (const h of homes) {
    const r = E.residents(s, h.id), busy = s.projects.some(p => p.home === h.id);
    if (h.type === 'hab') { const list = E.vacant(s, h) ? E.draw(s, h, per) : [], odds = Math.min(1, list.reduce((a, x) => a + x.p, 0));
      o += `<div class="card"><h3>${h.hab}</h3>${h.visitor ? btn('Someone is waiting. Greet', { type: 'greet', home: h.id }, 0, 'hot') : r.length ? `<p>Home of ${esc(r[0])}. Attracts nobody while they live here.</p>` : `<p>Empty. ${odds ? (odds * 100).toFixed(0) + '% chance of an arrival each roll' : D.HABITATS[h.hab].attracts.some(a => !E.isTaken(s, a[0])) ? 'Nobody comes at this time of day' : 'Nobody left to attract'}.</p>${btn('Remove', { type: 'removeHabitat', home: h.id })}`}</div>`; }
    else { const placeable = Object.keys(s.decor).filter(d => !h.decor.includes(d)), up = D.HOUSE[h.size * 2];
      o += `<div class="card"><h3>House ${h.id}, for ${h.size}</h3><p>${r.map(esc).join(', ') || 'Nobody here yet'}. ${E.comfy(h) ? 'Comfortable' : h.decor.length + ' of 3 decorations'}.</p><div class="row">
      ${h.size < 4 ? btn(`Upgrade to ${h.size * 2}: ${cost(up.cost)}`, { type: 'upgrade', home: h.id }, busy || !E.canPay(s, up.cost)) : ''}
      ${placeable.map(d => btn('Add ' + esc(d), { type: 'place', home: h.id, name: d })).join('')}${h.decor.map(d => btn('Take back ' + esc(d), { type: 'unplace', home: h.id, name: d })).join('')}
      ${E.known(s, 'demolish') ? btn('Demolish', { type: 'demolish', home: h.id }, busy || r.length) + Object.keys(s.zones).filter(z => z !== zone).map(z => btn('Move to ' + D.ZONES[z].name, { type: 'moveHouse', home: h.id, to: z }, busy || E.freePlots(s, z) < 1)).join('') : ''}</div></div>`; }
  }
  o += `</div><h3 style="margin-top:14px">Build here</h3><div class="row" style="margin-top:6px">${s.plans.filter(h => D.HABITATS[h].zone === zone).map(h => btn(`${h}: ${cost(D.HABITATS[h].cost)}`, { type: 'habitat', hab: h }, free < 1 || !E.canPay(s, D.HABITATS[h].cost))).join('')}${btn('House for 1: ' + cost(D.HOUSE[1].cost), { type: 'house', zone }, free < 1 || !E.canPay(s, D.HOUSE[1].cost))}</div>
    <h3 style="margin-top:14px">Terraform, time only</h3><div class="row" style="margin-top:6px">${Object.keys(D.TERRA).filter(n => !E.terraProblem(s, zone, n)).map(n => btn(n, { type: 'terraform', zone, name: n })).join('') || '<span class="dim">Nothing more can change right now.</span>'}</div>`;
  put('zone', o);
}
function drawWorkers() {
  const idle = E.workers(s).filter(w => !E.taskOf(s, w)), names = Object.keys(s.mons);
  const basics = Object.keys(s.zones).flatMap(z => D.BASIC.map(res => ({ job: 'gather', res, zone: z })));
  put('workers', `<div class="row" style="margin-bottom:8px"><select id="bulk" data-keep aria-label="Job for idle workers" style="width:auto;flex:1">${basics.map(k => `<option value="${attr(k)}">${jobName(k)}</option>`).join('')}</select><button id="sendidle"${idle.length ? '' : ' disabled'}>Send ${idle.length} idle</button></div>
  <div class="cards"><div class="card"><h3>Ditto (you)</h3><span class="dim">Gathers, builds habitats, terraforms, and copies any skill you have attracted</span><select data-job="Ditto" aria-label="Job for Ditto">${jobOptions('Ditto', s.ditto.task)}</select></div>
  ${names.map(n => { const m = s.mons[n], h = E.home(s, m.home), beds = s.homes.filter(x => x.id !== h.id && E.freeBeds(s, x) > 0), food = E.fed(s, m);
    return `<div class="card"><h3>${esc(n)}, ${D.SKILLS[D.SPECIES[n].skill]}</h3><span class="dim">${E.hearts(s, n)} of 5 hearts. ${esc(homeName(h))}. ${E.suits(s, n, h.zone) ? 'Likes the land' : 'Wants ' + [...new Set(D.SPECIES[n].types.map(t => D.LIKES[t]))].join(' or ') + ' land'}${food ? '. Fed' : ''}</span><select data-job="${esc(n)}" aria-label="Job for ${esc(n)}">${jobOptions(n, m.task)}</select>${beds.length ? `<select data-bed="${esc(n)}" aria-label="Move ${esc(n)}"><option value="">Move to a house</option>${beds.map(b => `<option value="${b.id}">${esc(homeName(b))}</option>`).join('')}</select>` : ''}</div>`; }).join('')}</div>`);
}

function save() { if (dead) return; try { localStorage.setItem(KEY, JSON.stringify({ code: E.pack(s), wall: last })); } catch (e) { /* storage may be blocked */ } }
function act(c) { const e = E.act(s, c); if (e) say(e); else if (c.type === 'greet') say(s.log.filter(l => / joined at /.test(l[1])).pop()[1]); save(); force(); return !e; }
function force() { put.force = true; draw(); put.force = false; }
function leave(minutes) {
  const before = { ...s.res }, had = s.homes.filter(h => h.visitor).length; E.away(s, minutes);
  if (minutes >= 4) { const got = Object.keys(before).filter(r => s.res[r] - before[r] >= 1).map(r => '+' + Math.floor(s.res[r] - before[r]) + ' ' + (D.MEALS[r] || (r === 'star' ? 'Star Pieces' : r)).toLowerCase()); say(`Away ${mins(minutes)}. ${s.homes.filter(h => h.visitor).length - had} new visitors. ${got.join(', ')}`); }
}
/* Playing means the page is visible. Any gap over a minute (hidden, closed or asleep) counts as away. */
function tick() { if (document.hidden) return; const now = Date.now(), m = Math.max(0, (now - last) / 60000); last = now; if (m > 1) leave(m); else E.play(s, m * s.speed); draw(); }
function greetNext() { const h = s.homes.find(h => h.visitor && h.zone === zone) || s.homes.find(h => h.visitor); if (h) { zone = h.zone; act({ type: 'greet', home: h.id }); } }

document.addEventListener('pointerdown', () => down = true, true);
for (const e of ['pointerup', 'pointercancel']) addEventListener(e, () => setTimeout(() => down = false, 60), true);
document.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return; down = false;
  if (b.dataset.c) act(JSON.parse(b.dataset.c));
  else if (b.dataset.zone) { zone = b.dataset.zone; force(); }
  else if (b.dataset.send) act({ type: 'assign', who: 'Ditto', task: { job: 'project', id: +b.dataset.send } });
  else if (b.dataset.skip) { const [k, m] = b.dataset.skip.split(','); if (k === 'away') leave(+m); else { E.play(s, +m); say('Played ' + m + ' minutes.'); } save(); force(); }
  else if (b.id === 'greet') greetNext();
  else if (b.id === 'sendidle') { const task = JSON.parse($('bulk').value); for (const w of E.workers(s)) if (!E.taskOf(s, w)) E.act(s, { type: 'assign', who: w, task }); save(); force(); }
  else if (b.id === 'copy') { const c = E.pack(s); $('code').value = c; $('code').select(); Promise.resolve().then(() => navigator.clipboard.writeText(c)).then(() => say('Save code copied.'), () => say('Copy the code from the box.')); }
  else if (b.id === 'load') { try { s = E.unpack($('code').value); last = Date.now(); save(); force(); say('Save loaded.'); } catch (x) { say('That is not a save code from this game.'); } }
  else if (b.id === 'new') { if (Date.now() - armed < 5000) { armed = 0; fresh(); save(); force(); say('New game started.'); b.textContent = 'New game'; } else { armed = Date.now(); b.textContent = 'Press again to erase this game'; setTimeout(() => b.textContent = 'New game', 5000); } }
  else if (b.id === 'sim') simulate();
});
document.addEventListener('change', e => { const t = e.target; if (t.dataset.job) act({ type: 'assign', who: t.dataset.job, task: JSON.parse(t.value) }); if (t.dataset.bed && t.value) act({ type: 'move', who: t.dataset.bed, home: +t.value }); });
document.addEventListener('keydown', e => { if (e.ctrlKey || e.metaKey || e.altKey || e.repeat || /INPUT|SELECT|TEXTAREA/.test(e.target.tagName)) return;
  const z = Object.keys(D.ZONES)[e.key - 1], k = e.key.toLowerCase(); if (z && s.zones[z]) { zone = z; force(); } else if (k === 'g') greetNext(); else if (k === 'b') act({ type: 'boost' }); else if (k === 's') act({ type: 'speed', x: 3 - s.speed }); });
document.addEventListener('visibilitychange', () => { if (document.hidden) { const now = Date.now(), m = (now - last) / 60000; if (m <= 1) E.play(s, Math.max(0, m) * s.speed); else leave(m); last = now; save(); } else { const m = (Date.now() - last) / 60000; last = Date.now(); leave(Math.max(0, m)); force(); } });
addEventListener('pagehide', save);

function simulate() {
  const lim = (i, a, b) => $(i).value = Math.min(b, Math.max(a, Math.round(+$(i).value) || a)), v = +lim('sv', 1, 8), m = +lim('sm', 5, 120), n = +lim('sg', 1, 200), out = []; $('sim').disabled = true;
  const step = () => { out.push(HabitatBot.game(Math.floor(Math.random() * 4e9), v, m)); $('simout').textContent = `${out.length} of ${n} games`; if (out.length < n) return setTimeout(step); $('sim').disabled = false;
    const row = (name, k) => { const a = out.map(g => g[k]).filter(x => x !== null).sort((x, y) => x - y); return `<tr><td>${name}</td><td>${a.length ? 'day ' + a[a.length >> 1].toFixed(1) : 'never'}</td><td>${a.length ? a[0].toFixed(1) + ' to ' + a[a.length - 1].toFixed(1) : ''}</td></tr>`; };
    $('simout').innerHTML = `<table><tr><th>Reached</th><th>Middle game</th><th>Range</th></tr>${row('Shore', 'shore')}${row('Mountain', 'mountain')}${row('All 40', 'all')}</table><p>${out.filter(g => g.all === null).length} of ${n} games did not finish within 60 days.</p>`; };
  step();
}
function fresh() { s = E.create(Math.floor(Math.random() * 4294967296)); last = Date.now(); zone = 'meadow'; }
function begin(data) {
  fresh(); let d = null; if (data && data.code) d = data; else try { d = JSON.parse(localStorage.getItem(KEY)); } catch (e) { /* none */ }
  if (d) try { const x = E.unpack(d.code); s = x; last = Date.now(); const m = (last - d.wall) / 60000; if (m > 0) leave(m); } catch (e) { fresh(); }
  draw(); setInterval(tick, 1000); setInterval(save, 10000);
}
const hot = window.claude && window.claude.hot;
if (hot && hot.snapshot) hot.snapshot(() => ({ code: E.pack(s), wall: last }));
if (hot && hot.ready) hot.ready(begin); else begin(hot && hot.data);
}
