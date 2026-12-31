<script lang="ts">
  import { game } from '../game.svelte';
  import { dropIn, dropOut } from './motion';
  // A popover, so it shows above an open sheet.
  const show = (d: HTMLElement) => { d.showPopover(); };
</script>

<div class="sr" role="status">{game.note}</div>
{#key game.noteId}{#if game.note}<div class="toast" popover="manual" aria-hidden="true" {@attach show} in:dropIn|global out:dropOut|global>{game.note}</div>{/if}{/key}

<style>
  .toast { position: fixed; inset: calc(76px + env(safe-area-inset-top)) auto auto 50%; translate: -50% 0; margin: 0; border: 0; background: var(--ink); color: var(--bg); padding: 10px 16px; border-radius: 12px; box-shadow: 0 6px 20px rgb(0 0 0 / .25); width: max-content; max-width: calc(100% - 24px); pointer-events: none; }
</style>
