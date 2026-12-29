/*
  Warnings:

  - The values [STUDENT_GROUPS] on the enum `announcement_audienceType` will be removed. If these variants are still used in the database, this will fail.

*/
-- AlterTable
ALTER TABLE `announcement` MODIFY `audienceType` ENUM('ALL_USERS', 'ROLES', 'SCHOOLS', 'DEPARTMENTS') NOT NULL DEFAULT 'ALL_USERS';

-- CreateTable
CREATE TABLE `help_category` (
    `id` VARCHAR(191) NOT NULL,
    `name` VARCHAR(191) NOT NULL,
    `description` TEXT NULL,
    `icon` VARCHAR(191) NULL,
    `sortOrder` INTEGER NOT NULL DEFAULT 0,
    `isActive` BOOLEAN NOT NULL DEFAULT true,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `help_category_name_key`(`name`),
    INDEX `help_category_isActive_sortOrder_idx`(`isActive`, `sortOrder`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `help_article` (
    `id` VARCHAR(191) NOT NULL,
    `title` VARCHAR(191) NOT NULL,
    `slug` VARCHAR(191) NOT NULL,
    `summary` TEXT NULL,
    `content` LONGTEXT NOT NULL,
    `categoryId` VARCHAR(191) NOT NULL,
    `isPublished` BOOLEAN NOT NULL DEFAULT false,
    `isPinned` BOOLEAN NOT NULL DEFAULT false,
    `publishedAt` DATETIME(3) NULL,
    `createdBy` VARCHAR(191) NOT NULL,
    `updatedBy` VARCHAR(191) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `help_article_slug_key`(`slug`),
    INDEX `help_article_categoryId_isPublished_idx`(`categoryId`, `isPublished`),
    INDEX `help_article_isPublished_isPinned_idx`(`isPublished`, `isPinned`),
    INDEX `help_article_createdBy_idx`(`createdBy`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `help_article_target_role` (
    `id` VARCHAR(191) NOT NULL,
    `articleId` VARCHAR(191) NOT NULL,
    `role` ENUM('ADMIN', 'DEAN', 'COORDINATOR', 'DEPARTMENT_HEAD', 'SCIENTIFIC_DIRECTOR', 'STUDENT') NOT NULL,

    INDEX `help_article_target_role_role_idx`(`role`),
    UNIQUE INDEX `help_article_target_role_articleId_role_key`(`articleId`, `role`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `help_article` ADD CONSTRAINT `help_article_categoryId_fkey` FOREIGN KEY (`categoryId`) REFERENCES `help_category`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `help_article` ADD CONSTRAINT `help_article_createdBy_fkey` FOREIGN KEY (`createdBy`) REFERENCES `user`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `help_article` ADD CONSTRAINT `help_article_updatedBy_fkey` FOREIGN KEY (`updatedBy`) REFERENCES `user`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `help_article_target_role` ADD CONSTRAINT `help_article_target_role_articleId_fkey` FOREIGN KEY (`articleId`) REFERENCES `help_article`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
