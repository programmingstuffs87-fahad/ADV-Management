CREATE TABLE `case_status_history` (
	`id` text PRIMARY KEY NOT NULL,
	`case_id` text NOT NULL,
	`previous_status` text,
	`new_status` text NOT NULL,
	`changed_by_id` text NOT NULL,
	`reason` text,
	`notes` text,
	`created_at` text NOT NULL,
	FOREIGN KEY (`case_id`) REFERENCES `cases`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`changed_by_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE INDEX `case_status_case_idx` ON `case_status_history` (`case_id`);--> statement-breakpoint
CREATE TABLE `courts` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`type` text,
	`jurisdiction` text,
	`city` text,
	`province` text,
	`address` text,
	`contact` text,
	`active` integer DEFAULT true NOT NULL,
	`notes` text,
	`created_at` text NOT NULL,
	`updated_at` text NOT NULL
);
--> statement-breakpoint
CREATE TABLE `judges` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`title` text,
	`court_id` text,
	`chamber` text,
	`jurisdiction` text,
	`active` integer DEFAULT true NOT NULL,
	`notes` text,
	`created_at` text NOT NULL,
	`updated_at` text NOT NULL,
	FOREIGN KEY (`court_id`) REFERENCES `courts`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
ALTER TABLE `case_parties` ADD `client_id` text REFERENCES clients(id);--> statement-breakpoint
ALTER TABLE `case_parties` ADD `side` text;--> statement-breakpoint
ALTER TABLE `case_parties` ADD `is_primary` integer DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE `cases` ADD `court_id` text REFERENCES courts(id);--> statement-breakpoint
ALTER TABLE `cases` ADD `judge_id` text REFERENCES judges(id);--> statement-breakpoint
ALTER TABLE `hearings` ADD `court_id` text REFERENCES courts(id);--> statement-breakpoint
ALTER TABLE `hearings` ADD `judge_id` text REFERENCES judges(id);