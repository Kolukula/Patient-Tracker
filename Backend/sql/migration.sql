-- Create database
CREATE DATABASE IF NOT EXISTS patient_inbound CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE patient_inbound;

-- patients table
CREATE TABLE IF NOT EXISTS patients (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  first_name VARCHAR(150) NOT NULL,
  last_name VARCHAR(150),
  dob DATE,
  phones TEXT, -- original comma separated phone strings
  normalized_phones VARCHAR(1000), -- comma-separated normalized numbers, used for search
  email VARCHAR(255),
  medical_alerts TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- inbound_visits table
CREATE TABLE IF NOT EXISTS inbound_visits (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  patient_id BIGINT NOT NULL,
  visit_type ENUM('appointment','walk_in','new_patient','emergency','follow_up') NOT NULL,
  reason_for_visit TEXT,
  provider VARCHAR(150),
  status ENUM('checked_in','with_provider','completed','no_show') DEFAULT 'checked_in',
  checked_in_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  seen_by_provider_at DATETIME NULL,
  completed_at DATETIME NULL,
  version INT DEFAULT 1,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (patient_id) REFERENCES patients(id) ON DELETE CASCADE
);

-- Index for fast today's queries
CREATE INDEX idx_inbound_checked_in_at ON inbound_visits (checked_in_at);
CREATE INDEX idx_inbound_status_checkedin ON inbound_visits (status, checked_in_at);

-- Index for phone search: normalized_phones text index
-- MySQL doesn't support GIN. We create a FULLTEXT index for faster search or a normal index depending on MySQL version.
-- If your normalized_phones is long, use FULLTEXT:
ALTER TABLE patients ADD FULLTEXT INDEX idx_normalized_phones_fulltext (normalized_phones);
-- For LIKE-based partial search you can use a normal index on a generated column (not shown). FULLTEXT is OK for this use-case.


