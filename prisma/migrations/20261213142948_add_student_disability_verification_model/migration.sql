-- CreateTable
CREATE TABLE `student_disability_verification` (
    `id` VARCHAR(191) NOT NULL,
    `studentId` VARCHAR(191) NOT NULL,
    `evidenceReference` TEXT NULL,
    `verifiedBy` VARCHAR(191) NOT NULL,
    `verifiedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `remarks` TEXT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `student_disability_verification_studentId_verifiedAt_idx`(`studentId`, `verifiedAt`),
    INDEX `student_disability_verification_verifiedBy_idx`(`verifiedBy`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `student_disability_verification` ADD CONSTRAINT `student_disability_verification_studentId_fkey` FOREIGN KEY (`studentId`) REFERENCES `student_profile`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `student_disability_verification` ADD CONSTRAINT `student_disability_verification_verifiedBy_fkey` FOREIGN KEY (`verifiedBy`) REFERENCES `user`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
