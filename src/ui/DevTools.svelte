<script lang="ts">
  import { game as playGame, type Result } from '../rules/bot';
  import { game } from '../game.svelte';
  let visits = $state(1), minutes = $state(30), games = $state(20), running = $state(false);
  let out = $state.raw<Result[]>([]);
  const mid = (k: 'shore' | 'mountain' | 'all') => { const a = out.map(g => g[k]).filter(x => x !== null).sort((x, y) => x - y); return a.length ? `day ${a[a.length >> 1].toFixed(1)}` : 'never'; };
  async function run() {
    running = true; out = [];
    for (let i = 0; i < games; i++) { out = [...out, playGame(Math.floor(Math.random() * 4e9), Math.max(1, visits), Math.max(1, minutes))]; await new Promise(r => setTimeout(r)); }
    running = false;
  }
</script>

<section class="card"><h2>Test tools</h2>
  <p class="dim">Shown only with ?dev in the address. These skip time in your current game.</p>
  <div class="row"><button onclick={() => game.skip(30, false)}>Play 30 min</button><button onclick={() => game.skip(480, true)}>Away 8 hours</button><button onclick={() => game.skip(1440, true)}>Away 1 day</button></div>
  <h3>Pacing simulator</h3>
  <div class="row"><label>Visits a day <input type="number" min="1" max="8" bind:value={visits} /></label><label>Minutes each <input type="number" min="5" max="120" bind:value={minutes} /></label><label>Games <input type="number" min="1" max="200" bind:value={games} /></label><button disabled={running} onclick={run}>Run</button></div>
  {#if out.length}<p aria-live="polite">{out.length} games, middle result: shore {mid('shore')}, mountain {mid('mountain')}, all 40 {mid('all')}.</p>{/if}
</section>

<style>
  label { display: grid; font-size: 14px; } input { width: 90px; }
</style>
