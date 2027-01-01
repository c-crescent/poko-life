<script lang="ts">
  import { D, type HabitatName } from '../rules/data';
  import * as E from '../rules/engine';
  import { game } from '../game.svelte';
  import { HAB_ICON, PIECE_NAME, listOf } from './art';
  import Layout from './Layout.svelte';
  import LookPicker from './LookPicker.svelte';
  import Sheet from './Sheet.svelte';
  import Sprite from './Sprite.svelte';
  let { onclose }: { onclose: () => void } = $props();
  const s = $derived(game.s);
  const known = $derived(E.known(s.met));
  const next = $derived(D.MILESTONES.find(([, h]) => !known.includes(h)));
  const met = (n: string) => (s.met as string[]).includes(n);
  const habs = $derived([...known].reverse() as HabitatName[]);
</script>

<Sheet title="Notebook" {onclose}>
  <p>{s.met.length} of 40 met. {next ? `The ${next[1]} opens at ${next[0]}.` : 'Every habitat is known.'}</p>
  {#each habs as h (h)}
    <section class="card">
      <div class="row"><svg viewBox="0 0 24 24" width="36" height="36" aria-hidden="true"><rect width="24" height="24" rx="6" fill={HAB_ICON[h][0]} />{@html HAB_ICON[h][1]}</svg><h3 class="grow">{h}</h3><Layout needs={E.LAYOUT[h]} size="28px" /></div>
      <ul>{#each D.HABITATS[h].attracts as [who, tier, night] (who)}
        <li><Sprite name={who} size={44} hidden={!met(who)} /><div class="grow"><strong>{met(who) ? who : 'Not met yet'}</strong><span class="dim">{met(who) ? `Likes ${listOf(E.likes(who).map(p => PIECE_NAME[p].toLowerCase()))}` : D.TIER_NAME[tier]}{night ? ', night only' : ''}</span></div><Layout needs={E.needs(s, h, who, tier)} size="18px" /></li>{/each}</ul>
    </section>
  {/each}
  <LookPicker where="scene" title="Pictures on the board" />
  <LookPicker where="rest" title="Pictures everywhere else" />
</Sheet>

<style>
  ul { list-style: none; margin: 0; padding: 0; display: grid; gap: 6px; } li { display: flex; align-items: center; gap: 10px; }
  li div { display: grid; line-height: 1.25; } section .row { flex-wrap: nowrap; } svg { flex: none; }
</style>
