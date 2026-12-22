
import prisma from "../../config/prisma.js";

function createError(message, statusCode = 400) {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
}

// ============================================================
// SHARED HELPERS
// ============================================================

// Get the published allocation version for a selection period
async function getPublishedAllocationVersion(selectionPeriodId) {
  const selectionPeriod = await prisma.selectionPeriod.findUnique({
    where: { id: selectionPeriodId },
    select: {
      id: true,
      name: true,
      academicYearId: true,
      academicYear: {
        select: {
          id: true,
          name: true,
        },
      },
    },
  });

  if (!selectionPeriod) {
    throw createError("Selection period not found.", 404);
  }

  const publishedVersion = await prisma.finalAllocationVersion.findFirst({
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
      approvedAt: true,
    },
  });

  return {
    selectionPeriod,
    publishedVersion,
  };
}

// Get allocations belonging to the published version
async function getPublishedAllocations(selectionPeriodId) {
  const { selectionPeriod, publishedVersion } =
    await getPublishedAllocationVersion(selectionPeriodId);

  if (!publishedVersion) {
    return {
      selectionPeriod,
      publishedVersion: null,
      allocations: null,
    };
  }

  const allocations = await prisma.finalAllocation.findMany({
    where: {
      allocationVersionId: publishedVersion.id,
    },
    include: {
      student: {
        select: {
          id: true,
          universityStudentId: true,
          gender: true,
          region: {
            select: {
              id: true,
              code: true,
              name: true,
              isDevelopingRegion: true,
            },
          },
          disabilityVerifications: {
            select: {
              id: true,
              verifiedAt: true,
            },
          },
          academicRecords: {
            where: {
              academicYearId: selectionPeriod.academicYearId,
            },
            select: {
              semester: true,
              semesterGPA: true,
            },
          },
        },
      },
      department: {
        select: {
          id: true,
          code: true,
          name: true,
          school: {
            select: {
              id: true,
              code: true,
              name: true,
            },
          },
        },
      },
    },
    orderBy: {
      createdAt: "asc",
    },
  });

  return {
    selectionPeriod,
    publishedVersion,
    allocations,
  };
}

// Calculate allocation counts
function getAllocationCounts(allocations) {
  const allocated = allocations.filter(
    (item) => item.status === "ALLOCATED",
  ).length;

  const unallocated = allocations.filter(
    (item) => item.status === "UNALLOCATED",
  ).length;

  const totalStudents = allocations.length;

  return {
    totalStudents,
    allocated,
    unallocated,
    allocationRate:
      totalStudents > 0
        ? Number(((allocated / totalStudents) * 100).toFixed(2))
        : 0,
  };
}

// Calculate average GPA from academic records
function getStudentGpa(student) {
  const records = student.academicRecords;

  if (!records || records.length === 0) {
    return null;
  }

  const totalGpa = records.reduce(
    (sum, record) => sum + Number(record.semesterGPA),
    0,
  );

  return Number((totalGpa / records.length).toFixed(2));
}

// Standard response when no published version exists
function getEmptyReport(selectionPeriod) {
  return {
    selectionPeriod,
    publishedVersion: null,
    message: "No published allocation is available.",
    report: null,
  };
}

// ============================================================
// 1. ALLOCATION SUMMARY REPORT
// ============================================================

export async function getAllocationReportSummary(selectionPeriodId) {
  const { selectionPeriod, publishedVersion, allocations } =
    await getPublishedAllocations(selectionPeriodId);

  if (!publishedVersion) {
    return getEmptyReport(selectionPeriod);
  }

  return {
    selectionPeriod,
    publishedVersion,
    summary: getAllocationCounts(allocations),
  };
}

// ============================================================
// 2. ALLOCATION BY SCHOOL REPORT
// ============================================================

export async function getAllocationReportBySchool(selectionPeriodId) {
  const { selectionPeriod, publishedVersion, allocations } =
    await getPublishedAllocations(selectionPeriodId);

  if (!publishedVersion) {
    return getEmptyReport(selectionPeriod);
  }

  const schoolMap = new Map();

  for (const allocation of allocations) {
    if (allocation.status !== "ALLOCATED") continue;

    const school = allocation.department?.school;

    const schoolId = school?.id ?? "NO_SCHOOL";
    const schoolName = school?.name ?? "Departments without a school";
    const schoolCode = school?.code ?? null;

    if (!schoolMap.has(schoolId)) {
      schoolMap.set(schoolId, {
        schoolId: school?.id ?? null,
        schoolCode,
        schoolName,
        allocatedStudents: 0,
      });
    }

    schoolMap.get(schoolId).allocatedStudents++;
  }

  return {
    selectionPeriod,
    publishedVersion,
    summary: {
      totalAllocatedStudents: allocations.filter(
        (item) => item.status === "ALLOCATED",
      ).length,
      unallocatedStudents: allocations.filter(
        (item) => item.status === "UNALLOCATED",
      ).length,
    },
    schools: Array.from(schoolMap.values()).sort(
      (a, b) => b.allocatedStudents - a.allocatedStudents,
    ),
  };
}

// ============================================================
// 3. ALLOCATION BY DEPARTMENT REPORT
// ============================================================

export async function getAllocationReportByDepartment(selectionPeriodId) {
  const { selectionPeriod, publishedVersion, allocations } =
    await getPublishedAllocations(selectionPeriodId);

  if (!publishedVersion) {
    return getEmptyReport(selectionPeriod);
  }

  const departmentMap = new Map();

  for (const allocation of allocations) {
    if (allocation.status !== "ALLOCATED" || !allocation.department) {
      continue;
    }

    const department = allocation.department;

    if (!departmentMap.has(department.id)) {
      departmentMap.set(department.id, {
        departmentId: department.id,
        departmentCode: department.code,
        departmentName: department.name,
        school: department.school
          ? {
              id: department.school.id,
              code: department.school.code,
              name: department.school.name,
            }
          : null,
        allocatedStudents: 0,
      });
    }

    departmentMap.get(department.id).allocatedStudents++;
  }

  return {
    selectionPeriod,
    publishedVersion,
    summary: {
      totalAllocatedStudents: allocations.filter(
        (item) => item.status === "ALLOCATED",
      ).length,
      unallocatedStudents: allocations.filter(
        (item) => item.status === "UNALLOCATED",
      ).length,
    },
    departments: Array.from(departmentMap.values()).sort(
      (a, b) => b.allocatedStudents - a.allocatedStudents,
    ),
  };
}

// ============================================================
// 4. ALLOCATION BY GENDER REPORT
// ============================================================

export async function getAllocationReportByGender(selectionPeriodId) {
  const { selectionPeriod, publishedVersion, allocations } =
    await getPublishedAllocations(selectionPeriodId);

  if (!publishedVersion) {
    return getEmptyReport(selectionPeriod);
  }

  const genderMap = new Map();

  for (const allocation of allocations) {
    const gender = allocation.student.gender;

    if (!genderMap.has(gender)) {
      genderMap.set(gender, {
        gender,
        totalStudents: 0,
        allocated: 0,
        unallocated: 0,
      });
    }

    const item = genderMap.get(gender);

    item.totalStudents++;

    if (allocation.status === "ALLOCATED") {
      item.allocated++;
    } else if (allocation.status === "UNALLOCATED") {
      item.unallocated++;
    }
  }

  const genders = Array.from(genderMap.values()).map((item) => ({
    ...item,
    allocationRate:
      item.totalStudents > 0
        ? Number(((item.allocated / item.totalStudents) * 100).toFixed(2))
        : 0,
  }));

  return {
    selectionPeriod,
    publishedVersion,
    genders,
  };
}

// ============================================================
// 5. ALLOCATION BY DISABILITY REPORT
// ============================================================

export async function getAllocationReportByDisability(selectionPeriodId) {
  const { selectionPeriod, publishedVersion, allocations } =
    await getPublishedAllocations(selectionPeriodId);

  if (!publishedVersion) {
    return getEmptyReport(selectionPeriod);
  }

  const disabilityGroups = {
    verified: {
      totalStudents: 0,
      allocated: 0,
      unallocated: 0,
    },
    notVerified: {
      totalStudents: 0,
      allocated: 0,
      unallocated: 0,
    },
  };

  for (const allocation of allocations) {
    const isVerified =
      allocation.student.disabilityVerifications.length > 0;

    const group = isVerified
      ? disabilityGroups.verified
      : disabilityGroups.notVerified;

    group.totalStudents++;

    if (allocation.status === "ALLOCATED") {
      group.allocated++;
    } else if (allocation.status === "UNALLOCATED") {
      group.unallocated++;
    }
  }

  return {
    selectionPeriod,
    publishedVersion,
    disability: disabilityGroups,
  };
}

// ============================================================
// 6. ALLOCATION BY GPA RANGE REPORT
// ============================================================

export async function getAllocationReportByGpaRange(selectionPeriodId) {
  const { selectionPeriod, publishedVersion, allocations } =
    await getPublishedAllocations(selectionPeriodId);

  if (!publishedVersion) {
    return getEmptyReport(selectionPeriod);
  }

  const ranges = [
    { label: "Below 2.00", min: 0, max: 2 },
    { label: "2.00 - 2.49", min: 2, max: 2.5 },
    { label: "2.50 - 2.99", min: 2.5, max: 3 },
    { label: "3.00 - 3.49", min: 3, max: 3.5 },
    { label: "3.50 - 4.00", min: 3.5, max: 4.01 },
  ];

  const gpaGroups = ranges.map((range) => ({
    range: range.label,
    totalStudents: 0,
    allocated: 0,
    unallocated: 0,
  }));

  const missingGpa = {
    totalStudents: 0,
    allocated: 0,
    unallocated: 0,
  };

  for (const allocation of allocations) {
    const gpa = getStudentGpa(allocation.student);

    if (gpa === null) {
      missingGpa.totalStudents++;

      if (allocation.status === "ALLOCATED") {
        missingGpa.allocated++;
      } else if (allocation.status === "UNALLOCATED") {
        missingGpa.unallocated++;
      }

      continue;
    }

    const rangeIndex = ranges.findIndex(
      (range) => gpa >= range.min && gpa < range.max,
    );

    if (rangeIndex === -1) {
      continue;
    }

    const group = gpaGroups[rangeIndex];

    group.totalStudents++;

    if (allocation.status === "ALLOCATED") {
      group.allocated++;
    } else if (allocation.status === "UNALLOCATED") {
      group.unallocated++;
    }
  }

  return {
    selectionPeriod,
    publishedVersion,
    academicYear: selectionPeriod.academicYear,
    gpaRanges: gpaGroups,
    missingGpa,
  };
}

// ============================================================
// 7. ALLOCATION BY STATUS REPORT
// ============================================================

export async function getAllocationReportByStatus(selectionPeriodId) {
  const { selectionPeriod, publishedVersion, allocations } =
    await getPublishedAllocations(selectionPeriodId);

  if (!publishedVersion) {
    return getEmptyReport(selectionPeriod);
  }

  const allocated = [];
  const unallocated = [];

  for (const allocation of allocations) {
    const student = allocation.student;

    const item = {
      studentId: student.id,
      universityStudentId: student.universityStudentId,
      gender: student.gender,
      region: {
        code: student.region.code,
        name: student.region.name,
      },
      totalScore: Number(allocation.totalScore),
      preferenceRank: allocation.preferenceRank,
      department: allocation.department
        ? {
            id: allocation.department.id,
            code: allocation.department.code,
            name: allocation.department.name,
          }
        : null,
      status: allocation.status,
      allocationMethod: allocation.allocationMethod,
    };

    if (allocation.status === "ALLOCATED") {
      allocated.push(item);
    } else if (allocation.status === "UNALLOCATED") {
      unallocated.push(item);
    }
  }

  return {
    selectionPeriod,
    publishedVersion,
    summary: getAllocationCounts(allocations),
    allocated,
    unallocated,
  };
}
