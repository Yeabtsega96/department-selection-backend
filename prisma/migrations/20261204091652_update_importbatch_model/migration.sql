/*
  Warnings:

  - You are about to drop the column `fileReference` on the `import_batch` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE `import_batch` DROP COLUMN `fileReference`;
