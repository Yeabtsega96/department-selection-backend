export function validateSubmitAllocationRunInput({
  allocationRunId,
  submittedBy,
  comment = null,
}) {
  const errors = [];

  if (!allocationRunId || typeof allocationRunId !== "string") {
    errors.push("A valid allocation run ID is required.");
  }

  if (!submittedBy || typeof submittedBy !== "string") {
    errors.push("A valid submitter ID is required.");
  }

  if (comment !== null && typeof comment !== "string") {
    errors.push("Submission comment must be a string or null.");
  }

  if (typeof comment === "string" && comment.length > 1000) {
    errors.push("Submission comment cannot exceed 1000 characters.");
  }

  if (errors.length > 0) {
    return {
      valid: false,
      errors,
      message: "Submit allocation run validation failed.",
    };
  }

  return {
    valid: true,
    data: {
      allocationRunId,
      submittedBy,
      comment: comment?.trim() || null,
    },
  };
}

// Get allocation submissions with pagination and filters
export function validateGetAllocationSubmissionsInput({
  allocationRunId,
  selectionPeriodId,
  status,
  departmentId,
  submittedBy,
  studentUniversityId,
  submissionNumber,
  search,
  page = 1,
  limit = 10,
  sortBy = "submittedAt",
  sortOrder = "desc",
}) {
  const errors = [];

  if (
    allocationRunId !== undefined &&
    (typeof allocationRunId !== "string" || !allocationRunId.trim())
  ) {
    errors.push("Allocation run ID must be a valid string.");
  }

  if (
    selectionPeriodId !== undefined &&
    (typeof selectionPeriodId !== "string" || !selectionPeriodId.trim())
  ) {
    errors.push("Selection period ID must be a valid string.");
  }

  const allowedStatuses = [
    "SUBMITTED",
    "UNDER_REVIEW",
    "APPROVED",
    "RETURNED",
    "REJECTED",
  ];

  if (status !== undefined && !allowedStatuses.includes(status)) {
    errors.push(
      `Invalid submission status. Allowed statuses are ${allowedStatuses.join(", ")}.`,
    );
  }

  if (
    departmentId !== undefined &&
    (typeof departmentId !== "string" || !departmentId.trim())
  ) {
    errors.push("Department ID must be a valid string.");
  }

  if (
    submittedBy !== undefined &&
    (typeof submittedBy !== "string" || !submittedBy.trim())
  ) {
    errors.push("Submitter ID must be a valid string.");
  }

  if (
    studentUniversityId !== undefined &&
    (typeof studentUniversityId !== "string" || !studentUniversityId.trim())
  ) {
    errors.push("Student university ID must be a valid string.");
  }

  if (submissionNumber !== undefined) {
    const parsedSubmissionNumber = Number(submissionNumber);

    if (
      !Number.isInteger(parsedSubmissionNumber) ||
      parsedSubmissionNumber < 1
    ) {
      errors.push("Submission number must be a positive integer.");
    }
  }

  if (search !== undefined && typeof search !== "string") {
    errors.push("Search must be a string.");
  }

  const parsedPage = Number(page);
  const parsedLimit = Number(limit);

  if (!Number.isInteger(parsedPage) || parsedPage < 1) {
    errors.push("Page must be a positive integer.");
  }

  if (!Number.isInteger(parsedLimit) || parsedLimit < 1) {
    errors.push("Limit must be a positive integer.");
  }

  if (parsedLimit > 100) {
    errors.push("Limit cannot exceed 100.");
  }

  const allowedSortFields = [
    "submittedAt",
    "submissionNumber",
    "createdAt",
    "updatedAt",
  ];

  if (!allowedSortFields.includes(sortBy)) {
    errors.push(
      `Invalid sort field. Allowed fields are ${allowedSortFields.join(", ")}.`,
    );
  }

  if (!["asc", "desc"].includes(sortOrder)) {
    errors.push("Sort order must be asc or desc.");
  }

  if (errors.length > 0) {
    return {
      valid: false,
      errors,
      message: "Get allocation submissions validation failed.",
    };
  }

  return {
    valid: true,
    data: {
      allocationRunId: allocationRunId?.trim() || undefined,
      selectionPeriodId: selectionPeriodId?.trim() || undefined,
      status,
      departmentId: departmentId?.trim() || undefined,
      submittedBy: submittedBy?.trim() || undefined,
      studentUniversityId: studentUniversityId?.trim() || undefined,
      submissionNumber:
        submissionNumber !== undefined ? Number(submissionNumber) : undefined,
      search: search?.trim() || undefined,
      page: parsedPage,
      limit: parsedLimit,
      sortBy,
      sortOrder,
    },
  };
}

export function validateGetAllocationSubmissionByIdInput({ submissionId }) {
  const errors = [];

  if (!submissionId || typeof submissionId !== "string") {
    errors.push("A valid submission ID is required.");
  }

  if (errors.length > 0) {
    return {
      valid: false,
      errors,
      message: "Get allocation submission validation failed.",
    };
  }

  return {
    valid: true,
    data: {
      submissionId,
    },
  };
}

export function validateReviewAllocationSubmissionInput({
  submissionId,
  reviewerId,
  decision,
  comments = null,
}) {
  const errors = [];

  if (!submissionId || typeof submissionId !== "string") {
    errors.push("A valid submission ID is required.");
  }

  if (!reviewerId || typeof reviewerId !== "string") {
    errors.push("A valid reviewer ID is required.");
  }

  const allowedDecisions = ["APPROVED", "RETURNED", "REJECTED"];

  if (!allowedDecisions.includes(decision)) {
    errors.push(
      "Invalid review decision. Allowed decisions are APPROVED, RETURNED, and REJECTED.",
    );
  }

  if (comments !== null && typeof comments !== "string") {
    errors.push("Review comments must be a string or null.");
  }

  if (
    (decision === "RETURNED" || decision === "REJECTED") &&
    (typeof comments !== "string" || !comments.trim())
  ) {
    errors.push(
      "Comments are required when returning or rejecting a submission.",
    );
  }

  if (typeof comments === "string" && comments.length > 1000) {
    errors.push("Review comments cannot exceed 1000 characters.");
  }

  if (errors.length > 0) {
    return {
      valid: false,
      errors,
      message: "Review allocation submission validation failed.",
    };
  }

  return {
    valid: true,
    data: {
      submissionId,
      reviewerId,
      decision,
      comments: comments?.trim() || null,
    },
  };
}
