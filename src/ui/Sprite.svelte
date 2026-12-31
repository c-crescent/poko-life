<script lang="ts">
  import { prefersReducedMotion } from 'svelte/motion';
  import type { SpeciesName } from '../rules/data';
  import { MOVING_SIZE, colourOf, movingUrl, spriteUrl } from './art';
  let { name, size = 64, hidden = false, alt = '' }: { name: SpeciesName | 'Ditto'; size?: number; hidden?: boolean; alt?: string } = $props();
  /* Moving sprite first, then the still one, then a plain icon. */
  let failed = $state(0);
  const moving = $derived(!failed && !prefersReducedMotion.current);
  // Moving sprites are cropped tight, so one scale for all keeps a Diglett smaller than an Onix.
  const scale = $derived(size / Math.max(64, ...MOVING_SIZE[name]));
  const [w, h] = $derived(moving ? MOVING_SIZE[name].map(x => Math.round(x * scale)) : [size, size]);
</script>

<span class="box" style="width:{size}px;height:{size}px">
  {#if failed > 1}
    <span class={['stand-in', { hidden }]} role={alt ? 'img' : undefined} aria-label={alt || undefined} style="--c:{colourOf(name)};font-size:{size * 0.36}px">{hidden ? '?' : name.slice(0, 2)}</span>
  {:else}
    <img class={{ hidden }} src={moving ? movingUrl(name) : spriteUrl(name)} {alt} width={w} height={h} draggable="false" onerror={() => (failed = moving ? 1 : 2)} />
  {/if}
</span>

<style>
  .box { display: flex; justify-content: center; align-items: flex-end; flex: none; }
  img { image-rendering: pixelated; display: block; flex: none; transition: filter .9s ease; }
  img.hidden { filter: brightness(0) opacity(.55); }
  @media (prefers-color-scheme: dark) { img.hidden { filter: brightness(0) invert(1) opacity(.45); } }
  .stand-in { display: grid; place-items: center; width: 100%; height: 100%; border-radius: 50%; background: var(--c); color: #fff; font-weight: 700; scale: .75; }
  .stand-in.hidden { background: var(--dim); }
</style>
