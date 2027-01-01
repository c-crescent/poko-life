/* Automatic players, used to set the board limits and to prove that boards can always be finished. */
import { D, type HabitatName, type Piece, type SpeciesName, type Zone } from './data';
import * as E from './engine';
import * as P from './progress';

/* Random numbers for the players' own choices, apart from the board's. */
const dice = (r: number) => () => (r = (r * 48271) % 2147483647) / 2147483647;

/* Puts pieces near others of any kind and takes the first invitation, preferring someone who still wants a heart. */
export function casual(s: E.State, have: (n: SpeciesName) => number, rnd: () => number) {
  while (!E.over(s)) {
    const free = s.cells.flatMap((c, i) => (c.piece ? [] : [i])), slot = Math.floor(rnd() * s.hand.length), piece = s.hand[slot];
    const beside = (i: number) => E.SIDES[i].filter(j => E.loose(s, j)).length + E.SIDES[i].filter(j => E.loose(s, j) && s.cells[j].piece === piece).length * 0.5 + rnd();
    E.act(s, { type: 'place', slot, at: free.reduce((a, i) => (beside(i) > beside(a) ? i : a)) });
    const v = E.invites(s).find(v => have(v.who) < P.MAX_HEARTS);
    if (v) E.act(s, { type: 'invite', hab: v.hab, who: v.who, cells: v.cells });
  }
}

/* Plans ahead: gives each resident it wants its own run of squares along a path through the board, and fills several at once. */
interface Site { who: SpeciesName; hab: HabitatName; cells: number[] }
export function planner(s: E.State, have: (n: SpeciesName) => number, rnd: () => number, open = 4) {
  const side = E.B.SIDE, path = Array.from({ length: side ** 2 }, (_, i) => { const y = Math.floor(i / side), x = i % side; return y * side + (y % 2 ? side - 1 - x : x); });
  const sites: Site[] = [];
  const tierOf = (hab: HabitatName, who: SpeciesName) => D.HABITATS[hab].attracts.find(a => a[0] === who)!;
  const missing = (w: Site, n = E.needs(s, w.hab, w.who, tierOf(w.hab, w.who)[1])) => { const m = { ...n }; for (const i of w.cells) { const q = s.cells[i].piece; if (q) m[q] = (m[q] ?? 0) - 1; } return m; };
  const size = (hab: HabitatName, who: SpeciesName) => Object.values(E.needs(s, hab, who, tierOf(hab, who)[1])).reduce((a, b) => a + b, 0);
  const offers = D.ZONES[s.zone].habitats.flatMap(hab => D.HABITATS[hab].attracts.map(a => ({ hab, who: a[0] })));
  const taken = () => new Set(sites.flatMap(w => w.cells));
  /* A new run that can use this piece, for whoever needs hearts most. */
  const start = (piece: Piece | null) => {
    const used = taken(); let best: Site | null = null, top = -Infinity;
    for (const o of offers) {
      const need = P.MAX_HEARTS - have(o.who);
      if (need <= 0 || o.who in s.mons || sites.some(w => w.who === o.who)) continue;
      const n = size(o.hab, o.who), want = E.needs(s, o.hab, o.who, tierOf(o.hab, o.who)[1]);
      if (piece && !want[piece]) continue;
      for (let i = 0; i + n <= path.length; i++) {
        const cells = path.slice(i, i + n);
        if (cells.some(c => used.has(c) || s.cells[c].of)) continue;
        const m = missing({ ...o, cells }, want), wrong = Object.values(m).some(v => v! < 0);
        if (wrong) continue;
        const gap = i > 0 && !used.has(path[i - 1]) && !s.cells[path[i - 1]].of ? 1 : 0, filled = cells.filter(c => s.cells[c].piece).length;
        const v = need * 2 + filled * 1.5 - gap * 2 - n * 0.3 + rnd();
        if (v > top) { top = v; best = { ...o, cells }; }
      }
    }
    if (best) sites.push(best);
    return best;
  };
  const settle = () => { for (const w of [...sites]) if (w.cells.every(i => s.cells[i].piece) && !E.act(s, { type: 'invite', hab: w.hab, who: w.who, cells: w.cells })) sites.splice(sites.indexOf(w), 1);
    else if (E.residents(s).includes(w.who)) sites.splice(sites.indexOf(w), 1); };
  for (;;) {
    settle();
    if (E.over(s)) break;
    let move: { slot: number; at: number } | null = null;
    for (let round = 0; round < 2 && !move; round++) {
      for (const w of sites) { const m = missing(w), slot = s.hand.findIndex(q => (m[q] ?? 0) > 0), at = w.cells.find(i => !s.cells[i].piece); if (slot >= 0 && at !== undefined) { move = { slot, at }; break; } }
      if (!move && sites.length < open) for (const q of s.hand) if (start(q)) break;
    }
    if (!move) { // Nothing fits: drop a piece outside the plans, or spoil the emptiest one.
      const used = taken(), free = [...path].reverse().filter(i => !s.cells[i].piece), at = free.find(i => !used.has(i)) ?? free[0];
      move = { slot: 0, at }; const hit = sites.findIndex(w => w.cells.includes(at)); if (hit >= 0) sites.splice(hit, 1);
    }
    E.act(s, { type: 'place', ...move });
  }
  // Take whoever the leftovers still bring.
  for (let v; (v = E.invites(s).find(v => have(v.who) < P.MAX_HEARTS)); ) E.act(s, { type: 'invite', hab: v.hab, who: v.who, cells: v.cells });
}
/* Every board of a zone once, then some replays, keeping whichever result leaves the zone with more hearts. */
export function play(seed: number, zone: Zone, how: 'casual' | 'planner', replays = 0) {
  const p = P.create()[zone], rnd = dice(seed * 7919 + 1), N = p.slots.length, after: number[] = [];
  for (let i = 0; i < N + replays; i++) {
    const slot = i % N, s = P.open(zone, p, slot, seed * 1000 + i), have = (n: SpeciesName) => P.hearts(p, n, { slot, result: [] });
    if (how === 'casual') casual(s, have, rnd); else planner(s, have, rnd);
    P.finish(p, slot);
    const fresh = p.slots[slot].fresh;
    if (fresh) P.choose(p, slot, P.total(zone, p, { slot, result: fresh }) >= P.total(zone, p));
    after.push(P.total(zone, p));
  }
  return { first: after[N - 1], hearts: P.total(zone, p), met: p.met.length, most: P.most(zone), after, p };
}
