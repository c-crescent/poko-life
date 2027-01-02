<script lang="ts">
  import { D } from '../rules/data';
  import * as E from '../rules/engine';
  import { game } from '../game.svelte';
  import { PIECE_NAME } from './art';
  import { looks } from './looks.svelte';
  import { popIn, popOut } from './motion';
  import Piece from './Piece.svelte';
  import Sprite from './Sprite.svelte';

  let { s }: { s: E.State } = $props();
  const met = $derived(game.zone!.met);
  const lit = $derived(new Set(game.invite?.cells ?? (game.looking ? s.cells.flatMap((c, i) => (c.of === game.looking ? [i] : [])) : [])));
  const den = $derived(game.invite?.at ?? -1);
  const liked = $derived.by(() => { const who = game.invite?.who ?? game.looking, i = game.invite?.at ?? (who ? s.mons[who]?.at : undefined); return who && i !== undefined ? new Set(E.pleasing(s, who, i)) : new Set<number>(); });
  const fixed = $derived(D.ZONES[s.zone].fixed);
  const label = (i: number) => {
    const c = s.cells[i], where = `row ${Math.floor(i / E.B.SIDE) + 1}, column ${(i % E.B.SIDE) + 1}`;
    return !c.piece ? `Empty, ${where}` : c.of ? `${PIECE_NAME[c.piece]}, ${s.mons[c.of]!.at === i ? `${c.of} lives here` : `part of ${c.of}'s home`}, ${where}` : `${PIECE_NAME[c.piece]}, ${where}`;
  };
  function key(e: KeyboardEvent, i: number) {
    const by = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: E.B.SIDE, ArrowUp: -E.B.SIDE }[e.key];
    if (!by) return;
    e.preventDefault();
    const to = i + by;
    if (to >= 0 && to < s.cells.length && (Math.abs(by) > 1 || Math.floor(to / E.B.SIDE) === Math.floor(i / E.B.SIDE))) ((e.currentTarget as HTMLElement).parentElement!.children[to] as HTMLElement).focus();
  }
</script>

<div class={['board', ['morning', 'noon', 'night'][E.period(s)], { aiming: game.aiming }]} style="--n:{E.B.SIDE}" role="group" aria-label="Board">
  {#each s.cells as c, i (i)}
    {const home = $derived(c.of && s.mons[c.of]?.at === i ? c.of : null)}
    <button class={{ empty: !c.piece, taken: c.of, lit: lit.has(i), liked: liked.has(i), den: den === i, first: game.aiming?.first === i || game.first === i, second: game.seconds.includes(i), fixed: c.piece === fixed, glow: c.piece === 'crystal' && E.period(s) === 2 }} aria-label={label(i)} onclick={() => game.tap(i)} onkeydown={e => key(e, i)}>
      {#if c.piece}{#key c.piece}<span class="piece" in:popIn out:popOut><Piece piece={c.piece} /></span>{/key}{:else if game.first === i}<span class="piece ghost"><Piece piece={s.hand[game.slot]} /></span>{/if}
      {#if home}<span class="mon" in:popIn><Sprite name={home} size={46} look={looks.scene} /></span>{#if game.counts(home)}<svg class="heart" viewBox="0 0 20 18" aria-hidden="true"><path d="M10 17 2 9a5 5 0 0 1 8-6 5 5 0 0 1 8 6z" fill="#dd4a68" stroke="#fff" stroke-width="1.500" /></svg>{/if}
      {:else if den === i && game.invite}<span class="mon ghost"><Sprite name={game.invite.who} size={46} look={looks.scene} hidden={!met.includes(game.invite.who)} /></span>{/if}
    </button>
  {/each}
</div>

<style>
  .board { display: grid; grid-template-columns: repeat(var(--n), 1fr); gap: 4px; padding: 8px; border-radius: 18px; background: #b98d5c; box-shadow: inset 0 0 0 3px #9a7146; width: min(100%, 560px, calc(100dvh - 330px)); min-width: 300px; margin: 0 auto; transition: background-color var(--slow); }
  .noon { background: #c99a63; } .night { background: #59557e; box-shadow: inset 0 0 0 3px #444066; }
  button { position: relative; aspect-ratio: 1; min-height: 0; padding: 0; border: 0; border-radius: 8px; background: none; display: grid; place-items: center; }
  .empty { background: #e2c596; box-shadow: inset 0 2px 0 rgb(0 0 0 / .08); } .night .empty { background: #8b86b0; }
  .piece { position: absolute; inset: 0; transition: filter var(--mid); } .night .piece { filter: brightness(.82); }
  .taken .piece { filter: saturate(.75) brightness(.95); } .night .taken .piece { filter: saturate(.75) brightness(.78); }
  .taken::after { content: ''; position: absolute; inset: 0; border-radius: 8px; box-shadow: inset 0 0 0 2px rgb(255 255 255 / .75); pointer-events: none; }
  .mon { position: absolute; inset: auto 0 6%; display: grid; place-items: center; z-index: 1; pointer-events: none; } .ghost { opacity: .75; }
  .heart { position: absolute; right: -3px; top: -4px; z-index: 2; width: 20px; }
  .lit::before, .first::before { content: ''; position: absolute; inset: -3px; border-radius: 10px; border: 3px solid #fff; outline: 2px solid #1d2a22; z-index: 2; pointer-events: none; }
  .second::before { content: ''; position: absolute; inset: 0; border-radius: 8px; border: 3px dashed #1d2a22; outline: 2px solid #fff; z-index: 2; pointer-events: none; }
  .fixed .piece { border-radius: 8px; box-shadow: 0 0 0 2px #4a3a28; } .night .glow .piece { filter: none; box-shadow: 0 0 10px 3px #a8f0fa; }
  .liked:not(.lit)::before { content: ''; position: absolute; inset: 0; border-radius: 8px; border: 3px solid #e0426a; z-index: 2; pointer-events: none; }
  .aiming button { cursor: crosshair; }
  @media (hover: hover) { .empty:hover { background: #f0dab4; } .night .empty:hover { background: #a29dc6; } }
</style>
