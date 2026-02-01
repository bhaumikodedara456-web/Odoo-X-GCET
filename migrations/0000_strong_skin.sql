CREATE TABLE `invoices` (
	`id` int AUTO_INCREMENT NOT NULL,
	`order_id` int,
	`total_amount` decimal(10,2),
	`deposit` decimal(10,2),
	`gst` decimal(10,2),
	`late_fee` decimal(10,2) DEFAULT '0',
	`status` enum('paid','partially_paid','unpaid'),
	`created_at` timestamp DEFAULT (now()),
	CONSTRAINT `invoices_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `payments` (
	`id` int AUTO_INCREMENT NOT NULL,
	`invoice_id` int,
	`payment_mode` enum('upi','card','netbanking','wallet','cod'),
	`amount` decimal(10,2),
	`payment_status` enum('success','pending','failed'),
	`created_at` timestamp DEFAULT (now()),
	CONSTRAINT `payments_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `pickups_returns` (
	`id` int AUTO_INCREMENT NOT NULL,
	`order_id` int,
	`pickup_date` timestamp,
	`return_date` timestamp,
	`actual_return_date` timestamp,
	`status` enum('picked','returned','late'),
	CONSTRAINT `pickups_returns_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `product_availability` (
	`id` int AUTO_INCREMENT NOT NULL,
	`product_id` int,
	`start_date` timestamp,
	`end_date` timestamp,
	`status` enum('available','reserved','with_customer'),
	CONSTRAINT `product_availability_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `products` (
	`id` int AUTO_INCREMENT NOT NULL,
	`vendor_id` int,
	`name` varchar(100),
	`description` text,
	`rent_hour` decimal(10,2),
	`rent_day` decimal(10,2),
	`rent_week` decimal(10,2),
	`quantity` int,
	`status` enum('published','unpublished') DEFAULT 'published',
	`created_at` timestamp DEFAULT (now()),
	CONSTRAINT `products_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `quotation_items` (
	`id` int AUTO_INCREMENT NOT NULL,
	`quotation_id` int,
	`product_id` int,
	`start_date` timestamp,
	`end_date` timestamp,
	`price` decimal(10,2),
	CONSTRAINT `quotation_items_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `quotations` (
	`id` int AUTO_INCREMENT NOT NULL,
	`customer_id` int,
	`total_amount` decimal(10,2),
	`status` enum('draft','confirmed') DEFAULT 'draft',
	`created_at` timestamp DEFAULT (now()),
	CONSTRAINT `quotations_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `rental_orders` (
	`id` int AUTO_INCREMENT NOT NULL,
	`quotation_id` int,
	`customer_id` int,
	`status` enum('confirmed','picked','returned','completed'),
	`created_at` timestamp DEFAULT (now()),
	CONSTRAINT `rental_orders_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `reports` (
	`id` int AUTO_INCREMENT NOT NULL,
	`report_type` varchar(50),
	`generated_by` int,
	`created_at` timestamp DEFAULT (now()),
	CONSTRAINT `reports_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `users` (
	`id` int AUTO_INCREMENT NOT NULL,
	`role` enum('customer','vendor','admin') NOT NULL,
	`name` varchar(100),
	`email` varchar(100),
	`password` varchar(255),
	`company_name` varchar(100),
	`gstin` varchar(20),
	`created_at` timestamp DEFAULT (now()),
	CONSTRAINT `users_id` PRIMARY KEY(`id`),
	CONSTRAINT `users_email_unique` UNIQUE(`email`)
);
