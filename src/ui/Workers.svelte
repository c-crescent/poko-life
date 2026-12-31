<script lang="ts">
  import { D } from '../rules/data';
  import * as E from '../rules/engine';
  import type { Task, Worker } from '../rules/engine';
  import { game, taskKey, taskName, taskNote, zoneName } from '../game.svelte';
  import Hearts from './Hearts.svelte';
  import JobSelect from './JobSelect.svelte';
  import Select from './Select.svelte';
  import Sprite from './Sprite.svelte';
  import { listOf } from './art';
  import { popIn, popOut } from './motion';

  const s = $derived(game.s);
  let onlyIdle = $state(false);
  // Anyone given a job stays in the idle list until it is opened again, so the next card doesn't slide under your finger.
  let kept = $state.raw<Worker[]>([]);
  $effect(() => { const more = game.idle.filter(w => !kept.includes(w)); if (onlyIdle && more.length) kept = [...kept, ...more]; });
  const list = $derived(onlyIdle ? kept.filter(w => E.workers(s).includes(w)) : E.workers(s));
  function toggle() { onlyIdle = !onlyIdle; kept = onlyIdle ? game.idle : []; }
  const basics = $derived(E.keys(s.zones).flatMap(zone => D.BASIC.map((res): Task => ({ job: 'gather', res, zone }))));
  let bulk = $state('');
  const chosen = $derived(basics.find(k => taskKey(k) === bulk) ?? basics[0]);
  const beds = $derived(s.homes.filter(h => E.freeBeds(s, h) > 0));
  function sendIdle() { for (const w of game.idle) if (!game.assign(w, chosen)) return; }
</script>

<div class="stack">
  <div class="card">
    <div class="row"><h2 class="grow">{game.idle.length ? `${game.idle.length} idle` : 'Everyone is busy'}</h2>
      <button class={{ main: onlyIdle }} aria-pressed={onlyIdle} onclick={toggle}>Idle only</button></div>
    <div class="bulk"><Select label="What idle workers gather" value={taskKey(chosen)} groups={[{ list: basics.map(k => ({ value: taskKey(k), label: taskName(s, k), note: taskNote(s, k), res: 'res' in k ? k.res : undefined })) }]} onpick={v => (bulk = v)} /><button class="main" disabled={!game.idle.length} onclick={sendIdle}>Send all idle</button></div>
  </div>
  {#each list as w (w)}
    <div class="card who">
      <div class="face"><Sprite name={w} size={64} />{#if w !== 'Ditto' && s.mons[w].gift}<button class="main" aria-label="Take the gift from {w}" in:popIn out:popOut onclick={() => game.act({ type: 'gift', who: w })}>Gift</button>{/if}</div>
      <div class="stack">
        {#if w === 'Ditto'}
          <div><h3>Ditto (you)</h3><p class="dim">Gathers, builds habitats, terraforms, and copies any skill you have attracted</p></div>
        {:else}{const m = $derived(s.mons[w])}{const h = $derived(E.home(s, m.home)!)}{const open = $derived(beds.filter(b => b.id !== h.id))}
          <div><div class="row"><h3>{w}</h3><Hearts n={E.hearts(s, w)} /></div>
            <p class="dim">Good at {D.SKILLS[D.SPECIES[w].skill]}. Lives in the {h.type === 'hab' ? h.hab : `${zoneName(h.zone)} house`}{E.suits(s, w, h.zone) ? '' : ` but wants ${listOf([...new Set(D.SPECIES[w].types.map(t => D.LIKES[t]))], 'or')} land`}{E.fed(s, m) ? '. Fed' : ''}</p></div>
          {#if open.length}<Select label="Move {w}" placeholder="Move to a house" groups={[{ list: open.map(b => ({ value: `${b.id}`, label: `${zoneName(b.zone)}, ${E.freeBeds(s, b)} free`, note: E.suits(s, w, b.zone) ? 'likes this land' : undefined })) }]} onpick={v => game.act({ type: 'move', who: w, home: +v })} />{/if}
        {/if}
        <JobSelect who={w} />
      </div>
    </div>
  {/each}
</div>

<style>
  .who { grid-template-columns: 64px 1fr; } .who .stack { gap: 8px; }
  .face { display: grid; gap: 4px; align-content: start; } .face button { padding: 6px 0; }
  .bulk { display: grid; grid-template-columns: 1fr auto; gap: 8px; }
</style>
