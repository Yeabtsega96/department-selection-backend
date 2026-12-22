import prisma from "../../config/prisma.js";
import { createAuditLog } from "../../services/audit-log.service.js";

// ADMIN: Create campus
export async function createCampus(data, actorId, ipAddress = null) {
  const existingCampus = await prisma.campus.findUnique({
    where: { code: data.code },
    select: { id: true },
  });

  if (existingCampus) {
    const error = new Error("A campus with this code already exists.");
    error.statusCode = 409;
    throw error;
  }

  return prisma.$transaction(async (tx) => {
    const campus = await tx.campus.create({
      data,
    });

    await createAuditLog(
      {
        actorId,
        action: "CAMPUS_CREATED",
        entityType: "Campus",
        entityId: campus.id,
        newData: {
          code: campus.code,
          name: campus.name,
          isActive: campus.isActive,
        },
        reason: "Campus created.",
        ipAddress,
      },
      tx,
    );

    return campus;
  });
}

// PUBLIC: Get all active campuses
export async function getCampuses() {
  return prisma.campus.findMany({
    where: { isActive: true },
    include: {
      _count: {
        select: {
          departments: true,
        },
      },
    },
    orderBy: {
      name: "asc",
    },
  });
}

// PUBLIC: Get one active campus
export async function getCampusById(id) {
  const campus = await prisma.campus.findUnique({
    where: {
      id,
      isActive: true,
    },
    include: {
      departments: {
        where: {
          isActive: true,
        },
        orderBy: {
          name: "asc",
        },
      },
    },
  });

  if (!campus) {
    const error = new Error("Campus not found.");
    error.statusCode = 404;
    throw error;
  }

  return campus;
}

// ADMIN: Update campus
export async function updateCampus(id, data, actorId, ipAddress = null) {
  return prisma.$transaction(async (tx) => {
    const campus = await tx.campus.findUnique({
      where: { id },
    });

    if (!campus) {
      const error = new Error("Campus not found.");
      error.statusCode = 404;
      throw error;
    }

    const updatedCampus = await tx.campus.update({
      where: { id },
      data,
    });

    await createAuditLog(
      {
        actorId,
        action: "CAMPUS_UPDATED",
        entityType: "Campus",
        entityId: id,
        oldData: {
          code: campus.code,
          name: campus.name,
          isActive: campus.isActive,
        },
        newData: {
          code: updatedCampus.code,
          name: updatedCampus.name,
          isActive: updatedCampus.isActive,
        },
        reason: "Campus updated.",
        ipAddress,
      },
      tx,
    );

    return updatedCampus;
  });
}
