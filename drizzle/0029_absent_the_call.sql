CREATE TABLE `parentViewedRewards` (
	`id` int AUTO_INCREMENT NOT NULL,
	`rewardId` int NOT NULL,
	`parentId` int NOT NULL,
	`viewedAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `parentViewedRewards_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `parentViewedTasks` (
	`id` int AUTO_INCREMENT NOT NULL,
	`taskId` int NOT NULL,
	`parentId` int NOT NULL,
	`viewedAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `parentViewedTasks_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `viewedRewards` (
	`id` int AUTO_INCREMENT NOT NULL,
	`rewardId` int NOT NULL,
	`childId` int NOT NULL,
	`viewedAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `viewedRewards_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `viewedTasks` (
	`id` int AUTO_INCREMENT NOT NULL,
	`taskId` int NOT NULL,
	`childId` int NOT NULL,
	`viewedAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `viewedTasks_id` PRIMARY KEY(`id`)
);
