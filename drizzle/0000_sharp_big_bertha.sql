CREATE TABLE `polls` (
	`id` text PRIMARY KEY NOT NULL,
	`owner` text NOT NULL,
	`title` text NOT NULL,
	`category` integer NOT NULL,
	`price` text NOT NULL,
	`note` text NOT NULL,
	`created` integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE `votes` (
	`poll` text NOT NULL,
	`voter` text NOT NULL,
	`rating` integer NOT NULL,
	PRIMARY KEY(`poll`, `voter`),
	FOREIGN KEY (`poll`) REFERENCES `polls`(`id`) ON UPDATE no action ON DELETE cascade
);
