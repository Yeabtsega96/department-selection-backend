import {
  validateCreateLatePreferenceRequest,
  validateGetLatePreferenceRequests,
  validateGetPreferenceHistory,
  validateGetPreferences,
  validateReviewLatePreferenceRequest,
  validateSubmitPreferences,
  validateUpdatePreferences,
} from "./student-preferences.validation.js";

import {
  submitPreferences,
  updatePreferences,
  getStudentPreferences,
  getPreferenceHistory,
  createLatePreferenceRequest,
  reviewLatePreferenceRequest,
  getLatePreferenceRequests,
  getDepartmentsForSelectionPeriod,
  getAllStudentPreferences,
  getStudentPreferencesDetail,
} from "./student-preferences.service.js";
import prisma from "../../config/prisma.js";

function createError(message, statusCode = 400) {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
}

async function getStudentProfileId(userId) {
  const student = await prisma.studentProfile.findUnique({
    where: { userId },
    select: { id: true },
  });

  if (!student) {
    throw createError(
      "Student profile not found for the authenticated user.",
      404,
    );
  }

  return student.id;
}

function sendSuccess(res, message, data, statusCode = 200) {
  return res.status(statusCode).json({
    success: true,
    message,
    data,
  });
}

export async function submitPreferencesController(req, res, next) {
  try {
    const validation = validateSubmitPreferences(req.body);
    if (!validation.valid) {
      throw createError(validation.errors, 400);
    }

    const studentId = await getStudentProfileId(req.user.id);
    const { selectionPeriodId, preferences } = validation.data;

    const result = await submitPreferences({
      studentId,
      selectionPeriodId,
      preferences,
      submittedBy: req.user.id,
      ipAddress: req.ip,
    });

    return sendSuccess(
      res,
      "Department preferences submitted successfully.",
      result,
      201,
    );
  } catch (error) {
    next(error);
  }
}

export async function updatePreferencesController(req, res, next) {
  try {
    const validation = validateUpdatePreferences(req.body);
    if (!validation.valid) {
      throw createError(validation.errors, 400);
    }

    const studentId = await getStudentProfileId(req.user.id);
    const { selectionPeriodId, preferences, reason } = validation.data;

    const result = await updatePreferences({
      studentId,
      selectionPeriodId,
      preferences,
      changedBy: req.user.id,
      reason,
      ipAddress: req.ip,
    });

    return sendSuccess(
      res,
      "Department preferences updated successfully.",
      result,
    );
  } catch (error) {
    next(error);
  }
}

export async function getAllStudentPreferencesController(req, res, next) {
  try {
    const result = await getAllStudentPreferences({
      selectionPeriodId: req.query.selectionPeriodId,
      studentUniversityId: req.query.studentUniversityId,
      departmentId: req.query.departmentId,
      page: Number(req.query.page) || 1,
      limit: Number(req.query.limit) || 10,
    });

    return res.status(200).json({
      success: true,
      message: "Student preferences retrieved successfully.",
      ...result,
    });
  } catch (error) {
    next(error);
  }
}


export async function getStudentPreferencesDetailController(
  req,
  res,
  next
) {
  try {
    const result = await getStudentPreferencesDetail({
      studentId: req.params.studentId,
      selectionPeriodId: req.params.selectionPeriodId,
    });

    return res.status(200).json({
      success: true,
      message: "Student preferences detail retrieved successfully.",
      data: result,
    });
  } catch (error) {
    next(error);
  }
}


export async function getMyPreferencesController(req, res, next) {
  try {
    const validation = validateGetPreferences(req.query);

    if (!validation.valid) {
      throw createError("Validation Failed.", 400);
    }

    const studentId = await getStudentProfileId(req.user.id);
    const { selectionPeriodId } = validation.data;

    const result = await getStudentPreferences({
      studentId,
      selectionPeriodId,
    });

    return sendSuccess(
      res,
      "Student preferences retrieved successfully.",
      result,
    );
  } catch (error) {
    next(error);
  }
}

export async function getMyPreferenceHistoryController(req, res, next) {
  try {
    const validation = validateGetPreferenceHistory(req.query);
    if (!validation.valid) {
      throw createError(validation.errors, 400);
    }

    const studentId = await getStudentProfileId(req.user.id);
    const { selectionPeriodId, page, limit } = validation.data;

    const result = await getPreferenceHistory({
      studentId,
      selectionPeriodId,
      page,
      limit,
    });

    return sendSuccess(
      res,
      "Preference history retrieved successfully.",
      result,
    );
  } catch (error) {
    next(error);
  }
}

export async function createLatePreferenceRequestController(req, res, next) {
  try {
    const validation = validateCreateLatePreferenceRequest(req.body);
    if (!validation.valid) {
      throw createError(validation.errors, 400);
    }

    const studentId = await getStudentProfileId(req.user.id);
    const { selectionPeriodId, reason } = validation.data;

    const result = await createLatePreferenceRequest({
      studentId,
      selectionPeriodId,
      reason,
      recordedBy: req.user.id,
      ipAddress: req.ip,
    });

    return sendSuccess(
      res,
      "Late preference request submitted successfully.",
      result,
      201,
    );
  } catch (error) {
    next(error);
  }
}

export async function reviewLatePreferenceRequestController(req, res, next) {
  try {
    const validation = validateReviewLatePreferenceRequest(req.body);
    if (!validation.valid) {
      throw createError(validation.errors);
    }

    const { status, reviewComment } = validation.data;
    const { requestId } = req.params;

    if (!requestId) {
      const error = new Error("Late preference request ID is required.");
      error.statusCode = 400;
      throw error;
    }

    const result = await reviewLatePreferenceRequest({
        requestId,
        status,
        reviewComment,
        reviewedBy: req.user.id,
        ipAddress: req.ip,
    });

    return sendSuccess(
        res,
        "Late preference request reviewed successfully.",
        result,
    )
  } catch (error) {
    next(error);
  }
}


export async function getLatePreferenceRequestsController(req, res, next) {
    try {
        const validation = validateGetLatePreferenceRequests(req.query);
        if(!validation.valid) {
            throw createError(validation.errors, 400);
        }

        const { status, page, limit } = validation.data;

        const result = await getLatePreferenceRequests({
            status,
            page,
            limit,
        });

        return sendSuccess(
            res,
            "Late preference requests retrieved successfully.",
            result,
        )
    } catch (error) {
        next(error);
    }
}


export async function getAvailableDepartmentsController(req, res, next) {
    try {
        const { selectionPeriodId } = req.params;

        if(!selectionPeriodId) {
            throw createError("Selection period ID is required.", 400);
        }

        const result = await getDepartmentsForSelectionPeriod(selectionPeriodId);

        return sendSuccess(
            res,
            "Available departments retrieved successfully.",
            result,
        )
    } catch (error) {
        next(error);
    }
}