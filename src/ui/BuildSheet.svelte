<script lang="ts">
  import { D, type Zone } from '../rules/data';
  import * as E from '../rules/engine';
  import type { Command } from '../rules/engine';
  import { game, zoneName } from '../game.svelte';
  import Cost from './Cost.svelte';
  import Sheet from './Sheet.svelte';
  import Tile from './Tile.svelte';
  import { HAB_ICON, HOUSE_ICON } from './art';
  let { zone, onclose }: { zone: Zone; onclose: () => void } = $props();

  const start = (c: Command) => { if (game.begin(c)) onclose(); };
  const s = $derived(game.s);
  const free = $derived(E.freePlots(s, zone));
  const plans = $derived(s.plans.filter(h => D.HABITATS[h].zone === zone));
</script>

<Sheet title="Build in the {zoneName(zone)}" {onclose}>
  <p class={free ? 'dim' : 'hot'}>{free ? `${free} of ${s.zones[zone].plots} plots free.` : 'No free plots. Clear Land, under Terraform, adds one, up to 8.'}</p>
  {#each plans as hab (hab)}{const c = $derived(D.HABITATS[hab])}{const left = $derived(c.attracts.filter(a => !E.isTaken(s, a[0])).length)}
    <div class="card item"><Tile icon={HAB_ICON[hab]} /><div class="grow stack"><div><h3>{hab}</h3><span class="dim">{left ? `${left} still to attract` : 'Everyone here is collected'}{c.fire ? '. Needs a fire maker' : ''}</span></div><Cost cost={c.cost} minutes={c.min} /></div>
      <button class={{ main: left > 0 }} disabled={free < 1 || !E.canPay(s, c.cost)} aria-label="Build {hab}" onclick={() => start({ type: 'habitat', hab })}>Build</button></div>
  {:else}<p class="dim">No plans for this zone yet.</p>{/each}
  <div class="card item"><Tile icon={HOUSE_ICON} /><div class="grow stack"><div><h3>House for 1</h3><span class="dim">{E.known(s, 'build') ? 'Frees a habitat for someone new' : 'Needs a Pokémon who can build'}</span></div><Cost cost={D.HOUSE[1].cost} minutes={D.HOUSE[1].min} /></div>
    <button disabled={free < 1 || !E.canPay(s, D.HOUSE[1].cost)} aria-label="Build a house" onclick={() => start({ type: 'house', zone })}>Build</button></div>
</Sheet>

<style>
  .item { display: flex; align-items: center; gap: 12px; } .item .stack { gap: 6px; }
</style>
