<script lang="ts">
  import { D } from '../rules/data';
  import * as E from '../rules/engine';
  import type { Project, Task } from '../rules/engine';
  import { game, projectName, taskKey, zoneName } from '../game.svelte';
  import Sprite from './Sprite.svelte';
  import { time } from './art';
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
  function send(key: string) { const o = options.find(o => o.w + taskKey(o.k) === key); if (o) game.assign(o.w, o.k); }
</script>

<div class="card">
  <div class="row"><div class="grow"><h3>{projectName(p)}</h3><span class="dim">{E.zoneOf(p) !== game.zone && p.kind !== 'decor' ? zoneName(E.zoneOf(p)) + '. ' : ''}<span class={{ hot: !rate }}>{status}</span></span></div>
    {#each on as w (w)}<Sprite name={w} size={44} alt={w} />{/each}</div>
  <progress max={p.need} value={p.done} aria-label="{projectName(p)} progress"></progress>
  <div class="row">
    {#if options.some(o => o.w === 'Ditto' && !('fire' in o.k))}<button class={{ main: !rate }} onclick={() => send('Ditto' + taskKey({ job: 'project', id: p.id }))}>Send Ditto</button>{/if}
    {#if options.some(o => o.w !== 'Ditto' || 'fire' in o.k)}
      <select class="grow" style="width:auto" value="" aria-label="Send a worker to {projectName(p)}" onchange={e => { send(e.currentTarget.value); e.currentTarget.value = ''; }}>
        <option value="">Send a worker</option>
        {#each options as o (o.w + taskKey(o.k))}<option value={o.w + taskKey(o.k)}>{o.w}{'fire' in o.k ? ', to make fire' : ''}{E.taskOf(s, o.w) ? ' (busy)' : ''}</option>{/each}
      </select>
    {/if}
    <button class="plain" onclick={() => game.act({ type: 'cancel', id: p.id })}>Cancel, full refund</button>
  </div>
</div>
