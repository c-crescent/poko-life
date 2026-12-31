<script lang="ts">
  import { D } from '../rules/data';
  import * as E from '../rules/engine';
  import type { Home } from '../rules/engine';
  import { game } from '../game.svelte';
  import Hearts from './Hearts.svelte';
  import Sprite from './Sprite.svelte';
  import Tile from './Tile.svelte';
  import { HAB_ICON, HOUSE_ICON } from './art';
  let { h, manage }: { h: Home; manage: () => void } = $props();

  const s = $derived(game.s);
  const who = $derived(E.residents(s, h.id));
  // One picture for both, so greeting someone fades the shadow into them here too.
  const mon = $derived(h.type === 'hab' ? (h.visitor ?? who[0]) : undefined);
  const left = $derived(h.type === 'hab' ? D.HABITATS[h.hab].attracts.filter(a => !E.isTaken(s, a[0])).length : 0);
  const odds = $derived(E.vacant(s, h) ? Math.min(1, E.draw(s, h, E.period(s.t)).reduce((a, x) => a + x.p, 0)) : 0);
  const bed = $derived(s.homes.find(x => E.freeBeds(s, x) > 0 && !s.projects.some(p => p.kind === 'demolish' && p.home === x.id)));
</script>

<div class={['card', { waiting: h.type === 'hab' && h.visitor }]}>
  <div class="row"><Tile icon={h.type === 'hab' ? HAB_ICON[h.hab] : HOUSE_ICON} /><h3 class="grow">{h.type === 'hab' ? h.hab : `House for ${h.size}`}</h3></div>
  {#if h.type === 'hab'}
    {#if mon}
      <div class="mid"><Sprite name={mon} size={80} hidden={!!h.visitor} alt={h.visitor ? 'Someone is waiting' : ''} />{#if !h.visitor}<strong>{mon}</strong><Hearts n={E.hearts(s, mon)} />{/if}</div>
    {/if}
    {#if h.visitor}
      <button class="main" onclick={() => game.greet(h.id)}>Greet visitor</button>
    {:else if who.length}
      {#if left && bed}<button onclick={() => game.act({ type: 'move', who: who[0], home: bed.id })}>Move to a house</button>{/if}
      <p class="dim">{left ? `${left} more could come once ${who[0]} moves out` : 'Nobody left to attract here'}</p>
    {:else}
      <p class="dim">{odds ? `Empty. ${Math.round(odds * 100)}% chance of a visitor every 4 min` : left ? 'Empty. Nobody comes at this time of day' : 'Empty. Nobody left to attract here'}</p>
      <button class="plain" onclick={manage}>Remove</button>
    {/if}
  {:else}
    <div class="beds">
      {#each who as n (n)}<div class="mid"><Sprite name={n} size={h.size > 1 ? 52 : 80} /><span>{n}</span></div>{/each}
      {#each { length: h.size - who.length } as _, i (i)}<div class="mid empty" style="min-height:{h.size > 1 ? 52 : 80}px">Free bed</div>{/each}
    </div>
    <p class="dim">{E.comfy(h) ? 'Comfortable' : `${new Set(h.decor).size} of 3 decorations`}</p>
    <button onclick={manage}>Manage</button>
  {/if}
</div>

<style>
  .waiting { border-color: var(--hot); box-shadow: inset 0 0 0 1px var(--hot); }
  .mid { display: grid; justify-items: center; text-align: center; align-content: center; font-size: 14px; }
  .beds { display: grid; grid-template-columns: repeat(auto-fit, minmax(60px, 1fr)); gap: 6px; }
  .empty { border: 1px dashed var(--line); border-radius: 10px; color: var(--dim); }
</style>
