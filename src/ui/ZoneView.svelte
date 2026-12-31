<script lang="ts">
  import { flip } from 'svelte/animate';
  import { D } from '../rules/data';
  import * as E from '../rules/engine';
  import { game, zoneName } from '../game.svelte';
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
  let building = $state<'build' | 'terra' | null>(null);
  let managing = $state<number | null>(null);

  let start: { x: number; y: number } | null = null;
  const down = (e: TouchEvent) => { start = e.touches.length === 1 && !(e.target as Element).closest('[popover]') ? { x: e.touches[0].clientX, y: e.touches[0].clientY } : null; };
  function up(e: TouchEvent) {
    if (!start || building || managing !== null) return;
    const dx = e.changedTouches[0].clientX - start.x, dy = e.changedTouches[0].clientY - start.y;
    start = null;
    if (Math.abs(dx) > 60 && Math.abs(dx) > 2 * Math.abs(dy)) game.step(dx < 0 ? 1 : -1);
  }
</script>

<div class="stack" in:screen role="group" aria-label="Zone" ontouchstart={down} ontouchend={up}>
  <div class="tabs">
    {#each ZONES as z (z)}{const there = $derived(game.waiting.filter(h => h.zone === z))}{const gifts = $derived(game.giftsIn(z).length)}
      <div class="tab"><button class={{ main: z === zone }} aria-pressed={z === zone} disabled={!s.zones[z]} onclick={() => game.show(z)}>{zoneName(z)}</button>
        <div class="badges"><ZoneBadge kind="gift" n={gifts} label="Collect {gifts} {gifts > 1 ? 'gifts' : 'gift'} in the {zoneName(z)}" onclick={() => game.collectGifts(z)} />
          <ZoneBadge kind="visitor" n={there.length} label="Greet a visitor in the {zoneName(z)}, {there.length} waiting" onclick={() => game.greet(there[0].id)} /></div></div>{/each}
  </div>
  {#key zone}<div in:screen={{ from }}><Scene {zone} /></div>{/key}
  {#each paths as z (z)}{const c = $derived(D.ZONES[z].path!)}
    <div class="card" in:grow out:shrink><h3>Path to the {zoneName(z)}</h3><Cost cost={c.cost} minutes={c.min} />
      <button class="main" disabled={!E.canPay(s, c.cost)} onclick={() => game.act({ type: 'path', zone: z })}>Build path</button></div>{/each}
  {#each s.projects as p (p.id)}<ProjectCard {p} />{/each}
  <div class="row"><h3 class="grow">{free} of {s.zones[zone].plots} plots free</h3><button class="main" onclick={() => (building = 'build')}>Build</button><button class="main" onclick={() => (building = 'terra')}>Terraform</button></div>
  {#key zone}<div class="cards" in:screen={{ from }}>{#each homes as h (h.id)}<div animate:flip={flipping} in:popIn out:popOut><HomeCard {h} manage={() => (managing = h.id)} /></div>{/each}</div>{/key}
</div>
{#if building === 'build'}<BuildSheet {zone} onclose={() => (building = null)} />{:else if building === 'terra'}<TerraSheet {zone} onclose={() => (building = null)} />{/if}
{#if managing !== null}<ManageSheet id={managing} onclose={() => (managing = null)} />{/if}

<style>
  .tabs { display: grid; grid-template-columns: repeat(3, 1fr); gap: 6px; } .tab { position: relative; } .tab > button { width: 100%; padding: 6px 2px; font-size: 15px; }
  /* Out of the way of the name, so nothing moves when one appears. */
  .badges { position: absolute; top: -15px; right: -2px; display: flex; gap: 4px; }
  .cards { display: grid; gap: 10px; grid-template-columns: repeat(auto-fill, minmax(160px, 1fr)); } .cards > div { display: grid; }
</style>
