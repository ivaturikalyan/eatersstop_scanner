-- ============================================================================
-- EatersStop Scan — MySQL schema
-- Run this in phpMyAdmin or MySQL CLI on your Hostinger account.
-- ============================================================================

CREATE TABLE IF NOT EXISTS customers (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,

  name VARCHAR(255) DEFAULT NULL,
  phone_number VARCHAR(20) NOT NULL,
  instagram_id VARCHAR(100) DEFAULT NULL,
  dob_anniversary DATE DEFAULT NULL,
  event_type VARCHAR(50) DEFAULT NULL,
  address TEXT DEFAULT NULL,
  referred_by VARCHAR(255) DEFAULT NULL,
  branch VARCHAR(255) DEFAULT NULL,

  -- OTP
  otp_code VARCHAR(10) DEFAULT NULL,
  otp_expires_at DATETIME DEFAULT NULL,
  otp_verified TINYINT(1) DEFAULT 0,

  -- Follow
  followed_instagram TINYINT(1) DEFAULT 0,
  followed_facebook TINYINT(1) DEFAULT 0,

  -- Discount lifecycle
  initial_bill_number VARCHAR(50) DEFAULT NULL,
  initial_bill_amount DECIMAL(10,2) DEFAULT NULL,
  initial_bill_fy VARCHAR(20) DEFAULT NULL,
  discount_eligible TINYINT(1) DEFAULT 0,
  redemption_bill_number VARCHAR(50) DEFAULT NULL,
  redemption_bill_fy VARCHAR(20) DEFAULT NULL,
  discount_used TINYINT(1) DEFAULT 0,
  loyalty_stamps INT UNSIGNED DEFAULT 0,
  loyalty_reward_available TINYINT(1) DEFAULT 0,
  loyalty_rewards_redeemed INT UNSIGNED DEFAULT 0,
  loyalty_last_bill_number VARCHAR(50) DEFAULT NULL,
  loyalty_last_bill_at DATETIME DEFAULT NULL,
  loyalty_last_reward_bill_number VARCHAR(50) DEFAULT NULL,
  loyalty_last_reward_at DATETIME DEFAULT NULL,
  approved_at DATETIME DEFAULT NULL,
  approved_by INT UNSIGNED DEFAULT NULL,

  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

  status ENUM('pending_otp','otp_verified','followed','eligible','used') DEFAULT 'pending_otp',

  INDEX idx_phone (phone_number),
  INDEX idx_discount (discount_eligible, discount_used),
  INDEX idx_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ----------------------------------------------------------------------------
-- Existing database migrations
-- ----------------------------------------------------------------------------
SET @add_name_column = (
  SELECT IF(
    EXISTS (
      SELECT 1
      FROM information_schema.COLUMNS
      WHERE TABLE_SCHEMA = DATABASE()
        AND TABLE_NAME = 'customers'
        AND COLUMN_NAME = 'name'
    ),
    'SELECT 1',
    'ALTER TABLE customers ADD COLUMN name VARCHAR(255) DEFAULT NULL AFTER id'
  )
);
PREPARE stmt FROM @add_name_column;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

SET @add_loyalty_stamps_column = (
  SELECT IF(
    EXISTS (
      SELECT 1
      FROM information_schema.COLUMNS
      WHERE TABLE_SCHEMA = DATABASE()
        AND TABLE_NAME = 'customers'
        AND COLUMN_NAME = 'loyalty_stamps'
    ),
    'SELECT 1',
    'ALTER TABLE customers ADD COLUMN loyalty_stamps INT UNSIGNED DEFAULT 0 AFTER discount_used'
  )
);
PREPARE stmt FROM @add_loyalty_stamps_column;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

SET @add_loyalty_reward_available_column = (
  SELECT IF(
    EXISTS (
      SELECT 1
      FROM information_schema.COLUMNS
      WHERE TABLE_SCHEMA = DATABASE()
        AND TABLE_NAME = 'customers'
        AND COLUMN_NAME = 'loyalty_reward_available'
    ),
    'SELECT 1',
    'ALTER TABLE customers ADD COLUMN loyalty_reward_available TINYINT(1) DEFAULT 0 AFTER loyalty_stamps'
  )
);
PREPARE stmt FROM @add_loyalty_reward_available_column;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

SET @add_loyalty_rewards_redeemed_column = (
  SELECT IF(
    EXISTS (
      SELECT 1
      FROM information_schema.COLUMNS
      WHERE TABLE_SCHEMA = DATABASE()
        AND TABLE_NAME = 'customers'
        AND COLUMN_NAME = 'loyalty_rewards_redeemed'
    ),
    'SELECT 1',
    'ALTER TABLE customers ADD COLUMN loyalty_rewards_redeemed INT UNSIGNED DEFAULT 0 AFTER loyalty_reward_available'
  )
);
PREPARE stmt FROM @add_loyalty_rewards_redeemed_column;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

SET @add_loyalty_last_bill_number_column = (
  SELECT IF(
    EXISTS (
      SELECT 1
      FROM information_schema.COLUMNS
      WHERE TABLE_SCHEMA = DATABASE()
        AND TABLE_NAME = 'customers'
        AND COLUMN_NAME = 'loyalty_last_bill_number'
    ),
    'SELECT 1',
    'ALTER TABLE customers ADD COLUMN loyalty_last_bill_number VARCHAR(50) DEFAULT NULL AFTER loyalty_rewards_redeemed'
  )
);
PREPARE stmt FROM @add_loyalty_last_bill_number_column;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

SET @add_loyalty_last_bill_at_column = (
  SELECT IF(
    EXISTS (
      SELECT 1
      FROM information_schema.COLUMNS
      WHERE TABLE_SCHEMA = DATABASE()
        AND TABLE_NAME = 'customers'
        AND COLUMN_NAME = 'loyalty_last_bill_at'
    ),
    'SELECT 1',
    'ALTER TABLE customers ADD COLUMN loyalty_last_bill_at DATETIME DEFAULT NULL AFTER loyalty_last_bill_number'
  )
);
PREPARE stmt FROM @add_loyalty_last_bill_at_column;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

SET @add_loyalty_last_reward_bill_number_column = (
  SELECT IF(
    EXISTS (
      SELECT 1
      FROM information_schema.COLUMNS
      WHERE TABLE_SCHEMA = DATABASE()
        AND TABLE_NAME = 'customers'
        AND COLUMN_NAME = 'loyalty_last_reward_bill_number'
    ),
    'SELECT 1',
    'ALTER TABLE customers ADD COLUMN loyalty_last_reward_bill_number VARCHAR(50) DEFAULT NULL AFTER loyalty_last_bill_at'
  )
);
PREPARE stmt FROM @add_loyalty_last_reward_bill_number_column;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

SET @add_loyalty_last_reward_at_column = (
  SELECT IF(
    EXISTS (
      SELECT 1
      FROM information_schema.COLUMNS
      WHERE TABLE_SCHEMA = DATABASE()
        AND TABLE_NAME = 'customers'
        AND COLUMN_NAME = 'loyalty_last_reward_at'
    ),
    'SELECT 1',
    'ALTER TABLE customers ADD COLUMN loyalty_last_reward_at DATETIME DEFAULT NULL AFTER loyalty_last_reward_bill_number'
  )
);
PREPARE stmt FROM @add_loyalty_last_reward_at_column;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

SET @add_branch_column = (
  SELECT IF(
    EXISTS (
      SELECT 1
      FROM information_schema.COLUMNS
      WHERE TABLE_SCHEMA = DATABASE()
        AND TABLE_NAME = 'customers'
        AND COLUMN_NAME = 'branch'
    ),
    'SELECT 1',
    'ALTER TABLE customers ADD COLUMN branch VARCHAR(255) DEFAULT NULL AFTER referred_by'
  )
);
PREPARE stmt FROM @add_branch_column;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- ----------------------------------------------------------------------------
-- Admin users
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS admins (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  email VARCHAR(255) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  auth_token VARCHAR(64) DEFAULT NULL,
  token_expires_at DATETIME DEFAULT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_auth_token (auth_token)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ----------------------------------------------------------------------------
-- Loyalty events (post-first-cycle stamp program)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS customer_loyalty_events (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  customer_id INT UNSIGNED NOT NULL,
  bill_number VARCHAR(50) NOT NULL,
  bill_amount DECIMAL(10,2) DEFAULT NULL,
  financial_year VARCHAR(20) NOT NULL,
  event_type ENUM('stamp','reward_redemption') NOT NULL,
  cycle_number INT UNSIGNED NOT NULL DEFAULT 1,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uniq_loyalty_bill_number_fy (bill_number, financial_year),
  KEY idx_loyalty_customer (customer_id),
  KEY idx_loyalty_customer_cycle (customer_id, cycle_number),
  CONSTRAINT fk_loyalty_customer
    FOREIGN KEY (customer_id) REFERENCES customers(id)
    ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ----------------------------------------------------------------------------
-- System settings (admin setup + branch/waiter configuration)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS system_settings (
  `key` VARCHAR(50) PRIMARY KEY,
  `value` JSON NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

INSERT INTO system_settings (`key`, `value`)
  VALUES ('admin_setup', '{"complete": false}')
  ON DUPLICATE KEY UPDATE `value` = `value`;

-- Default branch list for the customer form. Waiter names are empty by default
-- and can be added later from the admin dashboard.
INSERT INTO system_settings (`key`, `value`)
  VALUES (
    'branch_waiters',
    JSON_ARRAY(
      JSON_OBJECT('name', 'Eaters Stop Restaurant 4th Town', 'waiters', JSON_ARRAY()),
      JSON_OBJECT('name', 'Eaters Stop Restaurant Kakani Nagar', 'waiters', JSON_ARRAY()),
      JSON_OBJECT('name', 'Eaters Stop Gajuwaka', 'waiters', JSON_ARRAY()),
      JSON_OBJECT('name', 'Eaters Stop CMR Central, Gajuwaka', 'waiters', JSON_ARRAY()),
      JSON_OBJECT('name', 'Eaters Stop Isukathota', 'waiters', JSON_ARRAY()),
      JSON_OBJECT('name', 'Eaters Stop Madhurawada', 'waiters', JSON_ARRAY()),
      JSON_OBJECT('name', 'Eaters Stop CMR Central, Maddilapalem', 'waiters', JSON_ARRAY())
    )
  )
  ON DUPLICATE KEY UPDATE `value` = `value`;

INSERT INTO system_settings (`key`, `value`)
  VALUES (
    'reward_settings',
    JSON_OBJECT(
      'first_cycle_discount_percent', 10,
      'loyalty_reward_percent', 10,
      'loyalty_stamps_required', 5
    )
  )
  ON DUPLICATE KEY UPDATE `value` = `value`;

SET @add_event_type_column = (
  SELECT IF(
    EXISTS (
      SELECT 1
      FROM information_schema.COLUMNS
      WHERE TABLE_SCHEMA = DATABASE()
        AND TABLE_NAME = 'customers'
        AND COLUMN_NAME = 'event_type'
    ),
    'SELECT 1',
    'ALTER TABLE customers ADD COLUMN event_type VARCHAR(50) DEFAULT NULL AFTER dob_anniversary'
  )
);
PREPARE stmt FROM @add_event_type_column;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

SET @add_address_column = (
  SELECT IF(
    EXISTS (
      SELECT 1
      FROM information_schema.COLUMNS
      WHERE TABLE_SCHEMA = DATABASE()
        AND TABLE_NAME = 'customers'
        AND COLUMN_NAME = 'address'
    ),
    'SELECT 1',
    'ALTER TABLE customers ADD COLUMN address TEXT DEFAULT NULL AFTER event_type'
  )
);
PREPARE stmt FROM @add_address_column;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

SET @add_initial_bill_amount = (
  SELECT IF(
    EXISTS (
      SELECT 1
      FROM information_schema.COLUMNS
      WHERE TABLE_SCHEMA = DATABASE()
        AND TABLE_NAME = 'customers'
        AND COLUMN_NAME = 'initial_bill_amount'
    ),
    'SELECT 1',
    'ALTER TABLE customers ADD COLUMN initial_bill_amount DECIMAL(10,2) DEFAULT NULL AFTER initial_bill_number'
  )
);
PREPARE stmt FROM @add_initial_bill_amount;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

SET @add_loyalty_bill_amount = (
  SELECT IF(
    EXISTS (
      SELECT 1
      FROM information_schema.COLUMNS
      WHERE TABLE_SCHEMA = DATABASE()
        AND TABLE_NAME = 'customer_loyalty_events'
        AND COLUMN_NAME = 'bill_amount'
    ),
    'SELECT 1',
    'ALTER TABLE customer_loyalty_events ADD COLUMN bill_amount DECIMAL(10,2) DEFAULT NULL AFTER bill_number'
  )
);
PREPARE stmt FROM @add_loyalty_bill_amount;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- Drop old unique key and add new one (ignore errors if it doesn't exist)
SET @drop_old_unique_key = (
  SELECT IF(
    EXISTS (
      SELECT 1
      FROM information_schema.STATISTICS
      WHERE TABLE_SCHEMA = DATABASE()
        AND TABLE_NAME = 'customer_loyalty_events'
        AND INDEX_NAME = 'uniq_loyalty_bill_number'
    ),
    'ALTER TABLE customer_loyalty_events DROP INDEX uniq_loyalty_bill_number',
    'SELECT 1'
  )
);
PREPARE stmt FROM @drop_old_unique_key;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

SET @add_fy_columns = (
  SELECT IF(
    EXISTS (
      SELECT 1
      FROM information_schema.COLUMNS
      WHERE TABLE_SCHEMA = DATABASE()
        AND TABLE_NAME = 'customers'
        AND COLUMN_NAME = 'initial_bill_fy'
    ),
    'SELECT 1',
    'ALTER TABLE customers ADD COLUMN initial_bill_fy VARCHAR(20) DEFAULT NULL AFTER initial_bill_amount, ADD COLUMN redemption_bill_fy VARCHAR(20) DEFAULT NULL AFTER redemption_bill_number'
  )
);
PREPARE stmt FROM @add_fy_columns;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

SET @add_loyalty_fy = (
  SELECT IF(
    EXISTS (
      SELECT 1
      FROM information_schema.COLUMNS
      WHERE TABLE_SCHEMA = DATABASE()
        AND TABLE_NAME = 'customer_loyalty_events'
        AND COLUMN_NAME = 'financial_year'
    ),
    'SELECT 1',
    'ALTER TABLE customer_loyalty_events ADD COLUMN financial_year VARCHAR(20) NOT NULL AFTER bill_amount'
  )
);
PREPARE stmt FROM @add_loyalty_fy;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

SET @add_new_unique_key = (
  SELECT IF(
    EXISTS (
      SELECT 1
      FROM information_schema.STATISTICS
      WHERE TABLE_SCHEMA = DATABASE()
        AND TABLE_NAME = 'customer_loyalty_events'
        AND INDEX_NAME = 'uniq_loyalty_bill_number_fy'
    ),
    'SELECT 1',
    'ALTER TABLE customer_loyalty_events ADD UNIQUE KEY uniq_loyalty_bill_number_fy (bill_number, financial_year)'
  )
);
PREPARE stmt FROM @add_new_unique_key;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;
