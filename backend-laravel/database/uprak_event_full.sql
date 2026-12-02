/*M!999999\- enable the sandbox mode */ 
-- MariaDB dump 10.19  Distrib 10.11.16-MariaDB, for Win64 (AMD64)
--
-- Host: localhost    Database: uprak_event
-- ------------------------------------------------------
-- Server version	10.11.16-MariaDB

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

--
-- Current Database: `uprak_event`
--

CREATE DATABASE /*!32312 IF NOT EXISTS*/ `uprak_event` /*!40100 DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci */;

USE `uprak_event`;

--
-- Table structure for table `articles`
--

DROP TABLE IF EXISTS `articles`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `articles` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `category_id` bigint(20) unsigned DEFAULT NULL,
  `event_id` bigint(20) unsigned DEFAULT NULL,
  `title` varchar(255) NOT NULL,
  `slug` varchar(255) NOT NULL,
  `excerpt` text DEFAULT NULL,
  `region` varchar(255) DEFAULT NULL,
  `content` longtext NOT NULL,
  `cover_image` varchar(255) DEFAULT NULL,
  `status` enum('draft','published') NOT NULL DEFAULT 'draft',
  `published_at` timestamp NULL DEFAULT NULL,
  `views` bigint(20) unsigned NOT NULL DEFAULT 0,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  `deleted_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `articles_slug_unique` (`slug`),
  KEY `articles_category_id_foreign` (`category_id`),
  KEY `articles_event_id_foreign` (`event_id`),
  KEY `articles_status_published_at_index` (`status`,`published_at`),
  KEY `articles_region_index` (`region`),
  CONSTRAINT `articles_category_id_foreign` FOREIGN KEY (`category_id`) REFERENCES `categories` (`id`) ON DELETE SET NULL,
  CONSTRAINT `articles_event_id_foreign` FOREIGN KEY (`event_id`) REFERENCES `events` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `articles`
--

LOCK TABLES `articles` WRITE;
/*!40000 ALTER TABLE `articles` DISABLE KEYS */;
INSERT INTO `articles` VALUES
(1,1,10,'Judul Baru','judul-baru','Tips memilih event',NULL,'Isi artikel lengkap di sini.',NULL,'draft','2026-11-21 09:38:53',1,'2026-11-21 09:38:53','2026-11-21 09:47:18',NULL),
(2,NULL,NULL,'Artikel Test Multipart','artikel-test-multipart',NULL,NULL,'Konten test',NULL,'draft',NULL,0,'2026-11-21 10:04:16','2026-11-21 10:04:16',NULL),
(3,1,9,'qowdh','qowdh','oihdoih','Bandung','uwdoijspi','http://127.0.0.1:8000/storage/articles/WTHhCObm2l6jurMnx270tgnyAVHRADPZnuazKivl.png','published','2026-11-21 10:27:00',2,'2026-11-21 10:22:20','2026-11-23 02:12:59',NULL),
(4,NULL,NULL,'Artikel Publik Test','artikel-publik-test',NULL,NULL,'Konten publik',NULL,'published','2026-11-21 10:27:59',0,'2026-11-21 10:27:59','2026-11-21 10:27:59',NULL);
/*!40000 ALTER TABLE `articles` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `audit_logs`
--

DROP TABLE IF EXISTS `audit_logs`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `audit_logs` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `user_id` bigint(20) unsigned DEFAULT NULL,
  `action` varchar(100) NOT NULL,
  `auditable_type` varchar(150) DEFAULT NULL,
  `auditable_id` bigint(20) unsigned DEFAULT NULL,
  `meta` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`meta`)),
  `ip_address` varchar(45) DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `audit_logs_user_id_foreign` (`user_id`),
  KEY `audit_logs_auditable_type_auditable_id_index` (`auditable_type`,`auditable_id`),
  CONSTRAINT `audit_logs_user_id_foreign` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB AUTO_INCREMENT=15 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `audit_logs`
--

LOCK TABLES `audit_logs` WRITE;
/*!40000 ALTER TABLE `audit_logs` DISABLE KEYS */;
INSERT INTO `audit_logs` VALUES
(1,1,'user.updated','App\\Models\\User',2,'{\"before\":{\"role\":\"petugas\",\"assigned_event_id\":null},\"after\":{\"role\":\"petugas\",\"assigned_event_id\":8}}','127.0.0.1','2026-11-23 02:09:51','2026-11-23 02:09:51'),
(2,1,'tamu.payment_updated','App\\Models\\Tamu',18,'{\"payment_status\":\"paid\"}','127.0.0.1','2026-11-24 01:17:09','2026-11-24 01:17:09'),
(3,1,'tamu.kirim_email_updated','App\\Models\\Tamu',46,'{\"kirim_email\":false}','127.0.0.1','2026-11-27 02:37:27','2026-11-27 02:37:27'),
(4,1,'tamu.payment_updated','App\\Models\\Tamu',46,'{\"payment_status\":\"paid\"}','127.0.0.1','2026-11-27 02:37:36','2026-11-27 02:37:36'),
(5,1,'tamu.payment_updated','App\\Models\\Tamu',47,'{\"payment_status\":\"paid\"}','127.0.0.1','2026-11-27 02:56:09','2026-11-27 02:56:09'),
(6,1,'tamu.kirim_email_updated','App\\Models\\Tamu',47,'{\"kirim_email\":false}','127.0.0.1','2026-11-27 02:56:10','2026-11-27 02:56:10'),
(7,1,'tamu.kirim_email_updated','App\\Models\\Tamu',45,'{\"kirim_email\":false}','127.0.0.1','2026-11-27 03:51:17','2026-11-27 03:51:17'),
(8,1,'tamu.payment_updated','App\\Models\\Tamu',48,'{\"payment_status\":\"paid\"}','127.0.0.1','2026-11-27 04:54:10','2026-11-27 04:54:10'),
(9,1,'tamu.kirim_email_updated','App\\Models\\Tamu',48,'{\"kirim_email\":false}','127.0.0.1','2026-11-27 04:56:17','2026-11-27 04:56:17'),
(10,1,'tamu.kirim_email_updated','App\\Models\\Tamu',48,'{\"kirim_email\":true}','127.0.0.1','2026-11-27 04:59:21','2026-11-27 04:59:21'),
(11,1,'tamu.kirim_email_updated','App\\Models\\Tamu',49,'{\"kirim_email\":false}','127.0.0.1','2026-11-27 10:10:17','2026-11-27 10:10:17'),
(12,1,'tamu.payment_updated','App\\Models\\Tamu',49,'{\"payment_status\":\"paid\"}','127.0.0.1','2026-11-27 10:10:17','2026-11-27 10:10:17'),
(13,1,'tamu.payment_updated','App\\Models\\Tamu',49,'{\"payment_status\":\"pending\"}','127.0.0.1','2026-11-27 10:10:38','2026-11-27 10:10:38'),
(14,1,'tamu.payment_updated','App\\Models\\Tamu',49,'{\"payment_status\":\"paid\"}','127.0.0.1','2026-11-27 10:10:44','2026-11-27 10:10:44');
/*!40000 ALTER TABLE `audit_logs` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `bracelet_descriptions`
--

DROP TABLE IF EXISTS `bracelet_descriptions`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `bracelet_descriptions` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `description` text NOT NULL,
  `sort_order` int(10) unsigned NOT NULL DEFAULT 0,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `bracelet_descriptions`
--

LOCK TABLES `bracelet_descriptions` WRITE;
/*!40000 ALTER TABLE `bracelet_descriptions` DISABLE KEYS */;
/*!40000 ALTER TABLE `bracelet_descriptions` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `bracelet_orders`
--

DROP TABLE IF EXISTS `bracelet_orders`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `bracelet_orders` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `user_id` bigint(20) unsigned DEFAULT NULL,
  `order_code` varchar(30) NOT NULL,
  `customer_name` varchar(120) NOT NULL,
  `customer_email` varchar(150) DEFAULT NULL,
  `customer_phone` varchar(30) DEFAULT NULL,
  `quantity` int(10) unsigned NOT NULL,
  `material` enum('kain','kertas') NOT NULL DEFAULT 'kain',
  `with_qr` tinyint(1) NOT NULL DEFAULT 1,
  `price_per_unit` int(10) unsigned NOT NULL DEFAULT 3000,
  `total_price` int(10) unsigned NOT NULL,
  `status` enum('pending','selesai') NOT NULL DEFAULT 'pending',
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `bracelet_orders_order_code_unique` (`order_code`),
  KEY `bracelet_orders_user_id_foreign` (`user_id`),
  CONSTRAINT `bracelet_orders_user_id_foreign` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `bracelet_orders`
--

LOCK TABLES `bracelet_orders` WRITE;
/*!40000 ALTER TABLE `bracelet_orders` DISABLE KEYS */;
/*!40000 ALTER TABLE `bracelet_orders` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `bracelet_settings`
--

DROP TABLE IF EXISTS `bracelet_settings`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `bracelet_settings` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `image_url` varchar(255) DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `bracelet_settings`
--

LOCK TABLES `bracelet_settings` WRITE;
/*!40000 ALTER TABLE `bracelet_settings` DISABLE KEYS */;
INSERT INTO `bracelet_settings` VALUES
(1,NULL,'2026-11-20 09:36:25','2026-11-20 09:36:25');
/*!40000 ALTER TABLE `bracelet_settings` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `cache`
--

DROP TABLE IF EXISTS `cache`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `cache` (
  `key` varchar(255) NOT NULL,
  `value` mediumtext NOT NULL,
  `expiration` bigint(20) NOT NULL,
  PRIMARY KEY (`key`),
  KEY `cache_expiration_index` (`expiration`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `cache`
--

LOCK TABLES `cache` WRITE;
/*!40000 ALTER TABLE `cache` DISABLE KEYS */;
INSERT INTO `cache` VALUES
('eventku-cache-17ba0791499db908433b80f37c5fbc89b870084b','i:1;',1795746964),
('eventku-cache-17ba0791499db908433b80f37c5fbc89b870084b:timer','i:1795746964;',1795746964),
('eventku-cache-5c785c036466adea360111aa28563bfd556b5fba','i:1;',1795774933),
('eventku-cache-5c785c036466adea360111aa28563bfd556b5fba:timer','i:1795774933;',1795774933),
('eventku-cache-7b52009b64fd0a2a49e6d8a939753077792b0554','i:1;',1795774200),
('eventku-cache-7b52009b64fd0a2a49e6d8a939753077792b0554:timer','i:1795774200;',1795774200),
('eventku-cache-b1d5781111d84f7b3fe45a0852e59758cd7a87e5','i:1;',1795746700),
('eventku-cache-b1d5781111d84f7b3fe45a0852e59758cd7a87e5:timer','i:1795746700;',1795746700),
('eventku-cache-bd307a3ec329e10a2cff8fb87480823da114f8f4','i:1;',1795755201),
('eventku-cache-bd307a3ec329e10a2cff8fb87480823da114f8f4:timer','i:1795755201;',1795755201);
/*!40000 ALTER TABLE `cache` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `cache_locks`
--

DROP TABLE IF EXISTS `cache_locks`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `cache_locks` (
  `key` varchar(255) NOT NULL,
  `owner` varchar(255) NOT NULL,
  `expiration` bigint(20) NOT NULL,
  PRIMARY KEY (`key`),
  KEY `cache_locks_expiration_index` (`expiration`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `cache_locks`
--

LOCK TABLES `cache_locks` WRITE;
/*!40000 ALTER TABLE `cache_locks` DISABLE KEYS */;
/*!40000 ALTER TABLE `cache_locks` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `categories`
--

DROP TABLE IF EXISTS `categories`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `categories` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `name` varchar(255) NOT NULL,
  `slug` varchar(255) NOT NULL,
  `description` text DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `categories_slug_unique` (`slug`)
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `categories`
--

LOCK TABLES `categories` WRITE;
/*!40000 ALTER TABLE `categories` DISABLE KEYS */;
INSERT INTO `categories` VALUES
(1,'Berita Event','berita-event','Artikel seputar event','2026-11-21 09:38:48','2026-11-21 09:38:48');
/*!40000 ALTER TABLE `categories` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `city_images`
--

DROP TABLE IF EXISTS `city_images`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `city_images` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `city` varchar(100) NOT NULL,
  `image_url` varchar(2048) NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `city_images_city_unique` (`city`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `city_images`
--

LOCK TABLES `city_images` WRITE;
/*!40000 ALTER TABLE `city_images` DISABLE KEYS */;
/*!40000 ALTER TABLE `city_images` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `contact_messages`
--

DROP TABLE IF EXISTS `contact_messages`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `contact_messages` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `name` varchar(120) NOT NULL,
  `email` varchar(150) NOT NULL,
  `phone` varchar(30) DEFAULT NULL,
  `topic` varchar(30) NOT NULL DEFAULT 'lainnya',
  `ticket_code` varchar(30) DEFAULT NULL,
  `message` text NOT NULL,
  `status` varchar(20) NOT NULL DEFAULT 'baru',
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `contact_messages_status_created_at_index` (`status`,`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `contact_messages`
--

LOCK TABLES `contact_messages` WRITE;
/*!40000 ALTER TABLE `contact_messages` DISABLE KEYS */;
/*!40000 ALTER TABLE `contact_messages` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `email_queue`
--

DROP TABLE IF EXISTS `email_queue`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `email_queue` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `email` varchar(150) NOT NULL,
  `nama` varchar(150) NOT NULL,
  `kode_transaksi` varchar(50) NOT NULL,
  `file_bukti` varchar(255) DEFAULT NULL,
  `status` enum('pending','terkirim','gagal') NOT NULL DEFAULT 'pending',
  `error` text DEFAULT NULL,
  `attempts` int(10) unsigned NOT NULL DEFAULT 0,
  `created_at` timestamp NULL DEFAULT NULL,
  `sent_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `email_queue_status_index` (`status`),
  KEY `email_queue_kode_transaksi_index` (`kode_transaksi`)
) ENGINE=InnoDB AUTO_INCREMENT=43 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `email_queue`
--

LOCK TABLES `email_queue` WRITE;
/*!40000 ALTER TABLE `email_queue` DISABLE KEYS */;
INSERT INTO `email_queue` VALUES
(1,'uji.email@example.com','Uji Email Bukti','EVT-EMAILTEST','uploads/bukti/bukti_EVT-EMAILTEST.pdf','terkirim',NULL,0,'2026-11-26 02:03:36','2026-11-26 10:30:58'),
(3,'alditaher@gmail.com','feafwa','EVT-X59GYKVW','uploads/bukti/bukti_EVT-X59GYKVW.pdf','terkirim',NULL,0,'2026-11-26 10:16:50','2026-11-26 10:37:06'),
(4,'bangkitz514@gmail.com','rifa','EVT-JLXRE6UJ','uploads/bukti/bukti_EVT-JLXRE6UJ.pdf','terkirim',NULL,0,'2026-11-26 10:21:27','2026-11-26 10:37:09'),
(7,'gantengriejs@gmail.com','rifat','EVT-5VK9O3UZ','uploads/bukti/bukti_EVT-5VK9O3UZ.pdf','terkirim',NULL,0,'2026-11-26 11:09:17','2026-11-27 03:28:18'),
(8,'gantengriejs@gmail.com','rifat','EVT-HDL1MV83','uploads/bukti/bukti_EVT-HDL1MV83.pdf','terkirim',NULL,2,'2026-11-26 11:10:14','2026-11-27 03:18:06'),
(9,'gantengriejs@gmail.com','rifat','EVT-E2JPARY1','uploads/bukti/bukti_EVT-E2JPARY1.pdf','terkirim',NULL,0,'2026-11-26 11:13:33','2026-11-27 03:55:46'),
(10,'gantengriejs@gmail.com','rifat','EVT-YB7OLMEB','uploads/bukti/bukti_EVT-YB7OLMEB.pdf','terkirim',NULL,0,'2026-11-26 11:23:50','2026-11-27 03:52:29'),
(11,'superfadlan86@gmail.com','Fadlansyah','EVT-K1FXDQOL','uploads/bukti/bukti_EVT-K1FXDQOL.pdf','terkirim',NULL,0,'2026-11-27 02:37:29','2026-11-27 03:57:07'),
(12,'rifagendut05@gmail.com','rifa bangkit permana','EVT-W7HTSL8P','uploads/bukti/bukti_EVT-W7HTSL8P.pdf','terkirim',NULL,0,'2026-11-27 02:55:58','2026-11-27 03:52:16'),
(13,'gita.permata@example.com','Gita Permata','EVT-DEMO007',NULL,'gagal','Gagal membuat PDF bukti transaksi: Path must not be empty',3,'2026-11-27 04:18:20',NULL),
(14,'gita.permata@example.com','Gita Permata','EVT-DEMO007',NULL,'gagal','Gagal membuat PDF bukti transaksi: Path must not be empty',3,'2026-11-27 04:18:29',NULL),
(15,'akuokan03@gmail.com','OKAN','EVT-0CEAHYHR','uploads/bukti/bukti_EVT-0CEAHYHR.pdf','terkirim',NULL,0,'2026-11-27 04:54:09','2026-11-27 05:02:13'),
(16,'alya.putri@example.com','Alya Putri','EVT-DEMO001',NULL,'gagal','Gagal membuat PDF bukti transaksi: Path must not be empty',3,'2026-11-27 04:55:51',NULL),
(17,'bima.pratama@example.com','Bima Pratama','EVT-DEMO002',NULL,'gagal','Gagal membuat PDF bukti transaksi: Path must not be empty',3,'2026-11-27 04:55:51',NULL),
(18,'citra.lestari@example.com','Citra Lestari','EVT-DEMO003',NULL,'gagal','Gagal membuat PDF bukti transaksi: Path must not be empty',3,'2026-11-27 04:55:51',NULL),
(19,'dimas.saputra@example.com','Dimas Saputra','EVT-DEMO004','uploads/bukti/bukti_EVT-DEMO004.pdf','terkirim',NULL,1,'2026-11-27 04:55:51','2026-11-27 05:00:59'),
(20,'eka.maharani@example.com','Eka Maharani','EVT-DEMO005','uploads/bukti/bukti_EVT-DEMO005.pdf','terkirim',NULL,0,'2026-11-27 04:55:51','2026-11-27 10:19:37'),
(21,'fajar.nugroho@example.com','Fajar Nugroho','EVT-DEMO006','uploads/bukti/bukti_EVT-DEMO006.pdf','terkirim',NULL,0,'2026-11-27 04:55:51','2026-11-27 10:19:48'),
(22,'gita.permata@example.com','Gita Permata','EVT-DEMO007',NULL,'pending',NULL,0,'2026-11-27 04:55:51',NULL),
(23,'hendra.wijaya@example.com','Hendra Wijaya','EVT-DEMO008',NULL,'pending',NULL,0,'2026-11-27 04:55:51',NULL),
(24,'rifa@gmail.com','Rifa Bangkit Permana','EVT-KFGVTE71',NULL,'pending',NULL,0,'2026-11-27 04:55:51',NULL),
(25,'rifa@gmail.com','Rifa Bangkit Permana','EVT-SSHNUHZH',NULL,'pending',NULL,0,'2026-11-27 04:55:51',NULL),
(26,'bagus@gnail.com','bagus','EVT-OEJ78HXI',NULL,'pending',NULL,0,'2026-11-27 04:55:51',NULL),
(27,'bagus@gnail.com','bagus','EVT-PN5RPEKH',NULL,'pending',NULL,0,'2026-11-27 04:55:51',NULL),
(28,'bagus@gnail.com','bagus','EVT-VYUCPORD',NULL,'pending',NULL,0,'2026-11-27 04:55:51',NULL),
(29,'bagus@gnail.com','bagus','EVT-3QHQ646W',NULL,'pending',NULL,0,'2026-11-27 04:55:51',NULL),
(30,'bagus@gnail.com','bagus','EVT-DILK3Z3U',NULL,'pending',NULL,0,'2026-11-27 04:55:51',NULL),
(31,'qty@example.com','Qty Test','EVT-VP9873JV',NULL,'pending',NULL,0,'2026-11-27 04:55:51',NULL),
(32,'bagus@gnail.com','bagus','EVT-KZX54WBP',NULL,'pending',NULL,0,'2026-11-27 04:55:51',NULL),
(33,'rifa0@gmail.com','Rifa Bangkit Permana','EVT-SCMOAOTP',NULL,'pending',NULL,0,'2026-11-27 04:55:51',NULL),
(34,'alditeher@gmail.com','alditeher','EVT-DLUKJII0',NULL,'pending',NULL,0,'2026-11-27 04:55:51',NULL),
(35,'alditeher@gmail.com','alditeher','EVT-GH1OCBQ0',NULL,'pending',NULL,0,'2026-11-27 04:55:51',NULL),
(36,'alditeher@gmail.com','alditeher','EVT-SJYG0DMF',NULL,'pending',NULL,0,'2026-11-27 04:55:51',NULL),
(37,'alditaher@gmail.com','feafwa','EVT-OZXERD6M',NULL,'pending',NULL,0,'2026-11-27 04:55:51',NULL),
(38,'alditaher@gmail.com','feafwa','EVT-AB5QXLOJ',NULL,'pending',NULL,0,'2026-11-27 04:55:51',NULL),
(39,'alditaher@gmail.com','feafwa','EVT-IBG45DBE',NULL,'pending',NULL,0,'2026-11-27 04:55:51',NULL),
(40,'alditaher@gmail.com','feafwa','EVT-SJR5ABZL',NULL,'pending',NULL,0,'2026-11-27 04:55:51',NULL),
(41,'akuokan03@gmail.com','OKAN','EVT-0CEAHYHR','uploads/bukti/bukti_EVT-0CEAHYHR.pdf','terkirim',NULL,0,'2026-11-27 04:56:15','2026-11-27 05:02:00'),
(42,'rifagendut05@gmail.com','rifa bangkit permana','EVT-NZA0OPIR','uploads/bukti/bukti_EVT-NZA0OPIR.pdf','terkirim',NULL,0,'2026-11-27 10:10:09','2026-11-27 10:19:05');
/*!40000 ALTER TABLE `email_queue` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `events`
--

DROP TABLE IF EXISTS `events`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `events` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `title` varchar(150) NOT NULL,
  `slug` varchar(180) NOT NULL,
  `description` text NOT NULL,
  `category` varchar(50) NOT NULL,
  `location` varchar(180) NOT NULL,
  `venue` varchar(180) DEFAULT NULL,
  `organizer` varchar(120) NOT NULL DEFAULT 'Penyelenggara Event',
  `event_date` datetime NOT NULL,
  `price` decimal(12,2) NOT NULL DEFAULT 0.00,
  `quota` int(10) unsigned NOT NULL DEFAULT 100,
  `image_url` varchar(2048) NOT NULL,
  `is_featured` tinyint(1) NOT NULL DEFAULT 0,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  `deleted_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `events_slug_unique` (`slug`),
  KEY `events_category_index` (`category`),
  KEY `events_event_date_index` (`event_date`),
  KEY `events_is_featured_index` (`is_featured`)
) ENGINE=InnoDB AUTO_INCREMENT=11 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `events`
--

LOCK TABLES `events` WRITE;
/*!40000 ALTER TABLE `events` DISABLE KEYS */;
INSERT INTO `events` VALUES
(1,'Jakarta Music Fest 2026','jakarta-music-fest-2026','Malam penuh energi bersama deretan musisi papan atas Indonesia. Nikmati panggung megah, tata cahaya spektakuler, dan pengalaman konser yang tak terlupakan bersama ribuan penggemar musik.','Musik','Istora Senayan, Jakarta',NULL,'Jakarta Music Production','2026-12-04 19:00:00',350000.00,500,'https://images.unsplash.com/photo-1501386761578-eac5c94b800a?auto=format&fit=crop&w=1200&q=80',1,'2026-11-20 09:20:15','2026-11-20 09:20:15',NULL),
(2,'Dewa 19 Reunion Night','dewa-19-reunion-night','Bernostalgia dengan lagu-lagu legendaris Dewa 19 dalam satu malam spesial. Rasakan atmosfer konser penuh emosi dan nyanyikan hits favorit Anda bersama seluruh penonton.','Musik','Indonesia Convention Exhibition, Tangerang',NULL,'Aquarius Musikindo','2026-12-20 20:00:00',450000.00,800,'https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?auto=format&fit=crop&w=1200&q=80',0,'2026-11-20 09:20:15','2026-11-20 09:20:15',NULL),
(3,'Liga Basket Nasional: Final','liga-basket-nasional-final','Saksikan duel sengit dua tim terbaik Indonesia dalam laga final Liga Basket Nasional. Dukungan langsung dari tribun akan menjadi energi tambahan bagi para pemain.','Olahraga','Gelora Bung Karno, Jakarta',NULL,'PB Perbasi','2026-11-27 18:30:00',150000.00,1200,'https://images.unsplash.com/photo-1546519638-68e109498ffc?auto=format&fit=crop&w=1200&q=80',1,'2026-11-20 09:20:15','2026-11-20 09:20:15',NULL),
(4,'Tech Innovation Summit 2026','tech-innovation-summit-2026','Konferensi teknologi tahunan yang mempertemukan founder, engineer, dan pemimpin industri. Ikuti keynote inspiratif, workshop praktis, serta sesi networking dengan komunitas teknologi Indonesia.','Teknologi','Jakarta Convention Center, Jakarta',NULL,'TechID Community','2026-12-11 09:00:00',250000.00,600,'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=1200&q=80',1,'2026-11-20 09:20:15','2026-11-20 09:20:15',NULL),
(5,'Jakarta Marathon 2026','jakarta-marathon-2026','Lari melintasi ikon-ikon kota Jakarta bersama ribuan pelari dari berbagai daerah. Tersedia kategori 5K, 10K, dan full marathon dengan rute yang sudah bersertifikasi.','Olahraga','Monumen Nasional, Jakarta',NULL,'Jakarta Running Club','2027-01-04 05:00:00',100000.00,3000,'https://images.unsplash.com/photo-1552674605-db6ffd4facb5?auto=format&fit=crop&w=1200&q=80',0,'2026-11-20 09:20:15','2026-11-20 09:20:15',NULL),
(6,'Seni Rupa: Warna Nusantara','seni-rupa-warna-nusantara','Pameran seni rupa kontemporer yang menampilkan karya perupa muda dari berbagai daerah. Jelajahi narasi warna, budaya, dan identitas Nusantara dalam instalasi yang imersif.','Seni','Museum MACAN, Jakarta',NULL,'Museum MACAN','2026-11-30 10:00:00',75000.00,250,'https://images.unsplash.com/photo-1531058020387-3be344556be6?auto=format&fit=crop&w=1200&q=80',1,'2026-11-20 09:20:15','2026-11-20 09:20:15',NULL),
(7,'Startup Connect Business Forum','startup-connect-business-forum','Forum bisnis untuk para founder, investor, dan profesional muda. Dapatkan insight tentang pendanaan, pertumbuhan bisnis, dan strategi membangun produk yang berkelanjutan.','Bisnis','The Ritz-Carlton, Jakarta',NULL,'Startup Indonesia','2026-12-08 13:00:00',300000.00,350,'https://images.unsplash.com/photo-1515187029135-18ee286d815b?auto=format&fit=crop&w=1200&q=80',0,'2026-11-20 09:20:15','2026-11-20 09:20:15',NULL),
(8,'Stand Up Comedy Night','stand-up-comedy-night','Malam penuh tawa bersama komika-komika terbaik tanah air. Materi segar, cerita relatable, dan interaksi langsung dengan penonton siap membuat malam Anda lebih ringan.','Hiburan','Balai Kartini, Jakarta',NULL,'Comedy Club Jakarta','2026-12-02 19:30:00',125000.00,400,'https://images.unsplash.com/photo-1503095396549-807759245b35?auto=format&fit=crop&w=1200&q=80',0,'2026-11-20 09:20:15','2026-11-20 09:20:15',NULL),
(9,'Wayang Kontemporer: Sang Kala','wayang-kontemporer-sang-kala','Pertunjukan wayang yang memadukan tradisi dan teknologi visual modern. Kisah Sang Kala dibawakan dengan pendekatan kontemporer untuk generasi baru pencinta budaya.','Budaya','Taman Ismail Marzuki, Jakarta',NULL,'TIM Jakarta','2026-12-25 19:00:00',85000.00,300,'https://images.unsplash.com/photo-1605648916319-cf082f7524a1?auto=format&fit=crop&w=1200&q=80',0,'2026-11-20 09:20:15','2026-11-20 09:20:15',NULL),
(10,'Konser Akustik Senja','konser-akustik-senja','Nikmati petikan gitar dan vokal hangat dalam konser akustik outdoor saat matahari terbenam. Suasana intim dengan kapasitas terbatas untuk pengalaman mendengarkan yang lebih dekat.','Musik','Taman Budaya, Bandung',NULL,'Senja Sounds','2026-11-25 17:00:00',180000.00,220,'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?auto=format&fit=crop&w=1200&q=80',0,'2026-11-20 09:20:15','2026-11-20 09:20:15',NULL);
/*!40000 ALTER TABLE `events` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `failed_jobs`
--

DROP TABLE IF EXISTS `failed_jobs`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `failed_jobs` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `uuid` varchar(255) NOT NULL,
  `connection` varchar(255) NOT NULL,
  `queue` varchar(255) NOT NULL,
  `payload` longtext NOT NULL,
  `exception` longtext NOT NULL,
  `failed_at` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `failed_jobs_uuid_unique` (`uuid`),
  KEY `failed_jobs_connection_queue_failed_at_index` (`connection`,`queue`,`failed_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `failed_jobs`
--

LOCK TABLES `failed_jobs` WRITE;
/*!40000 ALTER TABLE `failed_jobs` DISABLE KEYS */;
/*!40000 ALTER TABLE `failed_jobs` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `job_batches`
--

DROP TABLE IF EXISTS `job_batches`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `job_batches` (
  `id` varchar(255) NOT NULL,
  `name` varchar(255) NOT NULL,
  `total_jobs` int(11) NOT NULL,
  `pending_jobs` int(11) NOT NULL,
  `failed_jobs` int(11) NOT NULL,
  `failed_job_ids` longtext NOT NULL,
  `options` mediumtext DEFAULT NULL,
  `cancelled_at` int(11) DEFAULT NULL,
  `created_at` int(11) NOT NULL,
  `finished_at` int(11) DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `job_batches`
--

LOCK TABLES `job_batches` WRITE;
/*!40000 ALTER TABLE `job_batches` DISABLE KEYS */;
/*!40000 ALTER TABLE `job_batches` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `jobs`
--

DROP TABLE IF EXISTS `jobs`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `jobs` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `queue` varchar(255) NOT NULL,
  `payload` longtext NOT NULL,
  `attempts` smallint(5) unsigned NOT NULL,
  `reserved_at` int(10) unsigned DEFAULT NULL,
  `available_at` int(10) unsigned NOT NULL,
  `created_at` int(10) unsigned NOT NULL,
  PRIMARY KEY (`id`),
  KEY `jobs_queue_index` (`queue`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `jobs`
--

LOCK TABLES `jobs` WRITE;
/*!40000 ALTER TABLE `jobs` DISABLE KEYS */;
/*!40000 ALTER TABLE `jobs` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `migrations`
--

DROP TABLE IF EXISTS `migrations`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `migrations` (
  `id` int(10) unsigned NOT NULL AUTO_INCREMENT,
  `migration` varchar(255) NOT NULL,
  `batch` int(11) NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=29 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `migrations`
--

LOCK TABLES `migrations` WRITE;
/*!40000 ALTER TABLE `migrations` DISABLE KEYS */;
INSERT INTO `migrations` VALUES
(1,'0001_01_01_000000_create_users_table',1),
(2,'0001_01_01_000001_create_cache_table',1),
(3,'0001_01_01_000002_create_jobs_table',1),
(4,'2026_11_12_031550_create_personal_access_tokens_table',1),
(5,'2026_11_12_040000_add_role_to_users_table',1),
(6,'2026_11_12_040100_create_events_table',1),
(7,'2026_11_12_040200_create_tamu_table',1),
(8,'2026_11_12_040300_add_organizer_to_events_table',1),
(9,'2026_11_13_000000_add_venue_to_events_table',1),
(10,'2026_11_13_020000_create_city_images_table',1),
(11,'2026_11_13_030000_create_bracelet_orders_table',1),
(12,'2026_11_13_080000_create_contact_messages_table',1),
(13,'2026_11_13_090000_add_profile_fields_to_users_table',1),
(14,'2026_11_13_100000_remove_otp_fields_from_users_table',1),
(15,'2026_11_14_124538_create_bracelet_page_tables',1),
(16,'2026_11_14_131920_create_wishlists_table',1),
(17,'2026_11_14_135930_add_payment_status_to_tamu_table',1),
(18,'2026_11_14_135934_add_soft_deletes_to_events_table',1),
(19,'2026_11_14_135936_create_audit_logs_table',1),
(20,'2026_11_14_135939_add_assigned_event_id_to_users_table',1),
(21,'2026_11_14_150000_add_user_id_to_bracelet_orders_table',1),
(22,'2026_11_21_000000_add_ticket_flow_to_tamu_table',2),
(23,'2026_11_21_010000_create_payment_methods_table',3),
(24,'2026_11_21_120000_create_categories_table',4),
(25,'2026_11_21_120001_create_articles_table',4),
(26,'2026_11_21_165228_add_region_to_articles_table',5),
(27,'2026_11_26_100000_create_email_queue_table',6),
(28,'2026_11_26_110000_add_kirim_email_to_tamu_table',7);
/*!40000 ALTER TABLE `migrations` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `password_reset_tokens`
--

DROP TABLE IF EXISTS `password_reset_tokens`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `password_reset_tokens` (
  `email` varchar(255) NOT NULL,
  `token` varchar(255) NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `password_reset_tokens`
--

LOCK TABLES `password_reset_tokens` WRITE;
/*!40000 ALTER TABLE `password_reset_tokens` DISABLE KEYS */;
/*!40000 ALTER TABLE `password_reset_tokens` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `payment_methods`
--

DROP TABLE IF EXISTS `payment_methods`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `payment_methods` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `code` varchar(30) NOT NULL,
  `name` varchar(60) NOT NULL,
  `instructions` text DEFAULT NULL,
  `is_active` tinyint(1) NOT NULL DEFAULT 1,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `payment_methods_code_unique` (`code`)
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `payment_methods`
--

LOCK TABLES `payment_methods` WRITE;
/*!40000 ALTER TABLE `payment_methods` DISABLE KEYS */;
INSERT INTO `payment_methods` VALUES
(1,'transfer','Transfer Bank','Transfer ke rekening BCA 1234567890 a.n. Texora',1,'2026-11-21 08:12:08','2026-11-21 08:12:08'),
(2,'qris','QRIS','Scan kode QRIS yang tersedia.',1,'2026-11-21 08:12:08','2026-11-21 08:12:08'),
(3,'dana','DANA','Kirim ke 081234567890 (DANA).',1,'2026-11-21 08:12:08','2026-11-21 08:12:08'),
(4,'ovo','OVO','Kirim ke 081234567890 (OVO).',1,'2026-11-21 08:12:08','2026-11-21 08:12:08'),
(5,'gopay','GoPay','Kirim ke 081234567890 (GoPay).',1,'2026-11-21 08:12:08','2026-11-21 08:12:08');
/*!40000 ALTER TABLE `payment_methods` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `personal_access_tokens`
--

DROP TABLE IF EXISTS `personal_access_tokens`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `personal_access_tokens` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `tokenable_type` varchar(255) NOT NULL,
  `tokenable_id` bigint(20) unsigned NOT NULL,
  `name` text NOT NULL,
  `token` varchar(64) NOT NULL,
  `abilities` text DEFAULT NULL,
  `last_used_at` timestamp NULL DEFAULT NULL,
  `expires_at` timestamp NULL DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `personal_access_tokens_token_unique` (`token`),
  KEY `personal_access_tokens_tokenable_type_tokenable_id_index` (`tokenable_type`,`tokenable_id`),
  KEY `personal_access_tokens_expires_at_index` (`expires_at`)
) ENGINE=InnoDB AUTO_INCREMENT=62 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `personal_access_tokens`
--

LOCK TABLES `personal_access_tokens` WRITE;
/*!40000 ALTER TABLE `personal_access_tokens` DISABLE KEYS */;
INSERT INTO `personal_access_tokens` VALUES
(1,'App\\Models\\User',1,'react-web','cf62c947fec3509ad2829fb6f34ca953b8b7710077c833ad1033f9c60ecaef4c','[\"*\"]','2026-11-20 09:20:42',NULL,'2026-11-20 09:20:39','2026-11-20 09:20:42'),
(2,'App\\Models\\User',2,'react-web','89beea5ee5254b1233e1b5209b14590beac3c08e67cf8ab142534b953dd99636','[\"*\"]','2026-11-20 09:20:57',NULL,'2026-11-20 09:20:54','2026-11-20 09:20:57'),
(3,'App\\Models\\User',1,'react-web','4d116f725f8d5c203cf420bd73917254824b432daa67ace8be7a30ffa5aa416b','[\"*\"]','2026-11-20 09:30:30',NULL,'2026-11-20 09:30:28','2026-11-20 09:30:30'),
(4,'App\\Models\\User',2,'react-web','46c772ce619e821f1124e06cdc9e07abf040c89de5b1535cc9074812e84cde1b','[\"*\"]','2026-11-20 09:30:30',NULL,'2026-11-20 09:30:29','2026-11-20 09:30:30'),
(6,'App\\Models\\User',1,'react-web','303dbc65928d768b0c90b92ebbcb8643ebc4249529c1e7fb24faf3c6398a7cd1','[\"*\"]',NULL,NULL,'2026-11-21 09:38:04','2026-11-21 09:38:04'),
(7,'App\\Models\\User',1,'react-web','5ff394997d3f1e81a56d730b82bb311c52b9b52efd788ebc6433d158c4932259','[\"*\"]',NULL,NULL,'2026-11-21 09:38:26','2026-11-21 09:38:26'),
(8,'App\\Models\\User',1,'react-web','138777eef936d0fc5c4f1247e47105d5108222c4f7b8301b790da591800b5155','[\"*\"]','2026-11-21 09:38:42',NULL,'2026-11-21 09:38:42','2026-11-21 09:38:42'),
(9,'App\\Models\\User',1,'react-web','0ed31d3b911fbbcbb7768bad2e89db170b3710beaff369c2f8a89884526eac31','[\"*\"]','2026-11-21 09:38:48',NULL,'2026-11-21 09:38:48','2026-11-21 09:38:48'),
(10,'App\\Models\\User',1,'react-web','84c477422405aff44f86159ef63f07fde4ad20209f12b415b7ec8c563b2bfb0d','[\"*\"]','2026-11-21 09:38:53',NULL,'2026-11-21 09:38:53','2026-11-21 09:38:53'),
(11,'App\\Models\\User',1,'react-web','219b3aa62ec9f400af943a30cf44992ce008df3347e9531870cb99f1f900151f','[\"*\"]','2026-11-21 09:46:39',NULL,'2026-11-21 09:46:39','2026-11-21 09:46:39'),
(12,'App\\Models\\User',1,'react-web','6b6196900d01cead04134402e27e1a64852cffc9b925b944db28188559da23f4','[\"*\"]','2026-11-21 09:47:18',NULL,'2026-11-21 09:47:18','2026-11-21 09:47:18'),
(14,'App\\Models\\User',1,'react-web','c1e6fb14ed6bbf2ddc0f4f597a058191d1e1c071fd09f65a91f36ead1b869ddb','[\"*\"]','2026-11-21 10:04:16',NULL,'2026-11-21 10:04:16','2026-11-21 10:04:16'),
(16,'App\\Models\\User',1,'react-web','ffa6605390776749591a0f1fd3ce57fe6a98941fa111bcb7104c6361d228ccf4','[\"*\"]','2026-11-21 10:27:59',NULL,'2026-11-21 10:27:58','2026-11-21 10:27:59'),
(18,'App\\Models\\User',4,'react-web','b46ee809afb45361e2cdde3b28f0256ad66892f3187fc75212781dc2cd1d16a1','[\"*\"]','2026-11-21 13:31:21',NULL,'2026-11-21 10:30:23','2026-11-21 13:31:21'),
(20,'App\\Models\\User',1,'react-web','95281cc9df776bff8e7b9549b60b5f56c8f0943dc7e554d667f721874f1a0c61','[\"*\"]','2026-11-23 02:28:56',NULL,'2026-11-23 02:27:38','2026-11-23 02:28:56'),
(22,'App\\Models\\User',1,'react-web','6ae5cd26a0d17fb030541c63ae21a6c569dfc0d26754dacfd45d4f5adaf608eb','[\"*\"]','2026-11-24 01:17:09',NULL,'2026-11-24 01:17:09','2026-11-24 01:17:09'),
(23,'App\\Models\\User',2,'react-web','62629a80bb7dc4f23499ab2c27672fbebca358831ce6737c8dce51d291460d00','[\"*\"]','2026-11-24 01:22:16',NULL,'2026-11-24 01:21:03','2026-11-24 01:22:16'),
(28,'App\\Models\\User',2,'react-web','29c89a1228082510edb0edc0e326c9f99d0c8a72f5ce08093d9bbb0e23bb1212','[\"*\"]','2026-11-24 01:50:55',NULL,'2026-11-24 01:50:55','2026-11-24 01:50:55'),
(29,'App\\Models\\User',2,'react-web','397a44bf7774b7b420eb2843673cefdd004bedabac6bc1aa9248d7a5794e3892','[\"*\"]','2026-11-24 01:51:15',NULL,'2026-11-24 01:51:15','2026-11-24 01:51:15'),
(41,'App\\Models\\User',1,'react-web','6c0ea543850c2f59d21d418e11b93bdef8260df1898e651f26e4233bb80e0e1f','[\"*\"]','2026-11-26 11:07:06',NULL,'2026-11-26 10:22:12','2026-11-26 11:07:06'),
(42,'App\\Models\\User',10,'react-web','07db0b503ad10a8106cf77fbc05c697c52676aecc28018c5fd5223b5ab517fd3','[\"*\"]','2026-11-27 02:31:19',NULL,'2026-11-26 11:09:00','2026-11-27 02:31:19'),
(43,'App\\Models\\User',11,'react-web','76300dae4e143c98dcb6b0aaac97c0dd1871829b82e65daa6f5ed44dc44491cc','[\"*\"]','2026-11-27 02:35:06',NULL,'2026-11-27 02:34:32','2026-11-27 02:35:06'),
(44,'App\\Models\\User',1,'react-web','cd07c00b9d092f3c33cca542ac692690e54e952e179b474cfc0e0418969c182e','[\"*\"]','2026-11-27 02:40:14',NULL,'2026-11-27 02:36:35','2026-11-27 02:40:14'),
(45,'App\\Models\\User',12,'react-web','e5e3f8c7f912b2eb282e847fc949af4abc30b757b059162faf4f21a7465f9919','[\"*\"]','2026-11-27 02:55:07',NULL,'2026-11-27 02:54:37','2026-11-27 02:55:07'),
(46,'App\\Models\\User',1,'react-web','f64245689cd054643b5ddc1ed2472f62caae2e4e07047cb1ada0e8c9a6738eb4','[\"*\"]','2026-11-27 03:13:03',NULL,'2026-11-27 02:55:49','2026-11-27 03:13:03'),
(47,'App\\Models\\User',1,'react-web','1e1c102b90d9593a5d07b55bf516a9281eb9fc06ba2b01f6a13146bab6234e1b','[\"*\"]','2026-11-27 03:48:52',NULL,'2026-11-27 03:44:14','2026-11-27 03:48:52'),
(48,'App\\Models\\User',1,'react-web','00ddf689302a695390e77b6121d44c12a8217f77b7c0a9dbbcae975f658dd201','[\"*\"]','2026-11-27 03:58:08',NULL,'2026-11-27 03:50:59','2026-11-27 03:58:08'),
(49,'App\\Models\\User',2,'react-web','867578183339885aeafaaf0d93b6213810618777ed4c99d52c8ffcfa17a621ac','[\"*\"]','2026-11-27 04:07:53',NULL,'2026-11-27 04:00:54','2026-11-27 04:07:53'),
(50,'App\\Models\\User',1,'react-web','a61b12bafcf08af9dca05f8b91a847bb777dddf769afdf1b783402b4e78bbdcf','[\"*\"]','2026-11-27 04:09:00',NULL,'2026-11-27 04:08:35','2026-11-27 04:09:00'),
(51,'App\\Models\\User',2,'react-web','f5d3b3ce5492103333c26548f2f27f9e00116423a7c60f751a8691d8d841b2d5','[\"*\"]','2026-11-27 04:41:55',NULL,'2026-11-27 04:10:30','2026-11-27 04:41:55'),
(52,'App\\Models\\User',2,'react-web','c5de5e0a9216c16cfb8aea76bb117855a2b4a2019253fb5ead40d7ea545b42a1','[\"*\"]','2026-11-27 04:47:52',NULL,'2026-11-27 04:47:51','2026-11-27 04:47:52'),
(53,'App\\Models\\User',13,'react-web','682bd14fdc9396e0fac35531a628e5b2d26c07100c3150fbc1c068851a3dc3c2','[\"*\"]','2026-11-27 04:52:23',NULL,'2026-11-27 04:50:44','2026-11-27 04:52:23'),
(54,'App\\Models\\User',1,'react-web','54a94bc1cd5a2c8b8a9f4e735f7bf8abb2e00b73a16481a8371d91f3c684f328','[\"*\"]','2026-11-27 05:00:11',NULL,'2026-11-27 04:53:53','2026-11-27 05:00:11'),
(55,'App\\Models\\User',2,'react-web','57d232edee9fe9c1cfdb96725268fcee58d94118a0f17b0f435ae3f1396f06bd','[\"*\"]','2026-11-27 10:00:28',NULL,'2026-11-27 05:03:17','2026-11-27 10:00:28'),
(56,'App\\Models\\User',1,'react-web','aa261c84ac8950855ca359df36499126b41e85428b2967fd1dcf7ddd897f97e2','[\"*\"]','2026-11-27 10:08:12',NULL,'2026-11-27 10:00:55','2026-11-27 10:08:12'),
(57,'App\\Models\\User',1,'react-web','8af6f97a82761791bb5bf1a6ca6a0cd643aadf84ff842d2d2e3a1997aed118bf','[\"*\"]','2026-11-27 10:07:38',NULL,'2026-11-27 10:07:22','2026-11-27 10:07:38'),
(58,'App\\Models\\User',12,'react-web','2930287aa769547a70abcd8774e8b07e5175a6aedb3331a36e86e9367e85ce90','[\"*\"]','2026-11-27 10:09:02',NULL,'2026-11-27 10:08:42','2026-11-27 10:09:02'),
(59,'App\\Models\\User',1,'react-web','923bfd78ad31c3acb35193e22f0afdc4fb0a4d6051e1827148c474dd05bb4d0b','[\"*\"]','2026-11-27 10:19:06',NULL,'2026-11-27 10:09:59','2026-11-27 10:19:06'),
(60,'App\\Models\\User',1,'react-web','1b75bec651b82b394313f765e6299761acd67b100a79682479e9b64a3ef5f5ee','[\"*\"]','2026-11-27 10:19:24',NULL,'2026-11-27 10:19:06','2026-11-27 10:19:24'),
(61,'App\\Models\\User',2,'react-web','4b41f658a2c2aacad14395cf065bebb374542c53539077410e938611e75329fb','[\"*\"]','2026-11-27 10:21:25',NULL,'2026-11-27 10:21:13','2026-11-27 10:21:25');
/*!40000 ALTER TABLE `personal_access_tokens` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `sessions`
--

DROP TABLE IF EXISTS `sessions`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `sessions` (
  `id` varchar(255) NOT NULL,
  `user_id` bigint(20) unsigned DEFAULT NULL,
  `ip_address` varchar(45) DEFAULT NULL,
  `user_agent` text DEFAULT NULL,
  `payload` longtext NOT NULL,
  `last_activity` int(11) NOT NULL,
  PRIMARY KEY (`id`),
  KEY `sessions_user_id_index` (`user_id`),
  KEY `sessions_last_activity_index` (`last_activity`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `sessions`
--

LOCK TABLES `sessions` WRITE;
/*!40000 ALTER TABLE `sessions` DISABLE KEYS */;
/*!40000 ALTER TABLE `sessions` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `tamu`
--

DROP TABLE IF EXISTS `tamu`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `tamu` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `event_id` bigint(20) unsigned NOT NULL,
  `ticket_type` varchar(20) NOT NULL DEFAULT 'regular',
  `quantity` int(10) unsigned NOT NULL DEFAULT 1,
  `ticket_code` varchar(30) NOT NULL,
  `name` varchar(120) NOT NULL,
  `email` varchar(150) NOT NULL,
  `kirim_email` tinyint(1) NOT NULL DEFAULT 1,
  `phone` varchar(30) NOT NULL,
  `qr_token` char(36) NOT NULL,
  `qr_image` longtext DEFAULT NULL,
  `status` varchar(20) NOT NULL DEFAULT 'belum_hadir',
  `payment_status` varchar(20) NOT NULL DEFAULT 'paid',
  `payment_method` varchar(30) DEFAULT NULL,
  `payment_proof` varchar(255) DEFAULT NULL,
  `payment_note` varchar(255) DEFAULT NULL,
  `checked_in_at` timestamp NULL DEFAULT NULL,
  `checked_in_by` bigint(20) unsigned DEFAULT NULL,
  `email_sent_at` timestamp NULL DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `tamu_ticket_code_unique` (`ticket_code`),
  UNIQUE KEY `tamu_qr_token_unique` (`qr_token`),
  KEY `tamu_checked_in_by_foreign` (`checked_in_by`),
  KEY `tamu_event_id_status_index` (`event_id`,`status`),
  KEY `tamu_email_index` (`email`),
  KEY `tamu_status_index` (`status`),
  CONSTRAINT `tamu_checked_in_by_foreign` FOREIGN KEY (`checked_in_by`) REFERENCES `users` (`id`) ON DELETE SET NULL,
  CONSTRAINT `tamu_event_id_foreign` FOREIGN KEY (`event_id`) REFERENCES `events` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=50 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `tamu`
--

LOCK TABLES `tamu` WRITE;
/*!40000 ALTER TABLE `tamu` DISABLE KEYS */;
INSERT INTO `tamu` VALUES
(1,1,'regular',1,'EVT-DEMO001','Alya Putri','alya.putri@example.com',1,'081234567801','da3918ae-818d-48d4-b7fa-6a834b1b59ac','data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAWgAAAFoAQAAAABSnlx4AAACzUlEQVR4Xu2ZMdLqMAyExVCk5Ag5So6WHC1HyRFSUjD47a5sw/9482Zo5OLXFhCsT2l2JMvGyjeyvxf+q6Q/9Vvou7lufMDKYdMPwJajEkvS8fRVqwfoC2I2n3Z9mq37XLSyIiRiS3oE/aRPTlOne7ljFSFADBkfkh5Hl4fJwnN6VAu7l0mPp0tzDrWHFfip/KSH0oXi0oWQ02UzmiqIL+JK0gNoc91oqmIfD5VIOp7uYqx62Tuj71tdScfTbxCXTvz0QVyjHjU5k/QYen0NdrO+0AdN7U+DOE0lk3Q4rXLaTRMeaZ2O0P5KbZGv2ks6nPbRgRNDcedQaRdODEf3soboZdKxNCsNH7zuoYU2K78LUL0JgrtJj6FpIcZumeqb01L6BVBzN+kx9KY9qZvqaW4qS+5umiqSHkB3uXPFt6u60oOtD3YlHUEjxmbnXsJUU8mxwDR2e36vtKRjaUKlxWzx7Up0TTPjLWrSI2j2OEK3dj0nL5HPZUE/5++ko2lG298MRbWnxJfN9BJKOpr2WD+7iva0OupBU01OOppmganr+b8LNvs/EBsphSqZ9Cgaan1wr7TcJaAWaXzRknQ8za2o0EvGVkCMQZwh2AcLpwpX0tG0Ptfm5Wa1IcK5mk/6wfQl6XDaIcQ4z3HJN6d1Z8lpsDtuOh0xNekhtCwkbYCYxpKrUwVtfr53zaRDaTp3+qGoFA0TnuYvmn28KM3LpCNplpNEL1FpEwMbC4yno40RvhGhpKPpLhUYup7f8hRUWisw9zvpAfS9Gqk+KIgWaqrwzghTxawl6XgaPkGIQVzyGcIl2r1UOOlwmjEZxpg2J29/qrSexpJLehx9lZc0VSs0zx9OXada0kPpp/YsVRqdw3mJg13tjB9eJh1CE6GFHLI1beMnQdMD3f3XLpV0CK2AVcOQ5j9Xmsr2V3Bwequ0pEPpb5T0p5L+1Hf0H8SxCKba50nnAAAAAElFTkSuQmCC','hadir','paid',NULL,NULL,NULL,'2026-11-20 09:00:17',1,'2026-11-19 09:20:17','2026-11-20 09:20:17','2026-11-27 04:55:52'),
(2,1,'regular',1,'EVT-DEMO002','Bima Pratama','bima.pratama@example.com',1,'081234567802','e2168a5e-dafa-466c-8ea9-0b24b9c6a590','data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAWgAAAFoAQAAAABSnlx4AAACwklEQVR4Xu2aMY7jMAxFGWyRMkfwUXw0+Wg+io8wZYogWv5PypmZAAukoYr9v9KSj24+SDHasf6J7HfgnxL9rv+Fvlvodv8ToS+zS2eE/9zWI4lVdD0d0OH006ztZtfOw/J1faBsPUaZ6An0Ez6BZshzD7O+0csnOtFThojoiTQgP/QeuaTjQ6Ln05ceELx0Rae1LnomjQxDzPktxfoh0CREz6AzylvKQ8f7IQnR9fQpemkrnANkC1c9p1+I6Ho65yBNbSzjHDxi1YPiEF6KrqZpWPZVmEovr54856DoGXTmbHgJCyPXsVXA5jBU9ASanda4z0Woo4ymRmpfWAaJrqajwQD6wbWMDQ+dxg+93BVdTls6x5br2L952M1A8zCWCdHVNIdd242LXb7KwTlX9l6uFya6nsZvV+MLKYwMU93dnqvDD4mup4eFMNVsGZNxYcvFh5haRZfTaDAfdp7jAxBycK25l1mGJuxjDooupU8vIYQGHS33NgdFl9PRYA64lzwgwrJw9xHrhegZNNop5mDz2DcLGUHLERZdTyPkXRTahoVbRkhnUnQClbTLQ/zt6hE4h8noR1q4rQe9xRdFV9N803ELx88kLBOkYWHWRwpeiq6lw0v/7YqW4y0FGeYgD15mo/dEl9Nwzmzs3+kcFSkv44dET6HhHMVOsxv/RmRbURZPDGNEip5Dt3wq5fhLC8ctZQtAMqLr6WfOQRi2OZf/zQBlhE346kvRZfQplpk7F/XZYKepOIiupu9AXDeucYbrCi3HMuPl5L0HoHXR9TS6qPe8kzaLVx537sg37vQSEl1Ps51g2IVXEd3F+MvrCgK9raIn0mkqc4zglqKunRHRE2lMPQhewlQOxDPy20vRNTQDmIPotB1zMDrN+FcIrR/hrteLLqctFDTF+j0aLF6CUBadJrqU/kSi3yX6XZ/RfwEEIFl7NJxkAQAAAABJRU5ErkJggg==','belum_hadir','paid',NULL,NULL,NULL,NULL,NULL,'2026-11-19 09:20:17','2026-11-20 09:20:17','2026-11-27 04:55:53'),
(3,4,'regular',1,'EVT-DEMO003','Citra Lestari','citra.lestari@example.com',1,'081234567803','3221bcf0-aeed-4138-b6f6-59b4d1e2ecc8','data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAWgAAAFoAQAAAABSnlx4AAAC00lEQVR4Xu2YMZIbMQwEcXWBQj1hn7JPWz1tn8InKLzgSjBmhqR1VtlVSsDAQCIKaDCZAjlL83fC/kz8M4p+jf+F/jLFtS+2+wX5g+UHdmud2IvOpz+Zb1cubkHbZ6e/7MMDalcSt6JX0A/oBDoWx7l5l9CjTVpS5qKX0v5tqmERGdHaqOj19AcGLBahpUSNzN+1LDqFRgapaItz0EZbaIlQv7+emkVn0MzBQ5DeR9vTohNF59MzUGNccEuFmdCkhYQzis6n+zkIUTFpQTuMnd/RNvuHlkVn0jgHn+6ks38dge5GHCPnjKLTaYh1nJKwDxhSO76OuGgSVFoWnUrPWl80u2CBfml5btgGoha9hI4/Afl0DDLivY0l53VVdDrt0sm/DG1U7vEERdzZb0UvoL+l3JVvcGhT5pyfScNeFL2INjyVGj2E8WUBNecQctGj6GxaH0V7M73B2aZ8XE5yeMxwR2hZdDKNAYvVHXcStKR1iGh87sHI2QWrW9FraA1Y0KwxjpEJmXkO/tay6FzaOFfGUy+sA+YKGUroc+FFL6DHgCEODBhF5aQ9JOrPl4Wic2nT5cTryu+4rvDEwFsKG/FALHoJzdouCZHq15WjLYAQldv1W6roVJpzFRK6tLRQTn6ucdK0kbOt6HQak8ZzEJcTamzpNCFluvJFJ9NweBww0NASooaHmB9ObGNr0dl0TxmPP2mJ/tM4chHy313LotNp5GQd4LZBR7+rBDNBmX1oWXQujcNOJvsWqsk6QEuEMtS76HR6BuhINZ2D0FJ0LPh9W/QCGmccQtABYHi+DkFmlYpOpzFg7pDQ6efGyOn4m20sF51OP6CcIAgmKBYszXPwp+MoegVttkm52w51CY1S0Stpo4TN6PCOYfXCTAxrXvQC2hGtfwsRMhjxgHRvte75vOh8GkWDhwDNucJfSsh9zo0/fdKKTqXfiaJfo+jXeI/+BYRZtBRhOpuEAAAAAElFTkSuQmCC','belum_hadir','paid',NULL,NULL,NULL,NULL,NULL,NULL,'2026-11-20 09:20:17','2026-11-27 04:55:54'),
(4,3,'regular',1,'EVT-DEMO004','Dimas Saputra','dimas.saputra@example.com',1,'081234567804','26099532-fcb9-4eff-8268-c2e2d0311cd8','data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAWgAAAFoAQAAAABSnlx4AAAC1UlEQVR4Xu2aMY4bMQxFGbhw6SPkKD7azNFylDmCSxeGFb5Paha2gQDbcBYIWWmoJzUfpL5k2/hO2Hvin9H0Z/wv9N0iLveTfy5/fHh6mg9+384Q63VL4tp0PX0iN7bL3X4NT20XfZMZD88sDGJZ0wfQT3RyWgNzCYGI83gaWl7Qu+lD6fGIlEK0TXWbPp4e0nKHxq3pH0BLvC0rzSEKDMjOD5Zqo/HRNZsuocmYPMTseu+DJJqup/dAVIzdSDMRlfYSTdfTUVcXIFcu299uxImsvabr6QeQuYTU1UDLFPVmGozcKLRsupYe2eziTJL/zoFENfogG7nMTVfTKIeWsg4aAPnAwvO5qNLbRW26nFbK6IPUFcHdFXXjZQEtz4Mdp/JN19J83Eg5OysNOjcyqct008X0l4R8r4Ji2eCtIU8prW+6nFbKMHbyEB4xp/uS1iupaLqaxr1pUu1vUHJ7+9NGqj1lmi6nCfzBjYndTLh1sFlyX6I2fQTtlyLTFQgJZR0i0FKXWEXTR9De/lynPeS/mdPdNaZyfdPVNA8KIRhzY3j7I7+gLlOoG48OTR9BCxrhvxcGKjBEPWnZy5nWdDlthA4n81Nqh6Tu6mbi9d2n6UIaZCqXzz2CUFcFtoWZcKbpajqeDwTREMemL0PUrD2nH/N37qZraRm7WVc2Dyefi8OJU8pY1vQhNAU2UkIqzdQQWZbGbtO7D6OmD6Fdp2m7UQ4JLX+9Wyk5PMTS9BE0c9fZ7IySCyguRSsro/aaLqf3oJx0Sp39Q6KqM9qVKcncdDktyCONnY+oKw/URctrHlfLaLqepg/OuTAThJ9SNh+ABloSTdfT2Qf34ypPKUuHl/HWNZs+gjYcg+Y23ZeAQkdr+lD6SbPb1AdTQNWehf9emz6CllTRB6UcGTVElRzrY9loup62CNWVR5xSrJfD039JseZZaU2X0t+Jpj+j6c/4Hv0XeVlfAQIRD2gAAAAASUVORK5CYII=','hadir','paid',NULL,NULL,NULL,'2026-11-20 08:39:17',1,'2026-11-27 05:00:59','2026-11-20 09:20:17','2026-11-27 05:00:59'),
(5,6,'regular',1,'EVT-DEMO005','Eka Maharani','eka.maharani@example.com',1,'081234567805','90ef6e95-e3ab-4557-a710-752bd46cbc55','data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAWgAAAFoAQAAAABSnlx4AAACw0lEQVR4Xu2ZMW7DMAxFGXTI6CPoKD5afDQfxUfwmCEoy/9JOUkNFMhCDeVfQlNPWj5I0Y7oJ5LfiT9V9Fn/hb6La7p/fdvPvMn1If2QyLjmovPpL+a3icFi2/RxQdDioHmbSCxFj6DdsAlrqmvbr7YkN9VdjoOwVPRIGnVlKas0FJjR5uVFnwcVPZS2AjNoE7GMuoVFD6cVijVa6PvhpcBU2Kynrll0Co2UxAxhqe0cBFF0Pn0IXtqa7uiDTkfmUNH5dPRBmOoTXmTYECneW+JeFp1JEzLt/lK0gjbXbiugtwBeFp1NX7AcdYVAsQ0Fhow8NRedTmPN1PxdaGGBKQc7fmLgVBHDX9EDaEbuJeqKowPoCcOfV9rD3S06m441OIbRQWJNYxsC0wXuFp1Ou5dIxVo31WrPIdgMFT2AhhZp7iVodsYbpgpmXlT0IFpisFOMDqDX5oFdYDFMvHhZdBZN51BXmCHUAr4LgYa70IRq7Hda0Zk0bynrg73ZbXLFLtRez/SpougBtLLAjvm7v7vCVAgBvES26GSaVfR+OT1idGClwWa/wIoeQWPaNqGc4CXfXXFv9aDxRBxUdDbtzS7WUGCxf42McD8PKjqdpsywHSkYxv1YY8aeN58hTEXn05EKU/1ygqkRqE8VZmrR6TRmCCpGveYTwyLSB7uix9JumENN3dRZeTl5QxSvvaKH0GIFhm9wlrKSc3cRfBOKbVr0KNqHbJrKy4mmeiDMvFRa0Wn0ofiQLbyu4KXwmym8/PUNr+g0GmsQ311Rafw3yNZ8sGMAU83movPp3vU46lmB9cFOe2eEl3S36AE0e9zTsD0KLDIUTrRtRQ+kYaH1QYXMVA13PWNM0QNp+zE6IF3xiHsLqLfIogfQeNTNDXvSUXJGb8e2otNpccXEIC32ry2+ynG/9korOpX+REWfVfRZn9E/48CP+a/r/GIAAAAASUVORK5CYII=','belum_hadir','paid',NULL,NULL,NULL,NULL,NULL,'2026-11-27 10:19:37','2026-11-20 09:20:17','2026-11-27 10:19:37'),
(6,7,'regular',1,'EVT-DEMO006','Fajar Nugroho','fajar.nugroho@example.com',1,'081234567806','ba4f2d2e-dafe-4fa3-9d5e-c14f5f712f29','data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAWgAAAFoAQAAAABSnlx4AAACuElEQVR4Xu2ZMW7kMAxFtUgxpY/go/honqP5KDrClCmC5fJ/0nKSQRaYhlpgP4uEFp/cfJD68jR7Jdr3hb+G6Of4X+j3FrGY/fZ/W1/sgwur2ccvw0oSm+h6+o0y9eW9eW1HDmg/GrexROIuegadElLU/VgfN0qYkS/yRPRUOpN2Q8u5qL5N9D9FA2recohHixXRM2mWQBvmYG+g/c8Pc1B0KY0CatDSl0LUL0kSouvpK1y5sA5p9VqIul2E6HraBbOjMexO28185UCkq+DzLrqejna6ar6OFQPEEXms56wUXU7HXcj6dSblZAQED8HeszylRFfTjV1EP5eHE6udA9G1FD2RtjyTcGXFElvOe6+x5VBa8NFB9Bw642ywx3l3jfHH/dccFF1KAwrlED71KKon65iDQ2bR5fQbx5/lceW1GIiXqD4QRU+jHbQDgtFDZIMZDyen2xZNKHoGHR7iWHPYocFwJoFmp3EyQksP0dV0dhqMAgXrYR32cw5+thei62nDF9KQMKYeVPMktpHGkugJdBxOloKh0zj+uA0lj2i53USX06HlZmfSKSG2pYfwgegvwBtFl9PMHFpAe2AgYupBQgjpNDsNbxRdTrPT4CEaTql0DKid/tvGiuhqGoJBuYjPyhnNH4LbRE+gxxUINWoZhPceSrAOqbeJLqc57BBoJx5O/GZqR4jqdA8zIXoCjUBm6b8jQe+FdaCooF1v0dU0tcT4i58ZcDhFy6W6SFASPYMeQf8NMxGQb8u76yWz6Gr6nIO03UnjeestrUM6chM9gR6XIl5ZM3HlenbaFjIjEV1Pp2Dp5+JMGmYilUYiejLtsdJtp4SxwsmYc1D0HBrtNGqwDmPFOCK/aim6iDbEaLDWbni+00OwZKLn0S0iO42issFCy2i5BnVF19OvhOjnEP0cr9F/AJDSq8Ayr9IlAAAAAElFTkSuQmCC','belum_hadir','paid',NULL,NULL,NULL,NULL,NULL,'2026-11-27 10:19:48','2026-11-20 09:20:17','2026-11-27 10:19:48'),
(7,8,'regular',1,'EVT-DEMO007','Gita Permata','gita.permata@example.com',1,'081234567807','ce2da8b6-a5b2-4886-bf9d-68ecdda93591','data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAWgAAAFoAQAAAABSnlx4AAACwklEQVR4Xu2aMW7rQAxEaaRwqSPoKD6adDQdZY/g0oVhhjPkSokdBHDDDRBOE37yrZsBuVzhi74jeU78qqJf9V/om7gmT2wWftjfVWbVOwqXFsSl6HwaNdU2oYboer6fPIMSaP+htegR9IOGTTc5IYVjCMzdPQO/ix5MQ6BNsmwzO63ov0EfFrLBZGbLyaJFj6ThncLCh/CWOtNLJM1L0iSKHkGLa4Kpyr56DoIoOp8+5J02+/llg6kPeHmo6BE05qCc0VcWcCAi9HuLNK6rogfQ0U6qfZ/j64g0J+Pam7DoEbTApy2cE3Yaj+lVxE1lyyFTdDbN8ad4svJPvF0xByeuFwYpTEXLFZ1Pc8Y1msbAj21u4bdjRWfTN2LxFjJovvKrHIUfci/NRyl6AP3BqPVPpdAJwcze81JMxqKzacoisxCLwuY0pp7TFtBvYEWPoA8voV7zHQI0b7Ldy6ITab+lvIY52HsP7iqgxkUcmaLzaUDa+HZFp/VHkc/ByPBY0ek03qW2xlnNaOxzveWs9yCU3GYtOp12AaIuPgf9lorz7m7RQ2j0lUGxbTf2FU3tHxS4XsQcLDqVjk7zByq9xDHzspHevYS7RWfTtJBySI/JSAsXmuoqOpvGF1I4x2+m3BgY9N6DJp73Tis6mRY6F8eMxs7HID5to+VcRefTPYWWWwWrHjKC8aceYETC3aLTaUSQ31I7bcsEMwtKgiakl0Un034VeV/pJsLV4TiGGL8YXhadSe8KevZ/rYIdwiH3sugBNCJoYrDYkxWQbQxN4lHUwmYtOp+GYaqNqwM6rf8PHus0jWdtn5VF59O7YdSsfKn2zE9Ts+gBNFMYf8L9G8e0L+JQ0QNpf6kiAORe8hjRogfRqCqgR2wUPgfl6+vIS0Wn0yh4jaZqXE42ELk6rJdY/lZ6WXQq/Y6KflXRr3qP/gRJtE197Kln4wAAAABJRU5ErkJggg==','hadir','failed',NULL,NULL,'DONE','2026-11-24 01:51:15',2,NULL,'2026-11-20 09:20:17','2026-11-27 04:18:34'),
(8,10,'regular',1,'EVT-DEMO008','Hendra Wijaya','hendra.wijaya@example.com',1,'081234567808','59d9abc0-6211-4c30-a2a3-9f0608336a1b','data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAWgAAAFoAQAAAABSnlx4AAAC4UlEQVR4Xu2aMY7jMAxFGaRI6SP4KD6afTQfRUdImWIQ7f+ftDM7WSyQhlpgyWYU6lHNB79oYax/EvYz8dco+j3+F/phHtPjip9m893s0vuGxa0/eVoLYik6n75Kphb00gXZutvUvy7MtEnEVvQI+kmdQOMPJDxFBR1axlbRA+n+hb8rdrXXd2qpTNH/Ah0NZjc0GOgZZVwUPZRmJlIqi73IrJ0H9TfXLDqFFiT7ewb0cxFE0fn0GdqDqHbTT3QaZwjQL6TofDp8MEaH2fNr73e7cguhmS+0LDqTlg9uGrudFhSd5mUuKreLTqY5xmmPKYmq/HpMePayyKLTaQlmCxGkYH8SVZ9JXtZDZiyKzqYD8j1EO0a9rgaLiVx6F51Pe4MR9Kvo7neSeYNBwmZ6p+vSsuhkWls+KKDBZr2Zhg/qoJe6RefTF7oeRweItdL1mPFgE0aEDxadTBtTzXQVWTQY6t0ZkZi9fluKTqfVRSsk1NjtQXrh1yx/7N5yRY+gpeVG5WSIgI7e63wzxUHNeNDLNYtOpBG4k2YfHVaJqmQ7Wm72enJFJ9NMcWIwnyGWjrKTBmDMUO+iB9B0PcQc/3ywuCFGg3XKbF62Fj2AdtdjClr2naUmdQ+oKcGDih5CM7gnLdlX3mDee00zxDcti06jH0aP2+mDDF1XIeFvCx5UdD5NLXef50Rrhths9guMLwuEqW7R6TRTKwVjg60o0yCOjBoM0YwRWhadTLtOviD9bUEfNNarrOhRdPN5zsxp9Z5io5BxYtHZ9BkP43V1LLazfmHmUvQQmnuMyR+AlpgY+uGDyGg0hzMWnU+rr7iHoP35O8KG+fv4mj2YogfQ0MkoGNuJdBiif816kEZZ0eNopbA+nue6PwmFqOGDRY+jsaKELIMhqtPwWTux7A9aFp1AdwZ9kGWc8KQcwr+Xupe93VJFZ9DaMBfM+0rqmhviOYhHpxWdSn8SRb9H0e/xGf0LH01wpeoitJkAAAAASUVORK5CYII=','hadir','paid',NULL,NULL,NULL,'2026-11-20 08:11:17',1,'2026-11-19 09:20:17','2026-11-20 09:20:17','2026-11-27 10:15:22'),
(10,10,'vvip',10,'EVT-KFGVTE71','Rifa Bangkit Permana','rifa@gmail.com',1,'9823802374','b8f74e15-490b-465e-84fb-cef67901fb7c','data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAWgAAAFoAQAAAABSnlx4AAACvklEQVR4Xu2ZMW7jUAxEGbhw6SPoKDmafTQdRUdQ6SIwlzOkvr0xsIAb/mKHTb7IN24GpPgV80/Cfif+GaLf43+h75ZxuZ/i8bouu50e5rfIuD+i8L0V8S26nz7Rpo00gzKzkNmXg74wfRM9g07DLjiUjBnIjkw8i55K+w9StjhNjcN+jkz+kOjpNKbe1bOvgNn5pzpN9DwaVc/UC13QyIieQiNl3CEeMGx7PxQhup8ewRpNzTmYnRb0ExHdT9ccBATD9jPyV8pQgiwZ0e00O+3qPrZtw+0IkQMx7kv4S1NFt9NpYbyKsq82kuy01GNE8kH0HNqPtZumsq/iwMlYmSyJnkHDy2gwyGBq1Uq/4nX1un+L7qRh2Lp43Y6cV1b31S7IAOKIFD2FNtQ8NgZMPcqCrslo0KPEjOh2GilHoK+cnYbMMRlhIQM2i+6nv/CwGdvJy0vS2XuRgc2Qie6nUfseXmLqVWCZCJldavkT3U7XGrfxOwKG3c4PCnA3M0GTMdH9NAInZztFp+1c9WKH4CUWx9oqXHQ/zU6L0hmPMLViCb3RZm7komfQsDBSZdjNystYJoyXWMoiU30pupdGbdyF/HAONGQBbZDY8ZYS3U3nGsdDmJq1ejkNPUqi22nWaBhXBwQhPz7GoTS8FN1L07BYHbjYQZbQOha7zIieRVekl5SRfrnWGt0VPYOGT1z1qq8ArZiMKNnikB1TU3Q3DYg7RFiIlktZvqVulvHSaaLb6BF35MKwvbzMOUibuV6Y6H6aUAS9hHNlKtxFg8VbKv/fED8kup0+0ckt6YwHqkuaSi/prugZNGow7Dn18E5as9NGQCZ6Lh2mjnq2HA78NmSiZ9KZwl1oyNBgseqxCX95KbqHdsSWd6EbLUT8terhh64uup+2jKQdFoaeqfNTRptFt9OfhOj3EP0en9F/AB+Mf/oEVNj+AAAAAElFTkSuQmCC','belum_hadir','pending','cash',NULL,NULL,NULL,NULL,NULL,'2026-11-21 08:59:24','2026-11-27 10:15:24'),
(11,10,'vvip',10,'EVT-SSHNUHZH','Rifa Bangkit Permana','rifa@gmail.com',1,'9823802374','edfa7548-64ad-4fbf-93d4-8fbc90a2abc9','data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAWgAAAFoAQAAAABSnlx4AAAC2ElEQVR4Xu2aMW7jUAxEGbhI6SPoKDqadDQdRUdQqSIIlzNDKdk1sEAa/iJk9U0+/mYw/LRh85+E/Zv4bzT9Gr+FPk3xPO3NfbXpeEd+2XSI2JOYm66nH0o9z8engXb/ePOo7U//CGaJEom16RH0J3TaqWXU/HgPGiEtV5bMmh5KQ0JpyQinGfp1UdPDaePBAKHtwOemB9OULlM48DNERUYXMdP0AJop7BAPvFJRezkk0XQ9fUe+UlF70HvK/BVN19M5B0kHFKuDMtkWkZmmy+nT9AK5tu0NlgvVjN6Lw51ZoGXTtfQXBCK+svLdiuPERRxJBm5supq+dOK2HatD+CoXcVkuSs5vs1K+6Vqa4y98daUcq4MypDfMwQhp2XQ9HQYLX4WdHE67RLUHqEtmv7VsuozmHIx43hKy3wxtBqftGpEGLZuupXXC1EMbnyu0fTeYdFykfNOVNMcf9288Vzhg/MFp+iUoTEhGc7DpWhrKafxJwuleHQ5pGR3aKpqupy/lmApoN616835n5D1rup4+DatDBFcH3+xeHRxOi4ugrqLpaprDLoKrQ1rOYbDpQBsk1BxsegANKOzkqi3hq5TQaDBZjmzTA2gqFykpF5G1KzPv3L+Dabqc1vbGYRfKaQ7yAMvh4NISejddTVNLQNgYYDDWEHyc4D3LraLpeppzcAstg+abdEaVOLSk0/ABpabLac7BeJP4OMlgZD1Xh800B9HR9AjasUNAVAbGX0xGibrOLpmXpkfQqM27icZB6k66ZdUNbGu6mr4DokKwhObM2LdD09X0mVrxKdLUk7rOBwwycw6m05qupR+k9mf+PDdpIC6+586HNjFND6BzjaOEfq16sfNlCQE62poeSHtOvdSS6rJEHa3pkbQhkoZytBwmo/EPCmvTI2hHSLCvfY4QtAxRLSdj0/V01u/vrkf+HWHib9zI8B7I3HQ1/ZNo+jWafo2f0X8AUj+O/X7d/BoAAAAASUVORK5CYII=','belum_hadir','pending','cash',NULL,NULL,NULL,NULL,NULL,'2026-11-21 09:00:45','2026-11-21 09:10:34'),
(13,3,'vvip',1,'EVT-OEJ78HXI','bagus','bagus@gnail.com',1,'089654234567','698a0825-a671-458c-a024-188bb7eb8ebc','data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAWgAAAFoAQAAAABSnlx4AAACxElEQVR4Xu2ZQa4iMQxEjViw5AgcpY/WfTSO0kfoJYuvybiqnAyCr5FYfGeksVfBfmFTKtsEa5+EvSb+GkW/x/9CP0xxfZx/WduWnQdb73YlsLY9iKXofPqMZHNIuRszoO3yZbpPYit6Bu3K2TIkvHlhHJ6+qOipNAqGuHSsfZ3otKL/AdprbTM5TQcrejpN2XY5za/ZpWFc+dxq3/XBolNpU5Bm7e0QRNH59AjVkD5DVHcavfccRefTMpiUa3cYTNAR1zC3yBSdTgc0ZpIg9kG0SK16uL8VPYtuGk4QjIHDYbg/ZC56Ai2dzLXEMrF5TauDa9l/Jh34EQuZi55CU8txzVjDtfCeSkPLohNpFENLQPyIzugNcWRouaLT6Q6x2WkmsSHCabSce++B+9Sy6FwaQQgpzCS7MMdrL1H0ExbxszS09Nj5fOCiNhpMGfRBNyH74B+nFZ1Ja3s7sOEBoqSk6T2j5fqUKjqZZgKpBi3vpq7XMKUY7j39iC06n8ZMgk60HFLy3rZ80xCLzqbxoOApqBZdL8SFqCd0xl1/qRY9ge6jyK8ZN7wjavuV6sp7+Mai82lOqRaCoWY0WHfa6INwY9HZNPugNzsajM89XB3WFhBE5Q6Bq0Un03SRK0dfoYZbCLccgBWWY4LKF51LQzk/xQOQL+Lx3INlgqVdy1/RU+gWXQ922txp8B4iDMYpBRMWPY1utByU03DyZYJaokTLIYrOp2MUkV6pnK5RVKhr9J4tRafTI3BNMylqTZZbhsxFp9PocQh1vS18Jad1UeOLis6nXTkP+KqxZnhiQIZzS1qKKXoCTTu5YMZFQXRAvQ+qVPRMGk6zmxZxjCtNKS/BhLhf9Dw6lNOUWvnWcOJWYfyj6EXLonPohoBgJgl7hhC2Cm14ays6nzYFaVDjRdt08GWir3pFZ9OfRNHvUfR7fEb/Bv8V1csga0p/AAAAAElFTkSuQmCC','belum_hadir','pending','cash',NULL,NULL,NULL,NULL,NULL,'2026-11-24 01:13:08','2026-11-27 10:15:27'),
(14,3,'regular',1,'EVT-PN5RPEKH','bagus','bagus@gnail.com',1,'089654234567','fbb14faf-75af-4750-84d9-49f0a2431946','data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAWgAAAFoAQAAAABSnlx4AAAC2UlEQVR4Xu2YQW7jQAwEGeTgo5/gp8zTpKfpKfOEHPdgmMtuUpY3BhbIhVpgm4dkzCnq0uiZlsx/Uva98dcS/V7/C/3Lsq5cLBv+fjg77o/4N2YRQ3Q//UmZZtABLe5fl4B8tdtXjo15JbGKPoNOwaglWtlZSDzgxGNL9Gm03z8cErrfY883OM2hruh/gn6FbDidFpDoM2nsOlo49aClY34vaElC9Bl0da8QNZX7vihCdD/9LGj5stjMLjwZx4GI7qfrHISocUsFhL5Bws+yHDLfrqXodnrZ9rQdsfuC62odefzFORiJvEQV3U3jlspX1lSuaIaJOxoobok+gTYqF3kuWjz+DKlipdPwICgaWmIhuptOwcpXh4SEnPQ0nIx4ouh2mucgft7TYLUHyzkTnucRGYzofhoFiLTDco7ryvJ9KbRkvMhzUHQ3DcHs5nwX8vBVhokxbdeSdSgvuo8GxAxBLTlmWITBYLlYo3MkPNGd9K4TDRatmdHBhjs/Ca2GB4k+i+YtVRmCNJwW70sUFZbjByDMi26nma2xB+V8u+0vsZZBHB1YDiW6my4ImzVWUS/noxNhgozoM+jMEHkOYgzRobxHg6UJcVaKbqfpq4HDjq35p8FyyzJViO6nUchzGRRmJgZ3zFci59jiottp2CljHFpQLg1mN4xQ3StustRSdC9Npy3M3xzLDIE9HpGYf8nfopvpOv7yKmJxDKIyTITT8mO3iz6FZlG5pUQ1OI1bKywXY9gS3U9jj8rRckeYqOiASY4N0e30s+pAnPteeg8QRY0nim6nIRjqukeH53cEp7qQmcziovtpKOeeytUkLyevD0AjteS26Ha6zkEseCfRci+dmg/LiT6RhlwbXpPYwS/QI/I3ZRZ9Jg0JFzCZ56bRaQu+mdq7lqJ7aAA+811ohdNivr7KPV7HXHQ/bVmZvy0yBPZI7ws+rpwmupX+SYl+L9Hv9TP6NwLQoxDgnQRwAAAAAElFTkSuQmCC','belum_hadir','pending','cash',NULL,NULL,NULL,NULL,NULL,'2026-11-24 01:13:26','2026-11-27 10:15:28'),
(15,3,'regular',1,'EVT-VYUCPORD','bagus','bagus@gnail.com',1,'089654234567','83294863-e414-44be-9a9a-f0ab80e5b1b4','data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAWgAAAFoAQAAAABSnlx4AAACzElEQVR4Xu2ZvW3DUAyEaaRIqRE0ikaTRvMoGsGlC8MM7+49ObGBAG74AoQsEob8qObAHynm75g9B361ol/tv9BXk01XO0XgPF8+b+FsiH2Q2RuxFJ1Pt1CnET+5reHzQWukSGxFj6DvEVuCjjKkJ7+ZRU4ROcZI0eNoCsZOk3KAKGrRf4G+KRfj7x45m73oP0BTw733lUvLiNhnbzn+XfQI2mQTRGXuxWlE0fn0YeirBlG5nXPwhxWdT7c5KCjGH+OrR6cxFSZHWhadSaPTQrmHltpSOMQxEFtZOEUPoKnlGjm8qcZPY4MJwlVhqG9PLHoQPXt7KYobAo7sSGkgFp1N81BgX3XldNgZIhCxRVpfFp1KSycIRuVc6wqQnNX9wi9BRQ+gOfWYg16RczjQkh+AVI9U0SNodNq2BAUtDQ46Lax/AMJPWdHZtHLnmHrOsr0fE/OFZ3ffUtKy6Fy6a6l/AsVA7FMPZVDXtMDAFJ1OG6AYdhAVEB2qqzIYy4oeQEuwkDAaDIKxr0BzOeFJhxWdTXcJOQc59fqFZ9hSEUGeehedTrPTKCG2FOYg345grcypLpyis2lNPcxBaBmhC6feik7roj7mYNG59NVANwnxLqRPDGg5qdsX2OpF59MQDMpJVDgQNXJ8O0I9RUU3Fp1P9waDsQy2LYCY2qdvU7PoZDoEO2x1LKc7ymYuJ0enIQKv6HwagtnsHIhbiNrmoAnaDCMSkaJH0A5vR4mhnVj20HLDX09Ts+gs+jBCpKGuBiJkZv2pzcGic2lBpuUUv2edDog0SHOwdVrRuTS6yGMV9b6aGAlHh7i0xPFX9Aia7bRTOZUdDcYUDQ9aih5Ih4QHFFrOjjJAuiGs6JG0HReecUtRwmNdPWtZdA7tMDSYtGz/eAhW37gdD0KZF51Pm0yfDyLkzFkcEyzz89yuiqXodPodK/rVin619+gvrZEzlYUQY2gAAAAASUVORK5CYII=','belum_hadir','pending','cash',NULL,NULL,NULL,NULL,NULL,'2026-11-24 01:13:30','2026-11-27 10:15:29'),
(16,3,'regular',1,'EVT-3QHQ646W','bagus','bagus@gnail.com',1,'627487327','62ea927c-c91e-4b3b-bc8d-e904479bb167','data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAWgAAAFoAQAAAABSnlx4AAACx0lEQVR4Xu2YPa7bQAyEabhwqSPoKDqadDQdRUdQ6eIhDGdmtU6egQBulg8I2ZggP7oZ8Gdl/onZ98A/reh3+1/op8mmp90isJs9vuD4YXYPwJajEUvR4+k7Un5McoK2+y/kAN3c1kiR2IrOoJWb/Ct+190iFxFAPQW9i06loWXQc4vY7KpHWdE/hJaWyPlL1KLTaIQRAg3Tltqtb6mJRNEZNAmzCaJGCGXfnEYUPZ5+GaZejL/zuvAm3nwhYbeiM2gOO1eDzc7xF8qdOPWQPnnqdS2LHkez0+J0OB8N0mREp6FefwTbih5Po8HCP9qjCIddGBzW+xYj8roqih5Owzbk0GlaTqIdcxBaGjqt6Az6abitKVhAcX/rwtsgqhy7Tr2ih9PXTnLcc6An9h7UVe9hXfEfi06g/xaMUPxFtFyIGpBHvXqv6BwaEFsutJwdWnL8seWCtocXnUPzgerXGef7zL5SPVM7nKJzaHXa4s6X6lWGHNUVrVTRw2no5Bx2EHANX8phIILezPRMivqiR9PUEiblXOMP4NQ6zVqk6PE0u2iLJF+qXVTQfLJGfZe56NG0QlhOajDY7fVkBcRnbVO+6KE0p95KCSFqvIUk6iWhLUd7LxWdQCuk5SQIzmYaf7C2ropOoO/4oHApJ1GVa99MoaXrE0PRo2ldb3gLAfIdEqLMD+6tqJ9PRopOoNVgDcK6cilnHTqM66roBPraQK3lgqYD4xzcmlN0Bo3TAYL18cdIQF1UWNE5dLfWcjPVDYODslYfk7Ho4TQkhE2q4U5CbkeDUV3IXHQSTQn94Kc35DT11hZBg7XJuBSdQNNDDsrF6QBloyweRde60keHohNpOOw05P4oM/UerOg0GhcDJHRMxq5l1Fs/L4oeT1Mm0M45yFwzDkTX3rKiE+iWoJZ8HcEioAajI6Lo8fQnVvS7Ff1un9G/ARbeQlF7BwTeAAAAAElFTkSuQmCC','belum_hadir','pending','transfer',NULL,NULL,NULL,NULL,NULL,'2026-11-24 01:15:49','2026-11-27 10:15:30'),
(17,3,'regular',1,'EVT-DILK3Z3U','bagus','bagus@gnail.com',1,'627487327','4dd1e9ae-5280-47a2-b73c-930bd255420e','data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAWgAAAFoAQAAAABSnlx4AAACzklEQVR4Xu2ZMW7jQAxFuXCR0kfQUXQ06Wg6io7g0oXhWb7PkWKvgQXScBZYskgY8o2aD/6hFGs/Cfuz8Nco+jP+F/puEdf7xf9cNk8vT2urKk+zpe2dmIvOpy+SaRcd8TCgdvuKZL+quhY9gnbBbA7as+lm9qup0iFveb3oobR6BJXWNnOoHyv6n6BJDC2RUIkmrehxNBglji3bdPtqcUsZPsixkLnoEbRFiFbvI+lE0fn0Gf2WMtkfPmgaudcoOp/uPoiolGLSuKWi5UHl0LLoXLrJ4wRxzO1PlxOVFu9LR6XofBqzM0oG7RA9j6tek0gwxG/li86jtUOsM4o++w7xiJELZ1xOUdGy6Fy6RwyYizrpy4L7oL/Eit5i0nhi0ek0PYdCwpUBI1Y3RD7PuYSeGLNX9AAaH2wbkJLpuJym9vZloegRdGzbbnaqAEVsTBrne3TXLDqV7j3TxsCAXSWh218kZpNP47trFp1HP4HQkp4nx3WlkQtnLHoQrTXO+p3k3V2GiIS6t85W98Gic2n/jWaxz9ELCWeOEdsUk+ZRdDatn0bvoUkLKHywS9hkkUUPoKXlevqg+WLHyK1dVCNwRo4VnU2HhMbGYLwLdeX8fFjk0vbXr0RF59LEipZI2GSI6u1xb0lUnugPKjqfBpLrhXLGdcWGp+dIy2MLLDqbvrtulLV263I6oT5gcYGpWnQ2rZLZ6w5xQnrQfoxc0UNoluyb/leHlqgrmtmLkXvTsuhMunUJKdH7VrchoXKdLzqdPkMShpYotx30TEtDWHQ6HXNl9BD1SJZ2qKuRYwhb0fk0ZtfUM0odaiziXcKDKXoAjevNIRjXVby7khyGaBxj5IoeTUePuWrdB/eoWNGDaUGaq5VTOrbZ9biuis6nG7GrZPjgScdGToWT/qCi02kyO1cHKUdsFLmueHF6nJNWdCr9kyj6M4r+jJ/RvwHfQ+ugx0N/9QAAAABJRU5ErkJggg==','belum_hadir','pending','transfer',NULL,NULL,NULL,NULL,NULL,'2026-11-24 01:16:02','2026-11-27 10:15:31'),
(19,1,'regular',10,'EVT-VP9873JV','Qty Test','qty@example.com',1,'081234567890','8f57a663-abae-4d35-b8db-522ffdde1ba8','data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAWgAAAFoAQAAAABSnlx4AAACwUlEQVR4Xu2aPa7jMAyE+ZAiZY7go/ho9tFyFB3BZYpFtJyhJAfJYoE01AI7UxiC9FHNgD/Ke1a/kb1v/FWiP/W/0A8L3WLjvvjnabbdsflTbaulEavofPpCqtwelye3QrvH82hfS1y0i55BE/KtX2aE4CWOj2tAfpHhSPRU+scP726hJ5iHLYdRov8Z2rcOu9DLQlNFT6YrFFvek1xIOTfV7E91UHQqDcjFLsWzj0UjROfTQyx/sBDNCYPdLQrieiKip9C7W3XtXSp21lEZS48XnU4jnZBFB2iDrqyDtbwsIl50Pm14oDYLncVgh7A1Ms2PfOeCI9H5dHsULedbiIOdQ3VMeMGIzqdhGJsTx+7dsKh01xiPykhG9AQarQjOHah6aEUez0VYiLCWhKLz6X5m7FKgkWD4RkFEysFLHIlOp9mBWAeZaUvsbPAyduAlC6LofNrYgQrrIPKKgx104/xd4SVvFD2Djg7ERUAUw3BkHz1NdCJtYSHEsOhbiAhTl7jRJTqd9iwKLzHhnXll8ShylZZ79FJ0Lk2f7kinVhCvQHa3kNp9mw3MJTqb5nfDPDcs7IKF7SKUSHgpOpeGhU7DwpZpHB26qYhvflfRE+joSe0tVFEQKxZnPEfzsw6KzqPpXPW3UDOsxKMoTEWm4YhJKDqfDufcsJgYuMAzqccj5WAzJDqbbioxxm2vdZDQ3uogklB0Pv2MRxGdQ1jzssYvQeOiyEvRqfTDYoyz9jvC0nPP+D8iIS5E59NDgFAHaSrOesrFkegZNLyE6Bz49meh4e5aOEMgTHQ6TQs5MVALB3FqmNoXovNp1jgYxnbVFyiICNtxxYuXoqfQqHq+Wur4IbvtRMq9eSk6mR7zXO1iWL9oq6In0DwAXZFOxc466EcGU1Eie6aJTqUt9Eb3heE1+9KlRKfS30j0p0R/6jv6N6M4AqSybHhkAAAAAElFTkSuQmCC','belum_hadir','pending','transfer',NULL,NULL,NULL,NULL,NULL,'2026-11-24 01:18:26','2026-11-24 01:18:26'),
(20,3,'regular',1,'EVT-KZX54WBP','bagus','bagus@gnail.com',1,'627487327','e78f7395-1b3d-4c83-aaaa-f98cdfeadee3','data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAWgAAAFoAQAAAABSnlx4AAACtElEQVR4Xu2ZMW4jMQxFGaRw6SP4KHO0maPNUeYILl0Yq+X7pMbwGlggjbTAkkXAkE9pPj7FUaz9JOzPwl+j6M/4X+iHRVyjsJ/JLVvLkcRS9Hj6W83jSi9AYlv8xzPoOL8VPYP+FaU4tt/ul0bFQkuH8g8VPZW2r0Zi5sfA7fL8QsKi/wk64tocsrW1O8eKnkw3wktxzKEQtb2cJqLoGbRFiFbvI0mi6PH0K8JgQO+VVxQ9nnbBfO3OywmnQbuvmu6t1bcKSbkWPZ5GOc99sdO2nbcUq16OyP11bxU9ibZzhzCOBcQivnbaZS56Eo2WCOY9XU5OK04t8V7R42kWOwUG45bS+CMP77nlOFb0DBpoQ0t85ZHKecUkaot7K+dg0UNp7RAb2Ded/Uxu0aIiE9pS9Hhayvlih5aRcEvxUSR1V/ceTNEzaM1BSjHssBy9NbXEYLF/Fz2D1uW0BySD6ZYyY/+GPlut6OE0i4JDXE7S0qcelqMSyx+Wg97QsuixdFdOi4Kclm+mh66roBGy6Ak0EsYcxFfeS1GXpgtMrUyKHk4/TAaLYWeKlPDdaUXPoHNRyJJxOem8Q4pVI5LWUvR4OpzWlCDq6zzfrtEitqIn0JEdeu6JRFBuFYQqRU+hkZCQwRrfQoy/VbWAYkR6pejRdEjogslgzME4v5vlW0MfkUvRw+keKVg32Koi55NG1KJH0w8vIFhq6T3942FLgyGzrquiZ9BnYDmX0Gmfg/Ti3cdIolX0cBotiSvfQq0/zwHdteFZXy9a0RNoQe3oa9whLY2n0m45aZm+LHownYJpddhCWJJO82swRU+kGxJKWE9M3qPlxy7ZKnoaHXbyXHOQY5hQtLz3rmXRg+hGoGVX7smxHIiKOFb0BBrEIz6KFEDbEtBbUvRo+idR9GcU/Rk/o38Db0/swXPj6R0AAAAASUVORK5CYII=','belum_hadir','pending','transfer','payment_proofs/YZqkOQ9HRxrxzdvtpWGP2sD5GQKgQAzEWmlwQwDw.jpg',NULL,NULL,NULL,NULL,'2026-11-24 01:18:59','2026-11-24 01:19:27'),
(21,10,'regular',1,'EVT-SCMOAOTP','Rifa Bangkit Permana','rifa0@gmail.com',1,'63876263','4370d036-1e21-4329-ba81-6331953efeff','data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAWgAAAFoAQAAAABSnlx4AAACy0lEQVR4Xu2ZMW7rMAyGGWTImCP4KD6afLQcxUfI6CEIy/8n5aRJUSALVaDk8J4iffTygRTtin4S8rrxaxT9Hv+F3sTjvB3v9t+sV8GiXUROzqxBzEXn00ffOvvCILEFj0+3gy3m9UxiKXoETYWg76KLTJ6/hF1/kBFFD6VV/cxdNkD7oui/QV92l5PqzU6KHksr4skc0+zsegLtD0J+0QNo7EjvesuMtJdFEEXn03tscoBLU2gufcKzGeJbFJ1PRx8kLTAHhTbq0SWD+eGy6Ew6IH00ROY3/tBuV8kUnU7THKB4F+ouJ+07LxNH0Xl0bGlMDLyuLNsqjWnWECe6RBSdTaPSYlA4oK5Wtj87WuPLguC6wr80X3QqjVcgVJFLbbiccNRQaeold+WDih5CY2UF5peT0Z4vEzXLT32w6DTawn5M3gebTQwwp1574udk7KjobDo82VlMeOx6KDDOfPEg5hedTqPSsIo+iFuqF1j0QRShFj2ExsTAoMKFywNO16eJnFH0CFoVEwPLyfZQYLiunkuuR9HZNCcGKyd/F4I5l8pK44NwVPQYGl0PwuLjzsMlgvnqLdIrrehUGi5dmFCql5zFSoUsudBcdDoNc4AABAS7y4wf9yg5VqMWnU5zC1D/o8I1Fr0P6j7zFZ1Ob3ZiW+ozRINL3kk2drMhWpqgRTK16GwaWwbFtC2AlOZ4OVnApaDkih5Aa+96BjU0REDYwYPweY7jBY+LHkOvHBRiwSPYhUL4DbtFZ9N7bLZLyO8kU8g0Sn2604rOpAEhzhgmAHmuSWVn5CJ6ZdH59F5XGPXMHBXi3hIM4lDYmaIH0FAIYThrGiW3cJigXYTfW0WPo4/uUnsf1LBr8/fNpRY9kFblB6D+7iqstKaPIiw6n1bEYyvigrH7zhennlZ0Pi0eMTEIXJJ2qUhTDOJmt+h0+pMo+j2Kfo/P6C/s6w9wi75l9QAAAABJRU5ErkJggg==','hadir','pending','transfer',NULL,NULL,'2026-11-27 05:11:39',2,NULL,'2026-11-24 01:31:15','2026-11-27 05:11:39'),
(26,3,'regular',1,'EVT-DLUKJII0','alditeher','alditeher@gmail.com',1,'23213213','8ab742ce-1929-40bb-98b4-676e2d68ae91','data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAWgAAAFoAQAAAABSnlx4AAAC0klEQVR4Xu2ZPW4DQQiFsVyk9BH2KHu03aPNUeYILl1YIbwHs05sKZIbJlKgCYGPaZ742UT0HZPnwK9W9Kv9F/ombhc4usty/dDPH4/0INai8+mzhy63M6DmGS+7m7dZisRe9Az602Jr0DscOVnOgh8OIYL6oifSemeoB2RBQQpaFv03aJj3XjMtPVL0TJpIZ6eZcmZR5nOQD8GKnkEjIrghzmMOPjtBFJ1PH+bLaR0SWr3eT480rOh8Ouagi2qOd1pzdWm4yIeWRefSppFAQrrNlxMG4lVsRMpmZczsRefT3FI7hh1yZpcndcP4atHZNMaftoVamnLL1XNtQV7jqjjRKXoKvQuGndvRYNZyhHp8L61Fp9PYSdDJJISo2rmlOBnx7QqIKUSKzqZdyzEHrUx9/K3qD42B+F35otNoCIap5yGJBiP93fBQ0dn0EExGX2ncEBDVyrC3UO9aFp1LxyfQ4svJIOawpS44/tzxbiw6nYYxRIcGUbUdLdcZwUNFp9PWaQCv/AeqCebqbiOCETmYovPpExwcdmynuPBA87DbICqIoifQNwktMQdRJjzEd5HovTVQk7nodJpTDxB3UpRZyUF3v7/xS9HJNBpMHjeELOoXHiPxkF8VRU+gPTfuuRAVfUVjBH/j9k4rOpcetzW1JMQbwuvhoNPwkBQ9gT57O/ETyC6Gxeox9ZrwmECKteYUPYHW0BK0KSfHDeEpTkZFyxU9gbZ22qAcQy1yQtpk3uHGi0Vn04d5mWIgoveayONr1mUuOp3G1IPx2xWi8mJwUe9cYJ2iRqcVnUuji9S2FE49KkfbcX9zIK7Q8seWKjqRNp0kBLMGWzT6KiR087Ki59H2AxJSXUZc3dGEUvRUmoJ1wXLCHLROE3fGuio6nx5zkN9CDcqBYpmJumkXdNrzlio6hUZK0E4wE0zHHJQ49RaN+qLT6Xes6Fcr+tXeo78AKR3A1xcaxTcAAAAASUVORK5CYII=','belum_hadir','pending','transfer',NULL,NULL,NULL,NULL,NULL,'2026-11-26 01:07:24','2026-11-26 01:07:24'),
(27,3,'regular',1,'EVT-GH1OCBQ0','alditeher','alditeher@gmail.com',1,'98398219387','9ab06f2e-b55c-430a-8d8a-1c9ba940b7e0','data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAWgAAAFoAQAAAABSnlx4AAACtUlEQVR4Xu2YMa7bQAxE13Dh0kfQUXQ06Wg6io6g8heGGc6QKxvfQAA33AAZFsn+nUc1g6FoNfum2u+Lv5boz/pf6J8Wdf+5+p/LNpk9LuYX03EDsNiexCy6nnbIa7+fbWZPasftQWi/k1hFj6Cp7eml2dHahVqveJDooTQspBqmot/bkDTR/wi9AowbJI2mih5J00C/uoJOjf08wEsSokfQ1LhDdPr3IQnR9fRZnHpoM18d4G7LpL0Q0fV0zkE457nK8Qc6BqLXLRjR9XRovthdz4AZLfQbix2CwCq6no6AzXEFL43LBOsR2csSPYCmc20i5JWH3haH9Fv0INqHHb4jLIicu8ukYSDC5pDevRRdRSNpgG6GttRw7l/lsh9/iK6m+XLqi12Yiv5tOmAg+vkzCe6Krqb7sOMOwS/a0Q8IIXwv0SNos80txIFe8ob9hh0Cpl4wEEWX00wRNEAMWNJ7tm0IYby3RFfTub0hV6GxOBnxIOwQlNJ50cV04xw0LBMOwUvDW8ppzkG6GyW6msYVNZjKNvaHhZAYOdFjaGg4HVy71zk09POrHCPHNOYcFF1Jd8MyV94Wv4U2rHqG1QES2kTX01HQYg42ai8vDUlzmxFC0eV0jL9XwGJ1WLwfFdJbLkVX0tTabByIqZFOUz1posfRzJXPwXgVtYjc2e//7mzzg+gBNP73XEUbAgZobfDS2J8buegR9BP7gRuWFoYGL0NCEIMRXU6fRc0w/qC3Nhk/2K1oyweJrqZTi59AcfB6m4yw+cpZKbqe5hyE1ouae3l+yOYT+QzR5TS0NIwvpwiYJy3bvPi6mkWPpA1Jw8bwzGUCB5e4f8NU0UNpTr3uZX4Asn4jegSNG1zlO4n7HCs/96TNi4mup0NpSffx5xoXcfxwOjdy0dX0NyX6s0R/1nf0H3DvZGlE7AwUAAAAAElFTkSuQmCC','belum_hadir','pending','transfer',NULL,NULL,NULL,NULL,NULL,'2026-11-26 01:51:44','2026-11-26 01:51:44'),
(28,3,'regular',2,'EVT-EMAILTEST','Uji Email Bukti','uji.email@example.com',1,'081200000000','3b9ed3ee-60ca-45f9-8328-0d3ee6d4a625','data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAWgAAAFoAQAAAABSnlx4AAACy0lEQVR4Xu2ZMZLjQAhF2XLg0EfQUfporaPpKDqCQgdTy/I/tGWPp7bKCR0MBOM2PJz8+jTSiH4S8j3x3yj6PX4LfRePGw5IHfzadRe52Ne17UG0ovNppFT32/3yF5Ae16/oVxys7UZiLXoGbZA0p9EmV/vrfGjpMhc9k1ZCDR926GwbP1T0dJoGawZ9/aGWzFhn0TNpihcp3WRYziL6f5yaRafQyFg4tFrt7RBE0fn0I+5iBuvUEl+35YDlXqLofPpxFXnt8NUB6l1Qsojrquh02u0kUI5zcPH+rj7+oK5w5+vQsuhcWt1OO6ceITptbfEQKzEHkSk6m45bamEb7HSuDmgzLaPUqXzR6bQZTDgH4asbnEbv+Rw0Ua/2E6eWRSfSlsL44+VEp0E5RpSsIy6worNpr1FLiorriqLGgZZDg4ladDYNwXBSGsxol3ANiBoiYg4WnUvTRdu5ZD9dV4DsAqOoY2oWnUljY/A7CdFVORChZfSL+GQsehItz5fTuK708H8LwXLhxqKzaU49QFzjVHe+UAgtEVs4zaLobDqcNqJ5D9q4iFNmn5VFT6AZ26JwGn3lywTVpcHChGsrOp2+W0J9/4ZgYxFfIawPxJc5WHQy7fsclaOEgDgHz4EImbsWnU9TJxEKZjWjXdTlwC3lWgrUpZZFJ9M6ArQsPDrEH2ovc7DoZJoSoqZPBlMF5CNyZIqeQOOTSzbsJAsfYpHzkknIMHWLnkK7nSKirYGGzGhG/8OXRefRj+Ay0TdoyY0B/ZyDUZKi82nsBwivdezfULePfsgMUcNpRefSVrMI5bqi5vTB1z1r8zZE0fm0QUOws01s1fMSggOxFT2RFlxFtBy03BaNtshI0TNpHHhLwWmWkXiIlbcn3aLzaCil+xDMIGSsxjdBmIxsw2QsOp0WD9LmtEWHwRh4cIpMKzqd/iSKfo+i3+Mz+h82YFKoDxuxrgAAAABJRU5ErkJggg==','belum_hadir','paid',NULL,NULL,NULL,NULL,NULL,'2026-11-26 10:30:58','2026-11-26 02:03:36','2026-11-26 10:30:58'),
(29,3,'regular',1,'EVT-SJYG0DMF','alditeher','alditeher@gmail.com',1,'3221321','4a26a104-fc0e-436e-8ec0-eddf59bb897f','data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAWgAAAFoAQAAAABSnlx4AAAC0klEQVR4Xu2ZQY7qQAxEPWLBkiPkKBwtOVqOwhFYshjh76pyAgzSSGzcI317MdO4n9mUqrsSzD8p+9n4tZp+r/+Fvpnq5H6Pf+dLfrbpegSx7J1z0/X0AT2/nPhvsWmbD/r7i3RuNT2CloRscXGzLwftWrBj1vRY+putXTlBTf8NGgu00mA4GTEPEzY9jqZ20tLm1Qy0zejEvaUtqdt0PW2qTctd1Mciiabr6b04Nq/T1Q7wXtxSUvdBND3V03e0LgBMCY/eW5HwcA6ukLnpUbTj1HNC0NJpsKD3Ld5bD6c1XUcjZO+nnkHUIzHXvUV1ucBo08U0/4ZOcfyJuh7lPUhI2p4yRNPVdAYFQkZRsYdjkd6Duk++bLqSpsHMIjrgPcKcGYK3FBcYg/eaHkIDstQSdkooRE2Z0XGI2nQ57eEiJobNYDz1QtTH8bdX09W0osMafpKEinoxNokIUXkgNj2EltPyoxHCGESNDKHOSx5suo6G0xgUoCUPRBS0zIeiGLuxd266nKaWsyN2u3yFhUFCWC5NiE7TI2i6KGK3bQ+x7KySkBcYb7Kl6Xpah13EOPqKyqGw4PNSLBQmopqup+k0GEx7+aRKp91TS241PYDOlWoxRAfMx7Mr3vvkFlLFuel6msrF8YcmFtudBHVdMme8aHoMPSNDxIKl5yUXzajH+WCarqct9zD2kHDFOejoxLziRdPlNFoSzBTsjNcVoQOOP5u2b2y6nOYN5KEl32gHxHemxjDh0JIlNzZdT2dJVDoNWhoyhAxGUZseQd+wE6XfuXkOAuK81L1sP4E3XU9DQvdMeLic9tIXnfexpgfQkpAPRemrDY/LKW4pY/7G56aH0VrAcganrXbiYy06zOivWjZdTANankVVsFsxj8Wrlk3X0I66bMptQdwV9TiW39h0PY1Ng52ch520hLqG/B2Wm/zJaU2X0p9U0+/V9Ht9Rv8D2RAUmyZo+4cAAAAASUVORK5CYII=','belum_hadir','pending','transfer',NULL,NULL,NULL,NULL,NULL,'2026-11-26 02:39:34','2026-11-26 02:39:35'),
(30,6,'regular',1,'EVT-OZXERD6M','feafwa','alditaher@gmail.com',1,'436347547','9d87559c-1e52-4c6c-85af-b5cf26010607','data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAWgAAAFoAQAAAABSnlx4AAAC0UlEQVR4Xu2ZQY7jQAhFaWWRpY/go/ho9tF8lDqCl15EQ/M/lNvqSCNlQ400sEgIPLz5gqIc0U9Mfgf+akW/2/9Cn+I2nQ8PHU98bksTQYQObSk6n3aoTad82fc+28cf5NqkL0LmeH3RA+jIUdR1x6eVbT/qeqrooTQSQCdEiF1aFv1P0JBQnq8vldV+oPeKHkwTQ6jPwRc7DY7cH1T0ABoR6Q22We7NCaLofPqyyHVH5oPH1d2KzqdjDgbdYg7uNhCZku64lkWn0px6y3Up0kMeDnH8Wdl8sL7oAbSfUrsLZl5z5Va1w8mhJl5f9ADahh0EQ41pCQkBMYIdwh1EtOh8GjpBOS9jTYiK9z6QkJ2GJiw6m2Zuw8bgucZTCpFbGR4kRefTp/lXyCDptExIhczX3bXoXJoSmnKx4Wmou7TrykpDExadTncJaX5c+cbghxMfRGYpegDtXURRzRr3Oa+HY8vfJWrR6fQDysXUUzQYlYPBMXWZljilik6laRvaiWXc5wQSeoQydys6m+YptapJSAfKoWxFy0FL6cdV0SNoQYOZlvwpveVcS0SgLlNL0em0vz4wLbsjLuHtvtRHZNEDaN/e1EOmJVXdFrvEYhFX9dusPajodNqPIkAoU4iqlDAabI0Inlh0Og0J+8YA85ZjgzFiTte76HT6QaWQg4Q2/rjhbVGGVFyTtOgBtAm27jP7CqIe3PBcSwtsMjPxMweLzqQRWuJMMgnltjqgwRARqLsUnU5fFi8UICG0tE6DA4gpqy86nT6ZwdRTStjL9pnLn4uK+lWLzqfRaWoS8ouGjcEigmtSaMnjqugBNPoKgjEnfly5qNFynIwoK3ogLVgmIo+I/2mHgSjXHCx6EA3HVj1GTLkmfAHky58fV0Xn0wqLOWid5vUQFZAdTniQ3vfvovNocYvXB0bDkDsQ5n3piYh3WtGp9CdW9LsV/W6f0d+p8tVxegd+NwAAAABJRU5ErkJggg==','belum_hadir','pending','transfer',NULL,NULL,NULL,NULL,NULL,'2026-11-26 02:49:43','2026-11-26 02:49:43'),
(31,3,'regular',1,'EVT-AB5QXLOJ','feafwa','alditaher@gmail.com',1,'085882541534','b15ab33d-b860-43ca-bb54-7440f2878b88','data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAWgAAAFoAQAAAABSnlx4AAACzUlEQVR4Xu2aMW7rQAxE+eHCpY+go/ho0tF0FB3BpQsj/JwZSha+gQ+44RbhFAGzfLvNgFyuEvNvZP8u/FdNf+q30E+Tbgjc1+lxfSFwf1z9B8GWxL3pevqCjG+kY2kzQDYHbfbHI9huJJamR9A/hG4IsE202cRUQDqo6aE0DfO0kILNOqjp4fSLUHj5QoGtxgArTQ+ksbIvnXNhKoSDoKZH0Foz9cElch9BEk3X04cy55rwlrilsvbearqezj745DyH+dtzm12QCmmqkJdNV9NwLt9CaywDim2yb3YdxF+aLqZp4aHZNdiFNFXAZu6Hu02PoVFXpNf4EXT8nFRpNDW/NTRdTSNCOdEwBrilYKG8xH5O5HFi09W06mqNPvhCs0OwN0RdTtTRB5sup2GYpm3REkc9mvo0zHy7l03X0aq0aHZYUo7b/Liu3mq6nIaW+8Y+GGEGC1+zzuvKc5houpymYYsdE4PltP2uPeN19a7LputoVpoKzBPCwnzqg3Q3nW96AG3og7DwECxUMJFB2HQ1zXJa0jDkaKH6II6ZV83fTQ+hYWH0QZmqHKjYfyVCL/FManoEjSqKutrvJMNbKLZNHMQD2k59sOlaWj1uPfVB1Z5pqkARsiHKy6ZraYwOWVdhWDh3418g5jB191LX1XJvegDNHJxjztUQzSal4qAc/rzpAbTjgWr7E2gzfYNbsaIWSZ2db7qOZrPzh76QgsYKRAsj5Two1PQQGs7RVHS9U4HhINt1eNl0GX3oiZUZEfrgvO8PiKY2PYImFFLXW6LS+FLdA6OpeVDT5fSFTm55S8XogCBym/G6WuBljuZN19N71zM656Sd7yWmUtjW9HCaT1ZM5K5/vbrLZqSaHkgbILNrYFgxVFqucFvTA2iHNn1QkNT+NJGzIWKGmL3pejoJ3VKOTwwhTOTahobImc/uTZfT36jpTzX9qe/ov2zCRXqhOxFZAAAAAElFTkSuQmCC','belum_hadir','pending','transfer',NULL,NULL,NULL,NULL,NULL,'2026-11-26 03:15:17','2026-11-26 03:15:17'),
(34,9,'regular',1,'EVT-IBG45DBE','feafwa','alditaher@gmail.com',1,'07230703274083','c75b4e37-c516-4410-8b6f-efff1d711048','data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAWgAAAFoAQAAAABSnlx4AAAC1ElEQVR4Xu2ZMXLyUAyExVBQ+ggcxUeDo+UoPoJLigzK7ko2BP75Z2j0ikhF8tD75GZnJRnMPwl7Tfw3mn6Pv0LfLGLiAZlFn/yKPye/m10yYzY3XU8fJdMy6XC1M/7eRase0DKJuDY9gr5HKrT8goTfB5WtJ1F8EK+aHkk7IBxcEDMos6cHNT2UZtfTnbz3dfabqb7pkTTvnKk0mCGD4eROiFPqn12z6RKaKeNMOnI4zdTy5ZBE0/X0HiyjwVZLgxkPoB9I0/X01v7wbzeYJNT+zYhDaNl0Kf1NCd1XpqGlZRmnVDREPuhApOkhNO5MoyjujqGuPSwXDbHpcvpmkhDvQnopmrExZL0gicrVXA9rupiOO8+u9zjIctCSZSeSex9supg2o2BZxsB1WA4bOYNl3nQ5rVFkNBglRNmqLxQ2g7Fecyv7YNO1dJ7W6Hq6i4ZotByv9mi6nNYaxx0CEmpcsYwGm/IKqx6dZrvyTZfShMJXcFqopiDNyPWi6QF0Ksc+KIPF2p1QlrFFNj2AtuiDshNpzSTcLVH/HE1X0zRYdr2YUlJOl1uLlOWaHkfPqSWnFDc8nKJMEZabmy6nH30wdogUFU7DhueEooxPbLqappZa49j1IuSrzFDUiZ9hwqbL6U3LUA4pWC5FTWgJmX8p33QlPXuKKuWUWZ4sl72y6XoaIJRTs0Oc9UsqghJqbsUVU03X04DYB2OH8CUtl+PqWeamx9C00yZYfO/j0pLtjwLzQbsvm66j9wjLkbaYSat+FrI5rnhoupq+8RIRG4Mi72Qw17hi9uJN19MhIX3FZod3V1WgD9pmMM8W2fQAOvrgts+5+iCU2zIMdkaUNT2ONs0kfu+TEsbbrK4O8l7T4+hof3wXMmlpDNZoXL1q2XQNzYQv8crKw6bcGov4lrl40/W0JOMOwW3b8Zokg2lcHVmPg8pQ33Q1/Uk0/R5Nv8dn9A/1tbM9VYzlBwAAAABJRU5ErkJggg==','belum_hadir','pending','transfer',NULL,NULL,NULL,NULL,NULL,'2026-11-26 09:54:07','2026-11-26 09:54:07'),
(35,3,'regular',2,'EVT-SJR5ABZL','feafwa','alditaher@gmail.com',1,'8358321','6858387a-a0dd-46d7-b449-f72520c29b7b','data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAWgAAAFoAQAAAABSnlx4AAACyUlEQVR4Xu2ZMY7bQAxFudjCpY/go+ho0tF8FB1BpQvDDN/nSHZ2gwAudiZAyGpMPqr5+BxKNn8n7Gvir1H09/hf6JtlnG/24b7E6XTn9+TbCcCmtRFT0f3pT8m0nnVYjppdnH6boyRiKXoE/TAEOyOq+/WygXJQif4sFT2S9juQe9BIGLR7lNCy6H+CJmQ5w2nKFD2WRkClPvKAhE/LLTyIKHoETc4k4T71vh4aUXR/+ogUNSQ83dscbOo+o+j+dJuD0EAb+zdtjpaKUzJFd6cFxUltTy0jNP7iloqITFiu6EG07YIZlxM06h4HiVr0CFpX0S4YNLWQcFP/7j0yRY+hUTEPWQvL2VnrxXxFZj+cVnRPGglxkdoi9tVB0ENt1rxXdHd6r+VL0QJ9TMZ8EAMx1F2K7k8DoVNOvd+0lPdeo+jedBpsWg07RTTlYtXzNgcvhxuL7k97eylynCZRydCpjKXl9jut6J60ghS+Upt9tkzOQbOX/bvo/jSnTbVZvgKZKDxUV0lc0Z1p7iRjUWjDbn1eTlkKLSkVPYLeBcuraH5RTgNRQRtR9Bj6imDodkw9u+QFdqi7TEV3p6XTQs14BYITFKGtwmPnk46zF92dRkJSRy1Xhxl1E1pNq3kqX3RXWr5isdPHuBBVG14AOE2LHQ/KKLo/7ei0nttrEhI+ZDlNRkddYtey6N40M05ahnK+cSdhMPWjrtYLougRdGoZwy7wS/5Xt89BRG0xFd2dPuKWqf2W8hQVg3k+qOj+dEJt6pm+LLjuLZO6KXN6r+j+NE5zX8/t3ZWNIWsboqaWyRQ9gI6aSbD4vcQcPJGPgdhKLWgrehxNDqeR0b9BuepN3vqLHk3HQbdUWx3Seyr9Scuif552gjlIig2vTb2tDcQ1vwTNXnR/WqKxQ+ArtUWEqGx4HLEcF1g6reiu9DtR9Pco+nu8R/8C+jNa0WtwjIkAAAAASUVORK5CYII=','belum_hadir','pending','transfer',NULL,NULL,NULL,NULL,NULL,'2026-11-26 10:02:00','2026-11-26 10:02:00'),
(37,3,'regular',1,'EVT-X59GYKVW','feafwa','alditaher@gmail.com',1,'9839872193889','c233acab-5c8f-4cee-b5a8-9b2370c9e80e','data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAWgAAAFoAQAAAABSnlx4AAACzUlEQVR4Xu2aMW7jQAxFabhwqSP4KDqa5mg6yhxBpQshXP7PGVuKsQu4CGeBkE0Y6lHNx+dQk4h+EvK98M9I+j1+C/0Qj+lx/UJvldvOwn0Tq4jMtRFz0vH0lTLVCQmhG1Rb1rvqfrHEHpEoSY+gXbDpIRfSikSLpTc1dQsfCZKkx9G6e0mRoG27QUt/UdL/AQ2D2fhTQhyIShMmPYxWROUpxfGHhDVAb3Mw6VAaJek7RJm97ZQ0Iul4+hl4JjilVCEqSjuOq/mFJB1PA6JyymcbelSb5RhYJrqWSUfSp8WObdZ0SJYVNCtJx9MQzEtItHJjQMW3CrT5rEx6BG1CFWzbkK6w3qErtexfs5p0PC2+ZNuPC3go17yHgLriL5qTHkJDsCYqTqnmvQkHGI6rDS9qTks6lKZgFm3qWdLaqv96noNJx9L01WLPUcJAZD9EPUefg0m/IoL2OTj5t5BgmVCqK752Wz/eiP6ko+n2daQepc1BtjHR1fuTHkH71MMzWm5lxlNKeKO96GkOJh1Kn7Q8DEQTFU6zF935hwc+TnoI/VwdmMBgCP92tf5WSXoIvahLKNjnAGH8sQ2W6zdBSYfTh9IXfOWh2L+5TCxavYJfkh5CI6evpFnOPlndYIXq8rhKOp4WKCdNSz0o1y/jKp1mbUnH01eW1C93FtTbxuAyS9MSkXQ8DTtRwAuPoq3/byK9p1TXLZf0GJqxdy0tgPtALK+2pIfQ2CE8bOrxkxXqusEK6y5z0tH0Mx6kV0jI8YcLIIg6YyB6knQ0TUieygGyQKLtqrT6vc+iScfTppNF9TXOEukS8rrHtUSbJj2Cpq9cMKcFkHTLIa7HHSLpQTTsRAlpMHwv8RFMCFGTHke7YGijlnd+Lx2vGJIeQCsCyrXg1Cv4MwO0XOg9+csplfQP055Lt5P7ytduvsi0PDgt6VD6k0j6PZJ+j8/oPxMqziKtOO4AAAAAAElFTkSuQmCC','belum_hadir','pending','transfer',NULL,NULL,NULL,NULL,'2026-11-26 10:37:06','2026-11-26 10:16:50','2026-11-26 10:37:06'),
(38,3,'regular',1,'EVT-JLXRE6UJ','rifa','bangkitz514@gmail.com',1,'362197','594f600b-4ef8-4309-a25e-e63d7fbd6d2c','data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAWgAAAFoAQAAAABSnlx4AAACyElEQVR4Xu2aQW7rMAxEWWSRpY/go/ho9tF8FB8hyy6C6HOGlNsmQIFsqAJ/ZhHI4pM2A1KUY2vvyJ4nfpXoV/0v9KeFJgxa282umDebbxys7UhiEV1PXxp0TJ+XB6dudgGNQUDHRGITPYIm5LR9cJk/+WCDu+dGPid6KN3uzLSZ7trKgYdW0X+CboDcy2sj5Lp/cEb0QBrzmKKFLUyFCJ0biR5CR8hjbqpPYdnTIAnR9fSp8HKPCAsiMu2HRNfTWQeZcp5OjZnmy+glxcqYXooupWHYZjOXuYURwyDPrW+mih5B00s+E8IMjit05GnzAwVRdDnNS5F76VfWSKfb9R793I0J5l72VwyiB9A8k/wXddDldHjJGYP6etHlNLKo0TAMGpoJWMgBn30Z/RY9jLaumZmG8kco6iAjoutpyn1qaOyymYByfT61rIOU6FQFzaMIrYPxTMpM6x2eYf29Z5roYhpnki29/O2I0cJj6h35eXESXU6nl8ajiDGWP4O7MUiJHkR/89JooVe9w86uokt0NZ23I1iYZ1JfxrY7BqKH0dASEDLNcIlFM8HbbG6EHRfR9TShdgQEOi3EfcntYyN+iWwUXU9zyr00nEn9LrTuFi/jGpuJkOhqOuSxs2Pg4bS5hfRydbrvKLqaxgg1roWFiNFUm5mEdBf7iR5FA/oqf3xV+nVN2rGLwV3RA+g4gXiJzZRDzIwJRpu7RI+gfSrTKbzMBEPKYZnly1PR5fQpmrpyCBpCysHmqIyi62keTi4mGAd0t7XuJUzNjUSX0yh2iLEObjbHp/BIOfyl6jRsJiN6AI28gmFwjh2Dx5hyEYJA+zLRA2mI34jEsgkFkafU1Z+zDooeRIeFB5sJKFOOX4089d+iy2iGAD1Q/sI5xOKtHNbnRqLraTqWPQTyKgrithyc9pSb6WVmmuhS+h2JfpXoV71H/wNT73AEO8m+2wAAAABJRU5ErkJggg==','belum_hadir','pending','transfer',NULL,NULL,NULL,NULL,'2026-11-26 10:37:09','2026-11-26 10:21:27','2026-11-26 10:37:09'),
(41,3,'regular',1,'EVT-5VK9O3UZ','rifat','gantengriejs@gmail.com',1,'8327198721','a8af0826-17b6-4e11-8fa2-1cf51d5f51a7','data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAWgAAAFoAQAAAABSnlx4AAAC4UlEQVR4Xu2ZPY7bQAyFGbhw6SP4KDqadDQfRUdw6WJh5v2MbCcOArhYKkDIYkFxvlHz8EjKG/lJxO+Fv0bT7/G/0LdwnG6He+Qy5fX4FXjJ5XwNVGLOdRBT0/X0QTKtomO+bNfinPn1IwGtJxFL03vQd+pEOlM0jyAhRM07nYgjEE3vSqfOBm1I6jb9T9DwlQ2WL1DTO9PJWK3cU1Q6jeNqUSX/2DWb/naagiFE6+wtGUTT9fQjbsGNAU5jIi1jJI9oup4eBjNN5Q6sILhDvCTWsulKWn1wCX4LJRe71z5I+WZ8Jh05wKRl0/U09bKW3L/VGZEEIYspdaem62lAXuy2jWHcR0MkNEtFR9PVtP4iTqTpND6EPpOsLipHMVPT5bQEQ+Zmt0xeHULtj29adJuWa7qe1k9vM4fTSILjiloa4tEtZMKmy2lqySzZ/l4CNBc7HTFwrely+rl/g0Zmg8l72vlQSU+yqely2tCUttwDmpMJX4TYWmTT5XRwY2AfTF+7Pn+M4313RunddDktp2FjSNkJ7U/frtohCHk1H9F0Na0p5ZmkWMNaYiOXCWfJTKbpHWhNIAynCFqOWqrraVxJVF9reg96+AoQH62ckvS4wnrB98QvfbDpIvo2Mg0nJt4q2BmHwVary3c0XU5zUbiE17ikhEHLJRoigXlL8KKm62mdpbtexDn14ynoEwcYoKHl0vQOtEoMGAzDicEzXaO6mlKvG0fTlXTKRWnLUULSDwgSXmlCzq2md6Hny9ATJaurKUXLSV3JPDVdTj/C17aGiPta9Qj5KJqupzmlGCct4igpwuOKDXGi9yxz0+X0QcerFgWWUu0PldB/g3jfnbHpPWhJ6OFkg/GaKjpi8I3L1PS+NEtWjom9BxO+9MGmd6IpWGJ1YIX79/YRm2OZaHoPWs/ug1q7N6fFEc/ojGuoIc7ZdD0djg1K/xMI12IkZ2nJo6ar6U+i6fdo+j0+o38CbBQjeu5rwpIAAAAASUVORK5CYII=','belum_hadir','pending','transfer',NULL,NULL,NULL,NULL,'2026-11-27 03:28:18','2026-11-26 11:09:15','2026-11-27 03:28:18'),
(42,6,'regular',1,'EVT-HDL1MV83','rifat','gantengriejs@gmail.com',1,'2321323','8b0bf351-6fff-4be2-9f5b-649ebf652e4a','data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAWgAAAFoAQAAAABSnlx4AAACyklEQVR4Xu2aMc7iQAyFvfoLyhwhR8nRkqNxlByBkgLh9Xv2RCxIK9E4K+1zNXg+p/lkzwQw/ybsPfHXEP0Z/wt9t4zpbr/ct8VvlwcX++T+jI1lL2IR3U//UNM+ocw3m90fLwtbHWXOB4nup1PY4ZIBczfDgyA1HyT6RDqhiOy06L3RaaL/BfppCWWDYSAaTjHRZ9KOiNQPXc7RYKyPTmPwQc4mFN1OZ84mSI0Uyt4WRYjup4/IsqUW67UG4muI7qdrDv6hMGKuERlxSUZ0O53mxpm0LXB2lIW+kBrnVkoV3U5T2LIbDifm8iKO4yoWh+ZyKbqZdu7lgjTKtqoPl/NtDETR7TSE8UxKdj/ejpKGZjRhuRTdSvNbHoewQLGXr0kZcBn1aDmE6H4awy7u39zDIqceMpSKOcjPi+h2mnsrTLGdbK7FsrPTSmp4XOFSdDNNBsK4dwUNhZHEQMQpxVkZUkW30+y0tYQhddjlZIz6OsBEn0CXwjQXqZIae3xfirL3OSi6j66+mp3jj1If9RI7ruYl1UW30zCH+zdvDDn1MoN6ZowuRZ9De7rMd9dxESeNgFSWVV+K7qSrwXbD1HtpMA5ElGEOwq7oM2jENs4kBMsQgFBmaddFn0DjDhEu+S1PDsRRltA+jSeK7qbvluZuvOH5S1/RZSzKpYk+gR5TD2gtnpA683Di1RyBXdFn0NxjGe4Q+NMbWw4uo56PqTkoupvOdiqXhrKCWL9BJBeL6Hb6CAxECDveVG/jzwfOX4xMdD9NKKLeXckNu8hgQd+xJbqdRhe5Y8/YYJyDyBh/oosMn4iU6H66zGXqOufbrNVArMgy0afS0U47zyQseNULCJ3mYw6KPpHGIuegzfmv6xUtVk0oup/GR995JkWnGc8kZOziJZUuo0x0O01juEMwxtuR4biynIz1hd0iup3+JkR/hujP+I7+DajMQgdsIf0UAAAAAElFTkSuQmCC','belum_hadir','pending','transfer',NULL,NULL,NULL,NULL,'2026-11-27 03:18:06','2026-11-26 11:10:13','2026-11-27 03:18:06'),
(43,3,'regular',1,'EVT-E2JPARY1','rifat','gantengriejs@gmail.com',1,'3927498','9df71bb5-f73e-495a-84ad-fbfd9425347f','data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAWgAAAFoAQAAAABSnlx4AAACzElEQVR4Xu2YPY7rMAyEGWyRMkfwUXw0+2g5io6QcovF45sZStqfAA9IQy3wyCJgxI9uBiPSNn8l7OfBP6Po5/hf6HeLuPmHsbchubgd3sze/qCwt07sRefTb5KJEOhz94egw/1xRRtOUGKcRa+gQ7ApoWo6ebfLSOJBRS+kjQlZ0vSeS9SifwFNyyHbnBL6aRucZkWvpiVe1/K4U8IIXYiAWpwUvYK2iBtFVe0p6UTR+fQM1uQrjit3ikp1Ac0oOp8OKLZtOY30SRChtu7GovPpuP4wk/iXyklUhCA8aC7iRafTugeHwSx2CG4M2iEC0hOdDys6mdavtGTN75urbfQ7x5XcaFK+6FRadrK92RVHpGU53oM3vbviZozSWXQ+/RlDOfYjWv8qZ6T1xKLzafrKaKcYVxa+kve6hHhNcnqv6HxaNS4KA1LNbJOipGcUnU3HPaigqIKiTase6GbsL3oF3a8/aNmdpjaMK06pWPXUX/QSWsEaBUNNba4pxbbTWIK6thedTkswp68snDZF1f491S16Bd2dhv2bCYP9mFtN+zcf9BgvsUVn03LRgSMJRiimlHOx68kVTV35olNphiBKCOXi1uOpdj7ejP59ShWdSTO780htdFqISsMZJRQztCw6k9b+fVBLLeKsaUqBvkZ/i/37LDqfZuDI40I02zSTImENTou3WTBFp9NRsyFYUy7vTXW1TISWRafS4TTWCIHGDsEY4wpa6n9oWXQu3ScQJbzoKNRFv5wmZb/6suhcugdFDeU+9FJkpk8MMJjriix6AU2DMYavmLANkNrovaKX0ay5xytrXH/o1RlXPbWJtr3oBbSyPpyG0+JEtEWwWvQymgm05P4tCG0aYPBe7y96Je2MLqoStOH6a2oZ92DRufSXGhObn0rJ8B6Mj6c/bs2iU2ie2bRTT+g0QeE9Wa7ofPqVKPo5in6O1+i/Wi+K1pK25TEAAAAASUVORK5CYII=','belum_hadir','pending','transfer','payment_proofs/NP6YJuXZC6uzp93zY2NMJMY3OgLvCZ6bZ8mXAJb4.png',NULL,NULL,NULL,'2026-11-27 03:55:46','2026-11-26 11:13:33','2026-11-27 03:55:46'),
(44,3,'regular',1,'EVT-YB7OLMEB','rifat','gantengriejs@gmail.com',1,'+6285883541534','0d9885c2-8120-45d9-949f-656192e82c38','data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAWgAAAFoAQAAAABSnlx4AAACzElEQVR4Xu2ZMW4jMQxFGaRw6SPMUeZonqP5KHOEKV0E0fJ9SmNnDSyQhiqWLBKZel/NBynKtvabsL8T/4yi3+N/oR8WcX3YR7Nb27Vo27pfBdi6d2ItOp/+JAn0+W1ts+UwMtvaDht6EVvRM+hvfMLCMOy4aM9ll4a+bxU9lYYJGabi7jNT9HT6a7Q/X5Cxy5fFVtHzaCxrPfVsiE5HoCeKnkH35Am9L4as6HT6DPZIaYbw1dI06r1G0fl074OY6p+8/cXogIwtDzLDy6Iz6TDs3p3btMvYfaf22o/3UtET6H45aYYgVHK3+3JI6TZbmFp0Pj2g4xKDXbyOzicrMjGeKXoOvblhfdqWVLITOtiKSis6l6bSZNgYxK2bipdcV+z/6INFZ9KsmL/75aSu55klvETGiZxUdDrNoEBdhWyNkmPh91ZAiuiDRefSpLphH2R3i9cRMiDrpjZVWtHJtFJreElD1J2Ecy0eTl6ERU+laX8qsOaLMW3LQpn6Mn8XnUo/TF3v7IOSsxiX032JSuPUopNp/cVL2t+LzJb+TLqbnklFz6Kf4RZafCsn+lsN8WAi56Cis+kop7bb+DJOXY+9Ux8/PDS8LDqXHj0uDHOZ6soYJiTjoDFVFJ1N63WkZge9eVqVJkgybO4tsuh02pghetdjYjjY86SpwJjwwl0regKtlGFhwzlmCHXGNopw17YURafT/JeFLuOWoiHinA7CZsk4qOh8WgXWoVuLiUGmyssNIyVbi06nzwgImT7el0g71HgvRR88o+gUmq5H6CpqTNv8R6ZvUY1barhbdDqtPtiAVHLLs8CovdNLnVF0Ou0+yTCcu3FdadG6hREhK3oqHTEslLvDS2eKnkuTOvTDw7bushBTTQ+nregZtPzrl5Nk6Ck5oCi5kBWdT1vENX7w9gUZris1RC30rZzbXHQ2/Zso+j2Kfo/f0X8ALtNqAHnNmFMAAAAASUVORK5CYII=','belum_hadir','pending','transfer',NULL,NULL,NULL,NULL,'2026-11-27 03:52:29','2026-11-26 11:23:49','2026-11-27 03:52:29'),
(45,3,'regular',1,'EVT-TL86A4MD','rifat','gantengriejs@gmail.com',0,'+6283279829379','f532f601-c3ee-476e-a8e6-b5079b0f0907','data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAWgAAAFoAQAAAABSnlx4AAACvUlEQVR4Xu2ZQW7rMAxEFXSRZY7go/ho9tF8FB/ByyyC8HOGkpI0aIFsqAJ/uFLJp2wGHNJqsU+ifE/8GqLf43+hryXiwr/X2TxzwmFvmb0Ss+h8+ovJp9rZ7pT4APJ8TfQA+u5JpG4nZo/zzRNLpVmC3qLH0ojVtSyu7oNeTPQfoHlwyOiD3nuePtlPWopOolGy6DTPTqTj2hcNscssOp8uEdTSUyHqy6ESovPpHlVC3yF8SplthQeK2kJ0Pk3729twQsvB9bCR12uX2o2i02m0k8d0nJnwGu5HFcCyeQnLX3VN0Zk0A64XB0ypUK6LCho/KDqfhv1BJ2PLFb92RQm9R0Nc/Q98zYoeRb/4YNS8wShqvdb7UnQq/XC92k7d9VoJ9030GPoGLbEolOgrTim0HEUFd0BmhOhsmp9AiD6ceFj7VvEUotPpgphjY6CEfO5ZrDfYTosUPYZ217NtCvvjAXk3xHBGjKvmlaKzaQYFwzU02MsB+l7iC2oWnU53HwzBNmjpNe+0SxtgsfyJHkAj6HotxWuEHqtePYhOp29oJ6zd0HItiApR5pWlCNGDaN8YYia568H+Ql2nW++JHkE3Hzyi5lAVFVMK970UD0Cz6Hw6+gpaUlTUcPDgqrdgXOFQROfTdSZNhm3b+6qw5VAP+3NRrX7Wis6nQ8I93n0MnVZpQpAw9BY9gIYPIhVPbys7rdNhiFVm0fk0O821LPxSXVxLLuK+TBSMqxpdedHJdI1rgWDc8AokLO2dLkr+Q6LTaZ48CHlM4Ywxt54sUvQQGvZntvdXHv6/gfeftOQ10QPo8MFKG6YUa8hEy9EZEaKH0RSsNZhRXcMOgRLVfdFSdDYN5eqBmbi2Qct790HRubQhoFwI9ngA4mK3znWH+OaaolNont5nEl/lqOXEnxM9gv4kRL+H6Pf4jP4HCEHjgK5FrS8AAAAASUVORK5CYII=','belum_hadir','pending','dana','payment_proofs/Q3WGg0niK76NgMFtb3TW5T6sYB6GQ5sw0E6uCQTu.png',NULL,NULL,NULL,NULL,'2026-11-27 02:30:43','2026-11-27 03:51:17'),
(46,2,'vvip',1,'EVT-K1FXDQOL','Fadlansyah','superfadlan86@gmail.com',0,'+628985521538','237a59c5-568e-40fd-abff-e124e890e128','data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAWgAAAFoAQAAAABSnlx4AAACyUlEQVR4Xu2ZMY7jQAwEebhgw32CnqKnSU/TU/SEDTcwxGN3c3TGGTjACSdYMrDHw6KSRnOosfk7Yf9u/Deafo2fQn+b4vP792W2HcvXh8fC1jN2gtjXM4m16XoaW+7IAbIlflyQOHbsl9sWCxJ70zPooVx8uR9GKBYSFVoq1fRMGnqF08w+sNDO84Oanko/oKWfhqCE/kinNT2Phoi5BS0pqu9oiKhnGXeankADiuApxdzLIomm6+k7mIvDyXOGiHjguHqKpuvpcRSF5cJpMTqEwXKwQ8pwbpFpup6GYPsaWmLaNlhOCCY81LselFo2XUxjdDhMM0SUEVJAVMs+iFTT1bTanwO6uOVqf6h3aHksd3XT1bScBrWiLHLhtFxEYP4+7velpsvp0fUoKhc8nLahrse5xbKmJ9B3H9QpFV1PlsMplX0wz62mJ9HI0WmxNXZksDugbtOT6AiMcfvqKtvSadEHISp65dp0OY32h5Wj/aWEpM8xQ8RO05NobkVwdOCvEdkHM5V9sOlSmqstckzIV1it0lJluWi6nDa66KTBwmmLZj6WwXIjmp5C806HOWfZ+BMoj6sIiZpds+lKmu9CCGm5Or2H44oQLMd003Nol3KkEeyMgHLnVFkwTVfTcFp0PSmXND5zJ6CT767Ssulq+oKvFtf1HCV0dj2mIKo6ozU9iQ7ldGf6nFP9SKG+6XraqRznb2qJG9KAlpT5LvOmJ9AX3o4goVHUvCE1+7zvGnAlBHWbrqbv4GsSF6g3e9IyL7ubLqf/KscLBYOWKvvCZZyhM7J+86brafRBT6dh1LO890FnlIS3zE3X0/DVEAw5nkmY+dJyCliu6Xk0BNvXc6QX1ymVKTyo6Xm0LAdfSTk5jd5TWdMTaCLnPc+xIcJp+uNhc2jJRdP1NFY2ZojtWFgsLfkgXHZrmGi6nH4nmn6Npl/jPfoPSevg1fFhMJYAAAAASUVORK5CYII=','belum_hadir','paid','dana','payment_proofs/qp7mKlo9LywMp6Uojejj3U2e0wXt7FyU4rw0Alhy.png',NULL,NULL,NULL,'2026-11-27 03:57:07','2026-11-27 02:35:04','2026-11-27 03:57:07'),
(47,3,'regular',1,'EVT-W7HTSL8P','rifa bangkit permana','rifagendut05@gmail.com',0,'+6285882541534','e37278dc-0e96-474d-8dd7-8fefcaf793a4','data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAWgAAAFoAQAAAABSnlx4AAACyUlEQVR4Xu2ZMW7jQAxFGWyR0kfwUXQ06Wg6yhzBZYrAXP5PSk7iYAE3nGI/i4QgH6f5IIcjm79i9jPwTxP9bP8L/WFpF/98c1vdb+/hPABbRhGL6H76D6ODtG92Zb1vi9/MEFkiBdtEz6Dv0Amhu4EOLSOw+jDQTB31oufR6LTDiTIjhDLR8+lquWiwiKD3DKKyCUXPo8mM6jSOP+RiICJCLUmInkEjaegrSLgtEPWHU4Tofvo0iJpluTqkqKHlw0T309lOTBWE6yos5+AOmUXPodFpgJw7xLpfM25YxKEuDuJ7KRjR3bRDsC2y7wnBzk6DUxs5zxDdTXN1QChbDgPxnkUpYR1UWorupaklNgbj+Ls+9m84WeaQWfQMOgQLS2jDDpG0U10clPTqovtpGLTE/xCsnLicsiwaLA5KTHQ3/du2jYG4YzLyoCJX0RPor2scHY6/dc/x56fMoifQuKVwA1FLLBN+bBXOe4sb+bd9UHQf/QEqJLywwViG8eeI5EEDf5kS3U0zdE69Awotc5ngQRRV9CQaOY6/vK6o5W4cf6yH3kiJ7qbPYXeE8jsC52DWD5aFqKLbaVqG2Fee11VoWeoamhDqiu6na9iF4RGLMux8YQNVxnsL6tadJrqXjk6rqXdHaOTqwPqwcHI1j4NEt9NnjlPP0Wl8L+3H64gDkWWiZ9FoMNLD8DND/LHc8NBpxy8QortpQhDsvKXyUynp1PJWHx1Et9OAuDEcV1FaQogcJnoKXZbDbo+ph07DaxYMGiwioufQ9OyceuFgMjpXvRx/cERPojHs3Ee9jnYk8k6qg+i81Xcf0d00JFyKtmP8rTiCorLE2JKip9Fw2FdZtiCdKcud75uWorvpSG9c9ejYBd8aqveM6orup5kdlfPBVY8732MgBnNoKbqVRtS+rg7ZYBiIPCd2PpjoGfQrJvrZRD/ba/RfBb+cNZK32yoAAAAASUVORK5CYII=','belum_hadir','paid','dana','payment_proofs/X6ItlQOuPIVKX5Ea3eIYKtZA4qtzCl80NPd0HQ7i.png',NULL,NULL,NULL,'2026-11-27 03:52:16','2026-11-27 02:55:06','2026-11-27 03:52:16'),
(48,6,'regular',6,'EVT-0CEAHYHR','OKAN','akuokan03@gmail.com',1,'+62889734455678','a2d5e125-9b85-4eea-9b0d-f7ec8ac35b07','data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAWgAAAFoAQAAAABSnlx4AAACyUlEQVR4Xu2ZMW7jQAxFGbhQqSPoKDqadDQdZY6g0oURLv8nR07ixQJuOAGWv4gH5KOaD3IoRfQdyc/AP1X0q/4X+i6u+X77tJ9VLfKBVJtVGWlBrEXn0zekLAeItD5EdJeFB9lYZtqLHkG7YTNMVT1EJrOQ+YAiVfRIWh9sMD0F7lruFHe36F9B2+92CHNPodOKHkfTQYTickLkC44HQUWPoCPIHcJCoH8celnR6fQllm3HoljseF1hDn5T0fl0zEHQ5pyeE+KCDY8p8a2ie1l0Ns1tu9O+drMeA9HcPadYL4rOpnlL7WsTWnjldivAAYUiPhCLHkB/cvydDNuG57JIpPSporPp6DSZOfU6bWFs5OElbRZ4WfQAWs05jD+0XGzbsvAXA1HiJbbodJrtJNy/mdbeYDYZcV3ZwdcLlBadTNNCQmEYP/eYmvQPQJSVFZ1Ow0KMvzks1JPfTHeUISXSt4q16EE0oH4nQXh39XpogplFj6CRs8uJIXSaXssE63FwFT2AviF/LG6qWF/hXYhl8SBLPzgZi06n+dfk/2/AAZBZeNV7pOgxNO6kuIpgIb1ELm6pVeklZmXR6XRYKJMy12Kxg4WgN0UET1yLTqfvEsMOOT/0RTxWveafGDYtOp2mdnhJUwlBh/ATA7wkjQcVnU3TwqeOJSI8cJloXiZFj6GxZDPkpiJ3WaiYg9J3iKLzaepZ5i3X+O5q9cuXHaLobJqhDlHMmZe+/Ln6HCw6k76EZcK8XPjNFM75Im6Q28w5WHQuTUjgJbRbg9FUeIlVjxF/kBadT/scbOwrGEZhDvKrnNJLlCFadDodaxzbaUOD0blDeEu58EQrK3owfSzhnB36LTVzh5CiR9OCz3NsuS4zVfp/74rOpxVqYRhojj+WKXqv/fWWKjqFxkl6O1mnnfgAhE4j7Qc+aC06nX5HRb+q6Fe9R/8BTfRBilZcRAoAAAAASUVORK5CYII=','hadir','paid','gopay','payment_proofs/C9FB6XiFGW0KhYo6HsRJl5oLht3UjpERuXix68JW.png',NULL,'2026-11-27 05:05:34',2,'2026-11-27 05:02:13','2026-11-27 04:52:21','2026-11-27 05:05:34'),
(49,3,'regular',1,'EVT-NZA0OPIR','rifa bangkit permana','rifagendut05@gmail.com',0,'+6285882541534','55cc9275-efcf-4e49-a69b-aca05d3f2b32','data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAWgAAAFoAQAAAABSnlx4AAAC0ElEQVR4Xu2ZMY7bQAxFuXCxpY/go+homqPpKDqCSxeGGb7PkbKIgwDbzCwQsqKHb9R8fJKSzb8T9ufBP6Po9/hf6IdlXP1p5i2Sx+XFwc0flwBs2TuxFD2evkim/er+CmW3mytpHfG2UIpoRc+gUU5H0L53LE5S5p4UPZd+qub3z7xG4m6rF/0D6Id9uJx2JPdP7hc9l3YCLT9iJvVxFRCR3vtr1yx6CA0BhKhxtL8nnSh6PH2Gar6ZqQ+eUIqaUfR4+sURNZwWEMMpaL8Dc//a3Vj0cPrB2erUgl43tDzogFLLJ3Or6An0JXeIhFBO6pqxTOTqoGWi6Cm0DBa13CE0nHSPrUI0D9ITix5OdxfFEUnjGtGirP3boPNa0cNprQ6CnhK1zyRo+mA+KJ9Q9Hi6D6ez/Z2vrAm1L+Oq6NF0Njsg1xGQ9m/vJZIeRc+gpSUGU9dTrEypvEZS9BxaXY+PcYoQ1ftWYTmcVFJS9Hj6ECwM5mp2+cqK9473JX0zDZmLHk8/lUaNZcIxGMrR/tJ7CtQtegLtWh3og32H4BrJabCMVvR4GhfplxoiltM+F8rpTzucli9OEUWPpjPU7NJOd2iX5VLm25fvPkWPpSUhi8LZ9XJcbTeNqy6qH04rejDNcEJLrjVq+CoSBYv46b2iR9P63LOipclO1PK+RD03cl0tejgdlC27lmzRaJn3JSE0Mhc9gVaGwTScUjnj7QjvvXIRR++iZ9C5KEhLSWipZZz09kfIe0XPoHtIwnDaNTujM64glygFzUnRo2kgIneI45rUlcEaMhc9i05oz8/WDVAGW1wDTH1QJoyTosfToZOUy9jhj+FEot8yYdHzaBlsjfbXyzf/PcC6ukXPo2W5LXYIZ2PY7BhXlF5nHyx6LA3kh9P43MNJs0hMU4rVXE8sejxtGVe6XooqiB8XiXrLT9tFT6C/E0W/R9Hv8T36FzBaDIVOya1/AAAAAElFTkSuQmCC','hadir','paid','dana','payment_proofs/D3jPrMlpDWFvizMYj5Hm9oJC8p3DnRe2v4IBoLUX.png',NULL,'2026-11-27 10:21:25',2,'2026-11-27 10:19:05','2026-11-27 10:09:00','2026-11-27 10:21:25');
/*!40000 ALTER TABLE `tamu` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `users`
--

DROP TABLE IF EXISTS `users`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `users` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `name` varchar(255) NOT NULL,
  `email` varchar(255) NOT NULL,
  `phone` varchar(20) DEFAULT NULL,
  `avatar_path` varchar(255) DEFAULT NULL,
  `email_verified_at` timestamp NULL DEFAULT NULL,
  `password` varchar(255) NOT NULL,
  `role` varchar(20) NOT NULL DEFAULT 'petugas',
  `assigned_event_id` bigint(20) unsigned DEFAULT NULL,
  `remember_token` varchar(100) DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `users_email_unique` (`email`),
  KEY `users_role_index` (`role`),
  KEY `users_assigned_event_id_foreign` (`assigned_event_id`),
  CONSTRAINT `users_assigned_event_id_foreign` FOREIGN KEY (`assigned_event_id`) REFERENCES `events` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB AUTO_INCREMENT=14 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `users`
--

LOCK TABLES `users` WRITE;
/*!40000 ALTER TABLE `users` DISABLE KEYS */;
INSERT INTO `users` VALUES
(1,'Admin Eventku','admin@eventku.test',NULL,NULL,NULL,'admin123','admin',NULL,NULL,'2026-11-20 09:20:14','2026-11-27 10:04:29'),
(2,'Petugas Gate A','petugas@eventku.test',NULL,NULL,NULL,'petugas123','petugas',8,NULL,'2026-11-20 09:20:15','2026-11-27 10:04:29'),
(3,'Rifa Bangkit Permana','rifa@gmail.com',NULL,NULL,'2026-11-21 08:26:22','$2y$12$n4jdET3dq0pTxvemPA4lfeEd84T/oouST13lOAi1x17xXAJvCqrHy','user',NULL,NULL,'2026-11-21 08:26:22','2026-11-21 08:26:22'),
(4,'rifa09','rafifrifa0@gmail.com',NULL,NULL,'2026-11-21 10:24:03','$2y$12$aeWISBxlAh.LZ8bwv9l8J.eDIikBezFT6wPiV5LTs6CFnHh7toH3O','user',NULL,NULL,'2026-11-21 10:24:03','2026-11-21 10:24:03'),
(5,'bagus','bagus@gnail.com',NULL,NULL,'2026-11-24 01:12:11','$2y$12$9lHGalDBl9KA8mMdWxeODOLP4vD58Z0II2LgtFqDf8rn8P/5FrU96','user',NULL,NULL,'2026-11-24 01:12:11','2026-11-24 01:12:11'),
(6,'Rifa Bangkit Permana','rifa0@gmail.com',NULL,NULL,'2026-11-24 01:31:02','$2y$12$enqsAboM3MF6WcE0VpCjGexp6S7rx9rqEwjEFIwQOk5tf8UrodaXu','user',NULL,NULL,'2026-11-24 01:31:02','2026-11-24 01:31:02'),
(7,'alditeher','alditeher@gmail.com',NULL,NULL,'2026-11-26 00:35:20','$2y$12$QZzkgCPIIj4wE6KqONetHe8PTiFCZm4jd8pIVsqxqZBfIGHwJJazO','user',NULL,NULL,'2026-11-26 00:35:21','2026-11-26 00:35:21'),
(8,'feafwa','alditaher@gmail.com',NULL,NULL,'2026-11-26 02:48:52','$2y$12$2QR31B2Lm/IfJZLc40UWJuaCoJ6C1TOtQ.e0I5jVuZZ7GCtDbqxCy','user',NULL,NULL,'2026-11-26 02:48:53','2026-11-26 02:48:53'),
(9,'rifa','bangkitz514@gmail.com',NULL,NULL,'2026-11-26 10:21:13','$2y$12$7ruGmIn1Bw5HrF2qLdGpnuAyt5GSVlBrxgBFu7vkyO5nNHUSyBwfm','user',NULL,NULL,'2026-11-26 10:21:13','2026-11-26 10:21:13'),
(10,'rifat','gantengriejs@gmail.com',NULL,NULL,'2026-11-26 11:09:00','$2y$12$cW19iaaWqn5cXBc7cAC0xOM6fO0F0YSFgWc9oQEN8t2DKrk0I42Da','user',NULL,NULL,'2026-11-26 11:09:00','2026-11-26 11:09:00'),
(11,'Fadlansyah','superfadlan86@gmail.com',NULL,NULL,'2026-11-27 02:34:31','$2y$12$veFNqQMo7TbCuIS4tZobWeZg/c0apH1VVOku4UTxGimeV.aiKSWd.','user',NULL,NULL,'2026-11-27 02:34:32','2026-11-27 02:34:32'),
(12,'rifa bangkit permana','rifagendut05@gmail.com',NULL,NULL,'2026-11-27 02:54:37','$2y$12$MOGGXSpYrKTI/ad8/XNkn.xzNrrpFJy3BS5kzOx8yWyngUhcvCYUa','user',NULL,NULL,'2026-11-27 02:54:37','2026-11-27 02:54:37'),
(13,'OKAN','akuokan03@gmail.com',NULL,NULL,'2026-11-27 04:50:44','$2y$12$7MA4UGAVlNyvQbA51UKAx.SXDYR6ZEzV4Hb.QhNCLM4ws7MRlxh9u','user',NULL,NULL,'2026-11-27 04:50:44','2026-11-27 04:50:44');
/*!40000 ALTER TABLE `users` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `wishlists`
--

DROP TABLE IF EXISTS `wishlists`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `wishlists` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `user_id` bigint(20) unsigned NOT NULL,
  `event_id` bigint(20) unsigned NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `wishlists_user_id_event_id_unique` (`user_id`,`event_id`),
  KEY `wishlists_event_id_foreign` (`event_id`),
  CONSTRAINT `wishlists_event_id_foreign` FOREIGN KEY (`event_id`) REFERENCES `events` (`id`) ON DELETE CASCADE,
  CONSTRAINT `wishlists_user_id_foreign` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `wishlists`
--

LOCK TABLES `wishlists` WRITE;
/*!40000 ALTER TABLE `wishlists` DISABLE KEYS */;
/*!40000 ALTER TABLE `wishlists` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Dumping routines for database 'uprak_event'
--
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-11-27 22:24:58
