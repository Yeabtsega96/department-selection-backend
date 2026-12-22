import {
  validateCreateFinalAllocationVersionInput,
  validateGetFinalAllocationSummaryInput,
  validateGetFinalAllocationVersionInput,
  validateGetFinalAllocationsBySelectionPeriodInput,
  validatePublishFinalAllocationInput,
  validateWithdrawFinalAllocationInput,
} from "./final-allocation-versions.validation.js";

import {
  getFinalAllocationSummary,
  getFinalAllocationVersion,
  getFinalAllocationsBySelectionPeriod,
  createFinalAllocationVersion,
  publishFinalAllocation,
  withdrawFinalAllocation,
} from "./final-allocation-versions.service.js";

export async function createFinalAllocationVersionController(req, res, next) {
  try {
    const validation = validateCreateFinalAllocationVersionInput({
      submissionId: req.params.submissionId,
      approvedBy: req.user.id,
    });

    if (!validation.valid) {
      return res.status(400).json({
        success: false,
        message: "Validation Failed.",
        errors: validation.errors,
      });
    }

    const result = await createFinalAllocationVersion(
      validation.data.submissionId,
      validation.data.approvedBy,
      req.ip,
    );

    return res.status(201).json({
      success: true,
      message: "Final allocation version created successfully.",
      data: result,
    });
  } catch (error) {
    next(error);
  }
}

export async function getFinalAllocationVersionController(req, res, next) {
  try {
    const validation = validateGetFinalAllocationVersionInput({
      versionId: req.params.versionId,
    });

    if (!validation.valid) {
      return res.status(400).json({
        success: false,
        message: "Validation Failed.",
        errors: validation.errors,
      });
    }

    const result = await getFinalAllocationVersion(validation.data.versionId);

    return res.status(200).json({
      success: true,
      message: "Final allocation version retrieved successfully.",
      data: result,
    });
  } catch (error) {
    next(error);
  }
}


// --------------------------------------------------
// Get Final Allocations By Selection Period
// --------------------------------------------------

export async function getFinalAllocationsBySelectionPeriodController(
  req,
  res,
  next
) {
    try {
        const validation =
      validateGetFinalAllocationsBySelectionPeriodInput({
        selectionPeriodId: req.params.selectionPeriodId,
        status: req.query.status || null,
      });

    if (!validation.valid) {
      return res.status(400).json({
        success: false,
        message: "Validation Failed.",
        errors: validation.errors,
      });
    }

    const result = await getFinalAllocationsBySelectionPeriod(
      validation.data.selectionPeriodId,
      validation.data.status
    );

    return res.status(200).json({
      success: true,
      message:
        "Final allocation versions retrieved successfully.",
      data: result,
    });
    } catch (error) {
        next(error);
    }
}


// --------------------------------------------------
// Get Final Allocation Summary
// --------------------------------------------------

export async function getFinalAllocationSummaryController(
  req,
  res,
  next
) {
    try {
        const validation = validateGetFinalAllocationSummaryInput({
      selectionPeriodId: req.params.selectionPeriodId,
    });

    if (!validation.valid) {
      return res.status(400).json({
        success: false,
        message: "Validation Failed.",
        errors: validation.errors,
      });
    }

    const result = await getFinalAllocationSummary(
      validation.data.selectionPeriodId
    );

    return res.status(200).json({
      success: true,
      message: "Final allocation summary retrieved successfully.",
      data: result,
    });
    } catch (error) {
        next(error);
    }
}

// --------------------------------------------------
// Publish Final Allocation
// --------------------------------------------------

export async function publishFinalAllocationController(
  req,
  res,
  next
) {
    try {
        const validation = validatePublishFinalAllocationInput({
      versionId: req.params.versionId,
      performedBy: req.user.id,
    });

    if (!validation.valid) {
      return res.status(400).json({
        success: false,
        message: "Validation Failed.",
        errors: validation.errors,
      });
    }

    const result = await publishFinalAllocation(
      validation.data.versionId,
      validation.data.performedBy,
      req.ip,
    );

    return res.status(200).json({
      success: true,
      message: "Final allocation published successfully.",
      data: result,
    });
    } catch (error) {
        next(error);
    }
}

// --------------------------------------------------
// Withdraw Final Allocation
// --------------------------------------------------

export async function withdrawFinalAllocationController(
  req,
  res,
  next
) {
    try {
         const validation = validateWithdrawFinalAllocationInput({
      versionId: req.params.versionId,
      performedBy: req.user.id,
      reason: req.body.reason,
    });

    if (!validation.valid) {
      return res.status(400).json({
        success: false,
        message: "Validation Failed.",
        errors: validation.errors,
      });
    }

    const result = await withdrawFinalAllocation(
      validation.data.versionId,
      validation.data.performedBy,
      validation.data.reason,
      req.ip,
    );

    return res.status(200).json({
      success: true,
      message: "Final allocation withdrawn successfully.",
      data: result,
    });
    } catch (error) {
        next(error);
    }
}