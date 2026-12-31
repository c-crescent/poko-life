/* How Pokémon are drawn. A choice for this device, so it is kept apart from the save and its code. */
export type Look = 'pixel' | 'model';
const KEY = 'poko-life-looks';
class Looks {
  /* The zone scene, and everywhere else. */
  scene = $state<Look>('pixel');
  rest = $state<Look>('model');
  constructor() {
    try {
      const d = JSON.parse(localStorage.getItem(KEY) ?? '{}');
      for (const k of ['scene', 'rest'] as const) if (d[k] === 'pixel' || d[k] === 'model') this[k] = d[k];
    } catch { /* Blocked or unreadable, so the usual look stays. */ }
  }
  set(where: 'scene' | 'rest', look: Look) {
    this[where] = look;
    try { localStorage.setItem(KEY, JSON.stringify({ scene: this.scene, rest: this.rest })); } catch { /* It still applies until the page closes. */ }
  }
}
export const looks = new Looks();
