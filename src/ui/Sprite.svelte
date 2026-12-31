<script lang="ts">
  import { prefersReducedMotion } from 'svelte/motion';
  import type { SpeciesName } from '../rules/data';
  import { devicePixelRatio } from 'svelte/reactivity/window';
  import { MOVING_SIZE, colourOf, modelUrl, movingUrl, spriteUrl } from './art';
  import { looks, type Look } from './looks.svelte';
  let { name, size = 64, hidden = false, look, alt = '' }: { name: SpeciesName | 'Ditto'; size?: number; hidden?: boolean; look?: Look; alt?: string } = $props();
  const pixel = $derived((look ?? looks.rest) === 'pixel');
  /* The moving 3D model or the moving sprite, as chosen in the settings. If that fails, the still sprite, then a plain icon. */
  let failed = $derived.by(() => { void pixel; return 0; });
  const model = $derived(!pixel && !failed);
  /* The large picture is not kept offline, so the small one shows until it has arrived. */
  const wanted = $derived(size > 100 && model && !prefersReducedMotion.current ? modelUrl(name, '-large') : '');
  let ready = $state('');
  $effect(() => { if (!wanted) return; const url = wanted, i = new Image(); i.onload = () => (ready = url); i.src = url; return () => (i.onload = null); });
  const moving = $derived(pixel && !failed && !prefersReducedMotion.current);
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
    <img class={{ hidden, model, crisp: crisp && !model }} src={model ? (prefersReducedMotion.current ? modelUrl(name, '-still') : wanted && ready === wanted ? wanted : modelUrl(name)) : moving ? movingUrl(name) : spriteUrl(name)} {alt} style={model ? '' : `width:${w}px;height:${h}px`} draggable="false" onerror={() => (failed = model || moving ? 1 : 2)} />
  {/if}
</span>

<style>
  .box { display: flex; justify-content: center; align-items: flex-end; flex: none; }
  img { display: block; flex: none; transition: filter var(--reveal) ease; } .crisp { image-rendering: pixelated; }
  /* Models all fill the box, standing on its bottom edge. */
  .model { width: 100%; height: 100%; object-fit: contain; object-position: bottom; }
  img.hidden { filter: brightness(0) opacity(.55); }
  @media (prefers-color-scheme: dark) { img.hidden { filter: brightness(0) invert(1) opacity(.45); } }
  .stand-in { display: grid; place-items: center; width: 100%; height: 100%; border-radius: 50%; background: var(--c); color: #fff; font-weight: 700; scale: .75; }
  .stand-in.hidden { background: var(--dim); }
</style>
