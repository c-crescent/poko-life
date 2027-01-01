/* The rules. No page, no clock, no Math.random. Plain JSON in, commands in.
   act(state, command) returns null or a message saying why not. */
import { D, type HabitatName, type LandWord, type Skill, type SpeciesName, type Tier } from './data';

export const PIECES = ['grass', 'flower', 'water', 'tree', 'rock'] as const;
export type Piece = (typeof PIECES)[number];
type Count = Partial<Record<Piece, number>>;

/* ---------- numbers and layouts: tune the game here ---------- */
export const B = {
  SIDE: 6, HAND: 3, START_PIECES: 4, PER_BAG: 3, PERIOD: 5, MAX_HEARTS: 5,
  /* Rarer residents want a bigger habitat: this many extra of its main piece. */
  EXTRA: { common: 0, rare: 1, very: 2 } as Record<Tier, number>,
  /* Ditto can copy one move to begin with, and once more after every few residents. */
  DITTO_EVERY: 4,
  STARS: [16, 24, 32],
  START: ['Tall Grass', 'Flower Bed', 'Sunny Garden', 'Quiet Clearing'] as HabitatName[],
};
/* What a habitat is made of. The pieces must touch along their edges, in any shape. The first one is the main piece. */
export const LAYOUT: Record<HabitatName, Count> = {
  'Tall Grass': { grass: 3 }, 'Flower Bed': { flower: 2, grass: 1 }, 'Sunny Garden': { flower: 1, grass: 1, water: 1 }, 'Quiet Clearing': { tree: 1, grass: 2 },
  'Pond': { water: 3 }, 'Reed Bed': { water: 1, grass: 2 }, 'Tide Pool': { water: 2, rock: 1 }, 'Misty Cove': { water: 1, tree: 1, rock: 1 },
  'Rocky Slope': { rock: 3 }, 'Cave': { rock: 2, tree: 1 }, 'Campfire': { tree: 2, rock: 1 }, 'Training Ground': { rock: 1, grass: 2 },
};
/* Which piece gives each kind of land. */
const GIVES: Record<LandWord, Piece> = { bright: 'flower', warm: 'flower', wet: 'water', cool: 'water', low: 'grass', high: 'tree', dark: 'tree', dry: 'rock' };
/* What a resident can do for you, once. `aim` is how many squares it needs. */
export const MOVES: Record<Skill, { name: string; text: string; aim: 0 | 1 | 2; pick?: boolean }> = {
  gather: { name: 'Forage', text: 'Swap your whole hand for new pieces', aim: 0 },
  scout: { name: 'Scout', text: 'Add a piece of your choice to your hand', aim: 0, pick: true },
  grow: { name: 'Grow', text: 'Turn a loose piece into flowers', aim: 1 },
  water: { name: 'Water', text: 'Turn a loose piece into water', aim: 1 },
  craft: { name: 'Copy', text: 'Turn a loose piece into the one you are holding', aim: 1 },
  terraform: { name: 'Dig', text: 'Swap a loose piece with another loose piece or an empty square', aim: 2 },
  demolish: { name: 'Smash', text: 'Clear away a loose piece', aim: 1 },
  build: { name: 'Build', text: 'Give a resident a house, so the rest of its habitat comes loose', aim: 1 },
  fire: { name: 'Campfire', text: 'Skip to the next part of the day', aim: 0 },
};

/* ---------- state ---------- */
/* `of` is the resident whose habitat the piece belongs to. A piece without one is loose. */
export interface Cell { piece: Piece | null; of: SpeciesName | null }
export interface Resident { at: number; hab: HabitatName; used: boolean }
export interface State {
  v: 1; rng: number; turn: number; skipped: number; cells: Cell[]; hand: Piece[]; bag: Piece[];
  mons: Partial<Record<SpeciesName, Resident>>; ditto: number;
  /* Everyone ever met, kept from board to board. It decides which habitats are known. */
  met: SpeciesName[]; fresh: SpeciesName[];
}
export interface Invite { hab: HabitatName; who: SpeciesName; cells: number[]; at: number; hearts: number }
export type Command =
  | { type: 'place'; slot: number; at: number }
  | { type: 'invite'; hab: HabitatName; who: SpeciesName }
  | { type: 'move'; by: SpeciesName | 'Ditto'; skill: Skill; at?: number; to?: number; slot?: number; piece?: Piece };

const names = (o: object) => Object.keys(o) as SpeciesName[];
export const residents = (s: State) => names(s.mons);
function rand(s: State) {
  let t = (s.rng = (s.rng + 0x6d2b79f5) | 0);
  t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
/* Pieces come from a shuffled bag with the same number of each, so no piece stays away for long. */
function draw(s: State): Piece {
  if (!s.bag.length) {
    s.bag = PIECES.flatMap(p => Array<Piece>(B.PER_BAG).fill(p));
    for (let i = s.bag.length - 1; i > 0; i--) { const j = Math.floor(rand(s) * (i + 1)); [s.bag[i], s.bag[j]] = [s.bag[j], s.bag[i]]; }
  }
  return s.bag.pop()!;
}
export function create(seed: number, met: SpeciesName[] = []): State {
  const s: State = { v: 1, rng: seed | 0, turn: 0, skipped: 0, cells: Array.from({ length: B.SIDE ** 2 }, () => ({ piece: null, of: null })), hand: [], bag: [], mons: {}, ditto: 1, met: [...met], fresh: [] };
  for (let i = 0; i < B.START_PIECES;) { const c = s.cells[Math.floor(rand(s) * s.cells.length)]; if (!c.piece) { c.piece = draw(s); i++; } }
  while (s.hand.length < B.HAND) s.hand.push(draw(s));
  return s;
}

/* ---------- looking at the board ---------- */
const at = (i: number) => [i % B.SIDE, Math.floor(i / B.SIDE)];
const near = (reach: (dx: number, dy: number) => boolean) => Array.from({ length: B.SIDE ** 2 }, (_, i) =>
  Array.from({ length: B.SIDE ** 2 }, (_, j) => j).filter(j => { const [x, y] = at(i), [u, v] = at(j); return i !== j && reach(Math.abs(x - u), Math.abs(y - v)); }));
const SIDES = near((x, y) => x + y === 1);
export const AROUND = near((x, y) => x < 2 && y < 2);

export const period = (s: State) => (Math.floor(s.turn / B.PERIOD) + s.skipped) % 3;
export const untilNext = (s: State) => B.PERIOD - (s.turn % B.PERIOD);
export const empty = (s: State) => s.cells.filter(c => !c.piece).length;
export const known = (met: SpeciesName[]) => [...B.START, ...D.MILESTONES.filter(([n, h]) => met.length >= n && !B.START.includes(h)).map(m => m[1])];
export const likes = (who: SpeciesName) => [...new Set(D.SPECIES[who].types.map(t => GIVES[D.LIKES[t]]))];
/* One heart for a home, and one for each liked piece around it. */
const heartsAt = (s: State, who: SpeciesName, i: number) => { const l = likes(who); return Math.min(B.MAX_HEARTS, 1 + AROUND[i].filter(j => s.cells[j].piece && l.includes(s.cells[j].piece!)).length); };
export const hearts = (s: State, who: SpeciesName) => heartsAt(s, who, s.mons[who]!.at);
export const score = (s: State) => residents(s).reduce((a, n) => a + hearts(s, n), 0);
export const stars = (s: State) => B.STARS.filter(n => score(s) >= n).length;

/* What this resident needs. Its lower stage being here makes the habitat one piece smaller, but never under the basic layout. */
export function needs(s: State, hab: HabitatName, who: SpeciesName, tier: Tier): Count {
  const out = { ...LAYOUT[hab] }, main = Object.keys(out)[0] as Piece, helped = D.SPECIES[who].from.some(f => f in s.mons);
  out[main] = out[main]! + Math.max(0, B.EXTRA[tier] - (helped ? 1 : 0));
  return out;
}
const keyOf = (c: Count) => PIECES.map(p => c[p] ?? 0).join('');
/* Every group of three to five loose, touching pieces, sorted by what it is made of. */
function groups(s: State) {
  const seen = new Set<string>(), out = new Map<string, number[][]>();
  const visit = (g: number[]) => {
    const id = g.join();
    if (seen.has(id)) return;
    seen.add(id);
    if (g.length > 2) { const c: Count = {}; for (const i of g) c[s.cells[i].piece!] = (c[s.cells[i].piece!] ?? 0) + 1; const k = keyOf(c); if (!out.has(k)) out.set(k, []); out.get(k)!.push(g); }
    if (g.length < 5) for (const i of g) for (const j of SIDES[i]) if (loose(s, j) && !g.includes(j)) visit([...g, j].sort((a, b) => a - b));
  };
  for (let i = 0; i < s.cells.length; i++) if (loose(s, i)) visit([i]);
  return out;
}
export const loose = (s: State, i: number) => !!s.cells[i]?.piece && !s.cells[i].of;

/* Everyone who would come right now, each with the spot where it would be happiest. */
export function invites(s: State): Invite[] {
  const found = groups(s), out: Invite[] = [], night = period(s) === 2;
  for (const hab of known(s.met)) for (const [who, tier, late] of D.HABITATS[hab].attracts) {
    if (who in s.mons || (late && !night)) continue;
    let best: Invite | null = null;
    for (const cells of found.get(keyOf(needs(s, hab, who, tier))) ?? []) for (const i of cells) { const h = heartsAt(s, who, i); if (!best || h > best.hearts) best = { hab, who, cells, at: i, hearts: h }; }
    if (best) out.push(best);
  }
  // A species can come to two habitats. Only its better offer shows.
  return out.filter(a => !out.some(b => b.who === a.who && (b.hearts > a.hearts || (b.hearts === a.hearts && out.indexOf(b) < out.indexOf(a))))).sort((a, b) => b.hearts - a.hearts);
}
/* Moves still to be used: each resident's own, and Ditto's copy of any resident's. */
export const ready = (s: State) => residents(s).filter(n => !s.mons[n]!.used);
export const over = (s: State) => !empty(s);

/* ---------- playing ---------- */
export function act(s: State, c: Command): string | null {
  if (c.type === 'place') {
    const cell = s.cells[c.at];
    if (!cell || !s.hand[c.slot]) return 'Pick a piece first.';
    if (cell.piece) return 'That square is taken.';
    cell.piece = s.hand.splice(c.slot, 1)[0];
    if (s.hand.length < B.HAND) s.hand.splice(c.slot, 0, draw(s));
    s.turn++;
    return null;
  }
  if (c.type === 'invite') {
    const v = invites(s).find(v => v.who === c.who && v.hab === c.hab);
    if (!v) return 'They would not come right now.';
    for (const i of v.cells) s.cells[i].of = v.who;
    s.mons[v.who] = { at: v.at, hab: v.hab, used: false };
    if (!s.met.includes(v.who)) { s.met.push(v.who); s.fresh.push(v.who); }
    if (residents(s).length % B.DITTO_EVERY === 0) s.ditto++;
    return null;
  }
  const me = c.by === 'Ditto' ? null : s.mons[c.by];
  if (c.by === 'Ditto' ? !s.ditto || !residents(s).some(n => D.SPECIES[n].skill === c.skill) : !me || me.used || D.SPECIES[c.by].skill !== c.skill) return 'That move is not ready.';
  const i = c.at ?? -1, cell = s.cells[i], free = loose(s, i);
  switch (c.skill) {
    case 'gather': s.hand = s.hand.map(() => draw(s)); break;
    case 'scout': if (!c.piece) return 'Choose a piece.'; s.hand.push(c.piece); break;
    case 'fire': s.skipped++; break;
    case 'build': {
      const who = cell?.of;
      if (!who || !s.cells.some((x, j) => x.of === who && j !== s.mons[who]!.at)) return 'Choose a resident that still has its whole habitat.';
      s.cells.forEach((x, j) => { if (x.of === who && j !== s.mons[who]!.at) x.of = null; });
      break;
    }
    case 'terraform': {
      const to = s.cells[c.to ?? -1];
      if (!free || !to || to.of || c.to === i) return 'Choose a loose piece, then another one or an empty square.';
      [cell.piece, to.piece] = [to.piece, cell.piece];
      break;
    }
    default: {
      if (!free) return 'Choose a loose piece.';
      const becomes = c.skill === 'demolish' ? null : c.skill === 'grow' ? 'flower' : c.skill === 'water' ? 'water' : s.hand[c.slot ?? 0];
      if (becomes === cell.piece) return 'It is that already.';
      cell.piece = becomes;
    }
  }
  if (me) me.used = true; else s.ditto--;
  return null;
}
