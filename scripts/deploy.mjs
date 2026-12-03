// Wysyłka bloga na serwer FTP (Hostido): tylko pliki, które zmieniły się od poprzedniej wysyłki.
//
//   npm run deploy            build + wysłanie zmienionych plików
//   npm run deploy:dry        build + tylko lista, co by poszło (nic nie wysyła)
//   node scripts/deploy.mjs --full            wyślij wszystko od nowa
//   node scripts/deploy.mjs --mark-uploaded   uznaj obecny dist/ za już wysłany (nic nie wysyła)
//
// Jak to działa: po każdej wysyłce w .deploy-manifest.json zapisuje się skrót (SHA-1) każdego pliku z dist/.
// Przy następnej porównujemy skróty, więc wysyłamy tylko pliki o innej treści. Data zmiany pliku się nie liczy,
// a build przepisuje cały dist/, więc daty i tak są zawsze nowe.
// Pliki, które zniknęły z dist/ (np. usunięty wpis), są kasowane z serwera, ale tylko jeśli wysłał je ten skrypt.
// Niczego innego na serwerze nie rusza (np. licznika odwiedzin).
//
// Dane logowania: plik .env w katalogu projektu (wzór: .env.example).
// Do przesyłania używa curl, który jest wbudowany w Windows 10/11.

import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { spawnSync } from 'node:child_process';

const DIST = 'dist';
const MANIFEST = '.deploy-manifest.json';
const BATCH = 20; // plików na jedno połączenie curl
const RETRIES = 4; // próby na pojedynczy plik, gdy paczka się nie uda

const args = new Set(process.argv.slice(2));
const dry = args.has('--dry-run');
const full = args.has('--full');
const markOnly = args.has('--mark-uploaded');

try { process.loadEnvFile('.env'); } catch {}
const { FTP_HOST, FTP_USER, FTP_PASSWORD } = process.env;
const FTP_DIR = (process.env.FTP_DIR || '/public_html').replace(/\/+$/, '');
const FTP_TLS = (process.env.FTP_TLS || 'true') !== 'false';

if (!dry && !markOnly && (!FTP_HOST || !FTP_USER || !FTP_PASSWORD)) {
  console.error('Brak danych FTP. Skopiuj .env.example jako .env i uzupełnij FTP_HOST, FTP_USER, FTP_PASSWORD.');
  process.exit(1);
}
if (!existsSync(DIST)) {
  console.error('Brak katalogu dist/. Najpierw npm run build.');
  process.exit(1);
}

/** Wszystkie pliki z dist/ jako ścieżki z ukośnikami, np. "posts/x/index.html". */
function walk(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const p = join(dir, e.name);
    return e.isDirectory() ? walk(p) : [relative(DIST, p).split(sep).join('/')];
  });
}
const sha1 = (file) => createHash('sha1').update(readFileSync(join(DIST, file))).digest('hex');

const current = Object.fromEntries(walk(DIST).map((f) => [f, sha1(f)]));
const target = `${FTP_HOST ?? ''}${FTP_DIR}`;
let previous = {};
if (!full && existsSync(MANIFEST)) {
  const m = JSON.parse(readFileSync(MANIFEST, 'utf8'));
  // Manifest od innego serwera/katalogu się nie liczy: wtedy wysyłamy wszystko.
  if (!FTP_HOST || m.target === target) previous = m.files ?? {};
}

const changed = Object.keys(current).filter((f) => previous[f] !== current[f]);
const removed = Object.keys(previous).filter((f) => !(f in current));
// Najpierw zasoby (obrazki, CSS, JS, indeks wyszukiwarki), na końcu strony,
// żeby żadna strona nie wskazywała na plik, którego jeszcze nie ma na serwerze.
const isPage = (f) => /\.(html|xml|txt)$/.test(f);
changed.sort((a, b) => Number(isPage(a)) - Number(isPage(b)) || a.localeCompare(b));

console.log(`Plików w dist/: ${Object.keys(current).length}. Do wysłania: ${changed.length}. Do usunięcia z serwera: ${removed.length}.`);

const save = (files) => writeFileSync(MANIFEST, JSON.stringify({ target, date: new Date().toISOString(), files }, null, 1));

if (markOnly) {
  save(current);
  console.log(`Zapisano ${MANIFEST}: obecny dist/ uznany za wysłany.`);
  process.exit(0);
}
if (dry) {
  for (const f of changed) console.log(`  + ${f}`);
  for (const f of removed) console.log(`  - ${f}`);
  process.exit(0);
}
if (changed.length === 0 && removed.length === 0) {
  console.log('Serwer jest aktualny.');
  process.exit(0);
}

const enc = (p) => p.split('/').map(encodeURIComponent).join('/');
const base = `ftp://${FTP_HOST}`;
const common = ['-sS', '--retry', '2', '--ftp-create-dirs', '--user', `${FTP_USER}:${FTP_PASSWORD}`, ...(FTP_TLS ? ['--ssl-reqd'] : [])];
// quiet: przy próbach paczki nie pokazujemy błędu curl – zaraz i tak pójdą pojedyncze pliki.
const curl = (extra, quiet = false) =>
  spawnSync('curl', [...common, ...extra], { stdio: ['ignore', 'ignore', quiet ? 'ignore' : 'inherit'] }).status === 0;
const sleep = (ms) => Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);
const put = (files, quiet) => curl(files.flatMap((f) => ['-T', join(DIST, f), `${base}${enc(`${FTP_DIR}/${f}`)}`]), quiet);

// Hostingi współdzielone potrafią zerwać transfer (np. „426”), zwłaszcza przy wielu plikach na jednym połączeniu.
// Dlatego: najpierw cała paczka; jeśli się nie uda – plik po pliku, każdy z kilkoma próbami i rosnącą przerwą.
function putWithRetry(file) {
  for (let attempt = 1; attempt <= RETRIES; attempt++) {
    if (put([file], attempt < RETRIES)) return true;
    sleep(1000 * attempt);
  }
  return false;
}

// Postęp zapisujemy po każdej paczce: przerwana wysyłka przy kolejnym uruchomieniu ruszy od miejsca, gdzie stanęła.
const done = { ...previous };
let sent = 0;
for (let i = 0; i < changed.length; i += BATCH) {
  const batch = changed.slice(i, i + BATCH);
  if (!put(batch, true)) {
    for (const f of batch) {
      if (!putWithRetry(f)) {
        save(done);
        console.error(`\nNie udało się wysłać ${f} (${RETRIES} próby). Wysłano ${sent} z ${changed.length}. Uruchom ponownie, by dokończyć.`);
        process.exit(1);
      }
      done[f] = current[f];
      sent++;
    }
  } else {
    for (const f of batch) done[f] = current[f];
    sent += batch.length;
  }
  save(done);
  process.stdout.write(`\r  wysłano ${sent}/${changed.length}`);
}
if (changed.length) process.stdout.write('\n');

if (removed.length) {
  // "*" przed komendą: brak pliku na serwerze nie przerywa reszty kasowania.
  const quotes = removed.flatMap((f) => ['-Q', `*DELE ${FTP_DIR}/${f}`]);
  for (let i = 0; i < quotes.length; i += BATCH * 2) {
    curl(['--list-only', '-o', process.platform === 'win32' ? 'NUL' : '/dev/null', ...quotes.slice(i, i + BATCH * 2), `${base}/`]);
  }
  for (const f of removed) delete done[f];
  console.log(`  usunięto ${removed.length} plików`);
}

save(done);
console.log('Gotowe.');
