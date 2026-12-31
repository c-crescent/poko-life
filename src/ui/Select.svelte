<script module lang="ts">
  import type { Res, SpeciesName } from '../rules/data';
  export interface Option { value: string; label: string; note?: string; res?: Res; mon?: SpeciesName | 'Ditto' }
  export interface Group { label?: string; list: Option[] }
</script>

<script lang="ts">
  /* The game's dropdown. Focus stays on the button, and the list is drawn above everything, open sheets included. */
  import { flushSync } from 'svelte';
  import ResIcon from './ResIcon.svelte';
  import Sprite from './Sprite.svelte';
  interface Props { label: string; groups: Group[]; value?: string; placeholder?: string; hot?: boolean; disabled?: boolean; onpick: (value: string) => void }
  let { label, groups, value = '', placeholder = '', hot = false, disabled = false, onpick }: Props = $props();

  const id = $props.id();
  let button: HTMLButtonElement, menu: HTMLDivElement;
  let open = $state(false), at = $state(''), place = $state('');
  const all = $derived(groups.flatMap(g => g.list));
  const chosen = $derived(all.find(o => o.value === value));
  const optionId = (v: string) => `${id}-${all.findIndex(o => o.value === v)}`;

  function put() {
    const r = button.getBoundingClientRect(), vh = document.documentElement.clientHeight, vw = document.documentElement.clientWidth;
    const want = Math.min(380, all.length * 44 + groups.filter(g => g.label).length * 30 + 14), below = vh - r.bottom - 14, above = r.top - 14, up = below < want && above > below;
    const width = Math.min(Math.max(r.width, 240), vw - 16), left = Math.max(8, Math.min(r.left, vw - width - 8));
    place = `left:${left}px;width:${width}px;max-height:${Math.min(380, up ? above : below)}px;${up ? `bottom:${vh - r.top + 6}px;--from:6px` : `top:${r.bottom + 6}px;--from:-6px`}`;
  }
  function show(e: ToggleEvent) {
    const opening = e.newState === 'open';
    // Filled in before the browser draws it, so it never appears empty or in the wrong place.
    flushSync(() => { open = opening; if (opening) { at = chosen?.value ?? all[0]?.value ?? ''; put(); } });
    if (opening) requestAnimationFrame(() => reach('center'));
  }
  const reach = (block: ScrollLogicalPosition) => document.getElementById(optionId(at))?.scrollIntoView({ block });
  function pick(v: string) { menu.hidePopover(); onpick(v); }

  let typed = '', typedAt = 0;
  function key(e: KeyboardEvent) {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (!open) { if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); menu.showPopover(); } return; }
    const i = all.findIndex(o => o.value === at), last = all.length - 1;
    let to = -1;
    if (e.key === 'ArrowDown') to = Math.min(last, i + 1);
    else if (e.key === 'ArrowUp') to = Math.max(0, i - 1);
    else if (e.key === 'Home') to = 0;
    else if (e.key === 'End') to = last;
    else if (e.key === 'Tab') return menu.hidePopover();
    else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); if (all[i]) pick(at); return; }
    else if (e.key.length === 1) {
      typed = (e.timeStamp - typedAt > 700 ? '' : typed) + e.key.toLowerCase(); typedAt = e.timeStamp;
      to = all.findIndex(o => o.label.toLowerCase().startsWith(typed));
    } else return;
    e.preventDefault();
    if (to >= 0) { at = all[to].value; reach('nearest'); }
  }
  const moved = (e: Event) => { if (open && !(e.target instanceof Node && menu.contains(e.target))) put(); };
</script>

<svelte:window onscrollcapture={moved} onresize={moved} />

<button bind:this={button} type="button" class={['pick', { hot, open }]} {disabled} popovertarget="{id}-menu" role="combobox" aria-label={label} aria-haspopup="listbox"
  aria-expanded={open} aria-controls="{id}-menu" aria-activedescendant={open && at !== undefined ? optionId(at) : undefined} onkeydown={key}>
  {#if chosen?.res}<ResIcon res={chosen.res} size={20} />{/if}<span class="text">{chosen?.label ?? placeholder}{#if chosen?.note}<small>{chosen.note}</small>{/if}</span>
  <svg class="arrow" viewBox="0 0 12 12" width="12" height="12" aria-hidden="true"><path d="m2 4 4 4 4-4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" /></svg>
</button>
<div bind:this={menu} id="{id}-menu" class="menu" popover="auto" role="listbox" aria-label={label} tabindex="-1" style={place} onbeforetoggle={show}>
  {#if open}{#each groups as g (g.label)}
    <div role="group" aria-label={g.label}>{#if g.label}<div class="head" aria-hidden="true">{g.label}</div>{/if}
      {#each g.list as o (o.value)}
        <!-- The keyboard is handled on the button, which keeps the focus. -->
        <!-- svelte-ignore a11y_click_events_have_key_events -->
        <div id={optionId(o.value)} class={['option', { at: at === o.value }]} role="option" tabindex="-1" aria-selected={o.value === value} onmousedown={e => e.preventDefault()} onpointermove={() => (at = o.value)} onclick={() => pick(o.value)}>
          {#if o.res}<ResIcon res={o.res} size={24} />{:else if o.mon}<Sprite name={o.mon} size={32} />{/if}
          <span class="text">{o.label}{#if o.note}<small>{o.note}</small>{/if}</span>
          {#if o.value === value}<svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><path d="m3 8.500 3.500 3.500L13 5" fill="none" stroke="var(--accent)" stroke-width="2.500" stroke-linecap="round" stroke-linejoin="round" /></svg>{/if}
        </div>{/each}
    </div>{/each}{/if}
</div>

<style>
  .pick { display: flex; align-items: center; gap: 8px; width: 100%; background: var(--card); font-weight: 500; text-align: left; }
  .pick.hot { border-color: var(--hot); } .pick.open { border-color: var(--accent); }
  .text { flex: 1; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  small { margin-left: 6px; font-size: 13px; font-weight: 400; color: var(--dim); }
  .arrow { flex: none; color: var(--dim); transition: rotate var(--mid) var(--enter); } .open .arrow { rotate: 180deg; }
  .menu { position: fixed; inset: auto; margin: 0; padding: 6px; overflow: auto; overscroll-behavior: contain; color: var(--ink); background: var(--card); border: 1px solid var(--line); border-radius: 14px; box-shadow: 0 8px 28px rgb(0 0 0 / .22);
    opacity: 0; translate: 0 var(--from, 0); transition: opacity var(--fast) var(--leave), translate var(--fast) var(--leave), display var(--fast) allow-discrete, overlay var(--fast) allow-discrete; }
  .menu:popover-open { opacity: 1; translate: 0 0; transition-timing-function: var(--enter); }
  @starting-style { .menu:popover-open { opacity: 0; translate: 0 var(--from, 0); } }
  .head { padding: 8px 10px 2px; font-size: 13px; line-height: 20px; font-weight: 700; color: var(--dim); }
  .option { display: flex; align-items: center; gap: 10px; min-height: 44px; padding: 6px 10px; border-radius: 9px; cursor: pointer; } .option svg { flex: none; } .option .text { white-space: normal; }
  .option.at { background: var(--soft); } .option[aria-selected='true'] { font-weight: 600; }
</style>
