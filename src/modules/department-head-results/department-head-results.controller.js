import {
  validateGetDepartmentHeadAllocationSummaryInput,
  validateGetDepartmentHeadResultsInput,
  validateGetDepartmentHeadStudentResultInput,
} from "./department-head-results.validation.js";

import {
  getDepartmentHeadResults,
  getDepartmentHeadStudentResult,
  getDepartmentHeadAllocationSummary,
} from "./department-head-results.service.js";

export async function getDepartmentHeadResultsController(req, res, next) {
  try {
    const validation = validateGetDepartmentHeadResultsInput({
      userId: req.user.id,
      page: req.query.page,
      limit: req.query.limit,
      search: req.query.search,
    });

    if (!validation.valid) {
      return res.status(400).json({
        success: false,
        message: "Validation Failed.",
        errors: validation.errors,
      });
    }

    const { userId, page, limit, search } = validation.data;

    const result = await getDepartmentHeadResults(userId, {
      page,
      limit,
      search,
    });

    return res.status(200).json({
      success: true,
      message:
        "Published department allocation results retrieved successfully.",
      data: result,
    });
  } catch (error) {
    next(error);
  }
}

export async function getDepartmentHeadStudentResultController(req, res, next) {
  try {
    const validation = validateGetDepartmentHeadStudentResultInput({
      userId: req.user.id,
      studentId: req.params.studentId,
    });

    if (!validation.valid) {
      return res.status(400).json({
        success: false,
        message: "Validation Failed.",
        errors: validation.errors,
      });
    }

    const { userId, studentId } = validation.data;

    const result = await getDepartmentHeadStudentResult(userId, studentId);

    return res.status(200).json({
      success: true,
      message: "Published student allocation result retrieved successfully.",
      data: result,
    });
  } catch (error) {
    next(error);
  }
}

export async function getDepartmentHeadAllocationSummaryController(
  req,
  res,
  next,
) {
  try {
    const validation = validateGetDepartmentHeadAllocationSummaryInput({
      userId: req.user.id,
    });

    if (!validation.valid) {
      return res.status(400).json({
        success: false,
        message: "Validation Failed.",
        errors: validation.errors,
      });
    }

    const result = await getDepartmentHeadAllocationSummary(
      validation.data.userId,
    );

    return res.status(200).json({
      success: true,
      message:
        "Published department allocation summary retrieved successfully.",
      data: result,
    });
  } catch (error) {
    next(error);
  }
}
