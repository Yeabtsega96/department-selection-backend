
import prisma from "../../config/prisma.js";

function createError(message, statusCode = 400) {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
}

// Shared allocation run lookup
async function getAllocationRunOrThrow(allocationRunId) {
  const allocationRun = await prisma.allocationRun.findUnique({
    where: {
      id: allocationRunId,
    },
    select: {
      id: true,
      selectionPeriodId: true,
      runNumber: true,
      status: true,
      algorithmVersion: true,
      createdAt: true,
      completedAt: true,
    },
  });

  if (!allocationRun) {
    throw createError("Allocation run not found.", 404);
  }

  return allocationRun;
}

// Shared pagination helper
function getPaginationOptions({ page = 1, limit = 20 } = {}) {
  const parsedPage = Number(page);
  const parsedLimit = Number(limit);

  const normalizedPage =
    Number.isInteger(parsedPage) && parsedPage > 0
      ? parsedPage
      : 1;

  const normalizedLimit =
    Number.isInteger(parsedLimit) && parsedLimit > 0
      ? Math.min(parsedLimit, 100)
      : 20;

  return {
    page: normalizedPage,
    limit: normalizedLimit,
    skip: (normalizedPage - 1) * normalizedLimit,
  };
}

// Shared pagination metadata
function getPaginationMetadata(page, limit, totalResults) {
  return {
    page,
    limit,
    totalResults,
    totalPages: Math.ceil(totalResults / limit),
  };
}

// 1. Get all allocation results
export async function getAllocationResults(
  allocationRunId,
  {
    page = 1,
    limit = 20,
    status,
    departmentId,
    search,
  } = {},
) {
  const allocationRun =
    await getAllocationRunOrThrow(allocationRunId);

  const pagination = getPaginationOptions({ page, limit });

  const where = {
    allocationRunId,
    ...(status && { status }),
    ...(departmentId && { departmentId }),
    ...(search?.trim() && {
      student: {
        universityStudentId: {
          contains: search.trim(),
        },
      },
    }),
  };

  const [
    totalResults,
    allocatedStudents,
    unallocatedStudents,
    totalFilteredResults,
    results,
  ] = await Promise.all([
    // Global statistics
    prisma.allocationResult.count({
      where: { allocationRunId },
    }),

    prisma.allocationResult.count({
      where: {
        allocationRunId,
        status: "ALLOCATED",
      },
    }),

    prisma.allocationResult.count({
      where: {
        allocationRunId,
        status: "UNALLOCATED",
      },
    }),

    // Count matching filtered records
    prisma.allocationResult.count({
      where,
    }),

    // Fetch requested page
    prisma.allocationResult.findMany({
      where,
      include: {
        student: {
          select: {
            universityStudentId: true,
          },
        },
        department: {
          select: {
            id: true,
            code: true,
            name: true,
          },
        },
      },
      orderBy: [
        { status: "asc" },
        { totalScore: "desc" },
        { studentId: "asc" },
      ],
      skip: pagination.skip,
      take: pagination.limit,
    }),
  ]);

  return {
    allocationRun,

    summary: {
      totalResults,
      allocatedStudents,
      unallocatedStudents,
      allocationRate:
        totalResults > 0
          ? Number(
              (
                (allocatedStudents / totalResults) *
                100
              ).toFixed(2),
            )
          : 0,
    },

    pagination: getPaginationMetadata(
      pagination.page,
      pagination.limit,
      totalFilteredResults,
    ),

    results,
  };
}

// 2. Get allocated students
export async function getAllocatedStudents(
  allocationRunId,
  { page = 1, limit = 20 } = {},
) {
  const allocationRun =
    await getAllocationRunOrThrow(allocationRunId);

  const pagination = getPaginationOptions({ page, limit });

  const where = {
    allocationRunId,
    status: "ALLOCATED",
  };

  const [totalAllocatedStudents, results] = await Promise.all([
    prisma.allocationResult.count({
      where,
    }),

    prisma.allocationResult.findMany({
      where,
      include: {
        student: {
          select: {
            universityStudentId: true,
          },
        },
        department: {
          select: {
            id: true,
            code: true,
            name: true,
          },
        },
      },
      orderBy: [
        { totalScore: "desc" },
        { studentId: "asc" },
      ],
      skip: pagination.skip,
      take: pagination.limit,
    }),
  ]);

  return {
    allocationRun,
    totalAllocatedStudents,
    pagination: getPaginationMetadata(
      pagination.page,
      pagination.limit,
      totalAllocatedStudents,
    ),
    results,
  };
}

// 3. Get unallocated students
export async function getUnallocatedStudents(
  allocationRunId,
  { page = 1, limit = 20 } = {},
) {
  const allocationRun =
    await getAllocationRunOrThrow(allocationRunId);

  const pagination = getPaginationOptions({ page, limit });

  const where = {
    allocationRunId,
    status: "UNALLOCATED",
  };

  const [totalUnallocatedStudents, results] = await Promise.all([
    prisma.allocationResult.count({
      where,
    }),

    prisma.allocationResult.findMany({
      where,
      include: {
        student: {
          select: {
            universityStudentId: true,
          },
        },
      },
      orderBy: [
        { totalScore: "desc" },
        { studentId: "asc" },
      ],
      skip: pagination.skip,
      take: pagination.limit,
    }),
  ]);

  return {
    allocationRun,
    totalUnallocatedStudents,
    pagination: getPaginationMetadata(
      pagination.page,
      pagination.limit,
      totalUnallocatedStudents,
    ),
    results,
  };
}

// 4. Get students allocated to a specific department
export async function getDepartmentAllocatedStudents(
  allocationRunId,
  departmentId,
  { page = 1, limit = 20 } = {},
) {
  const allocationRun =
    await getAllocationRunOrThrow(allocationRunId);

  const department = await prisma.department.findUnique({
    where: {
      id: departmentId,
    },
    select: {
      id: true,
      code: true,
      name: true,
    },
  });

  if (!department) {
    throw createError("Department not found.", 404);
  }

  const pagination = getPaginationOptions({ page, limit });

  const where = {
    allocationRunId,
    departmentId,
    status: "ALLOCATED",
  };

  const [totalAllocatedStudents, results] = await Promise.all([
    prisma.allocationResult.count({
      where,
    }),

    prisma.allocationResult.findMany({
      where,
      include: {
        student: {
          select: {
            universityStudentId: true,
          },
        },
      },
      orderBy: [
        { totalScore: "desc" },
        { studentId: "asc" },
      ],
      skip: pagination.skip,
      take: pagination.limit,
    }),
  ]);

  return {
    allocationRun,
    department,
    totalAllocatedStudents,
    pagination: getPaginationMetadata(
      pagination.page,
      pagination.limit,
      totalAllocatedStudents,
    ),
    results,
  };
}

// 5. Get allocation summary grouped by department
export async function getAllocationDepartmentSummary(allocationRunId) {
  const allocationRun =
    await getAllocationRunOrThrow(allocationRunId);

  const results = await prisma.allocationResult.findMany({
    where: {
      allocationRunId,
    },
    include: {
      department: {
        select: {
          id: true,
          code: true,
          name: true,
        },
      },
    },
  });

  const departmentMap = new Map();

  for (const result of results) {
    if (result.status !== "ALLOCATED" || !result.department) {
      continue;
    }

    const departmentId = result.departmentId;

    if (!departmentMap.has(departmentId)) {
      departmentMap.set(departmentId, {
        departmentId,
        departmentCode: result.department.code,
        departmentName: result.department.name,
        allocatedStudents: 0,
      });
    }

    departmentMap.get(departmentId).allocatedStudents++;
  }

  const departmentSummary = Array.from(
    departmentMap.values(),
  ).sort((a, b) =>
    a.departmentCode.localeCompare(b.departmentCode),
  );

  const allocatedStudents = results.filter(
    (result) => result.status === "ALLOCATED",
  ).length;

  const unallocatedStudents = results.filter(
    (result) => result.status === "UNALLOCATED",
  ).length;

  return {
    allocationRun,
    summary: {
      totalStudents: results.length,
      allocatedStudents,
      unallocatedStudents,
      totalDepartments: departmentSummary.length,
    },
    departments: departmentSummary,
  };
}

// 6. Get a specific student's allocation result
export async function getAllocationResultByStudent(
  allocationRunId,
  studentId,
) {
  const allocationRun =
    await getAllocationRunOrThrow(allocationRunId);

  const result = await prisma.allocationResult.findUnique({
    where: {
      allocationRunId_studentId: {
        allocationRunId,
        studentId,
      },
    },
    include: {
      student: {
        select: {
          universityStudentId: true,
        },
      },
      department: {
        select: {
          id: true,
          code: true,
          name: true,
        },
      },
    },
  });

  if (!result) {
    throw createError(
      "Allocation result not found for this student and allocation run.",
      404,
    );
  }

  return {
    allocationRun,
    result,
  };
}
