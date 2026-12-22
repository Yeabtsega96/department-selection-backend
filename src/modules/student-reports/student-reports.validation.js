
export function validateStudentReportParams(params) {
  const errors = [];
  const { studentId, selectionPeriodId } = params ?? {};

  if (
    studentId !== undefined &&
    (typeof studentId !== "string" || !studentId.trim())
  ) {
    errors.push("Student ID must be a non-empty string.");
  }

  if (
    selectionPeriodId !== undefined &&
    (typeof selectionPeriodId !== "string" ||
      !selectionPeriodId.trim())
  ) {
    errors.push(
      "Selection period ID must be a non-empty string.",
    );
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
      studentId: studentId?.trim(),
      selectionPeriodId: selectionPeriodId?.trim(),
    },
  };
}

export function validateStudentAcademicReportQuery(query) {
  const errors = [];
  const { academicYearId } = query ?? {};

  if (
    academicYearId !== undefined &&
    (typeof academicYearId !== "string" ||
      !academicYearId.trim())
  ) {
    errors.push(
      "Academic year ID must be a non-empty string.",
    );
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
      academicYearId: academicYearId?.trim() || null,
    },
  };
}
