<script lang="ts">
  import { D, type DecorName, type Meal } from '../rules/data';
  import * as E from '../rules/engine';
  import { game } from '../game.svelte';
  import Cost from './Cost.svelte';
  import ResIcon from './ResIcon.svelte';
  import { RES_NAME } from './art';

  const s = $derived(game.s);
  const up = $derived(D.STORAGE[s.store + 1]);
  const fed = $derived(Object.values(s.mons).filter(m => E.fed(s, m)).length);
  const foods: ['berries' | Meal, number][] = [['berries', 20], ['mealW', 5], ['mealS', 5]];
  function makeDecor(name: DecorName) {
    if (game.act({ type: 'makeDecor', name })) game.say(E.known(s, 'craft') ? `${name} started. Send a crafter from the zone screen.` : `${name} is waiting for someone who can craft.`);
  }
</script>

<div class="stack">
  <section class="card"><h2>Storage, level {s.store + 1}</h2>
    <p class="dim">Holds {D.STORAGE[s.store].basic} of each basic resource and {D.STORAGE[s.store].crafted} of each crafted one.</p>
    {#if up}<p>Next level holds {up.basic} and {up.crafted}.</p><Cost cost={up.cost!} /><button class="main" disabled={!E.canPay(s, up.cost!)} onclick={() => game.act({ type: 'storage' })}>Upgrade storage</button>{/if}
  </section>
  <section class="card"><h2>Food table</h2>
    <p>{fed} of {E.collected(s)} fed.</p><p class="dim">Each eats 2 berries or 1 meal, which lasts a real day. Berries add half a heart and meals a whole one. Going without does no harm.</p>
    {#each foods as [f, n] (f)}<div class="row"><ResIcon res={f} /><span class="grow">{RES_NAME[f]}: {s.table[f]} on the table</span><button disabled={s.res[f] < 1} aria-label="Add {n} {RES_NAME[f].toLowerCase()}" onclick={() => game.act({ type: 'stock', food: f, n })}>Add {n}</button></div>{/each}
    <p class="dim">Work meals make work 25% faster for a day. Scout meals do the same for scouting.</p>
  </section>
  <section class="card"><h2>Decorations</h2>
    <p>{Object.entries(s.decor).map(([d, n]) => `${d}${n > 1 ? ` x${n}` : ''}`).join(', ') || 'None in store.'}</p>
    <p class="dim">Each costs {D.DECOR_COST} of its material and a minute of a crafter's time.</p>
    <div class="decor">{#each E.keys(D.DECOR) as d (d)}<button disabled={s.res[D.DECOR[d]] < D.DECOR_COST} aria-label="Make {d}, {D.DECOR_COST} {D.DECOR[d]}" onclick={() => makeDecor(d)}><ResIcon res={D.DECOR[d]} size={20} />{d}</button>{/each}</div>
  </section>
</div>

<style>
  .decor { display: grid; grid-template-columns: repeat(auto-fill, minmax(110px, 1fr)); gap: 8px; } .decor button { padding-inline: 8px; display: flex; gap: 6px; align-items: center; }
</style>
