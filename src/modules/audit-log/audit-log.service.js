
import prisma from "../../config/prisma.js";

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
            ...(from && {
              gte: new Date(from),
            }),
            ...(to && {
              lte: new Date(to),
            }),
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

    prisma.auditLog.count({
      where,
    }),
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
