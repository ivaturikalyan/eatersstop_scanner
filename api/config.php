<?php
// ============================================================================
// EatersStop Scan — PHP Config
// ============================================================================

// Fix for Apache stripping Authorization header
if (!isset($_SERVER['HTTP_AUTHORIZATION'])) {
    if (isset($_SERVER['REDIRECT_HTTP_AUTHORIZATION'])) {
        $_SERVER['HTTP_AUTHORIZATION'] = $_SERVER['REDIRECT_HTTP_AUTHORIZATION'];
    } elseif (function_exists('apache_request_headers')) {
        $requestHeaders = apache_request_headers();
        if (isset($requestHeaders['Authorization'])) {
            $_SERVER['HTTP_AUTHORIZATION'] = $requestHeaders['Authorization'];
        }
    }
}

// Load secrets (WhatsApp API token, etc.) if present. This file is git-ignored
// and uses putenv() to populate the environment before the defines below run.
// On production you can instead use cPanel/hPanel environment variables and
// skip creating secrets.php entirely.
$secrets = __DIR__ . '/secrets.php';
if (is_file($secrets)) {
    require_once $secrets;
}

define('DB_HOST', 'localhost');
define('DB_NAME', 'eatersstop');
define('DB_USER', 'root');
define('DB_PASS', '9948318650');

// ─────────────────────────────────────────────────────────────────────────────
// WhatsApp Business Cloud API credentials (Meta Graph API)
// Get these from https://developers.facebook.com → your WhatsApp app.
// These can also be provided via real environment variables (.env / cPanel),
// which will take precedence over the values below.
// ─────────────────────────────────────────────────────────────────────────────
define('WA_BUSINESS_ID',  getenv('WA_BUSINESS_ID')  ?: '');
define('WA_PHONE_NUMBER_ID', getenv('WA_PHONE_NUMBER_ID') ?: '');
define('WA_ACCESS_TOKEN',  getenv('WA_ACCESS_TOKEN')  ?: '');
define('WA_API_VERSION',   getenv('WA_API_VERSION')   ?: 'v20.0');
// Default country code used to normalize local numbers (no "+"). 91 = India.
define('WA_DEFAULT_COUNTRY_CODE', getenv('WA_DEFAULT_COUNTRY_CODE') ?: '91');
// Approved template name + language. Leave empty to send a plain text message.
// Recommended template body: "Your EatersStop code is {{1}}. Valid for 5 minutes."
define('WA_OTP_TEMPLATE_NAME', getenv('WA_OTP_TEMPLATE_NAME') ?: 'eatersstop_otp');
define('WA_OTP_TEMPLATE_LANG', getenv('WA_OTP_TEMPLATE_LANG') ?: 'en_US');

// OTP delivery provider:
//   "mock"     → code returned in the API response for display (dev only)
//   "whatsapp" → code sent via WhatsApp Business Cloud API
define('OTP_PROVIDER', getenv('OTP_PROVIDER') ?: 'whatsapp');

// Prevent script timeout on shared hosting
@set_time_limit(25);
ini_set('max_execution_time', '25');

// Start session
if (session_status() === PHP_SESSION_NONE) {
    session_start();
}

// CORS
$origin = $_SERVER['HTTP_ORIGIN'] ?? '';
$allowed = [
  'https://eatersstopdemo.netlify.app',
  'https://creativecodex.tech',
  'https://eatersstop.in',
  'https://www.eatersstop.in',
  'http://localhost:5173',
  'http://localhost:3000',
];
if (in_array($origin, $allowed)) {
  header('Access-Control-Allow-Origin: ' . $origin);
}
header('Access-Control-Allow-Methods: GET, POST, PUT, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization');
header('Content-Type: application/json; charset=utf-8');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
  http_response_code(204);
  exit;
}

// Catch fatal errors so the server always returns JSON, never a blank page
register_shutdown_function(function () {
  $error = error_get_last();
  if ($error && in_array($error['type'], [E_ERROR, E_PARSE, E_CORE_ERROR, E_COMPILE_ERROR])) {
    http_response_code(500);
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode(['ok' => false, 'error' => 'Server error: ' . ($error['message'] ?? 'unknown')]);
    exit;
  }
});

// Catch uncaught exceptions → always return JSON
set_exception_handler(function (Throwable $e) {
  http_response_code(500);
  header('Content-Type: application/json; charset=utf-8');
  echo json_encode(['ok' => false, 'error' => 'Server error: ' . $e->getMessage()]);
  exit;
});

// Catch non-fatal errors too
set_error_handler(function (int $errno, string $errstr) {
  http_response_code(500);
  header('Content-Type: application/json; charset=utf-8');
  echo json_encode(['ok' => false, 'error' => 'PHP error: ' . $errstr]);
  exit;
});

// Database connection (NO sessions — token-based auth)
function db(): PDO {
    static $pdo = null;
    if ($pdo === null) {
        $dsn = 'mysql:host=' . DB_HOST . ';dbname=' . DB_NAME . ';charset=utf8mb4';
        $pdo = new PDO($dsn, DB_USER, DB_PASS, [
            PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        ]);
    }
    return $pdo;
}

// JSON response helpers
function json_ok($data = null, int $code = 200) {
    http_response_code($code);
    echo json_encode(['ok' => true, 'data' => $data]);
    exit;
}

function json_err(string $message, int $code = 400) {
    http_response_code($code);
    echo json_encode(['ok' => false, 'error' => $message]);
    exit;
}

// Token-based admin auth (no PHP sessions)
function require_admin(): void {
    $header = $_SERVER['HTTP_AUTHORIZATION'] ?? '';
    if (strpos($header, 'Bearer ') !== 0) {
        json_err('Unauthorized', 401);
    }
    $token = substr($header, 7);

    $stmt = db()->prepare('SELECT id, email FROM admins WHERE auth_token = ? AND token_expires_at > NOW()');
    $stmt->execute([$token]);
    $admin = $stmt->fetch();
    if (!$admin) {
        json_err('Unauthorized', 401);
    }
    // Make admin available
    $_REQUEST['_admin_id'] = $admin['id'];
}

function generate_token(): string {
    return bin2hex(random_bytes(32));
}

// Read JSON body
function input(): array {
    $raw = file_get_contents('php://input');
    if (!$raw) {
        return [];
    }
    $decoded = json_decode($raw, true);
    return is_array($decoded) ? $decoded : [];
}


function default_branch_waiter_config(): array {
    return [
        ['name' => 'Eaters Stop Restaurant 4th Town', 'waiters' => []],
        ['name' => 'Eaters Stop Restaurant Kakani Nagar', 'waiters' => []],
        ['name' => 'Eaters Stop Gajuwaka', 'waiters' => []],
        ['name' => 'Eaters Stop CMR Central, Gajuwaka', 'waiters' => []],
        ['name' => 'Eaters Stop Isukathota', 'waiters' => []],
        ['name' => 'Eaters Stop Madhurawada', 'waiters' => []],
        ['name' => 'Eaters Stop CMR Central, Maddilapalem', 'waiters' => []],
    ];
}

function sanitize_branch_waiter_config($value): array {
    if (!is_array($value)) {
        return default_branch_waiter_config();
    }

    $seenBranches = [];
    $branches = [];

    foreach ($value as $entry) {
        if (!is_array($entry)) {
            continue;
        }

        $name = trim((string) ($entry['name'] ?? ''));
        if ($name === '') {
            continue;
        }

        $branchKey = strtolower($name);
        if (isset($seenBranches[$branchKey])) {
            continue;
        }
        $seenBranches[$branchKey] = true;

        $waiters = [];
        $seenWaiters = [];
        foreach (($entry['waiters'] ?? []) as $waiter) {
            $waiterName = trim((string) $waiter);
            if ($waiterName === '') {
                continue;
            }
            $waiterKey = strtolower($waiterName);
            if (isset($seenWaiters[$waiterKey])) {
                continue;
            }
            $seenWaiters[$waiterKey] = true;
            $waiters[] = $waiterName;
        }

        $branches[] = [
            'name' => $name,
            'waiters' => $waiters,
        ];
    }

    return $branches ?: default_branch_waiter_config();
}

function get_branch_waiter_config(): array {
    $stmt = db()->prepare("SELECT `value` FROM system_settings WHERE `key` = 'branch_waiters'");
    $stmt->execute();
    $row = $stmt->fetch();

    if (!$row) {
        return default_branch_waiter_config();
    }

    $decoded = json_decode($row['value'], true);
    return sanitize_branch_waiter_config($decoded);
}

function save_branch_waiter_config(array $config): void {
    $sanitized = sanitize_branch_waiter_config($config);
    $json = json_encode($sanitized, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);

    $stmt = db()->prepare(
        "INSERT INTO system_settings (`key`, `value`) VALUES ('branch_waiters', ?) ON DUPLICATE KEY UPDATE `value` = VALUES(`value`)"
    );
    $stmt->execute([$json]);
}

function default_reward_settings(): array {
    return [
        'first_cycle_discount_percent' => 10,
        'loyalty_reward_percent' => 10,
        'loyalty_stamps_required' => 5,
    ];
}

function sanitize_reward_settings($value): array {
    $defaults = default_reward_settings();
    if (!is_array($value)) {
        return $defaults;
    }

    $firstCycle = (int) ($value['first_cycle_discount_percent'] ?? $defaults['first_cycle_discount_percent']);
    $loyalty = (int) ($value['loyalty_reward_percent'] ?? $defaults['loyalty_reward_percent']);
    $stamps = (int) ($value['loyalty_stamps_required'] ?? $defaults['loyalty_stamps_required']);

    return [
        'first_cycle_discount_percent' => min(100, max(1, $firstCycle)),
        'loyalty_reward_percent' => min(100, max(1, $loyalty)),
        'loyalty_stamps_required' => min(20, max(1, $stamps)),
    ];
}

function get_reward_settings(): array {
    $stmt = db()->prepare("SELECT `value` FROM system_settings WHERE `key` = 'reward_settings'");
    $stmt->execute();
    $row = $stmt->fetch();

    if (!$row) {
        return default_reward_settings();
    }

    $decoded = json_decode($row['value'], true);
    return sanitize_reward_settings($decoded);
}

function save_reward_settings(array $settings): array {
    $sanitized = sanitize_reward_settings($settings);
    $json = json_encode($sanitized, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);

    $stmt = db()->prepare(
        "INSERT INTO system_settings (`key`, `value`) VALUES ('reward_settings', ?) ON DUPLICATE KEY UPDATE `value` = VALUES(`value`)"
    );
    $stmt->execute([$json]);

    return $sanitized;
}

function get_financial_year_start_month(): int {
    $stmt = db()->prepare("SELECT `value` FROM system_settings WHERE `key` = 'financial_year_start_month'");
    $stmt->execute();
    $row = $stmt->fetch();

    if (!$row) {
        return 4; // Default to April
    }

    $month = (int) $row['value'];
    return min(12, max(1, $month));
}

function save_financial_year_start_month(int $month): int {
    $month = min(12, max(1, $month));
    $stmt = db()->prepare(
        "INSERT INTO system_settings (`key`, `value`) VALUES ('financial_year_start_month', ?) ON DUPLICATE KEY UPDATE `value` = VALUES(`value`)"
    );
    $stmt->execute([(string) $month]);
    return $month;
}

function get_current_financial_year(): string {
    $startMonth = get_financial_year_start_month();
    $currentMonth = (int) date('n');
    $currentYear = (int) date('Y');

    if ($currentMonth >= $startMonth) {
        // We are currently in the starting year of the financial year
        $fyStart = $currentYear;
        $fyEnd = $currentYear + 1;
    } else {
        // We are in the ending year of the financial year
        $fyStart = $currentYear - 1;
        $fyEnd = $currentYear;
    }

    return sprintf('%04d-%04d', $fyStart, $fyEnd);
}

// ============================================================================
// OTP delivery
// ============================================================================

/**
 * Send an OTP code to a phone number using the configured provider.
 *
 * @param string $phone  Raw phone digits (digits only, may or may not start
 *                       with the country code).
 * @param string $code   The 6-digit OTP code.
 *
 * @return array{ ok: bool, channel: string, preview: ?string, error: ?string }
 *   - ok=true, preview=<code>        → provider is "mock"; show on screen.
 *   - ok=true, preview=null          → code sent to the phone for real.
 *   - ok=false, error=<message>      → delivery failed.
 */
function send_otp(string $phone, string $code): array {
    $provider = defined('OTP_PROVIDER') ? OTP_PROVIDER : 'mock';

    if ($provider === 'mock') {
        return ['ok' => true, 'channel' => 'Dev preview', 'preview' => $code];
    }

    if ($provider === 'whatsapp') {
        $normalized = wa_normalize_phone($phone);
        if (!$normalized) {
            return ['ok' => false, 'channel' => 'WhatsApp', 'preview' => null,
                    'error' => 'Invalid phone number.'];
        }
        $result = wa_send_otp($normalized, $code);
        return [
            'ok'      => $result['ok'],
            'channel' => 'WhatsApp',
            'preview' => null, // never expose the real code
            'error'   => $result['error'] ?? null,
        ];
    }

    return ['ok' => false, 'channel' => $provider, 'preview' => null,
            'error' => "Unknown OTP provider '$provider'."];
}

// ============================================================================
// WhatsApp Business Cloud API (Meta Graph API)
// ============================================================================

/**
 * Normalize a raw phone number to E.164 format (no "+") suitable for the
 * WhatsApp API. If the number doesn't already start with a country code, the
 * default country code is prepended.
 */
function wa_normalize_phone(string $raw): ?string {
    $digits = preg_replace('/\D/', '', $raw);
    if ($digits === '' ) {
        return null;
    }

    // Strip a single leading "00" (international prefix) if present.
    if (substr($digits, 0, 2) === '00') {
        $digits = substr($digits, 2);
    }

    // If it's a local number (length typical for a national number, e.g. 10
    // digits in India), prepend the default country code.
    $cc = (string) (defined('WA_DEFAULT_COUNTRY_CODE') ? WA_DEFAULT_COUNTRY_CODE : '');
    if ($cc !== '' && substr($digits, 0, strlen($cc)) !== $cc && strlen($digits) <= 10) {
        $digits = $cc . $digits;
    }

    if (strlen($digits) < 8 || strlen($digits) > 15) {
        return null; // E.164 range
    }
    return $digits;
}

/**
 * Send an OTP via the WhatsApp Cloud API.
 * Uses the approved template if configured, otherwise falls back to a plain
 * text message.
 *
 * @return array{ ok: bool, error: ?string }
 */
function wa_send_otp(string $phoneE164, string $code): array {
    // Validate config is present.
    if (!WA_PHONE_NUMBER_ID || !WA_ACCESS_TOKEN) {
        return ['ok' => false,
                'error' => 'WhatsApp API not configured (phone_number_id / access_token missing).'];
    }

    $url = sprintf(
        'https://graph.facebook.com/%s/%s/messages',
        WA_API_VERSION,
        WA_PHONE_NUMBER_ID
    );

    // Prefer an approved authentication template if one is configured.
    $template = defined('WA_OTP_TEMPLATE_NAME') && WA_OTP_TEMPLATE_NAME
        ? WA_OTP_TEMPLATE_NAME : '';
    $lang = defined('WA_OTP_TEMPLATE_LANG') && WA_OTP_TEMPLATE_LANG
        ? WA_OTP_TEMPLATE_LANG : 'en_US';

    if ($template) {
        // AUTHENTICATION OTP template. The template body has a single {{1}}
        // placeholder (the code) and a "Copy code" URL button whose URL also
        // contains {{1}}. We pass the code as BOTH the body parameter (index 0)
        // and the button parameter (index 0) so the button prefills correctly.
        $payload = [
            'messaging_product' => 'whatsapp',
            'to'                => $phoneE164,
            'type'              => 'template',
            'template'          => [
                'name'     => $template,
                'language' => ['code' => $lang],
                'components' => [
                    [
                        'type'       => 'body',
                        'parameters' => [
                            ['type' => 'text', 'text' => $code],
                        ],
                    ],
                    [
                        'type'       => 'button',
                        'sub_type'   => 'url',
                        'index'      => 0,
                        'parameters' => [
                            ['type' => 'text', 'text' => $code],
                        ],
                    ],
                ],
            ],
        ];
    } else {
        // Plain text fallback (only works inside the 24h customer service window).
        $payload = [
            'messaging_product' => 'whatsapp',
            'to'                => $phoneE164,
            'type'              => 'text',
            'text'              => [
                'preview_url' => false,
                'body'        => "Your EatersStop verification code is $code. It expires in 5 minutes.",
            ],
        ];
    }

    $ch = curl_init($url);
    curl_setopt_array($ch, [
        CURLOPT_POST           => true,
        CURLOPT_POSTFIELDS     => json_encode($payload),
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_HTTPHEADER     => [
            'Authorization: Bearer ' . WA_ACCESS_TOKEN,
            'Content-Type: application/json',
        ],
        CURLOPT_TIMEOUT        => 10,
        CURLOPT_CONNECTTIMEOUT => 5,
    ]);
    $rawResponse = curl_exec($ch);
    $httpCode    = (int) curl_getinfo($ch, CURLINFO_HTTP_CODE);
    $curlError   = curl_error($ch);
    curl_close($ch);

    if ($rawResponse === false) {
        return ['ok' => false, 'error' => 'WhatsApp request failed: ' . $curlError];
    }
    if ($httpCode < 200 || $httpCode >= 300) {
        // Surface Meta's error message if present.
        $decoded = json_decode($rawResponse, true);
        $msg = $decoded['error']['message'] ?? ('HTTP ' . $httpCode);
        return ['ok' => false, 'error' => $msg];
    }

    return ['ok' => true, 'error' => null];
}
