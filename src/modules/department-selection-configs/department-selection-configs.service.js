import prisma from "../../config/prisma.js";
import { createAuditLog } from "../../services/audit-log.service.js";

/**
 * Create an application error.
 */
function createError(message, statusCode = 400) {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
}

/**
 * Check whether an ID is a non-empty string.
 */
function isValidId(id) {
  return typeof id === "string" && id.trim().length > 0;
}

const configInclude = {
  department: {
    include: {
      school: true,
      campus: true,
    },
  },
  selectionPeriod: {
    include: {
      academicYear: true,
    },
  },
  proposer: {
    select: {
      id: true,
      name: true,
      email: true,
    },
  },
  approver: {
    select: {
      id: true,
      name: true,
      email: true,
    },
  },
  eligibilityRequirements: true,
  _count: {
    select: {
      revisions: true,
    },
  },
};

async function findConfigOrThrow(db, configId) {
  const config = await db.departmentSelectionConfig.findUnique({
    where: { id: configId },
    include: configInclude,
  });

  if (!config) {
    throw createError("Department selection configuration not found.", 404);
  }

  return config;
}

/**
 * Ensure a configuration can still be edited.
 */
async function ensureConfigEditable(db, config) {
  const editableStatuses = ["DRAFT", "REJECTED"];

  if (!editableStatuses.includes(config.status)) {
    throw createError(
      `This configuration cannot be modified. Current status: ${config.status}.`,
      400,
    );
  }

  const selectionPeriod = await db.selectionPeriod.findUnique({
    where: { id: config.selectionPeriodId },
    select: {
      id: true,
      status: true,
    },
  });

  if (!selectionPeriod) {
    throw createError("Selection period not found.", 404);
  }

  ensureSelectionPeriodEditable(selectionPeriod);
}

function ensureSelectionPeriodEditable(selectionPeriod) {
  const editableStatuses = ["DRAFT", "UPCOMING"];

  if (!editableStatuses.includes(selectionPeriod.status)) {
    throw createError(
      `Configurations cannot be changed for a selection period with status ${selectionPeriod.status}.`,
      400,
    );
  }
}

/**
 * Get the School Dean's currently assigned school IDs.
 */
async function getActiveSchoolIds(db, userId) {
  const now = new Date();

  const assignments = await db.schoolDeanAssignment.findMany({
    where: {
      userId,
      status: "ACTIVE",
      startDate: {
        lte: now,
      },
      OR: [{ endDate: null }, { endDate: { gte: now } }],
    },
    select: {
      schoolId: true,
    },
  });

  return [...new Set(assignments.map((item) => item.schoolId))];
}

/**
 * Check whether the actor can access a configuration.
 *
 * ADMIN and COORDINATOR have general access.
 * DEAN can access only assigned schools.
 */
async function ensureConfigAccess(db, config, actorId, actorRole) {
  if (actorRole === "ADMIN" || actorRole === "COORDINATOR") {
    return;
  }

  if (actorRole !== "DEAN") {
    throw createError(
      "You are not authorized to access this configuration.",
      403,
    );
  }

  if (!config.department.schoolId) {
    throw createError("This department is not assigned to a school.", 403);
  }

  await ensureSchoolDeanAssignment(db, actorId, config.department.schoolId);
}

async function validateConfigRelations(db, selectionPeriodId, departmentId) {
  const [selectionPeriod, department] = await Promise.all([
    db.selectionPeriod.findUnique({
      where: { id: selectionPeriodId },
    }),

    db.department.findUnique({
      where: { id: departmentId },
      include: {
        school: true,
      },
    }),
  ]);

  if (!selectionPeriod) {
    throw createError("Selection period not found.", 404);
  }

  if (!department) {
    throw createError("Department not found.", 404);
  }

  if (!department.isActive) {
    throw createError("Cannot configure an inactive department.", 400);
  }

  if (!department.schoolId || !department.school) {
    throw createError(
      "This department must belong to a school before it can participate in department selection.",
      400,
    );
  }

  ensureSelectionPeriodEditable(selectionPeriod);

  return {
    selectionPeriod,
    department,
  };
}

async function ensureUserExists(db, userId) {
  if (!isValidId(userId)) {
    throw createError("Authenticated user ID is required.", 401);
  }

  const user = await db.user.findUnique({
    where: { id: userId },
    select: { id: true },
  });

  if (!user) {
    throw createError("Authenticated user not found.", 404);
  }

  return user;
}

/**
 * Validate configuration requirements.
 */
function normalizeRequirements(requirements = []) {
  if (!Array.isArray(requirements)) {
    throw createError("Requirements must be an array.");
  }

  return requirements.map((requirement) => ({
    requirementGroup: requirement.requirementGroup,
    qualificationType: requirement.qualificationType,
    fieldOfStudy: requirement.fieldOfStudy ?? null,
    matchingRule: requirement.matchingRule,
    isMandatory: requirement.isMandatory ?? true,
    description: requirement.description ?? null,
  }));
}

/**
 * Create requirement records.
 */
async function createRequirements(db, configId, requirements) {
  const normalizedRequirements = normalizeRequirements(requirements);

  if (normalizedRequirements.length === 0) {
    return [];
  }

  const createdRequirements = [];

  for (const requirement of normalizedRequirements) {
    const created = await db.departmentEligibilityRequirement.create({
      data: {
        configId,
        ...requirement,
      },
    });
    createdRequirements.push(created);
  }

  return createdRequirements;
}
/**
 * Build a snapshot of the current eligibility requirements.
 */
async function buildEligibilitySnapshot(db, configId) {
  const requirements = await db.departmentEligibilityRequirement.findMany({
    where: { configId },
    orderBy: {
      createdAt: "asc",
    },
  });

  return requirements.map((requirement) => ({
    id: requirement.id,
    requirementGroup: requirement.requirementGroup,
    qualificationType: requirement.qualificationType,
    fieldOfStudy: requirement.fieldOfStudy,
    matchingRule: requirement.matchingRule,
    isMandatory: requirement.isMandatory,
    description: requirement.description,
  }));
}

/**
 * Get the next revision version.
 */
async function getNextRevisionVersion(db, configId) {
  const latestRevision = await db.departmentSelectionConfigRevision.findFirst({
    where: { configId },
    orderBy: {
      version: "desc",
    },
    select: {
      version: true,
    },
  });

  return (latestRevision?.version ?? 0) + 1;
}

/**
 * Create a configuration revision.
 *
 * Every revision stores a snapshot of the eligibility
 * requirements at the time of the change.
 */
async function createConfigRevision(
  db,
  { config, changedBy, reason = null, approvedCapacity },
) {
  const [version, eligibilitySnapshot] = await Promise.all([
    getNextRevisionVersion(db, config.id),
    buildEligibilitySnapshot(db, config.id),
  ]);
  return db.departmentSelectionConfigRevision.create({
    data: {
      configId: config.id,
      version,
      proposedCapacity: config.proposedCapacity,
      approvedCapacity:
        approvedCapacity !== undefined
          ? approvedCapacity
          : config.approvedCapacity,
      femaleQuotaPercentage: config.femaleQuotaPercentage,
      eligibilitySnapshot,
      reason,
      changedBy,
    },
  });
}

async function ensureSchoolDeanAssignment(db, userId, schoolId) {
  const now = new Date();

  const assignment = await db.schoolDeanAssignment.findFirst({
    where: {
      userId,
      schoolId,
      status: "ACTIVE",
      startDate: {
        lte: now,
      },
      OR: [
        {
          endDate: null,
        },
        {
          endDate: {
            gte: now,
          },
        },
      ],
    },
    include: {
      school: {
        select: {
          id: true,
          name: true,
        },
      },
    },
  });

  if (!assignment) {
    throw createError(
      "You do not have an active School Dean assignment for this department's school.",
      403,
    );
  }

  return assignment;
}

export async function createDepartmentSelectionConfig(
  data,
  actorId,
  ipAddress = null,
) {
  await ensureUserExists(prisma, actorId);

  const {
    selectionPeriodId,
    departmentId,
    proposedCapacity,
    femaleQuotaPercentage,
    requirements = [],
  } = data;

  await validateConfigRelations(prisma, selectionPeriodId, departmentId);
  const normalizedRequirements = normalizeRequirements(requirements);
  try {
    return await prisma.$transaction(async (tx) => {
      const config = await tx.departmentSelectionConfig.create({
        data: {
          selectionPeriodId,
          departmentId,
          proposedCapacity,
          femaleQuotaPercentage,
          status: "DRAFT",
          proposedBy: actorId,
        },
      });

      await createRequirements(tx, config.id, normalizedRequirements);

      await createConfigRevision(tx, {
        config,
        changedBy: actorId,
        reason: "Initial configuration created.",
      });

      await createAuditLog(
        {
          actorId,
          action: "DEPARTMENT_SELECTION_CONFIG_CREATED",
          entityType: "DepartmentSelectionConfig",
          entityId: config.id,
          newData: {
            selectionPeriodId: config.selectionPeriodId,
            departmentId: config.departmentId,
            proposedCapacity: config.proposedCapacity,
            femaleQuotaPercentage: config.femaleQuotaPercentage,
            status: config.status,
            requirementCount: normalizedRequirements.length,
          },
          reason: "Department selection configuration created.",
          ipAddress,
        },
        tx,
      );

      return findConfigOrThrow(tx, config.id);
    });
  } catch (error) {
    if (error.code === "P2002") {
      throw createError(
        "A configuration already exists for this department and selection period.",
        409,
      );
    }

    throw error;
  }
}

export async function updateDepartmentSelectionConfig(
  configId,
  data,
  actorId,
  ipAddress = null,
) {
  await ensureUserExists(prisma, actorId);

  const { proposedCapacity, femaleQuotaPercentage, reason } = data;

  const updateData = {};

  if (proposedCapacity !== undefined) {
    updateData.proposedCapacity = proposedCapacity;
  }

  if (femaleQuotaPercentage !== undefined) {
    updateData.femaleQuotaPercentage = femaleQuotaPercentage;
  }

  if (Object.keys(updateData).length === 0) {
    throw createError("No configuration fields were provided for update.");
  }

  return prisma.$transaction(
    async (tx) => {
      const existingConfig = await findConfigOrThrow(tx, configId);

      await ensureConfigEditable(tx, existingConfig);

      const result = await tx.departmentSelectionConfig.updateMany({
        where: {
          id: configId,
          status: {
            in: ["DRAFT", "REJECTED"],
          },
        },
        data: {
          ...updateData,
          ...(existingConfig.status === "REJECTED" ? { status: "DRAFT" } : {}),
        },
      });

      if (result.count === 0) {
        throw createError(
          "Configuration status changed. Refresh and try again.",
          409,
        );
      }

      const updatedConfig = await tx.departmentSelectionConfig.findUnique({
        where: { id: configId },
      });

      await createConfigRevision(tx, {
        config: updatedConfig,
        changedBy: actorId,
        reason: reason ?? "Configuration updated.",
      });

      await createAuditLog(
        {
          actorId,
          action: "DEPARTMENT_SELECTION_CONFIG_UPDATED",
          entityType: "DepartmentSelectionConfig",
          entityId: configId,
          oldData: {
            proposedCapacity: existingConfig.proposedCapacity,
            femaleQuotaPercentage: existingConfig.femaleQuotaPercentage,
            status: existingConfig.status,
          },
          newData: {
            proposedCapacity: updatedConfig.proposedCapacity,
            femaleQuotaPercentage: updatedConfig.femaleQuotaPercentage,
            status: updatedConfig.status,
          },
          reason: reason ?? "Department selection configuration updated.",
          ipAddress,
        },
        tx,
      );

      return findConfigOrThrow(tx, configId);
    },
    {
      isolationLevel: "Serializable",
    },
  );
}

/**
 * Add eligibility requirements to a configuration.
 */
export async function addEligibilityRequirements(
  configId,
  requirements,
  actorId,
  ipAddress = null,
) {
  await ensureUserExists(prisma, actorId);

  const config = await findConfigOrThrow(prisma, configId);

  await ensureConfigEditable(prisma, config);

  const normalizedRequirements = normalizeRequirements(requirements);

  if (normalizedRequirements.length === 0) {
    throw createError("At least one eligibility requirement is required.");
  }

  return prisma.$transaction(async (tx) => {
    const currentConfig = await findConfigOrThrow(tx, configId);

    await ensureConfigEditable(tx, currentConfig);
    const createdRequirements = await createRequirements(
      tx,
      configId,
      normalizedRequirements,
    );
    const updatedConfig = await tx.departmentSelectionConfig.findUnique({
      where: { id: configId },
    });

    await createConfigRevision(tx, {
      config: updatedConfig,
      changedBy: actorId,
      reason: "Eligibility requirements added.",
    });

    await createAuditLog(
      {
        actorId,
        action: "ELIGIBILITY_REQUIREMENTS_ADDED",
        entityType: "DepartmentSelectionConfig",
        entityId: configId,
        newData: {
          addedCount: createdRequirements.length,
          requirements: createdRequirements.map((requirement) => ({
            id: requirement.id,
            requirementGroup: requirement.requirementGroup,
            qualificationType: requirement.qualificationType,
            fieldOfStudy: requirement.fieldOfStudy,
            matchingRule: requirement.matchingRule,
            isMandatory: requirement.isMandatory,
            description: requirement.description,
          })),
        },
        reason: "Eligibility requirements added.",
        ipAddress,
      },
      tx,
    );

    return {
      requirements: createdRequirements,
      config: await findConfigOrThrow(tx, configId),
    };
  });
}

/**
 * Update one eligibility requirement.
 */
export async function updateEligibilityRequirement(
  configId,
  requirementId,
  data,
  actorId,
  ipAddress = null,
) {
  await ensureUserExists(prisma, actorId);

  const config = await findConfigOrThrow(prisma, configId);

  await ensureConfigEditable(prisma, config);

  const requirement = await prisma.departmentEligibilityRequirement.findFirst({
    where: {
      id: requirementId,
      configId,
    },
  });

  if (!requirement) {
    throw createError("Eligibility requirement not found.", 404);
  }

  return prisma.$transaction(async (tx) => {
    const updatedRequirement = await tx.departmentEligibilityRequirement.update(
      {
        where: { id: requirementId },
        data,
      },
    );

    const updatedConfig = await tx.departmentSelectionConfig.findUnique({
      where: { id: configId },
    });

    await createConfigRevision(tx, {
      config: updatedConfig,
      changedBy: actorId,
      reason: "Eligibility requirement updated.",
    });

    await createAuditLog(
      {
        actorId,
        action: "ELIGIBILITY_REQUIREMENT_UPDATED",
        entityType: "DepartmentEligibilityRequirement",
        entityId: requirementId,
        oldData: {
          requirementGroup: requirement.requirementGroup,
          qualificationType: requirement.qualificationType,
          fieldOfStudy: requirement.fieldOfStudy,
          matchingRule: requirement.matchingRule,
          isMandatory: requirement.isMandatory,
          description: requirement.description,
        },
        newData: {
          requirementGroup: updatedRequirement.requirementGroup,
          qualificationType: updatedRequirement.qualificationType,
          fieldOfStudy: updatedRequirement.fieldOfStudy,
          matchingRule: updatedRequirement.matchingRule,
          isMandatory: updatedRequirement.isMandatory,
          description: updatedRequirement.description,
        },
        reason: "Eligibility requirement updated.",
        ipAddress,
      },
      tx,
    );

    return {
      requirement: updatedRequirement,
      config: await findConfigOrThrow(tx, configId),
    };
  });
}

/**
 * Delete one eligibility requirement.
 */
export async function deleteEligibilityRequirement(
  configId,
  requirementId,
  actorId,
  ipAddress = null,
) {
  await ensureUserExists(prisma, actorId);

  const config = await findConfigOrThrow(prisma, configId);

  await ensureConfigEditable(prisma, config);

  const requirement = await prisma.departmentEligibilityRequirement.findFirst({
    where: {
      id: requirementId,
      configId,
    },
  });

  if (!requirement) {
    throw createError("Eligibility requirement not found.", 404);
  }

  return prisma.$transaction(async (tx) => {
    await tx.departmentEligibilityRequirement.delete({
      where: { id: requirementId },
    });

    const updatedConfig = await tx.departmentSelectionConfig.findUnique({
      where: { id: configId },
    });

    await createAuditLog(
      {
        actorId,
        action: "ELIGIBILITY_REQUIREMENT_DELETED",
        entityType: "DepartmentEligibilityRequirement",
        entityId: requirementId,
        oldData: {
          configId,
          requirementGroup: requirement.requirementGroup,
          qualificationType: requirement.qualificationType,
          fieldOfStudy: requirement.fieldOfStudy,
          matchingRule: requirement.matchingRule,
          isMandatory: requirement.isMandatory,
          description: requirement.description,
        },
        reason: "Eligibility requirement deleted.",
        ipAddress,
      },
      tx,
    );

    await createConfigRevision(tx, {
      config: updatedConfig,
      changedBy: actorId,
      reason: "Eligibility requirement deleted.",
    });

    return {
      message: "Eligibility requirement deleted successfully.",
      config: await findConfigOrThrow(tx, configId),
    };
  });
}

/**
 * Submit configuration for School Dean approval.
 *
 * DRAFT -> PENDING_APPROVAL
 */
export async function submitDepartmentSelectionConfig(
  configId,
  actorId,
  ipAddress = null,
) {
  await ensureUserExists(prisma, actorId);

  const config = await findConfigOrThrow(prisma, configId);

  if (config.status !== "DRAFT") {
    throw createError(
      `Only DRAFT configurations can be submitted. Current status: ${config.status}.`,
    );
  }

  if (config.proposedCapacity <= 0) {
    throw createError("Proposed capacity must be greater than zero.");
  }

  if (!config.department.schoolId) {
    throw createError(
      "The department must belong to a school before submission.",
    );
  }
  return prisma.$transaction(async (tx) => {
    const result = await tx.departmentSelectionConfig.updateMany({
      where: {
        id: configId,
        status: "DRAFT",
      },
      data: {
        status: "PENDING_APPROVAL",
      },
    });

    await createAuditLog(
      {
        actorId,
        action: "DEPARTMENT_SELECTION_CONFIG_SUBMITTED",
        entityType: "DepartmentSelectionConfig",
        entityId: configId,
        oldData: {
          status: "DRAFT",
        },
        newData: {
          status: "PENDING_APPROVAL",
        },
        reason: "Configuration submitted for School Dean approval.",
        ipAddress,
      },
      tx,
    );

    if (result.count === 0) {
      throw createError(
        "Configuration status changed. Refresh and try again.",
        409,
      );
    }

    return findConfigOrThrow(tx, configId);
  });
}

/**
 * Approve configuration.
 *
 * Only an active School Dean assigned to the department's
 * school can approve it.
 *
 * PENDING_APPROVAL -> APPROVED
 */
export async function approveDepartmentSelectionConfig(
  configId,
  approvedCapacity,
  actorId,
  actorRole,
  ipAddress = null,
) {
  await ensureUserExists(prisma, actorId);

  const config = await findConfigOrThrow(prisma, configId);

  if (actorRole === "DEAN") {
    await ensureSchoolDeanAssignment(
      prisma,
      actorId,
      config.department.schoolId,
    );
  } else if (actorRole !== "ADMIN") {
    throw createError("You are not authorized to approve configurations.", 403);
  }

  if (config.status !== "PENDING_APPROVAL") {
    throw createError(
      `Only PENDING_APPROVAL configurations can be approved. Current status: ${config.status}.`,
    );
  }

  if (!config.department.schoolId) {
    throw createError("This department does not belong to a school.");
  }

  if (approvedCapacity > config.proposedCapacity) {
    throw createError("Approved capacity cannot exceed the proposed capacity.");
  }

  return prisma.$transaction(async (tx) => {
    const result = await tx.departmentSelectionConfig.updateMany({
      where: {
        id: configId,
        status: "PENDING_APPROVAL",
      },
      data: {
        status: "APPROVED",
        approvedCapacity,
        approvedBy: actorId,
        approvedAt: new Date(),
      },
    });

    if (result.count === 0) {
      throw createError(
        "Configuration status changed. Refresh and try again.",
        409,
      );
    }

    const updatedConfig = await tx.departmentSelectionConfig.findUnique({
      where: { id: configId },
    });

    await createConfigRevision(tx, {
      config: updatedConfig,
      changedBy: actorId,
      reason: "Configuration approved.",
      approvedCapacity,
    });

    await createAuditLog(
      {
        actorId,
        action: "DEPARTMENT_SELECTION_CONFIG_APPROVED",
        entityType: "DepartmentSelectionConfig",
        entityId: configId,
        oldData: {
          status: "PENDING_APPROVAL",
          proposedCapacity: config.proposedCapacity,
          approvedCapacity: config.approvedCapacity,
        },
        newData: {
          status: "APPROVED",
          proposedCapacity: updatedConfig.proposedCapacity,
          approvedCapacity: updatedConfig.approvedCapacity,
          approvedBy: updatedConfig.approvedBy,
          approvedAt: updatedConfig.approvedAt?.toISOString() ?? null,
        },
        reason: "Department selection configuration approved.",
        ipAddress,
      },
      tx,
    );

    return findConfigOrThrow(tx, configId);
  });
}

/**
 * Reject configuration.
 *
 * PENDING_APPROVAL -> REJECTED
 */
export async function rejectDepartmentSelectionConfig(
  configId,
  reason,
  actorId,
  ipAddress = null,
) {
  await ensureUserExists(prisma, actorId);

  const config = await findConfigOrThrow(prisma, configId);

  if (config.status !== "PENDING_APPROVAL") {
    throw createError(
      `Only PENDING_APPROVAL configurations can be rejected. Current status: ${config.status}.`,
    );
  }

  if (!config.department.schoolId) {
    throw createError("This department does not belong to a school.");
  }

  await ensureSchoolDeanAssignment(prisma, actorId, config.department.schoolId);

  return prisma.$transaction(async (tx) => {
    const result = await tx.departmentSelectionConfig.updateMany({
      where: {
        id: configId,
        status: "PENDING_APPROVAL",
      },
      data: {
        status: "REJECTED",
        approvedCapacity: null,
        approvedBy: null,
        approvedAt: null,
      },
    });

    if (result.count === 0) {
      throw createError(
        "Configuration status changed. Refresh and try again.",
        409,
      );
    }

    const updatedConfig = await tx.departmentSelectionConfig.findUnique({
      where: { id: configId },
    });

    await createConfigRevision(tx, {
      config: updatedConfig,
      changedBy: actorId,
      reason,
    });

    await createAuditLog(
      {
        actorId,
        action: "DEPARTMENT_SELECTION_CONFIG_REJECTED",
        entityType: "DepartmentSelectionConfig",
        entityId: configId,
        oldData: {
          status: "PENDING_APPROVAL",
          approvedCapacity: config.approvedCapacity,
        },
        newData: {
          status: "REJECTED",
          approvedCapacity: updatedConfig.approvedCapacity,
          approvedBy: updatedConfig.approvedBy,
          approvedAt: updatedConfig.approvedAt?.toISOString() ?? null,
        },
        reason,
        ipAddress,
      },
      tx,
    );

    return findConfigOrThrow(tx, configId);
  });
}

/**
 * Get configuration by ID.
 */
export async function getDepartmentSelectionConfigById(
  configId,
  actorId,
  actorRole,
) {
  const config = await findConfigOrThrow(prisma, configId);

  await ensureConfigAccess(prisma, config, actorId, actorRole);

  return config;
}

/**
 * Get configurations with filters and pagination.
 */
export async function getDepartmentSelectionConfigs(
  filters = {},
  actorId,
  actorRole,
) {
  const {
    selectionPeriodId,
    departmentId,
    status,
    page = 1,
    limit = 10,
    sortBy = "createdAt",
    sortOrder = "desc",
  } = filters;

  const where = {};

  if (actorRole === "DEAN") {
    const schoolIds = await getActiveSchoolIds(prisma, actorId);

    where.department = {
      schoolId: {
        in: schoolIds,
      },
    };
  }

  if (selectionPeriodId) {
    where.selectionPeriodId = selectionPeriodId;
  }

  if (departmentId) {
    where.departmentId = departmentId;
  }

  if (status) {
    where.status = status;
  }

  const skip = (page - 1) * limit;

  const [configs, total] = await Promise.all([
    prisma.departmentSelectionConfig.findMany({
      where,
      include: configInclude,
      orderBy: {
        [sortBy]: sortOrder,
      },
      skip,
      take: limit,
    }),

    prisma.departmentSelectionConfig.count({
      where,
    }),
  ]);

  return {
    configs,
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

/**
 * Get revision history for a configuration.
 */
export async function getDepartmentSelectionConfigRevisions(configId) {
  await findConfigOrThrow(prisma, configId);

  return prisma.departmentSelectionConfigRevision.findMany({
    where: { configId },
    include: {
      actor: {
        select: {
          id: true,
          name: true,
          email: true,
        },
      },
    },
    orderBy: {
      version: "desc",
    },
  });
}

export async function getMyDepartmentSelectionConfigs(userId, filters = {}) {
  const assignment = await prisma.departmentHeadAssignment.findFirst({
    where: {
      userId,
      status: "ACTIVE",
      department: {
        isActive: true,
      },
    },
    include: {
      user: {
        select: {
          id: true,
          role: true,
        },
      },
      department: {
        select: {
          id: true,
          code: true,
          name: true,
          school: {
            select: {
              id: true,
              name: true,
            },
          },
        },
      },
    },
  });

  if (!assignment) {
    throw createError("You don't have an active department assignment.", 404);
  }

  if (assignment.user.role !== "DEPARTMENT_HEAD") {
    throw createError("Only DEPARTMENT_HEAD can access this route.", 403);
  }
  const { selectionPeriodId, status } = filters;

  const configs = await prisma.departmentSelectionConfig.findMany({
    where: {
      departmentId: assignment.departmentId,
      ...(selectionPeriodId && { selectionPeriodId }),
      ...(status && { status }),
    },
    include: {
      ...configInclude,
      selectionPeriod: true,
    },
    orderBy: {
      createdAt: "desc",
    },
  });

  if (!configs) {
    throw createError(
      "Department selection configurations not found for this selection period.",
      404,
    );
  }
  return configs;
}
