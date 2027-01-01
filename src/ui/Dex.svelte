<script lang="ts">
  import { D, type Zone } from '../rules/data';
  import * as E from '../rules/engine';
  import * as P from '../rules/progress';
  import { game } from '../game.svelte';
  import { HAB_ICON, PIECE_NAME, listOf } from './art';
  import Hearts from './Hearts.svelte';
  import Layout from './Layout.svelte';
  import LookPicker from './LookPicker.svelte';
  import Sheet from './Sheet.svelte';
  import Sprite from './Sprite.svelte';
  let { zone, onclose }: { zone: Zone; onclose: () => void } = $props();
  const p = $derived(game.p[zone]), s = $derived(game.at?.zone === zone && game.s ? game.s : E.create(0, zone));
</script>

<Sheet title="{D.ZONES[zone].name} dex" {onclose}>
  <p>{p.met.length} of {P.dex(zone).length} met, {P.total(zone, p)} of {P.most(zone)} hearts. A resident earns one heart for each board it lives on, up to three.</p>
  {#each D.ZONES[zone].habitats as h (h)}
    <section class="card">
      <div class="row"><svg viewBox="0 0 24 24" width="36" height="36" aria-hidden="true"><rect width="24" height="24" rx="6" fill={HAB_ICON[h][0]} />{@html HAB_ICON[h][1]}</svg><h3 class="grow">{h}</h3></div>
      <ul>{#each D.HABITATS[h].attracts as [who, tier, night] (who)}{const met = $derived(p.met.includes(who))}
        <li><Sprite name={who} size={44} hidden={!met} /><div class="grow"><strong>{met ? who : 'Not met yet'}</strong><Hearts n={P.hearts(p, who)} />
          <span class="dim">{night ? 'Night only. ' : ''}{met ? `Likes ${listOf(E.likes(who).map(x => PIECE_NAME[x].toLowerCase()))}` : ''}{D.SPECIES[who].from.length ? ` One piece fewer with ${(p.met as string[]).includes(D.SPECIES[who].from[0]) ? listOf(D.SPECIES[who].from, 'or') : 'its lower stage'} here.` : ''}</span></div><Layout needs={E.needs(s, h, who, tier)} size="20px" /></li>{/each}</ul>
    </section>
  {/each}
  <LookPicker where="scene" title="Pictures on the board" />
  <LookPicker where="rest" title="Pictures everywhere else" />
</Sheet>

<style>
  ul { list-style: none; margin: 0; padding: 0; display: grid; gap: 10px; } li { display: flex; align-items: center; gap: 10px; }
  li div { display: grid; line-height: 1.25; gap: 2px; justify-items: start; } section .row { flex-wrap: nowrap; } svg { flex: none; }
</style>
