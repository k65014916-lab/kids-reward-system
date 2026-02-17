CREATE TABLE `penalties` (
	`id` int AUTO_INCREMENT NOT NULL,
	`name` varchar(255) NOT NULL,
	`description` text,
	`coinCost` int NOT NULL,
	`isVariable` boolean NOT NULL DEFAULT false,
	`emoji` varchar(10) DEFAULT '⚠️',
	`isActive` boolean NOT NULL DEFAULT true,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `penalties_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `penaltyHistory` (
	`id` int AUTO_INCREMENT NOT NULL,
	`penaltyId` int NOT NULL,
	`childId` int NOT NULL,
	`parentId` int NOT NULL,
	`coinAmount` int NOT NULL,
	`comment` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `penaltyHistory_id` PRIMARY KEY(`id`)
);
