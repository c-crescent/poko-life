<script lang="ts">
  import { flip } from 'svelte/animate';
  import { tick } from 'svelte';
  import { D } from '../rules/data';
  import * as E from '../rules/engine';
  import { game, zoneName } from '../game.svelte';
  import Badge from './Badge.svelte';
  import BuildSheet from './BuildSheet.svelte';
  import Cost from './Cost.svelte';
  import HomeCard from './HomeCard.svelte';
  import ManageSheet from './ManageSheet.svelte';
  import ProjectCard from './ProjectCard.svelte';
  import Scene from './Scene.svelte';
  import TerraSheet from './TerraSheet.svelte';
  import ZoneBadge from './ZoneBadge.svelte';
  import { ZONES } from './art';
  import { flipping, grow, popIn, popOut, screen, shrink } from './motion';

  const s = $derived(game.s);
  const zone = $derived(s.zones[game.zone] ? game.zone : 'meadow');
  const homes = $derived(s.homes.filter(h => h.zone === zone));
  const free = $derived(E.freePlots(s, zone));
  const paths = $derived(ZONES.filter(z => E.pathReady(s, z) && !s.projects.some(p => p.kind === 'path' && p.zone === z)));
  let was = -1;
  const from = $derived.by(() => { const i = ZONES.indexOf(zone), d = was < 0 ? 0 : Math.sign(i - was); was = i; return d; });
  const idle = $derived(s.projects.some(p => !E.projectRate(s, p)));
  /* The zone names and these two tabs stay pinned. Switching while they are pinned keeps them there, even when the new content is short. */
  let tabs: HTMLElement, body: HTMLElement;
  let hold = $state(false);
  async function change(to: () => void) {
    hold = body.getBoundingClientRect().top < tabs.getBoundingClientRect().bottom + 3;
    to();
    if (hold) { await tick(); body.scrollIntoView({ block: 'start' }); }
  }
  let building = $state<'build' | 'terra' | null>(null);
  let managing = $state<number | null>(null);

  let start: { x: number; y: number } | null = null;
  const down = (e: TouchEvent) => { start = e.touches.length === 1 && !(e.target as Element).closest('[popover]') ? { x: e.touches[0].clientX, y: e.touches[0].clientY } : null; };
  function up(e: TouchEvent) {
    if (!start || building || managing !== null) return;
    const dx = e.changedTouches[0].clientX - start.x, dy = e.changedTouches[0].clientY - start.y;
    start = null;
    if (Math.abs(dx) > 60 && Math.abs(dx) > 2 * Math.abs(dy)) change(() => game.step(dx < 0 ? 1 : -1));
  }
</script>

<div class="stack" in:screen role="group" aria-label="Zone" ontouchstart={down} ontouchend={up}>
  <div class="tabs">
    {#each ZONES as z (z)}{const there = $derived(game.waiting.filter(h => h.zone === z))}{const gifts = $derived(game.giftsIn(z).length)}
      <div class="tab"><button class={{ main: z === zone }} aria-pressed={z === zone} disabled={!s.zones[z]} onclick={() => change(() => game.show(z))}>{zoneName(z)}</button>
        <div class="badges"><ZoneBadge kind="gift" n={gifts} label="Collect {gifts} {gifts > 1 ? 'gifts' : 'gift'} in the {zoneName(z)}" onclick={() => game.collectGifts(z)} />
          <ZoneBadge kind="visitor" n={there.length} label="Greet a visitor in the {zoneName(z)}, {there.length} waiting" onclick={() => game.greet(there[0].id)} /></div></div>{/each}
  </div>
  {#key zone}<div in:screen={{ from }}><Scene {zone} /></div>{/key}
  <div class="views" bind:this={tabs}><div>
    <button aria-pressed={game.view === 'plots'} onclick={() => change(() => (game.view = 'plots'))}>Plots</button>
    <button aria-pressed={game.view === 'projects'} onclick={() => change(() => (game.view = 'projects'))}>Projects<Badge n={s.projects.length} what={idle ? 'under way, some waiting for a worker' : 'under way'} calm={!idle} /></button>
  </div></div>
  <div class={['body', { hold }]} bind:this={body}>
  {#if game.view === 'plots'}<div class="stack" in:screen={{ from: -1 }}>
    {#each paths as z (z)}{const c = $derived(D.ZONES[z].path!)}
      <div class="card" in:grow out:shrink><h3>Path to the {zoneName(z)}</h3><Cost cost={c.cost} minutes={c.min} />
        <button class="main" disabled={!E.canPay(s, c.cost)} onclick={() => game.begin({ type: 'path', zone: z })}>Build path</button></div>{/each}
    <div class="row"><h3 class="grow">{free} of {s.zones[zone].plots} plots free</h3><button class="main" onclick={() => (building = 'build')}>Build</button><button class="main" onclick={() => (building = 'terra')}>Terraform</button></div>
    {#key zone}<div class="cards" in:screen={{ from }}>{#each homes as h (h.id)}<div animate:flip={flipping} in:popIn out:popOut><HomeCard {h} manage={() => (managing = h.id)} /></div>{/each}</div>{/key}
  </div>{:else}<div class="stack" in:screen={{ from: 1 }}>
    {#each s.projects as p (p.id)}<ProjectCard {p} />{:else}<p class="dim empty">Nothing under way. Build or terraform from Plots to start something.</p>{/each}
  </div>{/if}
  </div>
</div>
{#if building === 'build'}<BuildSheet {zone} onclose={() => (building = null)} />{:else if building === 'terra'}<TerraSheet {zone} onclose={() => (building = null)} />{/if}
{#if managing !== null}<ManageSheet id={managing} onclose={() => (managing = null)} />{/if}

<style>
  /* Pinned under the header, one above the other. The padding hides whatever scrolls behind, and the margins take it back. */
  .tabs, .views { position: sticky; z-index: 3; background: var(--bg); }
  .tabs { top: var(--pin); margin: -16px 0 -8px; padding: 16px 0 8px; display: grid; grid-template-columns: repeat(3, 1fr); gap: 6px; }
  .views { top: calc(var(--pin) + 68px); margin-bottom: -8px; padding-bottom: 8px; } .views > div { display: grid; grid-template-columns: 1fr 1fr; gap: 4px; padding: 3px; border-radius: 13px; background: var(--soft); }
  .views button { position: relative; background: none; border-color: transparent; color: var(--dim); } .views button[aria-pressed='true'] { background: var(--card); border-color: var(--line); color: var(--accent); }
  .views :global(.badge) { position: absolute; top: 50%; translate: 0 -50%; margin-left: 8px; }
  .body { scroll-margin-top: calc(var(--cover) + 126px); } .hold { min-height: calc(100dvh - var(--bar) - 126px); }
  .empty { padding: 24px 12px; text-align: center; } .tab { position: relative; } .tab > button { width: 100%; padding: 6px 2px; font-size: 15px; }
  /* Out of the way of the name, so nothing moves when one appears. */
  .badges { position: absolute; top: -15px; right: -2px; display: flex; gap: 4px; }
  .cards { display: grid; gap: 10px; grid-template-columns: repeat(auto-fill, minmax(160px, 1fr)); } .cards > div { display: grid; }
</style>
