<script lang="ts">
  import { D, type Zone } from '../rules/data';
  import * as P from '../rules/progress';
  import { game } from '../game.svelte';
  import { MAP_ART, MAP_SPOT, ZONE_ART } from './art';
  import Hearts from './Hearts.svelte';
  import Piece from './Piece.svelte';
  import Sprite from './Sprite.svelte';
  import Tiles from './Tiles.svelte';
  let { dex }: { dex: (z: Zone) => void } = $props();
  const z = $derived(game.spot), p = $derived(game.p[z]), name = $derived(D.ZONES[z].name);
  const region = $derived(D.ZONES[z].region), zones = $derived(P.ZONES.filter(x => D.ZONES[x].region === region));
  const hearts = $derived(P.total(z, p)), going = $derived(p.slots.findIndex(s => s.play)), next = $derived(going >= 0 ? going : p.slots.findIndex(s => !s.result));
  const label = (i: number) => { const s = p.slots[i]; return `${name} board ${i + 1}, ${s.play ? 'in progress' : s.result ? `${s.result.length} moved in, play again` : 'not played'}`; };
</script>

<div class="home">
  <section class="region">
    <div class="row"><h1 class="grow">{region}</h1><p>{zones.reduce((a, x) => a + game.p[x].met.length, 0)} of {zones.reduce((a, x) => a + P.dex(x).length, 0)} met</p></div>
    <div class="map">
      <svg viewBox="0 0 320 170" preserveAspectRatio="none" aria-hidden="true">{@html MAP_ART}</svg>
      {#each zones as x (x)}<button style="left:{MAP_SPOT[x][0]}%;top:{MAP_SPOT[x][1]}%" aria-pressed={x === z} onclick={() => { game.spot = x; game.save(); }}><Piece piece={D.ZONES[x].fixed} size="26px" /><strong>{D.ZONES[x].name}</strong><span>{game.p[x].met.length}/{P.dex(x).length} met</span></button>{/each}
    </div>
  </section>
  <section class="zone">
    <svg viewBox="0 0 320 96" preserveAspectRatio="xMidYMax slice" aria-hidden="true">{@html ZONE_ART[z]}</svg>
    <div class="in">
      <div class="row"><h2 class="grow">{name}</h2><strong>{p.met.length}/{P.dex(z).length} met</strong><strong>{hearts}/{P.most(z)} hearts</strong></div>
      <progress max={P.most(z)} value={hearts} aria-label="Hearts in {name}"></progress>
      <div class="slots">{#each p.slots as s, i (i)}<button class={{ going: s.play, done: s.result }} aria-label={label(i)} onclick={() => game.open(z, i)}><strong>{i + 1}</strong><span>{s.play ? 'Resume' : s.result ? `${s.result.length} in` : 'New'}</span></button>{/each}</div>
      {#if next >= 0}<button class="main" onclick={() => game.open(z, next)}>{p.slots[next].play ? 'Resume' : 'Play'} board {next + 1}</button>
      {:else}<p class="dim">{hearts === P.most(z) ? 'Every heart earned. This zone is complete.' : 'All boards played. Replay any of them for a better result.'}</p>{/if}
      <button class="dex" onclick={() => dex(z)} aria-label="Open the {name} dex">{#each P.dex(z) as n (n)}<span class={{ full: P.hearts(p, n) === P.MAX_HEARTS }}><Sprite name={n} size={40} hidden={!p.met.includes(n)} /><Hearts n={P.hearts(p, n)} small /></span>{/each}</button>
      <Tiles zone={z} />
    </div>
  </section>
</div>

<style>
  .home { display: grid; gap: 16px; align-items: start; } .region { display: grid; gap: 8px; } h1 { font-size: 30px; line-height: 1.1; margin: 0; }
  .map { position: relative; border-radius: 18px; overflow: hidden; border: 1px solid var(--line); } .map svg { display: block; width: 100%; } .map > svg { height: auto; min-height: 220px; }
  .map button { position: absolute; width: max-content; translate: -50% -50%; display: grid; justify-items: center; padding: 4px 6px; line-height: 1.15; font-size: 12px; white-space: nowrap; background: var(--card); border: 2px solid var(--line); border-radius: 12px; } .map button span { font-weight: 400; } .map button > :global(svg) { width: 26px; }
  .map button[aria-pressed='true'] { border-color: var(--accent); box-shadow: 0 0 0 2px var(--accent); }
  .zone { background: var(--card); border: 1px solid var(--line); border-radius: 18px; overflow: hidden; } .zone > svg { display: block; width: 100%; height: 88px; }
  .in { padding: 12px; display: grid; gap: 10px; } h2 { font-size: 22px; } .row { gap: 12px; }
  .dex { display: grid; grid-template-columns: repeat(auto-fill, minmax(50px, 1fr)); gap: 8px 2px; padding: 8px 4px; font-weight: 400; } .dex span { display: grid; justify-items: center; border-radius: 8px; } .dex .full { background: light-dark(#fbdbe2, #55303a); }
  .slots { display: grid; grid-template-columns: repeat(auto-fit, minmax(38px, 1fr)); gap: 4px; } .slots button { display: grid; padding: 4px 0; line-height: 1.2; justify-items: center; background: none; } .slots span { font-size: 11px; font-weight: 400; }
  .slots .done { background: var(--soft); } .slots .going { border-color: var(--accent); box-shadow: 0 0 0 1px var(--accent); }
  @media (min-width: 900px) { .home { grid-template-columns: minmax(0, 1fr) 420px; gap: 28px; } .map button { font-size: 14px; } }
</style>
