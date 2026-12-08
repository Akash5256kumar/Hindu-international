<?php
/* =====================================================================
   SITEMAP — served at /sitemap.xml (see .htaccess).
   Built on every request from the admin content, so services added,
   hidden or set to draft in the admin show up here (or drop out) by
   themselves. Uses the same ContentStore::load() as the admin, which
   also adds the service pages written in content/services.default.json.
   ===================================================================== */

declare(strict_types=1);

const SITEMAP_ORIGIN = 'https://hindu.international';

define('CONTENT_DIR', __DIR__ . '/content');
if (!defined('DATA_DIR')) {
    define('DATA_DIR', __DIR__ . '/admin/data');   // not used for reading, only declared by content.php
}
require __DIR__ . '/admin/includes/content.php';

/** Public pages: the clean address and the file it is served from. Privacy and Terms are noindex. */
$pages = [
    ['/', 'index.html', 'home'],
    ['/about-us', 'about-us.html', 'about'],
    ['/how-it-works', 'how-it-works.html', 'how'],
    ['/protect-our-faith', 'protect-our-faith.html', 'faith'],
    ['/services', 'services.html', null],
    ['/tithi-utsav', 'tithi-utsav.html', null],
    ['/event', 'event.html', 'event'],
    ['/donate', 'donate.html', 'donate'],
    ['/booking', 'booking.html', 'booking'],
    ['/contact-us', 'contact-us.html', 'contact'],
];

try {
    $content = ContentStore::load();
} catch (Throwable $e) {
    $content = null;   // the dates already saved are kept as they are
}
$loaded = is_array($content);
$content = $content ?: [];
$seo = $content['seo']['pages'] ?? [];

/* <lastmod> is the day a page last really changed. Each address gets a fingerprint of what it shows
   (its page file and its admin content); the fingerprint and its day are kept in a small file next to
   the content, so a deploy or an admin save only re-dates the pages whose content changed. */
$stampFile = CONTENT_DIR . '/.sitemap-lastmod.json';
$stamps = json_decode((string) @file_get_contents($stampFile), true);
$stamps = is_array($stamps) ? $stamps : [];
$stampsChanged = false;
$lastmod = static function (string $loc, string $print) use (&$stamps, &$stampsChanged, $loaded): ?string {
    $hash = md5($print);
    $old = is_array($stamps[$loc] ?? null) ? $stamps[$loc] : null;
    if ($old !== null && ($old['h'] ?? '') === $hash) {
        return (string) ($old['d'] ?? '') ?: null;
    }
    if (!$loaded) {
        return $old !== null ? ((string) ($old['d'] ?? '') ?: null) : null;
    }
    $stamps[$loc] = ['h' => $hash, 'd' => gmdate('Y-m-d')];
    $stampsChanged = true;
    return $stamps[$loc]['d'];
};

$urls = [];
foreach ($pages as [$path, $file, $seoKey]) {
    // a page set to "no index" in Admin → SEO stays out of the sitemap
    if ($seoKey !== null && isset($seo[$seoKey]['index']) && $seo[$seoKey]['index'] === false) {
        continue;
    }
    $loc = SITEMAP_ORIGIN . $path;
    $print = (string) @file_get_contents(__DIR__ . '/' . $file) . json_encode($seoKey !== null ? ($content[$seoKey] ?? null) : null);
    $urls[] = [$loc, $lastmod($loc, $print)];
}

foreach ($content['services']['items'] ?? [] as $service) {
    if (!is_array($service) || ($service['show'] ?? true) === false || ($service['status'] ?? '') !== 'published') {
        continue;
    }
    $slug = (string) ($service['slug'] ?? '');
    if (!preg_match('/^[a-z0-9-]+$/', $slug)) {
        continue;
    }
    $loc = SITEMAP_ORIGIN . '/' . $slug;
    $urls[] = [$loc, $lastmod($loc, (string) json_encode($service))];
}

foreach ($content['jyotirlingas']['items'] ?? [] as $temple) {
    if (!is_array($temple) || ($temple['show'] ?? true) === false) {
        continue;
    }
    $slug = (string) ($temple['slug'] ?? '');
    if (!preg_match('/^[a-z0-9-]+$/', $slug)) {
        continue;
    }
    $loc = SITEMAP_ORIGIN . '/' . $slug;
    $urls[] = [$loc, $lastmod($loc, (string) json_encode($temple))];
}

foreach ($content['jaapServices']['items'] ?? [] as $jaap) {
    if (!is_array($jaap) || ($jaap['show'] ?? true) === false) {
        continue;
    }
    $slug = (string) ($jaap['slug'] ?? '');
    if (!preg_match('/^[a-z0-9-]+$/', $slug)) {
        continue;
    }
    $loc = SITEMAP_ORIGIN . '/' . $slug;
    $urls[] = [$loc, $lastmod($loc, (string) json_encode($jaap))];
}

foreach ($content['vratPages']['items'] ?? [] as $vrat) {
    if (!is_array($vrat) || ($vrat['show'] ?? true) === false) {
        continue;
    }
    $slug = (string) ($vrat['slug'] ?? '');
    if (!preg_match('/^[a-z0-9-]+$/', $slug)) {
        continue;
    }
    $loc = SITEMAP_ORIGIN . '/' . $slug;
    $urls[] = [$loc, $lastmod($loc, (string) json_encode($vrat))];
}

if ($stampsChanged) {
    @file_put_contents($stampFile, json_encode($stamps, JSON_UNESCAPED_SLASHES), LOCK_EX);
}

header('Content-Type: application/xml; charset=UTF-8');
header('Cache-Control: public, max-age=3600');
header('X-Robots-Tag: noindex');

echo '<?xml version="1.0" encoding="UTF-8"?>', "\n";
echo '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">', "\n";
foreach ($urls as [$loc, $day]) {
    echo "  <url>\n";
    echo '    <loc>', htmlspecialchars($loc, ENT_XML1 | ENT_QUOTES, 'UTF-8'), "</loc>\n";
    if ($day !== null) {
        echo '    <lastmod>', $day, "</lastmod>\n";
    }
    echo "  </url>\n";
}
echo "</urlset>\n";
