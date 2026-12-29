
const USER_ROLES = [
  "ADMIN",
  "DEAN",
  "COORDINATOR",
  "DEPARTMENT_HEAD",
  "SCIENTIFIC_DIRECTOR",
  "STUDENT",
];

function isValidString(value) {
  return typeof value === "string" && value.trim().length > 0;
}

function validateOptionalString(value, field, errors) {
  if (value !== undefined && value !== null && typeof value !== "string") {
    errors.push(`${field} must be a string.`);
  }
}

function validatePositiveInteger(value, field, errors, min = 0) {
  if (
    value !== undefined &&
    (!Number.isInteger(Number(value)) || Number(value) < min)
  ) {
    errors.push(`${field} must be an integer greater than or equal to ${min}.`);
  }
}

function validateBoolean(value, field, errors) {
  if (
    value !== undefined &&
    typeof value !== "boolean" &&
    value !== "true" &&
    value !== "false"
  ) {
    errors.push(`${field} must be a boolean.`);
  }
}

function validateTargetRoles(targetRoles, errors) {
  if (targetRoles === undefined) return;

  if (!Array.isArray(targetRoles)) {
    errors.push("targetRoles must be an array.");
    return;
  }

  const invalidRoles = targetRoles.filter(
    (role) => !USER_ROLES.includes(role)
  );

  if (invalidRoles.length > 0) {
    errors.push(`Invalid target roles: ${invalidRoles.join(", ")}.`);
  }

  if (new Set(targetRoles).size !== targetRoles.length) {
    errors.push("targetRoles must not contain duplicate roles.");
  }
}

// --------------------------------------------------
// CATEGORY VALIDATIONS
// --------------------------------------------------

export function validateCreateHelpCategory(body = {}) {
  const errors = [];

  const {
    name,
    description,
    icon,
    sortOrder,
  } = body;

  if (!isValidString(name)) {
    errors.push("Category name is required.");
  } else if (name.trim().length > 100) {
    errors.push("Category name cannot exceed 100 characters.");
  }

  validateOptionalString(description, "description", errors);
  validateOptionalString(icon, "icon", errors);

  if (description && description.length > 2000) {
    errors.push("Description cannot exceed 2000 characters.");
  }

  if (icon && icon.length > 100) {
    errors.push("Icon cannot exceed 100 characters.");
  }

  validatePositiveInteger(sortOrder, "sortOrder", errors);

  if (errors.length > 0) {
    return { valid: false, errors };
  }

  return {
    valid: true,
    data: {
      name: name.trim(),
      description: description?.trim() || undefined,
      icon: icon?.trim() || undefined,
      sortOrder: sortOrder === undefined ? 0 : Number(sortOrder),
    },
  };
}

export function validateUpdateHelpCategory(body = {}) {
  const errors = [];
  const data = {};

  if (Object.keys(body).length === 0) {
    errors.push("At least one field is required for updating a category.");
  }

  if (body.name !== undefined) {
    if (!isValidString(body.name)) {
      errors.push("Category name cannot be empty.");
    } else if (body.name.trim().length > 100) {
      errors.push("Category name cannot exceed 100 characters.");
    } else {
      data.name = body.name.trim();
    }
  }

  if (body.description !== undefined) {
    if (body.description !== null && typeof body.description !== "string") {
      errors.push("description must be a string or null.");
    } else if (body.description?.length > 2000) {
      errors.push("Description cannot exceed 2000 characters.");
    } else {
      data.description = body.description?.trim() || null;
    }
  }

  if (body.icon !== undefined) {
    if (body.icon !== null && typeof body.icon !== "string") {
      errors.push("icon must be a string or null.");
    } else if (body.icon?.length > 100) {
      errors.push("Icon cannot exceed 100 characters.");
    } else {
      data.icon = body.icon?.trim() || null;
    }
  }

  if (body.sortOrder !== undefined) {
    validatePositiveInteger(body.sortOrder, "sortOrder", errors);

    if (Number.isInteger(Number(body.sortOrder)) && Number(body.sortOrder) >= 0) {
      data.sortOrder = Number(body.sortOrder);
    }
  }

  if (body.isActive !== undefined) {
    validateBoolean(body.isActive, "isActive", errors);

    if (
      typeof body.isActive === "boolean" ||
      body.isActive === "true" ||
      body.isActive === "false"
    ) {
      data.isActive = body.isActive === true || body.isActive === "true";
    }
  }

  if (errors.length > 0) {
    return { valid: false, errors };
  }

  return { valid: true, data };
}

// --------------------------------------------------
// ARTICLE VALIDATIONS
// --------------------------------------------------

export function validateCreateHelpArticle(body = {}) {
  const errors = [];

  const {
    title,
    summary,
    content,
    categoryId,
    targetRoles = [],
    isPinned = false,
  } = body;

  if (!isValidString(title)) {
    errors.push("Article title is required.");
  } else if (title.trim().length > 200) {
    errors.push("Article title cannot exceed 200 characters.");
  }

  if (!isValidString(content)) {
    errors.push("Article content is required.");
  }

  if (!isValidString(categoryId)) {
    errors.push("categoryId is required.");
  }

  validateOptionalString(summary, "summary", errors);

  if (summary && summary.length > 5000) {
    errors.push("Summary cannot exceed 5000 characters.");
  }

  validateTargetRoles(targetRoles, errors);
  validateBoolean(isPinned, "isPinned", errors);

  if (errors.length > 0) {
    return { valid: false, errors };
  }

  return {
    valid: true,
    data: {
      title: title.trim(),
      summary: summary?.trim() || undefined,
      content: content.trim(),
      categoryId: categoryId.trim(),
      targetRoles,
      isPinned: isPinned === true || isPinned === "true",
    },
  };
}

export function validateUpdateHelpArticle(body = {}) {
  const errors = [];
  const data = {};

  if (Object.keys(body).length === 0) {
    errors.push("At least one field is required for updating an article.");
  }

  if (body.title !== undefined) {
    if (!isValidString(body.title)) {
      errors.push("Article title cannot be empty.");
    } else if (body.title.trim().length > 200) {
      errors.push("Article title cannot exceed 200 characters.");
    } else {
      data.title = body.title.trim();
    }
  }

  if (body.summary !== undefined) {
    if (body.summary !== null && typeof body.summary !== "string") {
      errors.push("summary must be a string or null.");
    } else if (body.summary?.length > 5000) {
      errors.push("Summary cannot exceed 5000 characters.");
    } else {
      data.summary = body.summary?.trim() || null;
    }
  }

  if (body.content !== undefined) {
    if (!isValidString(body.content)) {
      errors.push("Article content cannot be empty.");
    } else {
      data.content = body.content.trim();
    }
  }

  if (body.categoryId !== undefined) {
    if (!isValidString(body.categoryId)) {
      errors.push("categoryId cannot be empty.");
    } else {
      data.categoryId = body.categoryId.trim();
    }
  }

  if (body.targetRoles !== undefined) {
    validateTargetRoles(body.targetRoles, errors);
    data.targetRoles = body.targetRoles;
  }

  if (body.isPinned !== undefined) {
    validateBoolean(body.isPinned, "isPinned", errors);

    if (
      typeof body.isPinned === "boolean" ||
      body.isPinned === "true" ||
      body.isPinned === "false"
    ) {
      data.isPinned =
        body.isPinned === true || body.isPinned === "true";
    }
  }

  if (errors.length > 0) {
    return { valid: false, errors };
  }

  return { valid: true, data };
}

// --------------------------------------------------
// QUERY VALIDATIONS
// --------------------------------------------------

export function validateHelpListQuery(query = {}) {
  const errors = [];

  const {
    page = "1",
    limit = "10",
    search,
    categoryId,
    isPinned,
    isActive,
  } = query;

  validatePositiveInteger(page, "page", errors, 1);
  validatePositiveInteger(limit, "limit", errors, 1);

  if (Number(limit) > 100) {
    errors.push("limit cannot exceed 100.");
  }

  validateOptionalString(search, "search", errors);
  validateOptionalString(categoryId, "categoryId", errors);
  validateBoolean(isPinned, "isPinned", errors);
  validateBoolean(isActive, "isActive", errors);

  if (errors.length > 0) {
    return { valid: false, errors };
  }

  return {
    valid: true,
    data: {
      page: Number(page),
      limit: Number(limit),
      search: search?.trim() || undefined,
      categoryId: categoryId?.trim() || undefined,
      isPinned:
        isPinned === undefined
          ? undefined
          : isPinned === true || isPinned === "true",
      isActive:
        isActive === undefined
          ? undefined
          : isActive === true || isActive === "true",
    },
  };
}
