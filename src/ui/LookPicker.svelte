<script lang="ts">
  import Sprite from './Sprite.svelte';
  import { looks, type Look } from './looks.svelte';
  let { where, title }: { where: 'scene' | 'rest'; title: string } = $props();
  const options: [Look, string][] = [['pixel', 'Pixel sprites'], ['model', '3D models']];
</script>

<fieldset>
  <legend>{title}</legend>
  {#each options as [look, label] (look)}
    <label><input type="radio" name="look-{where}" value={look} checked={looks[where] === look} onchange={() => looks.set(where, look)} /><Sprite name="Pikachu" size={44} {look} /><span>{label}</span></label>
  {/each}
</fieldset>

<style>
  fieldset { border: 0; margin: 0; padding: 0; display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
  legend { padding: 0 0 6px; font-weight: 600; }
  label { display: flex; align-items: center; gap: 8px; min-height: 60px; padding: 6px 10px; border: 2px solid var(--line); border-radius: 12px; cursor: pointer; font-size: 15px; line-height: 1.2; }
  input { appearance: none; position: absolute; width: 1px; height: 1px; min-height: 0; padding: 0; border: 0; opacity: 0; }
  label:has(:checked) { border-color: var(--accent); background: var(--soft); font-weight: 600; }
  label:has(:focus-visible) { outline: 3px solid var(--accent); outline-offset: 2px; }
</style>
