import prisma from "../../config/prisma.js";
import { createAuditLog } from "../../services/audit-log.service.js";


export async function createAcademicYear(
  data,
  { actorId = null, ipAddress = null } = {},
) {
  const { name, startDate, endDate } = data;
  const normalizedName = name.trim();

  const parsedStartDate = new Date(startDate);
  const parsedEndDate = new Date(endDate);

  if (
    Number.isNaN(parsedStartDate.getTime()) ||
    Number.isNaN(parsedEndDate.getTime())
  ) {
    const error = new Error("Invalid academic year dates.");
    error.statusCode = 400;
    throw error;
  }

  if (parsedEndDate <= parsedStartDate) {
    const error = new Error("End date must be later than start date.");
    error.statusCode = 400;
    throw error;
  }

  try {
    return await prisma.$transaction(async (tx) => {
      const academicYear = await tx.academicYear.create({
        data: {
          name: normalizedName,
          startDate: parsedStartDate,
          endDate: parsedEndDate,
          status: "UPCOMING",
        },
        select: {
          id: true,
          name: true,
          startDate: true,
          endDate: true,
          status: true,
          createdAt: true,
        },
      });

      await createAuditLog(
        {
          actorId,
          action: "ACADEMIC_YEAR_CREATED",
          entityType: "AcademicYear",
          entityId: academicYear.id,
          newData: {
            name: academicYear.name,
            startDate: academicYear.startDate.toISOString(),
            endDate: academicYear.endDate.toISOString(),
            status: academicYear.status,
          },
          reason: "Academic year created.",
          ipAddress,
        },
        tx,
      );

      return academicYear;
    });
  } catch (error) {
    if (error.code === "P2002") {
      const duplicateError = new Error(
        "An academic year with this name already exists.",
      );
      duplicateError.statusCode = 409;
      throw duplicateError;
    }

    throw error;
  }
}


export async function getAcademicYears({ search, status } = {}) {
  const searchTerm = typeof search === "string" ? search.trim() : "";

  const where = {
    ...(searchTerm && {
      name: {
        contains: searchTerm,
      },
    }),

    ...(status && {
      status,
    }),
  };

  const [academicYears, total] = await prisma.$transaction([
    prisma.academicYear.findMany({
      where,
      orderBy: {
        startDate: "desc",
      },
      select: {
        id: true,
        name: true,
        startDate: true,
        endDate: true,
        status: true,
        createdAt: true,
        updatedAt: true,

        _count: {
          select: {
            studentAcademicRecords: true,
          },
        },
      },
    }),

    prisma.academicYear.count({ where }),
  ]);

  return {
    data: academicYears.map(({ _count, ...academicYear }) => ({
      ...academicYear,
      studentRecordCount: _count.studentAcademicRecords,
    })),
    total,
  };
}

export async function getAcademicYearById(id) {
  const academicYear = await prisma.academicYear.findUnique({
    where: { id },
    select: {
      id: true,
      name: true,
      startDate: true,
      endDate: true,
      status: true,
      createdAt: true,
      updatedAt: true,

      _count: {
        select: {
          studentAcademicRecords: true,
        },
      },
    },
  });

  if (!academicYear) {
    const error = new Error("Academic year not found.");
    error.statusCode = 404;
    throw error;
  }

  const { _count, ...academicYearData } = academicYear;

  return {
    ...academicYearData,
    studentRecordCount: _count.studentAcademicRecords,
  };
}


export async function updateAcademicYear(
  id,
  data,
  { actorId = null, ipAddress = null } = {},
) {
  try {
    return await prisma.$transaction(async (tx) => {
      const existingAcademicYear = await tx.academicYear.findUnique({
        where: { id },
        select: {
          id: true,
          name: true,
          startDate: true,
          endDate: true,
          status: true,
        },
      });

      if (!existingAcademicYear) {
        const error = new Error("Academic year not found.");
        error.statusCode = 404;
        throw error;
      }

      if (existingAcademicYear.status === "COMPLETED") {
        const error = new Error(
          "Completed academic years cannot be updated.",
        );
        error.statusCode = 409;
        throw error;
      }

      const updateData = {
        ...(data.name !== undefined && {
          name: data.name.trim(),
        }),
        ...(data.startDate !== undefined && {
          startDate: new Date(data.startDate),
        }),
        ...(data.endDate !== undefined && {
          endDate: new Date(data.endDate),
        }),
      };

      const finalStartDate =
        updateData.startDate ?? existingAcademicYear.startDate;

      const finalEndDate =
        updateData.endDate ?? existingAcademicYear.endDate;

      if (finalEndDate <= finalStartDate) {
        const error = new Error(
          "End date must be later than start date.",
        );
        error.statusCode = 400;
        throw error;
      }

      const updatedAcademicYear = await tx.academicYear.update({
        where: { id },
        data: updateData,
        select: {
          id: true,
          name: true,
          startDate: true,
          endDate: true,
          status: true,
          createdAt: true,
          updatedAt: true,
        },
      });

      await createAuditLog(
        {
          actorId,
          action: "ACADEMIC_YEAR_UPDATED",
          entityType: "AcademicYear",
          entityId: id,

          oldData: {
            name: existingAcademicYear.name,
            startDate: existingAcademicYear.startDate.toISOString(),
            endDate: existingAcademicYear.endDate.toISOString(),
            status: existingAcademicYear.status,
          },

          newData: {
            name: updatedAcademicYear.name,
            startDate: updatedAcademicYear.startDate.toISOString(),
            endDate: updatedAcademicYear.endDate.toISOString(),
            status: updatedAcademicYear.status,
          },

          reason: "Academic year details updated.",
          ipAddress,
        },
        tx,
      );

      return updatedAcademicYear;
    });
  } catch (error) {
    if (error.code === "P2002") {
      const duplicateError = new Error(
        "An academic year with this name already exists.",
      );
      duplicateError.statusCode = 409;
      throw duplicateError;
    }

    throw error;
  }
}


export async function updateAcademicYearStatus(
  id,
  status,
  { actorId = null, ipAddress = null } = {},
) {
  return prisma.$transaction(async (tx) => {
    const academicYear = await tx.academicYear.findUnique({
      where: { id },
      select: {
        id: true,
        name: true,
        startDate: true,
        endDate: true,
        status: true,
      },
    });

    if (!academicYear) {
      const error = new Error("Academic year not found.");
      error.statusCode = 404;
      throw error;
    }

    if (status === "ACTIVE") {
      const error = new Error(
        "Use the set current academic year operation to activate an academic year.",
      );
      error.statusCode = 400;
      throw error;
    }

    if (academicYear.status === status) {
      const error = new Error(`Academic year is already ${status}.`);
      error.statusCode = 409;
      throw error;
    }

    if (academicYear.status === "ACTIVE") {
      const error = new Error(
        "The current academic year cannot be changed through this operation. Set another academic year as current first.",
      );
      error.statusCode = 409;
      throw error;
    }

    const updatedAcademicYear = await tx.academicYear.update({
      where: { id },
      data: { status },
      select: {
        id: true,
        name: true,
        startDate: true,
        endDate: true,
        status: true,
        updatedAt: true,
      },
    });

    await createAuditLog(
      {
        actorId,
        action: "ACADEMIC_YEAR_STATUS_CHANGED",
        entityType: "AcademicYear",
        entityId: id,

        oldData: {
          status: academicYear.status,
        },

        newData: {
          status: updatedAcademicYear.status,
        },

        reason: "Academic year status changed.",
        ipAddress,
      },
      tx,
    );

    return updatedAcademicYear;
  });
}



export async function setCurrentAcademicYear(
  id,
  { actorId = null, ipAddress = null } = {},
) {
  try {
    return await prisma.$transaction(async (tx) => {
      const academicYear = await tx.academicYear.findUnique({
        where: { id },
        select: {
          id: true,
          name: true,
          status: true,
        },
      });

      if (!academicYear) {
        const error = new Error("Academic year not found.");
        error.statusCode = 404;
        throw error;
      }

      if (academicYear.status === "ACTIVE") {
        const error = new Error(
          "This academic year is already the current academic year.",
        );
        error.statusCode = 409;
        throw error;
      }

      // Find previous active academic years.
      const previousActiveYears = await tx.academicYear.findMany({
        where: { status: "ACTIVE" },
        select: {
          id: true,
          name: true,
          status: true,
        },
      });

      // Complete previous active academic years.
      await tx.academicYear.updateMany({
        where: { status: "ACTIVE" },
        data: { status: "COMPLETED" },
      });

      // Record the previous academic year status changes.
      for (const previousYear of previousActiveYears) {
        await createAuditLog(
          {
            actorId,
            action: "ACADEMIC_YEAR_STATUS_CHANGED",
            entityType: "AcademicYear",
            entityId: previousYear.id,

            oldData: {
              name: previousYear.name,
              status: "ACTIVE",
            },

            newData: {
              name: previousYear.name,
              status: "COMPLETED",
            },

            reason: `Previous academic year completed when ${academicYear.name} was activated.`,
            ipAddress,
          },
          tx,
        );
      }

      // Activate the requested academic year.
      const updatedAcademicYear = await tx.academicYear.update({
        where: { id },
        data: { status: "ACTIVE" },
        select: {
          id: true,
          name: true,
          startDate: true,
          endDate: true,
          status: true,
          updatedAt: true,
        },
      });

      await createAuditLog(
        {
          actorId,
          action: "ACADEMIC_YEAR_ACTIVATED",
          entityType: "AcademicYear",
          entityId: id,

          oldData: {
            status: academicYear.status,
          },

          newData: {
            status: "ACTIVE",
          },

          reason: "Academic year set as the current academic year.",
          ipAddress,
        },
        tx,
      );

      return updatedAcademicYear;
    });
  } catch (error) {
    if (error.code === "P2034") {
      const conflictError = new Error(
        "Another academic year update is in progress. Please try again.",
      );
      conflictError.statusCode = 409;
      throw conflictError;
    }

    throw error;
  }
}

