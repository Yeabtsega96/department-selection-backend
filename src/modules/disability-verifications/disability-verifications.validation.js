
function isNonEmptyString(value) {
  return typeof value === "string" && value.trim().length > 0;
}

function validateOptionalText(value, fieldName, errors) {
  if (value !== undefined && value !== null) {
    if (typeof value !== "string") {
      errors.push(`${fieldName} must be a string.`);
    }
  }
}

// Create verification
export function validateCreateDisabilityVerification(body) {
  const errors = [];
  const {
    studentId,
    evidenceReference,
    remarks,
  } = body ?? {};

  if (!isNonEmptyString(studentId)) {
    errors.push("Student ID is required and must be a non-empty string.");
  }

  validateOptionalText(evidenceReference, "Evidence reference", errors);
  validateOptionalText(remarks, "Remarks", errors);

  if (evidenceReference?.length > 5000) {
    errors.push("Evidence reference cannot exceed 5000 characters.");
  }

  if (remarks?.length > 5000) {
    errors.push("Remarks cannot exceed 5000 characters.");
  }

  if (errors.length > 0) {
    return { valid: false, errors };
  }

  return {
    valid: true,
    data: {
      studentId: studentId.trim(),
      evidenceReference: evidenceReference?.trim() || null,
      remarks: remarks?.trim() || null,
    },
  };
}

// Update verification
export function validateUpdateDisabilityVerification(body) {
  const errors = [];
  const {
    evidenceReference,
    remarks,
  } = body ?? {};

  const allowedFields = ["evidenceReference", "remarks"];

  const providedFields = Object.keys(body ?? {});
  const invalidFields = providedFields.filter(
    (field) => !allowedFields.includes(field)
  );

  if (invalidFields.length > 0) {
    errors.push(
      `These fields cannot be updated: ${invalidFields.join(", ")}.`
    );
  }

  if (providedFields.length === 0) {
    errors.push("At least one field must be provided for update.");
  }

  validateOptionalText(evidenceReference, "Evidence reference", errors);
  validateOptionalText(remarks, "Remarks", errors);

  if (evidenceReference?.length > 5000) {
    errors.push("Evidence reference cannot exceed 5000 characters.");
  }

  if (remarks?.length > 5000) {
    errors.push("Remarks cannot exceed 5000 characters.");
  }

  if (errors.length > 0) {
    return { valid: false, errors };
  }

  const data = {};

  if (evidenceReference !== undefined) {
    data.evidenceReference = evidenceReference?.trim() || null;
  }

  if (remarks !== undefined) {
    data.remarks = remarks?.trim() || null;
  }

  return { valid: true, data };
}

// Get all verifications query
export function validateGetDisabilityVerificationsQuery(query) {
  const errors = [];

  const {
    page = "1",
    limit = "10",
    studentId,
    verifiedBy,
    verifiedFrom,
    verifiedTo,
  } = query ?? {};

  const parsedPage = Number(page);
  const parsedLimit = Number(limit);

  if (
    !Number.isInteger(parsedPage) ||
    parsedPage < 1
  ) {
    errors.push("Page must be a positive integer.");
  }

  if (
    !Number.isInteger(parsedLimit) ||
    parsedLimit < 1 ||
    parsedLimit > 100
  ) {
    errors.push("Limit must be an integer between 1 and 100.");
  }

  if (studentId !== undefined && !isNonEmptyString(studentId)) {
    errors.push("Student ID must be a non-empty string.");
  }

  if (verifiedBy !== undefined && !isNonEmptyString(verifiedBy)) {
    errors.push("Verified by must be a non-empty string.");
  }

  let parsedVerifiedFrom;
  let parsedVerifiedTo;

  if (verifiedFrom !== undefined) {
    parsedVerifiedFrom = new Date(verifiedFrom);

    if (Number.isNaN(parsedVerifiedFrom.getTime())) {
      errors.push("Verified from must be a valid date.");
    }
  }

  if (verifiedTo !== undefined) {
    parsedVerifiedTo = new Date(verifiedTo);

    if (Number.isNaN(parsedVerifiedTo.getTime())) {
      errors.push("Verified to must be a valid date.");
    }
  }

  if (
    parsedVerifiedFrom &&
    parsedVerifiedTo &&
    parsedVerifiedFrom > parsedVerifiedTo
  ) {
    errors.push("Verified from cannot be later than verified to.");
  }

  if (errors.length > 0) {
    return { valid: false, errors };
  }

  return {
    valid: true,
    data: {
      page: parsedPage,
      limit: parsedLimit,
      studentId: studentId?.trim(),
      verifiedBy: verifiedBy?.trim(),
      verifiedFrom: parsedVerifiedFrom,
      verifiedTo: parsedVerifiedTo,
    },
  };
}

// Validate ID route parameter
export function validateDisabilityVerificationId(params) {
  const errors = [];
  const { id } = params ?? {};

  if (!isNonEmptyString(id)) {
    errors.push("Verification ID is required.");
  }

  if (errors.length > 0) {
    return { valid: false, errors };
  }

  return {
    valid: true,
    data: { id: id.trim() },
  };
}

// Validate student ID route parameter
export function validateStudentId(params) {
  const errors = [];
  const { studentId } = params ?? {};

  if (!isNonEmptyString(studentId)) {
    errors.push("Student ID is required.");
  }

  if (errors.length > 0) {
    return { valid: false, errors };
  }

  return {
    valid: true,
    data: { studentId: studentId.trim() },
  };
}

// Validate delete reason
export function validateDeleteDisabilityVerification(body) {
  const errors = [];
  const { reason } = body ?? {};

  validateOptionalText(reason, "Reason", errors);

  if (reason?.length > 1000) {
    errors.push("Reason cannot exceed 1000 characters.");
  }

  const providedFields = Object.keys(body ?? {});
  const invalidFields = providedFields.filter(
    (field) => field !== "reason"
  );

  if (invalidFields.length > 0) {
    errors.push(
      `These fields are not allowed: ${invalidFields.join(", ")}.`
    );
  }

  if (errors.length > 0) {
    return { valid: false, errors };
  }

  return {
    valid: true,
    data: {
      reason: reason?.trim() || null,
    },
  };
}
