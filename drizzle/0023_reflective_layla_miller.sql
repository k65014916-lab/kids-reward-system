CREATE TABLE `activityLogs` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`parentId` int,
	`childId` int,
	`action` varchar(100) NOT NULL,
	`actionType` enum('task_created','task_edited','task_deleted','task_selected','task_completed','task_verified','task_rejected','reward_created','reward_edited','reward_deleted','reward_claimed','coins_added','coins_deducted','parent_created','child_created','user_login','user_logout') NOT NULL,
	`details` text,
	`ipAddress` varchar(45),
	`userAgent` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `activityLogs_id` PRIMARY KEY(`id`)
);
