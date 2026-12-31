<script lang="ts">
  import * as E from '../rules/engine';
  import type { Task, Worker } from '../rules/engine';
  import Select, { type Option } from './Select.svelte';
  import { game, taskKey, taskName, taskNote } from '../game.svelte';
  let { who }: { who: Worker } = $props();
  const jobs = $derived(E.jobs(game.s, who));
  const now = $derived(taskKey(E.taskOf(game.s, who)));
  const groups = $derived(([['Projects', ['project']], ['Gather', ['gather']], ['Make', ['craft', 'fire']], ['Crops and scouting', ['grow', 'water', 'scout']]] as [string, string[]][])
    .map(([label, kinds]) => ({ label, list: jobs.filter(k => kinds.includes(k.job)).map((k): Option => ({ value: taskKey(k), label: taskName(game.s, k), note: taskNote(game.s, k), res: 'res' in k ? k.res : undefined })) })).filter(g => g.list.length));
  function pick(key: string) { const k: Task | null = jobs.find(k => taskKey(k) === key) ?? null; game.assign(who, k); }
</script>

<Select label="Job for {who}" hot={!now} value={now} groups={[{ list: [{ value: '', label: 'Idle' }] }, ...groups]} onpick={pick} />
