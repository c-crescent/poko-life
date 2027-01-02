<script lang="ts">
  import { D, type Skill } from '../rules/data';
  import * as E from '../rules/engine';
  import { game } from '../game.svelte';
  import { PIECE_NAME, SKY_ICON, listOf } from './art';
  import Board from './Board.svelte';
  import Hearts from './Hearts.svelte';
  import Layout from './Layout.svelte';
  import { popIn } from './motion';
  import Piece from './Piece.svelte';
  import Sprite from './Sprite.svelte';
  import Tiles from './Tiles.svelte';
  let { s, at, dex, help }: { s: E.State; at: NonNullable<typeof game.at>; dex: () => void; help: () => void } = $props();

  const ready = $derived(E.ready(s));
  const skills = $derived([...new Set(E.residents(s).map(n => D.SPECIES[n].skill))] as Skill[]);
  const left = $derived(E.empty(s));
  const gain = $derived(E.residents(s).filter(n => game.counts(n)).length);
  const met = (n: string) => (game.p[at.zone].met as string[]).includes(n);
  /* Finishing before the board is full takes a second tap. */
  let sure = $state(false);

  function key(e: KeyboardEvent) {
    if (document.querySelector('dialog[open]')) return;
    if (e.ctrlKey || e.metaKey) { if (e.key === 'z') { e.preventDefault(); game.undo(); } return; }
    if (e.altKey || e.repeat) return;
    if (s.hand[+e.key - 1]) game.hold(+e.key - 1);
    else if (e.key === 'Escape') game.clear();
    else if (e.key === 'd') dex();
    else if (e.key === 'u') game.undo();
  }
</script>

<svelte:window onkeydown={key} />

<div class="game">
  <header>
    <button aria-label="Back to the map" onclick={() => game.leave()}>Map</button>
    <svg viewBox="0 0 24 24" width="32" height="32" aria-hidden="true">{@html SKY_ICON[E.period(s)]}</svg>
    <div class="grow"><strong>{D.PERIODS[E.period(s)]}</strong><span class="dim">{E.untilNext(s)} to {D.PERIODS[(E.period(s) + 1) % 3].toLowerCase()}</span></div>
    <div class="score"><strong><span class="zone">{D.ZONES[at.zone].name}</span> {at.slot + 1}/{D.ZONES[at.zone].boards}</strong><span class="dim">{gain} {gain === 1 ? 'heart' : 'hearts'} here</span></div>
    <button onclick={dex}>Dex</button>
    <button aria-label="How to play" onclick={help}>?</button>
  </header>

  <div class="play">
    <Board {s} />
    <div class="hand">
      {#each s.hand as p, i (i)}<button class="held" aria-pressed={game.slot === i} aria-label="Hold {PIECE_NAME[p].toLowerCase()}" onclick={() => game.hold(i)}>{#key p}<span in:popIn><Piece piece={p} size="var(--held, 48px)" /></span>{/key}</button>{/each}
      <div class="grow"></div>
      <button disabled={!game.canUndo} onclick={() => game.undo()}>Undo</button>
      <button class={{ main: game.full }} onclick={() => { if (game.full || sure) { sure = false; game.finish(); } else sure = true; }} onblur={() => (sure = false)}>{sure ? 'End now?' : 'Finish'}</button>
    </div>
  </div>

  <div class="side">
    {#if game.aiming}{const m = $derived(E.MOVES[game.aiming.skill])}
      <section class="card now" in:popIn><div class="row"><h2 class="grow">{m.name}</h2><button onclick={() => game.clear()}>Cancel</button></div>
        <p>{game.aiming.first === null ? m.text : 'Now choose where it goes'}.</p>
        {#if m.pick}<div class="row">{#each E.dealt(at.zone) as p (p)}<button class="held" aria-label={PIECE_NAME[p]} onclick={() => game.pick(p)}><Piece piece={p} size="44px" /></button>{/each}</div>{/if}
      </section>
    {:else if game.first >= 0}{const held = $derived(s.hand[game.slot])}
      <section class="card now" in:popIn><div class="row"><h2 class="grow">{PIECE_NAME[held]}</h2><button onclick={() => game.clear()}>Cancel</button></div>
        <p>{held === 'log' ? 'Now tap an empty square beside it for the other half.' : held === 'current' ? 'Tap a marked piece to push it, or the same square again to push nothing.' : 'Tap the piece again to cover it with rubble.'}</p></section>
    {:else if game.copying}
      <section class="card now" in:popIn><div class="row"><h2 class="grow">Ditto copies</h2><button onclick={() => game.clear()}>Cancel</button></div>
        {#each skills as k (k)}<button class="wide" onclick={() => game.use('Ditto', k)}><strong>{E.MOVES[k].name}</strong> <span class="dim">{E.MOVES[k].text}</span></button>{/each}</section>
    {:else if game.looking && s.mons[game.looking]}{const n = $derived(game.looking)}
      <section class="card now" in:popIn><div class="row"><Sprite name={n} size={64} /><div class="grow"><h2>{n}</h2><Hearts n={game.elsewhere(n)} plus={game.counts(n)} /><p class="dim">Likes {listOf(E.likes(n).map(p => PIECE_NAME[p].toLowerCase()))}: {E.liked(s, n)} nearby. {s.mons[n]!.used ? 'Its move is used.' : E.comfy(s, n) ? 'Its move is ready.' : `Needs ${E.B.COMFY} to lend its move.`}</p></div><button onclick={() => game.clear()}>Close</button></div></section>
    {/if}

    <section><h2>Would move in</h2>
      {#each game.invites as v (v.who)}{const on = $derived(game.chosen === v.who)}
        <div class={['card', 'offer', { on }]}>
          <button class="plain look" aria-pressed={on} onclick={() => { const was = on; game.clear(); game.chosen = was ? null : v.who; game.near = -1; }}><Sprite name={v.who} size={48} hidden={!met(v.who)} />
            <span class="grow"><strong>{met(v.who) ? v.who : 'Someone new'} <Hearts n={game.elsewhere(v.who)} plus={game.counts(v.who)} /></strong><span class="dim">{v.hab}, {v.cells.length} pieces</span><span class="dim">{E.MOVES[D.SPECIES[v.who].skill].name}{v.liked >= E.B.COMFY ? ' ready' : `: needs ${E.B.COMFY - v.liked} more it likes`}</span></span></button>
          <button class="main" onclick={() => game.welcome(v)}>Invite</button></div>
      {:else}<p class="dim">{game.full ? 'The board is full. Use any moves you have left, or finish.' : 'Nobody yet. Put the right pieces side by side:'}</p>
        {#if !game.full}<ul>{#each D.ZONES[at.zone].habitats as h (h)}<li><Layout needs={E.LAYOUT[h]} size="22px" /> {h}</li>{/each}</ul>{/if}{/each}
    </section>

    <section><h2>Moves</h2>
      <div class="row">
        <button class="move" disabled={!s.ditto || !skills.length} onclick={() => { game.clear(); game.copying = true; }}><Sprite name="Ditto" size={36} /><span><strong>Copy a move</strong><span class="dim">Ditto, {s.ditto} left</span></span></button>
        {#each ready as n (n)}<button class="move" title={E.MOVES[D.SPECIES[n].skill].text} aria-pressed={game.aiming?.by === n} onclick={() => game.use(n, D.SPECIES[n].skill)}><Sprite name={n} size={36} /><span><strong>{E.MOVES[D.SPECIES[n].skill].name}</strong><span class="dim">{n}</span></span></button>{/each}
      </div>
    </section>
    <section><h2>Only in {D.ZONES[at.zone].name}</h2><Tiles zone={at.zone} /></section>
    <p class="dim">{left} {left === 1 ? 'square' : 'squares'} left. Lit hearts already come from other boards.</p>
  </div>
</div>

<style>
  .game { display: grid; gap: 12px; }
  header { display: flex; align-items: center; gap: 10px; } header div { display: grid; line-height: 1.2; white-space: nowrap; } header button { padding-inline: 10px; } .hand > button:not(.held) { flex: none; } header svg { flex: none; } .score { text-align: right; }
  .play { display: grid; gap: 10px; align-content: start; } .hand { display: flex; align-items: center; gap: 6px; width: min(100%, 560px); margin: 0 auto; }
  .held { padding: 4px; border: 3px solid transparent; background: none; flex: none; } .held[aria-pressed='true'] { border-color: var(--accent); background: var(--soft); translate: 0 -3px; }
  .side { display: grid; gap: 14px; align-content: start; } section { display: grid; gap: 8px; } h2 { font-size: 17px; }
  .now { border: 2px solid var(--accent); } .wide { text-align: left; font-weight: 400; } .now .row { flex-wrap: nowrap; } .now .row .held { flex: 0 1 auto; }
  .offer { display: flex; align-items: center; padding: 6px 10px; } .offer.on { border-color: var(--accent); box-shadow: 0 0 0 1px var(--accent); }
  .look { flex: 1; display: flex; align-items: center; gap: 10px; text-align: left; color: var(--ink); font-weight: 400; } .look > span, .move > span:last-child { display: grid; line-height: 1.25; }
  .move { display: flex; align-items: center; gap: 8px; text-align: left; padding: 4px 12px 4px 6px; font-weight: 400; } .move[aria-pressed='true'] { border-color: var(--accent); }
  ul { list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: repeat(auto-fill, minmax(150px, 1fr)); gap: 8px; font-size: 14px; } li { display: flex; align-items: center; gap: 8px; }
  @media (max-width: 599px) { .zone { display: none; } .score strong::before { content: 'Board '; } }
  @media (max-width: 380px) { header > svg { display: none; } }
  @media (max-width: 430px) { .game { --held: 40px; } header { gap: 6px; } header > svg { width: 24px; } header button { font-size: 15px; padding-inline: 8px; } .hand { gap: 2px; } .hand .held { padding: 2px; } .hand > button:not(.held) { padding-inline: 8px; font-size: 15px; } }
  @media (min-width: 900px) { .game { grid-template-columns: minmax(0, 1fr) 400px; gap: 16px 28px; } header { grid-column: 1 / -1; } }
</style>
