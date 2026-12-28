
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

// 1. Validate get department head results
export function validateGetDepartmentHeadResultsInput({
  userId,
  page,
  limit,
  search,
}) {
  const errors = [];

  if (!userId || typeof userId !== "string") {
    errors.push("A valid authenticated user ID is required.");
  }

  const pagination = validatePagination(page, limit);
  errors.push(...pagination.errors);

  if (search !== undefined && typeof search !== "string") {
    errors.push("Search must be a string.");
  }

  if (errors.length > 0) {
    return {
      valid: false,
      errors,
      message: "Get department head results validation failed.",
    };
  }

  return {
    valid: true,
    data: {
      userId,
      ...pagination.data,
      search: search?.trim(),
    },
  };
}

// 2. Validate get department head student result
export function validateGetDepartmentHeadStudentResultInput({
  userId,
  studentId,
}) {
  const errors = [];

  if (!userId || typeof userId !== "string") {
    errors.push("A valid authenticated user ID is required.");
  }

  if (!studentId || typeof studentId !== "string" || !studentId.trim()) {
    errors.push("A valid student ID is required.");
  }

  if (errors.length > 0) {
    return {
      valid: false,
      errors,
      message:
        "Get department head student result validation failed.",
    };
  }

  return {
    valid: true,
    data: {
      userId,
      studentId: studentId.trim(),
    },
  };
}

// 3. Validate get department head allocation summary
export function validateGetDepartmentHeadAllocationSummaryInput({
  userId,
}) {
  const errors = [];

  if (!userId || typeof userId !== "string") {
    errors.push("A valid authenticated user ID is required.");
  }

  if (errors.length > 0) {
    return {
      valid: false,
      errors,
      message:
        "Get department head allocation summary validation failed.",
    };
  }

  return {
    valid: true,
    data: {
      userId,
    },
  };
}
