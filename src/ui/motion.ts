/* Every movement in the game uses these lengths and curves. Keep them in step with the ones in app.css. */
import { cubicIn, cubicInOut, cubicOut } from 'svelte/easing';
import { prefersReducedMotion } from 'svelte/motion';
import type { TransitionConfig } from 'svelte/transition';

const FAST = 120, MID = 200, SLOW = 320;
const ms = (n: number) => (prefersReducedMotion.current ? 0 : n);
const phone = () => !matchMedia('(min-width: 640px)').matches;

/* Things arrive slowing down and leave speeding up, a little faster than they came. */
const enter = (duration: number, css: TransitionConfig['css']): TransitionConfig => ({ duration: ms(duration), easing: cubicOut, css });
const leave = (duration: number, css: TransitionConfig['css']): TransitionConfig => ({ duration: ms(duration), easing: cubicIn, css });

export const flipping = { duration: () => ms(MID), easing: cubicOut };

/* A new screen, or a new zone. `from` is 1 when it comes from the right and -1 from the left. */
export const screen = (_: Element, { from = 0 } = {}) => enter(MID, (t, u) => `opacity:${t};transform:translateX(${u * from * 24}px)`);
export const popIn = (_: Element) => enter(MID, t => `opacity:${t};scale:${0.85 + 0.15 * t}`);
export const popOut = (_: Element) => leave(FAST, t => `opacity:${t};scale:${0.85 + 0.15 * t}`);
export const dropIn = (_: Element) => enter(MID, (t, u) => `opacity:${t};transform:translateY(${u * -12}px)`);
export const dropOut = (_: Element) => leave(FAST, t => `opacity:${t}`);

/* Sheets rise from the bottom edge on a phone and grow slightly on a computer. */
const sheet = (t: number, u: number) => `--shade:${t};` + (phone() ? `transform:translateY(${u * 100}%)` : `opacity:${t};transform:scale(${0.96 + 0.04 * t})`);
export const sheetIn = (_: Element) => enter(SLOW, sheet);
export const sheetOut = (_: Element) => leave(MID, sheet);

/* Opens or closes the space a card takes, gap included, so what is below slides instead of jumping. */
function space(node: Element) {
  const s = getComputedStyle(node), h = parseFloat(s.height), gap = parseFloat(getComputedStyle(node.parentElement!).rowGap) || 0;
  const pads = (['padding-top', 'padding-bottom', 'border-top-width', 'border-bottom-width'] as const).map(p => [p, parseFloat(s.getPropertyValue(p))] as const);
  return (t: number, u: number) => `overflow:clip;min-height:0;height:${h * t}px;margin-bottom:${-gap * u}px;opacity:${t};${pads.map(([p, n]) => `${p}:${n * t}px`).join(';')}`;
}
export const grow = (node: Element) => enter(MID, space(node));
/* With `done`, the card first stays a moment, marked as done. */
export function shrink(node: Element, { done = false } = {}): TransitionConfig {
  if (done) node.classList.add('done');
  return { duration: ms(MID), delay: done ? 700 : 0, easing: cubicInOut, css: space(node) };
}
