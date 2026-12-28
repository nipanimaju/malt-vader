// Dwie wersje językowe: polska pod /, angielska pod /en/. Każda strona istnieje w obu językach,
// a <link rel="alternate" hreflang> i przełącznik PL/EN wskazują jej odpowiednik.

export type Lang = 'pl' | 'en';
export const LANGS: Lang[] = ['pl', 'en'];
export const otherLang = (l: Lang): Lang => (l === 'pl' ? 'en' : 'pl');

export const routes = {
  home: { pl: '/', en: '/en/' },
  post: { pl: '/posts/', en: '/en/posts/' },
  distillery: { pl: '/destylarnie/', en: '/en/distilleries/' },
  region: { pl: '/regiony/', en: '/en/regions/' },
  bottler: { pl: '/bottlerzy/', en: '/en/bottlers/' },
  secret: { pl: '/nieujawnione/', en: '/en/undisclosed/' },
  top20: { pl: '/top20/', en: '/en/top20/' },
  other: { pl: '/inne/', en: '/en/other/' },
  about: { pl: '/o-blogu/', en: '/en/about/' },
  glossary: { pl: '/slowniczek/', en: '/en/glossary/' },
  search: { pl: '/szukaj/', en: '/en/search/' },
  rss: { pl: '/rss.xml', en: '/en/rss.xml' },
} as const;
export type Route = keyof typeof routes;

/** Odpowiedniki strony w obu językach – do hreflang i przełącznika języka. */
export type Alternates = Record<Lang, string>;
export const alt = (r: Route, suffix = ''): Alternates => ({ pl: routes[r].pl + suffix, en: routes[r].en + suffix });

/** Polska odmiana: 1 wpis, 2–4 wpisy (poza 12–14), 5+ wpisów. */
export function plPlural(n: number, one: string, few: string, many: string): string {
  if (n === 1) return one;
  const d = n % 10, h = n % 100;
  return d >= 2 && d <= 4 && !(h >= 12 && h <= 14) ? few : many;
}

export const countPosts = (l: Lang, n: number) =>
  l === 'pl' ? `${n} ${plPlural(n, 'wpis', 'wpisy', 'wpisów')}` : `${n} ${n === 1 ? 'post' : 'posts'}`;
export const ageLabel = (l: Lang, n: number) =>
  l === 'pl' ? `${n} ${plPlural(n, 'rok', 'lata', 'lat')}` : `${n} ${n === 1 ? 'year' : 'years'}`;

/** Liczba z przecinkiem (PL) lub kropką (EN). */
export const fmt = (l: Lang, n: number) => (l === 'pl' ? String(n).replace('.', ',') : String(n));

export const htmlLang = { pl: 'pl', en: 'en' } as const;
export const ogLocale = { pl: 'pl_PL', en: 'en_GB' } as const;

/** Nazwy regionów: klucz = wartość pola `region` we wpisie (PL), wartość = nazwa po angielsku. */
export const REGIONS = {
  Highlands: 'Highlands',
  Speyside: 'Speyside',
  Lowlands: 'Lowlands',
  Campbeltown: 'Campbeltown',
  Islay: 'Islay',
  Islands: 'Islands',
  Irlandia: 'Ireland',
  Indie: 'India',
  // Poza Szkocją region = kraj (pojedyncze wpisy, bez dzielenia na podregiony).
  Francja: 'France',
  Niemcy: 'Germany',
  Anglia: 'England',
} as const;
export type Region = keyof typeof REGIONS;
export const REGION_NAMES = Object.keys(REGIONS) as [Region, ...Region[]];
export const SCOTTISH: Region[] = ['Highlands', 'Speyside', 'Lowlands', 'Campbeltown', 'Islay', 'Islands'];

export const ui = {
  pl: {
    siteTagline: 'Notatki o whisky',
    siteDescription: 'Malt Vader – blog o whisky: butelki, destylarnie, notatki z degustacji i oceny.',
    homeTitle: 'Malt Vader – notatki o whisky',
    nav: { home: 'Wpisy', distillery: 'Destylarnie', region: 'Regiony', bottler: 'Bottlerzy', secret: 'Nieujawnione destylarnie', top20: 'Top 20', other: 'Inne', about: 'O blogu' },
    secretLead: 'Whisky, których bottler nie może podać nazwy destylarni. Na etykiecie jest zwykle tylko region, np. Secret Speyside albo Secret Islay.',
    secretLink: 'Whisky z nieujawnionych destylarni (Secret Speyside, Secret Islay…) →',
    secretHint: 'nieujawniona destylarnia',
    reviewSuffix: 'recenzja i ocena',
    titles: {
      distillery: 'Destylarnie – recenzje whisky według destylarni',
      region: 'Regiony whisky – mapa Szkocji i recenzje',
      bottler: 'Bottlerzy – recenzje whisky według bottlera',
      secret: 'Nieujawnione destylarnie – Secret Speyside, Secret Islay',
      top20: 'Top 20 – najwyżej oceniane whisky',
      other: 'Eventy, festiwale i wizyty w destylarniach',
      glossary: 'Słowniczek whisky – beczki, sherry, torf i inne pojęcia',
    },
    tagTitle: (name: string) => `${name} – recenzje whisky`,
    tagDesc: (name: string, count: string, best?: string) =>
      `${name}: ${count} z ocenami i notkami degustacyjnymi.${best ? ` Najwyżej oceniona: ${best}.` : ''}`,
    avgScore: 'średnia ocena',
    notFoundDesc: 'Nie znaleziono strony na blogu Malt Vader. Wróć do recenzji whisky albo użyj wyszukiwarki.',
    search: 'Szukaj',
    menu: 'Menu',
    language: 'Język',
    latestPost: 'Najnowszy wpis',
    readPost: 'Czytaj wpis →',
    latestPosts: 'Ostatnie wpisy',
    aboutTeaser: 'Blog o whisky: oceny butelek, które wpadły w moje ręce, relacje z festiwali, degustacji i eventów.',
    aboutLink: 'O blogu →',
    allPosts: 'Wszystkie wpisy',
    other: 'Inne',
    bottleDetails: 'Dane butelki',
    myScore: '/ 100 · moja ocena',
    f: { distillery: 'Destylarnia', vintage: 'Rocznik', distilled: 'destylacja', bottled: 'Butelkowanie', age: 'Wiek', bottler: 'Bottler', abv: 'ABV', cask: 'Beczka', bottles: 'Butelki', unchill: 'bez filtracji na zimno', filtration: 'Filtracja', volume: 'Pojemność', region: 'Region' },
    filters: { region: 'Region', allRegions: 'Wszystkie regiony', score: 'Ocena', anyScore: 'Każda ocena', sort: 'Sortuj', newest: 'Najnowsze', oldest: 'Najstarsze', best: 'Najwyżej oceniane', az: 'Alfabetycznie' },
    showMore: 'Pokaż więcej',
    shown: 'Pokazano {shown} z {total}',
    noResults: 'Brak wpisów dla wybranych filtrów.',
    distilleriesLead: 'Wszystkie destylarnie, o których pisałem.',
    regionsLead: 'Kliknij region na mapie Szkocji, żeby zobaczyć butelki, które stamtąd pochodzą.',
    regionsMapLabel: 'Mapa regionów whisky w Szkocji',
    bottlersLead: 'Kto butelkował whisky, o których pisałem: niezależni bottlerzy i oryginalne butelkowania destylarni.',
    obLabel: 'Oryginalne butelkowania (OB)',
    top20Lead: 'Najwyżej ocenione whisky na blogu, od najlepszej.',
    top: { whisky: 'Whisky', vintage: 'Rocznik', age: 'Wiek', bottler: 'Bottler', score: 'Ocena' },
    otherLead: 'Eventy, wizyty w pubach i destylarniach oraz wszystko, co nie jest jedną butelką.',
    glossaryLead: 'Pojęcia, które często pojawiają się we wpisach. W tekście wpisu najedź na podkreślone słowo, żeby zobaczyć wyjaśnienie.',
    searchLead: 'Szukaj w treści wszystkich wpisów: destylarnie, beczki, nuty smakowe.',
    searchDev: 'Wyszukiwarka działa po zbudowaniu strony (npm run build, potem npm run preview).',
    rssTitle: 'Malt Vader – wpisy',
    notFound: 'Nie ma takiej strony',
    notFoundLead: 'Ten adres nie istnieje albo wpis został przeniesiony.',
    backHome: 'Wróć na stronę główną',
    footerNote: 'notatki o whisky',
    visits: 'Odwiedziny',
    follow: 'Obserwuj',
    followLead: 'Obserwuj social media, aby być na bieżąco!',
    age: {
      title: 'Masz ukończone 18 lat?',
      lead: 'Malt Vader to blog o whisky, więc treści na tej stronie dotyczą alkoholu. Wejście tylko dla osób pełnoletnich.',
      yes: 'Tak, mam 18 lat',
      no: 'Nie',
      note: 'Zapamiętamy odpowiedź na tym urządzeniu.',
      deniedTitle: 'Do zobaczenia za jakiś czas',
      denied: 'Ta strona jest tylko dla osób pełnoletnich. Zajrzyj do nas po osiemnastych urodzinach.',
      back: 'Wróć do pytania',
    },
  },
  en: {
    siteTagline: 'Whisky notes',
    siteDescription: 'Malt Vader – a whisky blog: bottles, distilleries, tasting notes and scores.',
    homeTitle: 'Malt Vader – whisky notes',
    nav: { home: 'Posts', distillery: 'Distilleries', region: 'Regions', bottler: 'Bottlers', secret: 'Undisclosed distilleries', top20: 'Top 20', other: 'Other', about: 'About' },
    secretLead: 'Whiskies whose bottler is not allowed to name the distillery. The label usually gives only the region, e.g. Secret Speyside or Secret Islay.',
    secretLink: 'Whiskies from undisclosed distilleries (Secret Speyside, Secret Islay…) →',
    secretHint: 'undisclosed distillery',
    reviewSuffix: 'review & score',
    titles: {
      distillery: 'Distilleries – whisky reviews by distillery',
      region: 'Whisky regions – map of Scotland and reviews',
      bottler: 'Bottlers – whisky reviews by bottler',
      secret: 'Undisclosed distilleries – Secret Speyside, Secret Islay',
      top20: 'Top 20 – highest-rated whiskies',
      other: 'Events, festivals and distillery visits',
      glossary: 'Whisky glossary – casks, sherry, peat and more',
    },
    tagTitle: (name: string) => `${name} – whisky reviews`,
    tagDesc: (name: string, count: string, best?: string) =>
      `${name}: ${count} with scores and tasting notes.${best ? ` Highest rated: ${best}.` : ''}`,
    avgScore: 'average score',
    notFoundDesc: 'Page not found on Malt Vader. Go back to the whisky reviews or use the search.',
    search: 'Search',
    menu: 'Menu',
    language: 'Language',
    latestPost: 'Latest post',
    readPost: 'Read post →',
    latestPosts: 'Latest posts',
    aboutTeaser: 'A whisky blog: scores for the bottles that land in my hands, plus reports from festivals, tastings and events.',
    aboutLink: 'About →',
    allPosts: 'All posts',
    other: 'Other',
    bottleDetails: 'Bottle details',
    myScore: '/ 100 · my score',
    f: { distillery: 'Distillery', vintage: 'Vintage', distilled: 'distilled', bottled: 'Bottled', age: 'Age', bottler: 'Bottler', abv: 'ABV', cask: 'Cask', bottles: 'Bottles', unchill: 'unchill-filtered', filtration: 'Filtration', volume: 'Volume', region: 'Region' },
    filters: { region: 'Region', allRegions: 'All regions', score: 'Score', anyScore: 'Any score', sort: 'Sort', newest: 'Newest', oldest: 'Oldest', best: 'Highest rated', az: 'A–Z' },
    showMore: 'Show more',
    shown: 'Showing {shown} of {total}',
    noResults: 'No posts match these filters.',
    distilleriesLead: 'Every distillery I have written about.',
    regionsLead: 'Click a region on the map of Scotland to see the bottles that come from there.',
    regionsMapLabel: 'Map of the whisky regions of Scotland',
    bottlersLead: 'Who bottled the whiskies I have written about: independent bottlers and official distillery bottlings.',
    obLabel: 'Official bottlings (OB)',
    top20Lead: 'The highest-rated whiskies on the blog, best first.',
    top: { whisky: 'Whisky', vintage: 'Vintage', age: 'Age', bottler: 'Bottler', score: 'Score' },
    otherLead: 'Events, visits to pubs and distilleries, and everything that is not a single bottle.',
    glossaryLead: 'Terms that come up often in the posts. In a post, hover over an underlined word to see its meaning.',
    searchLead: 'Search the text of every post: distilleries, casks, tasting notes.',
    searchDev: 'Search works after the site is built (npm run build, then npm run preview).',
    rssTitle: 'Malt Vader – posts',
    notFound: 'Page not found',
    notFoundLead: 'This address does not exist or the post has moved.',
    backHome: 'Back to the home page',
    footerNote: 'whisky notes',
    visits: 'Visits',
    follow: 'Follow',
    followLead: 'Follow us on social media to stay up to date!',
    age: {
      title: 'Are you 18 or over?',
      lead: 'Malt Vader is a whisky blog, so this site is about alcohol. Adults only.',
      yes: 'Yes, I’m 18 or over',
      no: 'No',
      note: 'We’ll remember your answer on this device.',
      deniedTitle: 'See you in a while',
      denied: 'This site is for adults only. Come back after your 18th birthday.',
      back: 'Back to the question',
    },
  },
} as const;
