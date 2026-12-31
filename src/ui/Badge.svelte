<script lang="ts">
  import { popIn, popOut } from './motion';
  let { n, what }: { n: number; what: string } = $props();
</script>

{#if n}<span class="badge" in:popIn out:popOut>{n}<span class="sr"> {what}</span></span>{/if}
