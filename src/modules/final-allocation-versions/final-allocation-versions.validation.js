
const VERSION_STATUSES = [
  "APPROVED",
  "PUBLISHED",
  "WITHDRAWN",
  "SUPERSEDED",
];

function isValidId(value) {
  return typeof value === "string" && value.trim().length > 0;
}

function validationError(errors, message) {
  return {
    valid: false,
    errors,
    message,
  };
}

export function validateCreateFinalAllocationVersionInput({
  submissionId,
  approvedBy,
}) {
  const errors = [];

  if (!isValidId(submissionId)) {
    errors.push("A valid allocation submission ID is required.");
  }

  if (!isValidId(approvedBy)) {
    errors.push("A valid approver ID is required.");
  }

  if (errors.length > 0) {
    return validationError(
      errors,
      "Create final allocation version validation failed."
    );
  }

  return {
    valid: true,
    data: {
      submissionId: submissionId.trim(),
      approvedBy: approvedBy.trim(),
    },
  };
}

export function validateGetFinalAllocationVersionInput({
  versionId,
}) {
  const errors = [];

  if (!isValidId(versionId)) {
    errors.push("A valid final allocation version ID is required.");
  }

  if (errors.length > 0) {
    return validationError(
      errors,
      "Get final allocation version validation failed."
    );
  }

  return {
    valid: true,
    data: {
      versionId: versionId.trim(),
    },
  };
}

export function validatePublishFinalAllocationInput({
  versionId,
  performedBy,
}) {
  const errors = [];

  if (!isValidId(versionId)) {
    errors.push("A valid final allocation version ID is required.");
  }

  if (!isValidId(performedBy)) {
    errors.push("A valid publisher ID is required.");
  }

  if (errors.length > 0) {
    return validationError(
      errors,
      "Publish final allocation validation failed."
    );
  }

  return {
    valid: true,
    data: {
      versionId: versionId.trim(),
      performedBy: performedBy.trim(),
    },
  };
}

export function validateWithdrawFinalAllocationInput({
  versionId,
  performedBy,
  reason,
}) {
  const errors = [];

  if (!isValidId(versionId)) {
    errors.push("A valid final allocation version ID is required.");
  }

  if (!isValidId(performedBy)) {
    errors.push("A valid user ID is required.");
  }

  if (typeof reason !== "string" || !reason.trim()) {
    errors.push("A withdrawal reason is required.");
  }

  if (typeof reason === "string" && reason.trim().length > 1000) {
    errors.push("Withdrawal reason cannot exceed 1000 characters.");
  }

  if (errors.length > 0) {
    return validationError(
      errors,
      "Withdraw final allocation validation failed."
    );
  }

  return {
    valid: true,
    data: {
      versionId: versionId.trim(),
      performedBy: performedBy.trim(),
      reason: reason.trim(),
    },
  };
}

export function validateGetFinalAllocationsBySelectionPeriodInput({
  selectionPeriodId,
  status = null,
}) {
  const errors = [];

  if (!isValidId(selectionPeriodId)) {
    errors.push("A valid selection period ID is required.");
  }

  if (status !== null && !VERSION_STATUSES.includes(status)) {
    errors.push(
      `Invalid version status. Allowed statuses: ${VERSION_STATUSES.join(", ")}.`
    );
  }

  if (errors.length > 0) {
    return validationError(
      errors,
      "Get final allocations by selection period validation failed."
    );
  }

  return {
    valid: true,
    data: {
      selectionPeriodId: selectionPeriodId.trim(),
      status,
    },
  };
}

export function validateGetFinalAllocationSummaryInput({
  selectionPeriodId,
}) {
  const errors = [];

  if (!isValidId(selectionPeriodId)) {
    errors.push("A valid selection period ID is required.");
  }

  if (errors.length > 0) {
    return validationError(
      errors,
      "Final allocation summary validation failed."
    );
  }

  return {
    valid: true,
    data: {
      selectionPeriodId: selectionPeriodId.trim(),
    },
  };
}
