/* The rules. No page, no clock, no Math.random. Plain JSON in, commands in.
   act(state, command) returns null or a message saying why not. */
import { D, type HabitatName, type LandWord, type Held, type Piece, type Shared, type Skill, type SpeciesName, type Tier, type Zone } from './data';

export type { Piece };
export const SHARED: Shared[] = ['grass', 'flower', 'water', 'tree', 'rock'];
export const PIECES: Piece[] = [...SHARED, 'path', 'log', 'burrow', 'current', 'rubble', 'bush', 'ancient', 'crystal', 'sand', 'boulder'];
type Count = Partial<Record<Piece, number>>;

/* ---------- numbers and layouts: tune the game here ---------- */
export const B = {
  SIDE: 6, HAND: 3, START_PIECES: 3, PERIOD: 5,
  /* Rarer residents want a bigger habitat: this many extra of its main piece. */
  EXTRA: { common: 0, rare: 2, very: 3 } as Record<Tier, number>,
  /* A resident lends its move while this many pieces it likes are around it. */
  COMFY: 3,
  /* Ditto can copy one move to begin with, and once more after every few residents. */
  DITTO_EVERY: 4,
};
/* What a habitat is made of. The pieces must touch along their edges, in any shape. The first one is the main piece. */
export const LAYOUT: Record<HabitatName, Count> = {
  'Tall Grass': { grass: 3 }, 'Flower Bed': { flower: 2, grass: 1 }, 'Roadside': { grass: 2, path: 1 }, 'Orchard': { grass: 1, tree: 1, flower: 1 },
  'Leafy Canopy': { tree: 3 }, 'Hollow Log': { grass: 2, log: 1 }, 'Quiet Clearing': { grass: 2, tree: 1 }, 'Shady Glade': { tree: 2, flower: 1 },
  'Cave': { rock: 1, burrow: 2 }, 'Stony Ledge': { rock: 3 }, 'Moonlit Hollow': { rock: 1, grass: 1, flower: 1 }, 'Mossy Bank': { grass: 2, rock: 1 },
  'Pond': { water: 3 }, 'Reed Bed': { grass: 1, water: 2 }, 'Sandy Beach': { water: 2, sand: 1 }, 'Rushing Stream': { water: 1, current: 1, rock: 1 },
  'Rocky Slope': { rock: 3 }, 'Dig Site': { rock: 1, grass: 1, rubble: 1 }, 'Training Ground': { tree: 2, rock: 1 }, 'Dry Gully': { grass: 2, rock: 1 },
};
/* The zones' own tiles. The rules they name are in `counts`, `links` and `act` below. */
export const TILES: Record<Exclude<Piece, Shared>, string> = {
  path: 'Joins the pieces on either side of it, as if they touched',
  log: 'Covers two squares, and each half counts as a tree. With no room beside it, it covers one',
  burrow: 'Any two burrows count as touching each other, however far apart they are',
  current: 'Counts as water. When you place it, it can push a loose piece beside it one square further',
  rubble: 'Counts as rock. It can also go on top of a loose piece and take its place',
  bush: 'Counts as grass or flowers, whichever you need',
  ancient: 'Counts as a tree for every habitat touching it, and is never used up',
  crystal: 'At night, counts as grass, flowers, water, a tree or rock, whichever you need',
  sand: 'Some habitats need it. You can also flood it by placing water on it',
  boulder: 'Blocks its square. It breaks into rock when someone moves in beside it',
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
  /* `to` is the second square of a log, or the piece a current pushes. */
  | { type: 'place'; slot: number; at: number; to?: number }
  | { type: 'invite'; hab: HabitatName; who: SpeciesName; cells: number[] }
  | { type: 'move'; by: SpeciesName | 'Ditto'; skill: Skill; at?: number; to?: number; slot?: number; piece?: Piece };

const names = (o: object) => Object.keys(o) as SpeciesName[];
export const residents = (s: State) => names(s.mons);
function rand(s: State) {
  let t = (s.rng = (s.rng + 0x6d2b79f5) | 0);
  t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
/* Every kind of piece the zone deals. */
export const dealt = (z: Zone) => PIECES.filter((p): p is Shared | Held => !!D.ZONES[z].bag[p as Shared]);
/* Pieces come from a shuffled bag with the zone's own mix, so no piece stays away for long. */
function draw(s: State): Piece {
  if (!s.bag.length) {
    s.bag = dealt(s.zone).flatMap(p => Array<Piece>(D.ZONES[s.zone].bag[p]!).fill(p));
    for (let i = s.bag.length - 1; i > 0; i--) { const j = Math.floor(rand(s) * (i + 1)); [s.bag[i], s.bag[j]] = [s.bag[j], s.bag[i]]; }
  }
  return s.bag.pop()!;
}
export function create(seed: number, zone: Zone): State {
  const s: State = { zone, rng: seed | 0, turn: 0, skipped: 0, cells: Array.from({ length: B.SIDE ** 2 }, () => ({ piece: null, of: null })), hand: [], bag: [], mons: {}, ditto: 1 };
  const scatter = (n: number, piece: () => Piece) => { while (n) { const c = s.cells[Math.floor(rand(s) * s.cells.length)]; if (!c.piece) { c.piece = piece(); n--; } } };
  scatter(D.ZONES[zone].count, () => D.ZONES[zone].fixed);
  scatter(B.START_PIECES, () => draw(s));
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
/* Everything a piece can count as right now. */
export function counts(s: State, p: Piece): Piece[] {
  switch (p) {
    case 'bush': return ['grass', 'flower'];
    case 'log': return ['log', 'tree'];
    case 'current': return ['current', 'water'];
    case 'rubble': return ['rubble', 'rock'];
    case 'ancient': return ['tree'];
    case 'crystal': return period(s) === 2 ? SHARED : [];
    case 'boulder': return [];
    default: return [p];
  }
}
const pleases = (s: State, who: SpeciesName, i: number) => { const p = s.cells[i].piece, l = likes(who); return !!p && counts(s, p).some(k => l.includes(k)); };
/* The squares around `i` that hold something this resident likes. */
export const pleasing = (s: State, who: SpeciesName, i: number) => AROUND[i].filter(j => pleases(s, who, j));
const likedAt = (s: State, who: SpeciesName, i: number) => pleasing(s, who, i).length;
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
export const loose = (s: State, i: number) => !!s.cells[i]?.piece && !s.cells[i].of;
/* Tiles that are fixed to the board can be used by habitats, but not moved, changed or covered. */
const fixed = (s: State, i: number) => s.cells[i]?.piece === D.ZONES[s.zone].fixed;
export const movable = (s: State, i: number) => loose(s, i) && !fixed(s, i);
/* Which squares count as touching each one: its sides, whatever a loose path leads to, and burrow to burrow. */
function links(s: State) {
  const is = (i: number, p: Piece) => s.cells[i].piece === p && loose(s, i), burrows = s.cells.flatMap((_, i) => (is(i, 'burrow') ? [i] : []));
  const leads = (i: number) => (is(i, 'path') ? SIDES[i] : []);
  return s.cells.map((_, i) => {
    const out = new Set(SIDES[i]);
    // A set also visits what is added to it on the way.
    for (const j of out) for (const k of leads(j)) out.add(k);
    if (is(i, 'burrow')) for (const j of burrows) out.add(j);
    out.delete(i);
    return [...out];
  });
}
/* Every group of loose, touching pieces that is made of exactly `want`. A piece may count as one of several things. */
function groups(s: State, want: Count) {
  const size = sum(want), seen = new Set<string>(), out = new Map<number, number[]>(), left = { ...want }, next = links(s);
  const can = s.cells.map((c, i) => (loose(s, i) ? counts(s, c.piece!) : []));
  // A group is known by the squares in it, one bit each, together with what it still needs.
  const visit = (g: number[], id: number) => {
    const key = id + PIECES.map(p => left[p] ?? '').join();
    if (seen.has(key)) return;
    seen.add(key);
    if (g.length === size) { if (!out.has(id) && g.some(i => s.cells[i].piece !== 'ancient')) out.set(id, g); return; }
    for (const i of g) for (const j of next[i]) if (!g.includes(j)) step(g, id, j);
  };
  const step = (g: number[], id: number, j: number) => { for (const p of can[j]) if (left[p]) { left[p]!--; visit([...g, j], id + 2 ** j); left[p]!++; } };
  for (let i = 0; i < s.cells.length; i++) step([], 0, i);
  return [...out.values()];
}
/* Where in its habitat a resident would be happiest. Nobody lives in an ancient tree, since others need it too. */
const spot = (s: State, who: SpeciesName, cells: number[]) => cells.filter(i => s.cells[i].piece !== 'ancient').reduce((a, i) => (likedAt(s, who, i) > likedAt(s, who, a) ? i : a));

/* Whether the held piece can go on this square. */
export function fits(s: State, piece: Piece, i: number) {
  const c = s.cells[i];
  if (!c || c.of) return false;
  return !c.piece || (c.piece === 'sand' && (piece === 'water' || piece === 'current')) || (piece === 'rubble' && movable(s, i) && c.piece !== 'rubble');
}
/* The second squares a piece could take: the other half of a log, or what a current could push. */
export function seconds(s: State, piece: Piece, i: number): number[] {
  if (piece === 'log') return SIDES[i].filter(j => !s.cells[j].piece);
  if (piece === 'current') return SIDES[i].filter(j => { const k = 2 * j - i; return movable(s, j) && SIDES[j].includes(k) && !s.cells[k].piece; });
  return [];
}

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
    const piece = s.hand[c.slot], more = seconds(s, piece, c.at);
    if (!fits(s, piece, c.at)) return 'That square is taken.';
    if (c.to === undefined ? piece === 'log' && more.length : !more.includes(c.to)) return piece === 'log' ? 'Choose an empty square beside it for the other half.' : 'That piece cannot be pushed.';
    if (c.to !== undefined) { if (piece === 'log') s.cells[c.to].piece = 'log'; else { s.cells[2 * c.to - c.at].piece = s.cells[c.to].piece; s.cells[c.to].piece = null; } }
    cell.piece = piece;
    s.hand.splice(c.slot, 1);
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
    for (const i of c.cells) if (s.cells[i].piece !== 'ancient') s.cells[i].of = c.who;
    for (const i of c.cells) for (const j of SIDES[i]) if (s.cells[j].piece === 'boulder') s.cells[j].piece = 'rock';
    if (residents(s).length % B.DITTO_EVERY === 0) s.ditto++;
    return null;
  }
  const me = c.by === 'Ditto' ? null : s.mons[c.by];
  if (c.by === 'Ditto' ? !s.ditto || !residents(s).some(n => D.SPECIES[n].skill === c.skill) : !me || me.used || !comfy(s, c.by) || D.SPECIES[c.by].skill !== c.skill) return 'That move is not ready.';
  const i = c.at ?? -1, cell = s.cells[i], free = movable(s, i);
  switch (c.skill) {
    case 'gather': s.hand = s.hand.map(() => draw(s)); break;
    case 'scout': if (!c.piece || !dealt(s.zone).some(p => p === c.piece)) return 'Choose a piece.'; s.hand.push(c.piece); break;
    case 'fire': s.skipped++; break;
    case 'build': {
      const who = cell?.of;
      if (!who || !s.cells.some((x, j) => x.of === who && j !== s.mons[who]!.at)) return 'Choose a resident that still has its whole habitat.';
      s.cells.forEach((x, j) => { if (x.of === who && j !== s.mons[who]!.at) x.of = null; });
      break;
    }
    case 'terraform': {
      const to = s.cells[c.to ?? -1];
      if (!free || !to || (to.piece && !movable(s, c.to!)) || c.to === i) return 'Choose a loose piece, then another one or an empty square.';
      [cell.piece, to.piece] = [to.piece, cell.piece];
      break;
    }
    default: {
      if (!free && !(c.skill === 'demolish' && cell?.piece === 'boulder')) return 'Choose a loose piece that is not fixed to the board.';
      const becomes = c.skill === 'demolish' ? null : c.skill === 'grow' ? 'flower' : c.skill === 'water' ? 'water' : s.hand[c.slot ?? 0];
      if (becomes === cell.piece) return 'It is that already.';
      cell.piece = becomes;
    }
  }
  if (me) me.used = true; else s.ditto--;
  return null;
}
