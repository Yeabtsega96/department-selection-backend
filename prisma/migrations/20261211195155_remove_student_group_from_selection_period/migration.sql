/*
  Warnings:

  - You are about to drop the column `studentGroupId` on the `selection_period` table. All the data in the column will be lost.
  - You are about to drop the `StudentGroupAssignment` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `student_group` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropForeignKey
ALTER TABLE `StudentGroupAssignment` DROP FOREIGN KEY `StudentGroupAssignment_academicYearId_fkey`;

-- DropForeignKey
ALTER TABLE `StudentGroupAssignment` DROP FOREIGN KEY `StudentGroupAssignment_assignedBy_fkey`;

-- DropForeignKey
ALTER TABLE `StudentGroupAssignment` DROP FOREIGN KEY `StudentGroupAssignment_studentGroupId_fkey`;

-- DropForeignKey
ALTER TABLE `StudentGroupAssignment` DROP FOREIGN KEY `StudentGroupAssignment_studentId_fkey`;

-- DropForeignKey
ALTER TABLE `announcement_target_student_group` DROP FOREIGN KEY `announcement_target_student_group_studentGroupId_fkey`;

-- DropForeignKey
ALTER TABLE `selection_period` DROP FOREIGN KEY `selection_period_studentGroupId_fkey`;

-- DropIndex
DROP INDEX `selection_period_studentGroupId_idx` ON `selection_period`;

-- AlterTable
ALTER TABLE `announcement_target_student_group` MODIFY `studentGroupId` VARCHAR(191) NULL;

-- AlterTable
ALTER TABLE `selection_period` DROP COLUMN `studentGroupId`;

-- DropTable
DROP TABLE `StudentGroupAssignment`;

-- DropTable
DROP TABLE `student_group`;
