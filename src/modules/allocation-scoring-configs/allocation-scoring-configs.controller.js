import {
  createAllocationScoringConfig,
  updateAllocationScoringConfig,
  addPreferenceScores,
  updatePreferenceScore,
  deletePreferenceScore,
  addAdditionalPointRules,
  updateAdditionalPointRule,
  deleteAdditionalPointRule,
  getAllocationScoringConfigById,
  getAllocationScoringConfigBySelectionPeriod,
} from "./allocation-scoring-configs.service.js";

import {
  validateCreateAllocationScoringConfig,
  validateUpdateAllocationScoringConfig,
  validateAddPreferenceScores,
  validateUpdatePreferenceScore,
  validatePreferenceScoreId,
  validateAddAdditionalPointRules,
  validateUpdateAdditionalPointRule,
  validateAdditionalPointRuleId,
  validateAllocationScoringConfigId,
  validateScoringConfigSelectionPeriodId,
} from "./allocation-scoring-configs.validation.js";

const handleError = (res, error) => {
  console.error("Allocation scoring config error:", error);

  return res.status(error.statusCode || 500).json({
    success: false,
    message: error.message || "Internal server error.",
  });
};

// CREATE CONFIG
export const createConfigController = async (req, res) => {
  try {
    const validation = validateCreateAllocationScoringConfig(req.body);

    if (!validation.valid) {
      return res.status(400).json({
        success: false,
        message: "Validation failed.",
        errors: validation.errors,
      });
    }

    const config = await createAllocationScoringConfig(
      validation.data,
      req.user.id,
      req.ip,
    );

    return res.status(201).json({
      success: true,
      message: "Allocation scoring configuration created successfully.",
      data: config,
    });
  } catch (error) {
    return handleError(res, error);
  }
};

// UPDATE CONFIG
export const updateConfigController = async (req, res) => {
  try {
    const { configId } = req.params;

    const idValidation = validateAllocationScoringConfigId(configId);

    if (!idValidation.valid) {
      return res.status(400).json({
        success: false,
        message: "Invalid configuration ID.",
        errors: idValidation.errors,
      });
    }

    const validation = validateUpdateAllocationScoringConfig(req.body);

    if (!validation.valid) {
      return res.status(400).json({
        success: false,
        message: "Validation failed.",
        errors: validation.errors,
      });
    }

    const config = await updateAllocationScoringConfig(
      configId,
      validation.data,
      req.user.id,
      req.ip,
    );

    return res.status(200).json({
      success: true,
      message: "Allocation scoring configuration updated successfully.",
      data: config,
    });
  } catch (error) {
    return handleError(res, error);
  }
};

// GET CONFIG BY ID
export const getConfigByIdController = async (req, res) => {
  try {
    const { configId } = req.params;

    const validation = validateAllocationScoringConfigId(configId);

    if (!validation.valid) {
      return res.status(400).json({
        success: false,
        message: "Invalid configuration ID.",
        errors: validation.errors,
      });
    }

    const config = await getAllocationScoringConfigById(configId);

    return res.status(200).json({
      success: true,
      message: "Allocation scoring configuration retrieved successfully.",
      data: config,
    });
  } catch (error) {
    return handleError(res, error);
  }
};

// GET CONFIG BY SELECTION PERIOD
export const getConfigBySelectionPeriodController = async (req, res) => {
  try {
    const { selectionPeriodId } = req.params;

    const validation =
      validateScoringConfigSelectionPeriodId(selectionPeriodId);

    if (!validation.valid) {
      return res.status(400).json({
        success: false,
        message: "Invalid selection period ID.",
        errors: validation.errors,
      });
    }

    const config =
      await getAllocationScoringConfigBySelectionPeriod(selectionPeriodId);

    return res.status(200).json({
      success: true,
      message: "Allocation scoring configuration retrieved successfully.",
      data: config,
    });
  } catch (error) {
    return handleError(res, error);
  }
};

// ADD PREFERENCE SCORES
export const addPreferenceScoresToConfigController = async (req, res) => {
  try {
    const { configId } = req.params;

    const idValidation = validateAllocationScoringConfigId(configId);

    if (!idValidation.valid) {
      return res.status(400).json({
        success: false,
        message: "Invalid configuration ID.",
        errors: idValidation.errors,
      });
    }

    const validation = validateAddPreferenceScores(req.body);

    if (!validation.valid) {
      return res.status(400).json({
        success: false,
        message: "Validation failed.",
        errors: validation.errors,
      });
    }

    const config = await addPreferenceScores(
      configId,
      validation.data.preferenceScores,
      req.user.id,
      req.ip,
    );

    return res.status(201).json({
      success: true,
      message: "Preference scores added successfully.",
      data: config,
    });
  } catch (error) {
    return handleError(res, error);
  }
};

// UPDATE PREFERENCE SCORE
export const updatePreferenceScoreInConfigController = async (req, res) => {
  try {
    const { configId, preferenceScoreId } = req.params;

    const configValidation = validateAllocationScoringConfigId(configId);
    const scoreValidation = validatePreferenceScoreId(preferenceScoreId);

    if (!configValidation.valid || !scoreValidation.valid) {
      return res.status(400).json({
        success: false,
        message: "Invalid configuration or preference score ID.",
        errors: [
          ...(configValidation.errors || []),
          ...(scoreValidation.errors || []),
        ],
      });
    }

    const validation = validateUpdatePreferenceScore(req.body);

    if (!validation.valid) {
      return res.status(400).json({
        success: false,
        message: "Validation failed.",
        errors: validation.errors,
      });
    }

    const config = await updatePreferenceScore(
      configId,
      preferenceScoreId,
      validation.data,
      req.user.id,
      req.ip,
    );

    return res.status(200).json({
      success: true,
      message: "Preference score updated successfully.",
      data: config,
    });
  } catch (error) {
    return handleError(res, error);
  }
};

// DELETE PREFERENCE SCORE
export const removePreferenceScoreFromConfigController = async (req, res) => {
  try {
    const { configId, preferenceScoreId } = req.params;

    const configValidation = validateAllocationScoringConfigId(configId);
    const scoreValidation = validatePreferenceScoreId(preferenceScoreId);

    if (!configValidation.valid || !scoreValidation.valid) {
      return res.status(400).json({
        success: false,
        message: "Invalid configuration or preference score ID.",
        errors: [
          ...(configValidation.errors || []),
          ...(scoreValidation.errors || []),
        ],
      });
    }

    const config = await deletePreferenceScore(
      configId,
      preferenceScoreId,
      req.user.id,
      req.ip,
    );

    return res.status(200).json({
      success: true,
      message: "Preference score deleted successfully.",
      data: config,
    });
  } catch (error) {
    return handleError(res, error);
  }
};

// ADD ADDITIONAL POINT RULES
export const addAdditionalRulesToConfigController = async (req, res) => {
  try {
    const { configId } = req.params;

    const idValidation = validateAllocationScoringConfigId(configId);

    if (!idValidation.valid) {
      return res.status(400).json({
        success: false,
        message: "Invalid configuration ID.",
        errors: idValidation.errors,
      });
    }

    const validation = validateAddAdditionalPointRules(req.body);

    if (!validation.valid) {
      return res.status(400).json({
        success: false,
        message: "Validation failed.",
        errors: validation.errors,
      });
    }

    const config = await addAdditionalPointRules(
      configId,
      validation.data.additionalRules,
      req.user.id,
      req.ip,
    );

    return res.status(201).json({
      success: true,
      message: "Additional point rules added successfully.",
      data: config,
    });
  } catch (error) {
    return handleError(res, error);
  }
};

// UPDATE ADDITIONAL POINT RULE
export const updateAdditionalRuleInConfigController = async (req, res) => {
  try {
    const { configId, ruleId } = req.params;

    const configValidation = validateAllocationScoringConfigId(configId);
    const ruleValidation = validateAdditionalPointRuleId(ruleId);

    if (!configValidation.valid || !ruleValidation.valid) {
      return res.status(400).json({
        success: false,
        message: "Invalid configuration or additional rule ID.",
        errors: [
          ...(configValidation.errors || []),
          ...(ruleValidation.errors || []),
        ],
      });
    }

    const validation = validateUpdateAdditionalPointRule(req.body);

    if (!validation.valid) {
      return res.status(400).json({
        success: false,
        message: "Validation failed.",
        errors: validation.errors,
      });
    }

    const config = await updateAdditionalPointRule(
      configId,
      ruleId,
      validation.data,
      req.user.id,
      req.ip,
    );

    return res.status(200).json({
      success: true,
      message: "Additional point rule updated successfully.",
      data: config,
    });
  } catch (error) {
    return handleError(res, error);
  }
};

// DELETE ADDITIONAL POINT RULE
export const removeAdditionalRuleFromConfigController = async (req, res) => {
  try {
    const { configId, ruleId } = req.params;

    const configValidation = validateAllocationScoringConfigId(configId);
    const ruleValidation = validateAdditionalPointRuleId(ruleId);

    if (!configValidation.valid || !ruleValidation.valid) {
      return res.status(400).json({
        success: false,
        message: "Invalid configuration or additional rule ID.",
        errors: [
          ...(configValidation.errors || []),
          ...(ruleValidation.errors || []),
        ],
      });
    }

    const config = await deleteAdditionalPointRule(
      configId,
      ruleId,
      req.user.id,
      req.ip,
    );

    return res.status(200).json({
      success: true,
      message: "Additional point rule deleted successfully.",
      data: config,
    });
  } catch (error) {
    return handleError(res, error);
  }
};
