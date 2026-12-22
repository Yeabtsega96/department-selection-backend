
import prisma from "../../config/prisma.js";

function createError(message, statusCode = 400) {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
}

// Validate selection period
async function getSelectionPeriodOrThrow(selectionPeriodId) {
  const selectionPeriod = await prisma.selectionPeriod.findUnique({
    where: { id: selectionPeriodId },
    select: {
      id: true,
      name: true,
      type: true,
      status: true,
    },
  });

  if (!selectionPeriod) {
    throw createError("Selection period not found.", 404);
  }

  return selectionPeriod;
}

// Get the latest published allocation version
async function getPublishedAllocationVersion(selectionPeriodId) {
  return prisma.finalAllocationVersion.findFirst({
    where: {
      selectionPeriodId,
      status: "PUBLISHED",
    },
    orderBy: {
      versionNumber: "desc",
    },
    select: {
      id: true,
      versionNumber: true,
      selectionPeriodId: true,
      status: true,
      approvedAt: true,
    },
  });
}

// Get allocations belonging to a published version
async function getPublishedAllocations(selectionPeriodId) {
  const publishedVersion =
    await getPublishedAllocationVersion(selectionPeriodId);

  if (!publishedVersion) {
    return {
      publishedVersion: null,
      allocations: [],
    };
  }

  const allocations = await prisma.finalAllocation.findMany({
    where: {
      allocationVersionId: publishedVersion.id,
    },
    select: {
      id: true,
      studentId: true,
      departmentId: true,
      preferenceRank: true,
      totalScore: true,
      status: true,
      department: {
        select: {
          id: true,
          code: true,
          name: true,
        },
      },
    },
  });

  return {
    publishedVersion,
    allocations,
  };
}

// Get general department summary
export async function getDepartmentReportSummary() {
  const [
    totalDepartments,
    activeDepartments,
    inactiveDepartments,
    totalCampuses,
    activeCampuses,
    totalSchools,
    activeSchools,
  ] = await Promise.all([
    prisma.department.count(),

    prisma.department.count({
      where: { isActive: true },
    }),

    prisma.department.count({
      where: { isActive: false },
    }),

    prisma.campus.count(),

    prisma.campus.count({
      where: { isActive: true },
    }),

    prisma.school.count(),

    prisma.school.count({
      where: { isActive: true },
    }),
  ]);

  return {
    totalDepartments,
    activeDepartments,
    inactiveDepartments,

    totalCampuses,
    activeCampuses,

    totalSchools,
    activeSchools,
  };
}

// Get department allocation report
export async function getDepartmentAllocationReport(selectionPeriodId) {
  const selectionPeriod =
    await getSelectionPeriodOrThrow(selectionPeriodId);

  const { publishedVersion, allocations } =
    await getPublishedAllocations(selectionPeriodId);

  if (!publishedVersion) {
    return {
      selectionPeriod,
      publishedVersion: null,
      message: "No published allocation is available.",
      report: null,
    };
  }

  const departments = await prisma.department.findMany({
    select: {
      id: true,
      code: true,
      name: true,
      isActive: true,
      campus: {
        select: {
          id: true,
          code: true,
          name: true,
        },
      },
      school: {
        select: {
          id: true,
          code: true,
          name: true,
        },
      },
    },
    orderBy: {
      name: "asc",
    },
  });

  const departmentMap = new Map();

  for (const department of departments) {
    departmentMap.set(department.id, {
      ...department,
      allocatedStudents: 0,
    });
  }

  const statusCounts = {};

  let totalAllocated = 0;
  let totalUnallocated = 0;

  for (const allocation of allocations) {
    statusCounts[allocation.status] =
      (statusCounts[allocation.status] || 0) + 1;

    if (allocation.status === "ALLOCATED") {
      totalAllocated++;

      if (allocation.departmentId) {
        const department = departmentMap.get(
          allocation.departmentId,
        );

        if (department) {
          department.allocatedStudents++;
        }
      }
    } else {
      totalUnallocated++;
    }
  }

  return {
    selectionPeriod,
    publishedVersion,
    report: {
      totalAllocations: allocations.length,
      totalAllocated,
      totalUnallocated,

      allocationRate:
        allocations.length > 0
          ? Number(
              ((totalAllocated / allocations.length) * 100).toFixed(2),
            )
          : 0,

      statusCounts,
      departments: Array.from(departmentMap.values()),
    },
  };
}

// Get department capacity report
export async function getDepartmentCapacityReport(selectionPeriodId) {
  const selectionPeriod =
    await getSelectionPeriodOrThrow(selectionPeriodId);

  const { publishedVersion, allocations } =
    await getPublishedAllocations(selectionPeriodId);

  const departments = await prisma.department.findMany({
    include: {
      campus: {
        select: {
          id: true,
          code: true,
          name: true,
        },
      },
      school: {
        select: {
          id: true,
          code: true,
          name: true,
        },
      },
      selectionConfigs: {
        where: {
          selectionPeriodId,
          status: "APPROVED",
        },
        select: {
          id: true,
          proposedCapacity: true,
          approvedCapacity: true,
          femaleQuotaPercentage: true,
          status: true,
        },
      },
    },
    orderBy: {
      name: "asc",
    },
  });

  const allocationCounts = new Map();

  for (const allocation of allocations) {
    if (
      allocation.status === "ALLOCATED" &&
      allocation.departmentId
    ) {
      allocationCounts.set(
        allocation.departmentId,
        (allocationCounts.get(allocation.departmentId) || 0) + 1,
      );
    }
  }

  const report = departments.map((department) => {
    const config = department.selectionConfigs[0] || null;

    const approvedCapacity = config?.approvedCapacity ?? null;
    const allocatedStudents =
      allocationCounts.get(department.id) || 0;

    const remainingCapacity =
      approvedCapacity !== null
        ? approvedCapacity - allocatedStudents
        : null;

    const occupancyRate =
      approvedCapacity !== null && approvedCapacity > 0
        ? Number(
            ((allocatedStudents / approvedCapacity) * 100).toFixed(2),
          )
        : null;

    return {
      id: department.id,
      code: department.code,
      name: department.name,
      isActive: department.isActive,

      campus: department.campus,
      school: department.school,

      configuration: config
        ? {
            id: config.id,
            proposedCapacity: config.proposedCapacity,
            approvedCapacity: config.approvedCapacity,
            femaleQuotaPercentage: config.femaleQuotaPercentage,
            status: config.status,
          }
        : null,

      approvedCapacity,
      allocatedStudents,
      remainingCapacity,
      occupancyRate,
    };
  });

  const totalApprovedCapacity = report.reduce(
    (total, department) =>
      total + (department.approvedCapacity ?? 0),
    0,
  );

  const totalAllocated = report.reduce(
    (total, department) => total + department.allocatedStudents,
    0,
  );

  return {
    selectionPeriod,
    publishedVersion,
    message: publishedVersion
      ? undefined
      : "No published allocation is available. Allocated student counts are currently zero.",

    summary: {
      totalDepartments: report.length,
      departmentsWithApprovedCapacity: report.filter(
        (department) => department.approvedCapacity !== null,
      ).length,
      totalApprovedCapacity,
      totalAllocated,
      totalRemainingCapacity:
        totalApprovedCapacity - totalAllocated,
      overallOccupancyRate:
        totalApprovedCapacity > 0
          ? Number(
              ((totalAllocated / totalApprovedCapacity) * 100).toFixed(2),
            )
          : 0,
    },

    departments: report,
  };
}

// Get individual department report
export async function getDepartmentDetailReport(
  departmentId,
  selectionPeriodId = null,
) {
  const department = await prisma.department.findUnique({
    where: {
      id: departmentId,
    },
    include: {
      campus: {
        select: {
          id: true,
          code: true,
          name: true,
          location: true,
        },
      },
      school: {
        select: {
          id: true,
          code: true,
          name: true,
        },
      },
      headAssignments: {
        where: {
          status: "ACTIVE",
        },
        orderBy: {
          startDate: "desc",
        },
        select: {
          id: true,
          userId: true,
          assignmentType: true,
          status: true,
          startDate: true,
          endDate: true,
          user: {
            select: {
              id: true,
              name: true,
              email: true,
            },
          },
        },
      },
    },
  });

  if (!department) {
    throw createError("Department not found.", 404);
  }

  if (!selectionPeriodId) {
    return {
      department,
      selectionPeriod: null,
      publishedVersion: null,
      allocationSummary: null,
      capacity: null,
    };
  }

  const selectionPeriod =
    await getSelectionPeriodOrThrow(selectionPeriodId);

  const config = await prisma.departmentSelectionConfig.findUnique({
    where: {
      selectionPeriodId_departmentId: {
        selectionPeriodId,
        departmentId,
      },
    },
    select: {
      id: true,
      proposedCapacity: true,
      approvedCapacity: true,
      femaleQuotaPercentage: true,
      status: true,
    },
  });

  const { publishedVersion, allocations } =
    await getPublishedAllocations(selectionPeriodId);

  const departmentAllocations = allocations.filter(
    (allocation) => allocation.departmentId === departmentId,
  );

  const allocatedStudents = departmentAllocations.filter(
    (allocation) => allocation.status === "ALLOCATED",
  ).length;

  const approvedCapacity = config?.approvedCapacity ?? null;

  return {
    department,
    selectionPeriod,
    publishedVersion,

    capacity: {
      configuration: config,
      approvedCapacity,
      allocatedStudents,
      remainingCapacity:
        approvedCapacity !== null
          ? approvedCapacity - allocatedStudents
          : null,
      occupancyRate:
        approvedCapacity !== null && approvedCapacity > 0
          ? Number(
              ((allocatedStudents / approvedCapacity) * 100).toFixed(2),
            )
          : null,
    },

    allocationSummary: publishedVersion
      ? {
          totalAllocations: departmentAllocations.length,
          allocatedStudents,
        }
      : null,
  };
}
