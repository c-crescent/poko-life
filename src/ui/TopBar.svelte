<script module lang="ts">
  const seen = new Set<string>();
</script>

<script lang="ts">
  import { D, type Res } from '../rules/data';
  import * as E from '../rules/engine';
  import { game } from '../game.svelte';
  import ResIcon from './ResIcon.svelte';
  import Sprite from './Sprite.svelte';
  import { RES_NAME, SKY_ICON } from './art';
  import { grow } from './motion';

  const s = $derived(game.s);
  const period = $derived(E.period(s.t));
  const part = $derived(D.PERIODS[period]), day = $derived(Math.floor(s.t / D.DAY) + 1), gone = $derived((s.t % D.PERIOD) / D.PERIOD);
  let { wide }: { wide: boolean } = $props();
  let scrollY = $state(0), height = $state(0);
  // Whatever sits just under the bar follows its height, which depends on how many resources there are.
  $effect(() => { if (height) document.documentElement.style.setProperty('--bar', `${height}px`); });
  const hurrying = $derived(s.ditto.boostUntil > s.t);
  const flow = $derived(E.flows(s));
  // Crafted goods appear once somebody can make them, so the first screen stays small. After that they stay, even at none.
  const shown = $derived((['wood', 'stone', 'fibre', 'berries', 'logs', 'bricks', 'rope', 'mealW', 'mealS', 'star'] as Res[]).filter(r =>
    D.BASIC.includes(r as 'wood') || seen.has(game.epoch + r) || (s.res[r] > 0 || E.known(s, r === 'star' ? 'scout' : r in D.MEALS ? 'fire' : 'craft')) && seen.add(game.epoch + r)));
  const rate = (r: Res) => (r in flow.gather ? flow.gather[r as 'wood'] : 0);
</script>

<svelte:window bind:scrollY />

<header class={{ stuck: scrollY > 4 }} bind:offsetHeight={height}>
  <div class="cell time" title="Day {day}, {part.toLowerCase()}">
    <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">{@html SKY_ICON[period]}</svg>
    <span><b>Day {day}</b><small>{part}</small></span>
    {#key period}<i role="progressbar" aria-label="Time through the {part.toLowerCase()}" aria-valuemin="0" aria-valuemax="100" aria-valuenow={Math.round(gone * 100)} style="transform:scaleX({gone})"></i>{/key}
  </div>
  <div class="cell" title="Pokémon collected"><span><b>{E.collected(s)}<small>/40</small></b><small>Collected</small></span></div>
  {#if wide}{@render stock()}{/if}
  <div class="controls">
    {#if s.zones.shore}<button class="speed" onclick={() => game.act({ type: 'speed', x: 3 - s.speed })} aria-label="Speed {s.speed}x. Switch to {3 - s.speed}x">{s.speed}x</button>{/if}
    <button class="ditto" disabled={hurrying || !s.ditto.charges} onclick={() => game.act({ type: 'boost' })} aria-label="Hurry Ditto, {s.ditto.charges} of 3 charges ready">
      <span class="face"><Sprite name="Ditto" size={40} /></span><span><span class={['swap', { hurrying }]}><span>Hurry</span><span>Hurrying</span></span><span class="pips" aria-hidden="true">{#each [1, 2, 3] as i (i)}<i class={{ on: i <= s.ditto.charges }}></i>{/each}</span></span>
    </button>
  </div>
</header>
{#if !wide}{@render stock()}{/if}

{#snippet stock()}
  <ul>
    {#each shown as r (r)}
      {const have = $derived(Math.floor(s.res[r] + 1e-6))}{const max = $derived(E.cap(s, r))}
      <li class="cell" in:grow title="{RES_NAME[r]}: {have} of {max}">
        <ResIcon res={r} size={20} />
        <span><b class={{ hot: have >= max }}>{have}<span class="sr"> of {max}</span></b>{#if rate(r)}<em>+{+rate(r).toFixed(rate(r) < 10 ? 1 : 0)}<span class="sr"> a minute</span></em>{/if}<small>{r === 'star' ? 'Stars' : RES_NAME[r]}</small></span>
        <i style="transform:scaleX({Math.min(1, have / max)})"></i>
      </li>
    {/each}
  </ul>
{/snippet}

<style>
  /* One bar: time and progress sit in cells like the resources. On a phone, only the first row stays while scrolling. */
  header { display: grid; grid-template-columns: auto auto 1fr; gap: 8px; align-items: center; background: var(--card); padding: calc(6px + env(safe-area-inset-top)) 12px 6px; position: sticky; top: 0; z-index: 5; border-bottom: 1px solid transparent; transition: border-color var(--fast); }
  header.stuck { border-color: var(--line); }
  ul { list-style: none; margin: 0; padding: 0 12px 8px; background: var(--card); border-bottom: 1px solid var(--line); display: grid; gap: 4px 8px; grid-template-columns: repeat(4, 1fr); }
  .cell { display: flex; align-items: center; gap: 4px; position: relative; padding-bottom: 4px; } .cell > svg { flex: none; }
  .cell > span { display: grid; grid-template-columns: auto 1fr; column-gap: 3px; align-items: baseline; line-height: 1.1; }
  .cell > span > small { grid-column: 1 / -1; } small { font-size: 11px; font-weight: 500; color: var(--dim); }
  em { font-style: normal; font-size: 11px; color: var(--dim); }
  b { font-variant-numeric: tabular-nums; } .time b { font-size: 14px; white-space: nowrap; }
  .cell > i { position: absolute; bottom: 0; left: 0; width: 100%; height: 2px; background: var(--accent); border-radius: 2px; transform-origin: left; transition: transform var(--slow) linear; } .time > i { background: var(--hot); }
  .controls { display: flex; gap: 8px; justify-content: end; }
  .speed { min-width: 44px; padding-inline: 6px; }
  .ditto { display: flex; align-items: center; gap: 4px; padding: 0 10px 0 2px; line-height: 1.1; font-size: 14px; }
  .face { height: 40px; display: grid; align-content: end; } .swap { display: grid; text-align: left; } .swap > span { grid-area: 1 / 1; transition: opacity var(--fast); } .swap:not(.hurrying) > :last-child, .swap.hurrying > :first-child { opacity: 0; }
  .pips { display: flex; gap: 3px; margin-top: 4px; } .pips i { width: 9px; height: 5px; border-radius: 3px; background: var(--line); transition: background-color var(--mid); } .pips i.on { background: #a779c4; }
  @media (min-width: 960px) {
    header { grid-template-columns: 80px auto 1fr auto; column-gap: 12px; border-color: var(--line); }
    ul { padding: 0; border: 0; background: none; grid-template-columns: repeat(auto-fill, minmax(73px, 1fr)); column-gap: 6px; }
  }
</style>
