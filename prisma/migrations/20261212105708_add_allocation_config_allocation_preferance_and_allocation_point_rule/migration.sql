-- CreateTable
CREATE TABLE `allocation_scoring_config` (
    `id` VARCHAR(191) NOT NULL,
    `selectionPeriodId` VARCHAR(191) NOT NULL,
    `gpaWeight` DECIMAL(5, 2) NOT NULL DEFAULT 80,
    `preferenceWeight` DECIMAL(5, 2) NOT NULL DEFAULT 20,
    `maxGpaValue` DECIMAL(4, 2) NOT NULL DEFAULT 4.00,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `allocation_scoring_config_selectionPeriodId_key`(`selectionPeriodId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `allocation_preference_score` (
    `id` VARCHAR(191) NOT NULL,
    `scoringConfigId` VARCHAR(191) NOT NULL,
    `preferenceRank` INTEGER NOT NULL,
    `points` DECIMAL(5, 2) NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    UNIQUE INDEX `allocation_preference_score_scoringConfigId_preferenceRank_key`(`scoringConfigId`, `preferenceRank`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `allocation_additional_point_rule` (
    `id` VARCHAR(191) NOT NULL,
    `scoringConfigId` VARCHAR(191) NOT NULL,
    `category` ENUM('DISABILITY', 'FEMALE_AFFIRMATIVE_ACTION', 'DEVELOPING_REGION', 'ADDITIONAL_QUALIFICATION', 'OTHER') NOT NULL,
    `points` DECIMAL(5, 2) NOT NULL,
    `isEnabled` BOOLEAN NOT NULL DEFAULT true,
    `description` TEXT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `allocation_additional_point_rule_scoringConfigId_category_key`(`scoringConfigId`, `category`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `allocation_scoring_config` ADD CONSTRAINT `allocation_scoring_config_selectionPeriodId_fkey` FOREIGN KEY (`selectionPeriodId`) REFERENCES `selection_period`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `allocation_preference_score` ADD CONSTRAINT `allocation_preference_score_scoringConfigId_fkey` FOREIGN KEY (`scoringConfigId`) REFERENCES `allocation_scoring_config`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `allocation_additional_point_rule` ADD CONSTRAINT `allocation_additional_point_rule_scoringConfigId_fkey` FOREIGN KEY (`scoringConfigId`) REFERENCES `allocation_scoring_config`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
