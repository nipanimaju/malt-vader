// Rysowanie kart og:image przez sharp (Pango do tekstu, fonty bloga z @fontsource).
// Wynik jest powtarzalny (te same dane → te same bajty), więc deploy wysyła tylko karty, które się zmieniły.
// Ścieżki plików są względne do katalogu projektu (build uruchamia się z niego), bez importów node:*,
// bo projekt nie ma @types/node.
import sharp, { type OverlayOptions } from 'sharp';
import { OG_SIZE, type OgText } from './og';
import { resolvePhoto } from './images';
import type { Lang } from './i18n';

const { width: W, height: H } = OG_SIZE;
const C = { bg: '#070e14', panel: '#0e1822', line: '#2a3d4d', text: '#f3ece2', soft: '#cfd6db', muted: '#9fb0bd', accent: '#e8622c' };

const fontDir = (pkg: string) => `node_modules/@fontsource/${pkg}/files`;
const FONTS = {
  bold: { family: 'Space Grotesk Bold', files: ['latin', 'latin-ext'].map((s) => `${fontDir('space-grotesk')}/space-grotesk-${s}-700-normal.woff`) },
  medium: { family: 'Space Grotesk Medium', files: ['latin', 'latin-ext'].map((s) => `${fontDir('space-grotesk')}/space-grotesk-${s}-500-normal.woff`) },
  mono: { family: 'IBM Plex Mono Medium', files: ['latin', 'latin-ext'].map((s) => `${fontDir('ibm-plex-mono')}/ibm-plex-mono-${s}-500-normal.woff`) },
};
type Font = keyof typeof FONTS;

// Pango zna font dopiero po przekazaniu pliku; rejestrujemy oba podzbiory (latin + latin-ext) raz na proces.
let registered: Promise<void> | undefined;
const register = () =>
  (registered ??= (async () => {
    for (const f of Object.values(FONTS)) for (const file of f.files) await sharp({ text: { text: '.', font: f.family, fontfile: file } }).png().toBuffer();
  })());

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

interface Txt { input: OverlayOptions['input']; width: number; height: number }
/** Tekst jako PNG z przezroczystością. `markup` to już zescapowany markup Pango. */
async function text(markup: string, font: Font, size: number, color: string, opts: { width?: number; spacing?: number } = {}): Promise<Txt> {
  await register();
  const { data, info } = await sharp({
    text: { text: `<span foreground="${color}">${markup}</span>`, font: `${FONTS[font].family} ${size}`, width: opts.width, spacing: opts.spacing, wrap: 'word', rgba: true, dpi: 72 },
  }).png().toBuffer({ resolveWithObject: true });
  return { input: data, width: info.width, height: info.height };
}

/** Największy rozmiar z listy, przy którym tekst mieści się w maxH. */
async function fit(markup: string, font: Font, sizes: number[], color: string, width: number, maxH: number, spacing = 0.18) {
  let t: Txt | undefined;
  for (const s of sizes) {
    t = await text(markup, font, s, color, { width, spacing: Math.round(s * spacing) });
    if (t.height <= maxH) return t;
  }
  return t!;
}

const tracked = (s: string, pt = 2) => `<span letter_spacing="${pt * 1024}">${esc(s.toUpperCase())}</span>`;

/** Zdjęcie przycięte do w×h; pionowe zdjęcia butelek kadrujemy od środka. */
const photo = (file: string, w: number, h: number) => sharp(file).resize(w, h, { fit: 'cover', position: 'centre' }).toBuffer();

const jpeg = (layers: OverlayOptions[]) =>
  sharp({ create: { width: W, height: H, channels: 3, background: C.bg } }).composite(layers).jpeg({ quality: 84, mozjpeg: true }).toBuffer();

/** Plik zdjęcia z frontmattera (`/img/x.webp`): src/assets, a jeśli go tam nie ma (resolvePhoto zwraca ścieżkę) – public/. */
export const photoFile = (photoPath: string) => (typeof resolvePhoto(photoPath) === 'string' ? 'public' : 'src/assets') + photoPath;

const SITE = 'maltvader.com';

/** Karta wpisu: zdjęcie z lewej, z prawej „destylarnia · region”, nazwa, podtytuł, ocena, stopka. */
export async function renderPostCard(t: OgText, photoPath: string) {
  const PW = 480; // szerokość zdjęcia
  const X = PW + 64, TW = W - X - 64; // panel tekstu
  const layers: OverlayOptions[] = [
    { input: await photo(photoFile(photoPath), PW, H), left: 0, top: 0 },
    { input: { create: { width: 6, height: H, channels: 3, background: C.accent } }, left: PW, top: 0 },
  ];

  const top = 64;
  let y = top;
  if (t.eyebrow) {
    const e = await fit(tracked(t.eyebrow), 'mono', [22, 19, 17], C.accent, TW, 60, 0.3);
    layers.push({ input: e.input, left: X, top: y });
    y += e.height + 22;
  }
  // Dół karty: ocena + stopka. Tytuł i podtytuł dostają miejsce pomiędzy.
  const footer = await text(`${tracked('Malt Vader', 2)}  <span foreground="${C.muted}">${esc(SITE)}</span>`, 'mono', 19, C.text);
  const footerTop = H - 56 - footer.height;
  const score = t.score != null ? await text(`<span foreground="${C.accent}">${t.score}</span><span size="40%" foreground="${C.muted}"> / 100</span>`, 'bold', 96, C.accent) : undefined;
  const bottom = (score ? footerTop - 28 - score.height : footerTop - 28);

  const room = bottom - y;
  const titleBox = t.subtitle ? Math.round(room * 0.68) : room;
  const title = await fit(esc(t.title), 'bold', [66, 60, 54, 48, 42, 36, 32], C.text, TW, titleBox, 0.08);
  layers.push({ input: title.input, left: X, top: y });
  y += title.height + 18;
  if (t.subtitle && bottom - y > 30) {
    const sub = await fit(esc(t.subtitle), 'medium', [30, 27, 24, 21, 19], C.soft, TW, bottom - y - 8, 0.2);
    if (sub.height <= bottom - y) layers.push({ input: sub.input, left: X, top: y });
  }
  if (score) layers.push({ input: score.input, left: X, top: footerTop - 28 - score.height });
  layers.push({ input: footer.input, left: X, top: footerTop });
  return jpeg(layers);
}

/** Karta ogólna: nazwa bloga, opis i zdjęcie autora. */
export async function renderDefaultCard(lang: Lang, authorPhoto: string) {
  const PW = 470;
  const TW = W - PW - 64 - 64, X = 64;
  const copy = lang === 'pl'
    ? { eyebrow: 'Blog o whisky', lead: 'Oceny butelek, które wpadły w moje ręce, relacje z festiwali, degustacji i eventów.' }
    : { eyebrow: 'A whisky blog', lead: 'Scores for the bottles that land in my hands, plus reports from festivals, tastings and events.' };

  const eyebrow = await text(tracked(copy.eyebrow, 3), 'mono', 24, C.accent);
  const name = await text(`Malt <span foreground="${C.accent}">Vader</span>`, 'bold', 112, C.text);
  const lead = await fit(esc(copy.lead), 'medium', [34, 31, 28], C.soft, TW, 170, 0.3);
  const footer = await text(esc(SITE), 'mono', 22, C.muted);

  // Blok tekstu wyśrodkowany w pionie, stopka przy dole.
  const gap1 = 20, gap2 = 30;
  const blockH = eyebrow.height + gap1 + name.height + gap2 + lead.height;
  let y = Math.round((H - 40 - blockH) / 2);
  const layers: OverlayOptions[] = [
    { input: { create: { width: 6, height: H, channels: 3, background: C.accent } }, left: W - PW - 6, top: 0 },
    { input: await photo(authorPhoto, PW, H), left: W - PW, top: 0 },
    { input: eyebrow.input, left: X, top: y },
  ];
  y += eyebrow.height + gap1;
  layers.push({ input: name.input, left: X - 4, top: y });
  y += name.height + gap2;
  layers.push({ input: lead.input, left: X, top: y });
  layers.push({ input: footer.input, left: X, top: H - 56 - footer.height });
  return jpeg(layers);
}
