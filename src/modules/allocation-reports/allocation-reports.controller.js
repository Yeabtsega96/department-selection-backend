import { validateAllocationReportParams } from "./allocation-reports.validation.js";

import {
  getAllocationReportSummary,
  getAllocationReportBySchool,
  getAllocationReportByDepartment,
  getAllocationReportByGender,
  getAllocationReportByDisability,
  getAllocationReportByGpaRange,
  getAllocationReportByStatus,
} from "./allocation-reports.service.js";

// Shared validation helper
function validateReportRequest(req, res) {
  const validation = validateAllocationReportParams(req.params);

  if (!validation.valid) {
    res.status(400).json({
      success: false,
      message: "Validation Failed.",
      errors: validation.errors,
    });

    return null;
  }

  return validation.data.selectionPeriodId;
}

// ADMIN, COORDINATOR, SCIENTIFIC_DIRECTOR, DEAN, DEPARTMENT_HEAD
// Get allocation summary report
export async function getAllocationReportSummaryController(req, res, next) {
  const selectionPeriodId = validateReportRequest(req, res);

  if (!selectionPeriodId) return;

  try {
    const report = await getAllocationReportSummary(selectionPeriodId);

    return res.status(200).json({
      success: true,
      message: "Allocation summary report retrieved successfully.",
      data: report,
    });
  } catch (error) {
    next(error);
  }
}

// Get allocation report by school
export async function getAllocationReportBySchoolController(req, res, next) {
  const selectionPeriodId = validateReportRequest(req, res);

  if (!selectionPeriodId) return;

  try {
    const report = await getAllocationReportBySchool(selectionPeriodId);

    return res.status(200).json({
      success: true,
      message: "Allocation report by school retrieved successfully.",
      data: report,
    });
  } catch (error) {
    next(error);
  }
}

// Get allocation report by department
export async function getAllocationReportByDepartmentController(
  req,
  res,
  next,
) {
  const selectionPeriodId = validateReportRequest(req, res);

  if (!selectionPeriodId) return;

  try {
    const report = await getAllocationReportByDepartment(selectionPeriodId);

    return res.status(200).json({
      success: true,
      message: "Allocation report by department retrieved successfully.",
      data: report,
    });
  } catch (error) {
    next(error);
  }
}

// Get allocation report by gender
export async function getAllocationReportByGenderController(req, res, next) {
  const selectionPeriodId = validateReportRequest(req, res);

  if (!selectionPeriodId) return;

  try {
    const report = await getAllocationReportByGender(selectionPeriodId);

    return res.status(200).json({
      success: true,
      message: "Allocation report by gender retrieved successfully.",
      data: report,
    });
  } catch (error) {
    next(error);
  }
}

// Get allocation report by disability
export async function getAllocationReportByDisabilityController(
  req,
  res,
  next,
) {
  const selectionPeriodId = validateReportRequest(req, res);

  if (!selectionPeriodId) return;

  try {
    const report = await getAllocationReportByDisability(selectionPeriodId);

    return res.status(200).json({
      success: true,
      message: "Allocation report by disability retrieved successfully.",
      data: report,
    });
  } catch (error) {
    next(error);
  }
}

// Get allocation report by GPA range
export async function getAllocationReportByGpaRangeController(
  req,
  res,
  next,
) {
  const selectionPeriodId = validateReportRequest(req, res);

  if (!selectionPeriodId) return;

  try {
    const report = await getAllocationReportByGpaRange(selectionPeriodId);

    return res.status(200).json({
      success: true,
      message: "Allocation report by GPA range retrieved successfully.",
      data: report,
    });
  } catch (error) {
    next(error);
  }
}

// Get allocation report by allocation status
export async function getAllocationReportByStatusController(req, res, next) {
  const selectionPeriodId = validateReportRequest(req, res);

  if (!selectionPeriodId) return;

  try {
    const report = await getAllocationReportByStatus(selectionPeriodId);

    return res.status(200).json({
      success: true,
      message: "Allocation report by status retrieved successfully.",
      data: report,
    });
  } catch (error) {
    next(error);
  }
}