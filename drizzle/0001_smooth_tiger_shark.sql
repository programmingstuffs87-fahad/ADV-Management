CREATE TABLE `client_notes` (
	`id` text PRIMARY KEY NOT NULL,
	`client_id` text NOT NULL,
	`author_id` text NOT NULL,
	`content` text NOT NULL,
	`created_at` text NOT NULL,
	`updated_at` text NOT NULL,
	FOREIGN KEY (`client_id`) REFERENCES `clients`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`author_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE INDEX `client_notes_client_idx` ON `client_notes` (`client_id`);--> statement-breakpoint
ALTER TABLE `clients` ADD `father_husband_name` text;--> statement-breakpoint
ALTER TABLE `clients` ADD `gender` text;--> statement-breakpoint
ALTER TABLE `clients` ADD `date_of_birth` text;--> statement-breakpoint
ALTER TABLE `clients` ADD `passport_number` text;--> statement-breakpoint
ALTER TABLE `clients` ADD `occupation` text;--> statement-breakpoint
ALTER TABLE `clients` ADD `nationality` text;--> statement-breakpoint
ALTER TABLE `clients` ADD `secondary_phone` text;--> statement-breakpoint
ALTER TABLE `clients` ADD `whatsapp` text;--> statement-breakpoint
ALTER TABLE `clients` ADD `alternate_contact` text;--> statement-breakpoint
ALTER TABLE `clients` ADD `preferred_communication` text;--> statement-breakpoint
ALTER TABLE `clients` ADD `permanent_address` text;--> statement-breakpoint
ALTER TABLE `clients` ADD `district` text;--> statement-breakpoint
ALTER TABLE `clients` ADD `province` text;--> statement-breakpoint
ALTER TABLE `clients` ADD `country` text;--> statement-breakpoint
ALTER TABLE `clients` ADD `source` text;--> statement-breakpoint
ALTER TABLE `clients` ADD `internal_remarks` text;--> statement-breakpoint
ALTER TABLE `clients` ADD `photo_path` text;