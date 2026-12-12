CREATE TABLE `case_notes` (
	`id` text PRIMARY KEY NOT NULL,
	`case_id` text NOT NULL,
	`author_id` text NOT NULL,
	`content` text NOT NULL,
	`created_at` text NOT NULL,
	`updated_at` text NOT NULL,
	FOREIGN KEY (`case_id`) REFERENCES `cases`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`author_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE INDEX `case_notes_case_idx` ON `case_notes` (`case_id`);--> statement-breakpoint
CREATE TABLE `case_parties` (
	`id` text PRIMARY KEY NOT NULL,
	`case_id` text NOT NULL,
	`name` text NOT NULL,
	`role` text NOT NULL,
	`phone` text,
	`email` text,
	`address` text,
	`organization` text,
	`notes` text,
	`created_at` text NOT NULL,
	`updated_at` text NOT NULL,
	FOREIGN KEY (`case_id`) REFERENCES `cases`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE INDEX `case_parties_case_idx` ON `case_parties` (`case_id`);--> statement-breakpoint
CREATE TABLE `hearing_history` (
	`id` text PRIMARY KEY NOT NULL,
	`hearing_id` text NOT NULL,
	`previous_date` text,
	`previous_time` text,
	`new_date` text,
	`new_time` text,
	`reason` text,
	`user_id` text NOT NULL,
	`created_at` text NOT NULL,
	FOREIGN KEY (`hearing_id`) REFERENCES `hearings`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE INDEX `hearing_history_hearing_idx` ON `hearing_history` (`hearing_id`);--> statement-breakpoint
ALTER TABLE `cases` ADD `case_category` text;--> statement-breakpoint
ALTER TABLE `cases` ADD `case_sub_category` text;--> statement-breakpoint
ALTER TABLE `cases` ADD `priority` text DEFAULT 'medium' NOT NULL;--> statement-breakpoint
ALTER TABLE `cases` ADD `court_type` text;--> statement-breakpoint
ALTER TABLE `cases` ADD `court_location` text;--> statement-breakpoint
ALTER TABLE `cases` ADD `court_room` text;--> statement-breakpoint
ALTER TABLE `cases` ADD `bench` text;--> statement-breakpoint
ALTER TABLE `cases` ADD `jurisdiction` text;--> statement-breakpoint
ALTER TABLE `cases` ADD `opposing_counsel_phone` text;--> statement-breakpoint
ALTER TABLE `cases` ADD `opposing_counsel_email` text;--> statement-breakpoint
ALTER TABLE `cases` ADD `registration_date` text;--> statement-breakpoint
ALTER TABLE `cases` ADD `disposal_date` text;--> statement-breakpoint
ALTER TABLE `cases` ADD `status_reason` text;--> statement-breakpoint
ALTER TABLE `cases` ADD `summary` text;--> statement-breakpoint
ALTER TABLE `cases` ADD `legal_issues` text;--> statement-breakpoint
ALTER TABLE `cases` ADD `relief_sought` text;--> statement-breakpoint
ALTER TABLE `cases` ADD `outcome` text;--> statement-breakpoint
ALTER TABLE `cases` ADD `outcome_date` text;--> statement-breakpoint
ALTER TABLE `cases` ADD `lead_advocate_id` text REFERENCES users(id);--> statement-breakpoint
ALTER TABLE `cases` ADD `responsible_staff_id` text REFERENCES users(id);--> statement-breakpoint
ALTER TABLE `cases` ADD `source_of_case` text;--> statement-breakpoint
ALTER TABLE `cases` ADD `referred_by` text;--> statement-breakpoint
ALTER TABLE `cases` ADD `tags` text;--> statement-breakpoint
ALTER TABLE `hearings` ADD `hearing_type` text;--> statement-breakpoint
ALTER TABLE `hearings` ADD `end_time` text;--> statement-breakpoint
ALTER TABLE `hearings` ADD `duration` integer;--> statement-breakpoint
ALTER TABLE `hearings` ADD `bench` text;--> statement-breakpoint
ALTER TABLE `hearings` ADD `order_summary` text;--> statement-breakpoint
ALTER TABLE `hearings` ADD `adjournment_reason` text;--> statement-breakpoint
ALTER TABLE `hearings` ADD `responsible_advocate_id` text REFERENCES users(id);--> statement-breakpoint
ALTER TABLE `hearings` ADD `assigned_staff_id` text REFERENCES users(id);--> statement-breakpoint
ALTER TABLE `hearings` ADD `reminder_enabled` integer DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE `hearings` ADD `reminder_timing` text;