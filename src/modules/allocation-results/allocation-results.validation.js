
import { AllocationResultStatus } from "@prisma/client";

// Shared pagination validation
function validatePagination(page, limit) {
  const errors = [];

  const parsedPage = page === undefined ? 1 : Number(page);
  const parsedLimit = limit === undefined ? 20 : Number(limit);

  if (!Number.isInteger(parsedPage) || parsedPage < 1) {
    errors.push("Page must be a positive integer.");
  }

  if (
    !Number.isInteger(parsedLimit) ||
    parsedLimit < 1 ||
    parsedLimit > 100
  ) {
    errors.push("Limit must be an integer between 1 and 100.");
  }

  return {
    valid: errors.length === 0,
    errors,
    data: {
      page: parsedPage,
      limit: parsedLimit,
    },
  };
}

// 1. Validate get allocation results
export function validateGetAllocationResultsInput({
  allocationRunId,
  page,
  limit,
  status,
  departmentId,
  search,
}) {
  const errors = [];

  if (!allocationRunId || typeof allocationRunId !== "string") {
    errors.push("A valid allocation run ID is required.");
  }

  const pagination = validatePagination(page, limit);
  errors.push(...pagination.errors);

  if (
    status &&
    !Object.values(AllocationResultStatus).includes(status)
  ) {
    errors.push("Invalid allocation result status.");
  }

  if (
    departmentId !== undefined &&
    (typeof departmentId !== "string" || !departmentId.trim())
  ) {
    errors.push("Department ID must be a valid non-empty string.");
  }

  if (search !== undefined && typeof search !== "string") {
    errors.push("Search must be a string.");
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
      ...pagination.data,
      status,
      departmentId: departmentId?.trim(),
      search: search?.trim(),
    },
  };
}

// 2. Validate get allocated students
export function validateGetAllocatedStudentsInput({
  allocationRunId,
  page,
  limit,
}) {
  const errors = [];

  if (!allocationRunId || typeof allocationRunId !== "string") {
    errors.push("A valid allocation run ID is required.");
  }

  const pagination = validatePagination(page, limit);
  errors.push(...pagination.errors);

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
      ...pagination.data,
    },
  };
}

// 3. Validate get unallocated students
export function validateGetUnallocatedStudentsInput({
  allocationRunId,
  page,
  limit,
}) {
  const errors = [];

  if (!allocationRunId || typeof allocationRunId !== "string") {
    errors.push("A valid allocation run ID is required.");
  }

  const pagination = validatePagination(page, limit);
  errors.push(...pagination.errors);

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
      ...pagination.data,
    },
  };
}

// 4. Validate get department allocated students
export function validateGetDepartmentAllocatedStudentsInput({
  allocationRunId,
  departmentId,
  page,
  limit,
}) {
  const errors = [];

  if (!allocationRunId || typeof allocationRunId !== "string") {
    errors.push("A valid allocation run ID is required.");
  }

  if (
    !departmentId ||
    typeof departmentId !== "string" ||
    !departmentId.trim()
  ) {
    errors.push("A valid department ID is required.");
  }

  const pagination = validatePagination(page, limit);
  errors.push(...pagination.errors);

  if (errors.length > 0) {
    return {
      valid: false,
      errors,
      message: "Get department allocated students validation failed.",
    };
  }

  return {
    valid: true,
    data: {
      allocationRunId,
      departmentId: departmentId.trim(),
      ...pagination.data,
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
