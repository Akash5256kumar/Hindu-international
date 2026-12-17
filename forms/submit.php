<?php
/* =====================================================================
   VIRTUAL PUNYA SNAN — form handler (service request + contact)
   Sends the submission by email (photo attached) and keeps a copy in the
   admin's private data folder (Admin → Inquiries, admin/includes/inquiries.php).
   Responds with JSON: { ok: bool, message?: string }
   ===================================================================== */

declare(strict_types=1);
// JSON endpoint: never print PHP warnings into the response (they are still logged)
ini_set('display_errors', '0');

header('Content-Type: application/json; charset=utf-8');
header('X-Content-Type-Options: nosniff');

try {
    $configPath = '/etc/hindu.international/forms.php';
    if (!is_file($configPath)) {
        $configPath = __DIR__ . '/config.php';
    }
    if (!is_file($configPath)) {
        throw new RuntimeException('Form configuration missing on server.');
    }
    require $configPath;
    require __DIR__ . '/../admin/includes/polyfills.php';
    require __DIR__ . '/protect.php';
} catch (Throwable $e) {
    http_response_code(500);
    echo json_encode(['ok' => false, 'message' => 'Form setup is incomplete. Please contact us directly by email.']);
    exit;
}

function respond(bool $ok, string $message = '', int $code = 200): void
{
    http_response_code($code);
    echo json_encode($ok ? ['ok' => true] : ['ok' => false, 'message' => $message]);
    exit;
}

/* Single-line text: strip control characters (prevents header injection). */
function clean_line(string $key, int $max = 200): string
{
    $v = isset($_POST[$key]) ? (string) $_POST[$key] : '';
    $v = preg_replace('/[\x00-\x1F\x7F]+/u', ' ', $v) ?? '';
    return mb_substr(trim($v), 0, $max);
}

/* Multi-line text: keep line breaks, drop other control characters. */
function clean_text(string $key, int $max = 3000): string
{
    $v = isset($_POST[$key]) ? (string) $_POST[$key] : '';
    $v = preg_replace('/[\x00-\x09\x0B\x0C\x0E-\x1F\x7F]+/u', '', $v) ?? '';
    return mb_substr(trim($v), 0, $max);
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    respond(false, 'Method not allowed.', 405);
}

/* ---------- Spam protection (forms/protect.php, forms/guard.php) ---------- */

// Size limit: all text fields together (the photograph is not counted).
$size = 0;
foreach ($_POST as $value) {
    $size += is_string($value) ? mb_strlen($value) : 12001;
}
if ($size > 12000) {
    respond(false, 'Your message is too long.', 413);
}

session_start();
$now = time();

// Security token given by forms/guard.php.
$token = isset($_POST['csrf_token']) ? (string) $_POST['csrf_token'] : '';
if ($token === '' || empty($_SESSION['vps_csrf']) || !hash_equals((string) $_SESSION['vps_csrf'], $token)) {
    respond(false, 'Refresh the page and try again.', 403);
}

// Honeypot: real visitors never fill this hidden field.
if (isset($_POST['website']) && trim((string) $_POST['website']) !== '') {
    respond(false, 'Your enquiry could not be sent.', 422);
}

// Maths question: answer kept only in the session, and each question works once.
$captcha = $_SESSION['vps_captcha'] ?? null;
unset($_SESSION['vps_captcha']);
$answer = isset($_POST['captcha']) ? trim((string) $_POST['captcha']) : '';
if (!is_array($captcha) || !preg_match('/^\d{1,2}$/', $answer) || (int) $answer !== (int) $captcha['answer']) {
    respond(false, 'Incorrect captcha answer', 422);
}

// Minimum time between getting the question and sending the form.
if ($now - (int) $captcha['issued'] < 3) {
    respond(false, 'Please take a moment to complete the form', 422);
}

// Simple per-visitor throttle.
if (isset($_SESSION['vps_last']) && ($now - (int) $_SESSION['vps_last']) < VPS_THROTTLE_SECONDS) {
    respond(false, 'Please wait a few seconds before sending again.', 429);
}

$type    = clean_line('form_type', 20);
$type    = in_array($type, ['request', 'donation', 'enquiry'], true) ? $type : 'contact';
$name    = clean_line('name', 120);
$email   = clean_line('email', 160);
$phone   = clean_line('phone', 40);
$event   = clean_line('event', 200);
$message = clean_text('message');

if ($name === '' || !filter_var($email, FILTER_VALIDATE_EMAIL)) {
    respond(false, 'Please enter your name and a valid email address.', 422);
}
if (!vps_name_ok($name)) {
    respond(false, 'Please enter your real name (letters only, no website links).', 422);
}
if ($type === 'contact' && $message === '') {
    respond(false, 'Please enter your message.', 422);
}
// Service page enquiry: the service's name comes with the form; the message is optional
if ($type === 'enquiry' && $event === '') {
    respond(false, 'Refresh the page and try again.', 422);
}
if (vps_link_count($message) > 2) {
    respond(false, 'Please remove the links from your message.', 422);
}
if (($type !== 'contact' || $phone !== '') && ($phoneError = vps_phone_error($phone)) !== '') {
    respond(false, $phoneError, 422);
}

/* Donation: amount + payment method (the payment itself happens via UPI / gateway) */
$amount = 0.0;
$methodLabels = ['upi' => 'UPI', 'card' => 'Card', 'netbanking' => 'Net Banking', 'wallet' => 'Wallet'];
$method = clean_line('method', 20);
if ($type === 'donation') {
    $rawAmount = str_replace([',', ' '], '', clean_line('amount', 20));
    if (!preg_match('/^\d+(\.\d{1,2})?$/', $rawAmount) || (float) $rawAmount < 1 || (float) $rawAmount > 10000000) {
        respond(false, 'Please enter a valid amount between ₹1 and ₹1,00,00,000.', 422);
    }
    $amount = (float) $rawAmount;
    if (!isset($methodLabels[$method])) {
        respond(false, 'Please choose a payment method.', 422);
    }
}

$attachment = null;
if ($type === 'request') {
    $file = $_FILES['photo'] ?? null;
    if (!$file || !is_array($file) || ($file['error'] ?? UPLOAD_ERR_NO_FILE) !== UPLOAD_ERR_OK) {
        respond(false, 'Please upload your photograph.', 422);
    }
    if ($file['size'] > VPS_MAX_BYTES) {
        respond(false, 'The photograph must be smaller than 5 MB.', 422);
    }
    // Detect the type from the image itself (works even without PHP's fileinfo extension)
    $image = @getimagesize($file['tmp_name']);
    $mime = is_array($image) ? ([IMAGETYPE_JPEG => 'image/jpeg', IMAGETYPE_PNG => 'image/png'][$image[2]] ?? '') : '';
    if (!isset(VPS_ALLOWED_TYPES[$mime])) {
        respond(false, 'Please upload a JPG or PNG image.', 422);
    }
    $safeName = preg_replace('/[^A-Za-z0-9]+/', '-', $name) ?: 'devotee';
    $attachment = [
        'name' => 'photo-' . strtolower(trim($safeName, '-')) . '.' . VPS_ALLOWED_TYPES[$mime],
        'mime' => $mime,
        'data' => (string) file_get_contents($file['tmp_name']),
    ];
}

// Per-IP limit (15 seconds apart, 5 per hour), counted only for otherwise valid sends.
$limitError = vps_rate_limit((string) ($_SERVER['REMOTE_ADDR'] ?? ''));
if ($limitError !== '') {
    respond(false, $limitError, 429);
}

/* ---------- Compose email ---------- */
$amountText = '₹' . number_format($amount, 2);
$subjects = [
    'request'  => 'New Virtual Punya Snan request — ' . $name,
    'donation' => 'New donation (' . $amountText . ', ' . ($methodLabels[$method] ?? '') . ') — ' . $name,
    'contact'  => 'New contact message — ' . $name,
    'enquiry'  => 'New enquiry: ' . $event . ' — ' . $name,
];
$intros = [
    'request'  => 'A new service request was submitted on the website.',
    'donation' => 'A donor submitted their details on the Donate page. Please confirm the payment was received'
        . ($method === 'upi' ? ' (UPI).' : ' and send them a secure payment link for ' . ($methodLabels[$method] ?? 'the chosen method') . '.'),
    'contact'  => 'A new message was sent from the contact form.',
    'enquiry'  => 'A new enquiry was sent from a service page.',
];
$subject = $subjects[$type];

$lines = [
    $intros[$type],
    '',
    'Name:    ' . $name,
    'Email:   ' . $email,
];
if ($type === 'donation') {
    $lines[] = 'Phone:   ' . $phone;
    $lines[] = 'Amount:  ' . $amountText;
    $lines[] = 'Method:  ' . $methodLabels[$method];
}
if ($type === 'contact' && $event !== '') {
    $lines[] = 'Service: ' . $event;
}
if ($type === 'enquiry') {
    $lines[] = 'Phone / WhatsApp: ' . $phone;
    $lines[] = 'Service: ' . $event;
}
if ($type === 'request') {
    $lines[] = 'Phone / WhatsApp: ' . $phone;
    $lines[] = 'Event:   ' . ($event !== '' ? $event : '(not selected)');
}
$lines[] = '';
$lines[] = 'Message:';
$lines[] = $message !== '' ? $message : '(none)';
$lines[] = '';
$lines[] = 'Submitted: ' . gmdate('Y-m-d H:i') . ' UTC';
$body = implode("\r\n", $lines);

$headers = [
    'From: ' . VPS_FROM_NAME . ' <' . VPS_FROM . '>',
    'Reply-To: ' . $email,
    'MIME-Version: 1.0',
];

if ($attachment) {
    $boundary = 'vps_' . bin2hex(random_bytes(12));
    $headers[] = 'Content-Type: multipart/mixed; boundary="' . $boundary . '"';
    $body = "--$boundary\r\n"
        . "Content-Type: text/plain; charset=UTF-8\r\n"
        . "Content-Transfer-Encoding: 8bit\r\n\r\n"
        . $body . "\r\n\r\n"
        . "--$boundary\r\n"
        . 'Content-Type: ' . $attachment['mime'] . '; name="' . $attachment['name'] . "\"\r\n"
        . "Content-Transfer-Encoding: base64\r\n"
        . 'Content-Disposition: attachment; filename="' . $attachment['name'] . "\"\r\n\r\n"
        . chunk_split(base64_encode($attachment['data'])) . "\r\n"
        . "--$boundary--";
} else {
    $headers[] = 'Content-Type: text/plain; charset=UTF-8';
    $headers[] = 'Content-Transfer-Encoding: 8bit';
}

/* Keep a copy for the admin panel (Admin → Inquiries) before emailing, so nothing is lost
   if the email does not arrive. A failure here never stops the form. */
$inquiryId = null;
try {
    require_once __DIR__ . '/../admin/includes/inquiries.php';
    $referer = (string) parse_url((string) ($_SERVER['HTTP_REFERER'] ?? ''), PHP_URL_PATH);
    $inquiryId = Inquiries::save([
        'type'    => $type,
        'name'    => $name,
        'email'   => $email,
        'phone'   => $phone,
        'event'   => $event,
        'message' => $message,
        'amount'  => $type === 'donation' ? $amountText : '',
        'method'  => $type === 'donation' ? ($methodLabels[$method] ?? '') : '',
        'page'    => mb_substr(preg_replace('/[^\w\-\/.]/', '', $referer) ?? '', 0, 120),
    ], $attachment ? ['ext' => VPS_ALLOWED_TYPES[$attachment['mime']], 'data' => $attachment['data']] : null);
} catch (Throwable $e) {
    error_log('[forms] inquiry not saved: ' . $e->getMessage());
}

$encodedSubject = '=?UTF-8?B?' . base64_encode($subject) . '?=';
$sent = mail(VPS_RECIPIENT, $encodedSubject, $body, implode("\r\n", $headers), '-f' . VPS_FROM);
if ($inquiryId !== null) {
    Inquiries::update($inquiryId, ['mailed' => $sent]);
}

if (!$sent) {
    respond(false, 'Sorry, we could not send this right now. Please try again in a few minutes, or email us.', 500);
}

$_SESSION['vps_last'] = $now;
respond(true);
