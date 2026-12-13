/*
  Warnings:

  - You are about to drop the `announcement_target_student_group` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropForeignKey
ALTER TABLE `announcement_target_student_group` DROP FOREIGN KEY `announcement_target_student_group_announcementId_fkey`;

-- DropTable
DROP TABLE `announcement_target_student_group`;

-- CreateTable
CREATE TABLE `allocation_run` (
    `id` VARCHAR(191) NOT NULL,
    `selectionPeriodId` VARCHAR(191) NOT NULL,
    `runNumber` INTEGER NOT NULL,
    `status` ENUM('PENDING', 'RUNNING', 'COMPLETED', 'FAILED') NOT NULL DEFAULT 'PENDING',
    `algorithmVersion` VARCHAR(191) NOT NULL,
    `rulesSnapshot` JSON NULL,
    `createdBy` VARCHAR(191) NOT NULL,
    `startedAt` DATETIME(3) NULL,
    `completedAt` DATETIME(3) NULL,
    `failureReason` TEXT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    INDEX `allocation_run_selectionPeriodId_status_idx`(`selectionPeriodId`, `status`),
    INDEX `allocation_run_createdBy_idx`(`createdBy`),
    UNIQUE INDEX `allocation_run_selectionPeriodId_runNumber_key`(`selectionPeriodId`, `runNumber`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `allocation_run_student_snapshot` (
    `id` VARCHAR(191) NOT NULL,
    `allocationRunId` VARCHAR(191) NOT NULL,
    `studentId` VARCHAR(191) NOT NULL,
    `semesterGPA` DECIMAL(4, 2) NOT NULL,
    `gpaScore` DECIMAL(6, 2) NOT NULL,
    `regionPoints` DECIMAL(6, 2) NOT NULL DEFAULT 0,
    `femalePoints` DECIMAL(6, 2) NOT NULL DEFAULT 0,
    `disabilityPoints` DECIMAL(6, 2) NOT NULL DEFAULT 0,
    `totalScore` DECIMAL(7, 2) NOT NULL,
    `gender` ENUM('MALE', 'FEMALE') NOT NULL,
    `regionId` VARCHAR(191) NOT NULL,
    `preferencesSnapshot` JSON NOT NULL,
    `qualificationsSnapshot` JSON NOT NULL,
    `considerationsSnapshot` JSON NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `allocation_run_student_snapshot_studentId_idx`(`studentId`),
    UNIQUE INDEX `allocation_run_student_snapshot_allocationRunId_studentId_key`(`allocationRunId`, `studentId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `allocation_run_department_snapshot` (
    `id` VARCHAR(191) NOT NULL,
    `allocationRunId` VARCHAR(191) NOT NULL,
    `departmentId` VARCHAR(191) NOT NULL,
    `proposedCapacity` INTEGER NOT NULL,
    `approvedCapacity` INTEGER NOT NULL,
    `femaleQuotaPercentage` DECIMAL(5, 2) NOT NULL,
    `eligibilitySnapshot` JSON NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `allocation_run_department_snapshot_departmentId_idx`(`departmentId`),
    UNIQUE INDEX `allocation_run_department_snapshot_allocationRunId_departmen_key`(`allocationRunId`, `departmentId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `allocation_candidate_evaluation` (
    `id` VARCHAR(191) NOT NULL,
    `allocationRunId` VARCHAR(191) NOT NULL,
    `studentId` VARCHAR(191) NOT NULL,
    `departmentId` VARCHAR(191) NOT NULL,
    `preferenceRank` INTEGER NULL,
    `isEligible` BOOLEAN NOT NULL,
    `eligibilityReason` TEXT NULL,
    `gpaScore` DECIMAL(6, 2) NOT NULL,
    `additionalPoints` DECIMAL(6, 2) NOT NULL,
    `totalScore` DECIMAL(7, 2) NOT NULL,
    `rankingPosition` INTEGER NULL,
    `allocationRound` INTEGER NOT NULL,
    `evaluationStatus` ENUM('PENDING', 'SELECTED', 'NOT_SELECTED', 'INELIGIBLE', 'CAPACITY_FULL', 'QUOTA_RESTRICTED') NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `allocation_candidate_evaluation_allocationRunId_departmentId_idx`(`allocationRunId`, `departmentId`, `evaluationStatus`),
    INDEX `allocation_candidate_evaluation_studentId_idx`(`studentId`),
    UNIQUE INDEX `allocation_candidate_evaluation_allocationRunId_studentId_de_key`(`allocationRunId`, `studentId`, `departmentId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `allocation_result` (
    `id` VARCHAR(191) NOT NULL,
    `allocationRunId` VARCHAR(191) NOT NULL,
    `studentId` VARCHAR(191) NOT NULL,
    `departmentId` VARCHAR(191) NULL,
    `preferenceRank` INTEGER NULL,
    `totalScore` DECIMAL(7, 2) NOT NULL,
    `status` ENUM('ALLOCATED', 'UNALLOCATED') NOT NULL,
    `allocationMethod` ENUM('PREFERENCE', 'FALLBACK') NOT NULL,
    `reason` TEXT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `allocation_result_departmentId_status_idx`(`departmentId`, `status`),
    INDEX `allocation_result_studentId_idx`(`studentId`),
    UNIQUE INDEX `allocation_result_allocationRunId_studentId_key`(`allocationRunId`, `studentId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `allocation_adjustment` (
    `id` VARCHAR(191) NOT NULL,
    `allocationRunId` VARCHAR(191) NOT NULL,
    `allocationResultId` VARCHAR(191) NOT NULL,
    `studentId` VARCHAR(191) NOT NULL,
    `oldDepartmentId` VARCHAR(191) NULL,
    `newDepartmentId` VARCHAR(191) NULL,
    `reason` TEXT NOT NULL,
    `adjustedBy` VARCHAR(191) NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `allocation_adjustment_allocationRunId_studentId_idx`(`allocationRunId`, `studentId`),
    INDEX `allocation_adjustment_allocationResultId_idx`(`allocationResultId`),
    INDEX `allocation_adjustment_adjustedBy_idx`(`adjustedBy`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `allocation_submission` (
    `id` VARCHAR(191) NOT NULL,
    `allocationRunId` VARCHAR(191) NOT NULL,
    `submissionNumber` INTEGER NOT NULL,
    `status` ENUM('SUBMITTED', 'UNDER_REVIEW', 'RETURNED', 'APPROVED', 'REJECTED') NOT NULL DEFAULT 'SUBMITTED',
    `submittedBy` VARCHAR(191) NOT NULL,
    `submittedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `submittedResultsSnapshot` JSON NOT NULL,
    `comment` TEXT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    INDEX `allocation_submission_allocationRunId_status_idx`(`allocationRunId`, `status`),
    INDEX `allocation_submission_submittedBy_idx`(`submittedBy`),
    UNIQUE INDEX `allocation_submission_allocationRunId_submissionNumber_key`(`allocationRunId`, `submissionNumber`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `allocation_review` (
    `id` VARCHAR(191) NOT NULL,
    `submissionId` VARCHAR(191) NOT NULL,
    `reviewerId` VARCHAR(191) NOT NULL,
    `decision` ENUM('APPROVED', 'RETURNED', 'REJECTED') NOT NULL,
    `comments` TEXT NULL,
    `reviewedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `allocation_review_submissionId_reviewedAt_idx`(`submissionId`, `reviewedAt`),
    INDEX `allocation_review_reviewerId_idx`(`reviewerId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `final_allocation_version` (
    `id` VARCHAR(191) NOT NULL,
    `selectionPeriodId` VARCHAR(191) NOT NULL,
    `submissionId` VARCHAR(191) NOT NULL,
    `versionNumber` INTEGER NOT NULL,
    `status` ENUM('APPROVED', 'PUBLISHED', 'WITHDRAWN', 'SUPERSEDED') NOT NULL DEFAULT 'APPROVED',
    `approvedBy` VARCHAR(191) NOT NULL,
    `approvedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    UNIQUE INDEX `final_allocation_version_submissionId_key`(`submissionId`),
    INDEX `final_allocation_version_selectionPeriodId_status_idx`(`selectionPeriodId`, `status`),
    INDEX `final_allocation_version_approvedBy_idx`(`approvedBy`),
    UNIQUE INDEX `final_allocation_version_selectionPeriodId_versionNumber_key`(`selectionPeriodId`, `versionNumber`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `final_allocation` (
    `id` VARCHAR(191) NOT NULL,
    `allocationVersionId` VARCHAR(191) NOT NULL,
    `studentId` VARCHAR(191) NOT NULL,
    `departmentId` VARCHAR(191) NULL,
    `preferenceRank` INTEGER NULL,
    `totalScore` DECIMAL(7, 2) NOT NULL,
    `status` ENUM('ALLOCATED', 'UNALLOCATED') NOT NULL,
    `allocationMethod` ENUM('PREFERENCE', 'FALLBACK') NULL,
    `reason` TEXT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `final_allocation_departmentId_status_idx`(`departmentId`, `status`),
    INDEX `final_allocation_studentId_idx`(`studentId`),
    UNIQUE INDEX `final_allocation_allocationVersionId_studentId_key`(`allocationVersionId`, `studentId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `allocation_publication_event` (
    `id` VARCHAR(191) NOT NULL,
    `allocationVersionId` VARCHAR(191) NOT NULL,
    `performedBy` VARCHAR(191) NOT NULL,
    `eventType` ENUM('PUBLISHED', 'WITHDRAWN') NOT NULL,
    `reason` TEXT NULL,
    `performedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `allocation_publication_event_allocationVersionId_performedAt_idx`(`allocationVersionId`, `performedAt`),
    INDEX `allocation_publication_event_performedBy_idx`(`performedBy`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `reconsideration_request` (
    `id` VARCHAR(191) NOT NULL,
    `finalAllocationId` VARCHAR(191) NOT NULL,
    `studentId` VARCHAR(191) NOT NULL,
    `reasonType` ENUM('GPA_ERROR', 'ELIGIBILITY_ERROR', 'PREFERENCE_ERROR', 'ALLOCATION_ERROR', 'NEW_EVIDENCE', 'OTHER') NOT NULL,
    `description` TEXT NOT NULL,
    `evidenceReference` VARCHAR(191) NULL,
    `status` ENUM('SUBMITTED', 'UNDER_REVIEW', 'RECOMMENDED', 'ACCEPTED', 'REJECTED', 'WITHDRAWN') NOT NULL DEFAULT 'SUBMITTED',
    `submittedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    INDEX `reconsideration_request_studentId_status_idx`(`studentId`, `status`),
    INDEX `reconsideration_request_finalAllocationId_idx`(`finalAllocationId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `reconsideration_review` (
    `id` VARCHAR(191) NOT NULL,
    `requestId` VARCHAR(191) NOT NULL,
    `reviewerId` VARCHAR(191) NOT NULL,
    `action` ENUM('COORDINATOR_RECOMMENDED', 'COORDINATOR_NOT_RECOMMENDED', 'DEAN_ACCEPTED', 'DEAN_REJECTED', 'RETURNED_FOR_INFORMATION') NOT NULL,
    `comments` TEXT NULL,
    `reviewedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `reconsideration_review_requestId_reviewedAt_idx`(`requestId`, `reviewedAt`),
    INDEX `reconsideration_review_reviewerId_idx`(`reviewerId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `reconsideration_revision` (
    `id` VARCHAR(191) NOT NULL,
    `requestId` VARCHAR(191) NOT NULL,
    `revisionNumber` INTEGER NOT NULL,
    `createdBy` VARCHAR(191) NOT NULL,
    `status` ENUM('DRAFT', 'SUBMITTED', 'RETURNED', 'APPROVED', 'REJECTED') NOT NULL DEFAULT 'DRAFT',
    `reason` TEXT NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `submittedAt` DATETIME(3) NULL,
    `reviewedBy` VARCHAR(191) NULL,
    `reviewedAt` DATETIME(3) NULL,
    `reviewComment` TEXT NULL,

    INDEX `reconsideration_revision_requestId_status_idx`(`requestId`, `status`),
    INDEX `reconsideration_revision_createdBy_idx`(`createdBy`),
    UNIQUE INDEX `reconsideration_revision_requestId_revisionNumber_key`(`requestId`, `revisionNumber`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `reconsideration_revision_item` (
    `id` VARCHAR(191) NOT NULL,
    `revisionId` VARCHAR(191) NOT NULL,
    `studentId` VARCHAR(191) NOT NULL,
    `oldDepartmentId` VARCHAR(191) NULL,
    `proposedDepartmentId` VARCHAR(191) NULL,
    `reason` TEXT NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `reconsideration_revision_item_studentId_idx`(`studentId`),
    UNIQUE INDEX `reconsideration_revision_item_revisionId_studentId_key`(`revisionId`, `studentId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `allocation_run` ADD CONSTRAINT `allocation_run_selectionPeriodId_fkey` FOREIGN KEY (`selectionPeriodId`) REFERENCES `selection_period`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `allocation_run` ADD CONSTRAINT `allocation_run_createdBy_fkey` FOREIGN KEY (`createdBy`) REFERENCES `user`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `allocation_run_student_snapshot` ADD CONSTRAINT `allocation_run_student_snapshot_allocationRunId_fkey` FOREIGN KEY (`allocationRunId`) REFERENCES `allocation_run`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `allocation_run_student_snapshot` ADD CONSTRAINT `allocation_run_student_snapshot_studentId_fkey` FOREIGN KEY (`studentId`) REFERENCES `student_profile`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `allocation_run_department_snapshot` ADD CONSTRAINT `allocation_run_department_snapshot_allocationRunId_fkey` FOREIGN KEY (`allocationRunId`) REFERENCES `allocation_run`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `allocation_run_department_snapshot` ADD CONSTRAINT `allocation_run_department_snapshot_departmentId_fkey` FOREIGN KEY (`departmentId`) REFERENCES `department`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `allocation_candidate_evaluation` ADD CONSTRAINT `allocation_candidate_evaluation_allocationRunId_fkey` FOREIGN KEY (`allocationRunId`) REFERENCES `allocation_run`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `allocation_candidate_evaluation` ADD CONSTRAINT `allocation_candidate_evaluation_studentId_fkey` FOREIGN KEY (`studentId`) REFERENCES `student_profile`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `allocation_candidate_evaluation` ADD CONSTRAINT `allocation_candidate_evaluation_departmentId_fkey` FOREIGN KEY (`departmentId`) REFERENCES `department`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `allocation_result` ADD CONSTRAINT `allocation_result_allocationRunId_fkey` FOREIGN KEY (`allocationRunId`) REFERENCES `allocation_run`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `allocation_result` ADD CONSTRAINT `allocation_result_studentId_fkey` FOREIGN KEY (`studentId`) REFERENCES `student_profile`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `allocation_result` ADD CONSTRAINT `allocation_result_departmentId_fkey` FOREIGN KEY (`departmentId`) REFERENCES `department`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `allocation_adjustment` ADD CONSTRAINT `allocation_adjustment_allocationRunId_fkey` FOREIGN KEY (`allocationRunId`) REFERENCES `allocation_run`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `allocation_adjustment` ADD CONSTRAINT `allocation_adjustment_allocationResultId_fkey` FOREIGN KEY (`allocationResultId`) REFERENCES `allocation_result`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `allocation_adjustment` ADD CONSTRAINT `allocation_adjustment_studentId_fkey` FOREIGN KEY (`studentId`) REFERENCES `student_profile`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `allocation_adjustment` ADD CONSTRAINT `allocation_adjustment_oldDepartmentId_fkey` FOREIGN KEY (`oldDepartmentId`) REFERENCES `department`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `allocation_adjustment` ADD CONSTRAINT `allocation_adjustment_newDepartmentId_fkey` FOREIGN KEY (`newDepartmentId`) REFERENCES `department`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `allocation_adjustment` ADD CONSTRAINT `allocation_adjustment_adjustedBy_fkey` FOREIGN KEY (`adjustedBy`) REFERENCES `user`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `allocation_submission` ADD CONSTRAINT `allocation_submission_allocationRunId_fkey` FOREIGN KEY (`allocationRunId`) REFERENCES `allocation_run`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `allocation_submission` ADD CONSTRAINT `allocation_submission_submittedBy_fkey` FOREIGN KEY (`submittedBy`) REFERENCES `user`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `allocation_review` ADD CONSTRAINT `allocation_review_submissionId_fkey` FOREIGN KEY (`submissionId`) REFERENCES `allocation_submission`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `allocation_review` ADD CONSTRAINT `allocation_review_reviewerId_fkey` FOREIGN KEY (`reviewerId`) REFERENCES `user`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `final_allocation_version` ADD CONSTRAINT `final_allocation_version_selectionPeriodId_fkey` FOREIGN KEY (`selectionPeriodId`) REFERENCES `selection_period`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `final_allocation_version` ADD CONSTRAINT `final_allocation_version_submissionId_fkey` FOREIGN KEY (`submissionId`) REFERENCES `allocation_submission`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `final_allocation_version` ADD CONSTRAINT `final_allocation_version_approvedBy_fkey` FOREIGN KEY (`approvedBy`) REFERENCES `user`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `final_allocation` ADD CONSTRAINT `final_allocation_allocationVersionId_fkey` FOREIGN KEY (`allocationVersionId`) REFERENCES `final_allocation_version`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `final_allocation` ADD CONSTRAINT `final_allocation_studentId_fkey` FOREIGN KEY (`studentId`) REFERENCES `student_profile`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `final_allocation` ADD CONSTRAINT `final_allocation_departmentId_fkey` FOREIGN KEY (`departmentId`) REFERENCES `department`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `allocation_publication_event` ADD CONSTRAINT `allocation_publication_event_allocationVersionId_fkey` FOREIGN KEY (`allocationVersionId`) REFERENCES `final_allocation_version`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `allocation_publication_event` ADD CONSTRAINT `allocation_publication_event_performedBy_fkey` FOREIGN KEY (`performedBy`) REFERENCES `user`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `reconsideration_request` ADD CONSTRAINT `reconsideration_request_finalAllocationId_fkey` FOREIGN KEY (`finalAllocationId`) REFERENCES `final_allocation`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `reconsideration_request` ADD CONSTRAINT `reconsideration_request_studentId_fkey` FOREIGN KEY (`studentId`) REFERENCES `student_profile`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `reconsideration_review` ADD CONSTRAINT `reconsideration_review_requestId_fkey` FOREIGN KEY (`requestId`) REFERENCES `reconsideration_request`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `reconsideration_review` ADD CONSTRAINT `reconsideration_review_reviewerId_fkey` FOREIGN KEY (`reviewerId`) REFERENCES `user`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `reconsideration_revision` ADD CONSTRAINT `reconsideration_revision_requestId_fkey` FOREIGN KEY (`requestId`) REFERENCES `reconsideration_request`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `reconsideration_revision` ADD CONSTRAINT `reconsideration_revision_createdBy_fkey` FOREIGN KEY (`createdBy`) REFERENCES `user`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `reconsideration_revision` ADD CONSTRAINT `reconsideration_revision_reviewedBy_fkey` FOREIGN KEY (`reviewedBy`) REFERENCES `user`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `reconsideration_revision_item` ADD CONSTRAINT `reconsideration_revision_item_revisionId_fkey` FOREIGN KEY (`revisionId`) REFERENCES `reconsideration_revision`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `reconsideration_revision_item` ADD CONSTRAINT `reconsideration_revision_item_studentId_fkey` FOREIGN KEY (`studentId`) REFERENCES `student_profile`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `reconsideration_revision_item` ADD CONSTRAINT `reconsideration_revision_item_oldDepartmentId_fkey` FOREIGN KEY (`oldDepartmentId`) REFERENCES `department`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `reconsideration_revision_item` ADD CONSTRAINT `reconsideration_revision_item_proposedDepartmentId_fkey` FOREIGN KEY (`proposedDepartmentId`) REFERENCES `department`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
