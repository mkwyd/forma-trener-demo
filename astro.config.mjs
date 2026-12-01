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
    // CSS wklejony w HTML: strona nie czeka na osobne pliki CSS (szybsze LCP na telefonie).
    // CSP nadal bez 'unsafe-inline' – integracja security-headers dopuszcza te <style> po skrótach SHA-256.
    inlineStylesheets: 'always',
  },
  vite: {
    build: {
      // To samo dla skryptów: zawsze osobne pliki, żeby CSP nie musiało zezwalać na skrypty w HTML.
      assetsInlineLimit: 0,
    },
  },
});
