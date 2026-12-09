-- CreateTable
CREATE TABLE `student_preference` (
    `id` VARCHAR(191) NOT NULL,
    `studentId` VARCHAR(191) NOT NULL,
    `selectionPeriodId` VARCHAR(191) NOT NULL,
    `departmentId` VARCHAR(191) NOT NULL,
    `preferenceRank` INTEGER NOT NULL,
    `submittedBy` VARCHAR(191) NOT NULL,
    `submittedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `lateRequestId` VARCHAR(191) NULL,

    INDEX `student_preference_selectionPeriodId_departmentId_idx`(`selectionPeriodId`, `departmentId`),
    INDEX `student_preference_submittedBy_idx`(`submittedBy`),
    INDEX `student_preference_lateRequestId_idx`(`lateRequestId`),
    UNIQUE INDEX `student_preference_studentId_selectionPeriodId_departmentId_key`(`studentId`, `selectionPeriodId`, `departmentId`),
    UNIQUE INDEX `student_preference_studentId_selectionPeriodId_preferenceRan_key`(`studentId`, `selectionPeriodId`, `preferenceRank`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `preference_history` (
    `id` VARCHAR(191) NOT NULL,
    `studentId` VARCHAR(191) NOT NULL,
    `selectionPeriodId` VARCHAR(191) NOT NULL,
    `version` INTEGER NOT NULL,
    `preferences` JSON NOT NULL,
    `reason` VARCHAR(191) NULL,
    `changedBy` VARCHAR(191) NOT NULL,
    `changedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `userId` VARCHAR(191) NULL,

    INDEX `preference_history_selectionPeriodId_idx`(`selectionPeriodId`),
    INDEX `preference_history_changedBy_idx`(`changedBy`),
    UNIQUE INDEX `preference_history_studentId_selectionPeriodId_version_key`(`studentId`, `selectionPeriodId`, `version`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `late_preference_request` (
    `id` VARCHAR(191) NOT NULL,
    `studentId` VARCHAR(191) NOT NULL,
    `selectionPeriodId` VARCHAR(191) NOT NULL,
    `reason` VARCHAR(191) NOT NULL,
    `status` ENUM('PENDING', 'APPROVED', 'REJECTED') NOT NULL DEFAULT 'PENDING',
    `recordedBy` VARCHAR(191) NOT NULL,
    `recordedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `reviewedBy` VARCHAR(191) NULL,
    `reviewedAt` DATETIME(3) NULL,
    `reviewComment` VARCHAR(191) NULL,
    `userId` VARCHAR(191) NULL,

    INDEX `late_preference_request_studentId_selectionPeriodId_idx`(`studentId`, `selectionPeriodId`),
    INDEX `late_preference_request_selectionPeriodId_status_idx`(`selectionPeriodId`, `status`),
    INDEX `late_preference_request_recordedBy_idx`(`recordedBy`),
    INDEX `late_preference_request_reviewedBy_idx`(`reviewedBy`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `StudentGroupAssignment` (
    `id` VARCHAR(191) NOT NULL,
    `studentId` VARCHAR(191) NOT NULL,
    `studentGroupId` VARCHAR(191) NOT NULL,
    `academicYearId` VARCHAR(191) NOT NULL,
    `assignedBy` VARCHAR(191) NOT NULL,
    `assignedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `endedAt` DATETIME(3) NULL,
    `isActive` BOOLEAN NOT NULL DEFAULT true,

    INDEX `StudentGroupAssignment_studentId_isActive_idx`(`studentId`, `isActive`),
    INDEX `StudentGroupAssignment_studentGroupId_academicYearId_idx`(`studentGroupId`, `academicYearId`),
    INDEX `StudentGroupAssignment_academicYearId_idx`(`academicYearId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `student_preference` ADD CONSTRAINT `student_preference_studentId_fkey` FOREIGN KEY (`studentId`) REFERENCES `student_profile`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `student_preference` ADD CONSTRAINT `student_preference_selectionPeriodId_fkey` FOREIGN KEY (`selectionPeriodId`) REFERENCES `selection_period`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `student_preference` ADD CONSTRAINT `student_preference_departmentId_fkey` FOREIGN KEY (`departmentId`) REFERENCES `department`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `student_preference` ADD CONSTRAINT `student_preference_submittedBy_fkey` FOREIGN KEY (`submittedBy`) REFERENCES `user`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `student_preference` ADD CONSTRAINT `student_preference_lateRequestId_fkey` FOREIGN KEY (`lateRequestId`) REFERENCES `late_preference_request`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `preference_history` ADD CONSTRAINT `preference_history_studentId_fkey` FOREIGN KEY (`studentId`) REFERENCES `student_profile`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `preference_history` ADD CONSTRAINT `preference_history_selectionPeriodId_fkey` FOREIGN KEY (`selectionPeriodId`) REFERENCES `selection_period`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `preference_history` ADD CONSTRAINT `preference_history_changedBy_fkey` FOREIGN KEY (`changedBy`) REFERENCES `user`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `late_preference_request` ADD CONSTRAINT `late_preference_request_studentId_fkey` FOREIGN KEY (`studentId`) REFERENCES `student_profile`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `late_preference_request` ADD CONSTRAINT `late_preference_request_selectionPeriodId_fkey` FOREIGN KEY (`selectionPeriodId`) REFERENCES `selection_period`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `late_preference_request` ADD CONSTRAINT `late_preference_request_recordedBy_fkey` FOREIGN KEY (`recordedBy`) REFERENCES `user`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `late_preference_request` ADD CONSTRAINT `late_preference_request_reviewedBy_fkey` FOREIGN KEY (`reviewedBy`) REFERENCES `user`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `StudentGroupAssignment` ADD CONSTRAINT `StudentGroupAssignment_studentId_fkey` FOREIGN KEY (`studentId`) REFERENCES `student_profile`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `StudentGroupAssignment` ADD CONSTRAINT `StudentGroupAssignment_studentGroupId_fkey` FOREIGN KEY (`studentGroupId`) REFERENCES `student_group`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `StudentGroupAssignment` ADD CONSTRAINT `StudentGroupAssignment_academicYearId_fkey` FOREIGN KEY (`academicYearId`) REFERENCES `academic_year`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `StudentGroupAssignment` ADD CONSTRAINT `StudentGroupAssignment_assignedBy_fkey` FOREIGN KEY (`assignedBy`) REFERENCES `user`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
