// Grafiki do udostępnień (og:image) generowane przy buildzie: /og/<slug>.jpg, /og/<slug>-en.jpg
// (tylko gdy wersja EN ma inny tekst) oraz /og/default.jpg i /og/default-en.jpg. Patrz src/lib/og.ts.
import type { APIRoute } from 'astro';
import { getPosts, type Post } from '../../lib/posts';
import { ogName, ogNeedsEn, ogText } from '../../lib/og';
import { renderDefaultCard, renderPostCard } from '../../lib/og-render';
import type { Lang } from '../../lib/i18n';

type Props = { lang: Lang; post?: Post };

export async function getStaticPaths() {
  const posts = await getPosts();
  return [
    { params: { name: 'default' }, props: { lang: 'pl' } },
    { params: { name: 'default-en' }, props: { lang: 'en' } },
    ...posts.flatMap((post) => [
      { params: { name: ogName(post, 'pl') }, props: { lang: 'pl', post } },
      ...(ogNeedsEn(post) ? [{ params: { name: ogName(post, 'en') }, props: { lang: 'en', post } }] : []),
    ]),
  ];
}

export const GET: APIRoute<Props> = async ({ props }) => {
  const { lang, post } = props;
  const img = post
    ? await renderPostCard(ogText(post, lang), post.data.photo)
    : await renderDefaultCard(lang, 'src/assets/img/pawel.webp');
  return new Response(new Uint8Array(img), { headers: { 'Content-Type': 'image/jpeg' } });
};
