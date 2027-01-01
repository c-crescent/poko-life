<script lang="ts">
  import type { Piece } from '../rules/engine';
  import { PIECE_ART } from './art';
  let { piece, size = '' }: { piece: Piece; size?: string } = $props();
</script>

<svg viewBox="0 0 48 48" aria-hidden="true" style={size ? `width:${size};height:${size}` : ''}><rect width="48" height="48" rx="7" fill={PIECE_ART[piece][0]} />{@html PIECE_ART[piece][1]}</svg>

<style>svg { display: block; width: 100%; height: 100%; flex: none; }</style>
