CREATE TABLE `dailyChallengeCompletions` (
	`id` int AUTO_INCREMENT NOT NULL,
	`childId` int NOT NULL,
	`challengeId` int NOT NULL,
	`completedAt` timestamp NOT NULL DEFAULT (now()),
	`coinsEarned` int NOT NULL,
	`streakDays` int NOT NULL DEFAULT 1,
	CONSTRAINT `dailyChallengeCompletions_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `dailyChallenges` (
	`id` int AUTO_INCREMENT NOT NULL,
	`childId` int NOT NULL,
	`title` varchar(255) NOT NULL,
	`description` text,
	`coinReward` int NOT NULL DEFAULT 10,
	`streakBonus` int NOT NULL DEFAULT 5,
	`maxStreak` int NOT NULL DEFAULT 7,
	`difficulty` enum('easy','medium','hard') NOT NULL DEFAULT 'medium',
	`date` date NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `dailyChallenges_id` PRIMARY KEY(`id`)
);
