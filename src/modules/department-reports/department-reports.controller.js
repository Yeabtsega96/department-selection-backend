
import {
  validateDepartmentReportParams,
  validateDepartmentReportQuery,
} from "./department-reports.validation.js";

import {
  getDepartmentReportSummary,
  getDepartmentAllocationReport,
  getDepartmentCapacityReport,
  getDepartmentDetailReport,
} from "./department-reports.service.js";

// Validate route parameters
function validateReportParams(req, res) {
  const validation = validateDepartmentReportParams(req.params);

  if (!validation.valid) {
    res.status(400).json({
      success: false,
      message: "Validation Failed.",
      errors: validation.errors,
    });

    return null;
  }

  return validation.data;
}

// Department summary
export async function getDepartmentReportSummaryController(
  req,
  res,
  next,
) {
  try {
    const report = await getDepartmentReportSummary();

    return res.status(200).json({
      success: true,
      message: "Department summary report retrieved successfully.",
      data: report,
    });
  } catch (error) {
    next(error);
  }
}

// Department allocation report
export async function getDepartmentAllocationReportController(
  req,
  res,
  next,
) {
  const params = validateReportParams(req, res);
  if (!params) return;

  try {
    const report = await getDepartmentAllocationReport(
      params.selectionPeriodId,
    );

    return res.status(200).json({
      success: true,
      message: "Department allocation report retrieved successfully.",
      data: report,
    });
  } catch (error) {
    next(error);
  }
}

// Department capacity report
export async function getDepartmentCapacityReportController(
  req,
  res,
  next,
) {
  const params = validateReportParams(req, res);
  if (!params) return;

  try {
    const report = await getDepartmentCapacityReport(
      params.selectionPeriodId,
    );

    return res.status(200).json({
      success: true,
      message: "Department capacity report retrieved successfully.",
      data: report,
    });
  } catch (error) {
    next(error);
  }
}

// Individual department detail report
export async function getDepartmentDetailReportController(
  req,
  res,
  next,
) {
  const params = validateReportParams(req, res);
  if (!params) return;

  const queryValidation = validateDepartmentReportQuery(req.query);

  if (!queryValidation.valid) {
    return res.status(400).json({
      success: false,
      message: "Validation Failed.",
      errors: queryValidation.errors,
    });
  }

  try {
    const report = await getDepartmentDetailReport(
      params.departmentId,
      queryValidation.data.selectionPeriodId,
    );

    return res.status(200).json({
      success: true,
      message: "Department detail report retrieved successfully.",
      data: report,
    });
  } catch (error) {
    next(error);
  }
}
