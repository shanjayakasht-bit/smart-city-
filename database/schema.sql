-- ============================================================
-- Smart City Management System - Production Database Schema
-- ============================================================

CREATE DATABASE IF NOT EXISTS smart_city_db;
USE smart_city_db;

-- ============================================================
-- CORE SENSOR TABLES (Original - preserved)
-- ============================================================

CREATE TABLE IF NOT EXISTS sensors (
    sensor_id   INT PRIMARY KEY AUTO_INCREMENT,
    module      VARCHAR(50)  NOT NULL,
    location    VARCHAR(100),
    status      ENUM('Active','Inactive','Maintenance') DEFAULT 'Active',
    created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS sensor_data (
    id            INT PRIMARY KEY AUTO_INCREMENT,
    sensor_id     INT,
    reading_value DECIMAL(10,2),
    unit          VARCHAR(10),
    recorded_at   TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_sensor FOREIGN KEY (sensor_id) REFERENCES sensors(sensor_id) ON DELETE CASCADE,
    INDEX idx_sensor_recorded (sensor_id, recorded_at)
);

-- ============================================================
-- AUTHENTICATION TABLES
-- ============================================================

CREATE TABLE IF NOT EXISTS users (
    id            INT PRIMARY KEY AUTO_INCREMENT,
    username      VARCHAR(50)  NOT NULL UNIQUE,
    email         VARCHAR(150) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    role          ENUM('admin','operator','citizen','emergency_officer') DEFAULT 'citizen',
    is_active     BOOLEAN DEFAULT TRUE,
    last_login    TIMESTAMP NULL,
    created_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_email (email),
    INDEX idx_username (username)
);

CREATE TABLE IF NOT EXISTS refresh_tokens (
    id         INT PRIMARY KEY AUTO_INCREMENT,
    user_id    INT NOT NULL,
    token      VARCHAR(512) NOT NULL UNIQUE,
    expires_at TIMESTAMP NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_rt_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_token (token),
    INDEX idx_user_id (user_id)
);

-- ============================================================
-- ALERT MANAGEMENT TABLES
-- ============================================================

CREATE TABLE IF NOT EXISTS alerts (
    id           INT PRIMARY KEY AUTO_INCREMENT,
    sensor_id    INT,
    alert_type   VARCHAR(50)  NOT NULL,
    severity     ENUM('info','warning','critical','emergency') DEFAULT 'info',
    message      TEXT NOT NULL,
    status       ENUM('active','acknowledged','resolved') DEFAULT 'active',
    resolved_at  TIMESTAMP NULL,
    resolved_by  INT NULL,
    created_at   TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at   TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_alert_sensor FOREIGN KEY (sensor_id)   REFERENCES sensors(sensor_id) ON DELETE SET NULL,
    CONSTRAINT fk_alert_user   FOREIGN KEY (resolved_by) REFERENCES users(id)     ON DELETE SET NULL,
    INDEX idx_status   (status),
    INDEX idx_severity (severity),
    INDEX idx_created  (created_at)
);

-- ============================================================
-- SEED DATA
-- ============================================================

-- Initial 6 sensors (preserve original IDs)
INSERT IGNORE INTO sensors (sensor_id, module, location) VALUES
    (1, 'Traffic',     'Main Street Intersection'),
    (2, 'Energy',      'Power Substation A'),
    (3, 'Water',       'Main Reservoir'),
    (4, 'Waste',       'Sector 7 Smart Bin'),
    (5, 'Healthcare',  'City General Hospital'),
    (6, 'Emergency',   'Central Fire Station');

-- Default admin user  (password: Admin@123)
-- bcrypt hash generated with 12 rounds
-- password: Admin@123 (bcryptjs $2a$12, 12 rounds)
INSERT IGNORE INTO users (username, email, password_hash, role) VALUES
    ('admin', 'admin@smartcity.com',
     '$2a$12$.bXjEu..Epmqst5T0ZY/S.xsYtCmMlc9qvgRP1b07CAtDxg9aRlqm',
     'admin'),
    ('operator', 'operator@smartcity.com',
     '$2a$12$.bXjEu..Epmqst5T0ZY/S.xsYtCmMlc9qvgRP1b07CAtDxg9aRlqm',
     'operator'),
    ('emergency', 'emergency@smartcity.com',
     '$2a$12$.bXjEu..Epmqst5T0ZY/S.xsYtCmMlc9qvgRP1b07CAtDxg9aRlqm',
     'emergency_officer');
