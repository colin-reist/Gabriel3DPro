-- DONNÉES FICTIVES POUR LE DÉVELOPPEMENT UNIQUEMENT.
-- Ne jamais exécuter ce fichier sur la base de production.

SET NAMES utf8mb4;

-- Coloris des produits (la production n'a que « Blanc » pour l'instant)
INSERT INTO `coloris` (`id`, `name`, `hex`, `in_stock`, `sort_order`) VALUES
(2, 'Noir', '#1A1A1A', 1, 2),
(3, 'Jaune', '#E0B800', 1, 3),
(4, 'Vert', '#2E9940', 1, 4),
(5, 'Bleu', '#2A52C0', 1, 5),
(6, 'Rouge', '#C82828', 1, 6)
ON DUPLICATE KEY UPDATE `name` = VALUES(`name`);

INSERT INTO `shipping_formats` (`id`, `name`, `max_weight_g`, `size_rank`) VALUES
(1, 'Petit colis (≤ 2 kg)', 2000, 1),
(2, 'Colis moyen (≤ 10 kg)', 10000, 2),
(3, 'Grand colis (≤ 30 kg)', 30000, 3);

-- Tarifs inventés, à remplacer par Gabriel dans l'admin
INSERT INTO `shipping_rates` (`shipping_format_id`, `zone`, `service`, `price_cents`) VALUES
(1, 'CH', 'economy', 900), (1, 'CH', 'priority', 1100),
(1, 'EU', 'economy', 2400), (1, 'EU', 'priority', 3200),
(1, 'WORLD', 'economy', 3800), (1, 'WORLD', 'priority', 5200),
(2, 'CH', 'economy', 1100), (2, 'CH', 'priority', 1300),
(2, 'EU', 'economy', 4200), (2, 'EU', 'priority', 5600),
(2, 'WORLD', 'economy', 7200), (2, 'WORLD', 'priority', 9600),
(3, 'CH', 'economy', 2300), (3, 'CH', 'priority', 2900),
(3, 'EU', 'economy', 9000), (3, 'EU', 'priority', 11500),
(3, 'WORLD', 'economy', 14000), (3, 'WORLD', 'priority', 18000);

INSERT INTO `products`
  (`id`, `name`, `slug`, `material`, `finition_id`, `description`, `price`, `price_cents`, `old_price_cents`, `price_note`, `badge`, `badge_type`, `shipping_format_id`, `weight_g`, `sort_order`, `is_active`, `in_stock`)
VALUES
(1, 'Support téléphone bureau', 'support-telephone-bureau', 'PLA', 1, 'Support de bureau ajustable pour smartphone. Stable et compact, imprimé en PLA rigide.', 'CHF 8.–', 800, NULL, NULL, 'Nouveau', 'new', 1, 120, 1, 1, 1),
(2, 'Boîtier électronique', 'boitier-electronique', 'ASA / ABS', 3, 'Boîtier de protection pour montages électroniques, avec couvercle à clipser.', 'CHF 15.–', 1500, NULL, 'selon taille', NULL, '', 1, 250, 2, 1, 1),
(3, 'Pieds de meuble antidérapants', 'pieds-meuble-antiderapants', 'TPU Flexible', 4, 'Pieds souples qui protègent le sol et empêchent le meuble de glisser.', 'CHF 6.–', 600, NULL, 'le lot', NULL, '', 1, 60, 3, 1, 0),
(4, 'Vase décoratif', 'vase-decoratif', 'ASA / ABS', 2, 'Vase aux courbes douces, étanche grâce au lissage. Pour fleurs fraîches ou séchées.', 'CHF 20.–', 2000, NULL, NULL, 'Nouveau', 'new', 2, 400, 4, 1, 1),
(5, 'Coque de protection', 'coque-protection', 'TPU Flexible', 4, 'Coque souple adaptée à votre appareil. Indiquez le modèle lors de la commande.', 'CHF 12.–', 1200, NULL, 'selon modèle', NULL, '', 1, 50, 5, 1, 1),
(6, 'Figurine décorative', 'figurine-decorative', 'PLA', 1, 'Petite figurine à poser sur une étagère ou un bureau.', 'CHF 10.–', 1000, 1200, NULL, '–17 %', 'promo', 1, 90, 6, 1, 1);

INSERT INTO `product_coloris` (`product_id`, `coloris_id`, `in_stock`) VALUES
(1, 1, 1), (1, 2, 1), (1, 3, 0), (1, 4, 1), (1, 5, 1), (1, 6, 1),
(2, 2, 1), (2, 1, 1),
(3, 2, 1),
(4, 5, 1), (4, 4, 1), (4, 1, 1),
(5, 2, 1), (5, 6, 1),
(6, 1, 1), (6, 2, 1), (6, 3, 1), (6, 4, 1), (6, 5, 1), (6, 6, 1);

INSERT INTO `settings` (`key`, `value`) VALUES
('shop.email', 'gabrielferrara.3dpro@gmail.com'),
('shop.phone', '079 356 21 27'),
('shop.address', 'Adresse de test, 2800 Delémont');
