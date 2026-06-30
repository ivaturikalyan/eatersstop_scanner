<?php
// ============================================================================
// GET /api/customers/diagnose-wa — WhatsApp connectivity diagnostics.
//
// Shows whether your credentials are loaded and what the WhatsApp API returns
// for a test send. This is an OPERATOR-ONLY tool — restrict or delete it once
// your integration is live. The phone number to test against is passed as
// ?to=919876543210 (E.164, no "+").
// ============================================================================
header('Content-Type: text/plain; charset=utf-8');

$to = preg_replace('/\D/', '', $_GET['to'] ?? '');
$to = $to !== '' ? $to : '919876543210';

$out = [];
$out[] = '===== WhatsApp API diagnostics =====';
$out[] = 'Time: ' . date('c');
$out[] = '';
$out[] = 'Config (from secrets.php / env):';
$out[] = '  OTP_PROVIDER         : ' . (defined('OTP_PROVIDER') ? OTP_PROVIDER : '(undefined)');
$out[] = '  WA_API_VERSION       : ' . (defined('WA_API_VERSION') ? WA_API_VERSION : '(undefined)');
$out[] = '  WA_BUSINESS_ID       : ' . (WA_BUSINESS_ID ? WA_BUSINESS_ID : '(empty)');
$out[] = '  WA_PHONE_NUMBER_ID   : ' . (WA_PHONE_NUMBER_ID ? WA_PHONE_NUMBER_ID : '(empty)');
$out[] = '  WA_ACCESS_TOKEN      : ' . (WA_ACCESS_TOKEN ? 'SET (' . strlen(WA_ACCESS_TOKEN) . ' chars)' : '(empty)');
$out[] = '  WA_OTP_TEMPLATE_NAME : ' . (defined('WA_OTP_TEMPLATE_NAME') ? WA_OTP_TEMPLATE_NAME : '(undefined)');
$out[] = '  curl extension       : ' . (function_exists('curl_init') ? 'OK' : 'MISSING');
$out[] = '';
$out[] = 'Test recipient: ' . $to;
$out[] = '';

// 1) Token validity
$out[] = '----- 1) Token validity (debug_token) -----';
$debug = @file_get_contents(
    'https://graph.facebook.com/' . WA_API_VERSION . '/debug_token'
    . '?input_token=' . urlencode(WA_ACCESS_TOKEN)
    . '&access_token=' . urlencode(WA_ACCESS_TOKEN)
);
if ($debug === false) {
    $out[] = 'Request failed (allow_url_fopen off or network).';
} else {
    $d = json_decode($debug, true);
    if (!empty($d['data'])) {
        $out[] = 'valid     : ' . ($d['data']['is_valid'] ? 'YES' : 'NO');
        $out[] = 'type      : ' . ($d['data']['type'] ?? '?');
        $out[] = 'app_id    : ' . ($d['data']['app_id'] ?? '?');
        $out[] = 'expires   : ' . ($d['data']['expires_at'] ? date('c', $d['data']['expires_at']) : 'never');
        $out[] = 'scopes    : ' . implode(', ', $d['data']['scopes'] ?? []);
    } else {
        $out[] = 'Error: ' . ($d['error']['message'] ?? $debug);
    }
}
$out[] = '';

// 2) Businesses accessible by this token
$out[] = '----- 2) Businesses accessible by this token -----';
$biz = @file_get_contents(
    'https://graph.facebook.com/' . WA_API_VERSION . '/me/businesses?fields=id,name'
    . '&access_token=' . urlencode(WA_ACCESS_TOKEN)
);
if ($biz === false) {
    $out[] = 'Request failed.';
} else {
    $b = json_decode($biz, true);
    if (!empty($b['data'])) {
        foreach ($b['data'] as $row) {
            $out[] = '  - ' . $row['id'] . ' : ' . ($row['name'] ?? '');
        }
        if (count($b['data']) === 0) {
            $out[] = '  (none — token is NOT assigned to any business)';
        }
    } else {
        $out[] = 'Error / empty: ' . ($b['error']['message'] ?? $biz);
    }
}
$out[] = '';

// 3) Direct test send using the OTP template (this is what actually matters).
//    Plain-text sends require the 24h customer service window and aren't used
//    by the real flow, so we test the approved AUTHENTICATION template instead.
$out[] = '----- 3) Test send (OTP template) -----';
$testCode = str_pad((string) random_int(0, 999999), 6, '0', STR_PAD_LEFT);
$templateName = defined('WA_OTP_TEMPLATE_NAME') && WA_OTP_TEMPLATE_NAME
    ? WA_OTP_TEMPLATE_NAME : '';
$templateLang = defined('WA_OTP_TEMPLATE_LANG') && WA_OTP_TEMPLATE_LANG
    ? WA_OTP_TEMPLATE_LANG : 'en_US';

if (!$templateName) {
    $out[] = 'No WA_OTP_TEMPLATE_NAME configured — skipping template send.';
} else {
    $tplPayload = [
        'messaging_product' => 'whatsapp',
        'to'                => $to,
        'type'              => 'template',
        'template'          => [
            'name'       => $templateName,
            'language'   => ['code' => $templateLang],
            'components' => [
                [
                    'type'       => 'body',
                    'parameters' => [['type' => 'text', 'text' => $testCode]],
                ],
            ],
        ],
    ];
    $ch = curl_init('https://graph.facebook.com/' . WA_API_VERSION . '/' . WA_PHONE_NUMBER_ID . '/messages');
    curl_setopt_array($ch, [
        CURLOPT_POST           => true,
        CURLOPT_POSTFIELDS     => json_encode($tplPayload),
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_HTTPHEADER     => [
            'Authorization: Bearer ' . WA_ACCESS_TOKEN,
            'Content-Type: application/json',
        ],
        CURLOPT_TIMEOUT        => 15,
    ]);
    $resp  = curl_exec($ch);
    $code  = curl_getinfo($ch, CURLINFO_HTTP_CODE);
    $err   = curl_error($ch);
    curl_close($ch);
    $out[] = 'HTTP status : ' . $code;
    $out[] = 'Test code   : ' . $testCode;
    if ($err) $out[] = 'curl error  : ' . $err;
    $out[] = 'Response    : ' . ($resp ?: '(empty)');
}
$out[] = '';
$out[] = '===== end =====';

echo implode("\n", $out);