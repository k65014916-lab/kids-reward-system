CREATE TABLE `treasureChestOpens` (
	`id` int AUTO_INCREMENT NOT NULL,
	`chestId` int NOT NULL,
	`childId` int NOT NULL,
	`openedAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `treasureChestOpens_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `treasureChests` (
	`id` int AUTO_INCREMENT NOT NULL,
	`parentId` int NOT NULL,
	`imageUrl` text NOT NULL,
	`customSoundUrl` text,
	`isActive` boolean NOT NULL DEFAULT true,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `treasureChests_id` PRIMARY KEY(`id`)
);
