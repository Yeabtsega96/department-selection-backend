export function validateAllocationWorkflowPeriod(params) {
  const errors = [];

  const { selectionPeriodId } = params ?? {};

  if (
    typeof selectionPeriodId !== "string" ||
    !selectionPeriodId.trim()
  ) {
    errors.push("Selection period ID is required.");
  }

  if (errors.length > 0) {
    return {
      valid: false,
      errors,
    };
  }

  return {
    valid: true,
    data: {
      selectionPeriodId: selectionPeriodId.trim(),
    },
  };
}