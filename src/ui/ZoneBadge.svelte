<script lang="ts">
  /* Hangs over a zone's name while somebody or something waits there. Tapping it collects every gift there, or greets one visitor. */
  import { BADGE_ICON } from './art';
  import { popIn, popOut } from './motion';
  let { kind, n, label, onclick }: { kind: 'visitor' | 'gift'; n: number; label: string; onclick: () => void } = $props();
</script>

{#if n}<button class={kind} aria-label={label} title={label} in:popIn out:popOut {onclick}><svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">{@html BADGE_ICON[kind]}</svg>{n}</button>{/if}

<style>
  button { --c: var(--hot); position: relative; display: flex; align-items: center; gap: 3px; height: 24px; min-height: 0; padding: 0 8px 0 6px; border: 2px solid var(--bg); border-radius: 99px; background: var(--c); color: light-dark(#fff, #2b1405); font-size: 13px; line-height: 1; font-weight: 700; font-variant-numeric: tabular-nums; }
  .gift { --c: light-dark(#7d4a9e, #d7b0ef); color: light-dark(#fff, #2a1038); }
  /* A small tail points at the name. */
  button::before { content: ''; position: absolute; left: 50%; bottom: -4px; width: 7px; height: 7px; translate: -50% 0; rotate: 45deg; border-radius: 0 0 2px; background: var(--c); }
  /* Easier to hit than it looks. */
  button::after { content: ''; position: absolute; inset: -13px -4px -5px; }
  svg { fill: currentColor; position: relative; }
</style>
