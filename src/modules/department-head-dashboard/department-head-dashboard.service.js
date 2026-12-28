
import prisma from "../../config/prisma.js";

import { createError } from "../../utils/createError.js";

/**
 * Get the authenticated department head's active assignment.
 *
 * The assignment is considered active when:
 * - status is ACTIVE
 * - startDate has been reached
 * - endDate is null or has not passed
 */
async function getDepartmentHeadAssignmentOrThrow(userId) {
  const now = new Date();

  const assignment = await prisma.departmentHeadAssignment.findFirst({
    where: {
      userId,
      status: "ACTIVE",
      startDate: {
        lte: now,
      },
      OR: [
        { endDate: null },
        { endDate: { gte: now } },
      ],
    },
    orderBy: {
      startDate: "desc",
    },
    select: {
      id: true,
      assignmentType: true,
      startDate: true,
      endDate: true,
      department: {
        select: {
          id: true,
          code: true,
          name: true,
          isActive: true,
          school: {
            select: {
              id: true,
              name: true,
            },
          },
          campus: {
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
    throw createError(
      "You do not have an active department head assignment.",
      403
    );
  }

  if (!assignment.department.isActive) {
    throw createError(
      "Your assigned department is currently inactive.",
      403
    );
  }

  return assignment;
}

/**
 * Get the latest officially published allocation version.
 */
async function getLatestPublishedVersion() {
  return prisma.finalAllocationVersion.findFirst({
    where: {
      status: "PUBLISHED",
    },
    orderBy: [
      {
        approvedAt: "desc",
      },
      {
        versionNumber: "desc",
      },
    ],
    select: {
      id: true,
      versionNumber: true,
      status: true,
      approvedAt: true,
      createdAt: true,
      selectionPeriod: {
        select: {
          id: true,
          name: true,
          type: true,
          status: true,
          academicYear: {
            select: {
              id: true,
              name: true,
            },
          },
        },
      },
    },
  });
}

/**
 * Get allocation statistics for one department
 * in one published allocation version.
 */
async function getDepartmentAllocationStatistics(
  allocationVersionId,
  departmentId
) {
  const where = {
    allocationVersionId,
    departmentId,
  };

  const [
    totalAllocatedStudents,
    allocationsByStatus,
    allocationsByPreference,
  ] = await Promise.all([
    prisma.finalAllocation.count({
      where,
    }),

    prisma.finalAllocation.groupBy({
      by: ["status"],
      where,
      _count: {
        _all: true,
      },
    }),

    prisma.finalAllocation.groupBy({
      by: ["preferenceRank"],
      where,
      _count: {
        _all: true,
      },
      orderBy: {
        preferenceRank: "asc",
      },
    }),
  ]);

  return {
    totalAllocatedStudents,

    allocationsByStatus: allocationsByStatus.map((item) => ({
      status: item.status,
      count: item._count._all,
    })),

    allocationsByPreference: allocationsByPreference.map((item) => ({
      preferenceRank: item.preferenceRank,
      count: item._count._all,
    })),
  };
}

/**
 * Department Head Dashboard
 */
export async function getDepartmentHeadDashboard(userId) {
  const assignment =
    await getDepartmentHeadAssignmentOrThrow(userId);

  const department = assignment.department;

  const publishedVersion = await getLatestPublishedVersion();

  // No published results yet.
  if (!publishedVersion) {
    return {
      department,
      assignment: {
        type: assignment.assignmentType,
        startDate: assignment.startDate,
        endDate: assignment.endDate,
      },
      selectionPeriod: null,
      publishedVersion: null,
      capacity: {
        approvedCapacity: 0,
        remainingCapacity: 0,
      },
      statistics: {
        totalAllocatedStudents: 0,
        allocationsByStatus: [],
        allocationsByPreference: [],
      },
      hasPublishedResults: false,
    };
  }

  const selectionPeriod = publishedVersion.selectionPeriod;

  const [departmentConfig, statistics] = await Promise.all([
    prisma.departmentSelectionConfig.findUnique({
      where: {
        selectionPeriodId_departmentId: {
          selectionPeriodId: selectionPeriod.id,
          departmentId: department.id,
        },
      },
      select: {
        proposedCapacity: true,
        approvedCapacity: true,
        status: true,
        approvedAt: true,
      },
    }),

    getDepartmentAllocationStatistics(
      publishedVersion.id,
      department.id
    ),
  ]);

  const approvedCapacity =
    departmentConfig?.status === "APPROVED"
      ? departmentConfig.approvedCapacity ?? 0
      : 0;

  const remainingCapacity = Math.max(
    approvedCapacity - statistics.totalAllocatedStudents,
    0
  );

  return {
    department,

    assignment: {
      type: assignment.assignmentType,
      startDate: assignment.startDate,
      endDate: assignment.endDate,
    },

    selectionPeriod,

    publishedVersion: {
      id: publishedVersion.id,
      versionNumber: publishedVersion.versionNumber,
      status: publishedVersion.status,
      approvedAt: publishedVersion.approvedAt,
      createdAt: publishedVersion.createdAt,
    },

    capacity: {
      proposedCapacity: departmentConfig?.proposedCapacity ?? null,
      approvedCapacity,
      remainingCapacity,
      configurationStatus: departmentConfig?.status ?? null,
    },

    statistics,

    hasPublishedResults: true,
  };
}
