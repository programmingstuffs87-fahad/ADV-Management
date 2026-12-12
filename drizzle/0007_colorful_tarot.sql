ALTER TABLE `notifications` ADD `dismissed` integer DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE `notifications` ADD `severity` text DEFAULT 'medium' NOT NULL;--> statement-breakpoint
ALTER TABLE `notifications` ADD `deduplication_key` text;--> statement-breakpoint
CREATE UNIQUE INDEX `notifications_deduplication_key_unique` ON `notifications` (`deduplication_key`);--> statement-breakpoint
CREATE INDEX `notification_dedup_idx` ON `notifications` (`deduplication_key`);