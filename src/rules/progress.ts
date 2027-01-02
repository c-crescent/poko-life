/* What lasts between boards. Each zone is separate: its own dex, hearts and limited number of boards. Plain JSON, like a board. */
import { D, type SpeciesName, type Zone } from './data';
import * as E from './engine';

export const MAX_HEARTS = 3;
/* `result` is who lived on the board when it was finished, and the only thing hearts are counted from. `play` is a game in
   progress. `fresh` is a finished replay, waiting for the player to choose between it and the result it would replace. */
export interface Slot { result: SpeciesName[] | null; play: E.State | null; fresh: SpeciesName[] | null }
export interface ZoneProgress { slots: Slot[]; met: SpeciesName[] }
export type Progress = Record<Zone, ZoneProgress>;

export const ZONES = Object.keys(D.ZONES) as Zone[];
export const create = () => Object.fromEntries(ZONES.map(z => [z, { slots: Array.from({ length: D.ZONES[z].boards }, () => ({ result: null, play: null, fresh: null })), met: [] }])) as unknown as Progress;
/* The zone's own dex, in the order its habitats list them. */
export const dex = (z: Zone) => [...new Set(D.ZONES[z].habitats.flatMap(h => D.HABITATS[h].attracts.map(a => a[0])))];
/* One heart for each board it lives on, up to three. `as` counts one board as if it had a different result. */
export const hearts = (p: ZoneProgress, n: SpeciesName, as?: { slot: number; result: SpeciesName[] }) =>
  Math.min(MAX_HEARTS, p.slots.filter((s, i) => (as?.slot === i ? as.result : s.result)?.includes(n)).length);
export const total = (z: Zone, p: ZoneProgress, as?: { slot: number; result: SpeciesName[] }) => dex(z).reduce((a, n) => a + hearts(p, n, as), 0);
export const most = (z: Zone) => dex(z).length * MAX_HEARTS;
export const played = (p: ZoneProgress) => p.slots.filter(s => s.result).length;

/* Carries on with a board, or deals a new one. A finished board can be dealt again as often as the player likes. */
export function open(z: Zone, p: ZoneProgress, slot: number, seed: number) { return (p.slots[slot].play ??= E.create(seed, z)); }
/* Everyone on the board joins the dex for good. A first result counts at once, a replay waits for `choose`. Returns who was new. */
export function finish(p: ZoneProgress, slot: number): SpeciesName[] {
  const s = p.slots[slot];
  if (!s.play) return [];
  const here = E.residents(s.play), met = here.filter(n => !p.met.includes(n));
  p.met.push(...met); s.play = null;
  if (s.result) s.fresh = here; else s.result = here;
  return met;
}
/* Each board holds one result, so a replay can take its place but never adds to it. */
export function choose(p: ZoneProgress, slot: number, replay: boolean) { const s = p.slots[slot]; if (replay && s.fresh) s.result = s.fresh; s.fresh = null; }
