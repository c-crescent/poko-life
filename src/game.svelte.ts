/* The board being played: selection, undo and saves. Nothing here runs on a timer. The rules stay in src/rules. */
import type { SpeciesName, Skill } from './rules/data';
import * as E from './rules/engine';
import type { Command, Invite, Piece, State } from './rules/engine';

const KEY = 'poko-life-board-1';
/* A move waiting for the player to choose where it goes. */
export interface Aiming { by: SpeciesName | 'Ditto'; skill: Skill; first: number | null }
const seed = () => Math.floor(Math.random() * 4294967296);

class Game {
  s = $state<State>(E.create(seed()));
  slot = $state(0);
  chosen = $state<SpeciesName | null>(null);
  aiming = $state<Aiming | null>(null);
  copying = $state(false);
  looking = $state<SpeciesName | null>(null);
  finished = $state(false);
  best = $state(0);
  boards = $state(0);
  note = $state('');
  noteId = $state(0);
  private past = $state.raw<State[]>([]);
  private timer = 0;

  invites = $derived(E.invites(this.s));
  invite = $derived<Invite | null>(this.invites.find(v => v.who === this.chosen) ?? null);
  score = $derived(E.score(this.s));
  full = $derived(E.over(this.s));
  canUndo = $derived(this.past.length > 0);

  constructor() { this.load(); }
  say(text: string) { this.note = text; this.noteId++; clearTimeout(this.timer); this.timer = window.setTimeout(() => (this.note = ''), 3500); }
  act(c: Command) {
    const before = $state.snapshot(this.s) as State, problem = E.act(this.s, c);
    if (problem) { this.say(problem); return false; }
    this.past = [...this.past.slice(-29), before];
    this.chosen = this.aiming = null; this.copying = false;
    this.slot = Math.min(this.slot, this.s.hand.length - 1);
    this.save();
    return true;
  }
  undo() {
    const s = this.past.at(-1);
    if (!s) return;
    this.past = this.past.slice(0, -1); this.s = s; this.clear(); this.save();
  }
  clear() { this.chosen = this.aiming = this.looking = null; this.copying = false; this.slot = Math.min(this.slot, this.s.hand.length - 1); }

  /* One tap on the board: aim a move, place the held piece, or look at who lives there. */
  tap(at: number) {
    const a = this.aiming, c = this.s.cells[at];
    if (a) {
      if (E.MOVES[a.skill].aim === 2 && a.first === null) { if (E.loose(this.s, at)) a.first = at; else this.say('Choose a loose piece first.'); return; }
      this.act({ type: 'move', by: a.by, skill: a.skill, slot: this.slot, ...(a.first === null ? { at } : { at: a.first, to: at }) });
      return;
    }
    if (!c.piece) { this.looking = null; this.act({ type: 'place', slot: this.slot, at }); return; }
    this.chosen = null;
    if (c.of) { this.looking = this.looking === c.of ? null : c.of; return; }
    // A loose piece shows who would come to it, if anyone.
    const v = this.invites.find(v => v.cells.includes(at));
    if (v) this.chosen = v.who; else this.say('That piece is taken. Choose an empty square.');
  }
  welcome(v: Invite) { if (this.act({ type: 'invite', hab: v.hab, who: v.who })) this.looking = v.who; }
  use(by: SpeciesName | 'Ditto', skill: Skill) {
    this.clear();
    if (E.MOVES[skill].aim || E.MOVES[skill].pick) this.aiming = { by, skill, first: null };
    else this.act({ type: 'move', by, skill });
  }
  pick(piece: Piece) { const a = this.aiming; if (a) this.act({ type: 'move', by: a.by, skill: a.skill, piece }); }

  finish() { this.clear(); this.finished = true; this.boards++; this.best = Math.max(this.best, this.score); this.past = []; this.save(); }
  fresh() { this.s = E.create(seed(), this.s.met); this.finished = false; this.past = []; this.slot = 0; this.clear(); this.save(); }

  private load() {
    try {
      const d = JSON.parse(localStorage.getItem(KEY) ?? 'null');
      if (d?.s?.v !== 1) return;
      this.s = d.s; this.best = d.best; this.boards = d.boards; this.finished = d.finished;
    } catch { /* Blocked or unreadable, so this is a new game. */ }
  }
  save() { try { localStorage.setItem(KEY, JSON.stringify({ s: this.s, best: this.best, boards: this.boards, finished: this.finished })); } catch { /* It still plays, it just isn't kept. */ } }
}
export const game = new Game();
