/* The zones, and the board being played: selection, undo and saves. Nothing here runs on a timer. The rules stay in src/rules. */
import type { SpeciesName, Skill, Zone } from './rules/data';
import * as E from './rules/engine';
import * as P from './rules/progress';
import type { Command, Invite, Piece, State } from './rules/engine';

const KEY = 'poko-life-zones-1';
/* A move waiting for the player to choose where it goes. */
export interface Aiming { by: SpeciesName | 'Ditto'; skill: Skill; first: number | null }
const seed = () => Math.floor(Math.random() * 4294967296);

/* What the last board brought, shown until the player moves on. */
export interface Ending { here: SpeciesName[]; met: SpeciesName[]; before: number; replay: boolean }

class Game {
  p = $state<P.Progress>(P.create());
  /* The board on screen. None means the map is showing. */
  at = $state<{ zone: Zone; slot: number } | null>(null);
  ending = $state<Ending | null>(null);
  slot = $state(0);
  chosen = $state<SpeciesName | null>(null);
  near = $state(-1);
  aiming = $state<Aiming | null>(null);
  copying = $state(false);
  looking = $state<SpeciesName | null>(null);
  note = $state('');
  noteId = $state(0);
  private last = $state.raw<State | null>(null);
  private timer = 0;

  zone = $derived(this.at ? this.p[this.at.zone] : null);
  s = $derived(this.at ? this.p[this.at.zone].slots[this.at.slot].play : null);
  invites = $derived.by(() => {
    if (!this.s) return [];
    const need = (v: Invite) => (this.counts(v.who) ? 1 : 0);
    return E.invites(this.s, this.near).sort((a, b) => need(b) - need(a) || b.cells.length - a.cells.length);
  });
  invite = $derived<Invite | null>(this.invites.find(v => v.who === this.chosen) ?? null);
  full = $derived(!!this.s && E.over(this.s));
  canUndo = $derived(!!this.last);

  constructor() { this.load(); }
  /* Hearts from the zone's other boards, so a replay isn't counted on top of the result it would replace. */
  elsewhere(n: SpeciesName) { return this.at ? P.hearts(this.p[this.at.zone], n, { slot: this.at.slot, result: [] }) : 0; }
  counts(n: SpeciesName) { return this.elsewhere(n) < P.MAX_HEARTS; }
  say(text: string) { this.note = text; this.noteId++; clearTimeout(this.timer); this.timer = window.setTimeout(() => (this.note = ''), 3500); }
  act(c: Command) {
    if (!this.s) return false;
    const before = $state.snapshot(this.s) as State, problem = E.act(this.s, c);
    if (problem) { this.say(problem); return false; }
    this.last = before;
    this.clear();
    this.save();
    return true;
  }
  /* One step back, for slips. */
  undo() {
    if (!this.last || !this.at) return;
    this.p[this.at.zone].slots[this.at.slot].play = this.last; this.last = null; this.clear(); this.save();
  }
  clear() { this.chosen = this.aiming = this.looking = null; this.near = -1; this.copying = false; this.slot = Math.max(0, Math.min(this.slot, (this.s?.hand.length ?? 1) - 1)); }

  /* One tap on the board: aim a move, place the held piece, or look at who lives there. */
  tap(at: number) {
    if (!this.s) return;
    const a = this.aiming, c = this.s.cells[at];
    if (a) {
      if (E.MOVES[a.skill].aim === 2 && a.first === null) { if (E.loose(this.s, at)) a.first = at; else this.say('Choose a loose piece first.'); return; }
      this.act({ type: 'move', by: a.by, skill: a.skill, slot: this.slot, ...(a.first === null ? { at } : { at: a.first, to: at }) });
      return;
    }
    if (!c.piece) { this.looking = null; this.act({ type: 'place', slot: this.slot, at }); return; }
    const was = this.chosen;
    this.chosen = null;
    if (c.of) { this.looking = this.looking === c.of ? null : c.of; return; }
    // A loose piece shows who would come to it. Tapping again goes on to the next.
    this.near = at;
    const can = this.invites.filter(v => v.cells.includes(at)), v = can[(can.findIndex(v => v.who === was) + 1) % can.length];
    if (v) this.chosen = v.who; else this.say('That piece is taken. Choose an empty square.');
  }
  welcome(v: Invite) { if (this.act({ type: 'invite', hab: v.hab, who: v.who, cells: [...v.cells] })) this.looking = v.who; }
  use(by: SpeciesName | 'Ditto', skill: Skill) {
    this.clear();
    if (E.MOVES[skill].aim || E.MOVES[skill].pick) this.aiming = { by, skill, first: null };
    else this.act({ type: 'move', by, skill });
  }
  pick(piece: Piece) { const a = this.aiming; if (a) this.act({ type: 'move', by: a.by, skill: a.skill, piece }); }

  /* ---------- going between boards ---------- */
  open(zone: Zone, slot: number) {
    P.open(zone, this.p[zone], slot, seed());
    this.at = { zone, slot }; this.last = null; this.ending = null; this.slot = 0; this.clear(); this.save(); scrollTo(0, 0);
  }
  leave() { this.clear(); this.at = this.ending = this.last = null; this.save(); scrollTo(0, 0); }
  finish() {
    if (!this.at || !this.s) return;
    const { zone, slot } = this.at, p = this.p[zone], here = E.residents(this.s), before = P.total(zone, p);
    this.clear(); this.last = null;
    const met = P.finish(p, slot);
    this.ending = { here, met, before, replay: !!p.slots[slot].fresh };
    this.save();
  }
  /* After a replay: keep the new result, or the one from before. */
  keep(replay: boolean) { if (this.at) P.choose(this.p[this.at.zone], this.at.slot, replay); this.leave(); }

  private load() {
    try {
      const d = JSON.parse(localStorage.getItem(KEY) ?? 'null');
      if (d?.v !== 1) return;
      this.p = d.p;
      // A replay that was finished but never chosen: the better one is kept.
      for (const z of P.ZONES) this.p[z].slots.forEach((s, i) => { if (s.fresh) P.choose(this.p[z], i, P.total(z, this.p[z], { slot: i, result: s.fresh }) > P.total(z, this.p[z])); });
      if (d.at && this.p[d.at.zone as Zone]?.slots[d.at.slot]?.play) this.at = d.at;
    } catch { /* Blocked or unreadable, so this is a new game. */ }
  }
  save() { try { localStorage.setItem(KEY, JSON.stringify({ v: 1, p: this.p, at: this.at })); } catch { /* It still plays, it just isn't kept. */ } }
}
export const game = new Game();
