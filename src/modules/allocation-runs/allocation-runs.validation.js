
const ALLOWED_STATUSES = [
  "PENDING",
  "RUNNING",
  "COMPLETED",
  "FAILED",
];

const ALLOWED_SORT_FIELDS = [
  "runNumber",
  "status",
  "createdAt",
  "startedAt",
  "completedAt",
];

const ALLOWED_SORT_ORDERS = ["asc", "desc"];

const DEFAULT_PAGE = 1;
const DEFAULT_LIMIT = 10;
const MAX_LIMIT = 100;

// Reusable ID validation
const isValidId = (value) => {
  return (
    typeof value === "string" &&
    value.trim().length > 0
  );
};

// Create allocation run
export const validateCreateAllocationRun = (body = {}) => {
  const errors = [];

  const { selectionPeriodId, algorithmVersion } = body;

  if (!isValidId(selectionPeriodId)) {
    errors.push("A valid selectionPeriodId is required.");
  }

   // Algorithm version
  if (
    algorithmVersion !== undefined &&
    (typeof algorithmVersion !== "string" ||
      !algorithmVersion.trim())
  ) {
    errors.push("Algorithm version must be a non-empty string.");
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
      algorithmVersion: algorithmVersion?.trim() || "1.0.0",
    },
  };
};

// Execute allocation run
export const validateExecuteAllocationRun = (params = {}) => {
  const errors = [];

  const { id } = params;

  if (!isValidId(id)) {
    errors.push("A valid allocation run ID is required.");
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
};

// Validate allocation run ID
export const validateAllocationRunId = (params = {}) => {
  const errors = [];

  const { id } = params;

  if (!isValidId(id)) {
    errors.push("A valid allocation run ID is required.");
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
};

// Get allocation runs
export const validateGetAllocationRuns = (query = {}) => {
  const errors = [];

  const {
    selectionPeriodId,
    status,
    page = DEFAULT_PAGE,
    limit = DEFAULT_LIMIT,
    sortBy = "createdAt",
    sortOrder = "desc",
  } = query;

  // Selection period ID
  if (
    selectionPeriodId !== undefined &&
    !isValidId(selectionPeriodId)
  ) {
    errors.push("selectionPeriodId must be a valid ID.");
  }

  // Status
  const normalizedStatus =
    typeof status === "string"
      ? status.trim().toUpperCase()
      : status;

  if (
    normalizedStatus !== undefined &&
    !ALLOWED_STATUSES.includes(normalizedStatus)
  ) {
    errors.push(
      `status must be one of: ${ALLOWED_STATUSES.join(", ")}.`
    );
  }

  // Page
  const parsedPage = Number(page);

  if (
    !Number.isInteger(parsedPage) ||
    parsedPage < 1
  ) {
    errors.push("page must be a positive integer.");
  }

  // Limit
  const parsedLimit = Number(limit);

  if (
    !Number.isInteger(parsedLimit) ||
    parsedLimit < 1 ||
    parsedLimit > MAX_LIMIT
  ) {
    errors.push(`limit must be between 1 and ${MAX_LIMIT}.`);
  }

  // Sort field
  if (!ALLOWED_SORT_FIELDS.includes(sortBy)) {
    errors.push(
      `sortBy must be one of: ${ALLOWED_SORT_FIELDS.join(", ")}.`
    );
  }

  // Sort order
  const normalizedSortOrder =
    typeof sortOrder === "string"
      ? sortOrder.trim().toLowerCase()
      : sortOrder;

  if (!ALLOWED_SORT_ORDERS.includes(normalizedSortOrder)) {
    errors.push(
      `sortOrder must be one of: ${ALLOWED_SORT_ORDERS.join(", ")}.`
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
      selectionPeriodId:
        selectionPeriodId?.trim() || undefined,
      status: normalizedStatus,
      page: parsedPage,
      limit: parsedLimit,
      sortBy,
      sortOrder: normalizedSortOrder,
    },
  };
};

// Get allocation run results
export const validateGetAllocationRunResults = (params = {}, query = {}) => {
  const errors = [];

  const { id } = params;
  const {
    status,
    departmentId,
    page = DEFAULT_PAGE,
    limit = DEFAULT_LIMIT,
  } = query;

  if (!isValidId(id)) {
    errors.push("A valid allocation run ID is required.");
  }

  const normalizedStatus =
    typeof status === "string"
      ? status.trim().toUpperCase()
      : status;

  const allowedResultStatuses = [
    "ALLOCATED",
    "UNALLOCATED",
  ];

  if (
    normalizedStatus !== undefined &&
    !allowedResultStatuses.includes(normalizedStatus)
  ) {
    errors.push(
      `status must be one of: ${allowedResultStatuses.join(", ")}.`
    );
  }

  if (
    departmentId !== undefined &&
    !isValidId(departmentId)
  ) {
    errors.push("departmentId must be a valid ID.");
  }

  const parsedPage = Number(page);
  const parsedLimit = Number(limit);

  if (!Number.isInteger(parsedPage) || parsedPage < 1) {
    errors.push("page must be a positive integer.");
  }

  if (
    !Number.isInteger(parsedLimit) ||
    parsedLimit < 1 ||
    parsedLimit > MAX_LIMIT
  ) {
    errors.push(`limit must be between 1 and ${MAX_LIMIT}.`);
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
      status: normalizedStatus,
      departmentId: departmentId?.trim() || undefined,
      page: parsedPage,
      limit: parsedLimit,
    },
  };
};

// Get allocation run snapshots and evaluations
export const validateGetAllocationRunDetails = (params = {}, query = {}) => {
  const errors = [];

  const { id } = params;
  const {
    page = DEFAULT_PAGE,
    limit = DEFAULT_LIMIT,
  } = query;

  if (!isValidId(id)) {
    errors.push("A valid allocation run ID is required.");
  }

  const parsedPage = Number(page);
  const parsedLimit = Number(limit);

  if (!Number.isInteger(parsedPage) || parsedPage < 1) {
    errors.push("page must be a positive integer.");
  }

  if (
    !Number.isInteger(parsedLimit) ||
    parsedLimit < 1 ||
    parsedLimit > MAX_LIMIT
  ) {
    errors.push(`limit must be between 1 and ${MAX_LIMIT}.`);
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
      page: parsedPage,
      limit: parsedLimit,
    },
  };
};
