/**
 * POST /api/contact – Cloudflare Pages Function (kod działa na serwerze Cloudflare, nie w przeglądarce).
 *
 * Kolejność kontroli (od najtańszej do najdroższej):
 *  1. metoda, rozmiar, pochodzenie zapytania (Origin),
 *  2. honeypot – bot dostaje „sukces”, ale nic nie wysyłamy,
 *  3. limit wysyłek z jednego adresu IP (rate limiting w Cloudflare KV),
 *  4. walidacja wszystkich pól,
 *  5. weryfikacja tokenu Turnstile u Cloudflare,
 *  6. wysyłka e-maila przez Resend (zwykły tekst – żadnego HTML z danych użytkownika).
 *
 * Sekrety (TURNSTILE_SECRET_KEY, RESEND_API_KEY) są tylko w zmiennych środowiskowych Cloudflare.
 */
import { validate, type ContactData } from '../_lib/validate';

interface Env {
  TURNSTILE_SECRET_KEY?: string;
  RESEND_API_KEY?: string;
  CONTACT_TO_EMAIL?: string;
  CONTACT_FROM_EMAIL?: string;
  /** "true" = nie wysyłaj maila, tylko wypisz go w logach (testy lokalne). */
  MAIL_DRY_RUN?: string;
  RATE_LIMIT?: KVNamespace;
}

const MAX_BODY_BYTES = 16 * 1024; // formularz tekstowy nigdy nie potrzebuje więcej
const RATE_LIMIT_MAX = 5; // wiadomości…
const RATE_LIMIT_WINDOW = 60 * 60; // …na godzinę z jednego IP

// ---------- Odpowiedzi ----------

/**
 * Plik _headers działa tylko dla plików statycznych – odpowiedzi funkcji muszą mieć
 * nagłówki bezpieczeństwa ustawione tutaj. API zwraca tylko JSON, więc CSP może być
 * najostrzejsze z możliwych: „nic nie wolno”.
 */
const SECURITY_HEADERS = {
  'Content-Security-Policy': "default-src 'none'; frame-ancestors 'none'",
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Strict-Transport-Security': 'max-age=31536000; includeSubDomains',
  'Cache-Control': 'no-store',
};

const wantsJson = (request: Request) => (request.headers.get('Accept') ?? '').includes('application/json');

/** Odpowiedź dla fetch (JSON) albo przekierowanie, gdy formularz wysłano bez JS. */
function reply(request: Request, status: number, body: Record<string, unknown>) {
  if (wantsJson(request)) {
    return new Response(JSON.stringify(body), {
      status,
      headers: { ...SECURITY_HEADERS, 'Content-Type': 'application/json; charset=utf-8' },
    });
  }
  const page = body.ok ? '/wiadomosc-wyslana' : '/wiadomosc-blad';
  return new Response(null, {
    status: 303,
    headers: { ...SECURITY_HEADERS, Location: new URL(page, request.url).toString() },
  });
}

// ---------- Pomocnicze ----------

async function sha256(text: string) {
  const data = new TextEncoder().encode(text);
  const hash = await crypto.subtle.digest('SHA-256', data);
  return [...new Uint8Array(hash)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

/** Zwraca true, jeśli limit przekroczony. Przechowujemy tylko skrót IP, nigdy sam adres. */
async function isRateLimited(env: Env, ip: string): Promise<boolean> {
  if (!env.RATE_LIMIT) {
    console.warn('Brak powiązania RATE_LIMIT (KV) – limit wysyłek wyłączony.');
    return false;
  }
  const key = `rl:${(await sha256(`forma:${ip}`)).slice(0, 32)}`;
  const count = Number((await env.RATE_LIMIT.get(key)) ?? 0);
  if (count >= RATE_LIMIT_MAX) return true;
  await env.RATE_LIMIT.put(key, String(count + 1), { expirationTtl: RATE_LIMIT_WINDOW });
  return false;
}

async function verifyTurnstile(env: Env, token: string, ip: string): Promise<boolean> {
  if (!env.TURNSTILE_SECRET_KEY) {
    console.error('Brak TURNSTILE_SECRET_KEY – odrzucam wiadomość.');
    return false;
  }
  if (!token || token.length > 2048) return false;
  const body = new FormData();
  body.append('secret', env.TURNSTILE_SECRET_KEY);
  body.append('response', token);
  body.append('remoteip', ip);
  const res = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', { method: 'POST', body });
  if (!res.ok) return false;
  const result = (await res.json()) as { success: boolean; 'error-codes'?: string[] };
  if (!result.success) console.warn('Turnstile odrzucił token:', result['error-codes']);
  return result.success === true;
}

/** Usuwa znaki nowej linii – nagłówki maila (np. temat) nie mogą ich zawierać (header injection). */
const oneLine = (s: string) => s.replace(/[\r\n]+/g, ' ').slice(0, 150);

async function sendEmail(env: Env, data: ContactData): Promise<boolean> {
  const text = [
    `Nowa wiadomość z formularza na stronie.`,
    ``,
    `Imię: ${data.name}`,
    `${data.contactType === 'email' ? 'E-mail' : 'Telefon'}: ${data.contact}`,
    `Usługa: ${data.service}`,
    ``,
    `Wiadomość:`,
    data.message,
  ].join('\n');

  const email = {
    from: env.CONTACT_FROM_EMAIL || 'Formularz FORMA <onboarding@resend.dev>',
    to: [env.CONTACT_TO_EMAIL],
    subject: oneLine(`Formularz: ${data.name} – ${data.service}`),
    text, // tylko tekst – nawet „<script>” w wiadomości to po prostu napis
    ...(data.contactType === 'email' ? { reply_to: data.contact } : {}),
  };

  if (env.MAIL_DRY_RUN === 'true') {
    // Tryb demo: nic nie wysyłamy i NIE zapisujemy danych osobowych w logach –
    // tylko tyle, ile trzeba, żeby było widać, że formularz działa.
    console.log(
      `[MAIL_DRY_RUN] Wiadomość przyjęta, nie wysłana. Usługa: ${data.service}, ` +
        `kontakt: ${data.contactType}, długość treści: ${data.message.length} znaków.`,
    );
    return true;
  }
  if (!env.RESEND_API_KEY || !env.CONTACT_TO_EMAIL) {
    console.error('Brak RESEND_API_KEY lub CONTACT_TO_EMAIL.');
    return false;
  }

  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(email),
  });
  if (!res.ok) console.error('Resend zwrócił błąd:', res.status, await res.text());
  return res.ok;
}

// ---------- Obsługa zapytania ----------

export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  // 1a. Pochodzenie: formularz może wysłać tylko nasza własna strona.
  const origin = request.headers.get('Origin');
  if (origin && origin !== new URL(request.url).origin) {
    return reply(request, 403, { ok: false, message: 'Niedozwolone źródło zapytania.' });
  }

  // 1b. Rozmiar i typ danych.
  const length = Number(request.headers.get('Content-Length') ?? 0);
  if (length > MAX_BODY_BYTES) {
    return reply(request, 413, { ok: false, message: 'Wiadomość jest za duża.' });
  }
  const type = request.headers.get('Content-Type') ?? '';
  if (!type.startsWith('multipart/form-data') && !type.startsWith('application/x-www-form-urlencoded')) {
    return reply(request, 415, { ok: false, message: 'Nieobsługiwany format danych.' });
  }

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return reply(request, 400, { ok: false, message: 'Nieprawidłowe dane formularza.' });
  }

  // 2. Honeypot: człowiek nie widzi pola „company”. Wypełnione = bot → udajemy sukces.
  if (String(form.get('company') ?? '').trim() !== '') {
    return reply(request, 200, { ok: true });
  }

  const ip = request.headers.get('CF-Connecting-IP') ?? '0.0.0.0';

  // 3. Limit wysyłek.
  if (await isRateLimited(env, ip)) {
    return reply(request, 429, {
      ok: false,
      message: 'Wysłano już kilka wiadomości. Spróbuj ponownie za godzinę albo zadzwoń.',
    });
  }

  // 4. Walidacja pól.
  const result = validate(form);
  if (!result.ok) {
    return reply(request, 422, { ok: false, message: 'Popraw zaznaczone pola.', errors: result.errors });
  }

  // 5. Turnstile – czy to człowiek.
  const token = String(form.get('cf-turnstile-response') ?? '');
  if (!(await verifyTurnstile(env, token, ip))) {
    return reply(request, 400, {
      ok: false,
      message: 'Nie udało się potwierdzić, że nie jesteś botem. Odśwież stronę i spróbuj ponownie.',
    });
  }

  // 6. Wysyłka.
  if (!(await sendEmail(env, result.data))) {
    return reply(request, 502, { ok: false, message: 'Nie udało się wysłać wiadomości. Spróbuj ponownie albo zadzwoń.' });
  }

  return reply(request, 200, { ok: true });
};

/** Każda inna metoda niż POST (np. wejście na /api/contact w przeglądarce). */
export const onRequest: PagesFunction<Env> = async () =>
  new Response('Method Not Allowed', {
    status: 405,
    headers: { ...SECURITY_HEADERS, Allow: 'POST', 'Content-Type': 'text/plain; charset=utf-8' },
  });
