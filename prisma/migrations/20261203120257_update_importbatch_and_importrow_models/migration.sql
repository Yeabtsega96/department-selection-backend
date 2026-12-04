/*
  Warnings:

  - You are about to alter the column `status` on the `import_row` table. The data in that column could be lost. The data in that column will be cast from `Enum(EnumId(13))` to `Enum(EnumId(20))`.
  - Added the required column `fileFormat` to the `import_batch` table without a default value. This is not possible if the table is not empty.
  - Added the required column `updatedAt` to the `import_batch` table without a default value. This is not possible if the table is not empty.

*/
-- DropIndex
DROP INDEX `import_batch_uploadedAt_idx` ON `import_batch`;

-- AlterTable
ALTER TABLE `import_batch` ADD COLUMN `fileFormat` ENUM('CSV', 'XLSX') NOT NULL,
    ADD COLUMN `fileSizeBytes` INTEGER NULL,
    ADD COLUMN `updatedAt` DATETIME(3) NOT NULL,
    MODIFY `status` ENUM('VALIDATING', 'READY', 'PROCESSING', 'COMPLETED', 'COMPLETED_WITH_ERRORS', 'FAILED') NOT NULL DEFAULT 'VALIDATING';

-- AlterTable
ALTER TABLE `import_row` ADD COLUMN `decidedAt` DATETIME(3) NULL,
    ADD COLUMN `decidedBy` VARCHAR(191) NULL,
    ADD COLUMN `requiresDecision` BOOLEAN NOT NULL DEFAULT false,
    MODIFY `status` ENUM('PENDING', 'IMPORTED', 'UPDATED', 'SKIPPED', 'INVALID', 'FAILED') NOT NULL DEFAULT 'PENDING',
    MODIFY `errorMessage` TEXT NULL;

-- CreateIndex
CREATE INDEX `import_batch_uploadedBy_uploadedAt_idx` ON `import_batch`(`uploadedBy`, `uploadedAt`);

-- CreateIndex
CREATE INDEX `import_row_importBatchId_requiresDecision_idx` ON `import_row`(`importBatchId`, `requiresDecision`);

-- AddForeignKey
ALTER TABLE `import_row` ADD CONSTRAINT `import_row_decidedBy_fkey` FOREIGN KEY (`decidedBy`) REFERENCES `user`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
