
const ADDITIONAL_POINT_CATEGORIES = [
  "DISABILITY",
  "FEMALE_AFFIRMATIVE_ACTION",
  "DEVELOPING_REGION",
  "ADDITIONAL_QUALIFICATION",
  "OTHER",
];

const DEFAULT_PREFERENCE_SCORES = [
  { preferenceRank: 1, points: 100 },
  { preferenceRank: 2, points: 70 },
  { preferenceRank: 3, points: 40 },
];

const MAX_POINTS = 999.99;

const isValidId = (value) =>
  typeof value === "string" && value.trim().length > 0;

const isValidNumber = (value) => {
  if (value === null || value === undefined || value === "") {
    return false;
  }

  return Number.isFinite(Number(value));
};

const parseNumber = (value) => Number(value);

const validatePoints = (points, fieldName, errors) => {
  if (!isValidNumber(points)) {
    errors.push(`${fieldName} must be a valid number.`);
    return null;
  }

  const parsedPoints = parseNumber(points);

  if (parsedPoints < 0 || parsedPoints > MAX_POINTS) {
    errors.push(
      `${fieldName} must be between 0 and ${MAX_POINTS}.`
    );
    return null;
  }

  if (!/^\d+(\.\d{1,2})?$/.test(String(points).trim())) {
    errors.push(`${fieldName} must have at most 2 decimal places.`);
    return null;
  }

  return parsedPoints;
};

// Validate preference scores
const validatePreferenceScores = (preferenceScores, errors) => {
  if (!Array.isArray(preferenceScores)) {
    errors.push("preferenceScores must be an array.");
    return [];
  }

  if (preferenceScores.length === 0) {
    errors.push("At least one preference score is required.");
    return [];
  }

  const normalizedScores = [];
  const usedRanks = new Set();

  preferenceScores.forEach((score, index) => {
    const field = `preferenceScores[${index}]`;

    if (!score || typeof score !== "object" || Array.isArray(score)) {
      errors.push(`${field} must be an object.`);
      return;
    }

    const { preferenceRank, points } = score;

    const rank = Number(preferenceRank);

    if (
      !Number.isInteger(rank) ||
      rank < 1
    ) {
      errors.push(
        `${field}.preferenceRank must be a positive integer.`
      );
    } else if (usedRanks.has(rank)) {
      errors.push(
        `${field}.preferenceRank must not be duplicated.`
      );
    } else {
      usedRanks.add(rank);
    }

    const normalizedPoints = validatePoints(
      points,
      `${field}.points`,
      errors
    );

    if (
      Number.isInteger(rank) &&
      rank > 0 &&
      normalizedPoints !== null
    ) {
      normalizedScores.push({
        preferenceRank: rank,
        points: normalizedPoints,
      });
    }
  });

  return normalizedScores.sort(
    (a, b) => a.preferenceRank - b.preferenceRank
  );
};

// Validate additional point rules
const validateAdditionalRules = (additionalRules, errors) => {
  if (!Array.isArray(additionalRules)) {
    errors.push("additionalRules must be an array.");
    return [];
  }

  const normalizedRules = [];
  const usedCategories = new Set();

  additionalRules.forEach((rule, index) => {
    const field = `additionalRules[${index}]`;

    if (!rule || typeof rule !== "object" || Array.isArray(rule)) {
      errors.push(`${field} must be an object.`);
      return;
    }

    const {
      category,
      points,
      isEnabled = true,
      description,
    } = rule;

    const normalizedCategory =
      typeof category === "string"
        ? category.trim().toUpperCase()
        : category;

    if (!ADDITIONAL_POINT_CATEGORIES.includes(normalizedCategory)) {
      errors.push(
        `${field}.category must be one of: ${ADDITIONAL_POINT_CATEGORIES.join(", ")}.`
      );
    } else if (usedCategories.has(normalizedCategory)) {
      errors.push(
        `${field}.category must not be duplicated.`
      );
    } else {
      usedCategories.add(normalizedCategory);
    }

    const normalizedPoints = validatePoints(
      points,
      `${field}.points`,
      errors
    );

    if (typeof isEnabled !== "boolean") {
      errors.push(`${field}.isEnabled must be a boolean.`);
    }

    if (
      description !== undefined &&
      description !== null &&
      typeof description !== "string"
    ) {
      errors.push(`${field}.description must be a string.`);
    }

    if (
      ADDITIONAL_POINT_CATEGORIES.includes(normalizedCategory) &&
      normalizedPoints !== null &&
      typeof isEnabled === "boolean" &&
      (
        description === undefined ||
        description === null ||
        typeof description === "string"
      )
    ) {
      normalizedRules.push({
        category: normalizedCategory,
        points: normalizedPoints,
        isEnabled,
        description: description?.trim() || null,
      });
    }
  });

  return normalizedRules;
};

// Validate create scoring configuration
export const validateCreateAllocationScoringConfig = (body = {}) => {
  const errors = [];

  const {
    selectionPeriodId,
    gpaWeight = 80,
    preferenceWeight = 20,
    maxGpaValue = 4,
    preferenceScores = DEFAULT_PREFERENCE_SCORES,
    additionalRules = [],
  } = body;

  if (!isValidId(selectionPeriodId)) {
    errors.push("A valid selectionPeriodId is required.");
  }

  const normalizedGpaWeight = validatePoints(
    gpaWeight,
    "gpaWeight",
    errors
  );

  const normalizedPreferenceWeight = validatePoints(
    preferenceWeight,
    "preferenceWeight",
    errors
  );

  if (
    normalizedGpaWeight !== null &&
    normalizedPreferenceWeight !== null &&
    normalizedGpaWeight + normalizedPreferenceWeight !== 100
  ) {
    errors.push("gpaWeight and preferenceWeight must total 100.");
  }

  if (!isValidNumber(maxGpaValue) || Number(maxGpaValue) <= 0) {
    errors.push("maxGpaValue must be greater than zero.");
  }

  if (
    isValidNumber(maxGpaValue) &&
    !/^\d+(\.\d{1,2})?$/.test(String(maxGpaValue).trim())
  ) {
    errors.push("maxGpaValue must have at most 2 decimal places.");
  }

  const normalizedPreferenceScores = validatePreferenceScores(
    preferenceScores,
    errors
  );

  const normalizedAdditionalRules = validateAdditionalRules(
    additionalRules,
    errors
  );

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
      gpaWeight: normalizedGpaWeight,
      preferenceWeight: normalizedPreferenceWeight,
      maxGpaValue: Number(maxGpaValue),
      preferenceScores: normalizedPreferenceScores,
      additionalRules: normalizedAdditionalRules,
    },
  };
};

// Validate update scoring configuration
export const validateUpdateAllocationScoringConfig = (body = {}) => {
  const errors = [];
  const data = {};

  const {
    gpaWeight,
    preferenceWeight,
    maxGpaValue,
  } = body;

  if (gpaWeight !== undefined) {
    data.gpaWeight = validatePoints(
      gpaWeight,
      "gpaWeight",
      errors
    );
  }

  if (preferenceWeight !== undefined) {
    data.preferenceWeight = validatePoints(
      preferenceWeight,
      "preferenceWeight",
      errors
    );
  }

  if (maxGpaValue !== undefined) {
    if (!isValidNumber(maxGpaValue) || Number(maxGpaValue) <= 0) {
      errors.push("maxGpaValue must be greater than zero.");
    } else if (
      !/^\d+(\.\d{1,2})?$/.test(String(maxGpaValue).trim())
    ) {
      errors.push("maxGpaValue must have at most 2 decimal places.");
    } else {
      data.maxGpaValue = Number(maxGpaValue);
    }
  }

  if (
    data.gpaWeight !== undefined &&
    data.preferenceWeight !== undefined &&
    data.gpaWeight + data.preferenceWeight !== 100
  ) {
    errors.push("gpaWeight and preferenceWeight must total 100.");
  }

  if (Object.keys(data).length === 0 && errors.length === 0) {
    errors.push("At least one field must be provided for update.");
  }

  if (errors.length > 0) {
    return {
      valid: false,
      errors,
    };
  }

  return {
    valid: true,
    data,
  };
};

// Validate adding preference scores
export const validateAddPreferenceScores = (body = {}) => {
  const errors = [];

  const preferenceScores = validatePreferenceScores(
    body.preferenceScores,
    errors
  );

  if (errors.length > 0) {
    return {
      valid: false,
      errors,
    };
  }

  return {
    valid: true,
    data: {
      preferenceScores,
    },
  };
};

// Validate updating one preference score
export const validateUpdatePreferenceScore = (body = {}) => {
  const errors = [];
  const data = {};

  if (body.preferenceRank !== undefined) {
    const rank = Number(body.preferenceRank);

    if (!Number.isInteger(rank) || rank < 1) {
      errors.push("preferenceRank must be a positive integer.");
    } else {
      data.preferenceRank = rank;
    }
  }

  if (body.points !== undefined) {
    data.points = validatePoints(
      body.points,
      "points",
      errors
    );
  }

  if (Object.keys(data).length === 0 && errors.length === 0) {
    errors.push("At least one field must be provided for update.");
  }

  if (errors.length > 0) {
    return {
      valid: false,
      errors,
    };
  }

  return {
    valid: true,
    data,
  };
};

// Validate preference score ID
export const validatePreferenceScoreId = (id) => {
  const errors = [];
  

  if (!isValidId(id)) {
    errors.push("A valid preference score ID is required.");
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

// Validate adding additional point rules
export const validateAddAdditionalPointRules = (body = {}) => {
  const errors = [];

  const additionalRules = validateAdditionalRules(
    body.additionalRules,
    errors
  );

  if (errors.length > 0) {
    return {
      valid: false,
      errors,
    };
  }

  return {
    valid: true,
    data: {
      additionalRules,
    },
  };
};

// Validate updating an additional point rule
export const validateUpdateAdditionalPointRule = (body = {}) => {
  const errors = [];
  const data = {};

  if (body.category !== undefined) {
    const category =
      typeof body.category === "string"
        ? body.category.trim().toUpperCase()
        : body.category;

    if (!ADDITIONAL_POINT_CATEGORIES.includes(category)) {
      errors.push(
        `category must be one of: ${ADDITIONAL_POINT_CATEGORIES.join(", ")}.`
      );
    } else {
      data.category = category;
    }
  }

  if (body.points !== undefined) {
    data.points = validatePoints(
      body.points,
      "points",
      errors
    );
  }

  if (body.isEnabled !== undefined) {
    if (typeof body.isEnabled !== "boolean") {
      errors.push("isEnabled must be a boolean.");
    } else {
      data.isEnabled = body.isEnabled;
    }
  }

  if (body.description !== undefined) {
    if (
      body.description !== null &&
      typeof body.description !== "string"
    ) {
      errors.push("description must be a string or null.");
    } else {
      data.description = body.description?.trim() || null;
    }
  }

  if (Object.keys(data).length === 0 && errors.length === 0) {
    errors.push("At least one field must be provided for update.");
  }

  if (errors.length > 0) {
    return {
      valid: false,
      errors,
    };
  }

  return {
    valid: true,
    data,
  };
};

// Validate additional point rule ID
export const validateAdditionalPointRuleId = (ruleId) => {
  const errors = [];

  if (!isValidId(ruleId)) {
    errors.push("A valid additional point rule ID is required.");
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
      ruleId: ruleId.trim(),
    },
  };
};

// Validate scoring configuration ID
export const validateAllocationScoringConfigId = (configId) => {
  const errors = [];
  

  if (!isValidId(configId)) {
    errors.push("A valid allocation scoring configuration ID is required.");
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
      configId: configId.trim(),
    },
  };
};

// Validate selection period ID
export const validateScoringConfigSelectionPeriodId = (params = {}) => {
  const errors = [];
  const { selectionPeriodId } = params;

  if (!isValidId(selectionPeriodId)) {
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
      selectionPeriodId: selectionPeriodId.trim(),
    },
  };
};
