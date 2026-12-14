<?php
/* =====================================================================
   CLEAN ADDRESSES for services, Jyotirlingas and Jaap & Paath pages
     /pandit-booking-service      → service.html
     /somnath-jyotirlinga         → jyotirlinga.html
     /mahamrityunjay-jaap         → jaap.html
   The address is the item's "Page address (slug)" in the admin.
   Old links (service?name=…, jyotirlinga?name=…, jaap?name=…) get a
   301 to the clean address (content/redirects.json maps renamed slugs).
   The page's title, description, canonical and social tags are written
   into the HTML here, so search engines and link previews see them
   without running JavaScript. Called from .htaccess.
   ===================================================================== */

declare(strict_types=1);

define('CONTENT_DIR', __DIR__ . '/content');
if (!defined('DATA_DIR')) {
    define('DATA_DIR', __DIR__ . '/admin/data');   // declared by content.php, not used for reading
}
require __DIR__ . '/admin/includes/content.php';

const ROUTE_ORIGIN = 'https://hindu.international';
const ROUTE_SITE = 'Hindu.International';

function route_redirect(string $to): void
{
    header('Location: ' . $to, true, 301);
    header('Cache-Control: public, max-age=3600');
    exit;
}

function route_text($value): string
{
    return trim((string) preg_replace('/\s+/u', ' ', (string) $value));
}

function route_attr(string $value): string
{
    return htmlspecialchars($value, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
}

/** Replace (or add before </head>) one tag in the template's head */
function route_tag(string $html, string $pattern, string $tag): string
{
    $updated = preg_replace($pattern, $tag, $html, 1, $count);
    if ($updated !== null && $count === 1) {
        return $updated;
    }
    return (string) preg_replace('~</head>~i', $tag . "\n</head>", $html, 1);
}

function route_meta(string $html, string $attribute, string $name, string $value): string
{
    if ($value === '') {
        return $html;
    }
    $pattern = '~<meta\b(?=[^>]*\b' . $attribute . '\s*=\s*["\']' . preg_quote($name, '~') . '["\'])[^>]*>~i';
    return route_tag($html, $pattern, '<meta ' . $attribute . '="' . route_attr($name) . '" content="' . route_attr($value) . '">');
}

function route_image(string $path): string
{
    $path = trim($path);
    return preg_match('#^(assets|uploads)/[\w\-./]+$#', $path) && strpos($path, '..') === false ? ROUTE_ORIGIN . '/' . $path : '';
}

/* ---------------------------------------------------------------------
   PAGE TEXT IN THE HTML. The page is drawn by JavaScript from the admin
   content; the same words are also written into the HTML here (heading,
   paragraphs, lists, FAQ) so search engines read them on the first
   visit, before any JavaScript. Visitors never see this copy: it is
   hidden from the start and removed once the page has loaded, and the
   design they see is the one JavaScript draws, as before.
   --------------------------------------------------------------------- */
const ROUTE_SKIP = '~^(show|status|design|slug|number|icon|vrat|tone|styles|upcomingRows|bannerSlides|places?Note|rulesNoteItalic|jaapMantraSpeech|show[A-Z].*|seo[A-Z].*|.*(Image|Img|Alt|Link|Button|Icon|Focus|Accent|Mobile|Color|Font|Size)|image|link)$~';

function route_esc(string $s): string
{
    return htmlspecialchars($s, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
}

/** One piece of text as paragraphs (blank lines or line breaks split it) */
function route_paras(string $text): string
{
    $out = '';
    foreach (preg_split('/\n\s*\n|\r\n\s*\r\n/', $text) ?: [] as $p) {
        $p = route_text($p);
        if ($p !== '') {
            $out .= '<p>' . route_esc($p) . '</p>';
        }
    }
    return $out;
}

function route_is_text($v): bool
{
    if (!is_string($v)) {
        return false;
    }
    $v = trim($v);
    return $v !== '' && strpos($v, ' ') !== false && !preg_match('~^(https?:|/|assets/|uploads/|#[0-9a-f]{3,6}$)~i', $v);
}

/** A list from the admin (steps, benefits, FAQ, offerings …) */
function route_list(array $list): string
{
    $faq = '';
    $items = '';
    foreach ($list as $x) {
        if (is_string($x) && route_text($x) !== '') {
            $items .= '<li>' . route_esc(route_text($x)) . '</li>';
        } elseif (is_array($x)) {
            $q = route_text($x['q'] ?? ($x['question'] ?? ''));
            $a = (string) ($x['a'] ?? ($x['answer'] ?? ''));
            if ($q !== '' && route_text($a) !== '') {
                $faq .= '<h3>' . route_esc($q) . '</h3>' . route_paras($a);
                continue;
            }
            if (isset($x['points']) || isset($x['note'])) {   // an article section: heading, paragraphs, points, note
                $title = route_text($x['title'] ?? '');
                $points = array_filter(array_map('route_text', preg_split('/\r?\n/', (string) ($x['points'] ?? '')) ?: []));
                $faq .= ($title !== '' ? '<h2>' . route_esc($title) . '</h2>' : '') . route_paras((string) ($x['text'] ?? ''))
                    . ($points ? '<ul><li>' . implode('</li><li>', array_map('route_esc', $points)) . '</li></ul>' : '')
                    . route_paras((string) ($x['note'] ?? ''));
                continue;
            }
            $head = route_text($x['title'] ?? ($x['name'] ?? ($x['bold'] ?? ($x['label'] ?? ''))));
            $body = route_text($x['text'] ?? ($x['desc'] ?? ($x['description'] ?? ($x['value'] ?? ''))));
            if ($head === '' && $body === '') {
                continue;
            }
            $items .= '<li>' . ($head !== '' ? '<strong>' . route_esc($head) . '</strong>' . ($body !== '' ? ' ' : '') : '') . route_esc($body) . '</li>';
        }
    }
    return $faq . ($items !== '' ? '<ul>' . $items . '</ul>' : '');
}

/** The whole item as plain HTML, in the order the admin keeps its fields */
function route_body(array $item, string $h1, array $skip, array $order = []): string
{
    $html = '<h1>' . route_esc($h1) . '</h1>';
    if ($order) {   // the page's own section order
        $item = array_intersect_key(array_merge(array_flip($order), $item), array_flip($order));
    }
    foreach ($item as $key => $value) {
        if (in_array($key, $skip, true) || preg_match(ROUTE_SKIP, (string) $key)) {
            continue;
        }
        if (preg_match('~(Title|Heading)$~', (string) $key) && is_string($value)) {
            $accent = $item[preg_replace('~(Title|Heading)$~', 'Accent', (string) $key)] ?? '';
            $title = route_with_accent($value, $accent);
            if ($title !== '') {
                $html .= '<h2>' . route_esc($title) . '</h2>';
            }
        } elseif (is_array($value)) {
            $html .= route_list($value);
        } elseif (route_is_text($value)) {
            $html .= route_paras((string) $value);
        }
    }
    return $html;
}

/** The service page's main heading, as js/services.js draws it (first banner slide, else the banner title) */
function route_service_h1(array $s): string
{
    foreach (is_array($s['bannerSlides'] ?? null) ? $s['bannerSlides'] : [] as $x) {
        if (is_array($x) && route_text($x['title'] ?? '') !== '') {
            return route_with_accent($x['title'], $x['accent'] ?? '');
        }
    }
    return route_with_accent(route_text($s['bannerTitle'] ?? '') ?: route_text($s['title'] ?? ''), $s['bannerAccent'] ?? '');
}

/** A heading with its highlighted words: the highlight is usually part of the title already; added only when it is not */
function route_with_accent($title, $accent): string
{
    $title = route_text($title);
    $accent = is_string($accent) ? route_text($accent) : '';
    return $accent === '' || stripos($title, $accent) !== false ? $title : route_text($title . ' ' . $accent);
}

/** Send a template with this page's head filled in */
function route_page(string $file, int $status, array $seo): void
{
    $html = (string) file_get_contents(__DIR__ . '/' . $file);
    if (!empty($seo['body'])) {
        $pre = '<div class="seo-pre" data-seo-pre>' . $seo['body'] . '</div>';
        $html = (string) preg_replace_callback('~<main\b[^>]*>~i', static fn (array $m): string => $m[0] . "\n" . $pre, $html, 1);
        $html = (string) preg_replace('~</head>~i', '<style>.seo-pre{display:none}</style>' . "\n</head>", $html, 1);
        $html = (string) preg_replace('~</body>~i', '<script>addEventListener("load",function(){var e=document.querySelector("[data-seo-pre]");if(e)e.parentNode.removeChild(e)});</script>' . "\n</body>", $html, 1);
    }
    $title = route_text($seo['title'] ?? '');
    $description = route_text($seo['description'] ?? '');
    if (function_exists('mb_strlen') && mb_strlen($description) > 300) {
        $description = rtrim(mb_substr($description, 0, 297)) . '…';
    }
    $url = $seo['url'] ?? '';
    $image = route_image((string) ($seo['image'] ?? ''));

    if ($title !== '') {
        $html = (string) preg_replace('~<title\b[^>]*>.*?</title>~is', '<title>' . route_attr($title) . '</title>', $html, 1);
    }
    $html = route_meta($html, 'name', 'description', $description);
    $html = route_meta($html, 'property', 'og:title', $title);
    $html = route_meta($html, 'property', 'og:description', $description);
    $html = route_meta($html, 'property', 'og:url', $url);
    $html = route_meta($html, 'property', 'og:image', $image);
    $html = route_meta($html, 'name', 'twitter:card', $image !== '' ? 'summary_large_image' : 'summary');
    $html = route_meta($html, 'name', 'twitter:title', $title);
    $html = route_meta($html, 'name', 'twitter:description', $description);
    $html = route_meta($html, 'name', 'twitter:image', $image);
    $html = route_meta($html, 'name', 'publisher', ROUTE_SITE);
    $keywords = route_text($seo['keywords'] ?? '');
    if ($keywords !== '') {   // data-item: js/seo.js keeps this page's own keywords
        $html = route_tag($html, '~<meta\b(?=[^>]*\bname\s*=\s*["\']keywords["\'])[^>]*>~i', '<meta name="keywords" content="' . route_attr($keywords) . '" data-item="1">');
    }
    $html = route_meta($html, 'name', 'robots', !empty($seo['noindex']) ? 'noindex,follow' : 'index,follow');
    if ($url !== '') {
        $html = route_tag($html, '~<link\b(?=[^>]*\brel\s*=\s*["\']canonical["\'])[^>]*>~i', '<link rel="canonical" href="' . route_attr($url) . '">');
    }

    http_response_code($status);
    header('Content-Type: text/html; charset=utf-8');
    header('X-Robots-Tag: ' . (!empty($seo['noindex']) ? 'noindex, follow' : 'index, follow'));
    if (!empty($seo['schema'])) {
        $ld = '<script type="application/ld+json">' . json_encode($seo['schema'], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_HEX_TAG) . '</script>';
        $html = (string) preg_replace('~</head>~i', $ld . "
</head>", $html, 1);
    }
    echo $html;
    exit;
}

/** How It Works as plain HTML: banner, the steps, the closing note and (when shown) the FAQ */
function route_how_body(array $page, array $faq): string
{
    $banner = is_array($page['banner'] ?? null) ? $page['banner'] : [];
    $html = '<h1>' . route_esc(route_text($banner['title'] ?? '')) . '</h1>' . route_paras((string) ($banner['text'] ?? ''));
    foreach (is_array($page['sections'] ?? null) ? $page['sections'] : [] as $s) {
        if (!is_array($s) || ($s['show'] ?? true) === false) {
            continue;
        }
        $title = route_text($s['title'] ?? '');
        $html .= ($title !== '' ? '<h2>' . route_esc($title) . '</h2>' : '') . route_paras((string) ($s['text'] ?? ''));
    }
    $closing = is_array($page['closing'] ?? null) ? $page['closing'] : [];
    if (($closing['show'] ?? true) !== false && route_text($closing['title'] ?? '') !== '') {
        $html .= '<h2>' . route_esc(route_text($closing['title'])) . '</h2>' . route_paras((string) ($closing['text'] ?? ''));
    }
    if (!empty($page['showFaq']) && is_array($faq['items'] ?? null)) {
        $html .= '<h2>' . route_esc(route_text($faq['title'] ?? '') ?: 'Frequently Asked Questions') . '</h2>' . route_list($faq['items']);
    }
    return $html;
}

/** Structured data for a Tithi & Vrat page: Article, FAQ and breadcrumb (search engines only) */
function route_vrat_schema(array $v, string $url): array
{
    $name = route_text($v['name'] ?? '');
    $faqs = [];
    foreach (is_array($v['faqs'] ?? null) ? $v['faqs'] : [] as $f) {
        if (is_array($f) && route_text($f['q'] ?? '') !== '' && route_text($f['a'] ?? '') !== '') {
            $faqs[] = ['@type' => 'Question', 'name' => route_text($f['q']), 'acceptedAnswer' => ['@type' => 'Answer', 'text' => route_text($f['a'])]];
        }
    }
    $graph = [
        ['@type' => 'Article', '@id' => $url . '#article', 'headline' => route_text($v['seoTitle'] ?? '') ?: $name,
         'description' => route_text($v['seoDescription'] ?? '') ?: route_text($v['heroText'] ?? ''),
         'image' => route_image((string) ($v['heroImage'] ?? '')), 'mainEntityOfPage' => $url, 'inLanguage' => 'en',
         'about' => ['@type' => 'Thing', 'name' => $name],
         'author' => ['@type' => 'Organization', 'name' => ROUTE_SITE, 'url' => ROUTE_ORIGIN],
         'publisher' => ['@type' => 'Organization', 'name' => ROUTE_SITE, 'url' => ROUTE_ORIGIN, 'logo' => ['@type' => 'ImageObject', 'url' => ROUTE_ORIGIN . '/assets/images/brand/favicon-192.png']]],
        ['@type' => 'BreadcrumbList', 'itemListElement' => [
            ['@type' => 'ListItem', 'position' => 1, 'name' => 'Home', 'item' => ROUTE_ORIGIN . '/'],
            ['@type' => 'ListItem', 'position' => 2, 'name' => 'Tithi & Utsav', 'item' => ROUTE_ORIGIN . '/tithi-utsav'],
            ['@type' => 'ListItem', 'position' => 3, 'name' => $name, 'item' => $url]]],
    ];
    if ($faqs) {
        $graph[] = ['@type' => 'FAQPage', 'mainEntity' => $faqs];
    }
    return ['@context' => 'https://schema.org', '@graph' => $graph];
}

$path = (string) (parse_url($_SERVER['REQUEST_URI'] ?? '/', PHP_URL_PATH) ?: '/');
$path = rawurldecode($path);
$redirects = json_decode((string) @file_get_contents(CONTENT_DIR . '/redirects.json'), true);
$redirects = is_array($redirects) ? $redirects : [];

/* 1. Old links with ?name= → the clean address */
if (preg_match('~^/(service|jyotirlinga|jaap)(?:\.html)?/?$~i', $path, $m)) {
    $type = strtolower($m[1]);
    $name = strtolower((string) ($_GET['name'] ?? ''));
    if (preg_match('/^[a-z0-9-]+$/', $name)) {
        route_redirect('/' . ($redirects[$type][$name] ?? $name));
    }
    route_redirect('/services');
}

/* 2. A clean address: one segment of lowercase letters, digits and hyphens */
if (preg_match('~^/([a-z0-9-]+)/+$~', $path, $m)) {
    route_redirect('/' . $m[1]);   // no trailing slash: the pages use relative links
}
$slug = preg_match('~^/([a-z0-9-]+)$~', $path, $m) ? $m[1] : '';

try {
    $content = $slug !== '' ? ContentStore::load() : [];
} catch (Throwable $e) {
    $content = [];
}
$items = static fn (string $key): array => array_values(array_filter(
    is_array($content[$key]['items'] ?? null) ? $content[$key]['items'] : [],
    static fn ($i): bool => is_array($i) && ($i['show'] ?? true) !== false
));

if ($slug !== '') {
    $url = ROUTE_ORIGIN . '/' . $slug;
    if ($slug === 'how-it-works') {   // its own head tags stay; only the text is added (see .htaccess)
        route_page('how-it-works.html', 200, [
            'url' => $url,
            'image' => 'assets/images/how/banner.jpg',
            'body' => route_how_body(is_array($content['howPage'] ?? null) ? $content['howPage'] : [],
                is_array($content['how']['faq'] ?? null) ? $content['how']['faq'] : []),
        ]);
    }
    foreach ($items('services') as $s) {
        if (($s['slug'] ?? '') === $slug && ($s['design'] ?? '') !== 'jaap') {
            route_page('service.html', 200, [
                'title' => route_text($s['seoTitle'] ?? '') ?: route_text($s['title'] ?? '') . ' | ' . ROUTE_SITE,
                'description' => route_text($s['seoDescription'] ?? '') ?: ($s['text'] ?? ''),
                'keywords' => $s['seoKeywords'] ?? '',
                'url' => $url,
                'image' => ($s['bannerImage'] ?? '') ?: ($s['image'] ?? ''),
                'noindex' => ($s['status'] ?? '') !== 'published',
                'body' => route_body($s, route_service_h1($s), ['bannerTitle', 'title', 'text']),
            ]);
        }
    }
    foreach ($items('jyotirlingas') as $j) {
        if (($j['slug'] ?? '') === $slug) {
            route_page('jyotirlinga.html', 200, [
                'title' => route_text($j['seoTitle'] ?? '') ?: route_text($j['name'] ?? '') . ' Puja & Darshan | ' . ROUTE_SITE,
                'description' => route_text($j['seoDescription'] ?? '') ?: (($j['heroText'] ?? '') ?: ($j['aboutText1'] ?? '')),
                'keywords' => $j['seoKeywords'] ?? '',
                'url' => $url,
                'image' => $j['heroImage'] ?? '',
                'body' => route_body($j, route_text($j['heroTitle'] ?? '') ?: route_text($j['name'] ?? ''), ['heroTitle', 'name']),
            ]);
        }
    }
    foreach ($items('jaapServices') as $j) {
        if (($j['slug'] ?? '') === $slug) {
            route_page('jaap.html', 200, [
                'title' => route_text($j['seoTitle'] ?? '') ?: route_text($j['name'] ?? '') . ' Online Booking | ' . ROUTE_SITE,
                'description' => route_text($j['seoDescription'] ?? '') ?: (($j['heroText'] ?? '') ?: ($j['heroSubtitle'] ?? '')),
                'keywords' => $j['seoKeywords'] ?? '',
                'url' => $url,
                'image' => $j['heroImage'] ?? '',
                'body' => route_body($j, route_text($j['heroTitle'] ?? '') ?: route_text($j['name'] ?? ''), ['heroTitle', 'name']),
            ]);
        }
    }
    foreach ($items('vratPages') as $v) {
        if (($v['slug'] ?? '') === $slug) {
            route_page('vrat.html', 200, [
                'title' => route_text($v['seoTitle'] ?? '') ?: route_text($v['name'] ?? '') . ': Date, Significance & Puja Vidhi | ' . ROUTE_SITE,
                'description' => route_text($v['seoDescription'] ?? '') ?: ($v['heroText'] ?? ''),
                'keywords' => $v['seoKeywords'] ?? '',
                'url' => $url,
                'image' => $v['heroImage'] ?? '',
                'schema' => route_vrat_schema($v, $url),
                'body' => route_body($v, route_text($v['heroTitle'] ?? '') ?: route_text($v['name'] ?? ''), [], ['heroText', 'aboutTitle', 'aboutText',
                    'vidhiTitle', 'vidhiIntro', 'vidhiSteps', 'doAvoidTitle', 'doTitle', 'doList', 'avoidTitle', 'avoidList', 'samagriTitle', 'samagriIntro',
                    'samagriList', 'kathaTitle', 'kathaText', 'rulesTitle', 'rulesIntro', 'rulesList', 'rulesNote', 'significanceTitle', 'significanceText',
                    'benefitsTitle', 'benefitsIntro', 'benefitsList', 'faqTitle', 'faqs']),
            ]);
        }
    }
    /* an old address typed directly (e.g. /pandit-booking) */
    foreach (['service', 'jyotirlinga'] as $type) {
        if (isset($redirects[$type][$slug]) && is_string($redirects[$type][$slug])) {
            route_redirect('/' . $redirects[$type][$slug]);
        }
    }
}

/* 3. Nothing here: the services template shows its "page not found" message */
route_page('service.html', 404, [
    'title' => 'Page not found | ' . ROUTE_SITE,
    'description' => 'This page could not be found. Please choose a service from the list of our services.',
    'noindex' => true,
]);
