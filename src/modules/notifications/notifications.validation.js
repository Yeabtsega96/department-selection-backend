
const MAX_LIMIT = 100;

function validatePositiveInteger(value, field, errors, defaultValue) {
  if (value === undefined) {
    return defaultValue;
  }

  const parsed = Number(value);

  if (
    !Number.isInteger(parsed) ||
    parsed < 1
  ) {
    errors.push(`${field} must be a positive integer.`);
    return defaultValue;
  }

  return parsed;
}

export function validateNotificationListQuery(query) {
  const errors = [];

  const page = validatePositiveInteger(
    query.page,
    "page",
    errors,
    1
  );

  const limit = validatePositiveInteger(
    query.limit,
    "limit",
    errors,
    10
  );

  if (limit > MAX_LIMIT) {
    errors.push(`limit cannot exceed ${MAX_LIMIT}.`);
  }

  let isRead;

  if (query.isRead !== undefined) {
    if (query.isRead === "true" || query.isRead === true) {
      isRead = true;
    } else if (
      query.isRead === "false" ||
      query.isRead === false
    ) {
      isRead = false;
    } else {
      errors.push("isRead must be true or false.");
    }
  }

  return {
    isValid: errors.length === 0,
    errors,
    data: {
      page,
      limit,
      isRead,
    },
  };
}

export function validateNotificationIdParams(params) {
  const errors = [];

  if (
    typeof params.notificationId !== "string" ||
    !params.notificationId.trim()
  ) {
    errors.push("Valid notificationId is required.");
  }

  return {
    isValid: errors.length === 0,
    errors,
    data: {
      notificationId: params.notificationId?.trim(),
    },
  };
}
