// @ts-check
import { defineConfig } from 'astro/config';

// https://astro.build/config
export default defineConfig({
  site: 'https://forma-trener-demo.pages.dev',
  build: {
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
