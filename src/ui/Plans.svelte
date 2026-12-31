<script lang="ts">
  import { D } from '../rules/data';
  import { game, zoneName } from '../game.svelte';
  import * as E from '../rules/engine';
  import Sprite from './Sprite.svelte';
  import Tile from './Tile.svelte';
  import { HAB_ICON } from './art';

  const s = $derived(game.s);
  const next = $derived(D.MILESTONES.find(m => !s.plans.includes(m[1])));
</script>

<div class="stack">
  <div class="card"><h2>{E.collected(s)} of 40 collected</h2><p class="dim">{next ? `Your next habitat plan comes at ${next[0]}.` : 'You have every habitat plan.'}</p></div>
  {#each s.plans as hab (hab)}{const group = $derived(D.HABITATS[hab])}
    <div class="card">
      <div class="row"><Tile icon={HAB_ICON[hab]} /><div class="grow"><h3>{hab}</h3><span class="dim">{zoneName(group.zone)}{s.groups.includes(hab) ? '. Complete' : ''}</span></div></div>
      <ul>{#each group.attracts as [n, tier, night] (n)}{const got = $derived(!!s.mons[n])}
        <li><Sprite name={n} size={64} hidden={!got} /><strong>{got ? n : 'Unknown'}</strong><span class="dim">{D.TIER_NAME[tier]}{night ? ', night only' : ''}</span></li>{/each}</ul>
    </div>
  {/each}
</div>

<style>
  ul { list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: repeat(4, 1fr); gap: 4px; }
  li { display: grid; justify-items: center; text-align: center; font-size: 13px; line-height: 1.25; align-content: start; } li .dim { font-size: 12px; }
</style>
