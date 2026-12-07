const ALLOWED_ASSIGNMENT_TYPES = ["PRIMARY", "ACTING"];

export function validateCreateSchoolDeanAssignment(body) {
  const errors = [];

  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return {
      valid: false,
      errors: ["Request body must be an object."],
    };
  }

  const { schoolId, userId, assignmentType, startDate, endDate } = body;

  if (typeof schoolId !== "string" || !schoolId.trim()) {
    errors.push("School ID is required.");
  }

  if (typeof userId !== "string" || !userId.trim()) {
    errors.push("User ID is required.");
  }

  if (!ALLOWED_ASSIGNMENT_TYPES.includes(assignmentType)) {
    errors.push(
      `Assignment type must be one of: ${ALLOWED_ASSIGNMENT_TYPES.join(", ")}.`
    );
  }

  let parsedStartDate = null;
  if (startDate === undefined || startDate === null || startDate === "") {
    errors.push("Start date is required.");
  } else {
    parsedStartDate = new Date(startDate);
    if (Number.isNaN(parsedStartDate.getTime())) {
      errors.push("Start date must be a valid date.");
    }
  }

  let parsedEndDate = null;
  if (endDate !== undefined && endDate !== null && endDate !== "") {
    parsedEndDate = new Date(endDate);
    if (Number.isNaN(parsedEndDate.getTime())) {
      errors.push("End date must be a valid date.");
    } else if (parsedStartDate && parsedEndDate < parsedStartDate) {
      errors.push("End date must be on or after the start date.");
    }
  }

  if (errors.length > 0) {
    return { valid: false, errors };
  }

  return {
    valid: true,
    data: {
      schoolId: schoolId.trim(),
      userId: userId.trim(),
      assignmentType,
      startDate: parsedStartDate,
      ...(parsedEndDate && { endDate: parsedEndDate }),
    },
  };
}

export function validateGetSchoolDeans(query) {
  const errors = [];
  const { page = "1", limit = "10", isActive } = query ?? {};

  const pageNumber = Number(page);
  if (!Number.isInteger(pageNumber) || pageNumber < 1) {
    errors.push("Page must be a positive integer.");
  }

  const limitNumber = Number(limit);
  if (
    !Number.isInteger(limitNumber) ||
    limitNumber < 1 ||
    limitNumber > 100
  ) {
    errors.push("Limit must be an integer between 1 and 100.");
  }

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