-- CreateTable
CREATE TABLE `school_dean_assignment` (
    `id` VARCHAR(191) NOT NULL,
    `schoolId` VARCHAR(191) NOT NULL,
    `userId` VARCHAR(191) NOT NULL,
    `assignedBy` VARCHAR(191) NOT NULL,
    `assignmentType` ENUM('PRIMARY', 'ACTING') NOT NULL DEFAULT 'PRIMARY',
    `status` ENUM('ACTIVE', 'ENDED') NOT NULL DEFAULT 'ACTIVE',
    `startDate` DATETIME(3) NOT NULL,
    `endDate` DATETIME(3) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    INDEX `school_dean_assignment_schoolId_status_idx`(`schoolId`, `status`),
    INDEX `school_dean_assignment_userId_status_idx`(`userId`, `status`),
    INDEX `school_dean_assignment_assignedBy_idx`(`assignedBy`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `school_dean_assignment` ADD CONSTRAINT `school_dean_assignment_schoolId_fkey` FOREIGN KEY (`schoolId`) REFERENCES `school`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `school_dean_assignment` ADD CONSTRAINT `school_dean_assignment_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `user`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `school_dean_assignment` ADD CONSTRAINT `school_dean_assignment_assignedBy_fkey` FOREIGN KEY (`assignedBy`) REFERENCES `user`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
