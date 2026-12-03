# Malt Vader

Blog w Astro (statyczny), po polsku (`/`) i angielsku (`/en/`). Uruchomienie:

    npm install
    npm run dev      # podgląd na localhost:4321 (bez wyszukiwarki)
    npm run build    # gotowa strona w folderze dist/ + indeks wyszukiwarki
    npm run preview  # podgląd zbudowanej strony (z wyszukiwarką)
    npm run check    # sprawdzenie typów i błędów w szablonach

Nowy wpis = nowy folder w `src/content/posts/<nazwa-wpisu>/` z dwoma plikami:
- `pl.md` – dane butelki (nagłówek) i tekst po polsku,
- `en.md` – tekst po angielsku (bez nagłówka).
Wzór: `dailuaine-13-2013-twn`. `draft: true` ukrywa wpis.

Zdjęcia:
- zdjęcie główne (`photo`) wrzuć do `src/assets/img/` i wpisz `photo: "/img/<plik>.webp"` – Astro zrobi z niego mniejsze wersje,
- zdjęcia w treści wpisu wrzuć do `public/img/`,
- zdjęcie destylarni: `src/assets/img/dist/<slug-destylarni>.webp`.

Angielska wersja nagłówka: `excerptEn` (wymagane) oraz opcjonalnie `titleEn`, `subtitleEn`, `photoAltEn`
– jeśli tytuł/podtytuł zawiera polskie słowa.

Tagi powstają same z pól `distillery`, `region`, `bottler` i `secret`. W `distillery` wpisuj tylko prawdziwą
destylarnię (nie markę: Ledaig → Tobermory, Kilkerran → Glengyle, Longrow → Springbank). Gdy destylarnia jest
nieujawniona, pomiń `distillery` i wpisz `secret: "Secret Speyside"` (region z etykiety; bez regionu:
`Secret Scotland`). Takie wpisy trafiają na `/nieujawnione/`, a nie do destylarni. Region musi być jednym z listy w
`src/lib/i18n.ts` (`REGIONS`, tam też angielskie nazwy) – literówka zatrzyma build. Poza Szkocją regionem
jest kraj (Francja, Niemcy, Irlandia…); nowy kraj dopisz do `REGIONS`.

Do uzupełnienia:
- domena w `astro.config.mjs` (`site`),
- linki do Instagrama, Facebooka i YouTube w `src/lib/site.ts`,
- tekst „O blogu” w `src/views/About.astro`.

Słowniczek (podpowiedzi w tekście i strona `/slowniczek/`): `src/lib/glossary.mjs`.
`import/katalog-postow.csv` – lista postów z Instagrama (ocena, link Whiskybase, pliki zdjęć).
