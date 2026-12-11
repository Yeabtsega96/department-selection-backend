import prisma from "../../config/prisma.js";

function createError(message, statusCode = 400) {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
}

function normalizeDate(value) {
  if (value === undefined) return undefined;
  if (value === null || value === "") return null;

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    throw createError(`Invalid date value: ${value}`);
  }

  return date;
}

function validateDateRanges(data) {
  const ranges = [
    {
      start: data.preferenceStartDate,
      end: data.preferenceEndDate,
      label: "Preference submission",
    },
    {
      start: data.latePreferenceStartDate,
      end: data.latePreferenceEndDate,
      label: "Late preference submission",
    },
    {
      start: data.reconsiderationStartDate,
      end: data.reconsiderationEndDate,
      label: "Reconsideration",
    },
  ];

  for (const range of renges) {
    if (range.start && range.end && range.start > range.end) {
      throw createError(
        `${range.label} start date must be before or equal to its end date.`,
      );
    }
  }

  const { preferenceEndDate, latePreferenceStartDate } = data;

  if (
    preferenceEndDate &&
    latePreferenceStartDate &&
    latePreferenceStartDate < preferenceEndDate
  ) {
    throw createError(
      "Late preference submission cannot start before normal preference submission ends.",
    );
  }
}

function normalizeSelectionPeriodDates(data) {
  const dateFields = [
    "preferenceStartDate",
    "preferenceEndDate",
    "latePreferenceStartDate",
    "latePreferenceEndDate",
    "reconsiderationStartDate",
    "reconsiderationEndDate",
  ];

  const normalized = { ...data };
  for (const field of dateFields) {
    if (field in normalized) {
      normalized[field] = normalizeDate(normalized[field]);
    }
  }

  return normalized;
}

function validatePreferenceConfiguration(data) {
  if (
    data.maxPreferences !== undefined &&
    (!Number.isInteger(data.maxPreferences) || data.maxPreferences < 1)
  ) {
    throw createError("Maximum preferences must be a positive integer.");
  }

  if (
    data.maxPreferenceUpdates !== undefined &&
    (!Number.isInteger(data.maxPreferenceUpdates) ||
      data.maxPreferenceUpdates < 0)
  ) {
    throw createError(
      "Maximum preference updates must be zero or a positive integer.",
    );
  }
}

async function ensureAcademicYearAvailable(academicYearId) {
  const academicYear = await prisma.academicYear.findUnique({
    where: { id: academicYearId },
    select: {
      id: true,
      name: true,
      status: true,
    },
  });

  if (!academicYear) {
    throw createError("Academic year not found.", 404);
  }

  if (academicYear.status === "COMPLETED") {
    throw createError(
      "A selection period cannot be created or assigned to a completed academic year.",
    );
  }
  return academicYear;
}

async function findSelectionPeriodOrThrow(id) {
  const selectionPeriod = await prisma.selectionPeriod.findUnique({
    where: { id },
  });

  if (!selectionPeriod) {
    throw ("Selection period not found.", 404);
  }

  return selectionPeriod;
}

async function ensureNoSubmittedPreferences(selectionPeriodId) {
  const preferenceCount = await prisma.studentPreference.count({
    where: { selectionPeriodId },
  });

  if (preferenceCount) {
    throw createError(
      "This selection period cannot be modified because students have already submitted preferences.",
      409,
    );
  }
}

function selectionPeriodInclude() {
  return {
    academicYear: {
      select: {
        id: true,
        name: true,
        startDate: true,
        endDate: true,
        status: true,
      },
    },
    _count: {
      select: {
        departmentConfigs: true,
        preferences: true,
        preferenceHistories: true,
        latePreferenceRequests: true,
      },
    },
  };
}

export async function createSelectionPeriod({
  academicYearId,
  name,
  type,
  description,
  preferenceStartDate,
  preferenceEndDate,
  latePreferenceStartDate,
  latePreferenceEndDate,
  reconsiderationStartDate,
  reconsiderationEndDate,
  maxPreferences = 3,
  maxPreferenceUpdates = 3,
  requiredGpaStage,
  createdBy,
}) {
  const academicYear = await ensureAcademicYearAvailable(academicYearId);
  const data = normalizeSelectionPeriodDates({
    preferenceStartDate,
    preferenceEndDate,
    latePreferenceStartDate,
    latePreferenceEndDate,
    reconsiderationStartDate,
    reconsiderationEndDate,
  });

  validateDateRanges(data);
  validatePreferenceConfiguration({
    maxPreferences,
    maxPreferenceUpdates,
  });

  try {
    return await prisma.selectionPeriod.create({
      data: {
        academicYearId: academicYear.id,
        name,
        type,
        description: description ?? null,

        ...data,

        maxPreferences,
        maxPreferenceUpdates,
        requiredGpaStage,

        createdBy,
        status: "DRAFT",
      },
      include: selectionPeriodInclude(),
    });
  } catch (error) {
    if (error.code === "P2003") {
      throw createError("The academic year or creator does not exist.", 400);
    }

    throw error;
  }
}

export async function updateSelectionPeriod(id, updates) {
  const existing = await findSelectionPeriodOrThrow(id);
  if (!["DRAFT", "UPCOMING"].includes(existing.status)) {
    throw createError(
      "Only DRAFT or UPCOMING selection periods can be edited.",
      409,
    );
  }

  await ensureNoSubmittedPreferences(id);

  const allowedFields = [
    "academicYearId",
    "name",
    "type",
    "description",
    "preferenceStartDate",
    "preferenceEndDate",
    "latePreferenceStartDate",
    "latePreferenceEndDate",
    "reconsiderationStartDate",
    "reconsiderationEndDate",
    "maxPreferences",
    "maxPreferenceUpdates",
    "requiredGpaStage",
  ];

  const data = {};

  for (const field of allowedFields) {
    if (Object.prototype.hasOwnProperty.call(updates, field)) {
      data[field] = updates[field];
    }
  }

  if (Object.keys(data).length === 0) {
    throw createError("No valid fields were provided for updating.");
  }

  if (data.academicYearId) {
    await ensureAcademicYearAvailable(data.academicYearId);
  }

  const normalizedDates = normalizeSelectionPeriodDates(data);

  Object.assign(data, normalizedDates);

  const combinedData = {
    preferenceStartDate: existing.preferenceStartDate,
    preferenceEndDate: existing.preferenceEndDate,
    latePreferenceStartDate: existing.latePreferenceStartDate,
    latePreferenceEndDate: existing.latePreferenceEndDate,
    reconsiderationStartDate: existing.reconsiderationStartDate,
    reconsiderationEndDate: existing.reconsiderationEndDate,
    ...data,
  };

  validateDateRanges(combinedData);

  validatePreferenceConfiguration(data);

  try {
    return await prisma.selectionPeriod.update({
      where: { id },
      data,
      include: selectionPeriodInclude(),
    });
  } catch (error) {
    if (error.code === "P2003") {
      throw createError("The specified academic year does not exist.", 400);
    }

    throw error;
  }
}

export async function getSelectionPeriodById(id) {
  const selectionPeriod = await prisma.selectionPeriod.findUnique({
    where: { id },
    include: selectionPeriodInclude(),
  });

  if (!selectionPeriod) {
    throw createError("Selection period not found.", 404);
  }

  return selectionPeriod;
}

export async function getSelectionPeriods({
  academicYearId,
  status,
  type,
  page = 1,
  limit = 10,
}) {
  const where = {};

  if (academicYearId) {
    where.academicYearId = academicYearId;
  }

  if (status) {
    where.status = status;
  }

  if (type) {
    where.type = type;
  }

  const skip = (page - 1) * limit;

  const [selectionPeriods, total] = await prisma.$transaction([
    prisma.selectionPeriod.findMany({
      where,
      include: selectionPeriodInclude(),
      orderBy: {
        createdAt: "desc",
      },
      skip,
      take: limit,
    }),

    prisma.selectionPeriod.count({ where }),
  ]);

  return {
    data: selectionPeriods,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
      hasNextPage: page * limit < total,
      hasPreviousPage: page > 1,
    },
  };
}

export async function publishSelectionPeriod(id) {
  const existing = await findSelectionPeriodOrThrow(id);
  if (existing.status !== "DRAFT") {
    throw createError("Only DRAFT selection periods can be published.", 409);
  }

  await ensureNoSubmittedPreferences(id);

  if (!existing.preferenceStartDate || !existing.preferenceEndDate) {
    throw createError(
      "Preference submission start and end dates must be configured before publishing.",
    );
  }

  await ensureAcademicYearAvailable(existing.academicYearId);

  return prisma.selectionPeriod.update({
    where: { id },
    data: {
      status: "UPCOMING",
    },
    include: selectionPeriodInclude(),
  });
}

export async function openSelectionPeriod(id) {
  const existing = await findSelectionPeriodOrThrow(id);

  if (existing.status !== "UPCOMING") {
    throw createError("Only UPCOMING selection periods can be opened.", 409);
  }

  if (!existing.preferenceStartDate || !existing.preferenceEndDate) {
    throw createError(
      "Preference submission dates must be configured before opening.",
    );
  }

  const approvedConfigCount = await prisma.departmentSelectionConfig.count({
    where: {
      selectionPeriodId: id,
      status: "APPROVED",
      approvedCapacity: {
        gt: 0,
      },
    },
  });

  if (approvedConfigCount === 0) {
    throw createError(
      "At least one department must have an approved positive capacity before opening this selection period.",
      409,
    );
  }

  await ensureAcademicYearAvailable(existing.academicYearId);

  return prisma.selectionPeriod.update({
    where: { id },
    data: {
      status: "OPEN",
    },
    include: selectionPeriodInclude(),
  });
}


export async function closeSelectionPeriod(id) {
    const existing = await findSelectionPeriodOrThrow(id);

  if (existing.status !== "OPEN") {
    throw createError(
      "Only OPEN selection periods can be closed.",
      409,
    );
  }

  return prisma.selectionPeriod.update({
    where: { id },
    data: {
      status: "CLOSED",
    },
    include: selectionPeriodInclude(),
  });
}

export async function completeSelectionPeriod(id) {
  const existing = await findSelectionPeriodOrThrow(id);

  if (existing.status !== "CLOSED") {
    throw createError(
      "Only CLOSED selection periods can be completed.",
      409,
    );
  }

  return prisma.selectionPeriod.update({
    where: { id },
    data: {
      status: "COMPLETED",
    },
    include: selectionPeriodInclude(),
  });
}


export async function cancelSelectionPeriod(id) {
    const existing = await findSelectionPeriodOrThrow(id);

  const cancellableStatuses = [
    "DRAFT",
    "UPCOMING",
    "OPEN",
    "CLOSED",
  ];

  if (!cancellableStatuses.includes(existing.status)) {
    throw createError(
      `A selection period with status ${existing.status} cannot be cancelled.`,
      409,
    );
  }

  return prisma.selectionPeriod.update({
    where: { id },
    data: {
      status: "CANCELLED",
    },
    include: selectionPeriodInclude(),
  });
}

export async function deleteSelectionPeriod(id) {
    const existing = await findSelectionPeriodOrThrow(id);

  if (existing.status !== "DRAFT") {
    throw createError(
      "Only DRAFT selection periods can be deleted.",
      409,
    );
  }

  const [
    preferenceCount,
    historyCount,
    lateRequestCount,
    departmentConfigCount,
  ] = await Promise.all([
    prisma.studentPreference.count({
      where: { selectionPeriodId: id },
    }),

    prisma.preferenceHistory.count({
      where: { selectionPeriodId: id },
    }),

    prisma.latePreferenceRequest.count({
      where: { selectionPeriodId: id },
    }),

    prisma.departmentSelectionConfig.count({
      where: { selectionPeriodId: id },
    }),
  ]);

  if (
    preferenceCount > 0 ||
    historyCount > 0 ||
    lateRequestCount > 0 ||
    departmentConfigCount > 0
  ) {
    throw createError(
      "This selection period cannot be deleted because it has related records. Cancel it instead.",
      409,
    );
  }

  await prisma.selectionPeriod.delete({
    where: { id },
  });

  return {
    id,
    deleted: true,
  };
}