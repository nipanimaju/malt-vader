import { defineConfig } from 'astro/config';
import rehypeGlossary from './src/lib/rehype-glossary.mjs';

// Domena bloga: z niej powstają canonical, og:image, hreflang, sitemap, RSS i robots.txt.
// Sitemap generuje src/pages/sitemap.xml.ts (z hreflang i bez stron noindex).
export default defineConfig({
  site: 'https://maltvader.com',
  markdown: {
    rehypePlugins: [rehypeGlossary],
  },
});
