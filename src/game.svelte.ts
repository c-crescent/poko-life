/* The one running game: real time in, commands in, saves out. The rules stay in src/rules. */
import { D, type HabitatName, type Res, type SpeciesName, type Zone } from './rules/data';
import * as E from './rules/engine';
import type { Command, Project, State, Task, Worker } from './rules/engine';
import { RES_NAME, ZONES } from './ui/art';

const KEY = 'habitat-prototype-1'; // Changing this name would lose every save.
export type Panel = 'zone' | 'workers' | 'plans' | 'stores' | 'more';
export interface Arrival { name: SpeciesName; hab: string; plans: HabitatName[]; group: string | null }
export interface Report { minutes: number; visitors: number; got: [Res, number][] }

const seed = () => Math.floor(Math.random() * 4294967296);

class Game {
  s = $state<State>(E.create(seed()));
  zone = $state<Zone>('meadow');
  panel = $state<Panel>('zone');
  view = $state<'plots' | 'projects'>('plots');
  arrival = $state<Arrival | null>(null);
  report = $state<Report | null>(null);
  note = $state('');
  noteId = $state(0);
  /* Goes up when a different game is loaded, so the zone screen starts afresh instead of animating the change. */
  epoch = $state(0);
  /* Open in another tab. Only one tab may play, or they would overwrite each other's save. */
  elsewhere = $state(false);
  private playing = false;
  private last = Date.now();
  private noteTimer = 0;

  waiting = $derived(this.s.homes.filter(h => h.type === 'hab').filter(h => h.visitor));
  gifts = $derived(E.keys(this.s.mons).filter(n => this.s.mons[n].gift));
  idle = $derived(E.workers(this.s).filter(w => !E.taskOf(this.s, w)));

  say(text: string) {
    this.note = text; this.noteId++;
    clearTimeout(this.noteTimer);
    this.noteTimer = window.setTimeout(() => (this.note = ''), 6000);
  }
  /* Returns true when the command worked. Otherwise the reason is shown. */
  act(c: Command) {
    const problem = E.act(this.s, c);
    if (problem) this.say(problem);
    this.save();
    return !problem;
  }
  /* Starts a project. It needs a worker, so an idle Ditto goes to it at once. */
  begin(c: Command) {
    if (!this.act(c)) return false;
    const p = this.s.projects[this.s.projects.length - 1], task: Task = { job: 'project', id: p.id };
    const ditto = !this.s.ditto.task && !E.taskProblem(this.s, 'Ditto', task) && this.assign('Ditto', task);
    if (this.view !== 'projects') this.say(ditto ? `${projectName(p)} started. Ditto is on it.` : `${projectName(p)} needs a worker. Send one from Projects.`);
    return true;
  }
  assign(who: Worker, task: Task | null) { return this.act({ type: 'assign', who, task }); }
  greet(id: number) {
    const h = this.s.homes.find(h => h.id === id);
    if (h?.type !== 'hab' || !h.visitor) return;
    const name = h.visitor, plans = this.s.plans.length, groups = this.s.groups.length;
    if (!this.act({ type: 'greet', home: id })) return;
    this.zone = h.zone;
    this.arrival = { name, hab: h.hab, plans: this.s.plans.slice(plans), group: this.s.groups[groups] ?? null };
  }
  greetNext() { const h = this.waiting.find(h => h.zone === this.zone) ?? this.waiting[0]; if (h) this.greet(h.id); }
  giftsIn(z: Zone) { return this.gifts.filter(n => E.home(this.s, this.s.mons[n].home)?.zone === z); }
  /* All at once. One that doesn't fit in storage stays, and the rest are still taken. */
  collectGifts(z: Zone) { for (const who of this.giftsIn(z)) this.act({ type: 'gift', who }); }
  show(z: Zone) { if (this.s.zones[z]) this.zone = z; }
  step(by: number) { const open = ZONES.filter(z => this.s.zones[z]), z = open[open.indexOf(this.zone) + by]; if (z) this.zone = z; }

  /* ---------- time ---------- */
  leave(minutes: number) {
    // Long absences take many small steps, so they run on a plain copy.
    const s = $state.snapshot(this.s) as State, before = { ...s.res }, had = this.waiting.length;
    E.away(s, minutes);
    this.s = s;
    if (minutes < 4) return;
    const got = E.keys(before).map((r): [Res, number] => [r, Math.floor(s.res[r] - before[r])]).filter(x => x[1] >= 1);
    this.report = { minutes, visitors: this.waiting.length - had, got };
  }
  skip(minutes: number, away: boolean) { if (away) this.leave(minutes); else E.play(this.s, minutes); this.save(); }
  /* Playing means the page is visible. Any gap over a minute (hidden, closed or asleep) counts as away. */
  private catchUp() {
    const now = Date.now(), m = Math.max(0, (now - this.last) / 60000);
    this.last = now;
    if (m > 1) this.leave(m); else E.play(this.s, m * this.s.speed);
  }
  start() {
    setInterval(() => { if (this.playing && !document.hidden) this.catchUp(); }, 1000);
    setInterval(() => this.save(), 10000);
    document.addEventListener('visibilitychange', () => {
      if (!this.playing) return;
      if (document.hidden) { this.catchUp(); this.save(); }
      else { const m = Math.max(0, (Date.now() - this.last) / 60000); this.last = Date.now(); this.leave(m); }
    });
    addEventListener('pagehide', () => this.save());
    this.claim(false);
    if (matchMedia('(display-mode: standalone)').matches) navigator.storage?.persist?.();
  }
  claim(steal: boolean) {
    if (!navigator.locks) return this.load();
    navigator.locks.request('poko-life', steal ? { steal } : { ifAvailable: true }, lock => {
      this.elsewhere = !lock;
      if (!lock) return;
      this.load();
      return new Promise(() => {}); // Held until this tab closes or another takes over.
    }).catch(() => { this.playing = false; this.elsewhere = true; });
  }

  /* ---------- saves ---------- */
  private load() {
    let raw: string | null = null;
    try { raw = localStorage.getItem(KEY); } catch { this.say('This browser is blocking saves. Copy your save code before you leave.'); }
    this.last = Date.now();
    if (raw) try {
      const d = JSON.parse(raw);
      this.s = E.unpack(d.code);
      const m = (this.last - d.wall) / 60000;
      if (m > 0) this.leave(m);
    } catch {
      localStorage.setItem(KEY + '-unreadable', raw);
      this.say('Your save could not be read, so this is a new game. The old save was kept aside in this browser.');
    }
    this.playing = true;
    this.save();
  }
  save() {
    if (!this.playing) return;
    try { localStorage.setItem(KEY, JSON.stringify({ code: E.pack(this.s), wall: this.last })); } catch { /* Blocked or full. load() has already said so. */ }
  }
  code() { return E.pack(this.s); }
  loadCode(code: string) {
    try { this.s = E.unpack(code); } catch { this.say('That is not a save code from this game.'); return false; }
    this.reset(); this.say('Save loaded.'); return true;
  }
  fresh() { this.s = E.create(seed()); this.reset(); this.say('New game started.'); }
  private reset() { this.view = 'plots'; this.epoch++; this.zone = 'meadow'; this.arrival = null; this.report = null; this.last = Date.now(); this.save(); }
}
export const game = new Game();

/* ---------- wording shared by several screens ---------- */
export const zoneName = (z: Zone) => D.ZONES[z].name;
export function projectName(p: Project) {
  switch (p.kind) {
    case 'habitat': return p.hab;
    case 'house': return 'House';
    case 'upgrade': return `House for ${p.to}`;
    case 'path': return `Path to the ${zoneName(p.zone)}`;
    case 'terra': return p.name;
    case 'demolish': return 'Demolish house';
    case 'move': return `Move house to the ${zoneName(p.to)}`;
    case 'decor': return p.name;
  }
}
export const taskKey = (k: Task | null) => (k ? [k.job, 'id' in k ? k.id : '', 'res' in k ? k.res : '', 'zone' in k ? k.zone : '', 'fire' in k && k.fire ? 'fire' : ''].join('|') : '');
/* Gathering is faster where the land favours the resource. */
export const taskNote = (s: State, k: Task) => (k.job === 'gather' && E.gatherRate(s, k.zone, k.res) > D.RATE.gather ? 'favoured' : undefined);
export function taskName(s: State, k: Task | null) {
  if (!k) return 'Idle';
  switch (k.job) {
    case 'project': { const p = s.projects.find(p => p.id === k.id); return p ? (k.fire ? 'Make fire: ' : 'Work on: ') + projectName(p) + (p.kind === 'terra' ? `, ${zoneName(p.zone)}` : '') : 'Idle'; }
    case 'gather': return `${RES_NAME[k.res]}, ${zoneName(k.zone)}`;
    case 'craft': return `Craft ${k.res}`;
    case 'fire': return `Cook ${D.MEALS[k.res].toLowerCase()}`;
    case 'grow': return 'Grow crops';
    case 'water': return 'Water crops';
    case 'scout': return 'Scout for Star Pieces';
  }
}
