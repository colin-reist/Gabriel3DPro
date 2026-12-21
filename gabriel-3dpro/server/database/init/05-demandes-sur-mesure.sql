-- Demandes d'impression sur mesure envoyées depuis /sur-mesure.
-- Uniquement des AJOUTS, comme 01-extension.sql : à exécuter aussi sur la base de production, après une sauvegarde.
-- L'ancienne table `orders` du site PHP n'est pas touchée.

SET NAMES utf8mb4;

CREATE TABLE IF NOT EXISTS `custom_requests` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `name` varchar(150) NOT NULL,
  `email` varchar(150) NOT NULL,
  `phone` varchar(30) DEFAULT NULL,
  `description` text NOT NULL,
  `dimensions` varchar(150) DEFAULT NULL,
  `material` varchar(100) DEFAULT NULL,
  `status` enum('nouvelle','devis_envoye','acceptee','en_impression','terminee','refusee') NOT NULL DEFAULT 'nouvelle',
  `admin_notes` text DEFAULT NULL COMMENT 'Note interne de Gabriel, jamais montrée au client',
  `created_at` timestamp NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `idx_custom_requests_status` (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Fichiers joints (STL, STEP, photos, plans) : stockés hors du dossier public,
-- téléchargeables uniquement depuis l'admin
CREATE TABLE IF NOT EXISTS `custom_request_files` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `request_id` int(11) NOT NULL,
  `file_path` varchar(255) NOT NULL,
  `original_name` varchar(255) NOT NULL,
  `size_bytes` int(11) NOT NULL,
  `created_at` timestamp NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `idx_request_files_request` (`request_id`),
  CONSTRAINT `fk_request_files_request` FOREIGN KEY (`request_id`) REFERENCES `custom_requests` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
