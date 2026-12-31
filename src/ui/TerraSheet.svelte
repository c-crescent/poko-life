<script lang="ts">
  import { D, type Zone } from '../rules/data';
  import * as E from '../rules/engine';
  import { game, zoneName } from '../game.svelte';
  import Sheet from './Sheet.svelte';
  let { zone, onclose }: { zone: Zone; onclose: () => void } = $props();

  const s = $derived(game.s);
  const terra = $derived(E.keys(D.TERRA).filter(n => !E.terraProblem(s, zone, n)));
  const effect = (n: keyof typeof D.TERRA) => { const e = D.TERRA[n]; if (!e) return 'Adds a plot'; const to = E.plannedLand(s, zone)[e[0]] + e[1]; return to ? `Makes the land ${D.AXES[e[0]][to > 0 ? 1 : 0]}` : `Land no longer ${D.AXES[e[0]][e[1] > 0 ? 0 : 1]}`; };
</script>

<Sheet title="Terraform the {zoneName(zone)}" {onclose}>
  <p class="dim">Free, {D.TERRA_MIN} min of work each. At most two parts of the land can differ from how the zone began.</p>
  <div class="terra">{#each terra as n (n)}<button onclick={() => { if (game.begin({ type: 'terraform', zone, name: n })) onclose(); }}>{n}<small>{effect(n)}</small></button>{:else}<p class="dim">Nothing more can change right now.</p>{/each}</div>
</Sheet>

<style>
  .terra { display: grid; grid-template-columns: repeat(auto-fill, minmax(150px, 1fr)); gap: 8px; }
  small { display: block; font-weight: 400; color: var(--dim); }
</style>
