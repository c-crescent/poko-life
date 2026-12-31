<script lang="ts">
  let { icon, size = 40 }: { icon: [string, string]; size?: number } = $props();
</script>

<svg viewBox="-3 -3 30 30" width={size} height={size} aria-hidden="true" style="background:{icon[0]}">{@html icon[1]}</svg>

<style>
  svg { border-radius: 10px; display: block; flex: none; }
</style>
