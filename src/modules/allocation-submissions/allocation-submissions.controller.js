
import {
  submitAllocationRun,
  getAllocationSubmissions,
  getAllocationSubmissionById,
  reviewAllocationSubmission,
} from "./allocation-submissions.service.js";

import {
  validateSubmitAllocationRunInput,
  validateGetAllocationSubmissionsInput,
  validateGetAllocationSubmissionByIdInput,
  validateReviewAllocationSubmissionInput,
} from "./allocation-submissions.validation.js";

// Submit allocation run for review
export async function submitAllocationRunController(req, res, next) {
  try {
    const validation = validateSubmitAllocationRunInput({
      allocationRunId: req.params.allocationRunId,
      submittedBy: req.user.id,
      comment: req.body.comment ?? null,
    });

    if (!validation.valid) {
      return res.status(400).json({
        success: false,
        message: "Validation Failed.",
        errors: validation.errors,
      });
    }

    const result = await submitAllocationRun(
      validation.data.allocationRunId,
      validation.data.submittedBy,
      validation.data.comment,
      req.ip,
    );

    return res.status(201).json({
      success: true,
      message: "Allocation run submitted for review successfully.",
      data: result,
    });
  } catch (error) {
    next(error);
  }
}

// Get allocation submissions with pagination and filters
export async function getAllocationSubmissionsController(
  req,
  res,
  next,
) {
  try {
    const validation = validateGetAllocationSubmissionsInput({
      allocationRunId: req.params.allocationRunId,
      selectionPeriodId: req.query.selectionPeriodId,
      status: req.query.status,
      departmentId: req.query.departmentId,
      submittedBy: req.query.submittedBy,
      studentUniversityId: req.query.studentUniversityId,
      submissionNumber: req.query.submissionNumber,
      search: req.query.search,
      page: req.query.page,
      limit: req.query.limit,
      sortBy: req.query.sortBy,
      sortOrder: req.query.sortOrder,
    });

    if (!validation.valid) {
      return res.status(400).json({
        success: false,
        message: "Validation Failed.",
        errors: validation.errors,
      });
    }

    const result = await getAllocationSubmissions(
      validation.data,
    );

    return res.status(200).json({
      success: true,
      message: "Allocation submissions retrieved successfully.",
      data: result.submissions,
      pagination: result.pagination,
    });
  } catch (error) {
    next(error);
  }
}

// Get allocation submission by ID
export async function getAllocationSubmissionByIdController(
  req,
  res,
  next,
) {
  try {
    const validation = validateGetAllocationSubmissionByIdInput({
      submissionId: req.params.submissionId,
    });

    if (!validation.valid) {
      return res.status(400).json({
        success: false,
        message: "Validation Failed.",
        errors: validation.errors,
      });
    }

    const result = await getAllocationSubmissionById(
      validation.data.submissionId,
    );

    return res.status(200).json({
      success: true,
      message: "Allocation submission retrieved successfully.",
      data: result,
    });
  } catch (error) {
    next(error);
  }
}

// Review allocation submission
export async function reviewAllocationSubmissionController(
  req,
  res,
  next,
) {
  try {
    const validation = validateReviewAllocationSubmissionInput({
      submissionId: req.params.submissionId,
      reviewerId: req.user.id,
      decision: req.body.decision,
      comments: req.body.comments ?? null,
    });

    if (!validation.valid) {
      return res.status(400).json({
        success: false,
        message: "Validation Failed.",
        errors: validation.errors,
      });
    }

    const result = await reviewAllocationSubmission(
      validation.data.submissionId,
      validation.data.reviewerId,
      validation.data.decision,
      validation.data.comments,
      req.ip
    );

    return res.status(200).json({
      success: true,
      message: result.message,
      data: result,
    });
  } catch (error) {
    next(error);
  }
}
