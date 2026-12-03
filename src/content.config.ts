import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';
import { REGION_NAMES } from './lib/i18n';

// Każdy wpis to folder: src/content/posts/<slug>/pl.md (dane + tekst PL) i en.md (tekst EN).
// category: butelka (domyślnie) = pełne dane butelki i ocena; inne = zwykły wpis (event, wizyta w destylarni).
// Pola *En (titleEn, subtitleEn, photoAltEn, excerptEn) to wersja angielska; jeśli ich brak, strona EN
// używa wartości polskiej (photoAltEn: tytułu i podtytułu).
const region = z.enum(REGION_NAMES);

const posts = defineCollection({
  loader: glob({ pattern: '*/pl.md', base: './src/content/posts' }),
  schema: z.object({
    title: z.string(),
    titleEn: z.string().optional(),
    subtitle: z.string().optional(),
    subtitleEn: z.string().optional(),
    category: z.enum(['butelka', 'inne']).default('butelka'),
    // Tylko prawdziwe destylarnie. Whisky z nieujawnionej destylarni: `secret: "Secret Speyside"` (bez distillery).
    distillery: z.union([z.string(), z.array(z.string())]).optional(),
    secret: z.string().startsWith('Secret ').optional(),
    region: z.union([region, z.array(region)]).optional(),
    bottler: z.string().optional(),
    vintage: z.string().optional(),
    distilled: z.string().optional(),
    bottled: z.string().optional(),
    age: z.number().int().positive().optional(),
    abv: z.number().min(0).max(100).optional(),
    cask: z.string().optional(),
    bottles: z.number().int().positive().optional(),
    volume: z.string().optional(),
    unchillFiltered: z.boolean().default(false),
    score: z.number().min(0).max(100).optional(),
    whiskybase: z.string().url().optional(),
    photo: z.string().startsWith('/img/'),
    photoAlt: z.string(),
    photoAltEn: z.string().optional(),
    date: z.coerce.date(),
    excerptPl: z.string(),
    excerptEn: z.string(),
    draft: z.boolean().default(false),
  }),
});

const postsEn = defineCollection({
  loader: glob({ pattern: '*/en.md', base: './src/content/posts' }),
  schema: z.object({}),
});

export const collections = { posts, postsEn };
