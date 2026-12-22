
import prisma from "../config/prisma.js";

/**
 * Create an audit log.
 *
 * @param {Object} input - Audit information
 * @param {Object} tx - Optional Prisma transaction client
 */
export async function createAuditLog(
  {
    actorId = null,
    action,
    entityType,
    entityId,
    oldData = null,
    newData = null,
    reason = null,
    ipAddress = null,
  },
  tx = prisma,
) {
  if (!action || !entityType || !entityId) {
    const error = new Error(
      "Action, entity type, and entity ID are required for audit logging.",
    );
    error.statusCode = 400;
    throw error;
  }

  return tx.auditLog.create({
    data: {
      actorId,
      action,
      entityType,
      entityId,
      oldData,
      newData,
      reason,
      ipAddress,
    },
  });
}

/**
 * Get audit logs with filters and pagination.
 */
export async function getAuditLogs({
  actorId = null,
  action = null,
  entityType = null,
  entityId = null,
  from = null,
  to = null,
  page = 1,
  limit = 20,
}) {
  const skip = (page - 1) * limit;

  const where = {
    ...(actorId && { actorId }),
    ...(action && { action }),
    ...(entityType && { entityType }),
    ...(entityId && { entityId }),

    ...(from || to
      ? {
          createdAt: {
            ...(from && { gte: new Date(from) }),
            ...(to && { lte: new Date(to) }),
          },
        }
      : {}),
  };

  const [auditLogs, total] = await prisma.$transaction([
    prisma.auditLog.findMany({
      where,
      skip,
      take: limit,
      orderBy: {
        createdAt: "desc",
      },
      include: {
        actor: {
          select: {
            id: true,
            username: true,
            role: true,
          },
        },
      },
    }),

    prisma.auditLog.count({ where }),
  ]);

  return {
    auditLogs,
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
 * Get a single audit log by ID.
 */
export async function getAuditLogById(auditLogId) {
  const auditLog = await prisma.auditLog.findUnique({
    where: {
      id: auditLogId,
    },
    include: {
      actor: {
        select: {
          id: true,
          username: true,
          role: true,
        },
      },
    },
  });

  if (!auditLog) {
    const error = new Error("Audit log not found.");
    error.statusCode = 404;
    throw error;
  }

  return auditLog;
}
