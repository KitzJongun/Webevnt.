-- Tabel antrean email bukti transaksi.
-- Jalankan lewat phpMyAdmin / mysql client bila tidak memakai `php artisan migrate`.
-- Database: uprak_event

CREATE TABLE IF NOT EXISTS `email_queue` (
    `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `email` VARCHAR(150) NOT NULL,
    `nama` VARCHAR(150) NOT NULL,
    `kode_transaksi` VARCHAR(50) NOT NULL,
    `file_bukti` VARCHAR(255) NULL DEFAULT NULL,
    `status` ENUM('pending', 'terkirim', 'gagal') NOT NULL DEFAULT 'pending',
    `error` TEXT NULL DEFAULT NULL,
    `attempts` INT UNSIGNED NOT NULL DEFAULT 0,
    `created_at` TIMESTAMP NULL DEFAULT NULL,
    `sent_at` TIMESTAMP NULL DEFAULT NULL,
    PRIMARY KEY (`id`),
    KEY `email_queue_status_index` (`status`),
    KEY `email_queue_kode_transaksi_index` (`kode_transaksi`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
