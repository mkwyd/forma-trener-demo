/**
 * Zmienne CSS z kolorów i fontów w site.ts. Wklejane do <head> każdej strony
 * (bez dodatkowego zapytania). Zmiana palety pod nowego klienta = zmiana kilku linijek
 * w site.ts, a CSS komponentów używa tylko zmiennych (var(--color-accent) itd.).
 * CSP dopuszcza ten <style> po skrócie SHA-256 (integrations/security-headers.mjs).
 */
import { site } from '../data/site';

const kebab = (s: string) => s.replace(/[A-Z]/g, (m) => '-' + m.toLowerCase());

export function themeCss(): string {
  const { colors, fonts } = site.theme;
  const colorVars = Object.entries(colors)
    .map(([name, value]) => `--color-${kebab(name)}:${value};`)
    .join('');
  return (
    `:root{${colorVars}` +
    `--font-display:'${fonts.display}','Iowan Old Style',Georgia,serif;` +
    `--font-body:'${fonts.body}',ui-sans-serif,system-ui,-apple-system,'Segoe UI',sans-serif;}`
  );
}
