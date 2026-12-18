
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

export function validateGetAllocationSubmissionsInput({
  allocationRunId,
}) {
  const errors = [];

  if (!allocationRunId || typeof allocationRunId !== "string") {
    errors.push("A valid allocation run ID is required.");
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
      allocationRunId,
    },
  };
}

export function validateGetAllocationSubmissionByIdInput({
  submissionId,
}) {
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
      "Invalid review decision. Allowed decisions are APPROVED, RETURNED, and REJECTED."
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
      "Comments are required when returning or rejecting a submission."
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
