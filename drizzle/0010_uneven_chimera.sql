CREATE TABLE `communications` (
	`id` text PRIMARY KEY NOT NULL,
	`client_id` text NOT NULL,
	`case_id` text,
	`hearing_id` text,
	`task_id` text,
	`invoice_id` text,
	`channel` text DEFAULT 'whatsapp' NOT NULL,
	`type` text NOT NULL,
	`recipient_phone` text NOT NULL,
	`template_id` text,
	`message` text NOT NULL,
	`initiated_by_id` text NOT NULL,
	`status` text DEFAULT 'prepared' NOT NULL,
	`created_at` text NOT NULL,
	`updated_at` text NOT NULL,
	FOREIGN KEY (`client_id`) REFERENCES `clients`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`case_id`) REFERENCES `cases`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`hearing_id`) REFERENCES `hearings`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`task_id`) REFERENCES `tasks`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`invoice_id`) REFERENCES `invoices`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`template_id`) REFERENCES `message_templates`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`initiated_by_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE INDEX `comm_client_idx` ON `communications` (`client_id`);--> statement-breakpoint
CREATE INDEX `comm_case_idx` ON `communications` (`case_id`);--> statement-breakpoint
CREATE INDEX `comm_status_idx` ON `communications` (`status`);--> statement-breakpoint
CREATE INDEX `comm_created_idx` ON `communications` (`created_at`);--> statement-breakpoint
CREATE TABLE `message_templates` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`category` text NOT NULL,
	`body` text NOT NULL,
	`is_active` integer DEFAULT true NOT NULL,
	`language` text DEFAULT 'en' NOT NULL,
	`created_by_id` text NOT NULL,
	`created_at` text NOT NULL,
	`updated_at` text NOT NULL,
	FOREIGN KEY (`created_by_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE no action
);
