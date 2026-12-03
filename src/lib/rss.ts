import rss from '@astrojs/rss';
import { getPosts, loc, postUrl } from './posts';
import { routes, ui, type Lang } from './i18n';

export async function rssFeed(lang: Lang, site: URL) {
  const posts = await getPosts();
  return rss({
    title: ui[lang].rssTitle,
    description: ui[lang].siteDescription,
    site: new URL(routes.home[lang], site).href,
    items: posts.map((p) => {
      const l = loc(p, lang);
      return { title: l.title, description: l.excerpt, pubDate: p.data.date, link: postUrl(lang, p.slug) };
    }),
    customData: `<language>${lang}</language>`,
  });
}
