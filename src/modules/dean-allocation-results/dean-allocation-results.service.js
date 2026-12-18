
import prisma from "../../config/prisma.js";

// Get the Dean's active school assignment
async function getMySchoolAssignmentOrThrow(deanUserId) {
  const now = new Date();

  const assignments = await prisma.schoolDeanAssignment.findMany({
    where: {
      userId: deanUserId,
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
          code: true,
          name: true,
          description: true,
        },
      },
    },
    orderBy: {
      startDate: "desc",
    },
  });

  if (assignments.length === 0) {
    const error = new Error(
      "You do not have an active school dean assignment."
    );
    error.statusCode = 403;
    throw error;
  }

  if (assignments.length > 1) {
    const error = new Error(
      "Multiple active school dean assignments found. Please contact the administrator."
    );
    error.statusCode = 409;
    throw error;
  }

  return assignments[0];
}

// Get published allocation versions for the Dean's school
async function getPublishedSchoolAllocationsOrThrow(schoolId) {
  return prisma.finalAllocationVersion.findMany({
    where: {
      status: "PUBLISHED",
      allocations: {
        some: {
          department: {
            schoolId,
          },
        },
      },
    },
    include: {
      selectionPeriod: true,
      allocations: {
        where: {
          department: {
            schoolId,
          },
        },
        include: {
          student: {
            select: {
              id: true,
              universityStudentId: true,
              gender: true,
              enrollmentYear: true,
              studyProgram: true,
              studentStatus: true,
            },
          },
          department: {
            select: {
              id: true,
              code: true,
              name: true,
              schoolId: true,
            },
          },
        },
        orderBy: [
          {
            departmentId: "asc",
          },
          {
            preferenceRank: "asc",
          },
        ],
      },
    },
    orderBy: [
      {
        approvedAt: "desc",
      },
      {
        versionNumber: "desc",
      },
    ],
  });
}

// Get published allocation results for the Dean's school
export async function getMySchoolPublishedAllocations(deanUserId) {
  const assignment = await getMySchoolAssignmentOrThrow(deanUserId);

  const versions = await getPublishedSchoolAllocationsOrThrow(
    assignment.schoolId
  );

  const allocations = versions.flatMap((version) =>
    version.allocations.map((allocation) => ({
      allocationId: allocation.id,
      student: allocation.student,
      department: allocation.department,
      selectionPeriod: version.selectionPeriod,
      versionNumber: version.versionNumber,
      preferenceRank: allocation.preferenceRank,
      totalScore: allocation.totalScore,
      allocationStatus: allocation.status,
      allocationMethod: allocation.allocationMethod,
      reason: allocation.reason,
      publishedVersionStatus: version.status,
      approvedAt: version.approvedAt,
    }))
  );

  return {
    school: assignment.school,
    totalPublishedVersions: versions.length,
    totalSchoolAllocations: allocations.length,
    allocations,
  };
}

// Get published allocation summary for the Dean's school
export async function getMySchoolAllocationSummary(deanUserId) {
  const assignment = await getMySchoolAssignmentOrThrow(deanUserId);

  const versions = await getPublishedSchoolAllocationsOrThrow(
    assignment.schoolId
  );

  const summaryByVersion = versions.map((version) => {
    const departmentSummary = {};

    for (const allocation of version.allocations) {
      if (!allocation.department) continue;

      const departmentId = allocation.department.id;

      if (!departmentSummary[departmentId]) {
        departmentSummary[departmentId] = {
          departmentId,
          departmentCode: allocation.department.code,
          departmentName: allocation.department.name,
          allocatedStudents: 0,
          unallocatedStudents: 0,
        };
      }

      if (allocation.status === "ALLOCATED") {
        departmentSummary[departmentId].allocatedStudents++;
      } else if (allocation.status === "UNALLOCATED") {
        departmentSummary[departmentId].unallocatedStudents++;
      }
    }

    return {
      selectionPeriod: version.selectionPeriod,
      versionNumber: version.versionNumber,
      publishedAt: version.approvedAt,
      totalSchoolResults: version.allocations.length,
      totalAllocatedStudents: version.allocations.filter(
        (allocation) => allocation.status === "ALLOCATED"
      ).length,
      totalUnallocatedStudents: version.allocations.filter(
        (allocation) => allocation.status === "UNALLOCATED"
      ).length,
      departments: Object.values(departmentSummary),
    };
  });

  return {
    school: assignment.school,
    publishedVersions: summaryByVersion.length,
    summaries: summaryByVersion,
  };
}

// Get published allocation results for a department in the Dean's school
export async function getMySchoolDepartmentResults(
  deanUserId,
  departmentId
) {
  const assignment = await getMySchoolAssignmentOrThrow(deanUserId);

  const department = await prisma.department.findFirst({
    where: {
      id: departmentId,
      schoolId: assignment.schoolId,
    },
    select: {
      id: true,
      code: true,
      name: true,
      schoolId: true,
    },
  });

  if (!department) {
    const error = new Error(
      "Department not found in your assigned school."
    );
    error.statusCode = 404;
    throw error;
  }

  const versions = await prisma.finalAllocationVersion.findMany({
    where: {
      status: "PUBLISHED",
      allocations: {
        some: {
          departmentId,
        },
      },
    },
    include: {
      selectionPeriod: true,
      allocations: {
        where: {
          departmentId,
        },
        include: {
          student: {
            select: {
              id: true,
              universityStudentId: true,
              gender: true,
              enrollmentYear: true,
              studyProgram: true,
              studentStatus: true,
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
        orderBy: {
          preferenceRank: "asc",
        },
      },
    },
    orderBy: [
      {
        approvedAt: "desc",
      },
      {
        versionNumber: "desc",
      },
    ],
  });

  const results = versions.map((version) => ({
    selectionPeriod: version.selectionPeriod,
    versionNumber: version.versionNumber,
    publishedVersionStatus: version.status,
    approvedAt: version.approvedAt,
    allocations: version.allocations,
    totalStudents: version.allocations.length,
    allocatedStudents: version.allocations.filter(
      (allocation) => allocation.status === "ALLOCATED"
    ).length,
    unallocatedStudents: version.allocations.filter(
      (allocation) => allocation.status === "UNALLOCATED"
    ).length,
  }));

  return {
    school: assignment.school,
    department,
    publishedVersions: results.length,
    results,
  };
}
