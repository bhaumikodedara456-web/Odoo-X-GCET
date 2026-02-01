ALTER TABLE `pickups_returns` ADD `created_at` timestamp DEFAULT (now());--> statement-breakpoint
ALTER TABLE `product_availability` ADD `created_at` timestamp DEFAULT (now());