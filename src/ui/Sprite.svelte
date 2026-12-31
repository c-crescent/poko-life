<script lang="ts">
  import { prefersReducedMotion } from 'svelte/motion';
  import type { SpeciesName } from '../rules/data';
  import { devicePixelRatio } from 'svelte/reactivity/window';
  import { MOVING_SIZE, colourOf, movingUrl, spriteUrl } from './art';
  let { name, size = 64, hidden = false, alt = '' }: { name: SpeciesName | 'Ditto'; size?: number; hidden?: boolean; alt?: string } = $props();
  /* Moving sprite first, then the still one, then a plain icon. */
  let failed = $state(0);
  const moving = $derived(!failed && !prefersReducedMotion.current);
  /* Sprites are cropped tight and share one scale, so a Diglett stays smaller than an Onix. Each sprite pixel covers
     a whole number of screen pixels. The largest may spill a little outside the box, or drop to a smaller scale. */
  const [scale, crisp] = $derived.by(() => {
    const dpr = devicePixelRatio.current ?? 1, big = Math.max(...MOVING_SIZE[name]), room = size * (size > 100 ? 1.06 : 1.28), fit = Math.min(size / 64, size / big);
    for (let n = Math.round((size / 64) * dpr); n > 0 && n / dpr >= fit * 0.75; n--) if ((big * n) / dpr <= room) return [n / dpr, true];
    return [fit, false];
  });
  const [w, h] = $derived(MOVING_SIZE[name].map(x => x * scale));
</script>

<span class="box" style="width:{size}px;height:{size}px">
  {#if failed > 1}
    <span class={['stand-in', { hidden }]} role={alt ? 'img' : undefined} aria-label={alt || undefined} style="--c:{colourOf(name)};font-size:{size * 0.36}px">{hidden ? '?' : name.slice(0, 2)}</span>
  {:else}
    <img class={{ hidden, crisp }} src={moving ? movingUrl(name) : spriteUrl(name)} {alt} style="width:{w}px;height:{h}px" draggable="false" onerror={() => (failed = moving ? 1 : 2)} />
  {/if}
</span>

<style>
  .box { display: flex; justify-content: center; align-items: flex-end; flex: none; }
  img { display: block; flex: none; transition: filter var(--reveal) ease; } .crisp { image-rendering: pixelated; }
  img.hidden { filter: brightness(0) opacity(.55); }
  @media (prefers-color-scheme: dark) { img.hidden { filter: brightness(0) invert(1) opacity(.45); } }
  .stand-in { display: grid; place-items: center; width: 100%; height: 100%; border-radius: 50%; background: var(--c); color: #fff; font-weight: 700; scale: .75; }
  .stand-in.hidden { background: var(--dim); }
</style>
