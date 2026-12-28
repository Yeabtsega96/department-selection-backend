import prisma from "../../config/prisma.js";

import { createError } from "../../utils/createError.js";

// 1. Get the Department Head's active department assignment
async function getDepartmentHeadAssignmentOrThrow(userId) {
  const assignment = await prisma.departmentHeadAssignment.findFirst({
    where: {
      userId,
      status: "ACTIVE",
    },

    select: {
      departmentId: true,
      department: {
        select: {
          id: true,
          code: true,
          name: true,
        },
      },
    },
  });

  if (!assignment) {
    throw createError(
      "You do not have an active department head assignment.",
      403,
    );
  }

  return assignment;
}

// Get the latest officially published allocation version
async function getLatestPublishedVersionOrThrow() {
  const version = await prisma.finalAllocationVersion.findFirst({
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
      selectionPeriodId: true,
      versionNumber: true,
      status: true,
      approvedAt: true,
    },
  });

  if (!version) {
    throw createError(
      "No officially published allocation results are available.",
      404,
    );
  }

  return version;
}

// Shared pagination helper
function getPagination(page = 1, limit = 20) {
  return {
    page: Number(page),
    limit: Number(limit),
  };
}

// Get published results for the Department Head's department

export async function getDepartmentHeadResults(
  userId,
  { page = 1, limit = 20, search } = {},
) {
  const assignment = await getDepartmentHeadAssignmentOrThrow(userId);

  const version = await getLatestPublishedVersionOrThrow();

  const pagination = getPagination(page, limit);
  const skip = (pagination.page - 1) * pagination.limit;

  const where = {
    allocationVersionId: version.id,
    departmentId: assignment.departmentId,
    status: "ALLOCATED",
    ...(search && {
      student: {
        universityStudentId: {
          contains: search.trim(),
        },
      },
    }),
  };

  const [totalAllocatedStudents, results] = await Promise.all([
    prisma.finalAllocation.count({
      where,
    }),

    prisma.finalAllocation.findMany({
      where,
      include: {
        student: {
          select: {
            universityStudentId: true,
          },
        },
      },
      orderBy: [
        {
          totalScore: "desc",
        },
        {
          studentId: "asc",
        },
      ],
      skip,
      take: pagination.limit,
    }),
  ]);

  return {
    department: assignment.department,
    allocationVersion: version,
    totalAllocatedStudents,
    pagination: {
      ...pagination,
      totalResults: totalAllocatedStudents,
      totalPages: Math.ceil(totalAllocatedStudents / pagination.limit),
    },
    results,
  };
}

// Get a specific student's published result in the assigned department
export async function getDepartmentHeadStudentResult(userId, studentId) {
  const assignment = await getDepartmentHeadAssignmentOrThrow(userId);

  const version = await getLatestPublishedVersionOrThrow();

  const result = await prisma.finalAllocation.findFirst({
    where: {
      allocationVersionId: version.id,
      departmentId: assignment.departmentId,
      studentId,
      status: "ALLOCATED",
    },

    include: {
      student: {
        select: {
          universityStudentId: true,
        },
      },
    },
  });

  if (!result) {
    throw createError(
      "Published allocation result not found for this student in your department.",
      404,
    );
  }

  return {
    department: assignment.department,
    allocationVersion: version,
    result,
  };
}

// Get published allocation summary for the assigned department
export async function getDepartmentHeadAllocationSummary(userId) {
  const assignment = await getDepartmentHeadAssignmentOrThrow(userId);

  const version = await getLatestPublishedVersionOrThrow();

  const where = {
    allocationVersionId: version.id,
    departmentId: assignment.departmentId,
    status: "ALLOCATED",
  };

  const totalAllocatedStudents = await prisma.finalAllocation.count({
    where,
  });

  return {
    department: assignment.department,
    allocationVersion: version,
    summary: {
      totalAllocatedStudents,
    },
  };
}
