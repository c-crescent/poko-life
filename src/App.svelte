<script lang="ts">
  import { registerSW } from 'virtual:pwa-register';
  import type { Zone } from './rules/data';
  import { game } from './game.svelte';
  import Dex from './ui/Dex.svelte';
  import Finish from './ui/Finish.svelte';
  import Help from './ui/Help.svelte';
  import Home from './ui/Home.svelte';
  import Play from './ui/Play.svelte';
  import Toast from './ui/Toast.svelte';

  let dex = $state<Zone | null>(null);
  let help = $state(false);
  let update = $state(false);
  const reload = registerSW({ onNeedRefresh() { update = true; } });
</script>

<main class={{ playing: game.s }}>
  {#if update}<div class="card row"><span class="grow">A new version is ready.</span><button class="main" onclick={() => reload(true)}>Update</button></div>{/if}
  {#if game.at && game.s}{#key `${game.at.zone}${game.at.slot}`}<Play s={game.s} at={game.at} dex={() => (dex = game.at!.zone)} help={() => (help = true)} />{/key}
  {:else}<header><strong class="grow">Poko-Life</strong><button onclick={() => (help = true)}>How to play</button></header><Home dex={z => (dex = z)} />{/if}
</main>
{#if dex}<Dex zone={dex} onclose={() => (dex = null)} />{:else if help}<Help onclose={() => (help = false)} />{/if}
{#if game.ending && game.at}<Finish e={game.ending} at={game.at} />{/if}
<Toast />

<style>
  main { display: grid; gap: 14px; padding: 10px 12px calc(24px + env(safe-area-inset-bottom)); max-width: 1120px; margin: 0 auto; }
  header { display: flex; align-items: center; }
</style>
