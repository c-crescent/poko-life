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

  const s = $derived(game.s);
  const free = $derived(E.freePlots(s, zone));
  const plans = $derived(s.plans.filter(h => D.HABITATS[h].zone === zone));
  const terra = $derived(E.keys(D.TERRA).filter(n => !E.terraProblem(s, zone, n)));
  const effect = (n: keyof typeof D.TERRA) => { const e = D.TERRA[n]; if (!e) return 'Adds a plot'; const to = E.plannedLand(s, zone)[e[0]] + e[1]; return to ? `Makes the land ${D.AXES[e[0]][to > 0 ? 1 : 0]}` : `Land no longer ${D.AXES[e[0]][e[1] > 0 ? 0 : 1]}`; };
  function go(c: Command) {
    if (!game.act(c)) return;
    // A new project needs a worker, so an idle Ditto starts on it at once.
    const p = s.projects[s.projects.length - 1];
    if (!s.ditto.task && !E.taskProblem(s, 'Ditto', { job: 'project', id: p.id })) game.assign('Ditto', { job: 'project', id: p.id });
    onclose();
  }
</script>

<Sheet title="Build in the {zoneName(zone)}" {onclose}>
  <p class={free ? 'dim' : 'hot'}>{free ? `${free} of ${s.zones[zone].plots} plots free.` : 'No free plots. Clear Land adds one, up to 8.'}</p>
  {#each plans as hab (hab)}{const c = $derived(D.HABITATS[hab])}{const left = $derived(c.attracts.filter(a => !E.isTaken(s, a[0])).length)}
    <div class="card item"><Tile icon={HAB_ICON[hab]} /><div class="grow stack"><div><h3>{hab}</h3><span class="dim">{left ? `${left} still to attract` : 'Everyone here is collected'}{c.fire ? '. Needs a fire maker' : ''}</span></div><Cost cost={c.cost} minutes={c.min} /></div>
      <button class={{ main: left > 0 }} disabled={free < 1 || !E.canPay(s, c.cost)} aria-label="Build {hab}" onclick={() => go({ type: 'habitat', hab })}>Build</button></div>
  {:else}<p class="dim">No plans for this zone yet.</p>{/each}
  <div class="card item"><Tile icon={HOUSE_ICON} /><div class="grow stack"><div><h3>House for 1</h3><span class="dim">{E.known(s, 'build') ? 'Frees a habitat for someone new' : 'Needs a Pokémon who can build'}</span></div><Cost cost={D.HOUSE[1].cost} minutes={D.HOUSE[1].min} /></div>
    <button disabled={free < 1 || !E.canPay(s, D.HOUSE[1].cost)} aria-label="Build a house" onclick={() => go({ type: 'house', zone })}>Build</button></div>
  <h3>Terraform</h3>
  <p class="dim">Free, {D.TERRA_MIN} min of work each. At most two parts of the land can differ from how the zone began.</p>
  <div class="terra">{#each terra as n (n)}<button onclick={() => go({ type: 'terraform', zone, name: n })}>{n}<small>{effect(n)}</small></button>{:else}<p class="dim">Nothing more can change right now.</p>{/each}</div>
</Sheet>

<style>
  .item { display: flex; align-items: center; gap: 12px; } .item .stack { gap: 6px; }
  .terra { display: grid; grid-template-columns: repeat(auto-fill, minmax(150px, 1fr)); gap: 8px; }
  small { display: block; font-weight: 400; color: var(--dim); }
</style>
