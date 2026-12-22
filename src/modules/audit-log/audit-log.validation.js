const VALID_ACTIONS = [
  "ALLOCATION_RUN_CREATED",
  "ALLOCATION_RUN_EXECUTED",
  "STUDENT_ALLOCATION_ADJUSTED",
  "STUDENT_REALLOCATED",
  "STUDENT_UNALLOCATED",
  "ALLOCATION_SUBMITTED",
  "ALLOCATION_APPROVED",
  "ALLOCATION_RETURNED",
  "ALLOCATION_REJECTED",
  "ALLOCATION_PUBLISHED",
  "ALLOCATION_WITHDRAWN",

  "ACADEMIC_YEAR_CREATED",
  "ACADEMIC_YEAR_UPDATED",
  "ACADEMIC_YEAR_STATUS_CHANGED",
  "ACADEMIC_YEAR_ACTIVATED",

  "UNIVERSITY_USER_CREATED",
  "USER_UPDATED",
  "USER_DEACTIVATED",
  "USER_ACTIVATED",
  "USER_PASSWORD_RESET",

  "ALLOCATION_RUN_CREATED",
  "ALLOCATION_RUN_COMPLETED",
  "ALLOCATION_RUN_FAILED",

  "ALLOCATION_SUBMITTED_FOR_REVIEW",
  "ALLOCATION_SUBMISSION_APPROVED",
  "ALLOCATION_SUBMISSION_RETURNED",
  "ALLOCATION_SUBMISSION_REJECTED",

  "ALLOCATION_SCORING_CONFIG_CREATED",
  "ALLOCATION_SCORING_CONFIG_UPDATED",
  "ALLOCATION_PREFERENCE_SCORES_ADDED",
  "ALLOCATION_PREFERENCE_SCORE_UPDATED",
  "ALLOCATION_PREFERENCE_SCORE_DELETED",
  "ALLOCATION_ADDITIONAL_RULES_ADDED",
  "ALLOCATION_ADDITIONAL_RULE_UPDATED",
  "ALLOCATION_ADDITIONAL_RULE_DELETED",

  "CAMPUS_CREATED",
  "CAMPUS_UPDATED",
  "DEPARTMENT_HEAD_ASSIGNED",

  "DEPARTMENT_SELECTION_CONFIG_CREATED",
  "DEPARTMENT_SELECTION_CONFIG_UPDATED",
  "ELIGIBILITY_REQUIREMENTS_ADDED",
  "ELIGIBILITY_REQUIREMENT_UPDATED",
  "ELIGIBILITY_REQUIREMENT_DELETED",
  "DEPARTMENT_SELECTION_CONFIG_SUBMITTED",
  "DEPARTMENT_SELECTION_CONFIG_APPROVED",
  "DEPARTMENT_SELECTION_CONFIG_REJECTED",

  "DEPARTMENT_CREATED",
  "DEPARTMENT_UPDATED",
  "DEPARTMENT_UPDATED_BY_HEAD",
  "DEPARTMENT_DEACTIVATED",
  "DEPARTMENT_DELETED",
  "DEPARTMENT_ACTIVATED",

  "FINAL_ALLOCATION_VERSION_CREATED",
  "FINAL_ALLOCATION_PUBLISHED",
  "FINAL_ALLOCATION_WITHDRAWN",

  "REGION_CREATED",
  "REGION_UPDATED",
  "REGION_STATUS_CHANGED",

  "SCHOOL_CREATED",
  "SCHOOL_UPDATED",
  "SCHOOL_STATUS_CHANGED",
  "SCHOOL_DELETED",
  "SCHOOL_DEAN_ASSIGNED",

  "SELECTION_PERIOD_CREATED",
  "SELECTION_PERIOD_UPDATED",
  "SELECTION_PERIOD_PUBLISHED",
  "SELECTION_PERIOD_OPENED",
  "SELECTION_PERIOD_CLOSED",
  "SELECTION_PERIOD_COMPLETED",
  "SELECTION_PERIOD_CANCELLED",
  "SELECTION_PERIOD_DELETED",
  "STUDENT_ACADEMIC_RECORD_CREATED",
  "STUDENT_ACADEMIC_RECORD_CORRECTED",

  "STUDENT_PREFERENCES_SUBMITTED",
  "STUDENT_PREFERENCES_UPDATED",
  "LATE_PREFERENCE_REQUEST_CREATED",
  "LATE_PREFERENCE_REQUEST_REVIEWED",

  "STUDENT_CREATED",
  "STUDENT_UPDATED",
  "STUDENT_STATUS_CHANGED",
  "INITIAL_PASSWORD_CHANGED",

  "IMPORT_BATCH_CREATED",
  "IMPORT_BATCH_PROCESSING_STARTED",
  "IMPORT_BATCH_PROCESSED",
  "IMPORT_BATCH_FAILED",
  "IMPORT_ROW_DECISION_SET",
];

const VALID_ENTITY_TYPES = [
  "AllocationRun",
  "AllocationResult",
  "AllocationSubmission",
  "FinalAllocationVersion",
  "AllocationAdjustment",
  "AcademicYear",
  "User",
  "AllocationScoringConfig",
  "AllocationPreferenceScore",
  "AllocationAdditionalPointRule",
  "Campus",
  "DepartmentHeadAssignment",
  "DepartmentSelectionConfig",
  "DepartmentEligibilityRequirement",
  "Department",
  "FinalAllocationVersion",
  "Region",
  "School",
  "SchoolDeanAssignment",
  "SelectionPeriod",
  "StudentAcademicRecord",
  "StudentPreference",
  "LatePreferenceRequest",
  "StudentProfile",
  "ImportBatch",
  "ImportRow",
];

function isValidDate(value) {
  if (!value) return true;

  return !Number.isNaN(Date.parse(value));
}

function validateDateRange(from, to, errors) {
  if (!isValidDate(from)) {
    errors.push("Invalid from date.");
  }

  if (!isValidDate(to)) {
    errors.push("Invalid to date.");
  }

  if (isValidDate(from) && isValidDate(to) && from && to) {
    if (new Date(from) > new Date(to)) {
      errors.push("From date cannot be later than to date.");
    }
  }
}

export function validateGetAuditLogsInput({
  actorId = null,
  action = null,
  entityType = null,
  entityId = null,
  from = null,
  to = null,
  page = 1,
  limit = 20,
} = {}) {
  const errors = [];

  if (actorId !== null && typeof actorId !== "string") {
    errors.push("Actor ID must be a string.");
  }

  if (action !== null && !VALID_ACTIONS.includes(action)) {
    errors.push("Invalid audit log action.");
  }

  if (entityType !== null && !VALID_ENTITY_TYPES.includes(entityType)) {
    errors.push("Invalid entity type.");
  }

  if (entityId !== null && typeof entityId !== "string") {
    errors.push("Entity ID must be a string.");
  }

  validateDateRange(from, to, errors);

  const parsedPage = Number(page);
  const parsedLimit = Number(limit);

  if (!Number.isInteger(parsedPage) || parsedPage < 1) {
    errors.push("Page must be a positive integer.");
  }

  if (!Number.isInteger(parsedLimit) || parsedLimit < 1 || parsedLimit > 100) {
    errors.push("Limit must be between 1 and 100.");
  }

  if (errors.length > 0) {
    return {
      valid: false,
      errors,
      message: "Invalid audit log filters.",
    };
  }

  return {
    valid: true,
    data: {
      actorId,
      action,
      entityType,
      entityId,
      from,
      to,
      page: parsedPage,
      limit: parsedLimit,
    },
  };
}

export function validateGetAuditLogByIdInput({ auditLogId } = {}) {
  const errors = [];

  if (typeof auditLogId !== "string" || auditLogId.trim().length === 0) {
    errors.push("Audit log ID is required.");
  }

  if (errors.length > 0) {
    return {
      valid: false,
      errors,
      message: "Invalid audit log ID.",
    };
  }

  return {
    valid: true,
    data: {
      auditLogId: auditLogId.trim(),
    },
  };
}
