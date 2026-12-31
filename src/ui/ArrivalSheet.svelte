<script lang="ts">
  import { D } from '../rules/data';
  import * as E from '../rules/engine';
  import { game, type Arrival } from '../game.svelte';
  import Hearts from './Hearts.svelte';
  import JobSelect from './JobSelect.svelte';
  import Sheet from './Sheet.svelte';
  import Sprite from './Sprite.svelte';
  import { listOf } from './art';
  import { screen } from './motion';
  let { a, onclose }: { a: Arrival; onclose: () => void } = $props();
  let hidden = $state(true);
  // The same sheet stays open from one visitor to the next, so each one starts as a shadow again.
  $effect(() => { void a.name; hidden = true; const id = setTimeout(() => (hidden = false), 350); return () => clearTimeout(id); });
  // The button keeps its place from one visitor to the next, so a double tap waits for the new one to show first.
  function next() { if (hidden) return; if (game.waiting.length) game.greetNext(); else onclose(); }
  const suits = $derived(E.suits(game.s, a.name, D.HABITATS[a.hab as keyof typeof D.HABITATS].zone));
</script>

<Sheet title="{a.name} moved in" {onclose}>
  {#key a.name}<div class="stack" in:screen={{ from: 1 }}>
  <div class="pic"><Sprite name={a.name} size={192} {hidden} alt={a.name} /><Hearts n={E.hearts(game.s, a.name)} /></div>
  <p>{a.name} is good at <strong>{D.SKILLS[D.SPECIES[a.name].skill]}</strong> and {suits ? 'likes the land here' : `would be happier on ${listOf([...new Set(D.SPECIES[a.name].types.map(t => D.LIKES[t]))], 'or')} land`}.</p>
  {#if a.plans.length}<p><strong>New plan: {listOf(a.plans)}</strong></p>{/if}
  {#if a.group}<p><strong>{a.group} group complete.</strong> You got a {a.group} Keepsake.</p>{/if}
  <div><p class="dim">First job</p><JobSelect who={a.name} /></div>
  </div>{/key}
  <button class="main" onclick={next}>{game.waiting.length ? `Greet the next visitor (${game.waiting.length})` : 'Done'}</button>
</Sheet>

<style>
  .pic { display: grid; justify-items: center; }
</style>
