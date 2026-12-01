/**
 * Zamienia nazwę pliku z site.ts (np. 'gallery/01.jpg') na obraz, który Astro
 * potrafi zoptymalizować (<Picture> → AVIF/WebP w kilku rozmiarach).
 * Literówka w nazwie pliku = czytelny błąd przy budowaniu, a nie pusty obrazek na stronie.
 */
import type { ImageMetadata } from 'astro';

const files = import.meta.glob<{ default: ImageMetadata }>('/src/assets/images/**/*.{jpg,jpeg,png,webp,avif}', {
  eager: true,
});

export function img(path: string): ImageMetadata {
  const file = files[`/src/assets/images/${path}`];
  if (!file) throw new Error(`Nie znaleziono zdjęcia: src/assets/images/${path}`);
  return file.default;
}
