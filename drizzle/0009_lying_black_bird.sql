CREATE TABLE `document_ocr_jobs` (
	`id` text PRIMARY KEY NOT NULL,
	`document_id` text NOT NULL,
	`version_id` text NOT NULL,
	`status` text DEFAULT 'queued' NOT NULL,
	`total_pages` integer DEFAULT 0 NOT NULL,
	`processed_pages` integer DEFAULT 0 NOT NULL,
	`failed_pages` integer DEFAULT 0 NOT NULL,
	`started_at` text,
	`completed_at` text,
	`error` text,
	FOREIGN KEY (`document_id`) REFERENCES `documents`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`version_id`) REFERENCES `document_versions`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE TABLE `document_pages` (
	`id` text PRIMARY KEY NOT NULL,
	`document_id` text NOT NULL,
	`version_id` text NOT NULL,
	`page_number` integer NOT NULL,
	`text_content` text,
	`status` text DEFAULT 'pending' NOT NULL,
	`confidence` integer,
	`created_at` text NOT NULL,
	FOREIGN KEY (`document_id`) REFERENCES `documents`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`version_id`) REFERENCES `document_versions`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE INDEX `doc_pages_doc_idx` ON `document_pages` (`document_id`);--> statement-breakpoint
CREATE INDEX `doc_pages_version_idx` ON `document_pages` (`version_id`);