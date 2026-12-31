<script module lang="ts">
  /* Each Pokémon keeps its place in the scene for as long as it lives in the zone. */
  const places: Record<string, Map<string, number>> = {};
  function placesFor(zone: string, here: string[]) {
    const map = (places[zone] ??= new Map());
    for (const n of map.keys()) if (!here.includes(n)) map.delete(n);
    const taken = new Set(map.values());
    for (const n of here) if (!map.has(n)) { let i = 0; while (taken.has(i)) i++; taken.add(i); map.set(n, i); }
    return new Map(map);
  }
</script>

<script lang="ts">
  import { D, type Zone } from '../rules/data';
  import * as E from '../rules/engine';
  import { game, zoneName } from '../game.svelte';
  import Sprite from './Sprite.svelte';
  import { RES_NAME, listOf } from './art';
  import { looks } from './looks.svelte';
  import { popIn, popOut } from './motion';
  let { zone }: { zone: Zone } = $props();

  const s = $derived(game.s);
  const land = $derived(s.zones[zone].land);
  const period = $derived(E.period(s.t));
  const here = $derived(E.keys(s.mons).filter(n => E.home(s, s.mons[n].home)?.zone === zone));
  const words = $derived(E.keys(D.AXES).flatMap(a => (land[a] ? [D.AXES[a][land[a] > 0 ? 1 : 0]] : [])));
  const favours = $derived(D.BASIC.filter(r => E.landHas(s, zone, D.FAVOURS[r])).map(r => RES_NAME[r].toLowerCase()));
  const sky = $derived([['#ffe3c2', '#cfe9f2'], ['#8fcdf0', '#d7f0f7'], ['#1f2850', '#4a4d83']][period]);
  const ground = $derived(land.wet < 0 ? (land.warm < 0 ? '#a99f8c' : '#c0a873') : land.warm > 0 ? '#93bd5c' : land.warm < 0 ? '#74ad8e' : '#84b56c');
  const hill = $derived(land.high > 0 ? 'M0 150 60 70 110 105 185 18 255 100 300 60 400 140V200H0z' : land.high < 0 ? 'M0 118Q200 108 400 118V200H0z' : 'M0 112Q90 66 190 104T400 92V200H0z');
  /* A fixed, slightly uneven pattern over the ground. x runs from 0 at the left edge to 1 at the right. */
  const spot = (i: number) => ({ x: (i * 0.618 + 0.08) % 1, y: (i % 3) * 13 + (i % 2) * 5 });
  const at = $derived(placesFor(zone, here));
</script>

<div class={['scene', { night: period === 2, shade: land.bright < 0 }]}>
  <svg viewBox="0 0 400 200" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
    <defs><linearGradient id="sky" x2="0" y2="1"><stop stop-color={sky[0]} /><stop offset="1" stop-color={sky[1]} /></linearGradient></defs>
    <rect width="400" height="200" fill="url(#sky)" />
    {#if period === 2}<circle cx="320" cy="38" r="15" fill="#f6efcf" />{#each [30, 90, 150, 215, 262, 375] as x, i (x)}<circle cx={x} cy={16 + ((i * 23) % 44)} r="1.500" fill="#fff" />{/each}
    {:else if land.bright >= 0}<circle cx={period ? 330 : 350} cy={period ? 38 : 66} r={land.bright > 0 ? 22 : 15} fill="#ffd75e" />{/if}
    <path d={hill} fill={ground} opacity=".7" />
    <path d="M0 138Q120 122 230 136T400 130V200H0z" fill={ground} />
    {#if land.bright < 0}{#each [8, 48, 330, 372] as x (x)}<path d="M{x} 140l16-62 16 62z" fill="#2f5145" />{/each}{/if}
    {#if land.wet > 0}<path d="M0 176Q50 168 100 176T200 176T300 176T400 176V200H0z" fill="#4a97cf" /><path d="M20 188h40M150 190h50M290 187h60" stroke="#fff" stroke-width="2" opacity=".6" />{/if}
  </svg>
  <div class="who" aria-hidden="true">
    {#each here as n (n)}{const p = $derived(spot(at.get(n) ?? 0))}<span in:popIn out:popOut style="left:calc({p.x.toFixed(3)} * (100% - 64px));bottom:{p.y}px;z-index:{40 - p.y}"><Sprite name={n} size={64} look={looks.scene} /></span>{/each}
  </div>
  <div class="words"><h2>{zoneName(zone)}</h2><p>{listOf(words) || 'Neutral'} land{favours.length ? `. Good for ${listOf(favours)}` : ''}</p></div>
</div>

<style>
  .scene { position: relative; isolation: isolate; height: 190px; border-radius: 16px; overflow: hidden; }
  svg { position: absolute; inset: 0; width: 100%; height: 100%; transition: filter var(--slow); } stop { transition: stop-color var(--slow); } path { transition: fill var(--slow); }
  .shade svg { filter: brightness(.82) saturate(.9); } .night svg { filter: brightness(.72); }
  .words { position: absolute; left: 10px; top: 10px; background: rgb(255 255 255 / .88); color: #1d2a22; border-radius: 10px; padding: 5px 10px; font-size: 14px; max-width: calc(100% - 20px); }
  .words p::first-letter { text-transform: uppercase; }
  .who span { position: absolute; }
  @media (min-width: 960px) { .scene { height: 260px; } }
</style>
