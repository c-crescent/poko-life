<script lang="ts">
  import type { Snippet } from 'svelte';
  let { title, onclose, children }: { title: string; onclose: () => void; children: Snippet } = $props();
  const open = (d: HTMLDialogElement) => { d.showModal(); };
</script>

<dialog {@attach open} {onclose} aria-label={title} onclick={e => e.target === e.currentTarget && e.currentTarget.close()}>
  <div class="body">
    <div class="row"><h2 class="grow">{title}</h2><button onclick={e => e.currentTarget.closest('dialog')?.close()}>Close</button></div>
    {@render children()}
  </div>
</dialog>

<style>
  dialog { border: 0; padding: 0; color: var(--ink); background: var(--bg); width: min(560px, 100%); max-width: 100%; max-height: 88dvh; margin: auto auto 0; border-radius: 20px 20px 0 0; }
  dialog::backdrop { background: rgb(0 0 0 / .5); }
  .body { padding: 16px 16px calc(20px + env(safe-area-inset-bottom)); display: grid; gap: 14px; }
  @media (min-width: 640px) { dialog { margin: auto; border-radius: 20px; } }
</style>
