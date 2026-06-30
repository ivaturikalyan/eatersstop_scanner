<?php
require_once __DIR__ . '/../config.php';
require_admin();

if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    json_ok([
        'financial_year_start_month' => get_financial_year_start_month(),
    ]);
}

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $body = input();
    $month = (int) ($body['financial_year_start_month'] ?? 4);
    $saved = save_financial_year_start_month($month);
    
    json_ok([
        'financial_year_start_month' => $saved,
    ]);
}

json_err('Method not allowed', 405);
