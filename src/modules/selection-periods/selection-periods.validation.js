
const ALLOWED_TYPES = [
  "REGULAR",
  "ADDITIONAL",
  "SPECIAL",
];

const ALLOWED_GPA_STAGES = [
  "FIRST_COLLECTION",
  "SECOND_COLLECTION",
];

const ALLOWED_STATUSES = [
  "DRAFT",
  "UPCOMING",
  "OPEN",
  "CLOSED",
  "COMPLETED",
  "CANCELLED",
];

const DATE_FIELDS = [
  "preferenceStartDate",
  "preferenceEndDate",
  "latePreferenceStartDate",
  "latePreferenceEndDate",
  "reconsiderationStartDate",
  "reconsiderationEndDate",
];

/* =========================================================
   HELPERS
========================================================= */

function isValidObject(body) {
  return (
    body !== null &&
    typeof body === "object" &&
    !Array.isArray(body)
  );
}

function validateDateField(value, fieldName, errors) {
  if (value === undefined || value === null || value === "") {
    return;
  }

  if (typeof value !== "string" && !(value instanceof Date)) {
    errors.push(`${fieldName} must be a valid date.`);
    return;
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    errors.push(`${fieldName} must be a valid date.`);
  }
}

function normalizeDate(value) {
  if (value === undefined || value === null || value === "") {
    return null;
  }

  return new Date(value);
}

/* =========================================================
   DATE VALIDATION
========================================================= */

function validateDateRanges(body, errors) {
  const ranges = [
    {
      start: "preferenceStartDate",
      end: "preferenceEndDate",
      label: "Preference submission",
    },
    {
      start: "latePreferenceStartDate",
      end: "latePreferenceEndDate",
      label: "Late preference submission",
    },
    {
      start: "reconsiderationStartDate",
      end: "reconsiderationEndDate",
      label: "Reconsideration",
    },
  ];

  for (const range of ranges) {
    const start = body[range.start];
    const end = body[range.end];

    if (!start || !end) continue;

    const startDate = new Date(start);
    const endDate = new Date(end);

    if (
      !Number.isNaN(startDate.getTime()) &&
      !Number.isNaN(endDate.getTime()) &&
      startDate >= endDate
    ) {
      errors.push(
        `${range.label} start date must be before its end date.`,
      );
    }
  }

  const preferenceEnd = body.preferenceEndDate;
  const lateStart = body.latePreferenceStartDate;

  if (preferenceEnd && lateStart) {
    const normalEndDate = new Date(preferenceEnd);
    const lateStartDate = new Date(lateStart);

    if (
      !Number.isNaN(normalEndDate.getTime()) &&
      !Number.isNaN(lateStartDate.getTime()) &&
      lateStartDate < normalEndDate
    ) {
      errors.push(
        "Late preference submission cannot start before normal preference submission ends.",
      );
    }
  }

  const lateEnd = body.latePreferenceEndDate || preferenceEnd;
  const reconsiderationStart = body.reconsiderationStartDate;

  if (lateEnd && reconsiderationStart) {
    const lateEndDate = new Date(lateEnd);
    const reconsiderationDate = new Date(reconsiderationStart);

    if (
      !Number.isNaN(lateEndDate.getTime()) &&
      !Number.isNaN(reconsiderationDate.getTime()) &&
      reconsiderationDate < lateEndDate
    ) {
      errors.push(
        "Reconsideration cannot start before the preference submission period ends.",
      );
    }
  }
}

function validateSelectionPeriodDates(body, errors) {
  for (const field of DATE_FIELDS) {
    validateDateField(body[field], field, errors);
  }

  validateDateRanges(body, errors);
}

/* =========================================================
   PREFERENCE CONFIGURATION
========================================================= */

function validatePreferenceConfiguration(body, errors) {
  if (
    body.maxPreferences !== undefined &&
    (!Number.isInteger(body.maxPreferences) ||
      body.maxPreferences < 1)
  ) {
    errors.push(
      "Maximum preferences must be a positive integer.",
    );
  }

  if (
    body.maxPreferenceUpdates !== undefined &&
    (!Number.isInteger(body.maxPreferenceUpdates) ||
      body.maxPreferenceUpdates < 0)
  ) {
    errors.push(
      "Maximum preference updates must be zero or a positive integer.",
    );
  }
}

/* =========================================================
   COMMON FIELD VALIDATION
========================================================= */

function validateSelectionPeriodFields(
  body,
  errors,
  isUpdate = false,
) {
  const {
    academicYearId,
    name,
    type,
    description,
    requiredGpaStage,
  } = body;

  if (!isUpdate || academicYearId !== undefined) {
    if (
      typeof academicYearId !== "string" ||
      academicYearId.trim().length === 0
    ) {
      errors.push("Academic year ID is required.");
    }
  }

  if (!isUpdate || name !== undefined) {
    if (
      typeof name !== "string" ||
      name.trim().length < 3 ||
      name.trim().length > 100
    ) {
      errors.push(
        "Selection period name must be between 3 and 100 characters.",
      );
    }
  }

  if (!isUpdate || type !== undefined) {
    if (!ALLOWED_TYPES.includes(type)) {
      errors.push(
        `Selection period type must be one of: ${ALLOWED_TYPES.join(", ")}.`,
      );
    }
  }

  if (
    description !== undefined &&
    description !== null &&
    (typeof description !== "string" ||
      description.length > 1000)
  ) {
    errors.push(
      "Description must be a string with a maximum of 1000 characters.",
    );
  }

  if (!isUpdate || requiredGpaStage !== undefined) {
    if (!ALLOWED_GPA_STAGES.includes(requiredGpaStage)) {
      errors.push(
        `Required GPA stage must be one of: ${ALLOWED_GPA_STAGES.join(", ")}.`,
      );
    }
  }
}

/* =========================================================
   DATA NORMALIZATION
========================================================= */

function normalizeSelectionPeriodData(body) {
  const data = {};

  if (body.academicYearId !== undefined) {
    data.academicYearId = body.academicYearId.trim();
  }

  if (body.name !== undefined) {
    data.name = body.name.trim();
  }

  if (body.type !== undefined) {
    data.type = body.type;
  }

  if (body.description !== undefined) {
    data.description =
      body.description === null
        ? null
        : body.description.trim();
  }

  if (body.requiredGpaStage !== undefined) {
    data.requiredGpaStage = body.requiredGpaStage;
  }

  for (const field of DATE_FIELDS) {
    if (body[field] !== undefined) {
      data[field] = normalizeDate(body[field]);
    }
  }

  if (body.maxPreferences !== undefined) {
    data.maxPreferences = body.maxPreferences;
  }

  if (body.maxPreferenceUpdates !== undefined) {
    data.maxPreferenceUpdates = body.maxPreferenceUpdates;
  }

  return data;
}

/* =========================================================
   CREATE VALIDATION
========================================================= */

export function validateCreateSelectionPeriod(body) {
  const errors = [];

  if (!isValidObject(body)) {
    return {
      valid: false,
      errors: ["Request body must be a valid object."],
    };
  }

  validateSelectionPeriodFields(body, errors);
  validateSelectionPeriodDates(body, errors);
  validatePreferenceConfiguration(body, errors);

  if (errors.length > 0) {
    return {
      valid: false,
      errors,
    };
  }

  return {
    valid: true,
    data: normalizeSelectionPeriodData(body),
  };
}

/* =========================================================
   UPDATE VALIDATION
========================================================= */

export function validateUpdateSelectionPeriod(body) {
  const errors = [];

  if (!isValidObject(body)) {
    return {
      valid: false,
      errors: ["Request body must be a valid object."],
    };
  }

  const allowedFields = [
    "academicYearId",
    "name",
    "type",
    "description",
    ...DATE_FIELDS,
    "maxPreferences",
    "maxPreferenceUpdates",
    "requiredGpaStage",
  ];

  const suppliedFields = Object.keys(body);

  if (suppliedFields.length === 0) {
    errors.push(
      "At least one field must be provided for updating.",
    );
  }

  const invalidFields = suppliedFields.filter(
    (field) => !allowedFields.includes(field),
  );

  if (invalidFields.length > 0) {
    errors.push(
      `These fields cannot be updated: ${invalidFields.join(", ")}.`,
    );
  }

  validateSelectionPeriodFields(body, errors, true);
  validateSelectionPeriodDates(body, errors);
  validatePreferenceConfiguration(body, errors);

  if (errors.length > 0) {
    return {
      valid: false,
      errors,
    };
  }

  return {
    valid: true,
    data: normalizeSelectionPeriodData(body),
  };
}

/* =========================================================
   ID VALIDATION
========================================================= */

export function validateSelectionPeriodId(id) {
  const errors = [];

  if (typeof id !== "string" || id.trim().length === 0) {
    errors.push("A valid selection period ID is required.");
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
      id: id.trim(),
    },
  };
}

/* =========================================================
   LIST / FILTER VALIDATION
========================================================= */

export function validateGetSelectionPeriods(query) {
  const errors = [];

  if (!isValidObject(query)) {
    return {
      valid: false,
      errors: ["Query parameters must be a valid object."],
    };
  }

  const {
    page,
    limit,
    status,
    type,
    academicYearId,
  } = query;

  if (
    page !== undefined &&
    (!/^\d+$/.test(String(page)) || Number(page) < 1)
  ) {
    errors.push("Page must be a positive integer.");
  }

  if (
    limit !== undefined &&
    (!/^\d+$/.test(String(limit)) ||
      Number(limit) < 1 ||
      Number(limit) > 100)
  ) {
    errors.push("Limit must be between 1 and 100.");
  }

  if (
    status !== undefined &&
    !ALLOWED_STATUSES.includes(status)
  ) {
    errors.push(
      `Status must be one of: ${ALLOWED_STATUSES.join(", ")}.`,
    );
  }

  if (
    type !== undefined &&
    !ALLOWED_TYPES.includes(type)
  ) {
    errors.push(
      `Type must be one of: ${ALLOWED_TYPES.join(", ")}.`,
    );
  }

  if (
    academicYearId !== undefined &&
    (typeof academicYearId !== "string" ||
      academicYearId.trim().length === 0)
  ) {
    errors.push("Academic year ID must be a valid string.");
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
      ...(page !== undefined && { page: Number(page) }),
      ...(limit !== undefined && { limit: Number(limit) }),
      ...(status !== undefined && { status }),
      ...(type !== undefined && { type }),
      ...(academicYearId !== undefined && {
        academicYearId: academicYearId.trim(),
      }),
    },
  };
}
