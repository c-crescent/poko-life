<script lang="ts">
  import { residents, stars, B } from '../rules/engine';
  import { game } from '../game.svelte';
  import { listOf } from './art';
  import Sheet from './Sheet.svelte';
  import Sprite from './Sprite.svelte';
  const s = $derived(game.s);
  const won = $derived(stars(s)), next = $derived(B.STARS[won]);
</script>

<Sheet title={`${game.score} hearts`} onclose={() => game.fresh()} action="New board">
  <p class="stars" role="img" aria-label="{won} of 3 stars">{#each B.STARS as n, i (n)}<svg viewBox="0 0 24 24" width="48" height="48" aria-hidden="true"><path d="m12 2 3 7 7 .6-5.400 4.800L18.300 22 12 17.800 5.700 22l1.700-7.600L2 9.600 9 9z" fill={i < won ? '#f0a91f' : 'var(--line)'} /></svg>{/each}</p>
  <p>{residents(s).length} moved in. {next ? `${next - game.score} more hearts for the ${won ? 'next' : 'first'} star.` : 'All three stars!'} {game.score >= game.best ? 'This is your best board.' : `Your best is ${game.best}.`}</p>
  <div class="row">{#each residents(s) as n (n)}<Sprite name={n} size={56} alt={n} />{/each}</div>
  {#if s.fresh.length}<p><strong>New in your notebook:</strong> {listOf(s.fresh)}.</p>{/if}
</Sheet>

<style>.stars { display: flex; justify-content: center; gap: 8px; }</style>
