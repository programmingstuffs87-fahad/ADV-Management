CREATE TABLE `document_versions` (
	`id` text PRIMARY KEY NOT NULL,
	`document_id` text NOT NULL,
	`version_number` integer NOT NULL,
	`filename` text NOT NULL,
	`original_filename` text NOT NULL,
	`relative_path` text NOT NULL,
	`mime_type` text,
	`file_size` integer,
	`checksum` text,
	`uploaded_by_id` text,
	`created_at` text NOT NULL,
	FOREIGN KEY (`document_id`) REFERENCES `documents`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`uploaded_by_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE INDEX `document_version_document_id_idx` ON `document_versions` (`document_id`);--> statement-breakpoint
ALTER TABLE `documents` ADD `name` text DEFAULT 'Untitled Document' NOT NULL;--> statement-breakpoint
ALTER TABLE `documents` ADD `category` text;--> statement-breakpoint
ALTER TABLE `documents` ADD `status` text DEFAULT 'active' NOT NULL;--> statement-breakpoint
ALTER TABLE `documents` ADD `version_number` integer DEFAULT 1 NOT NULL;--> statement-breakpoint
ALTER TABLE `documents` ADD `task_id` text REFERENCES tasks(id);--> statement-breakpoint
ALTER TABLE `documents` ADD `hearing_id` text REFERENCES hearings(id);