/**
 * Integracja Astro: po zbudowaniu strony generuje plik dist/_headers dla Cloudflare (Workers Static Assets – ten sam format co Pages).
 *
 * Dlaczego automatycznie? Content-Security-Policy zezwala tylko na skrypty z naszego serwera
 * ('self') plus konkretne skrypty wpisane w HTML – rozpoznawane po skrócie SHA-256 ich treści.
 * Gdyby ktoś zmienił choć jeden znak takiego skryptu, ręcznie wpisany skrót przestałby pasować
 * i skrypt by nie zadziałał. Tutaj skróty liczą się same przy każdym buildzie.
 *
 * <script type="application/ld+json"> (dane dla Google) pomijamy – to nie kod, CSP go nie dotyczy.
 */
import { createHash } from 'node:crypto';
import { readFile, readdir, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

/** Zewnętrzne źródło, którego potrzebuje Turnstile (skrypt + ramka z wyzwaniem). */
const TURNSTILE = 'https://challenges.cloudflare.com';

const buildCsp = (scriptHashes, styleHashes) =>
  [
    "default-src 'self'", // domyślnie: tylko nasz serwer
    `script-src 'self' ${scriptHashes.join(' ')} ${TURNSTILE}`, // brak 'unsafe-inline'!
    // CSS jest wklejony w HTML (szybsze pierwsze wyświetlenie) – dopuszczony po skrótach,
    // więc wstrzyknięty <style> albo atrybut style="…" nadal zostanie zablokowany.
    `style-src 'self' ${styleHashes.join(' ')}`,
    "img-src 'self' data:",
    "font-src 'self'",
    "connect-src 'self'", // fetch tylko do naszego /api/contact
    `frame-src ${TURNSTILE}`, // jedyna dozwolona ramka: wyzwanie Turnstile
    "manifest-src 'self'",
    "form-action 'self'", // formularz może wysłać dane tylko do nas
    "base-uri 'self'",
    "object-src 'none'", // żadnych wtyczek (Flash itp.)
    "frame-ancestors 'none'", // nikt nie może osadzić naszej strony w ramce (clickjacking)
    'upgrade-insecure-requests',
  ].join('; ');

const securityHeaders = (csp) => [
  `Content-Security-Policy: ${csp}`,
  'Strict-Transport-Security: max-age=31536000; includeSubDomains',
  'X-Content-Type-Options: nosniff',
  'Referrer-Policy: strict-origin-when-cross-origin',
  'Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=(), usb=(), browsing-topics=()',
  'X-Frame-Options: DENY',
  'Cross-Origin-Opener-Policy: same-origin',
];

async function htmlFiles(dir) {
  const entries = await readdir(dir, { withFileTypes: true, recursive: true });
  return entries
    .filter((e) => e.isFile() && e.name.endsWith('.html'))
    .map((e) => path.join(e.parentPath ?? e.path, e.name));
}

export default function securityHeadersIntegration() {
  return {
    name: 'security-headers',
    hooks: {
      'astro:build:done': async ({ dir, logger }) => {
        const outDir = fileURLToPath(dir);
        const hashes = new Set();
        const styleHashes = new Set();
        const sha = (body) => `'sha256-${createHash('sha256').update(body).digest('base64')}'`;
        const inlineScript = /<script(?![^>]*\bsrc=)(?![^>]*type="application\/ld\+json")[^>]*>([\s\S]*?)<\/script>/g;
        const inlineStyle = /<style[^>]*>([\s\S]*?)<\/style>/g;

        for (const file of await htmlFiles(outDir)) {
          const html = await readFile(file, 'utf8');
          for (const [, body] of html.matchAll(inlineScript)) {
            if (body.trim()) hashes.add(sha(body));
          }
          for (const [, body] of html.matchAll(inlineStyle)) {
            if (body.trim()) styleHashes.add(sha(body));
          }
        }

        const csp = buildCsp([...hashes], [...styleHashes]);
        const content = [
          '# Plik generowany automatycznie przez integrations/security-headers.mjs – nie edytuj ręcznie.',
          '',
          '/*',
          ...securityHeaders(csp).map((h) => `  ${h}`),
          '',
          '# Pliki z hashem w nazwie nigdy się nie zmieniają – przeglądarka może je trzymać rok.',
          '/_astro/*',
          '  Cache-Control: public, max-age=31536000, immutable',
          '',
          '/fonts/*',
          '  Cache-Control: public, max-age=31536000, immutable',
          '',
        ].join('\n');

        await writeFile(path.join(outDir, '_headers'), content);
        logger.info(`_headers wygenerowany (CSP: ${hashes.size} skrypt(y) i ${styleHashes.size} styl(e) inline po skrótach).`);
      },
    },
  };
}
