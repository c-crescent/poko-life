<script lang="ts">
  import type { Snippet } from 'svelte';
  import { sheetIn, sheetOut } from './motion';
  let { title, onclose, children, action = 'Close', quiet = false }: { title: string; onclose: () => void; children: Snippet; action?: string; quiet?: boolean } = $props();
  // `quiet` sheets ask something, so a stray tap outside doesn't answer it.
  let gone = false;
  // The owner removes the sheet, and only then does it slide away. Closing it as it goes puts the focus back where it was.
  const open = (d: HTMLDialogElement) => { d.showModal(); return () => { gone = true; d.close(); }; };
  const leave = () => { if (!gone) onclose(); };
</script>

<dialog {@attach open} in:sheetIn|global out:sheetOut|global onclose={leave} oncancel={e => { if (e.target === e.currentTarget) { e.preventDefault(); if (!quiet) leave(); } }} aria-label={title} onclick={e => { if (e.target === e.currentTarget && !quiet) leave(); }}>
  <div class="body">
    <div class="row head"><h2 class="grow">{title}</h2><button onclick={leave}>{action}</button></div>
    {@render children()}
  </div>
</dialog>

<style>
  dialog { border: 0; padding: 0; color: var(--ink); background: var(--bg); width: min(560px, 100%); max-width: 100%; max-height: 88dvh; margin: auto auto 0; border-radius: 20px 20px 0 0; overscroll-behavior: contain; }
  dialog::backdrop { background: rgb(0 0 0 / .5); opacity: var(--shade, 1); }
  .body { padding: 0 16px calc(20px + env(safe-area-inset-bottom)); display: grid; gap: 14px; }
  .head { position: sticky; top: 0; z-index: 2; background: var(--bg); margin: 0 -16px -4px; padding: 14px 16px 8px; flex-wrap: nowrap; }
  @media (min-width: 640px) { dialog { margin: auto; border-radius: 20px; } }
</style>
