CREATE TABLE `childLocations` (
	`id` int AUTO_INCREMENT NOT NULL,
	`childId` int NOT NULL,
	`latitude` decimal(10,8) NOT NULL,
	`longitude` decimal(11,8) NOT NULL,
	`accuracy` int,
	`altitude` decimal(10,2),
	`speed` decimal(6,2),
	`heading` decimal(6,2),
	`timestamp` timestamp NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `childLocations_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `geofenceViolations` (
	`id` int AUTO_INCREMENT NOT NULL,
	`geofenceId` int NOT NULL,
	`childId` int NOT NULL,
	`parentId` int NOT NULL,
	`violationType` enum('exit','enter') NOT NULL,
	`latitude` decimal(10,8) NOT NULL,
	`longitude` decimal(11,8) NOT NULL,
	`distanceFromGeofence` int,
	`notificationSent` boolean NOT NULL DEFAULT false,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `geofenceViolations_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `geofences` (
	`id` int AUTO_INCREMENT NOT NULL,
	`parentId` int NOT NULL,
	`childId` int NOT NULL,
	`name` varchar(255) NOT NULL,
	`latitude` decimal(10,8) NOT NULL,
	`longitude` decimal(11,8) NOT NULL,
	`radiusMeters` int NOT NULL,
	`isActive` boolean NOT NULL DEFAULT true,
	`alertOnExit` boolean NOT NULL DEFAULT true,
	`alertOnEnter` boolean NOT NULL DEFAULT false,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `geofences_id` PRIMARY KEY(`id`)
);
