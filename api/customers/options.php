<?php
// GET /api/customers/options — Public branch and waiter options for the form
json_ok([
    'branches' => get_branch_waiter_config(),
]);
