<?php
/* =====================================================================
   FORM PROTECTION — spam checks used by forms/submit.php.
   The phone rule is the same as vpsPhoneError() in js/form-guard.js:
   keep the two in step.
   ===================================================================== */

declare(strict_types=1);

const VPS_PHONE_ERROR = 'This is a wrong number, please enter the right number.';
const VPS_LINK_WORDS = '/https?:|www\.|\.(com|net|org|ru|xyz|top|shop|site|online|info)\b/i';

/** '' when the phone number is written correctly, otherwise the error message */
function vps_phone_error(string $value): string
{
    $v = trim($value);
    // digit groups (one may be in brackets) with single spaces, dashes or dots between them; "+" only first
    if (!preg_match('/^\+?(?:\d+|\(\d+\))(?:[ .\-]?(?:\d+|\(\d+\)))*$/', $v)) {
        return VPS_PHONE_ERROR;
    }
    if (substr_count($v, '(') > 1) {
        return VPS_PHONE_ERROR;
    }
    $digits = preg_replace('/\D/', '', $v) ?? '';
    $count = strlen($digits);
    if ($count < 7 || $count > 20) {
        return VPS_PHONE_ERROR;
    }
    if (preg_match('/^(\d)\1+$/', $digits)) {                // 9999999999
        return VPS_PHONE_ERROR;
    }
    $up = $down = true;                                        // 1234567890, 9876543210
    for ($i = 1; $i < $count; $i++) {
        $step = ((int) $digits[$i] - (int) $digits[$i - 1] + 10) % 10;
        $up = $up && $step === 1;
        $down = $down && $step === 9;
    }
    if ($up || $down) {
        return VPS_PHONE_ERROR;
    }
    if (strpos($v, '+91') === 0 && !preg_match('/^91[1-9]\d{9}$/', $digits)) {
        return VPS_PHONE_ERROR;
    }
    return '';
}

/** The name needs at least two letters and no website addresses */
function vps_name_ok(string $name): bool
{
    return preg_match_all('/\p{L}/u', $name) >= 2 && !preg_match(VPS_LINK_WORDS, $name);
}

/** Number of links (http:// or www.) in a text */
function vps_link_count(string $text): int
{
    return (int) preg_match_all('/https?:\/\/|www\./i', $text);
}

/**
 * Rate limit per visitor IP: at least $gap seconds between two sends and at
 * most $perHour sends in an hour. Only a hash of the IP is stored, and only
 * the last hour is kept. Returns '' (allowed) or the error message. If the
 * storage cannot be used, real visitors are never blocked.
 */
function vps_rate_limit(string $ip, int $gap = 15, int $perHour = 5): string
{
    $base = is_dir('/var/lib/hindu.international/admin-data')
        ? '/var/lib/hindu.international/admin-data'
        : dirname(__DIR__) . '/admin/data';
    $file = $base . '/form-rate-limit.json';
    $key = hash('sha256', 'hindu.international|' . $ip);
    $now = time();

    $fh = @fopen($file, 'c+');
    if ($fh === false) {
        return '';
    }
    try {
        if (!flock($fh, LOCK_EX)) {
            return '';
        }
        $data = json_decode((string) stream_get_contents($fh), true);
        $data = is_array($data) ? $data : [];
        foreach ($data as $k => $times) {                    // keep only the last hour
            $times = array_values(array_filter((array) $times, static fn ($t) => is_int($t) && $t > $now - 3600));
            if ($times) {
                $data[$k] = $times;
            } else {
                unset($data[$k]);
            }
        }
        $mine = $data[$key] ?? [];
        if ($mine && $now - max($mine) < $gap) {
            return 'Please wait a few seconds before sending again.';
        }
        if (count($mine) >= $perHour) {
            return 'Too many enquiries from your connection. Please try again later.';
        }
        $mine[] = $now;
        $data[$key] = $mine;
        ftruncate($fh, 0);
        rewind($fh);
        fwrite($fh, (string) json_encode($data));
        fflush($fh);
        return '';
    } catch (Throwable $e) {
        error_log('[forms] rate limit skipped: ' . $e->getMessage());
        return '';
    } finally {
        flock($fh, LOCK_UN);
        fclose($fh);
    }
}
