<script lang="ts">
  import { D } from '../rules/data';
  import * as E from '../rules/engine';
  import type { Project, Task } from '../rules/engine';
  import { game, projectName, taskKey, zoneName } from '../game.svelte';
  import Select from './Select.svelte';
  import Sprite from './Sprite.svelte';
  import { time } from './art';
  import { grow, popIn, popOut, shrink } from './motion';
  let { p }: { p: Project } = $props();

  const s = $derived(game.s);
  const rate = $derived(E.projectRate(s, p));
  const fire = $derived(E.needsFire(p));
  const on = $derived(E.workers(s).filter(w => { const k = E.taskOf(s, w); return k?.job === 'project' && k.id === p.id; }));
  const options = $derived(E.workers(s).filter(w => !on.includes(w)).flatMap(w => {
    const a: { w: typeof w; k: Task }[] = [];
    if (!E.taskProblem(s, w, { job: 'project', id: p.id })) a.push({ w, k: { job: 'project', id: p.id } });
    if (fire && !E.taskProblem(s, w, { job: 'project', id: p.id, fire: true })) a.push({ w, k: { job: 'project', id: p.id, fire: true } });
    return a;
  }));
  const need = $derived(D.SKILLS[E.projectSkill(p)]);
  const status = $derived(rate ? `${time((p.need - p.done) / rate)} left` : on.length && fire ? 'Needs a builder and a fire maker' : options.length ? 'Waiting for a worker' : `Nobody can do ${need} yet`);
  const ditto = $derived(options.some(o => o.w === 'Ditto' && !('fire' in o.k)));
  const others = $derived(options.filter(o => o.w !== 'Ditto' || 'fire' in o.k));
  let cancelled = $state(false);
  // A finished card shows that it is done for a moment. While it goes, taps on it do nothing.
  function cancel() { cancelled = true; if (!game.act({ type: 'cancel', id: p.id })) cancelled = false; }
  function send(key: string) { const o = options.find(o => o.w + taskKey(o.k) === key); if (o) game.assign(o.w, o.k); }
</script>

<div class="card" in:grow out:shrink={{ done: !cancelled }}>
  <div class="top"><div><h3>{projectName(p)}</h3><span class="dim live">{E.zoneOf(p) !== game.zone && p.kind !== 'decor' ? zoneName(E.zoneOf(p)) + '. ' : ''}<span class={{ hot: !rate }}>{status}</span></span><span class="dim over">Done</span></div>
    <div class="on">{#each on.slice(0, 2) as w (w)}<span in:popIn out:popOut><Sprite name={w} size={48} alt={w} /></span>{/each}{#if on.length > 2}<span class="dim">+{on.length - 2}</span>{/if}</div>
    <button class="plain" aria-label="Cancel {projectName(p)}, full refund" title="Full refund" onclick={cancel}>Cancel</button></div>
  <progress max={p.need} value={p.done} aria-label="{projectName(p)} progress"></progress>
  <!-- Both always keep their places, so a second tap never lands on something else. -->
  <div class="send">
    <button class={{ main: !rate && ditto }} disabled={!ditto} onclick={() => send('Ditto' + taskKey({ job: 'project', id: p.id }))}>{on.includes('Ditto') ? 'Ditto is on it' : 'Send Ditto'}</button>
    <Select label="Send a worker to {projectName(p)}" placeholder="Send a worker" disabled={!others.length} onpick={send}
      groups={[{ list: others.map(o => ({ value: o.w + taskKey(o.k), label: o.w, mon: o.w, note: ['fire' in o.k ? 'to make fire' : '', E.taskOf(s, o.w) ? 'busy' : ''].filter(Boolean).join(', ') })) }]} />
  </div>
</div>

<style>
  .top { display: grid; grid-template-columns: 1fr auto auto; gap: 8px; align-items: center; min-height: 48px; }
  .on { display: flex; align-items: center; }
  .send { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; } .send > button { padding-inline: 6px; }
  .over { display: none; color: var(--accent); font-weight: 700; }
  .card:global(.done) .live { display: none; } .card:global(.done) .over { display: inline; }
</style>
