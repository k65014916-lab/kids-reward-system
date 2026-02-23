CREATE TABLE `segaGameSessions` (
	`id` int AUTO_INCREMENT NOT NULL,
	`childId` int NOT NULL,
	`romId` int NOT NULL,
	`durationMinutes` int NOT NULL,
	`coinsCost` int NOT NULL,
	`startedAt` timestamp,
	`endedAt` timestamp,
	`status` enum('pending','active','completed','expired') NOT NULL DEFAULT 'pending',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `segaGameSessions_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `segaRoms` (
	`id` int AUTO_INCREMENT NOT NULL,
	`parentId` int NOT NULL,
	`title` varchar(255) NOT NULL,
	`description` text,
	`romUrl` text NOT NULL,
	`coverImageUrl` text,
	`isActive` boolean NOT NULL DEFAULT true,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `segaRoms_id` PRIMARY KEY(`id`)
);
