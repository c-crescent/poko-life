<script lang="ts">
  import * as E from '../rules/engine';
  import type { Task, Worker } from '../rules/engine';
  import { game, taskKey, taskName } from '../game.svelte';
  let { who }: { who: Worker } = $props();
  const jobs = $derived(E.jobs(game.s, who));
  const now = $derived(taskKey(E.taskOf(game.s, who)));
  const groups = $derived(([['Projects', ['project']], ['Gather', ['gather']], ['Make', ['craft', 'fire']], ['Crops and scouting', ['grow', 'water', 'scout']]] as [string, string[]][])
    .map(([label, kinds]) => ({ label, list: jobs.filter(k => kinds.includes(k.job)) })).filter(g => g.list.length));
  function pick(key: string) { const k: Task | null = jobs.find(k => taskKey(k) === key) ?? null; game.assign(who, k); }
</script>

<select class={{ idle: !now }} value={now} onchange={e => pick(e.currentTarget.value)} aria-label="Job for {who}">
  <option value="">Idle</option>
  {#each groups as g (g.label)}<optgroup label={g.label}>{#each g.list as k (taskKey(k))}<option value={taskKey(k)}>{taskName(game.s, k)}</option>{/each}</optgroup>{/each}
</select>

<style>
  .idle { border-color: var(--hot); }
</style>
