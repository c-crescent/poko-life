<script lang="ts">
  import { D } from '../rules/data';
  import * as E from '../rules/engine';
  import type { Task } from '../rules/engine';
  import { game, taskKey, taskName, zoneName } from '../game.svelte';
  import Hearts from './Hearts.svelte';
  import JobSelect from './JobSelect.svelte';
  import Sprite from './Sprite.svelte';
  import { listOf } from './art';

  const s = $derived(game.s);
  let onlyIdle = $state(false);
  const list = $derived(E.workers(s).filter(w => !onlyIdle || !E.taskOf(s, w)));
  const basics = $derived(E.keys(s.zones).flatMap(zone => D.BASIC.map((res): Task => ({ job: 'gather', res, zone }))));
  let bulk = $state('');
  const chosen = $derived(basics.find(k => taskKey(k) === bulk) ?? basics[0]);
  const beds = $derived(s.homes.filter(h => E.freeBeds(s, h) > 0));
  function sendIdle() { for (const w of game.idle) if (!game.assign(w, chosen)) return; }
</script>

<div class="stack">
  <div class="card">
    <div class="row"><h2 class="grow">{game.idle.length ? `${game.idle.length} idle` : 'Everyone is busy'}</h2>
      <button class={{ main: onlyIdle }} aria-pressed={onlyIdle} onclick={() => (onlyIdle = !onlyIdle)}>Idle only</button></div>
    {#if game.idle.length}<div class="row"><select class="grow" style="width:auto" aria-label="What idle workers gather" value={taskKey(chosen)} onchange={e => (bulk = e.currentTarget.value)}>
      {#each basics as k (taskKey(k))}<option value={taskKey(k)}>{taskName(s, k)}</option>{/each}</select><button class="main" onclick={sendIdle}>Send all idle</button></div>{/if}
  </div>
  {#each list as w (w)}
    <div class="card who">
      <Sprite name={w} size={64} />
      <div class="stack">
        {#if w === 'Ditto'}
          <div><h3>Ditto (you)</h3><p class="dim">Gathers, builds habitats, terraforms, and copies any skill you have attracted</p></div>
        {:else}{const m = $derived(s.mons[w])}{const h = $derived(E.home(s, m.home)!)}{const open = $derived(beds.filter(b => b.id !== h.id))}
          <div><div class="row"><h3>{w}</h3><Hearts n={E.hearts(s, w)} /></div>
            <p class="dim">Good at {D.SKILLS[D.SPECIES[w].skill]}. Lives in the {h.type === 'hab' ? h.hab : `${zoneName(h.zone)} house`}{E.suits(s, w, h.zone) ? '' : ` but wants ${listOf([...new Set(D.SPECIES[w].types.map(t => D.LIKES[t]))], 'or')} land`}{E.fed(s, m) ? '. Fed' : ''}</p></div>
          {#if m.gift}<button class="main" onclick={() => game.act({ type: 'gift', who: w })}>Take gift</button>{/if}
          {#if open.length}<select aria-label="Move {w}" value="" onchange={e => { game.act({ type: 'move', who: w, home: +e.currentTarget.value }); e.currentTarget.value = ''; }}>
            <option value="">Move to a house</option>{#each open as b (b.id)}<option value={b.id}>{zoneName(b.zone)}, {E.freeBeds(s, b)} free{E.suits(s, w, b.zone) ? ' (likes this land)' : ''}</option>{/each}</select>{/if}
        {/if}
        <JobSelect who={w} />
      </div>
    </div>
  {/each}
</div>

<style>
  .who { grid-template-columns: 64px 1fr; } .who .stack { gap: 8px; }
</style>
