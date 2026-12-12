CREATE TABLE `task_deadline_history` (
	`id` text PRIMARY KEY NOT NULL,
	`task_id` text NOT NULL,
	`old_due_date` text,
	`old_due_time` text,
	`new_due_date` text,
	`new_due_time` text,
	`reason` text,
	`user_id` text NOT NULL,
	`created_at` text NOT NULL,
	FOREIGN KEY (`task_id`) REFERENCES `tasks`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE INDEX `task_deadline_history_task_idx` ON `task_deadline_history` (`task_id`);--> statement-breakpoint
PRAGMA foreign_keys=OFF;--> statement-breakpoint
CREATE TABLE `__new_tasks` (
	`id` text PRIMARY KEY NOT NULL,
	`title` text NOT NULL,
	`description` text,
	`task_type` text,
	`category` text,
	`assigned_user_id` text,
	`created_by_id` text,
	`priority` text DEFAULT 'medium' NOT NULL,
	`status` text DEFAULT 'pending' NOT NULL,
	`start_date` text,
	`due_date` text,
	`due_time` text,
	`completed_at` text,
	`completion_note` text,
	`estimated_minutes` integer,
	`actual_minutes` integer,
	`client_id` text,
	`case_id` text,
	`hearing_id` text,
	`created_at` text NOT NULL,
	`updated_at` text NOT NULL,
	FOREIGN KEY (`assigned_user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`created_by_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`client_id`) REFERENCES `clients`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`case_id`) REFERENCES `cases`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`hearing_id`) REFERENCES `hearings`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
INSERT INTO `__new_tasks`("id", "title", "description", "category", "assigned_user_id", "priority", "status", "due_date", "client_id", "case_id", "created_at", "updated_at") SELECT "id", "title", "description", "category", "assigned_user_id", "priority", "status", "due_date", "client_id", "case_id", "created_at", "updated_at" FROM `tasks`;--> statement-breakpoint
DROP TABLE `tasks`;--> statement-breakpoint
ALTER TABLE `__new_tasks` RENAME TO `tasks`;--> statement-breakpoint
PRAGMA foreign_keys=ON;--> statement-breakpoint
CREATE INDEX `task_due_date_idx` ON `tasks` (`due_date`);--> statement-breakpoint
CREATE INDEX `task_status_idx` ON `tasks` (`status`);--> statement-breakpoint
CREATE INDEX `task_assigned_user_id_idx` ON `tasks` (`assigned_user_id`);--> statement-breakpoint
CREATE INDEX `task_case_id_idx` ON `tasks` (`case_id`);--> statement-breakpoint
CREATE INDEX `task_client_id_idx` ON `tasks` (`client_id`);