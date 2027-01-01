<script lang="ts">
  import { PIECES } from '../rules/engine';
  import { PIECE_NAME } from './art';
  import Piece from './Piece.svelte';
  let { needs, size = '24px' }: { needs: Partial<Record<(typeof PIECES)[number], number>>; size?: string } = $props();
  const list = $derived(PIECES.flatMap(p => Array<typeof p>(needs[p] ?? 0).fill(p)));
</script>

<span role="img" aria-label={PIECES.filter(p => needs[p]).map(p => `${needs[p]} ${PIECE_NAME[p].toLowerCase()}`).join(', ')}>{#each list as p, i (i)}<Piece piece={p} {size} />{/each}</span>

<style>span { display: inline-flex; gap: 2px; }</style>
