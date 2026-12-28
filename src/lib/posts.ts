import { getCollection, type CollectionEntry } from 'astro:content';
import { REGIONS, routes, ui, type Lang, type Region } from './i18n';

export function slugify(s: string): string {
  return s
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[łŁ]/g, 'l')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

export function slugOf(entry: { filePath?: string; id: string }): string {
  const parts = (entry.filePath ?? entry.id).split(/[\\/]/);
  return parts[parts.length - 2] ?? entry.id.split('/')[0];
}

export type Post = CollectionEntry<'posts'> & { slug: string };

let cache: Post[] | undefined;
/** Opublikowane wpisy (bez draftów), od najnowszego, z polem `slug` = nazwa folderu. */
export async function getPosts(): Promise<Post[]> {
  if (cache && import.meta.env.PROD) return cache; // w dev bez cache, żeby edycje wpisów były widoczne
  const all = await getCollection('posts', (p) => !p.data.draft);
  cache = all
    .map((p) => ({ ...p, slug: slugOf(p) }))
    .sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf());
  return cache;
}

/** Pole tekstowe lub lista (wpisy z kilkoma butelkami mają po kilka tagów). */
export const asList = <T extends string>(v?: T | T[]): T[] => (v === undefined ? [] : Array.isArray(v) ? v : [v]);

export const isBottle = (p: { data: { category: string } }) => p.data.category !== 'inne';

export const postUrl = (lang: Lang, slug: string) => `${routes.post[lang]}${slug}/`;

/** Drobne polskie wtrącenia w polach butelki (nr, sampel, 0,7 l) w wersji angielskiej. */
const enText = (s?: string) =>
  s
    ?.replace(/\bnr\.?\s*/g, 'No. ')
    .replace(/\bsampelki\b/g, 'samples')
    .replace(/\bsampel\b/g, 'sample')
    .replace(/\bminiatura\b/g, 'miniature')
    .replace(/(\d),(\d)/g, '$1.$2');

/** Podtytuł bez kropek "·" (w plikach wpisów zostają jako separator, na stronie są przecinkami). */
const commas = (s?: string) => s?.replace(/\s·\s/g, ', ');

/** Pola wpisu w danym języku. */
export function loc(p: Post, lang: Lang) {
  const d = p.data;
  if (lang === 'pl') {
    return { title: d.title, subtitle: commas(d.subtitle), excerpt: d.excerptPl, photoAlt: d.photoAlt, cask: d.cask, volume: d.volume };
  }
  const title = d.titleEn ?? d.title;
  const subtitle = commas(d.subtitleEn ?? d.subtitle);
  return {
    title,
    subtitle,
    excerpt: d.excerptEn,
    photoAlt: d.photoAltEn ?? [title, subtitle].filter(Boolean).join(' – '),
    cask: enText(d.cask),
    volume: enText(d.volume),
  };
}

/* ---------- tagi: destylarnie, regiony, bottlerzy ---------- */

export type TagKind = 'distillery' | 'region' | 'bottler' | 'secret';

/** Klucz grupy oryginalnych butelkowań destylarni. */
export const OB = 'OB';
const OB_RE = /\((Distillery|Original) Bottling\)|Distillery Exclusive|Distillers Ltd|Glengyle Ltd/i;
const BOTTLER_ALIAS: Record<string, string> = {
  'Jack Wiebers Whisky World': 'Jack Wiebers',
  Glenscoma: 'Scoma',
  'Phil & Simon Thompson': 'Thompson Bros.',
  'Meadowside Blending': 'The Maltman',
  'Hercynian Distilling Co.': OB,
};

/** Bottler do strony tagu: bez dopisków w nawiasie, warianty jednej firmy razem, butelkowania destylarni jako OB. */
export function bottlerGroup(b: string): string {
  if (OB_RE.test(b)) return OB;
  const base = b.replace(/\s*\(.*\)\s*$/, '').trim();
  return BOTTLER_ALIAS[base] ?? base;
}

export function tagsOf(p: Post, kind: TagKind): string[] {
  const d = p.data;
  if (kind === 'bottler') return d.bottler ? [bottlerGroup(d.bottler)] : [];
  if (kind === 'secret') return d.secret ? [d.secret] : [];
  return asList<string>(d[kind]);
}

export function tagLabel(kind: TagKind, name: string, lang: Lang): string {
  if (kind === 'region' && lang === 'en') return REGIONS[name as Region] ?? name;
  if (kind === 'bottler' && name === OB) return ui[lang].obLabel;
  return name;
}

export const tagSlug = (kind: TagKind, name: string, lang: Lang) => slugify(tagLabel(kind, name, lang));
export const tagUrl = (kind: TagKind, name: string, lang: Lang) => `${routes[kind][lang]}${tagSlug(kind, name, lang)}/`;

/** Strony tagów z jednym wpisem mają noindex i nie trafiają do sitemap; od 2 wpisów indeksują się same. */
export const INDEX_MIN_POSTS = 2;
export const isIndexable = (tag: Tag) => tag.posts.length >= INDEX_MIN_POSTS;

/** Średnia ocena i najlepszy wpis z ocenami w grupie (do opisów i nagłówków stron tagów). */
export function scoreStats(posts: Post[]) {
  const scored = posts.filter((p) => p.data.score != null);
  if (scored.length === 0) return { avg: undefined, best: undefined };
  const sum = scored.reduce((s, p) => s + p.data.score!, 0);
  const best = [...scored].sort((a, b) => b.data.score! - a.data.score! || b.data.date.valueOf() - a.data.date.valueOf())[0];
  return { avg: Math.round((sum / scored.length) * 10) / 10, best };
}

export interface Tag {
  kind: TagKind;
  name: string;
  posts: Post[];
}

export function groupBy(posts: Post[], kind: TagKind, lang: Lang = 'pl'): Tag[] {
  const map = new Map<string, Tag>();
  for (const p of posts) {
    for (const name of tagsOf(p, kind)) {
      if (!map.has(name)) map.set(name, { kind, name, posts: [] });
      map.get(name)!.posts.push(p);
    }
  }
  return [...map.values()].sort((a, b) => tagLabel(kind, a.name, lang).localeCompare(tagLabel(kind, b.name, lang), lang));
}
