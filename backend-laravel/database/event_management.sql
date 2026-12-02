-- ============================================================
-- EVENTKU - SKEMA DATABASE MYSQL
-- Sistem Event Management (Laravel API + React + Java Service)
-- ============================================================

CREATE DATABASE IF NOT EXISTS `uprak_event`
    CHARACTER SET utf8mb4
    COLLATE utf8mb4_unicode_ci;

USE `uprak_event`;

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

-- ------------------------------------------------------------
-- Tabel users (admin & petugas)
-- ------------------------------------------------------------
DROP TABLE IF EXISTS `users`;
CREATE TABLE `users` (
    `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `name` VARCHAR(255) NOT NULL,
    `email` VARCHAR(255) NOT NULL,
    `email_verified_at` TIMESTAMP NULL DEFAULT NULL,
    `password` VARCHAR(255) NOT NULL,
    `role` VARCHAR(20) NOT NULL DEFAULT 'petugas',
    `remember_token` VARCHAR(100) DEFAULT NULL,
    `created_at` TIMESTAMP NULL DEFAULT NULL,
    `updated_at` TIMESTAMP NULL DEFAULT NULL,
    PRIMARY KEY (`id`),
    UNIQUE KEY `users_email_unique` (`email`),
    KEY `users_role_index` (`role`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------------------
-- Tabel events
-- ------------------------------------------------------------
DROP TABLE IF EXISTS `events`;
CREATE TABLE `events` (
    `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `title` VARCHAR(150) NOT NULL,
    `slug` VARCHAR(180) NOT NULL,
    `description` TEXT NOT NULL,
    `category` VARCHAR(50) NOT NULL,
    `location` VARCHAR(180) NOT NULL,
    `organizer` VARCHAR(120) NOT NULL DEFAULT 'Penyelenggara Event',
    `event_date` DATETIME NOT NULL,
    `price` DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    `quota` INT UNSIGNED NOT NULL DEFAULT 100,
    `image_url` VARCHAR(2048) NOT NULL,
    `is_featured` TINYINT(1) NOT NULL DEFAULT 0,
    `created_at` TIMESTAMP NULL DEFAULT NULL,
    `updated_at` TIMESTAMP NULL DEFAULT NULL,
    PRIMARY KEY (`id`),
    UNIQUE KEY `events_slug_unique` (`slug`),
    KEY `events_category_index` (`category`),
    KEY `events_event_date_index` (`event_date`),
    KEY `events_is_featured_index` (`is_featured`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------------------
-- Tabel tamu (tiket / guest)
-- ------------------------------------------------------------
DROP TABLE IF EXISTS `tamu`;
CREATE TABLE `tamu` (
    `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `event_id` BIGINT UNSIGNED NOT NULL,
    `ticket_code` VARCHAR(30) NOT NULL,
    `name` VARCHAR(120) NOT NULL,
    `email` VARCHAR(150) NOT NULL,
    `phone` VARCHAR(30) NOT NULL,
    `qr_token` CHAR(36) NOT NULL,
    `qr_image` LONGTEXT DEFAULT NULL,
    `status` VARCHAR(20) NOT NULL DEFAULT 'belum_hadir',
    `checked_in_at` TIMESTAMP NULL DEFAULT NULL,
    `checked_in_by` BIGINT UNSIGNED DEFAULT NULL,
    `email_sent_at` TIMESTAMP NULL DEFAULT NULL,
    `created_at` TIMESTAMP NULL DEFAULT NULL,
    `updated_at` TIMESTAMP NULL DEFAULT NULL,
    PRIMARY KEY (`id`),
    UNIQUE KEY `tamu_ticket_code_unique` (`ticket_code`),
    UNIQUE KEY `tamu_qr_token_unique` (`qr_token`),
    KEY `tamu_email_index` (`email`),
    KEY `tamu_status_index` (`status`),
    KEY `tamu_event_id_status_index` (`event_id`, `status`),
    KEY `tamu_checked_in_by_foreign` (`checked_in_by`),
    CONSTRAINT `tamu_event_id_foreign`
        FOREIGN KEY (`event_id`) REFERENCES `events` (`id`) ON DELETE CASCADE,
    CONSTRAINT `tamu_checked_in_by_foreign`
        FOREIGN KEY (`checked_in_by`) REFERENCES `users` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------------------
-- Tabel token Sanctum (wajib untuk autentikasi API)
-- ------------------------------------------------------------
DROP TABLE IF EXISTS `personal_access_tokens`;
CREATE TABLE `personal_access_tokens` (
    `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `tokenable_type` VARCHAR(255) NOT NULL,
    `tokenable_id` BIGINT UNSIGNED NOT NULL,
    `name` TEXT NOT NULL,
    `token` VARCHAR(64) NOT NULL,
    `abilities` TEXT DEFAULT NULL,
    `last_used_at` TIMESTAMP NULL DEFAULT NULL,
    `expires_at` TIMESTAMP NULL DEFAULT NULL,
    `created_at` TIMESTAMP NULL DEFAULT NULL,
    `updated_at` TIMESTAMP NULL DEFAULT NULL,
    PRIMARY KEY (`id`),
    UNIQUE KEY `personal_access_tokens_token_unique` (`token`),
    KEY `personal_access_tokens_tokenable_type_tokenable_id_index` (`tokenable_type`, `tokenable_id`),
    KEY `personal_access_tokens_expires_at_index` (`expires_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

SET FOREIGN_KEY_CHECKS = 1;

-- ------------------------------------------------------------
-- Akun demo
-- admin@eventku.test   / admin123
-- petugas@eventku.test / petugas123
-- ------------------------------------------------------------
INSERT INTO `users` (`name`, `email`, `password`, `role`, `created_at`, `updated_at`) VALUES
('Admin Eventku', 'admin@eventku.test', '$2y$12$/ee1fZGeuSuS6hPbOAM2u.C3s48hwDaDYl2p7uRyt4grzr8aoS46i', 'admin', NOW(), NOW()),
('Petugas Gate A', 'petugas@eventku.test', '$2y$12$rT6iGIjAXQMolj1ip6EbJeHfe3BryFQgnFc/9kQ8Xi.t1bMhpComK', 'petugas', NOW(), NOW());

-- Catatan:
-- Data event contoh (10 event) diisi oleh EventSeeder Laravel:
--   php artisan db:seed --class=Database\\Seeders\\EventSeeder
-- Jika memakai migration + seeder, tidak perlu menjalankan file SQL ini.
