
 // 1. Validate get allocation results
export function validateGetAllocationResultsInput({
  allocationRunId,
}) {
  const errors = [];

  if (!allocationRunId || typeof allocationRunId !== "string") {
    errors.push("A valid allocation run ID is required.");
  }

  if (errors.length > 0) {
    return {
      valid: false,
      errors,
      message: "Get allocation results validation failed.",
    };
  }

  return {
    valid: true,
    data: {
      allocationRunId,
    },
  };
}

// 2. Validate get allocated students
export function validateGetAllocatedStudentsInput({
  allocationRunId,
}) {
  const errors = [];

  if (!allocationRunId || typeof allocationRunId !== "string") {
    errors.push("A valid allocation run ID is required.");
  }

  if (errors.length > 0) {
    return {
      valid: false,
      errors,
      message: "Get allocated students validation failed.",
    };
  }

  return {
    valid: true,
    data: {
      allocationRunId,
    },
  };
}

// 3. Validate get unallocated students
export function validateGetUnallocatedStudentsInput({
  allocationRunId,
}) {
  const errors = [];

  if (!allocationRunId || typeof allocationRunId !== "string") {
    errors.push("A valid allocation run ID is required.");
  }

  if (errors.length > 0) {
    return {
      valid: false,
      errors,
      message: "Get unallocated students validation failed.",
    };
  }

  return {
    valid: true,
    data: {
      allocationRunId,
    },
  };
}

// 4. Validate get department allocated students
export function validateGetDepartmentAllocatedStudentsInput({
  allocationRunId,
  departmentId,
}) {
  const errors = [];

  if (!allocationRunId || typeof allocationRunId !== "string") {
    errors.push("A valid allocation run ID is required.");
  }

  if (!departmentId || typeof departmentId !== "string") {
    errors.push("A valid department ID is required.");
  }

  if (errors.length > 0) {
    return {
      valid: false,
      errors,
      message:
        "Get department allocated students validation failed.",
    };
  }

  return {
    valid: true,
    data: {
      allocationRunId,
      departmentId,
    },
  };
}

// 5. Validate get allocation department summary
export function validateGetAllocationDepartmentSummaryInput({
  allocationRunId,
}) {
  const errors = [];

  if (!allocationRunId || typeof allocationRunId !== "string") {
    errors.push("A valid allocation run ID is required.");
  }

  if (errors.length > 0) {
    return {
      valid: false,
      errors,
      message: "Get allocation department summary validation failed.",
    };
  }

  return {
    valid: true,
    data: {
      allocationRunId,
    },
  };
}

// 6. Validate get allocation result by student
export function validateGetAllocationResultByStudentInput({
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
      message: "Get allocation result by student validation failed.",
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
