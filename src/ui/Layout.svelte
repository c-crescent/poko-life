<script lang="ts">
  import { PIECES, type Piece as P } from '../rules/engine';
  import { PIECE_NAME } from './art';
  import Piece from './Piece.svelte';
  let { needs, size = '24px' }: { needs: Partial<Record<P, number>>; size?: string } = $props();
  const list = $derived(PIECES.flatMap(p => Array<P>(needs[p] ?? 0).fill(p)));
</script>

<span role="img" style="--w:{size}" aria-label={PIECES.filter(p => needs[p]).map(p => `${needs[p]} ${PIECE_NAME[p].toLowerCase()}`).join(', ')}>{#each list as p, i (i)}<Piece piece={p} {size} />{/each}</span>

<style>span { display: inline-grid; grid-template-columns: repeat(3, var(--w)); gap: 2px; flex: none; }</style>
