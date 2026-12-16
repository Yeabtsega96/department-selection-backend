import { 
    validateCreateAllocationRun
} from "./allocation-runs.validation.js";

import { 
    createAllocationRun,
    getAllocationRunById,
    getAllocationRunsBySelectionPeriod,
    executeAllocationRun,
    getAllAllocationRuns
} from "./allocation-runs.service.js"


export async function createAllocationRunController(req, res, next) {
    try {
        const validation = validateCreateAllocationRun(req.body);
        if(!validation.valid) {
            return res.status(400).json({
                success: false,
                message: "Validation Faield.",
                errors: validation.errors,
            })
        }

        const result = await  createAllocationRun(validation.data, req.user.id);

        return res.status(201).json({
            success: true,
            message: "Allocation run created successfully.",
            data: result,
        })
    } catch (error) {
        next(error);
    }
}


export async function getAllAllocationRunsController(req, res, next) {
  try {
    const allocationRuns = await getAllAllocationRuns();

    return res.status(200).json({
      success: true,
      message: "Allocation runs retrieved successfully.",
      data: allocationRuns,
    });
  } catch (error) {
    next(error);
  }
}


export async function getAllocationRunByIdController(req, res, next) {
  try {
    const { runId } = req.params;

    const allocationRun = await getAllocationRunById(runId);

    return res.status(200).json({
      success: true,
      message: "Allocation run retrieved successfully.",
      data: allocationRun,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Get all allocation runs for a selection period.
 * GET /api/allocation-runs/selection-period/:selectionPeriodId
 */
export async function getAllocationRunsBySelectionPeriodController(
  req,
  res,
  next,
) {
  try {
    const { selectionPeriodId } = req.params;

    const allocationRuns = await getAllocationRunsBySelectionPeriod(
      selectionPeriodId,
    );

    return res.status(200).json({
      success: true,
      message: "Allocation runs retrieved successfully.",
      data: allocationRuns,
    });
  } catch (error) {
    next(error);
  }
}

export async function executeAllocationRunController(req, res, next) {
  try {
    const { runId } = req.params;
    const result = await executeAllocationRun(runId);

    return res.status(200).json({
      success: true,
      message: "Allocation run executed successfully.",
      data: result,
    })
  } catch (error) {
    next(error);
  }
}