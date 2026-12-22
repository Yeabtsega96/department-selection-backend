
export function validateDepartmentReportParams(params) {
  const errors = [];
  const { departmentId, selectionPeriodId } = params ?? {};

  if (
    departmentId !== undefined &&
    (typeof departmentId !== "string" || !departmentId.trim())
  ) {
    errors.push("Department ID must be a non-empty string.");
  }

  if (
    selectionPeriodId !== undefined &&
    (typeof selectionPeriodId !== "string" ||
      !selectionPeriodId.trim())
  ) {
    errors.push("Selection period ID must be a non-empty string.");
  }

  if (errors.length > 0) {
    return { valid: false, errors };
  }

  return {
    valid: true,
    data: {
      departmentId: departmentId?.trim(),
      selectionPeriodId: selectionPeriodId?.trim(),
    },
  };
}

export function validateDepartmentReportQuery(query) {
  const errors = [];
  const { selectionPeriodId } = query ?? {};

  if (
    selectionPeriodId !== undefined &&
    (typeof selectionPeriodId !== "string" ||
      !selectionPeriodId.trim())
  ) {
    errors.push("Selection period ID must be a non-empty string.");
  }

  if (errors.length > 0) {
    return { valid: false, errors };
  }

  return {
    valid: true,
    data: {
      selectionPeriodId: selectionPeriodId?.trim() || null,
    },
  };
}
