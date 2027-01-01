/* The zones, and the board being played: selection, undo and saves. Nothing here runs on a timer. The rules stay in src/rules. */
import type { SpeciesName, Skill, Zone } from './rules/data';
import * as E from './rules/engine';
import * as P from './rules/progress';
import { PIECE_NAME } from './ui/art';
import type { Command, Invite, Piece, State } from './rules/engine';

const KEY = 'poko-life-zones-2', OLD = 'poko-life-zones-1';
/* A move waiting for the player to choose where it goes. */
export interface Aiming { by: SpeciesName | 'Ditto'; skill: Skill; first: number | null }
const seed = () => Math.floor(Math.random() * 4294967296);

/* What the last board brought, shown until the player moves on. */
export interface Ending { here: SpeciesName[]; met: SpeciesName[]; before: number; replay: boolean }

class Game {
  p = $state<P.Progress>(P.create());
  /* The board on screen. None means the map is showing. */
  at = $state<{ zone: Zone; slot: number } | null>(null);
  /* The zone the map has open. */
  spot = $state<Zone>('pallet');
  /* Met before, but living in a zone that isn't built yet. They join its dex when it is. */
  waiting: SpeciesName[] = [];
  ending = $state<Ending | null>(null);
  slot = $state(0);
  chosen = $state<SpeciesName | null>(null);
  near = $state(-1);
  /* The square chosen for a piece that needs a second tap. */
  first = $state(-1);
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
  /* Where that second tap can go. */
  seconds = $derived(this.s && this.first >= 0 ? E.seconds(this.s, this.s.hand[this.slot], this.first) : []);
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
  clear() { this.chosen = this.aiming = this.looking = null; this.near = this.first = -1; this.copying = false; this.slot = Math.max(0, Math.min(this.slot, (this.s?.hand.length ?? 1) - 1)); }

  hold(slot: number) { this.slot = slot; this.first = -1; }

  /* One tap on the board: aim a move, place the held piece, or look at who lives there. */
  tap(at: number) {
    if (!this.s) return;
    const a = this.aiming, c = this.s.cells[at];
    if (a) {
      if (E.MOVES[a.skill].aim === 2 && a.first === null) { if (E.loose(this.s, at)) a.first = at; else this.say('Choose a loose piece first.'); return; }
      this.act({ type: 'move', by: a.by, skill: a.skill, slot: this.slot, ...(a.first === null ? { at } : { at: a.first, to: at }) });
      return;
    }
    const piece = this.s.hand[this.slot], first = this.first, place = (at: number, to?: number) => this.act({ type: 'place', slot: this.slot, at, to });
    if (first >= 0) {
      if (this.seconds.includes(at)) { place(first, at); return; }
      if (at === first && piece !== 'log') { place(at); return; }
      this.first = -1;
      if (at === first) return;
    }
    const covers = c.piece && c.piece !== 'sand';
    if (E.fits(this.s, piece, at) && !covers) {
      const more = E.seconds(this.s, piece, at);
      this.looking = this.chosen = null;
      if (piece === 'log' && more.length === 1) place(at, more[0]); else if (more.length) this.first = at; else place(at);
      return;
    }
    const was = this.chosen;
    this.chosen = null;
    if (c.of) { this.looking = this.looking === c.of ? null : c.of; return; }
    // A loose piece shows who would come to it. Tapping again goes on to the next.
    this.near = at;
    const can = this.invites.filter(v => v.cells.includes(at)), v = can[(can.findIndex(v => v.who === was) + 1) % can.length];
    if (E.fits(this.s, piece, at)) this.first = at;
    if (v) this.chosen = v.who; else if (this.first < 0) this.say(c.piece! in E.TILES ? `${PIECE_NAME[c.piece!]}. ${E.TILES[c.piece as keyof typeof E.TILES]}.` : 'That square is taken. Choose an empty one.');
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
    this.spot = zone; this.at = { zone, slot }; this.last = null; this.ending = null; this.slot = 0; this.clear(); this.save(); scrollTo(0, 0);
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

  private settle(met: SpeciesName[]) {
    for (const n of met) { const z = P.ZONES.find(z => P.dex(z).includes(n)); if (!z) this.waiting.push(n); else if (!this.p[z].met.includes(n)) this.p[z].met.push(n); }
  }
  private load() {
    try {
      const read = (k: string) => JSON.parse(localStorage.getItem(k) ?? 'null'), d = read(KEY);
      if (d?.v !== 1) {
        // The three zones before these: everyone met is kept, hearts start again.
        const old = read(OLD);
        if (old?.v === 1) this.settle((Object.values(old.p) as P.ZoneProgress[]).flatMap(z => z.met));
        return;
      }
      Object.assign(this.p, d.p);
      this.settle(d.waiting ?? []);
      if (P.ZONES.includes(d.spot)) this.spot = d.spot;
      // A replay that was finished but never chosen: the better one is kept.
      for (const z of P.ZONES) this.p[z].slots.forEach((s, i) => { if (s.fresh) P.choose(this.p[z], i, P.total(z, this.p[z], { slot: i, result: s.fresh }) > P.total(z, this.p[z])); });
      if (d.at && this.p[d.at.zone as Zone]?.slots[d.at.slot]?.play) this.at = d.at;
    } catch { /* Blocked or unreadable, so this is a new game. */ }
  }
  save() { try { localStorage.setItem(KEY, JSON.stringify({ v: 1, p: this.p, at: this.at, spot: this.spot, waiting: this.waiting })); } catch { /* It still plays, it just isn't kept. */ } }
}
export const game = new Game();
