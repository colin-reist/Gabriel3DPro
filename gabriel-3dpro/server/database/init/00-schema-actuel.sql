-- phpMyAdmin SQL Dump
-- version 5.2.3
-- https://www.phpmyadmin.net/
--
-- Hôte : s303ju.myd.infomaniak.com
-- Structure de la base de production (sans aucune donnée client)
-- Version du serveur : 10.11.19-MariaDB-deb11-log
-- Version de PHP : 8.3.36

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Base de données : `s303ju_gabriel3dpro`
--

-- --------------------------------------------------------

--
-- Structure de la table `coloris`
--

CREATE TABLE `coloris` (
  `id` int(11) NOT NULL,
  `name` varchar(80) NOT NULL,
  `hex` varchar(7) DEFAULT NULL,
  `in_stock` tinyint(1) DEFAULT 1,
  `sort_order` int(11) DEFAULT 0,
  `created_at` timestamp NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Déchargement des données de la table `coloris`
--

INSERT INTO `coloris` (`id`, `name`, `hex`, `in_stock`, `sort_order`, `created_at`) VALUES
(1, 'Blanc', '#F2F0EB', 1, 1, '2026-08-17 15:53:58');

-- --------------------------------------------------------

--
-- Structure de la table `couleurs`
--

CREATE TABLE `couleurs` (
  `id` int(11) NOT NULL,
  `name` varchar(80) NOT NULL,
  `hex` varchar(7) DEFAULT NULL,
  `in_stock` tinyint(1) DEFAULT 1,
  `sort_order` int(11) DEFAULT 0,
  `created_at` timestamp NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Déchargement des données de la table `couleurs`
--

INSERT INTO `couleurs` (`id`, `name`, `hex`, `in_stock`, `sort_order`, `created_at`) VALUES
(1, 'Blanc', '#F2F0EB', 1, 1, '2026-08-17 15:53:58'),
(2, 'Noir', '#1A1A1A', 1, 2, '2026-08-17 15:53:58');

-- --------------------------------------------------------

--
-- Structure de la table `finitions`
--

CREATE TABLE `finitions` (
  `id` int(11) NOT NULL,
  `name` varchar(100) NOT NULL,
  `description` varchar(255) DEFAULT NULL,
  `in_stock` tinyint(1) DEFAULT 1,
  `sort_order` int(11) DEFAULT 0,
  `created_at` timestamp NULL DEFAULT current_timestamp(),
  `image_path` varchar(255) DEFAULT NULL,
  `badge` varchar(80) DEFAULT NULL,
  `card_label` varchar(120) DEFAULT NULL,
  `tags` varchar(255) DEFAULT NULL,
  `gradient_class` varchar(60) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Déchargement des données de la table `finitions`
--

INSERT INTO `finitions` (`id`, `name`, `description`, `in_stock`, `sort_order`, `created_at`, `image_path`, `badge`, `card_label`, `tags`, `gradient_class`) VALUES
(1, 'Standard', 'Couches visibles · Prototypes et pièces fonctionnelles', 1, 1, '2026-11-06 15:23:34', 'uploads/fin_b25a3d3b7569.jpg', 'Standard', 'Finition Standard', 'Prototype,Fonctionnel,Économique', 'img-fin-standard'),
(2, 'Lissée (chimique)', 'Surface lisse · Étanchéité à la pression', 1, 2, '2026-11-06 15:23:34', 'uploads/fin_ed34e8623f87.jpg', 'Lissée', 'Finition Lissée', 'Étanche,Lissage chimique,Lisse', 'img-fin-lisse'),
(3, 'Sablée', 'Rendu mat et rugueux · Aspect professionnel', 1, 3, '2026-11-06 15:23:34', 'uploads/fin_905351aca5c0.jpg', 'Sablée', 'Finition Sablée', 'Mat,Rugueux,Antireflet', 'img-fin-sable'),
(4, 'Élastique (TPU)', 'Pièces souples · Joints · Pieds de meuble', 1, 4, '2026-11-06 15:23:34', NULL, 'Élastique', 'Impression Élastique', 'Élastique,Joint,Antidérapant', 'img-fin-elastique');

-- --------------------------------------------------------

--
-- Structure de la table `materials`
--

CREATE TABLE `materials` (
  `id` int(11) NOT NULL,
  `name` varchar(100) NOT NULL,
  `badge` varchar(50) DEFAULT NULL,
  `card_label` varchar(100) DEFAULT NULL,
  `subtitle` varchar(255) DEFAULT NULL,
  `description` text DEFAULT NULL,
  `tags` varchar(255) DEFAULT NULL,
  `image_path` varchar(255) DEFAULT NULL,
  `gradient_class` varchar(60) DEFAULT NULL,
  `show_in_order` tinyint(1) DEFAULT 1,
  `sort_order` int(11) DEFAULT 0,
  `is_active` tinyint(1) DEFAULT 1,
  `created_at` timestamp NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  `in_stock` tinyint(1) DEFAULT 1
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Déchargement des données de la table `materials`
--

INSERT INTO `materials` (`id`, `name`, `badge`, `card_label`, `subtitle`, `description`, `tags`, `image_path`, `gradient_class`, `show_in_order`, `sort_order`, `is_active`, `created_at`, `updated_at`, `in_stock`) VALUES
(1, 'PLA', 'PLA', 'PLA', 'Décoratif · Prototype · Précis', 'Plastique facile à imprimer, idéal pour les objets décoratifs ou les prototypes simples grâce à sa bonne précision.', 'Rigide,Précis,Décoratif,Prototype', NULL, 'img-pla', 1, 1, 1, '2026-08-03 16:17:28', '2026-11-07 21:49:30', 1),
(2, 'PETG', 'PETG', 'PETG', 'Résistant à l\'eau · Usage quotidien', 'Matériau solide et légèrement flexible, parfait pour des pièces résistantes à l\'eau et à un usage quotidien.', 'Solide,Résistant eau,Quotidien', NULL, 'img-petg', 1, 2, 1, '2026-08-03 16:17:28', '2026-08-03 16:17:28', 1),
(3, 'ASA / ABS', 'ASA / ABS', 'ASA & ABS', 'Robuste · Thermique · Extérieur', 'Plastiques robustes qui supportent bien la chaleur et les conditions extérieures, adaptés aux pièces techniques exigeantes.', 'Robuste,Thermique,Extérieur,Technique', NULL, 'img-asa-abs', 1, 3, 1, '2026-08-03 16:17:28', '2026-08-03 16:17:28', 1),
(4, 'TPU Flexible', 'TPU', 'TPU Flexible', 'Élastique · Souple · Joint', 'Plastique flexible et élastique, utilisé pour créer des objets souples comme des coques de protection ou des joints.', 'Souple,Élastique,Joint,Coque', NULL, 'img-tpu', 1, 4, 1, '2026-08-03 16:17:28', '2026-08-03 16:17:28', 1);

-- --------------------------------------------------------

--
-- Structure de la table `material_couleurs`
--

CREATE TABLE `material_couleurs` (
  `material_id` int(11) NOT NULL,
  `couleur_id` int(11) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Déchargement des données de la table `material_couleurs`
--

INSERT INTO `material_couleurs` (`material_id`, `couleur_id`) VALUES
(1, 1),
(1, 2),
(2, 1),
(2, 2),
(3, 1),
(3, 2),
(4, 1),
(4, 2);

-- --------------------------------------------------------

--
-- Structure de la table `material_finitions`
--

CREATE TABLE `material_finitions` (
  `material_id` int(11) NOT NULL,
  `finition_id` int(11) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Déchargement des données de la table `material_finitions`
--

INSERT INTO `material_finitions` (`material_id`, `finition_id`) VALUES
(1, 1),
(1, 3),
(2, 1),
(2, 3),
(3, 1),
(3, 2),
(3, 3),
(4, 1),
(4, 4);

-- --------------------------------------------------------

--
-- Structure de la table `orders`
--

CREATE TABLE `orders` (
  `id` int(11) NOT NULL,
  `token` varchar(64) DEFAULT NULL,
  `client_name` varchar(150) NOT NULL,
  `client_email` varchar(150) NOT NULL,
  `product_name` varchar(200) DEFAULT NULL,
  `material` varchar(100) DEFAULT NULL,
  `finition` varchar(100) DEFAULT NULL,
  `color` varchar(100) DEFAULT NULL,
  `quantity` int(11) DEFAULT 1,
  `price` varchar(50) DEFAULT NULL,
  `file_ref` varchar(255) DEFAULT NULL,
  `notes` text DEFAULT NULL,
  `status` varchar(30) DEFAULT 'nouvelle',
  `created_at` timestamp NULL DEFAULT current_timestamp(),
  `file_name` varchar(255) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


-- --------------------------------------------------------

--
-- Structure de la table `pending_orders`
--

CREATE TABLE `pending_orders` (
  `id` int(11) NOT NULL,
  `token` varchar(64) NOT NULL,
  `client_name` varchar(150) NOT NULL,
  `client_email` varchar(150) NOT NULL,
  `product_name` varchar(200) DEFAULT NULL,
  `material` varchar(100) DEFAULT NULL,
  `finition` varchar(100) DEFAULT NULL,
  `color` varchar(100) DEFAULT NULL,
  `quantity` int(11) DEFAULT 1,
  `price` varchar(50) DEFAULT NULL,
  `file_ref` varchar(255) DEFAULT NULL,
  `notes` text DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT current_timestamp(),
  `file_name` varchar(255) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Structure de la table `products`
--

CREATE TABLE `products` (
  `id` int(11) NOT NULL,
  `name` varchar(150) NOT NULL,
  `material` varchar(150) DEFAULT NULL,
  `description` text DEFAULT NULL,
  `price` varchar(50) DEFAULT NULL,
  `price_note` varchar(100) DEFAULT NULL,
  `badge` varchar(50) DEFAULT NULL,
  `badge_type` varchar(20) DEFAULT '',
  `img_label` varchar(100) DEFAULT NULL,
  `tags` varchar(255) DEFAULT NULL,
  `image_path` varchar(255) DEFAULT NULL,
  `gradient_class` varchar(60) DEFAULT NULL,
  `sort_order` int(11) DEFAULT 0,
  `is_active` tinyint(1) DEFAULT 1,
  `created_at` timestamp NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  `in_stock` tinyint(1) DEFAULT 1
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Structure de la table `product_coloris`
--

CREATE TABLE `product_coloris` (
  `product_id` int(11) NOT NULL,
  `coloris_id` int(11) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Structure de la table `product_images`
--

CREATE TABLE `product_images` (
  `id` int(11) NOT NULL,
  `product_id` int(11) NOT NULL,
  `image_path` varchar(255) NOT NULL,
  `sort_order` int(11) DEFAULT 0,
  `created_at` timestamp NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Index pour les tables déchargées
--

--
-- Index pour la table `coloris`
--
ALTER TABLE `coloris`
  ADD PRIMARY KEY (`id`);

--
-- Index pour la table `couleurs`
--
ALTER TABLE `couleurs`
  ADD PRIMARY KEY (`id`);

--
-- Index pour la table `finitions`
--
ALTER TABLE `finitions`
  ADD PRIMARY KEY (`id`);

--
-- Index pour la table `materials`
--
ALTER TABLE `materials`
  ADD PRIMARY KEY (`id`);

--
-- Index pour la table `material_couleurs`
--
ALTER TABLE `material_couleurs`
  ADD PRIMARY KEY (`material_id`,`couleur_id`),
  ADD KEY `fk_mc_couleur` (`couleur_id`);

--
-- Index pour la table `material_finitions`
--
ALTER TABLE `material_finitions`
  ADD PRIMARY KEY (`material_id`,`finition_id`),
  ADD KEY `fk_mf_finition` (`finition_id`);

--
-- Index pour la table `orders`
--
ALTER TABLE `orders`
  ADD PRIMARY KEY (`id`);

--
-- Index pour la table `pending_orders`
--
ALTER TABLE `pending_orders`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `token` (`token`);

--
-- Index pour la table `products`
--
ALTER TABLE `products`
  ADD PRIMARY KEY (`id`);

--
-- Index pour la table `product_coloris`
--
ALTER TABLE `product_coloris`
  ADD PRIMARY KEY (`product_id`,`coloris_id`),
  ADD KEY `fk_pc_coloris` (`coloris_id`);

--
-- Index pour la table `product_images`
--
ALTER TABLE `product_images`
  ADD PRIMARY KEY (`id`),
  ADD KEY `fk_prodimg_product` (`product_id`);

--
-- AUTO_INCREMENT pour les tables déchargées
--

--
-- AUTO_INCREMENT pour la table `coloris`
--
ALTER TABLE `coloris`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=7;

--
-- AUTO_INCREMENT pour la table `couleurs`
--
ALTER TABLE `couleurs`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=7;

--
-- AUTO_INCREMENT pour la table `finitions`
--
ALTER TABLE `finitions`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=6;

--
-- AUTO_INCREMENT pour la table `materials`
--
ALTER TABLE `materials`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=5;

--
-- AUTO_INCREMENT pour la table `orders`
--
ALTER TABLE `orders`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT pour la table `pending_orders`
--
ALTER TABLE `pending_orders`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT pour la table `products`
--
ALTER TABLE `products`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=8;

--
-- AUTO_INCREMENT pour la table `product_images`
--
ALTER TABLE `product_images`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=10;

--
-- Contraintes pour les tables déchargées
--

--
-- Contraintes pour la table `material_couleurs`
--
ALTER TABLE `material_couleurs`
  ADD CONSTRAINT `fk_mc_couleur` FOREIGN KEY (`couleur_id`) REFERENCES `couleurs` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `fk_mc_material` FOREIGN KEY (`material_id`) REFERENCES `materials` (`id`) ON DELETE CASCADE;

--
-- Contraintes pour la table `material_finitions`
--
ALTER TABLE `material_finitions`
  ADD CONSTRAINT `fk_mf_finition` FOREIGN KEY (`finition_id`) REFERENCES `finitions` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `fk_mf_material` FOREIGN KEY (`material_id`) REFERENCES `materials` (`id`) ON DELETE CASCADE;

--
-- Contraintes pour la table `product_coloris`
--
ALTER TABLE `product_coloris`
  ADD CONSTRAINT `fk_pc_coloris` FOREIGN KEY (`coloris_id`) REFERENCES `coloris` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `fk_pc_product` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`) ON DELETE CASCADE;

--
-- Contraintes pour la table `product_images`
--
ALTER TABLE `product_images`
  ADD CONSTRAINT `fk_prodimg_product` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`) ON DELETE CASCADE;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
