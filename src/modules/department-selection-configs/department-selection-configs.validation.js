
const ALLOWED_CONFIG_STATUSES = [
  "DRAFT",
  "PENDING_APPROVAL",
  "APPROVED",
  "REJECTED",
];

const ALLOWED_QUALIFICATION_TYPES = [
  "DIPLOMA",
  "LEVEL_IV",
  "OTHER",
];

const ALLOWED_MATCHING_RULES = [
  "EXACT",
  "RELATED",
  "ANY",
];

const ALLOWED_SORT_FIELDS = [
  "createdAt",
  "updatedAt",
  "proposedCapacity",
  "approvedCapacity",
  "status",
];

const ALLOWED_SORT_ORDERS = ["asc", "desc"];

const ALLOWED_FILTER_STATUSES = ALLOWED_CONFIG_STATUSES;

/**
 * Return a consistent validation error.
 */
function validationError(errors) {
  return {
    valid: false,
    errors,
  };
}

/**
 * Check whether a value is a plain object.
 */
function isValidObject(value) {
  return (
    value !== null &&
    typeof value === "object" &&
    !Array.isArray(value) &&
    !(value instanceof Date)
  );
}

/**
 * Check whether a value is a non-empty string.
 */
function isNonEmptyString(value) {
  return typeof value === "string" && value.trim().length > 0;
}

/**
 * Validate a positive integer.
 */
function isPositiveInteger(value) {
  return Number.isInteger(value) && value > 0;
}

/**
 * Validate an optional string.
 */
function validateOptionalString(value, fieldName, errors) {
  if (value !== undefined && value !== null && typeof value !== "string") {
    errors.push(`${fieldName} must be a string.`);
  }
}

/**
 * Validate capacity.
 */
function validateCapacity(value, fieldName, errors) {
  if (!isPositiveInteger(value)) {
    errors.push(`${fieldName} must be a positive integer.`);
  }
}

/**
 * Validate female quota percentage.
 *
 * Prisma Decimal(5, 2) supports two decimal places.
 * Valid range: 0.00 - 100.00
 */
function validateFemaleQuotaPercentage(value, errors) {
  if (
    value === undefined ||
    value === null ||
    (typeof value !== "number" && typeof value !== "string")
  ) {
    errors.push("femaleQuotaPercentage must be a number between 0 and 100.");
    return;
  }

  const percentage = Number(value);

  if (
    !Number.isFinite(percentage) ||
    percentage < 0 ||
    percentage > 100
  ) {
    errors.push("femaleQuotaPercentage must be between 0 and 100.");
    return;
  }

  if (!/^\d+(\.\d{1,2})?$/.test(String(value).trim())) {
    errors.push(
      "femaleQuotaPercentage must have no more than two decimal places.",
    );
  }
}

/**
 * Normalize percentage.
 */
function normalizePercentage(value) {
  return Number(Number(value).toFixed(2));
}

/**
 * Validate a required identifier.
 */
function validateRequiredId(value, fieldName, errors) {
  if (!isNonEmptyString(value)) {
    errors.push(`${fieldName} is required.`);
  }
}

/**
 * Validate a requirement object.
 */
function validateRequirement(requirement, index, errors) {
  const prefix = `requirements[${index}]`;

  if (!isValidObject(requirement)) {
    errors.push(`${prefix} must be an object.`);
    return null;
  }

  const allowedFields = [
    "requirementGroup",
    "qualificationType",
    "fieldOfStudy",
    "matchingRule",
    "isMandatory",
    "description",
  ];

  for (const field of Object.keys(requirement)) {
    if (!allowedFields.includes(field)) {
      errors.push(`${prefix}.${field} is not allowed.`);
    }
  }

  const {
    requirementGroup,
    qualificationType,
    fieldOfStudy,
    matchingRule,
    isMandatory,
    description,
  } = requirement;

  if (!isNonEmptyString(requirementGroup)) {
    errors.push(`${prefix}.requirementGroup is required.`);
  }

  if (!ALLOWED_QUALIFICATION_TYPES.includes(qualificationType)) {
    errors.push(
      `${prefix}.qualificationType must be one of: ${ALLOWED_QUALIFICATION_TYPES.join(", ")}.`,
    );
  }

  if (!ALLOWED_MATCHING_RULES.includes(matchingRule)) {
    errors.push(
      `${prefix}.matchingRule must be one of: ${ALLOWED_MATCHING_RULES.join(", ")}.`,
    );
  }

  if (fieldOfStudy !== undefined && fieldOfStudy !== null) {
    if (typeof fieldOfStudy !== "string") {
      errors.push(`${prefix}.fieldOfStudy must be a string.`);
    } else if (!fieldOfStudy.trim()) {
      errors.push(`${prefix}.fieldOfStudy cannot be empty when provided.`);
    }
  }

  if (typeof isMandatory !== "undefined" && typeof isMandatory !== "boolean") {
    errors.push(`${prefix}.isMandatory must be a boolean.`);
  }

  validateOptionalString(description, `${prefix}.description`, errors);

  return {
    requirementGroup: isNonEmptyString(requirementGroup)
      ? requirementGroup.trim().toUpperCase()
      : requirementGroup,
    qualificationType,
    fieldOfStudy:
      typeof fieldOfStudy === "string" ? fieldOfStudy.trim() : fieldOfStudy ?? null,
    matchingRule,
    isMandatory: isMandatory ?? true,
    description:
      typeof description === "string" ? description.trim() || null : description ?? null,
  };
}

/**
 * Validate configuration creation.
 */
export function validateCreateDepartmentSelectionConfig(body) {
  if (!isValidObject(body)) {
    return validationError(["Request body must be an object."]);
  }

  const errors = [];

  const allowedFields = [
    "selectionPeriodId",
    "departmentId",
    "proposedCapacity",
    "femaleQuotaPercentage",
    "requirements",
  ];

  for (const field of Object.keys(body)) {
    if (!allowedFields.includes(field)) {
      errors.push(`${field} is not allowed.`);
    }
  }

  const {
    selectionPeriodId,
    departmentId,
    proposedCapacity,
    femaleQuotaPercentage = 0,
    requirements = [],
  } = body;

  validateRequiredId(selectionPeriodId, "selectionPeriodId", errors);
  validateRequiredId(departmentId, "departmentId", errors);
  validateCapacity(proposedCapacity, "proposedCapacity", errors);
  validateFemaleQuotaPercentage(femaleQuotaPercentage, errors);

  if (!Array.isArray(requirements)) {
    errors.push("requirements must be an array.");
  }

  const normalizedRequirements = Array.isArray(requirements)
    ? requirements.map((requirement, index) =>
        validateRequirement(requirement, index, errors),
      )
    : [];

  if (errors.length > 0) {
    return validationError(errors);
  }

  return {
    valid: true,
    data: {
      selectionPeriodId: selectionPeriodId.trim(),
      departmentId: departmentId.trim(),
      proposedCapacity,
      femaleQuotaPercentage: normalizePercentage(femaleQuotaPercentage),
      requirements: normalizedRequirements,
    },
  };
}

/**
 * Validate configuration update.
 *
 * Only editable configuration fields are accepted.
 */
export function validateUpdateDepartmentSelectionConfig(body) {
  if (!isValidObject(body)) {
    return validationError(["Request body must be an object."]);
  }

  const errors = [];

  const allowedFields = [
    "proposedCapacity",
    "femaleQuotaPercentage",
    "reason",
  ];

  for (const field of Object.keys(body)) {
    if (!allowedFields.includes(field)) {
      errors.push(`${field} is not allowed.`);
    }
  }

  if (Object.keys(body).length === 0) {
    errors.push("At least one field is required for update.");
  }

  const { proposedCapacity, femaleQuotaPercentage, reason } = body;

  if (proposedCapacity !== undefined) {
    validateCapacity(proposedCapacity, "proposedCapacity", errors);
  }

  if (femaleQuotaPercentage !== undefined) {
    validateFemaleQuotaPercentage(femaleQuotaPercentage, errors);
  }

  validateOptionalString(reason, "reason", errors);

  if (errors.length > 0) {
    return validationError(errors);
  }

  const data = {};

  if (proposedCapacity !== undefined) {
    data.proposedCapacity = proposedCapacity;
  }

  if (femaleQuotaPercentage !== undefined) {
    data.femaleQuotaPercentage = normalizePercentage(femaleQuotaPercentage);
  }

  if (reason !== undefined) {
    data.reason = reason?.trim() || null;
  }

  return {
    valid: true,
    data,
  };
}

/**
 * Validate eligibility requirements creation.
 */
export function validateEligibilityRequirements(body) {
  if (!isValidObject(body)) {
    return validationError(["Request body must be an object."]);
  }

  const errors = [];
  const allowedFields = ["requirements"];

  for (const field of Object.keys(body)) {
    if (!allowedFields.includes(field)) {
      errors.push(`${field} is not allowed.`);
    }
  }

  if (!Array.isArray(body.requirements)) {
    errors.push("requirements must be an array.");
  } else if (body.requirements.length === 0) {
    errors.push("At least one eligibility requirement is required.");
  }

  const requirements = Array.isArray(body.requirements)
    ? body.requirements.map((requirement, index) =>
        validateRequirement(requirement, index, errors),
      )
    : [];

  if (errors.length > 0) {
    return validationError(errors);
  }

  return {
    valid: true,
    data: {
      requirements,
    },
  };
}

/**
 * Validate updating one eligibility requirement.
 */
export function validateUpdateEligibilityRequirement(body) {
  if (!isValidObject(body)) {
    return validationError(["Request body must be an object."]);
  }

  const errors = [];

  const allowedFields = [
    "requirementGroup",
    "qualificationType",
    "fieldOfStudy",
    "matchingRule",
    "isMandatory",
    "description",
  ];

  for (const field of Object.keys(body)) {
    if (!allowedFields.includes(field)) {
      errors.push(`${field} is not allowed.`);
    }
  }

  if (Object.keys(body).length === 0) {
    errors.push("At least one field is required for update.");
  }

  const {
    requirementGroup,
    qualificationType,
    fieldOfStudy,
    matchingRule,
    isMandatory,
    description,
  } = body;

  if (
    requirementGroup !== undefined &&
    !isNonEmptyString(requirementGroup)
  ) {
    errors.push("requirementGroup must be a non-empty string.");
  }

  if (
    qualificationType !== undefined &&
    !ALLOWED_QUALIFICATION_TYPES.includes(qualificationType)
  ) {
    errors.push(
      `qualificationType must be one of: ${ALLOWED_QUALIFICATION_TYPES.join(", ")}.`,
    );
  }

  if (
    matchingRule !== undefined &&
    !ALLOWED_MATCHING_RULES.includes(matchingRule)
  ) {
    errors.push(
      `matchingRule must be one of: ${ALLOWED_MATCHING_RULES.join(", ")}.`,
    );
  }

  if (fieldOfStudy !== undefined && fieldOfStudy !== null) {
    if (typeof fieldOfStudy !== "string" || !fieldOfStudy.trim()) {
      errors.push("fieldOfStudy must be a non-empty string or null.");
    }
  }

  if (isMandatory !== undefined && typeof isMandatory !== "boolean") {
    errors.push("isMandatory must be a boolean.");
  }

  validateOptionalString(description, "description", errors);

  if (errors.length > 0) {
    return validationError(errors);
  }

  const data = {};

  if (requirementGroup !== undefined) {
    data.requirementGroup = requirementGroup.trim().toUpperCase();
  }

  if (qualificationType !== undefined) {
    data.qualificationType = qualificationType;
  }

  if (fieldOfStudy !== undefined) {
    data.fieldOfStudy =
      typeof fieldOfStudy === "string" ? fieldOfStudy.trim() : null;
  }

  if (matchingRule !== undefined) {
    data.matchingRule = matchingRule;
  }

  if (isMandatory !== undefined) {
    data.isMandatory = isMandatory;
  }

  if (description !== undefined) {
    data.description = description?.trim() || null;
  }

  return {
    valid: true,
    data,
  };
}

/**
 * Validate configuration ID.
 */
export function validateConfigId(id) {
  if (!isNonEmptyString(id)) {
    return validationError(["Configuration ID is required."]);
  }

  return {
    valid: true,
    data: {
      id: id.trim(),
    },
  };
}

/**
 * Validate requirement ID.
 */
export function validateRequirementId(id) {
  if (!isNonEmptyString(id)) {
    return validationError(["Requirement ID is required."]);
  }

  return {
    valid: true,
    data: {
      id: id.trim(),
    },
  };
}

/**
 * Validate approval request.
 */
export function validateApproveConfig(body) {
  if (!isValidObject(body)) {
    return validationError(["Request body must be an object."]);
  }

  const errors = [];

  const allowedFields = ["approvedCapacity"];

  for (const field of Object.keys(body)) {
    if (!allowedFields.includes(field)) {
      errors.push(`${field} is not allowed.`);
    }
  }

  validateCapacity(body.approvedCapacity, "approvedCapacity", errors);

  if (errors.length > 0) {
    return validationError(errors);
  }

  return {
    valid: true,
    data: {
      approvedCapacity: body.approvedCapacity,
    },
  };
}

/**
 * Validate rejection request.
 */
export function validateRejectConfig(body) {
  if (!isValidObject(body)) {
    return validationError(["Request body must be an object."]);
  }

  const errors = [];
  const allowedFields = ["reason"];

  for (const field of Object.keys(body)) {
    if (!allowedFields.includes(field)) {
      errors.push(`${field} is not allowed.`);
    }
  }

  if (!isNonEmptyString(body.reason)) {
    errors.push("reason is required for rejection.");
  }

  if (errors.length > 0) {
    return validationError(errors);
  }

  return {
    valid: true,
    data: {
      reason: body.reason.trim(),
    },
  };
}

/**
 * Validate list query parameters.
 */
export function validateGetDepartmentSelectionConfigs(query) {
  if (!isValidObject(query)) {
    return validationError(["Query parameters must be an object."]);
  }

  const errors = [];

  const allowedFields = [
    "selectionPeriodId",
    "departmentId",
    "status",
    "page",
    "limit",
    "sortBy",
    "sortOrder",
  ];

  for (const field of Object.keys(query)) {
    if (!allowedFields.includes(field)) {
      errors.push(`${field} is not allowed.`);
    }
  }

  const {
    selectionPeriodId,
    departmentId,
    status,
    page = "1",
    limit = "10",
    sortBy = "createdAt",
    sortOrder = "desc",
  } = query;

  if (selectionPeriodId !== undefined && !isNonEmptyString(selectionPeriodId)) {
    errors.push("selectionPeriodId must be a non-empty string.");
  }

  if (departmentId !== undefined && !isNonEmptyString(departmentId)) {
    errors.push("departmentId must be a non-empty string.");
  }

  if (
    status !== undefined &&
    !ALLOWED_FILTER_STATUSES.includes(status)
  ) {
    errors.push(
      `status must be one of: ${ALLOWED_FILTER_STATUSES.join(", ")}.`,
    );
  }

  const normalizedPage = Number(page);
  const normalizedLimit = Number(limit);

  if (!Number.isInteger(normalizedPage) || normalizedPage < 1) {
    errors.push("page must be a positive integer.");
  }

  if (
    !Number.isInteger(normalizedLimit) ||
    normalizedLimit < 1 ||
    normalizedLimit > 100
  ) {
    errors.push("limit must be an integer between 1 and 100.");
  }

  if (!ALLOWED_SORT_FIELDS.includes(sortBy)) {
    errors.push(
      `sortBy must be one of: ${ALLOWED_SORT_FIELDS.join(", ")}.`,
    );
  }

  if (!ALLOWED_SORT_ORDERS.includes(sortOrder)) {
    errors.push(
      `sortOrder must be one of: ${ALLOWED_SORT_ORDERS.join(", ")}.`,
    );
  }

  if (errors.length > 0) {
    return validationError(errors);
  }

  return {
    valid: true,
    data: {
      selectionPeriodId: selectionPeriodId?.trim(),
      departmentId: departmentId?.trim(),
      status,
      page: normalizedPage,
      limit: normalizedLimit,
      sortBy,
      sortOrder,
    },
  };
}

/**
 * Validate query parameters for getting the authenticated department head's configurations.
 */
export function validateGetMyDepartmentSelectionConfigs(query) {
  if (!isValidObject(query)) {
    return validationError(["Query parameters must be an object."]);
  }

  const errors = [];

  const allowedFields = [
    "selectionPeriodId",
    "status",
  ];

  for (const field of Object.keys(query)) {
    if (!allowedFields.includes(field)) {
      errors.push(`${field} is not allowed.`);
    }
  }

  const {
    selectionPeriodId,
    status,
  } = query;

  if (selectionPeriodId !== undefined && !isNonEmptyString(selectionPeriodId)) {
    errors.push("selectionPeriodId must be a non-empty string.");
  }

  if (
    status !== undefined &&
    !ALLOWED_FILTER_STATUSES.includes(status)
  ) {
    errors.push(
      `status must be one of: ${ALLOWED_FILTER_STATUSES.join(", ")}.`,
    );
  }

  if (errors.length > 0) {
    return validationError(errors);
  }

  return {
    valid: true,
    data: {
      selectionPeriodId: selectionPeriodId?.trim(),
      status,
    },
  };
}
