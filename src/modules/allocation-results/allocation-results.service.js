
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

// 1. Get all allocation results
export async function getAllocationResults(allocationRunId) {
  const allocationRun = await getAllocationRunOrThrow(allocationRunId);

  const results = await prisma.allocationResult.findMany({
    where: {
      allocationRunId,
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
    orderBy: [
      {
        status: "asc",
      },
      {
        totalScore: "desc",
      },
      {
        studentId: "asc",
      },
    ],
  });

  const allocatedStudents = results.filter(
    (result) => result.status === "ALLOCATED",
  ).length;

  const unallocatedStudents = results.filter(
    (result) => result.status === "UNALLOCATED",
  ).length;

  return {
    allocationRun,
    summary: {
      totalResults: results.length,
      allocatedStudents,
      unallocatedStudents,
    },
    results,
  };
}

// 2. Get allocated students
export async function getAllocatedStudents(allocationRunId) {
  const allocationRun = await getAllocationRunOrThrow(allocationRunId);

  const results = await prisma.allocationResult.findMany({
    where: {
      allocationRunId,
      status: "ALLOCATED",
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
    orderBy: [
      {
        totalScore: "desc",
      },
      {
        studentId: "asc",
      },
    ],
  });

  return {
    allocationRun,
    totalAllocatedStudents: results.length,
    results,
  };
}

// 3. Get unallocated students
export async function getUnallocatedStudents(allocationRunId) {
  const allocationRun = await getAllocationRunOrThrow(allocationRunId);

  const results = await prisma.allocationResult.findMany({
    where: {
      allocationRunId,
      status: "UNALLOCATED",
    },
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
  });

  return {
    allocationRun,
    totalUnallocatedStudents: results.length,
    results,
  };
}

// 4. Get students allocated to a specific department
export async function getDepartmentAllocatedStudents(
  allocationRunId,
  departmentId,
) {
  const allocationRun = await getAllocationRunOrThrow(allocationRunId);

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

  const results = await prisma.allocationResult.findMany({
    where: {
      allocationRunId,
      departmentId,
      status: "ALLOCATED",
    },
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
  });

  return {
    allocationRun,
    department,
    totalAllocatedStudents: results.length,
    results,
  };
}

// 5. Get allocation summary grouped by department
export async function getAllocationDepartmentSummary(allocationRunId) {
  const allocationRun = await getAllocationRunOrThrow(allocationRunId);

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

  const departmentSummary = Array.from(departmentMap.values()).sort(
    (a, b) => a.departmentCode.localeCompare(b.departmentCode),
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
  const allocationRun = await getAllocationRunOrThrow(allocationRunId);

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
