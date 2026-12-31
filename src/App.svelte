<script lang="ts">
  import { MediaQuery } from 'svelte/reactivity';
  import { registerSW } from 'virtual:pwa-register';
  import { game, type Panel } from './game.svelte';
  import ArrivalSheet from './ui/ArrivalSheet.svelte';
  import Badge from './ui/Badge.svelte';
  import More from './ui/More.svelte';
  import Plans from './ui/Plans.svelte';
  import Stores from './ui/Stores.svelte';
  import Toast from './ui/Toast.svelte';
  import TopBar from './ui/TopBar.svelte';
  import Workers from './ui/Workers.svelte';
  import ZoneView from './ui/ZoneView.svelte';
  import { dropOut, popIn, screen } from './ui/motion';
  import { NAV_ICON, RES_NAME, ZONES, listOf, time } from './ui/art';

  const wide = new MediaQuery('min-width: 960px');
  const NAV: [Panel, string][] = [['zone', 'Zones'], ['workers', 'Workers'], ['plans', 'Plans'], ['stores', 'Stores'], ['more', 'More']];
  const panel = $derived(wide.current && game.panel === 'zone' ? 'workers' : game.panel);
  const badge = $derived<Partial<Record<Panel, number>>>({ zone: game.waiting.length, workers: game.idle.length });
  let update = $state(false);
  const reload = registerSW({ onNeedRefresh() { update = true; } });
  game.start();

  function key(e: KeyboardEvent) {
    if (e.ctrlKey || e.metaKey || e.altKey || e.repeat || game.elsewhere || document.querySelector('dialog[open], [role=listbox]:popover-open') || /INPUT|SELECT|TEXTAREA/.test((e.target as HTMLElement).tagName)) return;
    const k = e.key.toLowerCase(), z = ZONES[+k - 1];
    if (z) game.show(z);
    else if (k === 'g') game.greetNext();
    else if (k === 'b') game.act({ type: 'boost' });
    else if (k === 's') game.act({ type: 'speed', x: 3 - game.s.speed });
  }
  let side = $state<HTMLElement>();
  /* A new screen starts at its top. On wide screens that is just under the header, where the screen buttons stay. */
  function open(p: Panel) { game.panel = p; scrollTo(0, wide.current && side ? Math.min(scrollY, side.offsetTop - 68) : 0); }
</script>

<svelte:window onkeydown={key} />

{#if game.elsewhere}
  <main class="stack alone"><h2>Poko-Life is open in another tab</h2><p>Only one tab can play at a time, so your save stays safe.</p><button class="main" onclick={() => game.claim(true)}>Play here instead</button></main>
{:else}
  <TopBar />
  <main>
    <!-- Always here, so a new visitor or gift never pushes the page down. -->
    <div class="actions">
      <button class={{ main: game.waiting.length }} disabled={!game.waiting.length} onclick={() => game.greetNext()}>{game.waiting.length ? 'Greet visitor' : 'No visitors yet'}<Badge n={game.waiting.length} what="waiting" /></button>
      <button class={{ main: game.gifts.length }} disabled={!game.gifts.length} onclick={() => game.collectGifts()}>{game.gifts.length ? 'Collect gifts' : 'No gifts yet'}<Badge n={game.gifts.length} what="ready" /></button>
    </div>
    {#if wide.current || panel === 'zone'}{#key game.epoch}<ZoneView />{/key}{/if}
    <div class="side" bind:this={side} hidden={!wide.current && panel === 'zone'}>
      {#if wide.current}{@render nav()}{/if}
      {#key panel}<div in:screen>{#if panel === 'workers'}<Workers />{:else if panel === 'plans'}<Plans />{:else if panel === 'stores'}<Stores />{:else if panel === 'more'}<More />{/if}</div>{/key}
    </div>
  </main>
  {#if !wide.current}{@render nav()}{/if}
  <div class="float">
    {#if update}<div class="card row" in:popIn out:dropOut><span class="grow">A new version is ready.</span><button class="main" onclick={() => { game.save(); reload(true); }}>Update</button></div>{/if}
    {#if game.report}{const r = $derived(game.report)}
      <div class="card row" in:popIn out:dropOut><p class="grow"><strong>You were away {time(r.minutes)}.</strong> {r.visitors ? `${r.visitors} new ${r.visitors > 1 ? 'visitors' : 'visitor'}.` : 'Nobody new came.'} {r.got.length ? `Gained ${listOf(r.got.map(([k, n]) => `${n} ${RES_NAME[k].toLowerCase()}`))}.` : ''}</p><button onclick={() => (game.report = null)}>OK</button></div>{/if}
  </div>
  {#if game.arrival}<ArrivalSheet a={game.arrival} onclose={() => (game.arrival = null)} />{/if}
{/if}
<Toast />

{#snippet nav()}
  <nav aria-label="Screens">
    {#each NAV.filter(n => !wide.current || n[0] !== 'zone') as [p, label] (p)}
      <button aria-current={panel === p ? 'page' : undefined} onclick={() => open(p)}>
        <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">{@html NAV_ICON[p]}</svg>{label}
        <Badge n={badge[p] ?? 0} what={p === 'zone' ? 'waiting' : 'idle'} />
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
  nav :global(.badge) { position: absolute; top: 2px; left: calc(50% + 8px); }
  .actions { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; } .actions button { display: flex; gap: 8px; align-items: center; justify-content: center; padding-inline: 6px; }
  .float { position: fixed; z-index: 6; inset: auto 12px calc(76px + env(safe-area-inset-bottom)); display: grid; gap: 8px; max-width: 560px; margin: 0 auto; pointer-events: none; }
  .float .card { display: flex; flex-wrap: nowrap; pointer-events: auto; box-shadow: 0 6px 24px rgb(0 0 0 / .2); }
  @media (min-width: 960px) {
    .float { bottom: 24px; }
    main { grid-template-columns: minmax(0, 3fr) minmax(0, 2fr); padding-bottom: 24px; gap: 16px 24px; }
    .actions { grid-column: 1 / -1; }
    .side { align-self: stretch; align-content: start; }
    nav { position: sticky; inset: calc(68px + env(safe-area-inset-top)) auto auto; z-index: 4; padding: 4px; border: 1px solid var(--line); border-radius: 14px; }
  }
</style>
