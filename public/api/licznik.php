<?php
// Licznik odwiedzin Malt Vader.
//   GET  → zwraca {"count": N}
//   POST → dolicza jedną wizytę i zwraca {"count": N}
// Przeglądarka wysyła POST najwyżej raz na dobę (pilnuje tego skrypt w stopce, przez localStorage),
// więc licznik liczy odwiedzających dziennie, a nie każde odświeżenie strony.
//
// Liczba wizyt leży w pliku POZA katalogiem strony (public_html), żeby:
//  - nie dało się jej pobrać ani nadpisać z przeglądarki,
//  - nie zginęła przy wgrywaniu nowej wersji bloga (nadpisaniu public_html zawartością dist/).
// Jeśli katalog nad public_html nie jest zapisywalny, skrypt użyje api/data/ (chronionego przez .htaccess).

const START = 2048; // od tej liczby licznik startuje

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
header('X-Robots-Tag: noindex');

$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';
if ($method !== 'GET' && $method !== 'POST') {
    http_response_code(405);
    header('Allow: GET, POST');
    echo '{"error":"method"}';
    exit;
}

// Zapis tylko z naszej strony: przeglądarki wysyłają Sec-Fetch-Site,
// więc obca strona nie podbije licznika skryptem w tle.
if ($method === 'POST' && ($_SERVER['HTTP_SEC_FETCH_SITE'] ?? 'same-origin') === 'cross-site') {
    http_response_code(403);
    echo '{"error":"origin"}';
    exit;
}

function data_file(): ?string {
    $dirs = [dirname(__DIR__, 2) . '/malt-vader-data', __DIR__ . '/data'];
    foreach ($dirs as $dir) {
        if (!is_dir($dir)) @mkdir($dir, 0755, true);
        if (is_dir($dir) && is_writable($dir)) return $dir . '/visits.txt';
    }
    return null;
}

$file = data_file();
if ($file === null) {
    http_response_code(500);
    echo '{"error":"storage"}';
    exit;
}

$fh = @fopen($file, 'c+');
if ($fh === false) {
    http_response_code(500);
    echo '{"error":"storage"}';
    exit;
}

// Blokada pliku: dwie wizyty w tej samej chwili nie zgubią się nawzajem.
flock($fh, $method === 'POST' ? LOCK_EX : LOCK_SH);
$visits = (int) trim((string) stream_get_contents($fh));
if ($method === 'POST') {
    $visits++;
    rewind($fh);
    ftruncate($fh, 0);
    fwrite($fh, (string) $visits);
    fflush($fh);
}
flock($fh, LOCK_UN);
fclose($fh);

echo json_encode(['count' => START + $visits]);
