import { defineConfig } from 'vite';

// Configurazione unica per Vite (server di sviluppo e build)
// e per Vitest (i test usano la stessa configurazione).
export default defineConfig({
  build: {
    outDir: 'dist', // cartella generata da "npm run build" (quella che Vercel pubblica)
  },
  test: {
    environment: 'jsdom', // simula il DOM del browser, utile per testare la UI
    include: ['tests/**/*.test.js'],
    passWithNoTests: true, // finché non scriviamo i test, "npm test" non fallisce
  },
});
