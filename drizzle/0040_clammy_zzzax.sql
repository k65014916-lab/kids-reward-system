CREATE TABLE `achievements` (
	`id` int AUTO_INCREMENT NOT NULL,
	`key` varchar(64) NOT NULL,
	`title` varchar(255) NOT NULL,
	`description` text,
	`icon` varchar(10),
	`category` varchar(64) NOT NULL,
	`unlockCondition` varchar(255) NOT NULL,
	`conditionValue` int,
	`rarity` enum('common','uncommon','rare','epic','legendary') NOT NULL DEFAULT 'common',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `achievements_id` PRIMARY KEY(`id`),
	CONSTRAINT `achievements_key_unique` UNIQUE(`key`)
);
--> statement-breakpoint
CREATE TABLE `activityLogs` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`parentId` int,
	`childId` int,
	`action` varchar(100) NOT NULL,
	`actionType` enum('task_created','task_edited','task_deleted','task_selected','task_completed','task_verified','task_rejected','task_expired','reward_created','reward_edited','reward_deleted','reward_claimed','coins_added','coins_deducted','parent_created','child_created','user_login','user_logout') NOT NULL,
	`details` text,
	`comment` text,
	`ipAddress` varchar(45),
	`userAgent` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `activityLogs_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `childAchievements` (
	`id` int AUTO_INCREMENT NOT NULL,
	`childId` int NOT NULL,
	`achievementId` int NOT NULL,
	`unlockedAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `childAchievements_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `children` (
	`id` int AUTO_INCREMENT NOT NULL,
	`parentId` int,
	`userId` int,
	`name` varchar(255) NOT NULL,
	`avatarUrl` text,
	`coinBalance` int NOT NULL DEFAULT 0,
	`rating` int NOT NULL DEFAULT 0,
	`rank` int NOT NULL DEFAULT 0,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `children_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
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
--> statement-breakpoint
CREATE TABLE `messages` (
	`id` int AUTO_INCREMENT NOT NULL,
	`childId` int NOT NULL,
	`parentId` int NOT NULL,
	`senderId` int NOT NULL,
	`senderType` enum('parent','child') NOT NULL,
	`content` text NOT NULL,
	`isRead` boolean NOT NULL DEFAULT false,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `messages_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `parentChildren` (
	`id` int AUTO_INCREMENT NOT NULL,
	`parentId` int NOT NULL,
	`childId` int NOT NULL,
	`assignedAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `parentChildren_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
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
CREATE TABLE `parents` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`name` varchar(255) NOT NULL,
	`email` varchar(320),
	`coinBalance` int NOT NULL DEFAULT 0,
	`taskHeaderText` varchar(255) NOT NULL DEFAULT 'AVAILABLE TASKS',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `parents_id` PRIMARY KEY(`id`),
	CONSTRAINT `parents_userId_unique` UNIQUE(`userId`)
);
--> statement-breakpoint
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
--> statement-breakpoint
CREATE TABLE `rewardClaims` (
	`id` int AUTO_INCREMENT NOT NULL,
	`childId` int NOT NULL,
	`rewardId` int NOT NULL,
	`coinsCost` int NOT NULL,
	`status` enum('pending','approved','rejected','fulfilled') NOT NULL DEFAULT 'pending',
	`claimedAt` timestamp NOT NULL DEFAULT (now()),
	`approvedAt` timestamp,
	`fulfilledAt` timestamp,
	CONSTRAINT `rewardClaims_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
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
--> statement-breakpoint
CREATE TABLE `rewardPurchases` (
	`id` int AUTO_INCREMENT NOT NULL,
	`rewardId` int NOT NULL,
	`childId` int NOT NULL,
	`parentId` int NOT NULL,
	`status` enum('pending','approved','rejected') NOT NULL DEFAULT 'pending',
	`requestedAt` timestamp NOT NULL DEFAULT (now()),
	`approvedAt` timestamp,
	`rejectionReason` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `rewardPurchases_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `rewards` (
	`id` int AUTO_INCREMENT NOT NULL,
	`parentId` int NOT NULL,
	`childId` int NOT NULL,
	`title` varchar(255) NOT NULL,
	`description` text,
	`coinPrice` int NOT NULL,
	`imageUrl` text,
	`customSoundUrl` text,
	`isAvailable` boolean NOT NULL DEFAULT true,
	`isFree` boolean NOT NULL DEFAULT false,
	`published` boolean NOT NULL DEFAULT false,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `rewards_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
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
--> statement-breakpoint
CREATE TABLE `settings` (
	`id` int AUTO_INCREMENT NOT NULL,
	`key` varchar(255) NOT NULL,
	`value` text NOT NULL,
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `settings_id` PRIMARY KEY(`id`),
	CONSTRAINT `settings_key_unique` UNIQUE(`key`)
);
--> statement-breakpoint
CREATE TABLE `taskCompletions` (
	`id` int AUTO_INCREMENT NOT NULL,
	`taskId` int NOT NULL,
	`childId` int NOT NULL,
	`parentId` int NOT NULL,
	`status` enum('pending','approved','rejected') NOT NULL DEFAULT 'pending',
	`proofUrl` text,
	`submittedAt` timestamp NOT NULL DEFAULT (now()),
	`approvedAt` timestamp,
	`rejectionReason` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `taskCompletions_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `taskProofs` (
	`id` int AUTO_INCREMENT NOT NULL,
	`taskId` int NOT NULL,
	`childId` int NOT NULL,
	`photoUrl` text,
	`comment` text,
	`status` enum('submitted','approved','rejected') NOT NULL DEFAULT 'submitted',
	`parentComment` text,
	`submittedAt` timestamp NOT NULL DEFAULT (now()),
	`reviewedAt` timestamp,
	CONSTRAINT `taskProofs_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `tasks` (
	`id` int AUTO_INCREMENT NOT NULL,
	`parentId` int NOT NULL,
	`title` varchar(255) NOT NULL,
	`description` text,
	`coinReward` int NOT NULL,
	`type` enum('mandatory','parent_created') NOT NULL,
	`deadline` timestamp,
	`status` enum('available','selected','completed','verified','failed','expired') NOT NULL DEFAULT 'available',
	`childId` int,
	`imageUrl` text,
	`taskLink` text,
	`audioUrl` text,
	`isHot` boolean NOT NULL DEFAULT false,
	`customSoundUrl` text,
	`published` boolean NOT NULL DEFAULT false,
	`isTemporary` boolean NOT NULL DEFAULT false,
	`expiresAt` timestamp,
	`isRecurring` boolean NOT NULL DEFAULT false,
	`completionCount` int NOT NULL DEFAULT 0,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	`completedAt` timestamp,
	CONSTRAINT `tasks_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `transactions` (
	`id` int AUTO_INCREMENT NOT NULL,
	`childId` int NOT NULL,
	`amount` int NOT NULL,
	`type` enum('task_completion','manual_credit','manual_debit','reward_claim','penalty','game_reward','daily_challenge') NOT NULL,
	`description` text NOT NULL,
	`relatedTaskId` int,
	`relatedRewardId` int,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `transactions_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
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
--> statement-breakpoint
ALTER TABLE `users` ADD `status` enum('undefined','parent','child') DEFAULT 'undefined' NOT NULL;