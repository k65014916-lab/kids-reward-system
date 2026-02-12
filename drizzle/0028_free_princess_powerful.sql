CREATE TABLE `rewardLikes` (
	`id` int AUTO_INCREMENT NOT NULL,
	`rewardId` int NOT NULL,
	`childId` int NOT NULL,
	`parentId` int NOT NULL,
	`isLiked` boolean NOT NULL DEFAULT false,
	`viewCount` int NOT NULL DEFAULT 1,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `rewardLikes_id` PRIMARY KEY(`id`)
);
