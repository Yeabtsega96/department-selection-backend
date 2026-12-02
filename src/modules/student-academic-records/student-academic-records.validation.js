
const ALLOWED_FIELDS = [
  "universityStudentId",
  "academicYearId",
  "semester",
  "semesterGPA",
];

const ALLOWED_SEMESTERS = [
  "FIRST_SEMESTER",
  "SECOND_SEMESTER",
];



const ALLOWED_CORRECTION_FIELDS = [
  "semesterGPA",
  "reason",
];

export function validateCreateStudentAcademicRecord(body) {
  const errors = [];

  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return {
      valid: false,
      errors: ["Request body must be a valid object."],
    };
  }

  // Check unknown fields
  const unknownFields = Object.keys(body).filter(
    (field) => !ALLOWED_FIELDS.includes(field)
  );

  if (unknownFields.length > 0) {
    errors.push(`Unknown fields: ${unknownFields.join(", ")}.`);
  }

  // Validate universityStudentId
  if (
    typeof body.universityStudentId !== "string" ||
    !body.universityStudentId.trim()
  ) {
    errors.push("universityStudentId is required.");
  }

  // Validate academicYearId
  if (
    typeof body.academicYearId !== "string" ||
    !body.academicYearId.trim()
  ) {
    errors.push("academicYearId is required.");
  }

  // Validate semester
  if (
    typeof body.semester !== "string" ||
    !ALLOWED_SEMESTERS.includes(body.semester.toUpperCase())
  ) {
    errors.push(
      `semester must be one of: ${ALLOWED_SEMESTERS.join(", ")}.`
    );
  }

  // Validate GPA
  const gpa = body.semesterGPA;

  if (
    gpa === undefined ||
    gpa === null ||
    gpa === "" ||
    !Number.isFinite(Number(gpa)) ||
    Number(gpa) < 0 ||
    Number(gpa) > 4
  ) {
    errors.push("semesterGPA must be a number between 0.00 and 4.00.");
  } else if (!/^\d+(\.\d{1,2})?$/.test(String(gpa))) {
    errors.push("semesterGPA must have at most 2 decimal places.");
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
      universityStudentId: body.universityStudentId.trim(),
      academicYearId: body.academicYearId.trim(),
      semester: body.semester.toUpperCase(),
      semesterGPA: Number(gpa),
    },
  };
}





export function validateUpdateStudentAcademicRecord(body) {
  const errors = [];

  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return {
      valid: false,
      errors: ["Request body must be a valid object."],
    };
  }

  // Check unknown fields
  const unknownFields = Object.keys(body).filter(
    (field) => !ALLOWED_CORRECTION_FIELDS.includes(field)
  );

  if (unknownFields.length > 0) {
    errors.push(`Unknown fields: ${unknownFields.join(", ")}.`);
  }

  // Validate GPA
  const gpa = body.semesterGPA;

  if (
    gpa === undefined ||
    gpa === null ||
    gpa === "" ||
    !Number.isFinite(Number(gpa)) ||
    Number(gpa) < 0 ||
    Number(gpa) > 4
  ) {
    errors.push("semesterGPA must be a number between 0.00 and 4.00.");
  } else if (!/^\d+(\.\d{1,2})?$/.test(String(gpa))) {
    errors.push("semesterGPA must have at most 2 decimal places.");
  }

  // Validate correction reason
  if (typeof body.reason !== "string" || !body.reason.trim()) {
    errors.push("reason is required.");
  } else if (
    body.reason.trim().length < 5 ||
    body.reason.trim().length > 500
  ) {
    errors.push("reason must contain between 5 and 500 characters.");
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
      semesterGPA: Number(gpa),
      reason: body.reason.trim(),
    },
  };
}
