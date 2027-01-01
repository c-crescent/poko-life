<script lang="ts">
  import { registerSW } from 'virtual:pwa-register';
  import { D, type Skill } from './rules/data';
  import * as E from './rules/engine';
  import { game } from './game.svelte';
  import Board from './ui/Board.svelte';
  import Finish from './ui/Finish.svelte';
  import Hearts from './ui/Hearts.svelte';
  import Help from './ui/Help.svelte';
  import Layout from './ui/Layout.svelte';
  import Notebook from './ui/Notebook.svelte';
  import Piece from './ui/Piece.svelte';
  import Sprite from './ui/Sprite.svelte';
  import Toast from './ui/Toast.svelte';
  import { PIECE_NAME, SKY_ICON, listOf } from './ui/art';
  import { popIn } from './ui/motion';

  const s = $derived(game.s);
  const ready = $derived(E.ready(s));
  const skills = $derived([...new Set(E.residents(s).map(n => D.SPECIES[n].skill))] as Skill[]);
  const left = $derived(E.empty(s));
  const next = $derived(E.B.STARS.find(n => n > game.score));
  const met = (n: string) => (s.met as string[]).includes(n);
  let sheet = $state<'notebook' | 'help' | null>(null);
  /* Finishing before the board is full takes a second tap. */
  let sure = $state(false);
  let update = $state(false);
  const reload = registerSW({ onNeedRefresh() { update = true; } });

  function key(e: KeyboardEvent) {
    if (e.ctrlKey || e.metaKey) { if (e.key === 'z' && !document.querySelector('dialog[open]')) { e.preventDefault(); game.undo(); } return; }
    if (e.altKey || e.repeat || document.querySelector('dialog[open]')) return;
    if (s.hand[+e.key - 1]) game.slot = +e.key - 1;
    else if (e.key === 'Escape') game.clear();
    else if (e.key === 'n') sheet = 'notebook';
    else if (e.key === 'u') game.undo();
  }
</script>

<svelte:window onkeydown={key} />

<main>
  <header>
    <svg viewBox="0 0 24 24" width="32" height="32" aria-hidden="true">{@html SKY_ICON[E.period(s)]}</svg>
    <div class="grow"><strong>{D.PERIODS[E.period(s)]}</strong><span class="dim">{E.untilNext(s)} to {D.PERIODS[(E.period(s) + 1) % 3].toLowerCase()}</span></div>
    <div class="score"><strong>{game.score} {game.score === 1 ? 'heart' : 'hearts'}</strong><span class="dim">{next ? `Star at ${next}` : 'Three stars'}</span></div>
    <button onclick={() => (sheet = 'notebook')}>Notebook</button>
    <button aria-label="How to play" onclick={() => (sheet = 'help')}>?</button>
  </header>

  <div class="play">
    <Board />
    <div class="hand">
      {#each s.hand as p, i (i)}<button class="held" aria-pressed={game.slot === i} aria-label="Hold {PIECE_NAME[p].toLowerCase()}" onclick={() => (game.slot = i)}>{#key p}<span in:popIn><Piece piece={p} size="var(--held, 48px)" /></span>{/key}</button>{/each}
      <div class="grow"></div>
      <button disabled={!game.canUndo} onclick={() => game.undo()}>Undo</button>
      <button class={{ main: game.full }} onclick={() => { if (game.full || sure) { sure = false; game.finish(); } else sure = true; }} onblur={() => (sure = false)}>{sure ? 'End now?' : 'Finish'}</button>
    </div>
  </div>

  <div class="side">
    {#if update}<div class="card row"><span class="grow">A new version is ready.</span><button class="main" onclick={() => reload(true)}>Update</button></div>{/if}
    {#if game.aiming}{const m = $derived(E.MOVES[game.aiming.skill])}
      <section class="card now" in:popIn><div class="row"><h2 class="grow">{m.name}</h2><button onclick={() => game.clear()}>Cancel</button></div>
        <p>{game.aiming.first === null ? m.text : 'Now choose where it goes'}.</p>
        {#if m.pick}<div class="row">{#each E.PIECES as p (p)}<button class="held" aria-label={PIECE_NAME[p]} onclick={() => game.pick(p)}><Piece piece={p} size="44px" /></button>{/each}</div>{/if}
      </section>
    {:else if game.copying}
      <section class="card now" in:popIn><div class="row"><h2 class="grow">Ditto copies</h2><button onclick={() => game.clear()}>Cancel</button></div>
        {#each skills as k (k)}<button class="wide" onclick={() => game.use('Ditto', k)}><strong>{E.MOVES[k].name}</strong> <span class="dim">{E.MOVES[k].text}</span></button>{/each}</section>
    {:else if game.looking && s.mons[game.looking]}{const n = $derived(game.looking)}
      <section class="card now" in:popIn><div class="row"><Sprite name={n} size={64} /><div class="grow"><h2>{n}</h2><Hearts n={E.hearts(s, n)} /><p class="dim">Likes {listOf(E.likes(n).map(p => PIECE_NAME[p].toLowerCase()))} nearby</p></div><button onclick={() => game.clear()}>Close</button></div></section>
    {/if}

    <section><h2>Would move in</h2>
      {#each game.invites as v (v.who)}{const on = $derived(game.chosen === v.who)}
        <div class={['card', 'offer', { on }]}>
          <button class="plain look" aria-pressed={on} onclick={() => { const was = on; game.clear(); game.chosen = was ? null : v.who; }}><Sprite name={v.who} size={48} hidden={!met(v.who)} />
            <span class="grow"><strong>{met(v.who) ? v.who : 'Someone new'}</strong><span class="dim">{v.hab}, {v.hearts} {v.hearts > 1 ? 'hearts' : 'heart'}</span><span class="dim">{E.MOVES[D.SPECIES[v.who].skill].name}: {E.MOVES[D.SPECIES[v.who].skill].text.toLowerCase()}</span></span></button>
          <button class="main" onclick={() => game.welcome(v)}>Invite</button></div>
      {:else}<p class="dim">{game.full ? 'The board is full. Use any moves you have left, or finish.' : 'Nobody yet. Put the right pieces side by side:'}</p>
        {#if !game.full}<ul>{#each E.known(s.met) as h (h)}<li><Layout needs={E.LAYOUT[h]} size="22px" /> {h}</li>{/each}</ul>{/if}{/each}
    </section>

    <section><h2>Moves</h2>
      <div class="row">
        <button class="move" disabled={!s.ditto || !skills.length} onclick={() => { game.clear(); game.copying = true; }}><Sprite name="Ditto" size={36} /><span><strong>Copy a move</strong><span class="dim">Ditto, {s.ditto} left</span></span></button>
        {#each ready as n (n)}<button class="move" title={E.MOVES[D.SPECIES[n].skill].text} aria-pressed={game.aiming?.by === n} onclick={() => game.use(n, D.SPECIES[n].skill)}><Sprite name={n} size={36} /><span><strong>{E.MOVES[D.SPECIES[n].skill].name}</strong><span class="dim">{n}</span></span></button>{/each}
      </div>
    </section>
    <p class="dim">{left} {left === 1 ? 'square' : 'squares'} left{game.best ? `. Best board: ${game.best} hearts` : ''}</p>
  </div>
</main>
{#if sheet === 'notebook'}<Notebook onclose={() => (sheet = null)} />{:else if sheet === 'help'}<Help onclose={() => (sheet = null)} />{/if}
{#if game.finished}<Finish />{/if}
<Toast />

<style>
  main { display: grid; gap: 12px; padding: 10px 12px calc(24px + env(safe-area-inset-bottom)); max-width: 1120px; margin: 0 auto; }
  header { display: flex; align-items: center; gap: 10px; } header div { display: grid; line-height: 1.2; white-space: nowrap; } header button { padding-inline: 10px; } .hand > button:not(.held) { flex: none; } header svg { flex: none; } .score { text-align: right; }
  .play { display: grid; gap: 10px; align-content: start; } .hand { display: flex; align-items: center; gap: 6px; width: min(100%, 560px); margin: 0 auto; }
  .held { padding: 4px; border: 3px solid transparent; background: none; flex: none; } .held[aria-pressed='true'] { border-color: var(--accent); background: var(--soft); translate: 0 -3px; }
  .side { display: grid; gap: 14px; align-content: start; } section { display: grid; gap: 8px; } h2 { font-size: 17px; }
  .now { border: 2px solid var(--accent); } .wide { text-align: left; font-weight: 400; } .now .row { flex-wrap: nowrap; } .now .row .held { flex: 0 1 auto; }
  .offer { display: flex; align-items: center; padding: 6px 10px; } .offer.on { border-color: var(--accent); box-shadow: 0 0 0 1px var(--accent); }
  .look { flex: 1; display: flex; align-items: center; gap: 10px; text-align: left; color: var(--ink); font-weight: 400; } .look > span, .move > span:last-child { display: grid; line-height: 1.25; }
  .move { display: flex; align-items: center; gap: 8px; text-align: left; padding: 4px 12px 4px 6px; font-weight: 400; } .move[aria-pressed='true'] { border-color: var(--accent); }
  ul { list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: repeat(auto-fill, minmax(150px, 1fr)); gap: 8px; font-size: 14px; } li { display: flex; align-items: center; gap: 8px; }
  @media (max-width: 430px) { main { --held: 40px; } header { gap: 6px; } header > svg { width: 24px; } header button { font-size: 15px; padding-inline: 8px; } .hand { gap: 2px; } .hand .held { padding: 2px; } .hand > button:not(.held) { padding-inline: 8px; font-size: 15px; } }
  @media (min-width: 900px) { main { grid-template-columns: minmax(0, 1fr) 400px; gap: 16px 28px; padding-top: 16px; } header { grid-column: 1 / -1; } }
</style>
