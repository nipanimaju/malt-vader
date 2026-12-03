// Słowniczek: hasła pokazywane na /slowniczek/ i /en/glossary/ oraz podpowiedzi w treści wpisów.
// `match` to wzorce regex (bez flag) wyszukiwane w tekście wpisu; w każdym wpisie podświetlane jest
// tylko pierwsze wystąpienie hasła. `cs: true` = wielkość liter ma znaczenie (skróty typu PX, OB).
// Kolejność ma znaczenie: dłuższe frazy przed krótszymi (np. „Pedro Ximénez” przed „sherry”).

/** @typedef {{ term: string, def: string, match: string[] }} GlossaryLang */
/** @typedef {{ id: string, cs?: boolean, pl: GlossaryLang, en: GlossaryLang }} GlossaryEntry */

/** @type {GlossaryEntry[]} */
export const glossary = [
  {
    id: 'cask-strength',
    pl: { term: 'Cask strength', match: ['cask strength'], def: 'Whisky butelkowana z mocą beczki, bez rozcieńczania wodą.' },
    en: { term: 'Cask strength', match: ['cask strength'], def: 'Whisky bottled at cask strength, without adding water.' },
  },
  {
    id: 'unchill-filtered',
    pl: { term: 'Bez filtracji na zimno', match: ['bez filtracji na zimno', 'unchill[- ]filtered', 'non[- ]chill[- ]filtered'], def: 'Whisky nie jest schładzana i filtrowana przed butelkowaniem, więc zachowuje oleistość i pełniejszy smak. Z wodą może zmętnieć.' },
    en: { term: 'Unchill-filtered', match: ['unchill[- ]filtered', 'non[- ]chill[- ]filtered'], def: 'The whisky is not chilled and filtered before bottling, so it keeps its oily texture and fuller flavour. It may turn cloudy with water.' },
  },
  {
    id: 'single-cask',
    pl: { term: 'Single cask', match: ['single cask'], def: 'Whisky z jednej beczki, bez mieszania z innymi. Każda beczka jest inna, a butelek zwykle jest kilkaset.' },
    en: { term: 'Single cask', match: ['single cask'], def: 'Whisky from one cask, not blended with others. Every cask is different and there are usually only a few hundred bottles.' },
  },
  {
    id: 'first-fill',
    pl: { term: '1st fill', match: ['1st[- ]fill', 'first[- ]fill'], def: 'Beczka napełniona whisky po raz pierwszy po poprzedniej zawartości (bourbonie, sherry, winie). Oddaje najwięcej aromatu i koloru.' },
    en: { term: '1st fill', match: ['1st[- ]fill', 'first[- ]fill'], def: 'A cask filled with whisky for the first time after its previous contents (bourbon, sherry, wine). It gives the most flavour and colour.' },
  },
  {
    id: 'refill',
    pl: { term: 'Refill', match: ['refill'], def: 'Beczka używana do whisky kolejny raz. Mniej narzuca swój charakter, więcej miejsca zostawia destylatowi.' },
    en: { term: 'Refill', match: ['refill'], def: 'A cask used for whisky again. It imposes less of its own character and leaves more room for the spirit.' },
  },
  {
    id: 'px',
    pl: { term: 'Pedro Ximénez (PX)', match: ['Pedro Xim[eé]nez', 'PX'], def: 'Odmiana winogron i bardzo słodka, ciemna sherry. Beczki po PX dają whisky dużo słodyczy, rodzynek i suszonych owoców.' },
    en: { term: 'Pedro Ximénez (PX)', match: ['Pedro Xim[eé]nez', 'PX'], def: 'A grape variety and a very sweet, dark sherry. PX casks give whisky lots of sweetness, raisins and dried fruit.' },
    cs: true,
  },
  {
    id: 'oloroso',
    pl: { term: 'Oloroso', match: ['oloroso'], def: 'Wytrawna sherry dojrzewająca w kontakcie z powietrzem. Beczki po oloroso dają nuty orzechów, suszonych owoców i przypraw.' },
    en: { term: 'Oloroso', match: ['oloroso'], def: 'A dry sherry aged in contact with air. Oloroso casks bring notes of nuts, dried fruit and spice.' },
  },
  {
    id: 'manzanilla',
    pl: { term: 'Manzanilla / Fino', match: ['manzanill\\p{L}*', 'fino'], def: 'Lekka, wytrawna sherry dojrzewająca pod warstwą drożdży (flor). Daje whisky nuty soli, migdałów i drożdży.' },
    en: { term: 'Manzanilla / Fino', match: ['manzanilla', 'fino'], def: 'A light, dry sherry aged under a layer of yeast (flor). It gives whisky salty, almond and yeasty notes.' },
  },
  {
    id: 'palo-cortado',
    pl: { term: 'Palo Cortado', match: ['palo cortado'], def: 'Rzadki styl sherry, między amontillado a oloroso: orzechowy, elegancki, z wyraźną kwasowością.' },
    en: { term: 'Palo Cortado', match: ['palo cortado'], def: 'A rare sherry style between amontillado and oloroso: nutty, elegant and with clear acidity.' },
  },
  {
    id: 'sherry',
    pl: { term: 'Sherry', match: ['sherry'], def: 'Wzmacniane wino z okolic Jerez w Hiszpanii. Beczki po sherry to obok bourbonowych najważniejszy sposób dojrzewania whisky.' },
    en: { term: 'Sherry', match: ['sherry'], def: 'Fortified wine from around Jerez in Spain. Next to bourbon casks, sherry casks are the most important way to mature whisky.' },
  },
  {
    id: 'bourbon-cask',
    pl: { term: 'Beczka po bourbonie', match: ['bourbon\\p{L}*'], def: 'Beczka z nowego, wypalanego amerykańskiego dębu, w której wcześniej dojrzewał bourbon. Daje teoretycznie wanilię, karmel i kokos.' },
    en: { term: 'Bourbon cask', match: ['bourbon'], def: 'A cask of new, charred American oak that previously held bourbon. In theory it gives vanilla, caramel and coconut.' },
  },
  {
    id: 'hogshead',
    pl: { term: 'Hogshead', match: ['hogshead\\p{L}*'], def: 'Beczka o pojemności ok. 250 l, często składana z klepek po beczkach bourbonowych.' },
    en: { term: 'Hogshead', match: ['hogshead'], def: 'A cask of about 250 litres, often rebuilt from the staves of bourbon barrels.' },
  },
  {
    id: 'butt',
    pl: { term: 'Butt', match: ['butt'], def: 'Duża beczka (ok. 500 l). Mniejszy kontakt z drewnem oznacza wolniejsze dojrzewanie.' },
    en: { term: 'Butt', match: ['butt'], def: 'A large cask (about 500 litres). Less contact with the wood means slower maturation.' },
  },
  {
    id: 'barrique',
    pl: { term: 'Barrique', match: ['barrique\\p{L}*'], def: 'Beczka winiarska o pojemności ok. 225 l, najczęściej z Bordeaux.' },
    en: { term: 'Barrique', match: ['barrique'], def: 'A wine cask of about 225 litres, most often from Bordeaux.' },
  },
  {
    id: 'octave',
    pl: { term: 'Octave', match: ['octave'], def: 'Mała beczka (ok. 50 l). Szybkie dojrzewanie i bardzo intensywny wpływ drewna.' },
    en: { term: 'Octave', match: ['octave'], def: 'A small cask (about 50 litres). Fast maturation and a very strong wood influence.' },
  },
  {
    id: 'finish',
    pl: { term: 'Finisz w beczce', match: ['finish'], def: 'Dodatkowe dojrzewanie przez kilka miesięcy lub lat w innej beczce (np. po winie, porto, sherry), które dokłada nowe nuty. Nie mylić z finiszem w notce degustacyjnej.' },
    en: { term: 'Cask finish', match: ['cask finish', 'finished in'], def: 'Extra maturation for a few months or years in a different cask (e.g. ex-wine, port or sherry) that adds new notes. Not the same as the finish in a tasting note.' },
  },
  {
    id: 'peat',
    pl: { term: 'Torf', match: ['torf\\p{L}*'], def: 'Częściowo rozłożona materia roślinna. Dym z torfu przy suszeniu słodu daje whisky nuty dymu, jodu i smoły, typowe dla Islay.' },
    en: { term: 'Peat', match: ['peat\\p{L}*'], def: 'Partly decomposed plant matter. Peat smoke used to dry the malt gives whisky the smoky, iodine and tarry notes typical of Islay.' },
  },
  {
    id: 'ppm',
    pl: { term: 'PPM', match: ['ppm'], def: 'Zawartość fenoli w słodzie (parts per million), miara torfowości. Laphroaig to ok. 40–45 ppm, Octomore ponad 100.' },
    en: { term: 'PPM', match: ['ppm'], def: 'Phenol content of the malt (parts per million), a measure of peatiness. Laphroaig is around 40–45 ppm, Octomore over 100.' },
  },
  {
    id: 'independent-bottler',
    pl: { term: 'Bottler niezależny', match: ['niezależn\\p{L}* bottler\\p{L}*', 'bottler\\p{L}*'], def: 'Firma, która kupuje beczki od destylarni i sama butelkuje whisky pod własną marką (np. Signatory, Gordon & MacPhail).' },
    en: { term: 'Independent bottler', match: ['independent bottler\\p{L}*', 'bottler\\p{L}*'], def: 'A company that buys casks from distilleries and bottles the whisky under its own label (e.g. Signatory, Gordon & MacPhail).' },
  },
  {
    id: 'ob',
    pl: { term: 'OB (oryginalne butelkowanie)', match: ['OB', 'Distillery Bottling', 'Original Bottling'], def: 'Whisky butelkowana przez samą destylarnię lub jej właściciela, w przeciwieństwie do butelkowań niezależnych.' },
    en: { term: 'OB (official bottling)', match: ['OB', 'Distillery Bottling', 'Original Bottling', 'official bottling'], def: 'Whisky bottled by the distillery itself or its owner, as opposed to independent bottlings.' },
    cs: true,
  },
  {
    id: 'batch',
    pl: { term: 'Batch', match: ['batch\\p{L}*'], def: 'Partia butelkowania. Kolejne batche tej samej whisky mogą się wyraźnie różnić.' },
    en: { term: 'Batch', match: ['batch'], def: 'A bottling run. Different batches of the same whisky can differ noticeably.' },
  },
  {
    id: 'sample',
    pl: { term: 'Sampel', match: ['sampl\\p{L}*', 'sampel\\p{L}*'], def: 'Mała próbka whisky (zwykle 2–5 cl). Najprostszy sposób, żeby spróbować drogich i rzadkich butelek.' },
    en: { term: 'Sample', match: ['samples?'], def: 'A small sample of whisky (usually 2–5 cl). The easiest way to try expensive and rare bottles.' },
  },
  {
    id: 'single-malt',
    pl: { term: 'Single malt', match: ['single malt\\p{L}*'], def: 'Whisky słodowa z jednej destylarni, destylowana w alembikach z samego jęczmienia słodowanego.' },
    en: { term: 'Single malt', match: ['single malts?'], def: 'Malt whisky from a single distillery, distilled in pot stills from malted barley only.' },
  },
  {
    id: 'blended-malt',
    pl: { term: 'Blended malt', match: ['blended malt'], def: 'Mieszanka whisky słodowych z różnych destylarni, bez whisky zbożowej.' },
    en: { term: 'Blended malt', match: ['blended malt'], def: 'A mix of malt whiskies from different distilleries, with no grain whisky.' },
  },
];

export const glossaryPath = { pl: '/slowniczek/', en: '/en/glossary/' };
