<script lang="ts">
  import { D, type HouseSize } from '../rules/data';
  import * as E from '../rules/engine';
  import { game, zoneName } from '../game.svelte';
  import Cost from './Cost.svelte';
  import Sheet from './Sheet.svelte';
  import { ZONES } from './art';
  let { id, onclose }: { id: number; onclose: () => void } = $props();

  const s = $derived(game.s);
  const h = $derived(E.home(s, id));
  const busy = $derived(E.busy(s, id));
  const next = $derived(h?.type === 'house' && h.size < 4 ? (h.size * 2 as HouseSize) : null);
  const lodgers = $derived(E.residents(s, id));
  const bring = $derived(h && E.freeBeds(s, h) > 0 ? E.keys(s.mons).filter(n => s.mons[n].home !== id) : []);
  const spare = $derived(h?.type === 'house' ? Object.keys(s.decor).filter(d => !h.decor.includes(d)) : []);
</script>

{#if h?.type === 'hab'}
  <Sheet title="Remove the {h.hab}?" {onclose}>
    <p>This frees its plot. You keep the plan{h.spent.star ? ' and get the Star Pieces back' : ''}, but not the other resources it cost.</p>
    <button class="main" onclick={() => { if (game.act({ type: 'removeHabitat', home: id })) onclose(); }}>Remove habitat</button>
  </Sheet>
{:else if h}
  <Sheet title="House for {h.size}, {zoneName(h.zone)}" {onclose}>
    {#if busy}<p class="hot">Work is under way here.</p>{/if}
    <section class="card"><h3>Who lives here</h3>
      <p>{lodgers.join(', ') || 'Nobody yet'}</p>
      {#if bring.length}<select value="" aria-label="Move someone in" onchange={e => { game.act({ type: 'move', who: e.currentTarget.value as (typeof bring)[number], home: id }); e.currentTarget.value = ''; }}>
        <option value="">Move someone in</option>{#each bring as n (n)}<option value={n}>{n}{E.suits(s, n, h.zone) ? ' (likes this land)' : ''}</option>{/each}</select>{/if}
    </section>
    {#if next}<section class="card"><h3>Upgrade to a house for {next}</h3><Cost cost={D.HOUSE[next].cost} minutes={D.HOUSE[next].min} />
      <button disabled={busy || !E.canPay(s, D.HOUSE[next].cost)} onclick={() => { if (game.act({ type: 'upgrade', home: id })) onclose(); }}>Upgrade</button></section>{/if}
    <section class="card"><h3>Decorations</h3><p class="dim">Any 3 different ones make it as comfortable as a habitat, worth 1 heart.</p>
      <div class="row">{#each h.decor as d (d)}<button onclick={() => game.act({ type: 'unplace', home: id, name: d })}>Take back {d}</button>{/each}
        {#each spare as d (d)}<button onclick={() => game.act({ type: 'place', home: id, name: d })}>Add {d}</button>{/each}</div>
      {#if !h.decor.length && !spare.length}<p class="dim">You have none. Crafters can make them, under Stores.</p>{/if}
    </section>
    {#if E.known(s, 'demolish')}<section class="card"><h3>Move or demolish</h3><p class="dim">Each takes {D.DEMOLISH_MIN} min of work. Demolishing returns every material.</p>
      <div class="row">{#each ZONES.filter(z => s.zones[z] && z !== h.zone) as z (z)}<button disabled={busy || E.freePlots(s, z) < 1} onclick={() => { if (game.act({ type: 'moveHouse', home: id, to: z })) onclose(); }}>Move to the {zoneName(z)}</button>{/each}
        <button disabled={busy || lodgers.length > 0} onclick={() => { if (game.act({ type: 'demolish', home: id })) onclose(); }}>Demolish</button></div>
      {#if lodgers.length}<p class="dim">Move everyone out before demolishing.</p>{/if}</section>{/if}
  </Sheet>
{/if}
