-- CreateTable
CREATE TABLE `announcement` (
    `id` VARCHAR(191) NOT NULL,
    `title` VARCHAR(191) NOT NULL,
    `content` TEXT NOT NULL,
    `status` ENUM('DRAFT', 'PUBLISHED', 'ARCHIVED') NOT NULL DEFAULT 'DRAFT',
    `audienceType` ENUM('ALL_USERS', 'ROLES', 'SCHOOLS', 'DEPARTMENTS', 'STUDENT_GROUPS') NOT NULL DEFAULT 'ALL_USERS',
    `isPinned` BOOLEAN NOT NULL DEFAULT false,
    `publishedAt` DATETIME(3) NULL,
    `expiresAt` DATETIME(3) NULL,
    `archivedAt` DATETIME(3) NULL,
    `createdBy` VARCHAR(191) NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedBy` VARCHAR(191) NULL,
    `updatedAt` DATETIME(3) NOT NULL,

    INDEX `announcement_status_publishedAt_idx`(`status`, `publishedAt`),
    INDEX `announcement_audienceType_idx`(`audienceType`),
    INDEX `announcement_createdBy_idx`(`createdBy`),
    INDEX `announcement_expiresAt_idx`(`expiresAt`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `announcement_target_role` (
    `id` VARCHAR(191) NOT NULL,
    `announcementId` VARCHAR(191) NOT NULL,
    `role` ENUM('ADMIN', 'DEAN', 'COORDINATOR', 'DEPARTMENT_HEAD', 'SCIENTIFIC_DIRECTOR', 'STUDENT') NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `announcement_target_role_role_idx`(`role`),
    UNIQUE INDEX `announcement_target_role_announcementId_role_key`(`announcementId`, `role`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `announcement_target_school` (
    `id` VARCHAR(191) NOT NULL,
    `announcementId` VARCHAR(191) NOT NULL,
    `schoolId` VARCHAR(191) NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `announcement_target_school_schoolId_idx`(`schoolId`),
    UNIQUE INDEX `announcement_target_school_announcementId_schoolId_key`(`announcementId`, `schoolId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `announcement_target_department` (
    `id` VARCHAR(191) NOT NULL,
    `announcementId` VARCHAR(191) NOT NULL,
    `departmentId` VARCHAR(191) NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `announcement_target_department_departmentId_idx`(`departmentId`),
    UNIQUE INDEX `announcement_target_department_announcementId_departmentId_key`(`announcementId`, `departmentId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `announcement_target_student_group` (
    `id` VARCHAR(191) NOT NULL,
    `announcementId` VARCHAR(191) NOT NULL,
    `studentGroupId` VARCHAR(191) NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `announcement_target_student_group_studentGroupId_idx`(`studentGroupId`),
    UNIQUE INDEX `announcement_target_student_group_announcementId_studentGrou_key`(`announcementId`, `studentGroupId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `announcement` ADD CONSTRAINT `announcement_createdBy_fkey` FOREIGN KEY (`createdBy`) REFERENCES `user`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `announcement` ADD CONSTRAINT `announcement_updatedBy_fkey` FOREIGN KEY (`updatedBy`) REFERENCES `user`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `announcement_target_role` ADD CONSTRAINT `announcement_target_role_announcementId_fkey` FOREIGN KEY (`announcementId`) REFERENCES `announcement`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `announcement_target_school` ADD CONSTRAINT `announcement_target_school_announcementId_fkey` FOREIGN KEY (`announcementId`) REFERENCES `announcement`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `announcement_target_school` ADD CONSTRAINT `announcement_target_school_schoolId_fkey` FOREIGN KEY (`schoolId`) REFERENCES `school`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `announcement_target_department` ADD CONSTRAINT `announcement_target_department_announcementId_fkey` FOREIGN KEY (`announcementId`) REFERENCES `announcement`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `announcement_target_department` ADD CONSTRAINT `announcement_target_department_departmentId_fkey` FOREIGN KEY (`departmentId`) REFERENCES `department`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `announcement_target_student_group` ADD CONSTRAINT `announcement_target_student_group_announcementId_fkey` FOREIGN KEY (`announcementId`) REFERENCES `announcement`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `announcement_target_student_group` ADD CONSTRAINT `announcement_target_student_group_studentGroupId_fkey` FOREIGN KEY (`studentGroupId`) REFERENCES `student_group`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
