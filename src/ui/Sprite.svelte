<script lang="ts">
  import type { SpeciesName } from '../rules/data';
  import { colourOf, spriteUrl } from './art';
  let { name, size = 64, hidden = false, alt = '' }: { name: SpeciesName | 'Ditto'; size?: number; hidden?: boolean; alt?: string } = $props();
  let failed = $state(false);
</script>

{#if failed}
  <span class={['stand-in', { hidden }]} role={alt ? 'img' : undefined} aria-label={alt || undefined} style="width:{size}px;height:{size}px;--c:{colourOf(name)};font-size:{size * 0.36}px">{hidden ? '?' : name.slice(0, 2)}</span>
{:else}
  <img class={{ hidden }} src={spriteUrl(name)} {alt} width={size} height={size} draggable="false" onerror={() => (failed = true)} />
{/if}

<style>
  img { image-rendering: pixelated; display: block; flex: none; transition: filter .9s ease; }
  img.hidden { filter: brightness(0) opacity(.55); }
  @media (prefers-color-scheme: dark) { img.hidden { filter: brightness(0) invert(1) opacity(.45); } }
  .stand-in { display: inline-grid; place-items: center; border-radius: 50%; background: var(--c); color: #fff; font-weight: 700; flex: none; scale: .75; }
  .stand-in.hidden { background: var(--dim); }
</style>
