/* Automatic players, used to set the star scores and to prove a board can always be finished. */
import { act, create, empty, invites, loose, over, ready, residents, score, type Invite, type State } from './engine';
import { D, type SpeciesName } from './data';

const copy = (s: State) => structuredClone(s);
/* How promising a board looks: hearts now, plus the best waiting invitations. */
const worth = (s: State) => score(s) + invites(s).slice(0, 2).reduce((a, v) => a + v.hearts * 0.7, 0) + empty(s) * 0.3;

/* Puts pieces anywhere and takes the first invitation. */
export function careless(s: State, rnd: () => number) {
  while (!over(s)) {
    const free = s.cells.flatMap((c, i) => (c.piece ? [] : [i]));
    act(s, { type: 'place', slot: 0, at: free[Math.floor(rnd() * free.length)] });
    const v = invites(s)[0]; if (v) act(s, { type: 'invite', hab: v.hab, who: v.who });
  }
}
/* Looks one step ahead, waits for good invitations and uses simple moves. */
export function careful(s: State) {
  // Someone new is worth a heart, as it is to a player filling the notebook.
  const value = (v: Invite) => v.hearts + (s.met.includes(v.who) ? 0 : 1);
  const invite = (least: number) => { const v = invites(s).sort((a, b) => value(b) - value(a))[0]; return !!v && value(v) >= least && !act(s, { type: 'invite', hab: v.hab, who: v.who }); };
  for (;;) {
    while (invite(empty(s) > 6 ? 4 : 1));
    const builder = ready(s).find(n => D.SPECIES[n].skill === 'build');
    if (builder) { const at = s.cells.findIndex((c, i) => c.of && s.mons[c.of]!.at !== i); if (at >= 0) act(s, { type: 'move', by: builder, skill: 'build', at }); }
    for (const n of ready(s)) {
      const skill = D.SPECIES[n].skill; if (!['grow', 'water', 'demolish'].includes(skill)) continue;
      let best = worth(s) + 0.5, aim = -1;
      for (let i = 0; i < s.cells.length; i++) if (loose(s, i)) { const t = copy(s); if (!act(t, { type: 'move', by: n, skill, at: i }) && worth(t) > best) { best = worth(t); aim = i; } }
      if (aim >= 0) act(s, { type: 'move', by: n, skill, at: aim });
    }
    while (invite(empty(s) > 6 ? 4 : 1));
    if (over(s)) return;
    let best = -1, move = { slot: 0, at: s.cells.findIndex(c => !c.piece) };
    for (let slot = 0; slot < s.hand.length; slot++) if (s.hand.indexOf(s.hand[slot]) === slot) for (let at = 0; at < s.cells.length; at++) if (!s.cells[at].piece) {
      const t = copy(s); act(t, { type: 'place', slot, at }); const w = worth(t); if (w > best) { best = w; move = { slot, at }; } }
    act(s, { type: 'place', ...move });
  }
}
export function play(seed: number, how: 'careless' | 'careful', met: SpeciesName[] = []) {
  const s = create(seed, met); let r = seed * 7919 + 1;
  if (how === 'careful') careful(s); else careless(s, () => (r = (r * 48271) % 2147483647) / 2147483647);
  return { score: score(s), residents: residents(s).length, turns: s.turn, met: s.met, state: s };
}
