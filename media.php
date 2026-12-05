<?php
/* =====================================================================
   MEDIA — a smaller copy of a site photo for phones.
     media.php?src=uploads/2026/09/photo.jpg&w=828
   Only JPEG / PNG / WebP under uploads/ or assets/images/, only the widths
   below. The copy is made once with PHP's GD and kept in uploads/.cache/.
   Without GD, or for a photo already narrow enough, the original is sent,
   so the page always shows the photo.
   ===================================================================== */

declare(strict_types=1);

const MEDIA_WIDTHS = [480, 828, 1200];
const MEDIA_QUALITY = 78;
const MEDIA_CACHE_DIR = __DIR__ . '/uploads/.cache';

function media_fail(int $code): void
{
    http_response_code($code);
    exit;
}

$src = (string) ($_GET['src'] ?? '');
$width = (int) ($_GET['w'] ?? 0);
// f=webp: the same picture as a WebP (transparency kept); w=0 keeps its own size
$webp = ($_GET['f'] ?? '') === 'webp';

if (!(in_array($width, MEDIA_WIDTHS, true) || ($webp && $width === 0))
    || !preg_match('#^(uploads|assets/images)/[\w\-./]+\.(jpe?g|png|webp)$#i', $src)
    || strpos($src, '..') !== false) {
    media_fail(400);
}

$path = realpath(__DIR__ . '/' . $src);
$roots = [realpath(__DIR__ . '/uploads'), realpath(__DIR__ . '/assets/images')];
$inside = false;
foreach ($roots as $root) {
    if ($root && $path && strpos($path, $root . DIRECTORY_SEPARATOR) === 0) {
        $inside = true;
    }
}
if (!$inside || !is_file($path)) {
    media_fail(404);
}

$info = @getimagesize($path);
$types = [IMAGETYPE_JPEG => 'image/jpeg', IMAGETYPE_PNG => 'image/png', IMAGETYPE_WEBP => 'image/webp'];
if (!$info || !isset($types[$info[2]])) {
    media_fail(415);
}

/** Send a file with a long browser cache; the name of a photo never changes once uploaded */
function media_send(string $file, string $type): void
{
    header('Content-Type: ' . $type);
    header('Content-Length: ' . filesize($file));
    header('Cache-Control: public, max-age=2592000');
    header('X-Content-Type-Options: nosniff');
    readfile($file);
    exit;
}

/** WebP copy, same look (quality 90, alpha kept), at its own size or a smaller width */
function media_webp(string $path, string $src, array $info, int $width, string $type): void
{
    if ($width >= $info[0]) {
        $width = 0;
    }
    if (!function_exists('imagewebp') || !function_exists('imagecreatetruecolor') || $info[2] === IMAGETYPE_WEBP) {
        media_send($path, $type);
    }
    $cacheFile = MEDIA_CACHE_DIR . '/' . sha1($src . '|' . filemtime($path) . '|' . $width . '|webp') . '.webp';
    if (is_file($cacheFile)) {
        media_send($cacheFile, 'image/webp');
    }
    $load = $info[2] === IMAGETYPE_PNG ? 'imagecreatefrompng' : 'imagecreatefromjpeg';
    $image = function_exists($load) ? @$load($path) : false;
    if (!$image) {
        media_send($path, $type);
    }
    if (!imageistruecolor($image)) {
        imagepalettetotruecolor($image);
    }
    imagealphablending($image, false);
    imagesavealpha($image, true);
    if ($width) {
        $height = (int) round($info[1] * $width / $info[0]);
        $small = imagecreatetruecolor($width, $height);
        imagealphablending($small, false);
        imagesavealpha($small, true);
        imagefill($small, 0, 0, imagecolorallocatealpha($small, 0, 0, 0, 127));
        imagecopyresampled($small, $image, 0, 0, 0, 0, $width, $height, $info[0], $info[1]);
        $image = $small;
    }
    if (!is_dir(MEDIA_CACHE_DIR)) {
        @mkdir(MEDIA_CACHE_DIR, 0755, true);
    }
    $tmp = $cacheFile . '.' . bin2hex(random_bytes(4)) . '.tmp';
    if (is_dir(MEDIA_CACHE_DIR) && @imagewebp($image, $tmp, 90) && filesize($tmp) > 0
        && filesize($tmp) < filesize($path) && @rename($tmp, $cacheFile)) {
        media_send($cacheFile, 'image/webp');
    }
    @unlink($tmp);
    media_send($path, $type);   // no gain or could not save: the original
}

$type = $types[$info[2]];
if ($webp) {
    media_webp($path, $src, $info, $width, $type);
}
$gd = function_exists('imagecreatetruecolor') && function_exists('imagejpeg');
if (!$gd || $info[0] <= $width) {
    media_send($path, $type);
}

$cacheFile = MEDIA_CACHE_DIR . '/' . sha1($src . '|' . filemtime($path) . '|' . $width) . '.jpg';
if (is_file($cacheFile)) {
    media_send($cacheFile, 'image/jpeg');
}

$load = [IMAGETYPE_JPEG => 'imagecreatefromjpeg', IMAGETYPE_PNG => 'imagecreatefrompng', IMAGETYPE_WEBP => 'imagecreatefromwebp'][$info[2]];
$image = function_exists($load) ? @$load($path) : false;
if (!$image) {
    media_send($path, $type);
}

$height = (int) round($info[1] * $width / $info[0]);
$small = imagecreatetruecolor($width, $height);
// PNG / WebP with transparency: put it on white, as the copy is a JPEG
imagefill($small, 0, 0, imagecolorallocate($small, 255, 255, 255));
imagecopyresampled($small, $image, 0, 0, 0, 0, $width, $height, $info[0], $info[1]);
imageinterlace($small, true);

if (!is_dir(MEDIA_CACHE_DIR)) {
    @mkdir(MEDIA_CACHE_DIR, 0755, true);
}
$tmp = $cacheFile . '.' . bin2hex(random_bytes(4)) . '.tmp';
if (is_dir(MEDIA_CACHE_DIR) && @imagejpeg($small, $tmp, MEDIA_QUALITY) && @rename($tmp, $cacheFile)) {
    media_send($cacheFile, 'image/jpeg');
}
@unlink($tmp);

// Could not keep a copy: send the smaller photo straight away
header('Content-Type: image/jpeg');
header('Cache-Control: public, max-age=86400');
imagejpeg($small, null, MEDIA_QUALITY);
