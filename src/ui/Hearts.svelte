<script lang="ts">
  let { n }: { n: number } = $props();
</script>

<span role="img" aria-label="{n} of 5 hearts" title="{n} of 5 hearts">
  {#each [0, 1, 2, 3, 4] as i (i)}<svg viewBox="0 0 20 18" width="15" height="14" aria-hidden="true"><path d="M10 17 2 9a5 5 0 0 1 8-6 5 5 0 0 1 8 6z" fill="var(--line)" /><path d="M10 17 2 9a5 5 0 0 1 8-6 5 5 0 0 1 8 6z" fill="#dd4a68" style="clip-path:inset(0 {100 - Math.min(1, Math.max(0, n - i)) * 100}% 0 0)" /></svg>{/each}
</span>

<style>
  span { display: inline-flex; gap: 1px; vertical-align: -2px; }
</style>
