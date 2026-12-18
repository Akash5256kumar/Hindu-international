<?php
/* =====================================================================
   ONE-TIME AUTOMATIC SAVE after a deploy that brings new default content
   (for example recommended SEO titles). Runs ContentStore::load() — which
   applies the defaults without overwriting admin edits — and saves it
   exactly like the admin's Save button: validation, backup, site.json,
   site.js and the SEO tags in the page files.
   Called from content/serve.php. Runs once per $id, prints nothing; the
   result is written to content/.auto-publish-<id>.json.
   ===================================================================== */

declare(strict_types=1);

if (!defined('SITE_DIR')) define('SITE_DIR', dirname(__DIR__, 2));
if (!defined('ADMIN_DIR')) define('ADMIN_DIR', dirname(__DIR__));
if (!defined('CONTENT_DIR')) define('CONTENT_DIR', SITE_DIR . '/content');
if (!defined('UPLOAD_DIR')) define('UPLOAD_DIR', SITE_DIR . '/uploads');
if (!defined('DATA_DIR')) {
    define('DATA_DIR', is_dir('/var/lib/hindu.international/admin-data')
        ? '/var/lib/hindu.international/admin-data'
        : ADMIN_DIR . '/data');
}

/* The few helpers from bootstrap.php that saving needs (bootstrap itself starts a session) */
if (!function_exists('config')) {
    function config(string $key)
    {
        static $config = null;
        if ($config === null) {
            $path = '/etc/hindu.international/admin.php';
            if (!is_file($path)) {
                $path = ADMIN_DIR . '/config.php';
            }
            $config = is_file($path) ? require $path : [];
            $config = is_array($config) ? $config : [];
        }
        return $config[$key] ?? null;
    }
}
if (!function_exists('e')) {
    function e(?string $value): string
    {
        return htmlspecialchars((string) $value, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
    }
}
if (!function_exists('utf8_length')) {
    function utf8_length(string $value): int
    {
        if (function_exists('mb_strlen')) {
            return mb_strlen($value, 'UTF-8');
        }
        $count = preg_match_all('/./us', $value);
        return $count === false ? strlen($value) : $count;
    }
}
if (!function_exists('utf8_substr')) {
    function utf8_substr(string $value, int $start, int $length): string
    {
        if (function_exists('mb_substr')) {
            return mb_substr($value, $start, $length, 'UTF-8');
        }
        $matched = preg_match_all('/./us', $value, $characters);
        return $matched === false ? substr($value, $start, $length) : implode('', array_slice($characters[0], $start, $length));
    }
}

/**
 * One-time changes that go with an auto-save id. They run once (the flag file), so whatever
 * the admin changes afterwards is never undone.
 */
/**
 * The owner's new text for one Jaap & Paath page: the given fields are taken from
 * content/jaap.default.json; photos, links, SEO and every other field stay as saved.
 * Fields follow the default file's order, so new sections sit where the page shows them.
 */
function vps_jaap_text_from_defaults(array $d, string $slug, array $keys): array
{
    $defaults = json_decode((string) file_get_contents(CONTENT_DIR . '/jaap.default.json'), true);
    $new = null;
    foreach ($defaults['items'] ?? [] as $x) {
        if (is_array($x) && ($x['slug'] ?? '') === $slug) {
            $new = $x;
        }
    }
    if (!$new) {
        return $d;
    }
    foreach ($d['jaapServices']['items'] ?? [] as $i => $item) {
        if (!is_array($item) || ($item['slug'] ?? '') !== $slug) {
            continue;
        }
        $out = [];
        foreach (array_keys($new) as $k) {
            if (in_array($k, $keys, true)) {
                $out[$k] = $new[$k];
            } elseif (array_key_exists($k, $item)) {
                $out[$k] = $item[$k];
            }
        }
        $d['jaapServices']['items'][$i] = $out + $item;
    }
    return $d;
}

/** Fields of one service taken from content/services.default.json; the first banner slide gets only its heading */
function vps_service_text_from_defaults(array $d, string $slug, array $keys): array
{
    $defaults = json_decode((string) file_get_contents(CONTENT_DIR . '/services.default.json'), true);
    $new = null;
    foreach ($defaults['items'] ?? [] as $x) {
        if (is_array($x) && ($x['slug'] ?? '') === $slug) {
            $new = $x;
        }
    }
    if (!$new) {
        return $d;
    }
    foreach ($d['services']['items'] ?? [] as $i => $item) {
        if (!is_array($item) || ($item['slug'] ?? '') !== $slug) {
            continue;
        }
        foreach ($keys as $k) {
            if (array_key_exists($k, $new)) {
                $d['services']['items'][$i][$k] = $new[$k];
            }
        }
        $slide = $new['bannerSlides'][0] ?? null;
        if (is_array($slide) && isset($item['bannerSlides'][0]) && is_array($item['bannerSlides'][0])) {
            $d['services']['items'][$i]['bannerSlides'][0]['title'] = $slide['title'] ?? '';
            $d['services']['items'][$i]['bannerSlides'][0]['accent'] = $slide['accent'] ?? '';
        }
    }
    return $d;
}

function vps_auto_publish_patch(string $id): ?callable
{
    if ($id === 'vrat-phone-banner-20261216') {
        /* The 1080 x 600 phone banners cut the deity / kalash off at the right edge:
           phones show the laptop banner instead (its right side kept, see css/vrat-page.css) */
        return static function (array $d): array {
            foreach ($d['vratPages']['items'] ?? [] as $i => $item) {
                if (is_array($item) && strpos((string) ($item['heroImageMobile'] ?? ''), '-1080x600-') !== false) {
                    $d['vratPages']['items'][$i]['heroImageMobile'] = '';
                }
            }
            return $d;
        };
    }
    if ($id === 'services-content-20261216') {
        /* The owner's text for Pandit Ji Booking, 12 Jyotirlinga and Graha Shanti, word for word;
           her article replaces the What You Receive, Why Choose and Who Can Use sections */
        return static function (array $d): array {
            foreach (['pandit-booking-service', '12-jyotirlinga-darshan-puja-seva', 'graha-shanti-dosh-nivaran-puja'] as $slug) {
                $d = vps_service_text_from_defaults($d, $slug, ['aboutTitle', 'aboutText1', 'aboutText2', 'article',
                    'receive', 'why', 'whoIntro', 'whoList', 'whoClosing']);
            }
            return $d;
        };
    }
    if ($id === 'jaap-speech-20261214') {
        /* The listen button's own text for each mantra (long words split, ः as ह); the mantra shown stays as it is */
        return static function (array $d): array {
            foreach (['mahamrityunjay-jaap', 'sundarkand-path', 'durga-saptashati-path', 'hanuman-chalisa-path', 'rudrabhishek',
                'vishnu-sahasranama-path', 'bhagavad-gita-path', 'gayatri-mantra-jaap', 'navarna-mantra-jaap', 'akhand-ramayana-path'] as $slug) {
                $d = vps_jaap_text_from_defaults($d, $slug, ['jaapMantraSpeech']);
            }
            return $d;
        };
    }
    if ($id === 'jaap-akhand-20261214') {
        /* The owner's Akhand Ramayana Path text, word for word; the mantra's source line (Gayatri)
           and other name (Navarna) come back at the end of their Meaning sections */
        return static function (array $d): array {
            $d = vps_jaap_text_from_defaults($d, 'akhand-ramayana-path', ['heroTitle', 'heroSubtitle', 'heroText',
                'jaapIntroHeading', 'jaapIntroText', 'jaapMantraTitle', 'jaapMantra', 'jaapMantraNote', 'jaapArticle',
                'jaapBenefitsTitle', 'jaapBenefitsIntro', 'jaapBenefits', 'jaapBenefitsNote', 'ctaText']);
            foreach (['gayatri-mantra-jaap', 'navarna-mantra-jaap'] as $slug) {
                $d = vps_jaap_text_from_defaults($d, $slug, ['jaapArticle']);
            }
            return $d;
        };
    }
    if ($id === 'purnima-banner-20261218') {
        /* Purnima: the owner's new banner (its moon grows full, see js/vrat-anim.js) */
        return static function (array $d): array {
            foreach ($d['vratPages']['items'] ?? [] as $i => $item) {
                if (is_array($item) && ($item['slug'] ?? '') === 'purnima') {
                    $d['vratPages']['items'][$i]['heroImage'] = 'assets/images/vrat/purnima-hero-1800x700.webp';
                    $d['vratPages']['items'][$i]['heroImageAlt'] = 'Moon over the river with a kalash, diya, lotus and a temple';
                }
            }
            return $d;
        };
    }
    if ($id === 'hanuman-chalisa-doha-20261217') {
        /* Hanuman Chalisa Path: the two "॥ दोहा ॥" labels taken out, at the owner's request */
        return static fn (array $d): array => vps_jaap_text_from_defaults($d, 'hanuman-chalisa-path', ['jaapMantra']);
    }
    if ($id === 'hanuman-chalisa-title-20261217') {
        /* Hanuman Chalisa Path: the box now holds the whole Chalisa, so its heading says so */
        return static fn (array $d): array => vps_jaap_text_from_defaults($d, 'hanuman-chalisa-path', ['jaapMantraTitle']);
    }
    if ($id === 'hanuman-chalisa-20261217') {
        /* Hanuman Chalisa Path: the whole Chalisa in the mantra box, as the owner gave it */
        return static fn (array $d): array => vps_jaap_text_from_defaults($d, 'hanuman-chalisa-path', ['jaapMantra', 'jaapMantraSpeech']);
    }
    if ($id === 'jaap-mantranote-20261214') {
        /* Owner's choice: no English explanation under the mantra on these three pages */
        return static function (array $d): array {
            foreach ($d['jaapServices']['items'] ?? [] as $i => $item) {
                if (is_array($item) && in_array($item['slug'] ?? '', ['bhagavad-gita-path', 'gayatri-mantra-jaap', 'navarna-mantra-jaap'], true)) {
                    $d['jaapServices']['items'][$i]['jaapMantraNote'] = '';
                }
            }
            return $d;
        };
    }
    if ($id === 'jaap-eight-20261214') {
        /* The owner's full text for eight Jaap & Paath pages, word for word from her documents */
        return static function (array $d): array {
            $text = ['heroTitle', 'heroSubtitle', 'heroText', 'jaapIntroHeading', 'jaapIntroText', 'jaapMantraTitle',
                'jaapMantra', 'jaapMantraNote', 'jaapArticle', 'jaapBenefitsTitle', 'jaapBenefitsIntro', 'jaapBenefits',
                'jaapBenefitsNote', 'ctaText'];
            foreach (['sundarkand-path', 'durga-saptashati-path', 'hanuman-chalisa-path', 'rudrabhishek',
                'vishnu-sahasranama-path'] as $slug) {
                $d = vps_jaap_text_from_defaults($d, $slug, array_merge($text, ['ctaTitle']));
            }
            foreach (['bhagavad-gita-path', 'gayatri-mantra-jaap', 'navarna-mantra-jaap'] as $slug) {
                $d = vps_jaap_text_from_defaults($d, $slug, $text);   // these keep their banner heading
            }
            return $d;
        };
    }
    if ($id === 'jaap-mahamrityunjay-20261213b') {
        /* Mahamrityunjaya Jaap: mantra source, word-by-word meaning, chant counts and mala, and one
           spelling ("Mahamrityunjaya") in the page's buttons, headings and SEO texts */
        return static function (array $d): array {
            $d = vps_jaap_text_from_defaults($d, 'mahamrityunjay-jaap', ['jaapIntroText', 'jaapArticle']);
            foreach ($d['jaapServices']['items'] ?? [] as $i => $item) {
                if (!is_array($item) || ($item['slug'] ?? '') !== 'mahamrityunjay-jaap') {
                    continue;
                }
                foreach (['name', 'heroButton', 'jaapOfferingsTitle', 'jaapOfferingsSubtitle', 'jaapBookingSubtitle',
                    'jaapFaqIntro', 'ctaButton', 'seoTitle', 'seoDescription'] as $k) {
                    if (is_string($item[$k] ?? null)) {
                        $d['jaapServices']['items'][$i][$k] = preg_replace('/\bMahamrityunjay\b/', 'Mahamrityunjaya', $item[$k]);
                    }
                }
            }
            return $d;
        };
    }
    if ($id === 'jaap-mahamrityunjay-20261213') {
        /* The owner's full Mahamrityunjaya Jaap text (meaning, vidhi, samagri …), word for word */
        return static function (array $d): array {
            return vps_jaap_text_from_defaults($d, 'mahamrityunjay-jaap', ['heroTitle', 'heroSubtitle', 'heroText',
                'jaapIntroHeading', 'jaapIntroText', 'jaapMantraTitle', 'jaapMantra', 'jaapArticle', 'jaapBenefitsTitle',
                'jaapBenefitsIntro', 'jaapBenefits', 'jaapBenefitsNote', 'ctaTitle', 'ctaText']);
        };
    }
    if ($id === 'contactbanner-20261211') {
        /* New Contact banner as WebP: the default banner path moves once to the new file
           (a banner the admin uploaded is left as it is). */
        return static function (array $d): array {
            if (($d['contactPage']['banner']['image'] ?? '') === 'assets/images/contact/banner.jpg') {
                $d['contactPage']['banner']['image'] = 'assets/images/contact/banner.webp';
            }
            return $d;
        };
    }
    if ($id === 'how-20261209') {
        /* New How It Works design: the page content is replaced once by content/how.default.json
           (the old sections, numbers, icons and sunset CTA no longer exist in the design). */
        return static function (array $d): array {
            $how = json_decode((string) file_get_contents(CONTENT_DIR . '/how.default.json'), true);
            if (is_array($how)) {
                $d['howPage'] = $how;
            }
            return $d;
        };
    }
    if ($id === 'tithi-20261129') {
        /* New Tithi & Utsav page: add it to the header menu right after Services (once; the admin
           can move, rename or hide it afterwards). */
        return static function (array $d): array {
            $nav = $d['site']['nav'] ?? null;
            if (!is_array($nav) || count($nav) >= 10) {
                return $d;
            }
            foreach ($nav as $item) {
                if (is_array($item) && preg_match('~^/?tithi-utsav(.html)?$~', (string) ($item['link'] ?? ''))) {
                    return $d;
                }
            }
            $at = count($nav);
            foreach ($nav as $i => $item) {
                if (is_array($item) && preg_match('~^/?services(.html)?$~', (string) ($item['link'] ?? ''))) {
                    $at = $i + 1;
                }
            }
            array_splice($nav, $at, 0, [['show' => true, 'label' => 'Tithi & Utsav', 'link' => 'tithi-utsav']]);
            $d['site']['nav'] = array_values($nav);
            return $d;
        };
    }
    if ($id === 'eventoff-20261125') {
        /* No event yet: the placeholder event is hidden from the booking form, the Event page
           is kept out of Google and the footer link is switched off. Admin can turn all back on. */
        return static function (array $d): array {
            $placeholder = false;
            foreach ($d['events'] ?? [] as $i => $ev) {
                if (is_array($ev) && strpos((string) ($ev['name'] ?? ''), '[') === 0) {
                    $d['events'][$i]['show'] = false;
                    $placeholder = true;
                }
            }
            if ($placeholder) {
                if (isset($d['seo']['pages']['event']) && is_array($d['seo']['pages']['event'])) {
                    $d['seo']['pages']['event']['index'] = false;
                }
                foreach ($d['site']['footerLinks'] ?? [] as $i => $l) {
                    if (is_array($l) && preg_match('~^/?event(.html)?(?|#|$)~', (string) ($l['link'] ?? ''))) {
                        $d['site']['footerLinks'][$i]['show'] = false;
                    }
                }
            }
            return $d;
        };
    }
    return null;
}

function vps_auto_publish(string $id): void
{
    $flag = CONTENT_DIR . '/.auto-publish-' . $id . '.json';
    if (is_file($flag) || !is_file(CONTENT_DIR . '/site.json')) {
        return;
    }
    $lock = @fopen($flag, 'x');   // only the first request does the work
    if ($lock === false) {
        return;
    }
    $result = ['started' => date('c')];
    try {
        require_once __DIR__ . '/polyfills.php';
        require_once __DIR__ . '/content.php';
        require_once __DIR__ . '/upload.php';
        require_once __DIR__ . '/svg-sanitizer.php';
        $data = ContentStore::load();
        $patch = vps_auto_publish_patch($id);
        if ($patch) {
            $data = $patch($data);
        }
        $saved = ContentStore::save($data);
        $result['ok'] = $saved['ok'];
        if (!$saved['ok']) {
            $result['errors'] = $saved['errors'];
        }
    } catch (Throwable $e) {
        $result['ok'] = false;
        $result['error'] = $e->getMessage();
    }
    fwrite($lock, (string) json_encode($result, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE));
    fclose($lock);
}
