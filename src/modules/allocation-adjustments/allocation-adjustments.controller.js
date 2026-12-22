import {
  validateGetAllocationAdjustmentCandidatesInput,
  validateGetAllocationAdjustmentDetailsInput,
  validateAdjustStudentAllocationInput,
  validateReallocateStudentInput,
  validateUnallocateStudentInput,
  validateGetAllocationAdjustmentHistoryInput,
  validateGetStudentAllocationAdjustmentHistoryInput,
  validateGetAllocationAdjustmentByIdInput,
} from "./allocation-adjustments.validation.js";

import {
  getAllocationAdjustmentCandidates,
  getAllocationAdjustmentDetails,
  adjustStudentAllocation,
  reallocateStudent,
  unallocateStudent,
  getAllocationAdjustmentHistory,
  getStudentAllocationAdjustmentHistory,
  getAllocationAdjustmentById,
} from "./allocation-adjustments.service.js";
import { error } from "better-auth/api";

/**
 * Get allocation adjustment candidates.
 */
export async function getAllocationAdjustmentCandidatesController(
  req,
  res,
  next,
) {
  try {
    const validation = validateGetAllocationAdjustmentCandidatesInput({
      allocationRunId: req.params.allocationRunId,
      departmentId: req.query.departmentId || null,
      status: req.query.status || null,
      search: req.query.search || null,
    });

    if (!validation.valid) {
      return res.status(400).json({
        success: false,
        message: "Validation Failed.",
        error: validation.errors,
      });
    }

    const data = await getAllocationAdjustmentCandidates(
      validation.data.allocationRunId,
      validation.data.departmentId ?? null,
      validation.data.status ?? null,
      validation.data.search ?? null,
    );

    return res.status(200).json({
      success: true,
      message: "Allocation adjustment candidates retrieved successfully.",
      data,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Get allocation adjustment details for one student.
 */
export async function getAllocationAdjustmentDetailsController(req, res, next) {
  try {
    const validation = validateGetAllocationAdjustmentDetailsInput({
      allocationRunId: req.params.allocationRunId,
      studentId: req.params.studentId,
    });

    if (!validation.valid) {
      return res.status(400).json({
        success: false,
        message: "Validation Failed.",
        error: validation.errors,
      });
    }

    const data = await getAllocationAdjustmentDetails(
      validation.data.allocationRunId,
      validation.data.studentId,
    );

    return res.status(200).json({
      success: true,
      message: "Allocation adjustment details retrieved successfully.",
      data,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Adjust an allocated student's department.
 */
export async function adjustStudentAllocationController(req, res, next) {
  try {
    const validation = validateAdjustStudentAllocationInput({
      allocationRunId: req.params.allocationRunId,
      studentId: req.params.studentId,
      newDepartmentId: req.body.newDepartmentId,
      reason: req.body.reason,
    });

    if (!validation.valid) {
      return res.status(400).json({
        success: false,
        message: "Validation Failed.",
        error: validation.errors,
      });
    }

    const data = await adjustStudentAllocation(
      validation.data,
      req.user.id,
      req.ip
    );

    return res.status(200).json({
      success: true,
      message: "Student allocation adjusted successfully.",
      data,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Reallocate an unallocated student to a department.
 */
export async function reallocateStudentController(req, res, next) {
  try {
    const validation = validateReallocateStudentInput({
      allocationRunId: req.params.allocationRunId,
      studentId: req.params.studentId,
      departmentId: req.body.departmentId,
      reason: req.body.reason,
    });

    if (!validation.valid) {
      return res.status(400).json({
        success: false,
        message: "Validation Failed.",
        error: validation.errors,
      });
    }

    const data = await reallocateStudent(
      validation.data,
      req.user.id,
      req.ip
    );

    return res.status(200).json({
      success: true,
      message: "Student reallocated successfully.",
      data,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Remove a student's existing allocation.
 */
export async function unallocateStudentController(req, res, next) {
  try {
    const validation = validateUnallocateStudentInput({
      allocationRunId: req.params.allocationRunId,
      studentId: req.params.studentId,
      reason: req.body.reason,
    });

    if (!validation.valid) {
      return res.status(400).json({
        success: false,
        message: "Validation Failed.",
        error: validation.errors,
      });
    }

    const data = await unallocateStudent({
      ...validation.data,
      adjustedBy: req.user.id,
      ipAddress: req.ip,
    });

    return res.status(200).json({
      success: true,
      message: "Student unallocated successfully.",
      data,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Get allocation adjustment history.
 */
export async function getAllocationAdjustmentHistoryController(req, res, next) {
  try {
    const validation = validateGetAllocationAdjustmentHistoryInput({
      allocationRunId: req.query.allocationRunId || null,
      studentId: req.query.studentId || null,
      departmentId: req.query.departmentId || null,
      adjustedBy: req.query.adjustedBy || null,
    });

    if (!validation.valid) {
      return res.status(400).json({
        success: false,
        message: "Validation Failed.",
        error: validation.errors,
      });
    }

    const data = await getAllocationAdjustmentHistory(validation.data);

    return res.status(200).json({
      success: true,
      message: "Allocation adjustment history retrieved successfully.",
      data,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Get adjustment history for one student.
 */
export async function getStudentAllocationAdjustmentHistoryController(
  req,
  res,
  next,
) {
  try {
    const validation = validateGetStudentAllocationAdjustmentHistoryInput({
      allocationRunId: req.query.allocationRunId || null,
      studentId: req.params.studentId,
    });

    if (!validation.valid) {
      return res.status(400).json({
        success: false,
        message: "Validation Failed.",
        error: validation.errors,
      });
    }

    const data = await getStudentAllocationAdjustmentHistory(validation.data);

    return res.status(200).json({
      success: true,
      message: "Student allocation adjustment history retrieved successfully.",
      data,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Get a specific allocation adjustment by ID.
 */
export async function getAllocationAdjustmentByIdController(req, res, next) {
  try {
    const validation = validateGetAllocationAdjustmentByIdInput({
      adjustmentId: req.params.adjustmentId,
    });

    if (!validation.valid) {
      return res.status(400).json({
        success: false,
        message: "Validation Failed.",
        error: validation.errors,
      });
    }

    const data = await getAllocationAdjustmentById(validation.data.adjustmentId);

    return res.status(200).json({
      success: true,
      message: "Allocation adjustment retrieved successfully.",
      data,
    });
  } catch (error) {
    next(error);
  }
}
