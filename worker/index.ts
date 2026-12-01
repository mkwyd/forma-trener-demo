/**
 * Cloudflare Worker – „serwer” strony.
 *
 * Pliki statyczne (HTML, CSS, zdjęcia z dist/) Cloudflare serwuje sam, zanim w ogóle
 * dojdzie do tego kodu – razem z nagłówkami z dist/_headers. Worker uruchamia się tylko
 * dla adresów, które nie są plikami: obsługuje /api/contact, a resztę oddaje do plików
 * statycznych (czyli nieistniejące adresy dostają naszą stronę 404).
 */
import { handleContact } from './contact';

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const { pathname } = new URL(request.url);
    if (pathname === '/api/contact') return handleContact(request, env);
    return env.ASSETS.fetch(request);
  },
};
