<?php
// GET/POST /api/admin/branch-waiters — Manage branch and waiter options
require_admin();

if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    json_ok(get_branch_waiter_config());
}

$body = input();
$branches = $body['branches'] ?? null;

if (!is_array($branches)) {
    json_err('Branches payload is required.');
}

save_branch_waiter_config($branches);

json_ok(get_branch_waiter_config());
