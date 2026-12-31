<script lang="ts">
  import { popIn, popOut } from './motion';
  let { n, what, calm = false }: { n: number; what: string; calm?: boolean } = $props();
</script>

{#if n}<span class={['badge', { calm }]} in:popIn out:popOut>{n}<span class="sr"> {what}</span></span>{/if}
