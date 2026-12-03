import type { ImageMetadata } from 'astro';

// Zdjęcia główne wpisów leżą w src/assets/img/, a we wpisie zapisane są jako `photo: "/img/<plik>.webp"`.
// Dzięki temu Astro generuje z nich mniejsze wersje (srcset) z wymiarami. Zdjęcia wplecione w tekst
// wpisu zostają w public/img/. Jeśli pliku nie ma w src/assets, używana jest zwykła ścieżka z public/.
const assets = import.meta.glob<{ default: ImageMetadata }>('/src/assets/img/**/*.{webp,jpg,jpeg,png,avif}', { eager: true });

export function resolvePhoto(path: string): ImageMetadata | string {
  return assets[`/src/assets${path}`]?.default ?? path;
}

/** Zdjęcie destylarni: src/assets/img/dist/<slug>.webp (nazwa pliku = slug tagu). */
export function distPhoto(slug: string): ImageMetadata | null {
  return assets[`/src/assets/img/dist/${slug}.webp`]?.default ?? null;
}
