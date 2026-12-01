/**
 * /sitemap.xml – lista stron dla wyszukiwarek, generowana podczas budowania.
 * Strony techniczne (404, styleguide, potwierdzenia formularza) celowo pomijamy – mają noindex.
 */
import type { APIRoute } from 'astro';
import { site } from '../data/site';

const pages = [
  { path: '/', priority: '1.0' },
  { path: '/polityka-prywatnosci', priority: '0.3' },
];

export const GET: APIRoute = () => {
  const lastmod = new Date().toISOString().slice(0, 10);
  const urls = pages
    .map(
      (p) => `  <url>
    <loc>${new URL(p.path, site.url).href}</loc>
    <lastmod>${lastmod}</lastmod>
    <priority>${p.priority}</priority>
  </url>`,
    )
    .join('\n');

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>
`;
  return new Response(xml, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
};
