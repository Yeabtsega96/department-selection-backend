/*
  Warnings:

  - You are about to drop the column `eligibilityReason` on the `allocation_candidate_evaluation` table. All the data in the column will be lost.
  - You are about to drop the column `isEligible` on the `allocation_candidate_evaluation` table. All the data in the column will be lost.
  - The values [INELIGIBLE] on the enum `allocation_candidate_evaluation_evaluationStatus` will be removed. If these variants are still used in the database, this will fail.

*/
-- AlterTable
ALTER TABLE `allocation_candidate_evaluation` DROP COLUMN `eligibilityReason`,
    DROP COLUMN `isEligible`,
    MODIFY `evaluationStatus` ENUM('PENDING', 'SELECTED', 'NOT_SELECTED', 'CAPACITY_FULL', 'QUOTA_RESTRICTED') NOT NULL;
