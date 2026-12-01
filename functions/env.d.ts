/**
 * Minimalne typy środowiska Cloudflare Pages Functions – tylko to, czego używamy.
 * (Zamiast instalować całą paczkę @cloudflare/workers-types.)
 */
interface KVNamespace {
  get(key: string): Promise<string | null>;
  put(key: string, value: string, options?: { expirationTtl?: number }): Promise<void>;
}

interface PagesContext<Env> {
  request: Request;
  env: Env;
  params: Record<string, string | string[]>;
  waitUntil(promise: Promise<unknown>): void;
  next(): Promise<Response>;
}

type PagesFunction<Env = unknown> = (context: PagesContext<Env>) => Response | Promise<Response>;
