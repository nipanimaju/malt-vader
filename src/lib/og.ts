// Grafiki do udostępnień (og:image), 1200×630: karta wpisu (zdjęcie butelki + nazwa + ocena)
// i karta ogólna bloga. Generuje je src/pages/og/[name].jpg.ts przy buildzie; tu są ścieżki i teksty.
import { asList, isBottle, loc, tagLabel, type Post } from './posts';
import type { Lang } from './i18n';

export const OG_SIZE = { width: 1200, height: 630 } as const;

export interface OgText { eyebrow: string; title: string; subtitle?: string; score?: number }

/** Teksty na karcie wpisu: „DESTYLARNIA · REGION”, tytuł, podtytuł, ocena. */
export function ogText(post: Post, lang: Lang): OgText {
  const d = post.data;
  const l = loc(post, lang);
  const parts = [
    ...asList<string>(d.distillery),
    ...(d.secret ? [d.secret] : []),
    ...asList<string>(d.region).map((r) => tagLabel('region', r, lang)),
  ];
  const fallback = isBottle(post) ? '' : lang === 'pl' ? 'Relacja' : 'Report';
  return { eyebrow: [...new Set(parts)].join(' · ') || fallback, title: l.title, subtitle: l.subtitle, score: d.score ?? undefined };
}

/** Czy wersja EN karty różni się od PL (inny tytuł, podtytuł albo nazwa regionu)? Jeśli nie, EN używa karty PL. */
export const ogNeedsEn = (post: Post) => JSON.stringify(ogText(post, 'pl')) !== JSON.stringify(ogText(post, 'en'));

/** Nazwa pliku karty (bez .jpg), np. „aberlour-12” albo „aberlour-12-en”. */
export const ogName = (post: Post, lang: Lang) => (lang === 'en' && ogNeedsEn(post) ? `${post.slug}-en` : post.slug);

export const ogPostPath = (post: Post, lang: Lang) => `/og/${ogName(post, lang)}.jpg`;
export const ogDefaultPath = (lang: Lang) => (lang === 'pl' ? '/og/default.jpg' : '/og/default-en.jpg');
