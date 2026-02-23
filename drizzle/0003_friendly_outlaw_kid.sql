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
