<script lang="ts">
  import { MediaQuery } from 'svelte/reactivity';
  import { registerSW } from 'virtual:pwa-register';
  import { game, type Panel } from './game.svelte';
  import ArrivalSheet from './ui/ArrivalSheet.svelte';
  import More from './ui/More.svelte';
  import Plans from './ui/Plans.svelte';
  import Stores from './ui/Stores.svelte';
  import TopBar from './ui/TopBar.svelte';
  import Workers from './ui/Workers.svelte';
  import ZoneView from './ui/ZoneView.svelte';
  import { NAV_ICON, RES_NAME, ZONES, listOf, time } from './ui/art';

  const wide = new MediaQuery('min-width: 960px');
  const NAV: [Panel, string][] = [['zone', 'Zones'], ['workers', 'Workers'], ['plans', 'Plans'], ['stores', 'Stores'], ['more', 'More']];
  const panel = $derived(wide.current && game.panel === 'zone' ? 'workers' : game.panel);
  const badge = $derived<Partial<Record<Panel, number>>>({ zone: game.waiting.length, workers: game.idle.length });
  let update = $state(false);
  const reload = registerSW({ onNeedRefresh() { update = true; } });
  game.start();

  function key(e: KeyboardEvent) {
    if (e.ctrlKey || e.metaKey || e.altKey || e.repeat || game.elsewhere || document.querySelector('dialog[open]') || /INPUT|SELECT|TEXTAREA/.test((e.target as HTMLElement).tagName)) return;
    const k = e.key.toLowerCase(), z = ZONES[+k - 1];
    if (z) game.show(z);
    else if (k === 'g') game.greetNext();
    else if (k === 'b') game.act({ type: 'boost' });
    else if (k === 's') game.act({ type: 'speed', x: 3 - game.s.speed });
  }
  function open(p: Panel) { game.panel = p; if (!wide.current) scrollTo(0, 0); }
</script>

<svelte:window onkeydown={key} />

{#if game.elsewhere}
  <main class="stack alone"><h2>Poko-Life is open in another tab</h2><p>Only one tab can play at a time, so your save stays safe.</p><button class="main" onclick={() => game.claim(true)}>Play here instead</button></main>
{:else}
  <TopBar />
  <main>
    {#if update}<div class="card notice row"><span class="grow">A new version is ready.</span><button class="main" onclick={() => { game.save(); reload(true); }}>Update</button></div>{/if}
    {#if game.report}{const r = $derived(game.report)}
      <div class="card notice row"><p class="grow"><strong>You were away {time(r.minutes)}.</strong> {r.visitors ? `${r.visitors} new ${r.visitors > 1 ? 'visitors' : 'visitor'}.` : 'Nobody new came.'} {r.got.length ? `Gained ${listOf(r.got.map(([k, n]) => `${n} ${RES_NAME[k].toLowerCase()}`))}.` : ''}</p><button onclick={() => (game.report = null)}>OK</button></div>{/if}
    {#if game.waiting.length || game.gifts.length}<div class="row notice">
      {#if game.waiting.length}<button class="main grow" onclick={() => game.greetNext()}>Greet next visitor ({game.waiting.length} waiting)</button>{/if}
      {#if game.gifts.length}<button class="main grow" onclick={() => game.collectGifts()}>Collect {game.gifts.length} {game.gifts.length > 1 ? 'gifts' : 'gift'}</button>{/if}</div>{/if}
    {#if wide.current || panel === 'zone'}<ZoneView />{/if}
    <div class="side" hidden={!wide.current && panel === 'zone'}>
      {#if wide.current}{@render nav()}{/if}
      {#if panel === 'workers'}<Workers />{:else if panel === 'plans'}<Plans />{:else if panel === 'stores'}<Stores />{:else if panel === 'more'}<More />{/if}
    </div>
  </main>
  {#if !wide.current}{@render nav()}{/if}
  {#if game.arrival}{#key game.arrival.name}<ArrivalSheet a={game.arrival} onclose={() => (game.arrival = null)} />{/key}{/if}
{/if}
<div class={['toast', { on: game.note }]} role="status">{game.note}</div>

{#snippet nav()}
  <nav aria-label="Screens">
    {#each NAV.filter(n => !wide.current || n[0] !== 'zone') as [p, label] (p)}
      <button aria-current={panel === p ? 'page' : undefined} onclick={() => open(p)}>
        <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">{@html NAV_ICON[p]}</svg>{label}
        {#if badge[p]}<span class="badge">{badge[p]}<span class="sr">{p === 'zone' ? ' waiting' : ' idle'}</span></span>{/if}
      </button>{/each}
  </nav>
{/snippet}

<style>
  main { padding: 12px 12px calc(88px + env(safe-area-inset-bottom)); display: grid; gap: 12px; align-items: start; max-width: 1280px; margin: 0 auto; }
  .alone { min-height: 100dvh; align-content: center; justify-items: center; text-align: center; }
  .side { display: grid; gap: 12px; } .side[hidden] { display: none; }
  nav { position: fixed; inset: auto 0 0; background: var(--card); border-top: 1px solid var(--line); display: grid; grid-auto-flow: column; grid-auto-columns: 1fr; padding: 4px 4px calc(4px + env(safe-area-inset-bottom)); z-index: 5; }
  nav button { background: none; border: 0; display: grid; justify-items: center; font-size: 13px; padding: 4px; position: relative; color: var(--dim); }
  nav button[aria-current] { color: var(--accent); background: var(--soft); } nav svg { fill: currentColor; }
  nav .badge { position: absolute; top: 2px; left: calc(50% + 8px); }
  .toast { position: fixed; left: 50%; translate: -50% 0; bottom: calc(84px + env(safe-area-inset-bottom)); background: var(--ink); color: var(--bg); padding: 10px 16px; border-radius: 12px; width: max-content; max-width: calc(100% - 24px); z-index: 9; opacity: 0; pointer-events: none; transition: opacity .2s; }
  .toast.on { opacity: 1; }
  @media (min-width: 960px) {
    main { grid-template-columns: minmax(0, 3fr) minmax(0, 2fr); padding-bottom: 24px; gap: 16px 24px; }
    .notice { grid-column: 1 / -1; }
    nav { position: static; border: 1px solid var(--line); border-radius: 14px; }
  }
</style>
