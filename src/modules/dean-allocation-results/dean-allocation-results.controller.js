
import {
  getMySchoolPublishedAllocations,
  getMySchoolAllocationSummary,
  getMySchoolDepartmentResults,
} from "./dean-allocation-results.service.js";

import {
  validateGetMySchoolPublishedAllocationsInput,
  validateGetMySchoolAllocationSummaryInput,
  validateGetMySchoolDepartmentResultsInput,
} from "./dean-allocation-results.validation.js";

// Get published allocation results for the Dean's school
export async function getMySchoolPublishedAllocationsController(
  req,
  res,
  next
) {
  try {
    const validation = validateGetMySchoolPublishedAllocationsInput({
      deanUserId: req.user.id,
    });

    if (!validation.valid) {
      return res.status(400).json({
        success: false,
        message: "Validation Failed.",
        errors: validation.errors,
      });
    }

    const data = await getMySchoolPublishedAllocations(
      validation.data.deanUserId
    );

    return res.status(200).json({
      success: true,
      message:
        "Published allocation results for your school retrieved successfully.",
      data,
    });
  } catch (error) {
    next(error);
  }
}

// Get published allocation summary for the Dean's school
export async function getMySchoolAllocationSummaryController(
  req,
  res,
  next
) {
  try {
    const validation = validateGetMySchoolAllocationSummaryInput({
      deanUserId: req.user.id,
    });

    if (!validation.valid) {
      return res.status(400).json({
        success: false,
        message: "Validation Failed.",
        errors: validation.errors,
      });
    }

    const data = await getMySchoolAllocationSummary(
      validation.data.deanUserId
    );

    return res.status(200).json({
      success: true,
      message:
        "Published allocation summary for your school retrieved successfully.",
      data,
    });
  } catch (error) {
    next(error);
  }
}

// Get published allocation results for a department in the Dean's school
export async function getMySchoolDepartmentResultsController(
  req,
  res,
  next
) {
  try {
    const validation = validateGetMySchoolDepartmentResultsInput({
      deanUserId: req.user.id,
      departmentId: req.params.departmentId,
    });

    if (!validation.valid) {
      return res.status(400).json({
        success: false,
        message: "Validation Failed.",
        errors: validation.errors,
      });
    }

    const data = await getMySchoolDepartmentResults(
      validation.data.deanUserId,
      validation.data.departmentId
    );

    return res.status(200).json({
      success: true,
      message:
        "Published department allocation results retrieved successfully.",
      data,
    });
  } catch (error) {
    next(error);
  }
}
