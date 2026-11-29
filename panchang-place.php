<?php
/* =====================================================================
   PLACE LOOKUP for the Tithi & Utsav page (js/tithi.js)
     ?q=varanasi           → up to 8 matching cities (biggest first)
     ?lat=25.3&lon=83.0    → the nearest city (name for a GPS location)
     ?tz=Europe/London     → the biggest city in that time zone
   Data: content/geo/cities.tsv, built from GeoNames cities5000
   (CC BY 4.0, https://www.geonames.org) — name, ascii name, region,
   country, lat, lon, time zone, population; sorted by population.
   ===================================================================== */

declare(strict_types=1);

header('Content-Type: application/json; charset=utf-8');
header('X-Content-Type-Options: nosniff');

$file = __DIR__ . '/content/geo/cities.tsv';
$fh = is_file($file) ? fopen($file, 'rb') : false;
if ($fh === false) {
    http_response_code(500);
    echo json_encode(['error' => 'no data']);
    exit;
}

function place_row(array $p): array
{
    return [
        'name' => $p[1] !== '' ? $p[1] : $p[0], 'region' => $p[2], 'country' => $p[3],
        'lat' => (float) $p[4], 'lon' => (float) $p[5], 'tz' => $p[6],
    ];
}

function place_fold(string $s, bool $translit = true): string
{
    if ($translit && function_exists('iconv')) {
        $t = @iconv('UTF-8', 'ASCII//TRANSLIT//IGNORE', $s);
        if ($t !== false) {
            $s = $t;
        }
    }
    return trim((string) preg_replace('/[^a-z0-9]+/', ' ', strtolower($s)));
}

$out = [];

if (isset($_GET['q'])) {
    $q = place_fold(substr((string) $_GET['q'], 0, 80));
    $parts = array_values(array_filter(array_map('trim', explode(' ', $q))));
    if ($q === '' || strlen($q) < 2) {
        echo '[]';
        exit;
    }
    /* "varanasi india" / "london uk": the first word(s) match the city, the rest the region or country */
    $exact = [];
    $prefix = [];
    while (($line = fgets($fh)) !== false) {
        $p = explode("\t", rtrim($line, "\r\n"));
        if (count($p) < 8) {
            continue;
        }
        $name = place_fold($p[1] !== '' ? $p[1] : $p[0], false);
        $where = place_fold($p[2] . ' ' . $p[3], false);
        $country = $p[3] === 'United Kingdom' ? ' uk' : ($p[3] === 'United States' ? ' usa us' : ($p[3] === 'United Arab Emirates' ? ' uae' : ''));
        $full = $name . ' ' . $where . $country;
        if (strpos($full, $q) === 0 || ($name !== '' && strpos($name, $parts[0]) === 0 && count($parts) > 1 && strpos(' ' . $where . $country, ' ' . end($parts)) !== false)) {
            if ($name === $q || $name === $parts[0]) {
                $exact[] = place_row($p);
            } else {
                $prefix[] = place_row($p);
            }
            if (count($exact) >= 8) {
                break;
            }
        }
    }
    $out = array_slice(array_merge($exact, $prefix), 0, 8);
} elseif (isset($_GET['lat'], $_GET['lon'])) {
    $lat = (float) $_GET['lat'];
    $lon = (float) $_GET['lon'];
    if (abs($lat) > 90 || abs($lon) > 180) {
        echo 'null';
        exit;
    }
    $best = null;
    $bestD = INF;
    $cos = cos(deg2rad($lat));
    while (($line = fgets($fh)) !== false) {
        $p = explode("\t", rtrim($line, "\r\n"));
        if (count($p) < 8) {
            continue;
        }
        $dy = (float) $p[4] - $lat;
        $dx = ((float) $p[5] - $lon) * $cos;
        $d = $dx * $dx + $dy * $dy;
        if ($d < $bestD) {
            $bestD = $d;
            $best = $p;
        }
    }
    $out = $best ? place_row($best) + ['km' => round(sqrt($bestD) * 111.2, 1)] : null;
} elseif (isset($_GET['tz'])) {
    $tz = substr((string) $_GET['tz'], 0, 64);
    $prefer = ['Asia/Kolkata' => 'New Delhi', 'Asia/Calcutta' => 'New Delhi', 'America/New_York' => 'New York City', 'Asia/Kathmandu' => 'Kathmandu'];
    if ($tz === 'Asia/Calcutta') {
        $tz = 'Asia/Kolkata';
    }
    while (($line = fgets($fh)) !== false) {
        $p = explode("\t", rtrim($line, "\r\n"));
        if (count($p) < 8 || $p[6] !== $tz) {
            continue;
        }
        if (isset($prefer[$tz]) && $p[1] !== $prefer[$tz]) {
            $out = $out ?: place_row($p);
            continue;
        }
        $out = place_row($p);
        break;
    }
    $out = $out ?: null;
}
fclose($fh);

header('Cache-Control: public, max-age=86400');
echo json_encode($out, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
