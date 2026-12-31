<script lang="ts">
  import type { Cost, Res } from '../rules/data';
  import { cap } from '../rules/engine';
  import { game } from '../game.svelte';
  import ResIcon from './ResIcon.svelte';
  import { RES_NAME } from './art';
  let { cost, minutes }: { cost: Cost; minutes?: number } = $props();
  const list = $derived(Object.entries(cost) as [Res, number][]);
  const tooBig = $derived(list.some(([r, n]) => n > cap(game.s, r)));
</script>

<span class="cost">
  {#each list as [r, n] (r)}<span class={{ hot: game.s.res[r] < n }}><ResIcon res={r} size={20} />{n}<span class="sr"> {RES_NAME[r]}{game.s.res[r] < n ? ', not enough' : ''}</span></span>{/each}
  {#if minutes}<span class="dim">{list.length ? '' : 'Free, '}{minutes} min of work</span>{/if}
  {#if tooBig}<span class="hot">Needs bigger storage</span>{/if}
</span>

<style>
  .cost { display: flex; flex-wrap: wrap; gap: 2px 12px; font-weight: 500; font-size: 15px; }
  .cost > span { display: inline-flex; align-items: center; gap: 4px; }
</style>
