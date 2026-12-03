<?php
/* Serves the live site content as JavaScript, bypassing all caches.
   Reads site.js (admin-managed, gitignored) if it exists; falls back to
   content.js (git-tracked default) for a brand-new installation. */
header('Content-Type: application/javascript; charset=utf-8');
header('Cache-Control: no-store, no-cache, must-revalidate, max-age=0');
header('Pragma: no-cache');
header('Expires: 0');

$dir  = __DIR__;

/* After a deploy with new default content, save once on the server (see admin/includes/auto-publish.php) */
if (!is_file($dir . '/.auto-publish-tithi-20261129.json') && is_file($dir . '/site.json')) {
    try {
        require_once dirname($dir) . '/admin/includes/auto-publish.php';
        vps_auto_publish('tithi-20261129');
    } catch (Throwable $e) {
        // never break the site; the admin's Save button does the same job
    }
}

$live = $dir . '/site.js';
$fallback = $dir . '/content.js';

/* ?drop=services,jyotirlingas — a page that does not use these lists gets the content without them
   (they are most of the file, and this script blocks the first paint, which matters most on phones) */
$droppable = ['services', 'jyotirlingas', 'jaapServices', 'vratPages'];
$drop = array_values(array_intersect($droppable, explode(',', (string) ($_GET['drop'] ?? ''))));
$source = file_exists($live) ? $live : (file_exists($fallback) ? $fallback : '');

if ($drop && $source !== '') {
    $js = (string) file_get_contents($source);
    $start = strpos($js, '{');
    $end = strrpos($js, '}');
    $data = ($start !== false && $end !== false) ? json_decode(substr($js, $start, $end - $start + 1), true) : null;
    if (is_array($data)) {
        foreach ($drop as $key) {
            unset($data[$key]);
        }
        $flags = JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_HEX_TAG | JSON_HEX_AMP | JSON_HEX_APOS | JSON_HEX_QUOT;
        echo 'window.SITE_CONTENT = ', json_encode($data, $flags), ";\n";
        exit;
    }
}

if (file_exists($live)) {
    readfile($live);
} elseif (file_exists($fallback)) {
    readfile($fallback);
} else {
    echo "/* No content yet — save from the admin panel to generate it. */\nwindow.SITE_CONTENT = {};\n";
}
