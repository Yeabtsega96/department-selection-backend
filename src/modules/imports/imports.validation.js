
const ALLOWED_IMPORT_TYPES = ["STUDENT", "SEMESTER_GPA"];

const ALLOWED_GENDERS = ["MALE", "FEMALE"];

const REQUIRED_FIELDS = {
  STUDENT: [
    "name",
    "universityStudentId",
    "gender",
    "enrollmentYear",
  ],

  SEMESTER_GPA: [
    "universityStudentId",
    "semesterGPA",
  ],
};

const STUDENT_REGION_FIELDS = ["regionCode", "regionName"];

/**
 * Normalize text values.
 */
function normalizeString(value) {
  if (value === null || value === undefined) {
    return "";
  }

  return String(value).trim();
}

/**
 * Create a validation error.
 */
function createValidationError(message) {
  const error = new Error(message);
  error.statusCode = 400;
  return error;
}

/**
 * Validate import type.
 */
export function validateImportType(importType) {
  if (!ALLOWED_IMPORT_TYPES.includes(importType)) {
    throw createValidationError(
      "Invalid import type. Allowed types: STUDENT, SEMESTER_GPA."
    );
  }

  return importType;
}

/**
 * Validate required columns.
 *
 * Unknown columns are allowed and ignored.
 */
export function validateImportHeaders({
  importType,
  headers,
}) {
  validateImportType(importType);

  if (!Array.isArray(headers) || headers.length === 0) {
    throw createValidationError(
      "No column headers found in the file."
    );
  }

  const normalizedHeaders = headers.map((header) =>
    normalizeString(header)
  );

  const missingFields = REQUIRED_FIELDS[importType].filter(
    (field) => !normalizedHeaders.includes(field)
  );

  if (missingFields.length > 0) {
    throw createValidationError(
      `Missing required columns: ${missingFields.join(", ")}.`
    );
  }

  // Student imports must contain at least one region column.
  if (
    importType === "STUDENT" &&
    !STUDENT_REGION_FIELDS.some((field) =>
      normalizedHeaders.includes(field)
    )
  ) {
    throw createValidationError(
      "Student import must contain either regionCode or regionName column."
    );
  }

  return true;
}

/**
 * Validate student import row.
 */
function validateStudentRow(rowData) {
  const errors = [];

  const name = normalizeString(rowData.name);

  const universityStudentId = normalizeString(
    rowData.universityStudentId
  );

  const gender = normalizeString(rowData.gender).toUpperCase();

  const regionCode = normalizeString(
    rowData.regionCode
  ).toUpperCase();

  const regionName = normalizeString(
    rowData.regionName
  );

  const enrollmentYear = normalizeString(
    rowData.enrollmentYear
  );

  if (!name) {
    errors.push("Name is required.");
  } else if (name.length < 2 || name.length > 100) {
    errors.push(
      "Name must contain between 2 and 100 characters."
    );
  }

  if (!universityStudentId) {
    errors.push("University student ID is required.");
  } else if (universityStudentId.length > 50) {
    errors.push(
      "University student ID cannot exceed 50 characters."
    );
  }

  if (!ALLOWED_GENDERS.includes(gender)) {
    errors.push("Gender must be MALE or FEMALE.");
  }

  if (!regionCode && !regionName) {
    errors.push(
      "Either regionCode or regionName is required."
    );
  }

  if (regionCode.length > 50) {
    errors.push("Region code cannot exceed 50 characters.");
  }

  if (regionName.length > 100) {
    errors.push("Region name cannot exceed 100 characters.");
  }

  if (!/^\d{4}$/.test(enrollmentYear)) {
    errors.push(
      "Enrollment year must be a valid four-digit year."
    );
  }

  return {
    isValid: errors.length === 0,
    errors,

    // Only supported student fields are returned.
    data: {
      name,
      universityStudentId,
      gender,
      regionCode: regionCode || null,
      regionName: regionName || null,
      enrollmentYear: /^\d{4}$/.test(enrollmentYear)
        ? Number(enrollmentYear)
        : null,
    },
  };
}

/**
 * Validate semester GPA import row.
 */
function validateSemesterGpaRow(rowData) {
  const errors = [];

  const universityStudentId = normalizeString(
    rowData.universityStudentId
  );

  const rawGpa = normalizeString(rowData.semesterGPA);

  if (!universityStudentId) {
    errors.push("University student ID is required.");
  } else if (universityStudentId.length > 50) {
    errors.push(
      "University student ID cannot exceed 50 characters."
    );
  }

  const semesterGPA = Number(rawGpa);

  if (rawGpa === "" || !Number.isFinite(semesterGPA)) {
    errors.push("Semester GPA must be a valid number.");
  } else if (semesterGPA < 0 || semesterGPA > 4) {
    errors.push("Semester GPA must be between 0 and 4.");
  } else if (!/^\d+(\.\d{1,2})?$/.test(rawGpa)) {
    errors.push(
      "Semester GPA can have at most two decimal places."
    );
  }

  return {
    isValid: errors.length === 0,
    errors,

    // Only supported GPA fields are returned.
    data: {
      universityStudentId,
      semesterGPA: Number.isFinite(semesterGPA)
        ? semesterGPA
        : null,
    },
  };
}

/**
 * Validate one imported row.
 */
export function validateImportRow({
  importType,
  rowData,
}) {
  validateImportType(importType);

  if (
    !rowData ||
    typeof rowData !== "object" ||
    Array.isArray(rowData)
  ) {
    return {
      isValid: false,
      errors: ["Invalid row data."],
      data: null,
    };
  }

  switch (importType) {
    case "STUDENT":
      return validateStudentRow(rowData);

    case "SEMESTER_GPA":
      return validateSemesterGpaRow(rowData);

    default:
      return {
        isValid: false,
        errors: ["Unsupported import type."],
        data: null,
      };
  }
}


/**
 * Validate all parsed rows.
 *
 * Unknown spreadsheet columns are ignored.
 * Only normalized, supported fields are retained.
 */
export function validateImportRows({
  importType,
  rows,
}) {
  validateImportType(importType);

  if (!Array.isArray(rows) || rows.length === 0) {
    const error = new Error("No rows found to validate.");
    error.statusCode = 400;
    throw error;
  }

  const results = rows.map((row) => {
    const validation = validateImportRow({
      importType,
      rowData: row.rowData,
    });

    return {
      rowNumber: row.rowNumber,

      // Keep only fields recognized by the validator.
      // Extra spreadsheet columns are discarded.
      rowData: validation.data ?? {},

      status: validation.isValid ? "VALID" : "INVALID",
      errors: validation.errors,
      normalizedData: validation.data,
    };
  });

  return {
    totalRows: results.length,
    validRows: results.filter(
      (row) => row.status === "VALID",
    ).length,
    invalidRows: results.filter(
      (row) => row.status === "INVALID",
    ).length,
    rows: results,
  };
}

