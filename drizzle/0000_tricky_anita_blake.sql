CREATE TABLE `duty` (
	`season` text NOT NULL,
	`who` integer NOT NULL,
	`joined` integer NOT NULL,
	PRIMARY KEY(`season`, `who`)
);
--> statement-breakpoint
CREATE TABLE `members` (
	`id` integer PRIMARY KEY NOT NULL,
	`uid` text NOT NULL,
	`nick` text NOT NULL,
	`handle` text NOT NULL,
	`avatar` integer DEFAULT 0 NOT NULL,
	`rim` integer DEFAULT 0 NOT NULL,
	`border` integer DEFAULT 0 NOT NULL,
	`emblem` integer DEFAULT 0 NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `members_uid_unique` ON `members` (`uid`);--> statement-breakpoint
CREATE UNIQUE INDEX `members_handle_unique` ON `members` (`handle`);--> statement-breakpoint
CREATE TABLE `prizes` (
	`season` text PRIMARY KEY NOT NULL,
	`who` integer NOT NULL,
	`item` integer NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `prizes_who_item_unique` ON `prizes` (`who`,`item`);--> statement-breakpoint
CREATE TABLE `runs` (
	`who` integer PRIMARY KEY NOT NULL,
	`ticket` text NOT NULL,
	`job` integer NOT NULL,
	`since` integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE `wins` (
	`day` text NOT NULL,
	`who` integer NOT NULL,
	`job` integer NOT NULL,
	`points` integer NOT NULL,
	`at` integer NOT NULL,
	PRIMARY KEY(`day`, `who`, `job`)
);
