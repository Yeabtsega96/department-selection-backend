import prisma from "../../config/prisma.js";

const createError = (message, statusCode = 400) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};

const CONFIG_INCLUDE = {
  preferenceScores: {
    orderBy: {
      preferenceRank: "asc",
    },
  },
  additionalRules: {
    orderBy: {
      category: "asc",
    },
  },
  selectionPeriod: {
    select: {
      id: true,
      name: true,
      status: true,
      maxPreferences: true,
      academicYearId: true,
    },
  },
};

// Convert numbers to decimal strings before storing.
const toDecimal = (value) => Number(value).toFixed(2);

// Find selection period
const findSelectionPeriodOrThrow = async (tx, selectionPeriodId) => {
  const selectionPeriod = await tx.selectionPeriod.findUnique({
    where: { id: selectionPeriodId },
    select: {
      id: true,
      name: true,
      status: true,
      maxPreferences: true,
    },
  });
  if (!selectionPeriod) {
    throw createError("Selection period not found.", 404);
  }

  return selectionPeriod;
};

// Find scoring configuration
const findConfigOrThrow = async (tx, configId) => {
  const config = await tx.allocationScoringConfig.findUnique({
    where: { id: configId },
    include: CONFIG_INCLUDE,
  });

  if (!config) {
    throw createError("Allocation scoring configuration not found.", 404);
  }

  return config;
};
// Find scoring configuration by selection period
const findConfigByPeriodOrThrow = async (tx, selectionPeriodId) => {
  const config = await tx.allocationScoringConfig.findUnique({
    where: { selectionPeriodId },
    include: CONFIG_INCLUDE,
  });

  if (!config) {
    throw createError(
      "Allocation scoring configuration not found for this selection period.",
      404,
    );
  }

  return config;
};

// Prevent scoring configuration changes while allocation is running.
const ensureNoRunningAllocation = async (tx, selectionPeriodId) => {
  const runningRun = await tx.allocationRun.findFirst({
    where: {
      selectionPeriodId,
      status: "RUNNING",
    },
    select: {
      id: true,
      runNumber: true,
    },
  });

  if (runningRun) {
    throw createError(
      "Scoring configuration cannot be changed while an allocation run is running.",
      409,
    );
  }
};

// Validate preference ranks against selection period configuration.
const validatePreferenceRanks = (preferenceScores, maxPreferences) => {
  for (const score of preferenceScores) {
    if (score.preferenceRank > maxPreferences) {
      throw createError(
        `Preference rank ${score.preferenceRank} exceeds the maximum allowed preferences (${maxPreferences}).`,
      );
    }
  }
};

// Ensure preference ranks are not already used.
const ensurePreferenceRanksAvailable = async (
  tx,
  scoringConfigId,
  preferenceScores,
) => {
  const ranks = preferenceScores.map((score) => score.preferenceRank);

  const existingScores = await tx.allocationPreferenceScore.findMany({
    where: {
      scoringConfigId,
      preferenceRank: {
        in: ranks,
      },
    },
    select: {
      preferenceRank: true,
    },
  });
  if (existingScores.length > 0) {
    const duplicateRanks = existingScores
      .map((score) => score.preferenceRank)
      .join(", ");

    throw createError(
      `Preference score already exists for rank(s): ${duplicateRanks}.`,
    );
  }
};

// Ensure additional point categories are not already used.
const ensureAdditionalCategoriesAvailable = async (
  tx,
  scoringConfigId,
  additionalRules,
) => {
  const categories = additionalRules.map((rule) => rule.category);

  const existingRules = await tx.allocationAdditionalPointRule.findMany({
    where: {
      scoringConfigId,
      category: {
        in: categories,
      },
    },
    select: {
      category: true,
    },
  });
  if (existingRules.length > 0) {
    const duplicateCategories = existingRules
      .map((rule) => rule.category)
      .join(", ");

    throw createError(
      `Additional point rule already exists for category: ${duplicateCategories}.`,
    );
  }
};

// Create allocation scoring configuration
export async function createAllocationScoringConfig(data) {
  const {
    selectionPeriodId,
    gpaWeight,
    preferenceWeight,
    maxGpaValue,
    preferenceScores,
    additionalRules,
  } = data;

  return prisma.$transaction(async (tx) => {
    const selectionPeriod = await findSelectionPeriodOrThrow(
      tx,
      selectionPeriodId,
    );
    await ensureNoRunningAllocation(tx, selectionPeriodId);

    validatePreferenceRanks(preferenceScores, selectionPeriod.maxPreferences);

    const existingConfig = await tx.allocationScoringConfig.findUnique({
      where: { selectionPeriodId },
      select: { id: true },
    });

    if (existingConfig) {
      throw createError(
        "A scoring configuration already exists for this selection period.",
        409,
      );
    }

    const config = await tx.allocationScoringConfig.create({
      data: {
        selectionPeriodId,
        gpaWeight: toDecimal(gpaWeight),
        preferenceWeight: toDecimal(preferenceWeight),
        maxGpaValue: toDecimal(maxGpaValue),

        preferenceScores: {
          create: preferenceScores.map((score) => ({
            preferenceRank: score.preferenceRank,
            points: toDecimal(score.points),
          })),
        },

        additionalRules: {
          create: additionalRules.map((rule) => ({
            category: rule.category,
            points: toDecimal(rule.points),
            isEnabled: rule.isEnabled,
            description: rule.description,
          })),
        },
      },
      include: CONFIG_INCLUDE,
    });

    return config;
  });
}

// Update allocation scoring configuration
export async function updateAllocationScoringConfig(configId, data) {
  return prisma.$transaction(async (tx) => {
    const config = await findConfigOrThrow(tx, configId);

    await ensureNoRunningAllocation(tx, config.selectionPeriodId);
    const updatedGpaWeight =
      data.gpaWeight !== undefined
        ? Number(data.gpaWeight)
        : Number(config.gpaWeight);

    const updatedPreferenceWeight =
      data.preferenceWeight !== undefined
        ? Number(data.preferenceWeight)
        : Number(config.preferenceWeight);

    if (
      Math.round(updatedGpaWeight * 100) +
        Math.round(updatedPreferenceWeight * 100) !==
      10000
    ) {
      throw createError("GPA weight and preference weight must total 100.");
    }

    const updateData = {};

    if (data.gpaWeight !== undefined) {
      updateData.gpaWeight = toDecimal(data.gpaWeight);
    }

    if (data.preferenceWeight !== undefined) {
      updateData.preferenceWeight = toDecimal(data.preferenceWeight);
    }

    if (data.maxGpaValue !== undefined) {
      updateData.maxGpaValue = toDecimal(data.maxGpaValue);
    }

    if (Object.keys(updateData).length === 0) {
      throw createError("No valid fields provided for update.");
    }

    return tx.allocationScoringConfig.update({
      where: { id: configId },
      data: updateData,
      include: CONFIG_INCLUDE,
    });
  });
}

// Add preference scores
export async function addPreferenceScores(configId, preferenceScores) {
  return prisma.$transaction(async (tx) => {
    const config = await findConfigOrThrow(tx, configId);

    await ensureNoRunningAllocation(tx, config.selectionPeriodId);

    validatePreferenceRanks(
      preferenceScores,
      config.selectionPeriod.maxPreferences,
    );

    await ensurePreferenceRanksAvailable(tx, configId, preferenceScores);

    await tx.allocationPreferenceScore.createMany({
      data: preferenceScores.map((score) => ({
        scoringConfigId: configId,
        preferenceRank: score.preferenceRank,
        points: toDecimal(score.points),
      })),
    });

    return findConfigOrThrow(tx, configId);
  });
}

// Update one preference score
export async function updatePreferenceScore(configId, preferenceScoreId, data) {
  return prisma.$transaction(async (tx) => {
    const config = await findConfigOrThrow(tx, configId);

    await ensureNoRunningAllocation(tx, config.selectionPeriodId);

    const preferenceScore = await tx.allocationPreferenceScore.findFirst({
      where: {
        id: preferenceScoreId,
        scoringConfigId: configId,
      },
    });
    if (!preferenceScore) {
      throw createError("Preference score not found.", 404);
    }

    if (
      data.preferenceRank !== undefined &&
      data.preferenceRank > config.selectionPeriod.maxPreferences
    ) {
      throw createError(
        `Preference rank cannot exceed ${config.selectionPeriod.maxPreferences}.`,
      );
    }

    if (data.preferenceRank !== undefined) {
      const duplicate = await tx.allocationPreferenceScore.findFirst({
        where: {
          scoringConfigId: configId,
          preferenceRank: data.preferenceRank,
          id: {
            not: preferenceScoreId,
          },
        },
        select: {
          id: true,
        },
      });

      if (duplicate) {
        throw createError(
          "A preference score already exists for this rank.",
          409,
        );
      }
    }
    const updateData = {};

    if (data.preferenceRank !== undefined) {
      updateData.preferenceRank = data.preferenceRank;
    }

    if (data.points !== undefined) {
      updateData.points = toDecimal(data.points);
    }

    await tx.allocationPreferenceScore.update({
      where: { id: preferenceScoreId },
      data: updateData,
    });

    return findConfigOrThrow(tx, configId);
  });
}

// Delete one preference score
export async function deletePreferenceScore(configId, preferenceScoreId) {
  return prisma.$transaction(async (tx) => {
    const config = await findConfigOrThrow(tx, configId);

    await ensureNoRunningAllocation(tx, config.selectionPeriodId);

    const preferenceScore = await tx.allocationPreferenceScore.findFirst({
      where: {
        id: preferenceScoreId,
        scoringConfigId: configId,
      },
      select: {
        id: true,
      },
    });

    if (!preferenceScore) {
      throw createError("Preference score not found.", 404);
    }

    await tx.allocationPreferenceScore.delete({
      where: { id: preferenceScoreId },
    });

    return findConfigOrThrow(tx, configId);
  });
}

// Add additional point rules
export async function addAdditionalPointRules(configId, additionalRules) {
  return prisma.$transaction(async (tx) => {
    const config = await findConfigOrThrow(tx, configId);

    await ensureNoRunningAllocation(tx, config.selectionPeriodId);

    await ensureAdditionalCategoriesAvailable(tx, configId, additionalRules);

    await tx.allocationAdditionalPointRule.createMany({
      data: additionalRules.map((rule) => ({
        scoringConfigId: configId,
        category: rule.category,
        points: toDecimal(rule.points),
        isEnabled: rule.isEnabled,
        description: rule.description,
      })),
    });

    return findConfigOrThrow(tx, configId);
  });
}

// Update one additional point rule
export async function updateAdditionalPointRule(configId, ruleId, data) {
  return prisma.$transaction(async (tx) => {
    const config = await findConfigOrThrow(tx, configId);

    await ensureNoRunningAllocation(tx, config.selectionPeriodId);

    const rule = await tx.allocationAdditionalPointRule.findFirst({
      where: {
        id: ruleId,
        scoringConfigId: configId,
      },
    });

    if (!rule) {
      throw createError("Additional point rule not found.", 404);
    }

    if (data.category !== undefined) {
      const duplicate = await tx.allocationAdditionalPointRule.findFirst({
        where: {
          scoringConfigId: configId,
          category: data.category,
          id: {
            not: ruleId,
          },
        },
        select: {
          id: true,
        },
      });

      if (duplicate) {
        throw createError(
          "An additional point rule already exists for this category.",
          409,
        );
      }
    }

    const updateData = {};

    if (data.category !== undefined) {
      updateData.category = data.category;
    }

    if (data.points !== undefined) {
      updateData.points = toDecimal(data.points);
    }

    if (data.isEnabled !== undefined) {
      updateData.isEnabled = data.isEnabled;
    }

    if (data.description !== undefined) {
      updateData.description = data.description;
    }

    await tx.allocationAdditionalPointRule.update({
      where: { id: ruleId },
      data: updateData,
    });

    return findConfigOrThrow(tx, configId);
  });
}

// Delete one additional point rule
export async function deleteAdditionalPointRule(configId, ruleId) {
  return prisma.$transaction(async (tx) => {
    const config = await findConfigOrThrow(tx, configId);

    await ensureNoRunningAllocation(tx, config.selectionPeriodId);

    const rule = await tx.allocationAdditionalPointRule.findFirst({
      where: {
        id: ruleId,
        scoringConfigId: configId,
      },
      select: {
        id: true,
      },
    });

    if (!rule) {
      throw createError("Additional point rule not found.", 404);
    }
    await tx.allocationAdditionalPointRule.delete({
      where: { id: ruleId },
    });

    return findConfigOrThrow(tx, configId);
  });
}

// Get scoring configuration by ID
export async function getAllocationScoringConfigById(configId) {
    return findConfigOrThrow(prisma, configId);
} 

// Get scoring configuration by selection period
export async function getAllocationScoringConfigBySelectionPeriod(selectionPeriodId) {
    return findConfigByPeriodOrThrow(prisma, selectionPeriodId);
}  