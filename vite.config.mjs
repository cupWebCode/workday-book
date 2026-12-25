// Vite builds only the UI (renderer). The main process and preload.js are plain JS and are not bundled.
// Output goes to out/renderer and is loaded with loadFile, in development and in the installed app.
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { fileURLToPath } from 'node:url';

// ---------- Paths ----------

const fromRoot = (relative) => fileURLToPath(new URL(relative, import.meta.url));

// ---------- Config ----------

export default defineConfig({
  root: fromRoot('./src/renderer'),
  // Relative asset paths, because the pages are opened from file://
  base: './',
  plugins: [react()],
  build: {
    outDir: fromRoot('./out/renderer'),
    emptyOutDir: true,
    // Electron 45 is a recent Chromium, no need for old browser support
    target: 'chrome140',
    // The size warning is meant for websites. Here files load from the local disk, so the limit is higher
    chunkSizeWarningLimit: 1500,
    // One page for each window: main, quick entry and the confirmation dialog
    rolldownOptions: {
      input: {
        index: fromRoot('./src/renderer/index.html'),
        quick: fromRoot('./src/renderer/quick.html'),
        confirm: fromRoot('./src/renderer/confirm.html'),
      },
    },
  },
});
