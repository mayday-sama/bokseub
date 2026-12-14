CREATE TABLE `cards` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`deck_id` text NOT NULL,
	`hangul` text NOT NULL,
	`romanization` text NOT NULL,
	`meaning_en` text NOT NULL,
	`meaning_fr` text NOT NULL,
	`example_ko` text,
	`example_en` text,
	`example_fr` text,
	`due_at` integer NOT NULL,
	`last_review_at` integer,
	`stability` real DEFAULT 0 NOT NULL,
	`stability_fast` real DEFAULT 0 NOT NULL,
	`difficulty` real DEFAULT 0 NOT NULL,
	`state` integer DEFAULT 0 NOT NULL,
	`schedule_status` text DEFAULT 'new' NOT NULL,
	`scheduled_days` real DEFAULT 0 NOT NULL,
	`learning_step` integer DEFAULT 0 NOT NULL,
	`reps` integer DEFAULT 0 NOT NULL,
	`lapses` integer DEFAULT 0 NOT NULL,
	FOREIGN KEY (`deck_id`) REFERENCES `decks`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `cards_deck_due_idx` ON `cards` (`deck_id`,`due_at`);--> statement-breakpoint
CREATE UNIQUE INDEX `cards_deck_hangul_idx` ON `cards` (`deck_id`,`hangul`);--> statement-breakpoint
CREATE TABLE `decks` (
	`id` text PRIMARY KEY NOT NULL,
	`source` text NOT NULL,
	`version` integer DEFAULT 1 NOT NULL,
	`title_en` text NOT NULL,
	`title_fr` text NOT NULL,
	`title_ko` text NOT NULL,
	`created_at` integer DEFAULT (unixepoch() * 1000) NOT NULL
);
--> statement-breakpoint
CREATE TABLE `reviews` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`card_id` integer NOT NULL,
	`rating` integer NOT NULL,
	`exercise` text NOT NULL,
	`reviewed_at` integer NOT NULL,
	`day` text NOT NULL,
	FOREIGN KEY (`card_id`) REFERENCES `cards`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `reviews_day_idx` ON `reviews` (`day`);