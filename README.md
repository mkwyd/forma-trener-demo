# FORMA – strona demonstracyjna trenera personalnego

> **Strona demonstracyjna – firma fikcyjna.** Projekt: Maksymilian Wydorski.
> FORMA, Michał Nowak, opinie, metamorfozy i dane kontaktowe są wymyślone.

Szybka, dostępna i bezpieczna strona-wizytówka dla lokalnej firmy, przygotowana jako **szablon**:
całą treść zmienia się w jednym pliku, a sekcje można włączać, wyłączać i przestawiać.

**Technologia:** [Astro 7](https://astro.build) (statyczny HTML), czysty CSS, ~3 KB JavaScriptu,
Cloudflare Pages + Pages Functions (formularz), Cloudflare Turnstile (antyspam), Resend (e-mail).

---

## Uruchomienie lokalnie

Wymagania: **Node.js LTS** (≥ 22) i Git.

```bash
npm install          # instalacja zależności (dokładne wersje z package-lock.json)
npm run dev          # podgląd na http://localhost:4321 (odświeża się przy zmianach)
npm run build        # wersja produkcyjna do folderu dist/
npm run preview:cf   # build + lokalny serwer Cloudflare z formularzem: http://localhost:8788
```

Do testowania formularza lokalnie utwórz dwa pliki (oba są w `.gitignore`):

```bash
# .env – klucz publiczny używany podczas budowania
PUBLIC_TURNSTILE_SITE_KEY=1x00000000000000000000AA      # testowy klucz Cloudflare (zawsze przepuszcza)

# .dev.vars – sekrety dla lokalnego serwera Cloudflare
TURNSTILE_SECRET_KEY=1x0000000000000000000000000000000AA  # testowy sekret Cloudflare
MAIL_DRY_RUN=true                                          # mail wypisze się w terminalu zamiast wysyłki
CONTACT_TO_EMAIL=test@example.com
```

---

## Jak przerobić stronę dla nowego klienta

1. **Treść – `src/data/site.ts`.** Tu jest wszystko: nazwa, dane kontaktowe, godziny, kolory, fonty,
   teksty sekcji, oferta, cennik, FAQ, opinie, polityka prywatności, SEO. Komponenty nie zawierają tekstów.
2. **Kolejność i widoczność sekcji** – tablica `site.sections`. Usuń wpis, żeby ukryć sekcję.
3. **Kolory** – `site.theme.colors`. Generują się z nich zmienne CSS (`/theme.css`). Sprawdź kontrast
   (min. 4.5:1 dla tekstu) i podgląd na `/styleguide`.
4. **Fonty** – pliki `.woff2` do `public/fonts/`, reguły `@font-face` w `src/styles/fonts.css`,
   nazwy w `site.theme.fonts`. Podmień ścieżki w `<link rel="preload">` w `src/layouts/Base.astro`.
5. **Zdjęcia** – do `src/assets/images/` i ich nazwy w `site.ts`. Astro samo zrobi wersje AVIF/WebP.
   Zaktualizuj `photoCredits` (autorzy zdjęć).
6. **Obrazek do udostępniania (`public/og.jpg`, 1200×630) i ikony** (`favicon-32.png`, `apple-touch-icon.png`,
   `icon-192.png`, `icon-512.png`) – podmień na nowe.
7. **Adres strony** – `site.url` w `site.ts` i `site` w `astro.config.mjs`.
8. **Wyłącz tryb demo** – `site.demo.enabled = false` (znika pasek i dopiski „przykładowe”), usuń
   dopiski „przykładowe” z treści opinii/efektów, jeśli są prawdziwe (i masz zgodę klientów).
9. **Polityka prywatności** – `privacy` w `site.ts`. Przy prawdziwym kliencie skonsultuj ją z prawnikiem.

---

## Wdrożenie (GitHub → Cloudflare Pages)

1. Wypchnij repozytorium na GitHub.
2. Cloudflare → **Workers & Pages → Create → Pages → Connect to Git** → wybierz repozytorium.
3. Ustawienia budowania: preset **Astro**, polecenie `npm run build`, katalog `dist`.
   Zmienne budowania: `NODE_VERSION=24`, `PUBLIC_TURNSTILE_SITE_KEY=<klucz publiczny>`.
4. **Turnstile** (Cloudflare → Turnstile → Add widget): domena `<projekt>.pages.dev`, tryb *Managed*.
5. **KV** (Workers & Pages → KV → Create namespace, np. `forma-rate-limit`), potem w projekcie
   Pages: **Settings → Bindings → KV namespace**, nazwa zmiennej `RATE_LIMIT`.
6. **Resend** (resend.com, darmowe konto) → API Key z uprawnieniem *Sending access*.
   Bez własnej domeny Resend wysyła tylko na adres, na który założono konto.
7. Pages → **Settings → Variables and Secrets** (Production), jako *Secret*:
   `TURNSTILE_SECRET_KEY`, `RESEND_API_KEY`, `CONTACT_TO_EMAIL`.
8. Ponów wdrożenie (Deployments → Retry). Od teraz każdy `git push` na `main` wdraża stronę.

---

## Bezpieczeństwo – co jest zrobione

- **Brak logiki biznesowej w przeglądarce.** Strona nie przyjmuje płatności; ceny to tylko tekst.
  Gdyby dodać płatności, cena musi pochodzić z serwera / operatora (np. Stripe Payment Links),
  a przeglądarka wysyła jedynie identyfikator produktu – nigdy kwotę.
- **Formularz (`functions/api/contact.ts`)** – walidacja wszystkich pól na serwerze, limity długości,
  usługa tylko z listy, sprawdzanie `Origin`, limit 16 KB, honeypot, weryfikacja tokenu Turnstile
  na serwerze, limit 5 wiadomości/h na IP (KV, przechowywany tylko skrót IP), e-mail jako czysty tekst,
  temat bez znaków nowej linii.
- **Nagłówki** – `dist/_headers` generowany przy buildzie (`integrations/security-headers.mjs`):
  CSP bez `'unsafe-inline'` (skrypt inline dopuszczony po skrócie SHA-256), HSTS, `nosniff`,
  Referrer-Policy, Permissions-Policy, `frame-ancestors 'none'`, X-Frame-Options, COOP.
- **Sekrety** tylko w zmiennych środowiskowych Cloudflare; `.env` i `.dev.vars` w `.gitignore`,
  `.env.example` bez wartości.
- **Zależności** – tylko `astro` (+ `wrangler` jako narzędzie), dokładne wersje, `package-lock.json`,
  `npm audit` bez podatności.
- **Linki zewnętrzne** z `rel="noopener noreferrer"`, brak `innerHTML` w skryptach.
- **RODO** – brak ciasteczek i analityki, fonty lokalnie, mapa bez osadzania Google.

---

## Struktura projektu

```
src/data/site.ts            ← cała treść i ustawienia
src/components/sections/    ← sekcje strony (niezależne od treści)
src/components/ui/          ← nagłówek, stopka, nagłówki sekcji, JSON-LD, pasek „Zadzwoń”
src/layouts/Base.astro      ← <head>: SEO, Open Graph, fonty
src/styles/                 ← system projektowy (tokeny, typografia, siatka) i fonty
src/scripts/                ← menu, animacje, lightbox, formularz (małe, osobne pliki)
src/pages/                  ← strona główna, polityka prywatności, 404, sitemap, robots, theme.css
functions/api/contact.ts    ← obsługa formularza na serwerze Cloudflare
integrations/               ← generowanie nagłówków bezpieczeństwa
public/                     ← fonty, ikony, obrazek OG
```

---

## Źródła

**Zdjęcia** – [Unsplash](https://unsplash.com) (Licencja Unsplash: darmowe użycie, także komercyjne):
- hero, „O mnie”, galeria 01–02: [Vitaly Gariev](https://unsplash.com/@silverkblack)
- galeria 03–06: [Jakub Klucký](https://unsplash.com/@jakubklucky)

**Fonty** – SIL Open Font License 1.1, hostowane lokalnie:
- [Newsreader](https://fonts.google.com/specimen/Newsreader) (Production Type)
- [Schibsted Grotesk](https://fonts.google.com/specimen/Schibsted+Grotesk) (Schibsted)
