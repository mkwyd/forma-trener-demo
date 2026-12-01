/** /robots.txt – instrukcje dla robotów wyszukiwarek, z adresem mapy strony. */
import type { APIRoute } from 'astro';
import { site } from '../data/site';

export const GET: APIRoute = () =>
  new Response(
    `User-agent: *
Allow: /
Disallow: /api/

Sitemap: ${new URL('/sitemap.xml', site.url).href}
`,
    { headers: { 'Content-Type': 'text/plain; charset=utf-8' } },
  );
