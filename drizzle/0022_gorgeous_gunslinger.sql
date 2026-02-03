-- Add parentId column as nullable first
ALTER TABLE `tasks` ADD `parentId` int NULL;

-- Set all existing tasks to admin's parent (parentId = 1)
-- This assumes admin user (id=1) has parentId=1 in the parents table
UPDATE `tasks` SET `parentId` = 1 WHERE `parentId` IS NULL;

-- Now make it NOT NULL
ALTER TABLE `tasks` MODIFY `parentId` int NOT NULL;
