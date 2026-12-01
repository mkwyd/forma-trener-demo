/**
 * Minimalne typy środowiska Cloudflare Workers – tylko to, czego używamy.
 * (Zamiast instalować całą paczkę @cloudflare/workers-types.)
 */
interface KVNamespace {
  get(key: string): Promise<string | null>;
  put(key: string, value: string, options?: { expirationTtl?: number }): Promise<void>;
}

/** Dostęp do plików statycznych strony (folder dist/). */
interface Fetcher {
  fetch(request: Request): Promise<Response>;
}

/** Zmienne i powiązania ustawione w wrangler.jsonc oraz w panelu Cloudflare. */
interface Env {
  ASSETS: Fetcher;
  RATE_LIMIT?: KVNamespace;
  TURNSTILE_SECRET_KEY?: string;
  RESEND_API_KEY?: string;
  CONTACT_TO_EMAIL?: string;
  CONTACT_FROM_EMAIL?: string;
  /** "true" = nie wysyłaj maila (tryb demo / testy lokalne). */
  MAIL_DRY_RUN?: string;
}
