// Sitemap z alternatywami językowymi (hreflang). Pomija strony z noindex: wyszukiwarkę, 404
// i strony tagów z jednym wpisem (wrócą automatycznie, gdy tag dostanie drugi wpis).
import type { APIRoute } from 'astro';
import { getPosts, groupBy, isIndexable, postUrl, tagUrl, type TagKind } from '../lib/posts';
import { LANGS, routes, type Alternates, type Route } from '../lib/i18n';

const STATIC: Route[] = ['home', 'distillery', 'region', 'bottler', 'secret', 'top20', 'other', 'about', 'glossary'];
const TAG_KINDS: TagKind[] = ['distillery', 'region', 'bottler', 'secret'];

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');

export const GET: APIRoute = async ({ site }) => {
  const abs = (p: string) => esc(new URL(p, site).href);
  const posts = await getPosts();
  const latest = posts[0]?.data.date;
  const entries: { alt: Alternates; lastmod?: Date }[] = [
    ...STATIC.map((r) => ({ alt: { pl: routes[r].pl, en: routes[r].en }, lastmod: r === 'home' ? latest : undefined })),
    ...posts.map((p) => ({ alt: { pl: postUrl('pl', p.slug), en: postUrl('en', p.slug) }, lastmod: p.data.date })),
    ...TAG_KINDS.flatMap((kind) =>
      groupBy(posts, kind)
        .filter(isIndexable)
        .map((g) => ({ alt: { pl: tagUrl(kind, g.name, 'pl'), en: tagUrl(kind, g.name, 'en') }, lastmod: g.posts[0]?.data.date })),
    ),
  ];

  const links = (alt: Alternates) =>
    LANGS.map((l) => `<xhtml:link rel="alternate" hreflang="${l}" href="${abs(alt[l])}"/>`).join('') +
    `<xhtml:link rel="alternate" hreflang="x-default" href="${abs(alt.pl)}"/>`;

  const urls = entries.flatMap(({ alt, lastmod }) =>
    LANGS.map((l) =>
      `<url><loc>${abs(alt[l])}</loc>${lastmod ? `<lastmod>${lastmod.toISOString().slice(0, 10)}</lastmod>` : ''}${links(alt)}</url>`,
    ),
  );

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${urls.join('\n')}
</urlset>
`;
  return new Response(xml, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
};
