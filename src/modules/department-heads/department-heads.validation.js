const ALLOWED_ASSIGNMENT_TYPES = ["PRIMARY", "ACTING"];

export function validateCreateDepartmentHeadAssignment(body) {
  const errors = [];

  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return {
      valid: false,
      errors: ["Request body must be an object."],
    };
  }

  const { departmentId, userId, assignmentType, startDate, endDate } = body;

  // Validate departmentId
  if (typeof departmentId !== "string" || !departmentId.trim()) {
    errors.push("Department ID is required.");
  }

  // Validate userId
  if (typeof userId !== "string" || !userId.trim()) {
    errors.push("User ID is required.");
  }

  // Validate assignmentType
  if (!ALLOWED_ASSIGNMENT_TYPES.includes(assignmentType)) {
    errors.push(
      `Assignment type must be one of: ${ALLOWED_ASSIGNMENT_TYPES.join(", ")}.`,
    );
  }

  // Validate startDate
  let normalizedStartDate;

  if (!startDate) {
    errors.push("Start date is required.");
  } else {
    normalizedStartDate = new Date(startDate);

    if (Number.isNaN(normalizedStartDate.getTime())) {
      errors.push("Start date must be a valid date.");
    }
  }

  // Validate endDate
  let normalizedEndDate;

  if (endDate !== undefined && endDate !== null && endDate !== "") {
    normalizedEndDate = new Date(endDate);

    if (Number.isNaN(normalizedEndDate.getTime())) {
      errors.push("End date must be a valid date.");
    } else if (
      normalizedStartDate &&
      !Number.isNaN(normalizedStartDate.getTime()) &&
      normalizedEndDate <= normalizedStartDate
    ) {
      errors.push("End date must be after the start date.");
    }
  }

  if (errors.length > 0) {
    return { valid: false, errors };
  }

  return {
    valid: true,
    data: {
      departmentId: departmentId.trim(),
      userId: userId.trim(),
      assignmentType,
      startDate: normalizedStartDate,
      ...(normalizedEndDate && { endDate: normalizedEndDate }),
    },
  };
}

// Validate Department Head list query parameters
export function validateGetDepartmentHeads(query) {
  const errors = [];

  const { page = "1", limit = "10", isActive } = query ?? {};

  // Validate page
  const pageNumber = Number(page);

  if (!Number.isInteger(pageNumber) || pageNumber < 1) {
    errors.push("Page must be a positive integer.");
  }

  // Validate limit
  const limitNumber = Number(limit);

  if (
    !Number.isInteger(limitNumber) ||
    limitNumber < 1 ||
    limitNumber > 100
  ) {
    errors.push("Limit must be an integer between 1 and 100.");
  }

  // Validate isActive
  let normalizedIsActive;

  if (isActive !== undefined && isActive !== "") {
    if (isActive === true || String(isActive).toLowerCase() === "true") {
      normalizedIsActive = true;
    } else if (
      isActive === false ||
      String(isActive).toLowerCase() === "false"
    ) {
      normalizedIsActive = false;
    } else {
      errors.push("isActive must be true or false.");
    }
  }

  if (errors.length > 0) {
    return { valid: false, errors };
  }

  return {
    valid: true,
    data: {
      page: pageNumber,
      limit: limitNumber,
      ...(normalizedIsActive !== undefined && {
        isActive: normalizedIsActive,
      }),
    },
  };
}