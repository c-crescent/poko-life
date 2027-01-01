import { svelte } from '@sveltejs/vite-plugin-svelte';
import { VitePWA } from 'vite-plugin-pwa';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  // The repository name, because Pages serves the game from c-crescent.github.io/poko-life/
  base: '/poko-life/',
  plugins: [
    svelte(),
    VitePWA({
      // A new version waits until the player taps Update, so it never reloads mid-visit.
      registerType: 'prompt',
      workbox: {
        globPatterns: ['**/*.{js,css,html,png,gif,webp,svg,webmanifest}'],
        // The large models load when someone arrives, and are kept from then on.
        globIgnores: ['**/models-large/**'],
        runtimeCaching: [{ urlPattern: /\/sprites\/models-large\//, handler: 'CacheFirst', options: { cacheName: 'models-large' } }],
      },
      manifest: {
        name: 'Poko-Life', short_name: 'Poko-Life', description: 'Lay out habitats, invite residents and use their moves.',
        display: 'standalone', background_color: '#eef3ec', theme_color: '#2f7d4f',
        icons: [
          { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
    }),
  ],
  test: { include: ['test/**/*.test.ts'] },
});
