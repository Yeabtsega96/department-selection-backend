
/**
 * Validate input for finding allocation adjustment candidates.
 */
export function validateGetAllocationAdjustmentCandidatesInput({
  allocationRunId,
  departmentId = null,
  status = null,
  search = null,
}) {
  const errors = [];

  if (!allocationRunId || typeof allocationRunId !== "string") {
    errors.push("A valid allocation run ID is required.");
  }

  if (departmentId !== null && typeof departmentId !== "string") {
    errors.push("Department ID must be a valid string.");
  }

  if (
    status !== null &&
    !["ALLOCATED", "UNALLOCATED"].includes(status)
  ) {
    errors.push("Status must be ALLOCATED or UNALLOCATED.");
  }

  if (search !== null && typeof search !== "string") {
    errors.push("Search must be a valid string.");
  }

  if (errors.length > 0) {
    return {
      valid: false,
      errors,
      message: "Invalid allocation adjustment candidate search input.",
    };
  }

  return {
    valid: true,
    data: {
      allocationRunId,
      departmentId,
      status,
      search: search?.trim() || null,
    },
  };
}

/**
 * Validate input for viewing a student's allocation adjustment details.
 */
export function validateGetAllocationAdjustmentDetailsInput({
  allocationRunId,
  studentId,
}) {
  const errors = [];

  if (!allocationRunId || typeof allocationRunId !== "string") {
    errors.push("A valid allocation run ID is required.");
  }

  if (!studentId || typeof studentId !== "string") {
    errors.push("A valid student ID is required.");
  }

  if (errors.length > 0) {
    return {
      valid: false,
      errors,
      message: "Invalid allocation adjustment details input.",
    };
  }

  return {
    valid: true,
    data: {
      allocationRunId,
      studentId,
    },
  };
}

/**
 * Validate input for adjusting an already allocated student.
 */
export function validateAdjustStudentAllocationInput({
  allocationRunId,
  studentId,
  newDepartmentId,
  reason,
}) {
  const errors = [];

  if (!allocationRunId || typeof allocationRunId !== "string") {
    errors.push("A valid allocation run ID is required.");
  }

  if (!studentId || typeof studentId !== "string") {
    errors.push("A valid student ID is required.");
  }

  if (!newDepartmentId || typeof newDepartmentId !== "string") {
    errors.push("A valid new department ID is required.");
  }

  if (!reason || typeof reason !== "string" || !reason.trim()) {
    errors.push("An adjustment reason is required.");
  }

  if (reason && typeof reason === "string" && reason.trim().length > 2000) {
    errors.push("Adjustment reason cannot exceed 2000 characters.");
  }

  if (errors.length > 0) {
    return {
      valid: false,
      errors,
      message: "Invalid student allocation adjustment input.",
    };
  }

  return {
    valid: true,
    data: {
      allocationRunId,
      studentId,
      newDepartmentId,
      reason: reason.trim(),
    },
  };
}

/**
 * Validate input for assigning an unallocated student.
 */
export function validateReallocateStudentInput({
  allocationRunId,
  studentId,
  departmentId,
  reason,
}) {
  const errors = [];

  if (!allocationRunId || typeof allocationRunId !== "string") {
    errors.push("A valid allocation run ID is required.");
  }

  if (!studentId || typeof studentId !== "string") {
    errors.push("A valid student ID is required.");
  }

  if (!departmentId || typeof departmentId !== "string") {
    errors.push("A valid department ID is required.");
  }

  if (!reason || typeof reason !== "string" || !reason.trim()) {
    errors.push("A reallocation reason is required.");
  }

  if (reason && typeof reason === "string" && reason.trim().length > 2000) {
    errors.push("Reallocation reason cannot exceed 2000 characters.");
  }

  if (errors.length > 0) {
    return {
      valid: false,
      errors,
      message: "Invalid student reallocation input.",
    };
  }

  return {
    valid: true,
    data: {
      allocationRunId,
      studentId,
      departmentId,
      reason: reason.trim(),
    },
  };
}

/**
 * Validate input for removing an existing student allocation.
 */
export function validateUnallocateStudentInput({
  allocationRunId,
  studentId,
  reason,
}) {
  const errors = [];

  if (!allocationRunId || typeof allocationRunId !== "string") {
    errors.push("A valid allocation run ID is required.");
  }

  if (!studentId || typeof studentId !== "string") {
    errors.push("A valid student ID is required.");
  }

  if (!reason || typeof reason !== "string" || !reason.trim()) {
    errors.push("An unallocation reason is required.");
  }

  if (reason && typeof reason === "string" && reason.trim().length > 2000) {
    errors.push("Unallocation reason cannot exceed 2000 characters.");
  }

  if (errors.length > 0) {
    return {
      valid: false,
      errors,
      message: "Invalid student unallocation input.",
    };
  }

  return {
    valid: true,
    data: {
      allocationRunId,
      studentId,
      reason: reason.trim(),
    },
  };
}

/**
 * Validate input for retrieving all allocation adjustment history.
 */
export function validateGetAllocationAdjustmentHistoryInput({
  allocationRunId = null,
  studentId = null,
  departmentId = null,
  adjustedBy = null,
}) {
  const errors = [];

  if (allocationRunId !== null && typeof allocationRunId !== "string") {
    errors.push("Allocation run ID must be a valid string.");
  }

  if (studentId !== null && typeof studentId !== "string") {
    errors.push("Student ID must be a valid string.");
  }

  if (departmentId !== null && typeof departmentId !== "string") {
    errors.push("Department ID must be a valid string.");
  }

  if (adjustedBy !== null && typeof adjustedBy !== "string") {
    errors.push("Adjuster ID must be a valid string.");
  }

  if (errors.length > 0) {
    return {
      valid: false,
      errors,
      message: "Invalid allocation adjustment history input.",
    };
  }

  return {
    valid: true,
    data: {
      allocationRunId,
      studentId,
      departmentId,
      adjustedBy,
    },
  };
}

/**
 * Validate input for retrieving one student's adjustment history.
 */
export function validateGetStudentAllocationAdjustmentHistoryInput({
  allocationRunId = null,
  studentId,
}) {
  const errors = [];

  if (allocationRunId !== null && typeof allocationRunId !== "string") {
    errors.push("Allocation run ID must be a valid string.");
  }

  if (!studentId || typeof studentId !== "string") {
    errors.push("A valid student ID is required.");
  }

  if (errors.length > 0) {
    return {
      valid: false,
      errors,
      message: "Invalid student allocation adjustment history input.",
    };
  }

  return {
    valid: true,
    data: {
      allocationRunId,
      studentId,
    },
  };
}

/**
 * Validate input for retrieving a specific allocation adjustment.
 */
export function validateGetAllocationAdjustmentByIdInput({
  adjustmentId,
}) {
  const errors = [];

  if (!adjustmentId || typeof adjustmentId !== "string") {
    errors.push("A valid allocation adjustment ID is required.");
  }

  if (errors.length > 0) {
    return {
      valid: false,
      errors,
      message: "Invalid allocation adjustment ID.",
    };
  }

  return {
    valid: true,
    data: {
      adjustmentId,
    },
  };
}
