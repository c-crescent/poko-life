<script lang="ts">
  import { D } from '../rules/data';
  import * as P from '../rules/progress';
  import { game, type Ending } from '../game.svelte';
  import { listOf } from './art';
  import Hearts from './Hearts.svelte';
  import Sheet from './Sheet.svelte';
  import Sprite from './Sprite.svelte';
  let { e, at }: { e: Ending; at: NonNullable<typeof game.at> } = $props();
  const p = $derived(game.p[at.zone]), slot = $derived(p.slots[at.slot]), name = $derived(D.ZONES[at.zone].name);
  const as = $derived(slot.fresh ? { slot: at.slot, result: slot.fresh } : undefined);
  const now = $derived(P.total(at.zone, p, as)), was = $derived(e.before);
  const next = $derived(p.slots.findIndex(s => !s.result));
  const better = $derived(now >= was);
  const change = (n: typeof e.here[number]) => P.hearts(p, n, as) - P.hearts(p, n, { slot: at.slot, result: slot.fresh ? slot.result! : [] });
  const lost = $derived(slot.fresh ? slot.result!.filter(n => change(n) < 0) : []);
</script>

<Sheet title={e.replay ? 'Which result counts?' : `Board ${at.slot + 1} finished`} action={e.replay ? 'Keep old' : 'To the map'} quiet onclose={() => (e.replay ? game.keep(false) : game.leave())}>
  {#if e.replay}<div class="pair"><p><span class="dim">Old result</span><strong>{was} hearts</strong></p><p><span class="dim">New result</span><strong>{now} hearts</strong></p></div><p>These count all of {name}, with each result in place of the other.</p>
  {:else}<p>{e.here.length ? `${e.here.length} moved in.` : 'Nobody moved in this time.'} That makes {now} of {P.most(at.zone)} hearts in {name}{now > was ? `, ${now - was} more than before` : ''}.</p>{/if}
  <ul>{#each e.here as n (n)}<li><Sprite name={n} size={56} /><strong>{n}</strong><Hearts n={P.hearts(p, n, as)} />{#if e.met.includes(n)}<span class="new">New</span>{:else if change(n) < 1}<span class="dim">{slot.fresh && slot.result!.includes(n) ? 'Same' : 'Already full'}</span>{/if}</li>{/each}</ul>
  {#if lost.length}<p>The new result loses a heart from {listOf(lost)}.</p>{/if}
  {#if now === P.most(at.zone)}<p><strong>Every heart in {name} is yours.</strong></p>{/if}
  {#if e.replay}<button class={{ main: better }} onclick={() => game.keep(true)}>Keep new result</button>
  {:else if next >= 0}<button class="main" onclick={() => game.open(at.zone, next)}>Play board {next + 1}</button>{/if}
</Sheet>

<style>
  ul { list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: repeat(auto-fill, minmax(88px, 1fr)); gap: 12px 6px; } li { display: grid; justify-items: center; font-size: 14px; gap: 2px; }
  .pair { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; } .pair p { display: grid; padding: 10px 12px; border: 1px solid var(--line); border-radius: 12px; background: var(--card); } .pair strong { font-size: 24px; }
  .new { color: var(--accent); font-weight: 700; }
</style>
