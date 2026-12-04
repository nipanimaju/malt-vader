# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

Malt Vader: a static, bilingual whisky blog built with Astro 5. Polish lives at the site root (`/`), English under `/en/`. The project is not a git repository.

```
npm install
npm run dev      # localhost:4321 (Pagefind search is not available in dev)
npm run build    # astro build && pagefind --site dist
npm run preview  # serve dist/, including search
npm run check    # astro check (TypeScript strict + template diagnostics)
npm run deploy   # build + FTP upload of changed files only (scripts/deploy.mjs, credentials in .env)
npm run deploy:dry  # build + list what would be uploaded or deleted
```

Deploy compares SHA-1 hashes against `.deploy-manifest.json`, so **the build must be deterministic**: no `Math.random()`, timestamps or other per-build values in the HTML. Otherwise every page counts as changed. Uploads go through the system `curl` (FTPS), with assets before pages. Deploy deletes only files it uploaded earlier, so the visit counter's data is safe.

There is no test suite. Verify changes with `npm run check` plus `npm run build`. The build validates every post's frontmatter against the Zod schema, including the region enum and score range.

The site is hosted at `https://maltvader.com` on Hostido, a PHP host; this domain is `site` in `astro.config.mjs` and every absolute URL is built from it. Social profile URLs live in `src/lib/site.ts` (`SOCIAL`). They feed the header, footer, mobile menu, the `components/Follow.astro` box (under posts and on About) and JSON-LD `sameAs`.

## Routing and i18n

- **Views and route files:** every page is a view in `src/views/*.astro` that takes a `lang` prop. The route files in `src/pages/` are thin wrappers, one for PL and one for EN (e.g. `pages/destylarnie/[tag].astro` and `pages/en/distilleries/[tag].astro`). Shared `getStaticPaths` live in `src/lib/paths.ts`. Write them as `export function getStaticPaths()`: an arrow-function export is not recognised.
- **Translated segments:** EN paths use translated segments, so all URLs come from the `routes` map in `src/lib/i18n.ts`. Never hardcode paths.
- **Alternates:** each view passes `alternates` (`{pl, en}` URLs) to `layouts/Base.astro`. Base uses them for hreflang, canonical and the PL/EN switcher, so a new page must provide them (`alt('routeKey')` for simple pages).
- **UI strings:** these live in `ui` in `src/lib/i18n.ts`. Polish plurals go through `plPlural` / `countPosts` / `ageLabel` (1 wpis / 2–4 wpisy / 5+ wpisów; rok / lata / lat). Format numbers with `fmt(lang, n)` (decimal comma in PL).
- **Template generics:** don't write TypeScript generics such as `asList<string>(…)` inside template markup, because the compiler parses `<string>` as a tag. Compute those values in the frontmatter instead.

## Content model

Each post is a folder `src/content/posts/<slug>/`. The folder name is the slug for both `/posts/<slug>/` and `/en/posts/<slug>/`.
- `pl.md` holds all frontmatter plus the Polish body. The schema is in `src/content.config.ts`.
- `en.md` holds the English body only, with no frontmatter. It is matched to the PL entry by folder name.
- **English fields:** these are `*En` fields in `pl.md`. `excerptEn` is required. `titleEn`, `subtitleEn` and `photoAltEn` are optional and fall back to the PL value; `photoAlt` falls back to title + subtitle. `loc(post, lang)` in `src/lib/posts.ts` returns localized fields and also translates small Polish fragments in `cask`/`volume` (nr, sampel, decimal comma).
- **Category:** `butelka` (default) or `inne`. Branch on `isBottle()`.
- **Tag fields:** `distillery` and `region` may be a string or an array. Read them with `asList()`.
- **Regions:** must be keys of `REGIONS` in `i18n.ts`, which also holds the EN names (`Indie` → `India`). Outside Scotland the region is just the country (`Francja`, `Niemcy`, `Anglia`…), never a sub-region. The six Scottish ones drive `components/ScotlandMap.astro`.
- **Distillery vs secret:** `distillery` holds real distilleries only. Brands map to their distillery (Ledaig → Tobermory, Kilkerran → Glengyle, Longrow → Springbank, Port Charlotte → Bruichladdich, Elsburn/The Alrik → Hercynian Distilling Co.). Undisclosed-origin whiskies have no `distillery` and use `secret: "Secret <Region>"` (`Secret Scotland` when no region is given, `Secret Distillery` when even the country is unknown). Secret tags have their own pages at `/nieujawnione/` and `/en/undisclosed/`, linked from the distilleries index but not listed there. The Post view merges both into the "Distillery" row.
- **Tags:** tags come from `tagsOf(post, kind)` for the kinds `distillery | region | bottler | secret`.
  - Bottler pages group variants through `bottlerGroup()`: parenthetical suffixes are stripped, an alias map merges spellings, and distillery bottlings collapse into one `OB` group.
  - Tag slugs are per language (`tagSlug(kind, name, lang)`), so EN region slugs differ from PL ones.
- **Tasting notes:** the body convention is `Nos / Język / Finisz` (PL) and `Nose / Palate / Finish` (EN), written as `<p><strong>…</strong>` or Markdown bold. Bodies end with a hand-written `<p class="closing">` showing the score and the Whiskybase link.

## Images

- **Cover photos** (`photo: "/img/x.webp"`) live in `src/assets/img/`. `resolvePhoto()` in `src/lib/images.ts` maps the frontmatter path to the imported asset through `import.meta.glob`. If the file isn't in `src/assets/img/`, it falls back to the plain path under `public/`.
- **Rendering covers:** always render covers with `components/Photo.astro`. It produces a srcset with width/height. Keep the shared widths (400/800/1200, 96 for thumbnails) so variants are reused across views.
- **Inline images:** images inside post bodies stay in `public/img/` as raw `<img>` and are not optimized.
- **Distillery photos:** these are `src/assets/img/dist/<distillery-slug>.webp`, loaded with `distPhoto()`.

## Other moving parts

- **Glossary:** `src/lib/glossary.mjs` holds the terms, PL/EN definitions and match regexes. `src/lib/rehype-glossary.mjs`, registered in `astro.config.mjs`, wraps the first occurrence of each term in a post as `<a class="gl" data-tip>`; the tooltip is CSS-only. It works out the language from the file name (`en.md`) and skips headings, links, figures and `.closing`. The same data renders `/slowniczek/` and `/en/glossary/`.
- **Post list:** `components/PostList.astro` renders all cards into the HTML (good for SEO). A client script handles the filters (region, minimum score, sort) and "Pokaż więcej" / "Show more": 20 cards per step on desktop, 10 at ≤760px. The CSS hides cards past 20/10 under `html.js` until the script adds `.ready`, which avoids a flash of all cards.
- **Search:** Pagefind indexes only elements with `data-pagefind-body` (the post views) and builds separate indexes per `<html lang>`. `views/Search.astro` loads `/pagefind/pagefind-ui.js` at runtime and supports `?q=`.
- **SEO:**
  - Base emits OG/Twitter tags, hreflang, a description clipped to about 160 characters, and JSON-LD (an object or an array). Scored bottles get a `Product` with a nested `review` (`Review` + `reviewRating`); other posts get `BlogPosting`. Every post also gets a `BreadcrumbList`. Home gets `WebSite` + `SearchAction`. Never emit a `Product` without `review`, `offers` or `aggregateRating`: Search Console flags it as a critical "Opisy produktów" error. A `Review` whose `itemReviewed` is a `Product` triggers the same error.
  - **og:image** is a 1200×630 card generated at build by `src/pages/og/[name].jpg.ts`, drawn with sharp/Pango in the @fontsource fonts (`src/lib/og-render.ts`). Paths and texts come from `src/lib/og.ts`.
    - Post cards show the photo plus distillery · region, title, subtitle and score. They are `/og/<slug>.jpg`, with a `-en` variant only when the EN text differs.
    - Tag pages use the card of their best-scored post. Every other page uses `/og/default(-en).jpg`, which shows the author photo `src/assets/img/pawel.webp`.
    - Pass `image={ogPostPath(post, lang)}` to Base. Don't use `public/img/logo.webp` (a Star Wars character).
    - Card bytes must stay deterministic for deploy.
  - The sitemap is a custom endpoint, `src/pages/sitemap.xml.ts`, with `xhtml:link` alternates. Base's `noindex` prop emits `noindex, follow`, and noindex pages must also be left out of the sitemap. This applies to search, 404 and tag pages with fewer than `INDEX_MIN_POSTS` (2) posts; those tag pages become indexable automatically once they gain a second post.
  - Post titles get a "– recenzja i ocena" / "– review & score" suffix. When two posts share a title, the vintage and bottler are appended to keep titles unique.
  - Also present: RSS at `/rss.xml` and `/en/rss.xml` (`src/lib/rss.ts`), `robots.txt.ts`, `404.astro`.
- **Fonts:** self-hosted via `@fontsource` (latin + latin-ext subsets only), imported in `Base.astro`.
- **Visit counter:** `public/api/licznik.php` runs on the PHP host (Hostido). GET reads the count; POST adds one. The value shown is `START` (2048) plus the stored count. The count file lives outside the web root in `../malt-vader-data/visits.txt`, falling back to `api/data/` (blocked by `.htaccess`), so redeploying `dist/` doesn't reset it. A script in Base's footer POSTs at most once a day per browser (localStorage `mv-visit`) and stays hidden when PHP isn't available, as in dev and preview.
- **Age gate:** `components/AgeGate.astro` sits at the top of `<body>` in Base. The "yes" answer is stored in localStorage `mv-age`; no cookies. An inline script in `<head>` sets `html.age-ok` before first paint, so the CSS shows the overlay only on `html.js:not(.age-ok)` and there is no flash. Without JS (most crawlers) there is no gate, so SEO and link previews are unaffected. While the gate is open, the rest of the page is `inert`. Texts are in `ui[lang].age`.
- **CSS:** all styles are in `src/styles/global.css`. Use the custom properties (`--accent`, `--line`, `--panel`, …) rather than raw colors.

## Import data

`import/katalog-postow.csv` (semicolon-separated, UTF-8 with BOM) lists the original Instagram posts: date, type, score, Whiskybase link, photo files and the start of each caption. It is the source when converting more Instagram posts into blog entries.
