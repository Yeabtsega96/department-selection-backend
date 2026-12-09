const MAX_PAGINATION_LIMIT = 100;

const ALLOWED_LATE_REQUEST_STATUSES = ["PENDING", "APPROVED", "REJECTED"];

/**
 * Validate student preference submission.
 *
 * Expected body:
 * {
 *   selectionPeriodId: "period_id",
 *   preferences: [
 *     "department_id_1",
 *     "department_id_2",
 *     "department_id_3"
 *   ]
 * }
 */
export function validateSubmitPreferences(body) {
  const errors = [];

  const { selectionPeriodId, preferences } = body ?? {};

  if (typeof selectionPeriodId !== "string" || !selectionPeriodId.trim()) {
    errors.push("Selection period ID is required.");
  }

  if (!Array.isArray(preferences)) {
    errors.push("Preferences must be an array.");
  } else {
    if (preferences.length === 0) {
      errors.push("At least one department preference is required.");
    }

    const normalizedIds = preferences.map((departmentId) =>
      typeof departmentId === "string" ? departmentId.trim() : departmentId,
    );

    const hasInvalidDepartmentId = normalizedIds.some(
      (departmentId) => typeof departmentId !== "string" || !departmentId,
    );

    if (hasInvalidDepartmentId) {
      errors.push("Every preference must contain a valid department ID.");
    }

    if (new Set(normalizedIds).size !== normalizedIds.length) {
      errors.push("Duplicate department preferences are not allowed.");
    }
  }

  return {
    valid: errors.length === 0,
    errors,
    data: {
      selectionPeriodId:
        typeof selectionPeriodId === "string"
          ? selectionPeriodId.trim()
          : undefined,

      preferences: Array.isArray(preferences)
        ? preferences.map((departmentId) =>
            typeof departmentId === "string"
              ? departmentId.trim()
              : departmentId,
          )
        : undefined,
    },
  };
}

export function validateUpdatePreferences(body) {
  const errors = [];

  const { selectionPeriodId, preferences, reason } = body ?? {};

  if (reason !== undefined && reason !== null) {
    if (typeof reason !== "string" || reason.length > 500) {
      errors.push("Reason must be a string under 500 characters");
    }
  }
  if (typeof selectionPeriodId !== "string" || !selectionPeriodId.trim()) {
    errors.push("Selection period ID is required.");
  }

  if (!Array.isArray(preferences)) {
    errors.push("Preferences must be an array.");
  } else {
    if (preferences.length === 0) {
      errors.push("At least one department preference is required.");
    }

    const normalizedIds = preferences.map((departmentId) =>
      typeof departmentId === "string" ? departmentId.trim() : departmentId,
    );

    const hasInvalidDepartmentId = normalizedIds.some(
      (departmentId) => typeof departmentId !== "string" || !departmentId,
    );

    if (hasInvalidDepartmentId) {
      errors.push("Every preference must contain a valid department ID.");
    }

    if (new Set(normalizedIds).size !== normalizedIds.length) {
      errors.push("Duplicate department preferences are not allowed.");
    }
  }

  return {
    valid: errors.length === 0,
    errors,
    data: {
      reason:
        typeof reason === "string" && reason.trim() ? reason.trim() : null,
      selectionPeriodId:
        typeof selectionPeriodId === "string"
          ? selectionPeriodId.trim()
          : undefined,

      preferences: Array.isArray(preferences)
        ? preferences.map((departmentId) =>
            typeof departmentId === "string"
              ? departmentId.trim()
              : departmentId,
          )
        : undefined,
    },
  };
}

/**
 * Validate getting student preferences.
 *
 * Optional query parameters:
 * - selectionPeriodId
 * - page
 * - limit
 */
export function validateGetPreferences(query) {
  const errors = [];

  const page = Number(query?.page ?? 1);
  const limit = Number(query?.limit ?? 10);

  if (!Number.isInteger(page) || page < 1) {
    errors.push("Page must be a positive integer.");
  }

  if (!Number.isInteger(limit) || limit < 1 || limit > MAX_PAGINATION_LIMIT) {
    errors.push(`Limit must be between 1 and ${MAX_PAGINATION_LIMIT}.`);
  }

  if (
    query?.selectionPeriodId !== undefined &&
    (typeof query.selectionPeriodId !== "string" ||
      !query.selectionPeriodId.trim())
  ) {
    errors.push("Selection period ID must be a valid string.");
  }

  return {
    valid: errors.length === 0,
    errors,
    data: {
      page,
      limit,
      selectionPeriodId:
        typeof query?.selectionPeriodId === "string"
          ? query.selectionPeriodId.trim()
          : undefined,
    },
  };
}

/**
 * Validate getting preference history.
 */
export function validateGetPreferenceHistory(query) {
  return validateGetPreferences(query);
}

/**
 * Validate creating a late preference request.
 *
 * Expected body:
 * {
 *   selectionPeriodId: "period_id",
 *   reason: "Explanation for submitting preferences late"
 * }
 */
export function validateCreateLatePreferenceRequest(body) {
  const errors = [];

  const { selectionPeriodId, reason } = body ?? {};

  if (typeof selectionPeriodId !== "string" || !selectionPeriodId.trim()) {
    errors.push("Selection period ID is required.");
  }

  if (typeof reason !== "string" || reason.trim().length < 10) {
    errors.push("Reason must contain at least 10 characters.");
  }

  if (typeof reason === "string" && reason.trim().length > 1000) {
    errors.push("Reason cannot exceed 1000 characters.");
  }

  return {
    valid: errors.length === 0,
    errors,
    data: {
      selectionPeriodId:
        typeof selectionPeriodId === "string"
          ? selectionPeriodId.trim()
          : undefined,

      reason: typeof reason === "string" ? reason.trim() : undefined,
    },
  };
}

/**
 * Validate reviewing a late preference request.
 *
 * Expected body:
 * {
 *   status: "APPROVED",
 *   reviewComment: "Request approved."
 * }
 */
export function validateReviewLatePreferenceRequest(body) {
  const errors = [];

  const { status, reviewComment } = body ?? {};

  if (!["APPROVED", "REJECTED"].includes(status)) {
    errors.push("Status must be APPROVED or REJECTED.");
  }

  if (
    reviewComment !== undefined &&
    (typeof reviewComment !== "string" || reviewComment.trim().length > 1000)
  ) {
    errors.push("Review comment must be a string of at most 1000 characters.");
  }

  if (
    status === "REJECTED" &&
    (typeof reviewComment !== "string" || !reviewComment.trim())
  ) {
    errors.push("A review comment is required when rejecting a request.");
  }

  return {
    valid: errors.length === 0,
    errors,
    data: {
      status,
      reviewComment:
        typeof reviewComment === "string" ? reviewComment.trim() : undefined,
    },
  };
}

/**
 * Validate getting late preference requests.
 *
 * Optional query parameters:
 * - status
 * - page
 * - limit
 */
export function validateGetLatePreferenceRequests(query) {
  const errors = [];

  const page = Number(query?.page ?? 1);
  const limit = Number(query?.limit ?? 10);

  if (!Number.isInteger(page) || page < 1) {
    errors.push("Page must be a positive integer.");
  }

  if (!Number.isInteger(limit) || limit < 1 || limit > MAX_PAGINATION_LIMIT) {
    errors.push(`Limit must be between 1 and ${MAX_PAGINATION_LIMIT}.`);
  }

  const status = query?.status?.trim() || undefined;

  if (status !== undefined && !ALLOWED_LATE_REQUEST_STATUSES.includes(status)) {
    errors.push("Invalid late preference request status.");
  }

  return {
    valid: errors.length === 0,
    errors,
    data: {
      page,
      limit,
      status,
    },
  };
}
