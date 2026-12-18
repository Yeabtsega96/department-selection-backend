
export function validateGetMySchoolPublishedAllocationsInput({
  deanUserId,
}) {
  const errors = [];

  if (!deanUserId || typeof deanUserId !== "string") {
    errors.push("A valid Dean user ID is required.");
  }

  if (errors.length > 0) {
    return {
      valid: false,
      errors,
      message: "Invalid school published allocations request.",
    };
  }

  return {
    valid: true,
    data: {
      deanUserId,
    },
  };
}

export function validateGetMySchoolAllocationSummaryInput({
  deanUserId,
}) {
  const errors = [];

  if (!deanUserId || typeof deanUserId !== "string") {
    errors.push("A valid Dean user ID is required.");
  }

  if (errors.length > 0) {
    return {
      valid: false,
      errors,
      message: "Invalid school allocation summary request.",
    };
  }

  return {
    valid: true,
    data: {
      deanUserId,
    },
  };
}

export function validateGetMySchoolDepartmentResultsInput({
  deanUserId,
  departmentId,
}) {
  const errors = [];

  if (!deanUserId || typeof deanUserId !== "string") {
    errors.push("A valid Dean user ID is required.");
  }

  if (!departmentId || typeof departmentId !== "string") {
    errors.push("A valid department ID is required.");
  }

  if (errors.length > 0) {
    return {
      valid: false,
      errors,
      message: "Invalid school department results request.",
    };
  }

  return {
    valid: true,
    data: {
      deanUserId,
      departmentId,
    },
  };
}
