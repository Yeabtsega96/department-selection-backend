
import {
  getAllocationResults,
  getAllocatedStudents,
  getUnallocatedStudents,
  getDepartmentAllocatedStudents,
  getAllocationDepartmentSummary,
  getAllocationResultByStudent,
} from "./allocation-results.service.js";

import {
  validateGetAllocationResultsInput,
  validateGetAllocatedStudentsInput,
  validateGetUnallocatedStudentsInput,
  validateGetDepartmentAllocatedStudentsInput,
  validateGetAllocationDepartmentSummaryInput,
  validateGetAllocationResultByStudentInput,
} from "./allocation-results.validation.js";

// 1. Get all allocation results
export async function getAllocationResultsController(req, res, next) {
  try {
    const validation = validateGetAllocationResultsInput({
      allocationRunId: req.params.allocationRunId,
    });

    if (!validation.valid) {
      return res.status(400).json({
        success: false,
        message: "Validation Failed.",
        errors: validation.errors
      });
    }

    const result = await getAllocationResults(
      validation.data.allocationRunId,
    );

    return res.status(200).json({
      success: true,
      message: "Allocation results retrieved successfully.",
      data: result,
    });
  } catch (error) {
    next(error);
  }
}

// 2. Get allocated students
export async function getAllocatedStudentsController(req, res, next) {
  try {
    const validation = validateGetAllocatedStudentsInput({
      allocationRunId: req.params.allocationRunId,
    });

    if (!validation.valid) {
      return res.status(400).json({
        success: false,
        message: "Validation Failed.",
        errors: validation.errors
      });
    }

    const result = await getAllocatedStudents(
      validation.data.allocationRunId,
    );

    return res.status(200).json({
      success: true,
      message: "Allocated students retrieved successfully.",
      data: result,
    });
  } catch (error) {
    next(error);
  }
}

// 3. Get unallocated students
export async function getUnallocatedStudentsController(
  req,
  res,
  next,
) {
  try {
    const validation = validateGetUnallocatedStudentsInput({
      allocationRunId: req.params.allocationRunId,
    });

    if (!validation.valid) {
      return res.status(400).json({
        success: false,
        message: "Validation Failed.",
        errors: validation.errors
      });
    }

    const result = await getUnallocatedStudents(
      validation.data.allocationRunId,
    );

    return res.status(200).json({
      success: true,
      message: "Unallocated students retrieved successfully.",
      data: result,
    });
  } catch (error) {
    next(error);
  }
}

// 4. Get students allocated to a department
export async function getDepartmentAllocatedStudentsController(
  req,
  res,
  next,
) {
  try {
    const validation = validateGetDepartmentAllocatedStudentsInput({
      allocationRunId: req.params.allocationRunId,
      departmentId: req.params.departmentId,
    });

    if (!validation.valid) {
      return res.status(400).json({
        success: false,
        message: "Validation Failed.",
        errors: validation.errors
      });
    }

    const result = await getDepartmentAllocatedStudents(
      validation.data.allocationRunId,
      validation.data.departmentId,
    );

    return res.status(200).json({
      success: true,
      message: "Department allocated students retrieved successfully.",
      data: result,
    });
  } catch (error) {
    next(error);
  }
}

// 5. Get allocation department summary
export async function getAllocationDepartmentSummaryController(
  req,
  res,
  next,
) {
  try {
    const validation = validateGetAllocationDepartmentSummaryInput({
      allocationRunId: req.params.allocationRunId,
    });

    if (!validation.valid) {
      return res.status(400).json({
        success: false,
        message: "Validation Failed.",
        errors: validation.errors
      });
    }

    const result = await getAllocationDepartmentSummary(
      validation.data.allocationRunId,
    );

    return res.status(200).json({
      success: true,
      message: "Allocation department summary retrieved successfully.",
      data: result,
    });
  } catch (error) {
    next(error);
  }
}

// 6. Get a student's allocation result
export async function getAllocationResultByStudentController(
  req,
  res,
  next,
) {
  try {
    const validation = validateGetAllocationResultByStudentInput({
      allocationRunId: req.params.allocationRunId,
      studentId: req.params.studentId,
    });

    if (!validation.valid) {
      return res.status(400).json({
        success: false,
        message: "Validation Failed.",
        errors: validation.errors
      });
    }

    const result = await getAllocationResultByStudent(
      validation.data.allocationRunId,
      validation.data.studentId,
    );

    return res.status(200).json({
      success: true,
      message: "Student allocation result retrieved successfully.",
      data: result,
    });
  } catch (error) {
    next(error);
  }
}
