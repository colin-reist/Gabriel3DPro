-- PHOTOS DE DÉMO (Unsplash, licence libre) — développement uniquement.
-- Fichiers dans .data/uploads/products/<id>/. Rejouable.
DELETE FROM `product_images` WHERE `product_id` IN (1,2,3,4,5) AND (`image_path` LIKE 'products/%/demo-%' OR `image_path` IN ('products/1/5a24b53e-ea7a-453b-ae65-97e6d91980d9.webp', 'products/2/ad473aaa-ffd7-4200-a2a8-90d7fc3f2432.webp', 'products/3/7c337d9d-4d12-450e-8db6-465bdfb2b5f0.webp', 'products/4/7b94016e-3a12-4113-a68b-6236045ad1d8.webp', 'products/5/6a6b14a2-fce4-4f48-91ab-6e037ec03732.webp'));
INSERT INTO `product_images` (`product_id`, `image_path`, `sort_order`) VALUES (1, 'products/1/5a24b53e-ea7a-453b-ae65-97e6d91980d9.webp', 0); -- Photo : Snapmaker 3D Printer / Unsplash
INSERT INTO `product_images` (`product_id`, `image_path`, `sort_order`) VALUES (2, 'products/2/ad473aaa-ffd7-4200-a2a8-90d7fc3f2432.webp', 0); -- Photo : Jainath Ponnala / Unsplash
INSERT INTO `product_images` (`product_id`, `image_path`, `sort_order`) VALUES (3, 'products/3/7c337d9d-4d12-450e-8db6-465bdfb2b5f0.webp', 0); -- Photo : MChe Lee / Unsplash
INSERT INTO `product_images` (`product_id`, `image_path`, `sort_order`) VALUES (4, 'products/4/7b94016e-3a12-4113-a68b-6236045ad1d8.webp', 0); -- Photo : David Clode / Unsplash
INSERT INTO `product_images` (`product_id`, `image_path`, `sort_order`) VALUES (5, 'products/5/6a6b14a2-fce4-4f48-91ab-6e037ec03732.webp', 0); -- Photo : Grysell Alvarez / Unsplash
