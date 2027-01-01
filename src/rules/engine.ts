/* The rules. No page, no clock, no Math.random. Plain JSON in, commands in.
   act(state, command) returns null or a message saying why not. */
import { D, type HabitatName, type LandWord, type Piece, type Skill, type SpeciesName, type Tier, type Zone } from './data';

export type { Piece };
export const PIECES: Piece[] = ['grass', 'flower', 'water', 'tree', 'rock'];
type Count = Partial<Record<Piece, number>>;

/* ---------- numbers and layouts: tune the game here ---------- */
export const B = {
  SIDE: 6, HAND: 3, START_PIECES: 4, PERIOD: 5,
  /* Rarer residents want a bigger habitat: this many extra of its main piece. */
  EXTRA: { common: 0, rare: 2, very: 3 } as Record<Tier, number>,
  /* A resident lends its move while this many pieces it likes are around it. */
  COMFY: 3,
  /* Ditto can copy one move to begin with, and once more after every few residents. */
  DITTO_EVERY: 4,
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
  zone: Zone; rng: number; turn: number; skipped: number; cells: Cell[]; hand: Piece[]; bag: Piece[];
  mons: Partial<Record<SpeciesName, Resident>>; ditto: number;
}
export interface Invite { hab: HabitatName; who: SpeciesName; cells: number[]; at: number; liked: number }
export type Command =
  | { type: 'place'; slot: number; at: number }
  | { type: 'invite'; hab: HabitatName; who: SpeciesName; cells: number[] }
  | { type: 'move'; by: SpeciesName | 'Ditto'; skill: Skill; at?: number; to?: number; slot?: number; piece?: Piece };

const names = (o: object) => Object.keys(o) as SpeciesName[];
export const residents = (s: State) => names(s.mons);
function rand(s: State) {
  let t = (s.rng = (s.rng + 0x6d2b79f5) | 0);
  t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
/* Pieces come from a shuffled bag with the zone's own mix, so no piece stays away for long. */
function draw(s: State): Piece {
  if (!s.bag.length) {
    s.bag = PIECES.flatMap(p => Array<Piece>(D.ZONES[s.zone].bag[p] ?? 0).fill(p));
    for (let i = s.bag.length - 1; i > 0; i--) { const j = Math.floor(rand(s) * (i + 1)); [s.bag[i], s.bag[j]] = [s.bag[j], s.bag[i]]; }
  }
  return s.bag.pop()!;
}
export function create(seed: number, zone: Zone): State {
  const s: State = { zone, rng: seed | 0, turn: 0, skipped: 0, cells: Array.from({ length: B.SIDE ** 2 }, () => ({ piece: null, of: null })), hand: [], bag: [], mons: {}, ditto: 1 };
  for (let i = 0; i < B.START_PIECES;) { const c = s.cells[Math.floor(rand(s) * s.cells.length)]; if (!c.piece) { c.piece = draw(s); i++; } }
  while (s.hand.length < B.HAND) s.hand.push(draw(s));
  return s;
}

/* ---------- looking at the board ---------- */
const at = (i: number) => [i % B.SIDE, Math.floor(i / B.SIDE)];
const near = (reach: (dx: number, dy: number) => boolean) => Array.from({ length: B.SIDE ** 2 }, (_, i) =>
  Array.from({ length: B.SIDE ** 2 }, (_, j) => j).filter(j => { const [x, y] = at(i), [u, v] = at(j); return i !== j && reach(Math.abs(x - u), Math.abs(y - v)); }));
export const SIDES = near((x, y) => x + y === 1);
export const AROUND = near((x, y) => x < 2 && y < 2);

export const period = (s: State) => (Math.floor(s.turn / B.PERIOD) + s.skipped) % 3;
export const untilNext = (s: State) => B.PERIOD - (s.turn % B.PERIOD);
export const empty = (s: State) => s.cells.filter(c => !c.piece).length;
export const likes = (who: SpeciesName) => [...new Set(D.SPECIES[who].types.map(t => GIVES[D.LIKES[t]]))];
const likedAt = (s: State, who: SpeciesName, i: number) => { const l = likes(who); return AROUND[i].filter(j => s.cells[j].piece && l.includes(s.cells[j].piece!)).length; };
/* How many pieces it likes are around a resident, and whether that is enough to lend its move. */
export const liked = (s: State, who: SpeciesName) => likedAt(s, who, s.mons[who]!.at);
export const comfy = (s: State, who: SpeciesName) => liked(s, who) >= B.COMFY;

/* What this resident needs. Its lower stage being here makes the habitat one piece smaller, but never under the basic layout. */
export function needs(s: State, hab: HabitatName, who: SpeciesName, tier: Tier): Count {
  const out = { ...LAYOUT[hab] }, main = Object.keys(out)[0] as Piece, helped = D.SPECIES[who].from.some(f => f in s.mons);
  out[main] = out[main]! + Math.max(0, B.EXTRA[tier] - (helped ? 1 : 0));
  return out;
}
const sum = (c: Count) => PIECES.reduce((a, p) => a + (c[p] ?? 0), 0);
/* Every group of loose, touching pieces that is made of exactly `want`. */
function groups(s: State, want: Count) {
  const size = sum(want), seen = new Set<number>(), out: number[][] = [], left = { ...want };
  // A group is known by the squares in it, one bit each.
  const visit = (g: number[], id: number) => {
    if (seen.has(id)) return;
    seen.add(id);
    if (g.length === size) { out.push(g); return; }
    for (const i of g) for (const j of SIDES[i]) if (!g.includes(j)) step(g, id, j);
  };
  const step = (g: number[], id: number, j: number) => {
    const p = s.cells[j].piece;
    if (!loose(s, j) || !left[p!]) return;
    left[p!]!--; visit([...g, j], id + 2 ** j); left[p!]!++;
  };
  for (let i = 0; i < s.cells.length; i++) step([], 0, i);
  return out;
}
export const loose = (s: State, i: number) => !!s.cells[i]?.piece && !s.cells[i].of;
const spot = (s: State, who: SpeciesName, cells: number[]) => cells.reduce((a, i) => (likedAt(s, who, i) > likedAt(s, who, a) ? i : a));

/* Everyone who would come right now, each with its best pieces. With `near`, pieces that include that square come first. */
export function invites(s: State, near = -1): Invite[] {
  const out: Invite[] = [], night = period(s) === 2, memo = new Map<string, number[][]>();
  for (const hab of D.ZONES[s.zone].habitats) for (const [who, tier, late] of D.HABITATS[hab].attracts) {
    if (who in s.mons || (late && !night)) continue;
    const want = needs(s, hab, who, tier), key = PIECES.map(p => want[p] ?? 0).join('');
    if (!memo.has(key)) memo.set(key, groups(s, want));
    let best: Invite | null = null, top = -1;
    for (const cells of memo.get(key)!) { const at = spot(s, who, cells), l = likedAt(s, who, at), rank = l + (cells.includes(near) ? 100 : 0); if (rank > top) { top = rank; best = { hab, who, cells, at, liked: l }; } }
    const had = out.findIndex(v => v.who === who);
    if (!best) continue;
    // A species can come to two habitats. The smaller one shows.
    if (had < 0) out.push(best); else if (best.cells.length < out[had].cells.length) out[had] = best;
  }
  return out;
}
/* Residents comfortable enough to lend a move they haven't used. */
export const ready = (s: State) => residents(s).filter(n => !s.mons[n]!.used && comfy(s, n));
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
    const info = D.ZONES[s.zone].habitats.includes(c.hab) && D.HABITATS[c.hab].attracts.find(a => a[0] === c.who);
    if (!info || c.who in s.mons || (info[2] && period(s) !== 2)) return 'They would not come right now.';
    const key = (a: number[]) => [...a].sort((x, y) => x - y).join();
    if (!groups(s, needs(s, c.hab, c.who, info[1])).some(g => key(g) === key(c.cells))) return 'Those pieces do not make that habitat.';
    s.mons[c.who] = { at: spot(s, c.who, c.cells), hab: c.hab, used: false };
    for (const i of c.cells) s.cells[i].of = c.who;
    if (residents(s).length % B.DITTO_EVERY === 0) s.ditto++;
    return null;
  }
  const me = c.by === 'Ditto' ? null : s.mons[c.by];
  if (c.by === 'Ditto' ? !s.ditto || !residents(s).some(n => D.SPECIES[n].skill === c.skill) : !me || me.used || !comfy(s, c.by) || D.SPECIES[c.by].skill !== c.skill) return 'That move is not ready.';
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
