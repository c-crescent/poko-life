<script lang="ts">
  import { D, type Zone } from '../rules/data';
  import { TILES } from '../rules/engine';
  import { PIECE_NAME } from './art';
  import Piece from './Piece.svelte';
  let { zone }: { zone: Zone } = $props();
  const z = $derived(D.ZONES[zone]);
</script>

<ul>
  <li><Piece piece={z.fixed} size="40px" /><span><strong>{PIECE_NAME[z.fixed]}</strong> <span class="dim">{z.count} on every board. {TILES[z.fixed]}.</span></span></li>
  <li><Piece piece={z.held} size="40px" /><span><strong>{PIECE_NAME[z.held]}</strong> <span class="dim">Drawn into your hand. {TILES[z.held]}.</span></span></li>
</ul>

<style>
  ul { list-style: none; margin: 0; padding: 0; display: grid; gap: 8px; } li { display: flex; align-items: center; gap: 10px; line-height: 1.3; font-size: 15px; }
</style>
