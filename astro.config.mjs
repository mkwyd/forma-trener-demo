// @ts-check
import { defineConfig } from 'astro/config';
import securityHeaders from './integrations/security-headers.mjs';

// https://astro.build/config
export default defineConfig({
  site: 'https://forma-trener-demo.maks-wydorski.workers.dev',
  integrations: [securityHeaders()],
  // Czyste adresy: /polityka-prywatnosci (bez ukośnika na końcu) – jeden adres = jedna strona dla Google.
  trailingSlash: 'never',
  build: {
    format: 'file',
    // CSS zawsze jako osobne pliki, nigdy jako <style> w HTML.
    // Dzięki temu Content-Security-Policy może mieć style-src 'self' bez 'unsafe-inline'.
    inlineStylesheets: 'never',
  },
  vite: {
    build: {
      // To samo dla skryptów: zawsze osobne pliki, żeby CSP nie musiało zezwalać na skrypty w HTML.
      assetsInlineLimit: 0,
    },
  },
});
