// Wspólne getStaticPaths dla tras PL i EN.
import { getCollection } from 'astro:content';
import { getPosts, groupBy, slugOf, tagSlug, type Post, type Tag, type TagKind } from './posts';
import type { Lang } from './i18n';

export interface PostProps {
  post: Post;
  enEntry?: Awaited<ReturnType<typeof getCollection<'postsEn'>>>[number];
  newer?: Post;
  older?: Post;
}

export async function postPaths() {
  const posts = await getPosts();
  const en = await getCollection('postsEn');
  return posts.map((post, i) => ({
    params: { slug: post.slug },
    props: { post, enEntry: en.find((e) => slugOf(e) === post.slug), newer: posts[i - 1], older: posts[i + 1] } satisfies PostProps,
  }));
}

export async function tagPaths(kind: TagKind, lang: Lang) {
  const tags = groupBy(await getPosts(), kind, lang);
  return tags.map((tag) => ({ params: { tag: tagSlug(kind, tag.name, lang) }, props: { tag } satisfies { tag: Tag } }));
}
