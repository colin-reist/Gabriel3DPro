-- Commandes de la boutique (panier), avec leurs articles.
-- Uniquement des AJOUTS, comme 01-extension.sql : à exécuter aussi sur la base en ligne, après une sauvegarde.
-- Les anciennes tables `orders` et `pending_orders` du site PHP ne sont pas touchées.

SET NAMES utf8mb4;

CREATE TABLE IF NOT EXISTS `shop_orders` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `first_name` varchar(80) NOT NULL,
  `last_name` varchar(80) NOT NULL,
  `email` varchar(254) NOT NULL,
  `phone` varchar(30) DEFAULT NULL,
  `street` varchar(150) DEFAULT NULL COMMENT 'Adresse vide pour un retrait sur place',
  `zip` varchar(12) DEFAULT NULL,
  `city` varchar(100) DEFAULT NULL,
  `country` char(2) NOT NULL DEFAULT 'CH',
  `delivery_mode` enum('economy','priority','pickup') NOT NULL,
  `parcel` varchar(100) DEFAULT NULL COMMENT 'Format de colis au moment de la commande',
  `subtotal_cents` int(11) NOT NULL,
  `shipping_cents` int(11) NOT NULL,
  `total_cents` int(11) NOT NULL,
  `notes` text DEFAULT NULL COMMENT 'Remarque du client',
  `status` enum('en_attente','payee','en_impression','prete','terminee','annulee') NOT NULL DEFAULT 'en_attente',
  `admin_notes` text DEFAULT NULL COMMENT 'Note interne de Gabriel, jamais montrée au client',
  `created_at` timestamp NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `idx_shop_orders_status` (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Nom, matériau, finition, coloris et prix sont recopiés : la commande ne change pas
-- si le produit est modifié ou supprimé plus tard.
CREATE TABLE IF NOT EXISTS `shop_order_items` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `order_id` int(11) NOT NULL,
  `product_slug` varchar(160) NOT NULL,
  `product_name` varchar(150) NOT NULL,
  `material` varchar(150) DEFAULT NULL,
  `finish` varchar(120) DEFAULT NULL,
  `color` varchar(80) DEFAULT NULL,
  `quantity` int(11) NOT NULL,
  `unit_price_cents` int(11) NOT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_shop_order_items_order` (`order_id`),
  CONSTRAINT `fk_shop_order_items_order` FOREIGN KEY (`order_id`) REFERENCES `shop_orders` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
