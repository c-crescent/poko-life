<script lang="ts">
  /* `plus` marks the heart this board would add. */
  let { n, small = false, plus = false }: { n: number; small?: boolean; plus?: boolean } = $props();
</script>

<span role="img" aria-label="{n} of 3 hearts{plus ? ', and one more from this board' : ''}">
  {#each [0, 1, 2] as i (i)}<svg viewBox="0 0 20 18" width={small ? 11 : 16} height={small ? 10 : 15} aria-hidden="true"><path d="M10 17 2 9a5 5 0 0 1 8-6 5 5 0 0 1 8 6z" fill={i < n ? '#dd4a68' : plus && i === n ? '#f2a6b6' : 'var(--line)'} stroke={plus && i === n ? '#dd4a68' : 'none'} stroke-width="2" /></svg>{/each}
</span>

<style>span { display: inline-flex; gap: 1px; vertical-align: -2px; }</style>
