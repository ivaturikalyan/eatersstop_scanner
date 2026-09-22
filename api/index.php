<?php
// ============================================================================
// EatersStop Scan — API Router
// All requests go through index.php via .htaccess rewrite.
// ============================================================================

require_once __DIR__ . '/config.php';

$uri = parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH);
$uri = rtrim($uri, '/');
$method = $_SERVER['REQUEST_METHOD'];

// Strip /api prefix if present
if (strpos($uri, '/api') === 0) {
    $uri = substr($uri, 4);
}

// ── Auth ────────────────────────────────────────────────────────────────────
if ($uri === '/auth/login' && $method === 'POST') {
    require __DIR__ . '/auth/login.php';
}
if ($uri === '/auth/logout' && $method === 'POST') {
    require __DIR__ . '/auth/logout.php';
}
if ($uri === '/auth/check' && $method === 'GET') {
    require __DIR__ . '/auth/check.php';
}
if ($uri === '/auth/profile' && ($method === 'GET' || $method === 'POST')) {
    require __DIR__ . '/auth/profile.php';
}

// ── Setup ───────────────────────────────────────────────────────────────────
if ($uri === '/setup/check' && $method === 'GET') {
    require __DIR__ . '/setup/check.php';
}
if ($uri === '/setup/create' && $method === 'POST') {
    require __DIR__ . '/setup/create.php';
}

// ── Customer flow (public, session-based by customer ID) ────────────────────
if ($uri === '/customers/create' && $method === 'POST') {
    require __DIR__ . '/customers/create.php';
}
if ($uri === '/customers/request-otp' && $method === 'POST') {
    require __DIR__ . '/customers/request_otp.php';
}
if ($uri === '/customers/options' && $method === 'GET') {
    require __DIR__ . '/customers/options.php';
}
if ($uri === '/customers/verify-otp' && $method === 'POST') {
    require __DIR__ . '/customers/verify_otp.php';
}
if ($uri === '/customers/follow' && $method === 'POST') {
    require __DIR__ . '/customers/follow.php';
}
if ($uri === '/customers/bill' && $method === 'POST') {
    require __DIR__ . '/customers/bill.php';
}
if ($uri === '/customers/status' && $method === 'GET') {
    require __DIR__ . '/customers/status.php';
}
if ($uri === '/customers/reward-settings' && $method === 'GET') {
    require __DIR__ . '/customers/reward_settings.php';
}
if ($uri === '/customers/diagnose-wa' && $method === 'GET') {
    require __DIR__ . '/customers/diagnose_wa.php';
}

// ── Admin ───────────────────────────────────────────────────────────────────
if ($uri === '/admin/customers' && $method === 'GET') {
    require __DIR__ . '/admin/customers.php';
}
if ($uri === '/admin/export-csv' && $method === 'GET') {
    require __DIR__ . '/admin/export-csv.php';
}
if ($uri === '/admin/redeem' && $method === 'POST') {
    require __DIR__ . '/admin/redeem.php';
}
if ($uri === '/admin/birthdays' && $method === 'GET') {
    require __DIR__ . '/admin/birthdays.php';
}
if ($uri === '/admin/top-referrals' && $method === 'GET') {
    require __DIR__ . '/admin/top-referrals.php';
}
if ($uri === '/admin/referral-reports' && $method === 'GET') {
    require __DIR__ . '/admin/referral-reports.php';
}
if ($uri === '/admin/branch-waiters' && ($method === 'GET' || $method === 'POST')) {
    require __DIR__ . '/admin/branch-waiters.php';
}
if ($uri === '/admin/reward-settings' && ($method === 'GET' || $method === 'POST')) {
    require __DIR__ . '/admin/reward-settings.php';
}
if ($uri === '/admin/financial-year-setting' && ($method === 'GET' || $method === 'POST')) {
    require __DIR__ . '/admin/financial-year-setting.php';
}
if ($uri === '/admin/stats' && $method === 'GET') {
    require __DIR__ . '/admin/stats.php';
}

// ── Root / Welcome ──────────────────────────────────────────────────────────
if ($uri === '' || $uri === '/') {
    json_ok([
        'app' => 'EatersStop API',
        'version' => '1.0.0',
        'status' => 'running',
        'timestamp' => date('Y-m-d H:i:s'),
        'endpoints' => [
            'setup' => '/setup/check',
            'auth' => '/auth/login',
            'customers' => '/customers/options',
            'admin' => '/admin/customers',
            'status' => '/status'
        ]
    ]);
}

// ── Status / Health Check ───────────────────────────────────────────────────
if ($uri === '/status') {
    require __DIR__ . '/status.php';
    exit;
}

// ── Fallback ────────────────────────────────────────────────────────────────
json_err('Not found', 404);
