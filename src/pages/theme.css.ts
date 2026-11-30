/**
 * Generuje /theme.css podczas budowania strony – z kolorów i fontów w site.ts.
 * Dzięki temu zmiana palety pod nowego klienta = zmiana kilku linijek w site.ts,
 * a CSS komponentów używa tylko zmiennych (var(--color-accent) itd.).
 *
 * To osobny plik, a nie <style> wpisany w HTML, bo wtedy możemy mieć
 * ścisłą politykę CSP (style-src 'self') bez 'unsafe-inline'.
 */
import type { APIRoute } from 'astro';
import { site } from '../data/site';

const kebab = (s: string) => s.replace(/[A-Z]/g, (m) => '-' + m.toLowerCase());

export const GET: APIRoute = () => {
  const { colors, fonts } = site.theme;
  const colorVars = Object.entries(colors)
    .map(([name, value]) => `  --color-${kebab(name)}: ${value};`)
    .join('\n');

  const css = `:root {
${colorVars}
  --font-display: '${fonts.display}', 'Iowan Old Style', Georgia, serif;
  --font-body: '${fonts.body}', ui-sans-serif, system-ui, -apple-system, 'Segoe UI', sans-serif;
}
`;
  return new Response(css, { headers: { 'Content-Type': 'text/css; charset=utf-8' } });
};
