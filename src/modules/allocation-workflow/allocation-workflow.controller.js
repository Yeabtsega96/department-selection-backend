import { validateAllocationWorkflowPeriod } from "./allocation-workflow.validation.js";

import {
  getAllocationWorkflowOverview,
  getAllocationWorkflowByPeriod,
  getAllocationWorkflowPendingActions,
  getAllocationWorkflowStatistics,
} from "./allocation-workflow.service.js";

// ADMIN, COORDINATOR, SCIENTIFIC_DIRECTOR: Get overall workflow overview
export async function getAllocationWorkflowOverviewController(req, res, next) {
  try {
    const overview = await getAllocationWorkflowOverview();

    return res.status(200).json({
      success: true,
      message: "Allocation workflow overview retrieved successfully.",
      data: overview,
    });
  } catch (error) {
    next(error);
  }
}

// ADMIN, COORDINATOR, SCIENTIFIC_DIRECTOR: Get workflow details by selection period
export async function getAllocationWorkflowByPeriodController(req, res, next) {
  const validation = validateAllocationWorkflowPeriod(req.params);

  if (!validation.valid) {
    return res.status(400).json({
      success: false,
      message: "Validation Failed.",
      errors: validation.errors,
    });
  }

  try {
    const workflow = await getAllocationWorkflowByPeriod(
      validation.data.selectionPeriodId,
    );

    return res.status(200).json({
      success: true,
      message: "Allocation workflow details retrieved successfully.",
      data: workflow,
    });
  } catch (error) {
    next(error);
  }
}

// ADMIN, COORDINATOR, SCIENTIFIC_DIRECTOR: Get pending workflow actions
export async function getAllocationWorkflowPendingActionsController(
  req,
  res,
  next,
) {
  try {
    const actions = await getAllocationWorkflowPendingActions();

    return res.status(200).json({
      success: true,
      message: "Allocation workflow pending actions retrieved successfully.",
      data: actions,
    });
  } catch (error) {
    next(error);
  }
}

// ADMIN, COORDINATOR, SCIENTIFIC_DIRECTOR: Get allocation statistics by period
export async function getAllocationWorkflowStatisticsController(req, res, next) {
  const validation = validateAllocationWorkflowPeriod(req.params);

  if (!validation.valid) {
    return res.status(400).json({
      success: false,
      message: "Validation Failed.",
      errors: validation.errors,
    });
  }

  try {
    const statistics = await getAllocationWorkflowStatistics(
      validation.data.selectionPeriodId,
    );

    return res.status(200).json({
      success: true,
      message: "Allocation workflow statistics retrieved successfully.",
      data: statistics,
    });
  } catch (error) {
    next(error);
  }
}