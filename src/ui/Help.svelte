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
    <li><strong>Form a habitat.</strong> The right pieces touching each other make one, in any shape. Three grass brings a common resident: <Layout needs={{ grass: 3 }} size="20px" /></li>
    <li><strong>Invite someone, or keep building.</strong> Rarer residents need five or six pieces. An invitation uses its pieces up. Tap a loose piece to see who it could bring.</li>
    <li><strong>Earn hearts.</strong> Everyone living on a finished board earns one heart, up to three each. A zone has only a few boards, so full hearts take planning.</li>
    <li><strong>Learn each zone's own tiles.</strong> One kind is fixed to every board, and another turns up in your hand. Tap one on the board to see what it does.</li>
    <li><strong>Use their moves.</strong> A resident with {B.COMFY} pieces it likes around it does one thing for you, once. Ditto can copy any resident's move.</li>
  </ol>
  <p>The board ends when it is full. You can replay any board with new pieces, then keep whichever result you prefer. Anyone you meet stays in the dex either way. {D.PERIODS[2]} comes round every few pieces, and some residents only come then.</p>
  <dl>{#each skills as k (k)}<dt>{MOVES[k].name}</dt><dd>{MOVES[k].text}</dd>{/each}</dl>
</Sheet>

<style>
  ol { margin: 0; padding-left: 22px; display: grid; gap: 10px; } dl { margin: 0; display: grid; grid-template-columns: auto 1fr; gap: 6px 14px; } dt { font-weight: 600; } dd { margin: 0; color: var(--dim); }
</style>
