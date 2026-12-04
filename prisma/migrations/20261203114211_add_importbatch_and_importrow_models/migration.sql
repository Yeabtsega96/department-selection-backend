-- AlterTable
ALTER TABLE `role_permission` MODIFY `role` ENUM('ADMIN', 'DEAN', 'COORDINATOR', 'DEPARTMENT_HEAD', 'SCIENTIFIC_DIRECTOR', 'STUDENT') NOT NULL;

-- CreateTable
CREATE TABLE `import_batch` (
    `id` VARCHAR(191) NOT NULL,
    `importType` ENUM('STUDENT', 'SEMESTER_GPA') NOT NULL,
    `fileName` VARCHAR(191) NOT NULL,
    `fileReference` VARCHAR(191) NOT NULL,
    `academicYearId` VARCHAR(191) NULL,
    `semester` ENUM('FIRST_SEMESTER', 'SECOND_SEMESTER') NULL,
    `totalRows` INTEGER NOT NULL DEFAULT 0,
    `successfulRows` INTEGER NOT NULL DEFAULT 0,
    `failedRows` INTEGER NOT NULL DEFAULT 0,
    `skippedRows` INTEGER NOT NULL DEFAULT 0,
    `status` ENUM('PROCESSING', 'COMPLETED', 'COMPLETED_WITH_ERRORS', 'FAILED') NOT NULL DEFAULT 'PROCESSING',
    `uploadedBy` VARCHAR(191) NOT NULL,
    `uploadedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `completedAt` DATETIME(3) NULL,

    INDEX `import_batch_importType_status_idx`(`importType`, `status`),
    INDEX `import_batch_academicYearId_semester_idx`(`academicYearId`, `semester`),
    INDEX `import_batch_uploadedBy_idx`(`uploadedBy`),
    INDEX `import_batch_uploadedAt_idx`(`uploadedAt`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `import_row` (
    `id` VARCHAR(191) NOT NULL,
    `importBatchId` VARCHAR(191) NOT NULL,
    `rowNumber` INTEGER NOT NULL,
    `universityStudentId` VARCHAR(191) NULL,
    `rowData` JSON NOT NULL,
    `existingData` JSON NULL,
    `status` ENUM('NEW', 'IMPORTED', 'UPDATED', 'SKIPPED', 'ERROR') NOT NULL DEFAULT 'NEW',
    `decision` ENUM('UPDATE', 'SKIP') NULL,
    `errorMessage` VARCHAR(191) NULL,
    `processedBy` VARCHAR(191) NULL,
    `processedAt` DATETIME(3) NULL,

    INDEX `import_row_importBatchId_status_idx`(`importBatchId`, `status`),
    INDEX `import_row_universityStudentId_idx`(`universityStudentId`),
    UNIQUE INDEX `import_row_importBatchId_rowNumber_key`(`importBatchId`, `rowNumber`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `import_batch` ADD CONSTRAINT `import_batch_academicYearId_fkey` FOREIGN KEY (`academicYearId`) REFERENCES `academic_year`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `import_batch` ADD CONSTRAINT `import_batch_uploadedBy_fkey` FOREIGN KEY (`uploadedBy`) REFERENCES `user`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `import_row` ADD CONSTRAINT `import_row_importBatchId_fkey` FOREIGN KEY (`importBatchId`) REFERENCES `import_batch`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `import_row` ADD CONSTRAINT `import_row_processedBy_fkey` FOREIGN KEY (`processedBy`) REFERENCES `user`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
