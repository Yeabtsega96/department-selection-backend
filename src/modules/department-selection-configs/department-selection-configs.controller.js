import {
  createDepartmentSelectionConfig,
  updateDepartmentSelectionConfig,
  addEligibilityRequirements,
  updateEligibilityRequirement,
  deleteEligibilityRequirement,
  submitDepartmentSelectionConfig,
  approveDepartmentSelectionConfig,
  rejectDepartmentSelectionConfig,
  getDepartmentSelectionConfigById,
  getDepartmentSelectionConfigs,
  getDepartmentSelectionConfigRevisions,
  getMyDepartmentSelectionConfigs,
} from "./department-selection-configs.service.js";

import {
  validateCreateDepartmentSelectionConfig,
  validateUpdateDepartmentSelectionConfig,
  validateEligibilityRequirements,
  validateUpdateEligibilityRequirement,
  validateConfigId,
  validateRequirementId,
  validateApproveConfig,
  validateRejectConfig,
  validateGetDepartmentSelectionConfigs,
  validateGetMyDepartmentSelectionConfigs,
} from "./department-selection-configs.validation.js";

/**
 * Create department selection configuration.
 * POST /
 */
export async function createDepartmentSelectionConfigController(
  req,
  res,
  next,
) {
  try {
    const validation = validateCreateDepartmentSelectionConfig(req.body);

    if (!validation.valid) {
      return res.status(400).json({
        success: false,
        message: "Invalid department selection configuration data.",
        errors: validation.errors,
      });
    }

    const config = await createDepartmentSelectionConfig(
      validation.data,
      req.user.id,
      req.ip,
    );

    return res.status(201).json({
      success: true,
      message: "Department selection configuration created successfully.",
      data: config,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Update department selection configuration.
 * PATCH /:id
 */
export async function updateDepartmentSelectionConfigController(
  req,
  res,
  next,
) {
  try {
    const idValidation = validateConfigId(req.params.id);

    if (!idValidation.valid) {
      return res.status(400).json({
        success: false,
        message: "Invalid configuration ID.",
        errors: idValidation.errors,
      });
    }

    const validation = validateUpdateDepartmentSelectionConfig(req.body);

    if (!validation.valid) {
      return res.status(400).json({
        success: false,
        message: "Invalid configuration update data.",
        errors: validation.errors,
      });
    }

    const config = await updateDepartmentSelectionConfig(
      idValidation.data.id,
      validation.data,
      req.user.id,
      req.ip,
    );

    return res.status(200).json({
      success: true,
      message: "Department selection configuration updated successfully.",
      data: config,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Add eligibility requirements.
 * POST /:id/requirements
 */
export async function addEligibilityRequirementsController(req, res, next) {
  try {
    const idValidation = validateConfigId(req.params.id);

    if (!idValidation.valid) {
      return res.status(400).json({
        success: false,
        message: "Invalid configuration ID.",
        errors: idValidation.errors,
      });
    }

    const validation = validateEligibilityRequirements(req.body);

    if (!validation.valid) {
      return res.status(400).json({
        success: false,
        message: "Invalid eligibility requirements.",
        errors: validation.errors,
      });
    }

    const result = await addEligibilityRequirements(
      idValidation.data.id,
      validation.data.requirements,
      req.user.id,
      req.ip,
    );

    return res.status(201).json({
      success: true,
      message: "Eligibility requirements added successfully.",
      data: result,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Update one eligibility requirement.
 * PATCH /:id/requirements/:requirementId
 */
export async function updateEligibilityRequirementController(req, res, next) {
  try {
    const idValidation = validateConfigId(req.params.id);

    if (!idValidation.valid) {
      return res.status(400).json({
        success: false,
        message: "Invalid configuration ID.",
        errors: idValidation.errors,
      });
    }

    const requirementIdValidation = validateRequirementId(
      req.params.requirementId,
    );

    if (!requirementIdValidation.valid) {
      return res.status(400).json({
        success: false,
        message: "Invalid eligibility requirement ID.",
        errors: requirementIdValidation.errors,
      });
    }

    const validation = validateUpdateEligibilityRequirement(req.body);

    if (!validation.valid) {
      return res.status(400).json({
        success: false,
        message: "Invalid eligibility requirement update.",
        errors: validation.errors,
      });
    }

    const result = await updateEligibilityRequirement(
      idValidation.data.id,
      requirementIdValidation.data.id,
      validation.data,
      req.user.id,
      req.ip,
    );

    return res.status(200).json({
      success: true,
      message: "Eligibility requirement updated successfully.",
      data: result,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Delete one eligibility requirement.
 * DELETE /:id/requirements/:requirementId
 */
export async function deleteEligibilityRequirementController(req, res, next) {
  try {
    const idValidation = validateConfigId(req.params.id);

    if (!idValidation.valid) {
      return res.status(400).json({
        success: false,
        message: "Invalid configuration ID.",
        errors: idValidation.errors,
      });
    }

    const requirementIdValidation = validateRequirementId(
      req.params.requirementId,
    );

    if (!requirementIdValidation.valid) {
      return res.status(400).json({
        success: false,
        message: "Invalid eligibility requirement ID.",
        errors: requirementIdValidation.errors,
      });
    }

    const result = await deleteEligibilityRequirement(
      idValidation.data.id,
      requirementIdValidation.data.id,
      req.user.id,
      req.ip,
    );

    return res.status(200).json({
      success: true,
      message: result.message,
      data: result.config,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Submit configuration for approval.
 * PATCH /:id/submit
 */
export async function submitDepartmentSelectionConfigController(
  req,
  res,
  next,
) {
  try {
    const idValidation = validateConfigId(req.params.id);

    if (!idValidation.valid) {
      return res.status(400).json({
        success: false,
        message: "Invalid configuration ID.",
        errors: idValidation.errors,
      });
    }

    const config = await submitDepartmentSelectionConfig(
      idValidation.data.id,
      req.user.id,
      req.ip,
    );

    return res.status(200).json({
      success: true,
      message: "Configuration submitted for School Dean approval successfully.",
      data: config,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Approve configuration.
 * PATCH /:id/approve
 */
export async function approveDepartmentSelectionConfigController(
  req,
  res,
  next,
) {
  try {
    const idValidation = validateConfigId(req.params.id);

    if (!idValidation.valid) {
      return res.status(400).json({
        success: false,
        message: "Invalid configuration ID.",
        errors: idValidation.errors,
      });
    }

    const validation = validateApproveConfig(req.body);

    if (!validation.valid) {
      return res.status(400).json({
        success: false,
        message: "Invalid configuration approval data.",
        errors: validation.errors,
      });
    } 

    const config = await approveDepartmentSelectionConfig(
      idValidation.data.id,
      validation.data.approvedCapacity,
      req.user.id,
      req.user.role,
      req.ip,
    );

    return res.status(200).json({
      success: true,
      message: "Department selection configuration approved successfully.",
      data: config,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Reject configuration.
 * PATCH /:id/reject
 */
export async function rejectDepartmentSelectionConfigController(
  req,
  res,
  next,
) {
  try {
    const idValidation = validateConfigId(req.params.id);

    if (!idValidation.valid) {
      return res.status(400).json({
        success: false,
        message: "Invalid configuration ID.",
        errors: idValidation.errors,
      });
    }

    const validation = validateRejectConfig(req.body);

    if (!validation.valid) {
      return res.status(400).json({
        success: false,
        message: "Invalid configuration rejection data.",
        errors: validation.errors,
      });
    }

    const config = await rejectDepartmentSelectionConfig(
      idValidation.data.id,
      validation.data.reason,
      req.user.id,
      req.ip,
    );

    return res.status(200).json({
      success: true,
      message: "Department selection configuration rejected successfully.",
      data: config,
    });
  } catch (error) {
    next(error);
  }
}

export async function getMyDepartmentSelectionConfigsController(req, res, next) {
  try {
    const validation = validateGetMyDepartmentSelectionConfigs(req.query);
    if (!validation.valid) {
      return res.status(400).json({
        success: false,
        message: "Validation Failed.",
        errors: validation.errors,
      });
    }

    const { selectionPeriodId, status } = validation.data;

    const configs = await getMyDepartmentSelectionConfigs(req.user.id, {
      selectionPeriodId,
      status,
    });
    return res.status(200).json({
      success: true,
      message: "Department selection configuration retrieved successfully.",
      data: configs,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Get configuration by ID.
 * GET /:id
 */
export async function getDepartmentSelectionConfigByIdController(
  req,
  res,
  next,
) {
  try {
    const validation = validateConfigId(req.params.id);

    if (!validation.valid) {
      return res.status(400).json({
        success: false,
        message: "Invalid configuration ID.",
        errors: validation.errors,
      });
    }

    const config = await getDepartmentSelectionConfigById(
      validation.data.id,
      req.user.id,
      req.user.role,
    );

    return res.status(200).json({
      success: true,
      message: "Department selection configuration retrieved successfully.",
      data: config,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Get configurations with filters and pagination.
 * GET /
 */
export async function getDepartmentSelectionConfigsController(req, res, next) {
  try {
    const validation = validateGetDepartmentSelectionConfigs(req.query);

    if (!validation.valid) {
      return res.status(400).json({
        success: false,
        message: "Invalid department selection configuration filters.",
        errors: validation.errors,
      });
    }

    const result = await getDepartmentSelectionConfigs(
      validation.data,
      req.user.id,
      req.user.role,
    );

    return res.status(200).json({
      success: true,
      message: "Department selection configurations retrieved successfully.",
      data: result.configs,
      pagination: result.pagination,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Get configuration revision history.
 * GET /:id/revisions
 */
export async function getDepartmentSelectionConfigRevisionsController(
  req,
  res,
  next,
) {
  try {
    const validation = validateConfigId(req.params.id);

    if (!validation.valid) {
      return res.status(400).json({
        success: false,
        message: "Invalid configuration ID.",
        errors: validation.errors,
      });
    }

    const revisions = await getDepartmentSelectionConfigRevisions(
      validation.data.id,
    );

    return res.status(200).json({
      success: true,
      message: "Configuration revision history retrieved successfully.",
      data: revisions,
    });
  } catch (error) {
    next(error);
  }
}
