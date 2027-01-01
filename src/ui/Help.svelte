<script lang="ts">
  import { D, type Skill } from '../rules/data';
  import { B, MOVES } from '../rules/engine';
  import Layout from './Layout.svelte';
  import Sheet from './Sheet.svelte';
  let { onclose }: { onclose: () => void } = $props();
  const skills = Object.keys(MOVES) as Skill[];
</script>

<Sheet title="How to play" {onclose}>
  <ol>
    <li><strong>Place pieces.</strong> Choose one from your hand, then tap an empty square.</li>
    <li><strong>Build habitats.</strong> Touching pieces make one. Three grass is a Tall Grass: <Layout needs={{ grass: 3 }} /></li>
    <li><strong>Invite someone, or wait.</strong> A bigger habitat brings a rarer resident. Residents can't share pieces, so each invitation uses some up.</li>
    <li><strong>Make them happy.</strong> A resident has one heart, plus one for each piece it likes in the eight squares around it, up to {B.MAX_HEARTS}.</li>
    <li><strong>Use their moves.</strong> Everyone who moves in can do one thing for you, once. Ditto can copy any of them.</li>
  </ol>
  <p>The board ends when it is full. Your score is the hearts on it, and everyone you meet stays in the notebook and opens new habitats. {D.PERIODS[2]} comes round every few pieces, and some residents only come then.</p>
  <dl>{#each skills as k (k)}<dt>{MOVES[k].name}</dt><dd>{MOVES[k].text}</dd>{/each}</dl>
</Sheet>

<style>
  ol { margin: 0; padding-left: 22px; display: grid; gap: 10px; } dl { margin: 0; display: grid; grid-template-columns: auto 1fr; gap: 6px 14px; } dt { font-weight: 600; } dd { margin: 0; color: var(--dim); }
</style>
