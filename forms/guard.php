<?php
/* =====================================================================
   FORM GUARD — gives a form its security token and a new maths question.
   Called by js/form-guard.js when a form page loads and after each send.
   The answer stays in the server session; only the question is sent.
   Responds with JSON: { token: string, question: string }
   ===================================================================== */

declare(strict_types=1);
ini_set('display_errors', '0');

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store, max-age=0');
header('X-Content-Type-Options: nosniff');

session_start();

if (empty($_SESSION['vps_csrf']) || !is_string($_SESSION['vps_csrf'])) {
    $_SESSION['vps_csrf'] = bin2hex(random_bytes(32));
}

$a = random_int(1, 9);
$b = random_int(1, 9);
// A new question replaces the old one, so each question can be answered only once.
$_SESSION['vps_captcha'] = ['answer' => $a + $b, 'issued' => time()];

echo json_encode(['token' => $_SESSION['vps_csrf'], 'question' => "$a + $b = ?"]);
