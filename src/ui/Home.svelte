<script lang="ts">
  import { D, type Zone } from '../rules/data';
  import * as P from '../rules/progress';
  import { game } from '../game.svelte';
  import { ZONE_ART } from './art';
  import Hearts from './Hearts.svelte';
  import Sprite from './Sprite.svelte';
  let { dex }: { dex: (z: Zone) => void } = $props();
  const living = (z: Zone, i: number) => game.p[z].slots[i].result;
  const inRegion = (r: string) => P.ZONES.filter(z => D.ZONES[z].region === r);
  const label = (z: Zone, i: number) => { const s = game.p[z].slots[i]; return `${D.ZONES[z].name} board ${i + 1}, ${s.play ? 'in progress' : s.result ? `${s.result.length} moved in, play again` : 'not played'}`; };
</script>

{#each D.REGIONS as r (r)}{const zones = $derived(inRegion(r))}
  <div class="region"><h1 class="grow">{r}</h1><p>{zones.reduce((a, z) => a + game.p[z].met.length, 0)} of {zones.reduce((a, z) => a + P.dex(z).length, 0)} met</p></div>
  <div class="zones">
    {#each zones as z (z)}{const p = $derived(game.p[z])}{const hearts = $derived(P.total(z, p))}{const next = $derived(p.slots.findIndex(s => s.play) >= 0 ? p.slots.findIndex(s => s.play) : p.slots.findIndex(s => !s.result))}
      <section class="zone">
        <svg viewBox="0 0 320 96" preserveAspectRatio="xMidYMax slice" aria-hidden="true">{@html ZONE_ART[z]}</svg>
        <div class="in">
          <div class="row"><h2 class="grow">{D.ZONES[z].name}</h2><strong>{p.met.length}/{P.dex(z).length} met</strong><strong>{hearts}/{P.most(z)} hearts</strong></div>
          <progress max={P.most(z)} value={hearts} aria-label="Hearts in the {D.ZONES[z].name}"></progress>
          <button class="dex" onclick={() => dex(z)} aria-label="Open the {D.ZONES[z].name} dex">{#each P.dex(z) as n (n)}<span class={{ full: P.hearts(p, n) === P.MAX_HEARTS }}><Sprite name={n} size={40} hidden={!p.met.includes(n)} /><Hearts n={P.hearts(p, n)} small /></span>{/each}</button>
          <h3>Boards</h3>
          <div class="slots">{#each p.slots as s, i (i)}<button class={{ going: s.play, done: s.result }} aria-label={label(z, i)} onclick={() => game.open(z, i)}><strong>{i + 1}</strong><span>{s.play ? 'Resume' : s.result ? `${living(z, i)!.length} in` : 'New'}</span></button>{/each}</div>
          {#if next >= 0}<button class="main" onclick={() => game.open(z, next)}>{p.slots[next].play ? 'Resume' : 'Play'} board {next + 1}</button>
          {:else}<p class="dim">{hearts === P.most(z) ? 'Every heart earned. This zone is complete.' : 'All boards played. Replay any of them for a better result.'}</p>{/if}
        </div>
      </section>{/each}
  </div>
{/each}

<style>
  h1 { font-size: 30px; line-height: 1.1; margin: 0; } .region { display: flex; align-items: baseline; gap: 12px; }
  .zones { display: grid; gap: 16px; grid-template-columns: repeat(auto-fit, minmax(min(100%, 310px), 1fr)); align-items: start; }
  .zone { background: var(--card); border: 1px solid var(--line); border-radius: 18px; overflow: hidden; } .zone > svg { display: block; width: 100%; height: 88px; }
  .in { padding: 12px; display: grid; gap: 10px; } h2 { font-size: 22px; } h3 { font-size: 15px; margin-bottom: -4px; } .row { gap: 12px; }
  .dex { display: grid; grid-template-columns: repeat(auto-fill, minmax(50px, 1fr)); gap: 8px 2px; padding: 8px 4px; font-weight: 400; } .dex span { display: grid; justify-items: center; border-radius: 8px; } .dex .full { background: light-dark(#fbdbe2, #55303a); }
  .slots { display: grid; grid-template-columns: repeat(auto-fit, minmax(38px, 1fr)); gap: 4px; } .slots button { display: grid; padding: 4px 0; line-height: 1.2; justify-items: center; background: none; } .slots span { font-size: 11px; font-weight: 400; }
  .slots .done { background: var(--soft); } .slots .going { border-color: var(--accent); box-shadow: 0 0 0 1px var(--accent); }
</style>
