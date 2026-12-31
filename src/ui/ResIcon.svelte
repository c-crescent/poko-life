<script lang="ts">
  import type { Res } from '../rules/data';
  import { RES_ICON, RES_SPRITE, itemUrl } from './art';
  let { res, size = 24 }: { res: Res; size?: number } = $props();
  let failed = $state(false);
  const file = $derived(RES_SPRITE[res]);
</script>

{#if file && !failed}
  <img src={itemUrl(file)} alt="" width={size} height={size} draggable="false" onerror={() => (failed = true)} />
{:else}
  <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden="true">{@html RES_ICON[res]}</svg>
{/if}

<style>
  img, svg { display: block; flex: none; object-fit: contain; }
</style>
