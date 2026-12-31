<script module lang="ts">
  const seen = new Set<string>();
</script>

<script lang="ts">
  import { D, type Res } from '../rules/data';
  import * as E from '../rules/engine';
  import { game } from '../game.svelte';
  import ResIcon from './ResIcon.svelte';
  import Sprite from './Sprite.svelte';
  import { RES_NAME } from './art';
  import { grow } from './motion';

  const s = $derived(game.s);
  const period = $derived(E.period(s.t));
  const left = $derived(D.PERIOD - (s.t % D.PERIOD));
  const hurrying = $derived(s.ditto.boostUntil > s.t);
  const flow = $derived(E.flows(s));
  // Crafted goods appear once somebody can make them, so the first screen stays small. After that they stay, even at none.
  const shown = $derived((['wood', 'stone', 'fibre', 'berries', 'logs', 'bricks', 'rope', 'mealW', 'mealS', 'star'] as Res[]).filter(r =>
    D.BASIC.includes(r as 'wood') || seen.has(game.epoch + r) || (s.res[r] > 0 || E.known(s, r === 'star' ? 'scout' : r in D.MEALS ? 'fire' : 'craft')) && seen.add(game.epoch + r)));
  const rate = (r: Res) => (r in flow.gather ? flow.gather[r as 'wood'] : 0);
</script>

<header>
  <div class="row bar">
    <div class="clock grow">
      <strong>Day {Math.floor(s.t / D.DAY) + 1}, {D.PERIODS[period].toLowerCase()}</strong>
      {#key period}<progress max={D.PERIOD} value={D.PERIOD - left} aria-label="Time through the {D.PERIODS[period].toLowerCase()}"></progress>{/key}
    </div>
    <span class="count" title="Pokémon collected">{E.collected(s)}<small>/40</small><span class="sr"> collected</span></span>
    {#if s.zones.shore}<button class="speed" onclick={() => game.act({ type: 'speed', x: 3 - s.speed })} aria-label="Speed {s.speed}x. Switch to {3 - s.speed}x">{s.speed}x</button>{/if}
    <button class="ditto" disabled={hurrying || !s.ditto.charges} onclick={() => game.act({ type: 'boost' })} aria-label="Hurry Ditto, {s.ditto.charges} of 3 charges ready">
      <span class="face"><Sprite name="Ditto" size={48} /></span><span><span class={['swap', { hurrying }]}><span>Hurry</span><span>Hurrying</span></span><span class="pips" aria-hidden="true">{#each [1, 2, 3] as i (i)}<i class={{ on: i <= s.ditto.charges }}></i>{/each}</span></span>
    </button>
  </div>
</header>
<ul>
    {#each shown as r (r)}
      {const have = $derived(Math.floor(s.res[r] + 1e-6))}{const max = $derived(E.cap(s, r))}
      <li in:grow title="{RES_NAME[r]}: {have} of {max}">
        <ResIcon res={r} size={24} />
        <span><b class={{ hot: have >= max }}>{have}<span class="sr"> of {max}</span></b>{#if rate(r)}<em>+{+rate(r).toFixed(rate(r) < 10 ? 1 : 0)}<span class="sr"> a minute</span></em>{/if}<small>{r === 'star' ? 'Stars' : RES_NAME[r]}</small></span>
        <i style="transform:scaleX({Math.min(1, have / max)})"></i>
      </li>
    {/each}
</ul>

<style>
  header { background: var(--card); border-bottom: 1px solid var(--line); padding: calc(8px + env(safe-area-inset-top)) 12px 8px; position: sticky; top: 0; z-index: 5; }
  .bar { flex-wrap: nowrap; }
  .clock { display: grid; gap: 4px; line-height: 1.2; }
  .count { font-size: 20px; font-weight: 700; min-width: 54px; text-align: right; font-variant-numeric: tabular-nums; } small { font-size: 12px; font-weight: 500; color: var(--dim); }
.speed { min-width: 44px; }
  .ditto { display: flex; align-items: center; gap: 4px; padding: 0 10px 0 2px; line-height: 1.1; font-size: 14px; }
  .face { height: 40px; display: grid; align-content: end; } .swap { display: grid; text-align: left; } .swap > span { grid-area: 1 / 1; transition: opacity var(--fast); } .swap:not(.hurrying) > :last-child, .swap.hurrying > :first-child { opacity: 0; }
  .pips { display: flex; gap: 3px; margin-top: 4px; } .pips i { width: 9px; height: 5px; border-radius: 3px; background: var(--line); transition: background-color var(--mid); } .pips i.on { background: #a779c4; }
  ul { list-style: none; margin: 0; padding: 8px 12px; background: var(--card); border-bottom: 1px solid var(--line); display: grid; gap: 4px 8px; grid-template-columns: repeat(auto-fill, minmax(76px, 1fr)); }
  li { display: flex; align-items: center; gap: 5px; position: relative; padding-bottom: 4px; }
  li > span { display: grid; grid-template-columns: auto 1fr; column-gap: 4px; align-items: baseline; line-height: 1.1; } li small { grid-column: 1 / -1; font-size: 11px; }
  em { font-style: normal; font-size: 12px; color: var(--dim); } 
  li b { font-variant-numeric: tabular-nums; }
  li > i { position: absolute; bottom: 0; left: 0; width: 100%; height: 2px; background: var(--accent); border-radius: 2px; transform-origin: left; transition: transform var(--slow) linear; }
  @media (min-width: 960px) { ul { grid-template-columns: repeat(auto-fill, minmax(88px, 1fr)); } }
</style>
