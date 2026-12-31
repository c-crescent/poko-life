<script lang="ts">
  import { D } from '../rules/data';
  import * as E from '../rules/engine';
  import { game, zoneName } from '../game.svelte';
  import BuildSheet from './BuildSheet.svelte';
  import Cost from './Cost.svelte';
  import HomeCard from './HomeCard.svelte';
  import ManageSheet from './ManageSheet.svelte';
  import ProjectCard from './ProjectCard.svelte';
  import Scene from './Scene.svelte';
  import { ZONES } from './art';

  const s = $derived(game.s);
  const zone = $derived(s.zones[game.zone] ? game.zone : 'meadow');
  const homes = $derived(s.homes.filter(h => h.zone === zone));
  const free = $derived(E.freePlots(s, zone));
  const paths = $derived(ZONES.filter(z => E.pathReady(s, z) && !s.projects.some(p => p.kind === 'path' && p.zone === z)));
  let building = $state(false);
  let managing = $state<number | null>(null);

  let from: { x: number; y: number } | null = null;
  const down = (e: TouchEvent) => { from = e.touches.length === 1 ? { x: e.touches[0].clientX, y: e.touches[0].clientY } : null; };
  function up(e: TouchEvent) {
    if (!from || building || managing !== null) return;
    const dx = e.changedTouches[0].clientX - from.x, dy = e.changedTouches[0].clientY - from.y;
    from = null;
    if (Math.abs(dx) > 60 && Math.abs(dx) > 2 * Math.abs(dy)) game.step(dx < 0 ? 1 : -1);
  }
</script>

<div class="stack" role="group" aria-label="Zone" ontouchstart={down} ontouchend={up}>
  <div class="tabs">
    {#each ZONES as z (z)}{const n = $derived(game.waiting.filter(h => h.zone === z).length)}
      <button class={{ main: z === zone }} aria-pressed={z === zone} disabled={!s.zones[z]} onclick={() => game.show(z)}>{zoneName(z)}{#if n}<span class="badge" aria-label="{n} waiting">{n}</span>{/if}</button>{/each}
  </div>
  <Scene {zone} />
  {#each paths as z (z)}{const c = $derived(D.ZONES[z].path!)}
    <div class="card"><h3>Path to the {zoneName(z)}</h3><Cost cost={c.cost} minutes={c.min} />
      <button class="main" disabled={!E.canPay(s, c.cost)} onclick={() => game.act({ type: 'path', zone: z })}>Build path</button></div>{/each}
  {#each s.projects as p (p.id)}<ProjectCard {p} />{/each}
  <div class="row"><h3 class="grow">{free} of {s.zones[zone].plots} plots free</h3><button class="main" onclick={() => (building = true)}>Build or terraform</button></div>
  <div class="cards">{#each homes as h (h.id)}<HomeCard {h} manage={() => (managing = h.id)} />{/each}</div>
</div>
{#if building}<BuildSheet {zone} onclose={() => (building = false)} />{/if}
{#if managing !== null}<ManageSheet id={managing} onclose={() => (managing = null)} />{/if}

<style>
  .tabs { display: grid; grid-template-columns: repeat(3, 1fr); gap: 6px; } .tabs button { display: flex; gap: 6px; align-items: center; justify-content: center; padding: 6px 2px; font-size: 15px; } .tabs .badge { flex: none; }
  .cards { display: grid; gap: 10px; grid-template-columns: repeat(auto-fill, minmax(160px, 1fr)); }
</style>
