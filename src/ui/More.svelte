<script lang="ts">
  import { D } from '../rules/data';
  import { game } from '../game.svelte';
  import DevTools from './DevTools.svelte';
  import LookPicker from './LookPicker.svelte';

  let code = $state('');
  const log = $derived(game.s.log.slice(-12).reverse());
  let sure = $state(false);
  const dev = new URLSearchParams(location.search).has('dev');
  const installed = matchMedia('(display-mode: standalone)').matches;
  async function copy() {
    code = game.code();
    try { await navigator.clipboard.writeText(code); game.say('Save code copied.'); } catch { game.say('Copy the code from the box.'); }
  }
</script>

<div class="stack">
  <section class="card"><h2>Settings</h2>
    <LookPicker where="scene" title="Pokémon in the zone scene" />
    <LookPicker where="rest" title="Pokémon everywhere else" />
  </section>
  <section class="card"><h2>Save</h2>
    <p>The game saves itself in this browser. A save code moves it to another device or keeps a backup.</p>
    {#if !installed}<p class="dim">On an iPhone, add the game to your home screen and play it there. Safari can delete a website's saves after 7 days without a visit. Copy your save code first, because the home screen game starts empty.</p>{/if}
    <textarea rows="3" bind:value={code} aria-label="Save code" placeholder="Paste a save code here" autocapitalize="off" autocomplete="off" spellcheck="false"></textarea>
    <div class="row"><button class="main" onclick={copy}>Copy save code</button><button disabled={!code.trim()} onclick={() => { if (game.loadCode(code)) code = ''; }}>Load this code</button></div>
    <p class="dim">Loading a code replaces the game on this device.</p>
  </section>
  <section class="card"><h2>What happened</h2>
    <ul>{#each log as [t, text], i (i)}<li>{text} <span class="dim">Day {Math.floor(t / D.DAY) + 1}</span></li>{:else}<li class="dim">Nothing yet.</li>{/each}</ul>
  </section>
  <section class="card keys"><h2>Keys</h2><p>1 to 3 change zone. G greets the next visitor. B hurries Ditto. S switches speed.</p></section>
  <section class="card"><h2>New game</h2>
    {#if sure}<p class="hot">This erases the game on this device.</p><div class="row"><button class="main" onclick={() => { game.fresh(); sure = false; }}>Erase and start again</button><button onclick={() => (sure = false)}>Keep playing</button></div>
    {:else}<button onclick={() => (sure = true)}>Start a new game</button>{/if}
  </section>
  {#if dev}<DevTools />{/if}
  <p class="dim">A personal fan project. Pokémon and the sprites belong to Nintendo, Game Freak, Creatures and The Pokémon Company. Sprites come from PokéAPI.</p>
</div>

<style>
  ul { margin: 0; padding-left: 18px; }
  @media (hover: none) { .keys { display: none; } }
</style>
