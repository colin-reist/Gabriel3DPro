-- Extension du schéma actuel pour le nouveau site (étapes 1 et 2 du cahier des charges).
-- Uniquement des AJOUTS : aucune table ni colonne existante n'est supprimée ou renommée,
-- l'ancien site PHP continue donc de fonctionner sur la même base.
-- À exécuter une seule fois sur la base de production, après une sauvegarde.

SET NAMES utf8mb4;

-- --------------------------------------------------------
-- Formats de colis (≤ 2 kg, ≤ 10 kg…) et tarifs par zone et service
-- --------------------------------------------------------
CREATE TABLE IF NOT EXISTS `shipping_formats` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `name` varchar(100) NOT NULL,
  `max_weight_g` int(11) DEFAULT NULL,
  `size_rank` int(11) NOT NULL DEFAULT 0 COMMENT 'Ordre de taille : le plus grand format du panier détermine les frais',
  `created_at` timestamp NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `shipping_rates` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `shipping_format_id` int(11) NOT NULL,
  `zone` enum('CH','EU','WORLD') NOT NULL,
  `service` enum('economy','priority') NOT NULL,
  `price_cents` int(11) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_rate` (`shipping_format_id`, `zone`, `service`),
  CONSTRAINT `fk_rate_format` FOREIGN KEY (`shipping_format_id`) REFERENCES `shipping_formats` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------
-- Produits : URL, prix numérique, finition, format d'envoi, modèle 3D
-- (l'ancienne colonne `price` en texte reste pour l'ancien site)
-- --------------------------------------------------------
ALTER TABLE `products`
  ADD COLUMN IF NOT EXISTS `slug` varchar(160) DEFAULT NULL AFTER `name`,
  ADD COLUMN IF NOT EXISTS `price_cents` int(11) DEFAULT NULL AFTER `price`,
  ADD COLUMN IF NOT EXISTS `old_price_cents` int(11) DEFAULT NULL AFTER `price_cents`,
  ADD COLUMN IF NOT EXISTS `finition_id` int(11) DEFAULT NULL AFTER `material`,
  ADD COLUMN IF NOT EXISTS `shipping_format_id` int(11) DEFAULT NULL,
  ADD COLUMN IF NOT EXISTS `weight_g` int(11) DEFAULT NULL,
  ADD COLUMN IF NOT EXISTS `model_path` varchar(255) DEFAULT NULL COMMENT 'Fichier STL pour l''aperçu 3D';

ALTER TABLE `products`
  ADD UNIQUE KEY IF NOT EXISTS `uq_products_slug` (`slug`),
  ADD CONSTRAINT `fk_products_finition` FOREIGN KEY IF NOT EXISTS (`finition_id`) REFERENCES `finitions` (`id`) ON DELETE SET NULL,
  ADD CONSTRAINT `fk_products_shipping_format` FOREIGN KEY IF NOT EXISTS (`shipping_format_id`) REFERENCES `shipping_formats` (`id`) ON DELETE SET NULL;

-- Stock par produit ET par coloris (une case à cocher dans l'admin)
ALTER TABLE `product_coloris`
  ADD COLUMN IF NOT EXISTS `in_stock` tinyint(1) NOT NULL DEFAULT 1;

-- --------------------------------------------------------
-- Traductions (DE, IT, EN) : le français reste dans les tables d'origine
-- --------------------------------------------------------
CREATE TABLE IF NOT EXISTS `translations` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `entity` varchar(40) NOT NULL COMMENT 'products, materials, finitions, coloris…',
  `entity_id` int(11) NOT NULL,
  `field` varchar(40) NOT NULL COMMENT 'name, description…',
  `locale` char(2) NOT NULL,
  `value` text NOT NULL,
  `reviewed` tinyint(1) NOT NULL DEFAULT 0 COMMENT '0 = pré-traduit par DeepL, pas encore relu',
  `updated_at` timestamp NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_translation` (`entity`, `entity_id`, `field`, `locale`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------
-- Réglages de la boutique (adresse, coordonnées, IBAN, textes légaux…)
-- --------------------------------------------------------
CREATE TABLE IF NOT EXISTS `settings` (
  `key` varchar(80) NOT NULL,
  `value` text DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`key`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------
-- Comptes de l'admin : Gabriel (gestion) et Colin (technique)
-- --------------------------------------------------------
CREATE TABLE IF NOT EXISTS `admin_users` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `email` varchar(150) NOT NULL,
  `name` varchar(100) NOT NULL,
  `password_hash` varchar(255) NOT NULL,
  `role` enum('gestion','technique') NOT NULL DEFAULT 'gestion',
  `last_login_at` timestamp NULL DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_admin_email` (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
