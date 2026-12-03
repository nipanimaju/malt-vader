// Wtyczka rehype: pierwsze wystąpienie każdego hasła ze słowniczka we wpisie zamienia na link
// z podpowiedzią (<a class="gl" data-tip="…">). Język bierze z nazwy pliku (pl.md / en.md).
import { glossary, glossaryPath } from './glossary.mjs';

const SKIP_TAGS = new Set(['a', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'code', 'pre', 'figure', 'figcaption', 'script', 'style']);
const L = '[\\p{L}\\p{N}]';

function compile(lang) {
  return glossary.map((e) => ({
    id: e.id,
    def: e[lang].def,
    re: new RegExp(`(?<!${L})(?:${e[lang].match.join('|')})(?!${L})`, e.cs ? 'u' : 'iu'),
  }));
}
const terms = { pl: compile('pl'), en: compile('en') };

function hasClass(node, cls) {
  const c = node.properties?.className;
  return Array.isArray(c) ? c.includes(cls) : c === cls;
}

/** Dzieli tekst na fragmenty, owijając pierwsze trafienia jeszcze nieużytych haseł. */
function splitText(value, list, used, lang) {
  const out = [];
  let rest = value;
  for (;;) {
    let best = null;
    for (const t of list) {
      if (used.has(t.id)) continue;
      const m = t.re.exec(rest);
      if (m && (!best || m.index < best.m.index)) best = { t, m };
    }
    if (!best) break;
    const { t, m } = best;
    if (m.index > 0) out.push({ type: 'text', value: rest.slice(0, m.index) });
    out.push({
      type: 'element',
      tagName: 'a',
      properties: { className: ['gl'], href: `${glossaryPath[lang]}#${t.id}`, dataTip: t.def },
      children: [{ type: 'text', value: m[0] }],
    });
    used.add(t.id);
    rest = rest.slice(m.index + m[0].length);
  }
  if (out.length === 0) return null;
  if (rest) out.push({ type: 'text', value: rest });
  return out;
}

function walk(node, list, used, lang) {
  if (!node.children) return;
  const next = [];
  for (const child of node.children) {
    if (child.type === 'text') {
      const parts = splitText(child.value, list, used, lang);
      if (parts) next.push(...parts);
      else next.push(child);
    } else {
      if (child.type === 'element' && !SKIP_TAGS.has(child.tagName) && !hasClass(child, 'closing')) {
        walk(child, list, used, lang);
      }
      next.push(child);
    }
  }
  node.children = next;
}

export default function rehypeGlossary() {
  return (tree, file) => {
    const p = String(file.path ?? file.history?.[0] ?? '');
    if (!/[\\/]content[\\/]posts[\\/]/.test(p)) return;
    const lang = /en\.md$/.test(p) ? 'en' : 'pl';
    walk(tree, terms[lang], new Set(), lang);
  };
}
