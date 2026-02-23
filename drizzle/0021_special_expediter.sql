-- Add parentId column as nullable first
ALTER TABLE `rewards` ADD `parentId` int NULL;

-- Set all existing rewards to admin's parent (parentId = 1)
-- This assumes admin user (id=1) has parentId=1 in the parents table
UPDATE `rewards` SET `parentId` = 1 WHERE `parentId` IS NULL;

-- Now make it NOT NULL
ALTER TABLE `rewards` MODIFY `parentId` int NOT NULL;
