
import prisma from "../../config/prisma.js";
import { createError } from "../../utils/createError.js";

// --------------------------------------------------
// Shared helpers
// --------------------------------------------------

// Get selection period or throw 404
async function getSelectionPeriodOrThrow(selectionPeriodId) {
  const selectionPeriod = await prisma.selectionPeriod.findUnique({
    where: {
      id: selectionPeriodId,
    },
    select: {
      id: true,
      name: true,
      type: true,
      status: true,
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

  return selectionPeriod;
}

// Get latest published final allocation version for a period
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
    },
  });
}

// Get published allocations
async function getPublishedAllocations(selectionPeriodId) {
  const selectionPeriod =
    await getSelectionPeriodOrThrow(selectionPeriodId);

  const publishedVersion =
    await getPublishedAllocationVersion(selectionPeriodId);

  if (!publishedVersion) {
    return {
      selectionPeriod,
      publishedVersion: null,
      allocations: [],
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
          studentStatus: true,
          region: {
            select: {
              id: true,
              code: true,
              name: true,
              isDevelopingRegion: true,
            },
          },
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

  return {
    selectionPeriod,
    publishedVersion,
    allocations,
  };
}

// Count allocation statuses
function getAllocationCounts(allocations) {
  const totalStudents = allocations.length;

  const allocatedStudents = allocations.filter(
    (allocation) =>
      allocation.status === "ALLOCATED",
  ).length;

  const unallocatedStudents =
    totalStudents - allocatedStudents;

  const allocationRate =
    totalStudents > 0
      ? Number(
          (
            (allocatedStudents / totalStudents) *
            100
          ).toFixed(2),
        )
      : 0;

  return {
    totalStudents,
    allocatedStudents,
    unallocatedStudents,
    allocationRate,
  };
}

// Return consistent response when allocation is not published
function getEmptyAllocationReport(selectionPeriod) {
  return {
    selectionPeriod,
    publishedVersion: null,
    message: "No published allocation is available.",
    report: null,
  };
}

// --------------------------------------------------
// 1. Student Summary Report
// --------------------------------------------------

export async function getStudentReportSummary() {
  const [
    totalStudents,
    activeStudents,
    academicRecordCount,
    preferenceCount,
    allocationCount,
    disabilityVerifiedStudents,
  ] = await Promise.all([
    prisma.studentProfile.count(),

    prisma.studentProfile.count({
      where: {
        studentStatus: "ACTIVE",
      },
    }),

    prisma.studentAcademicRecord.count(),

    prisma.studentPreference.count(),

    prisma.finalAllocation.count(),

    prisma.studentDisabilityVerification.findMany({
      distinct: ["studentId"],
      select: {
        studentId: true,
      },
    }),
  ]);

  return {
    totalStudents,
    activeStudents,
    inactiveStudents: totalStudents - activeStudents,
    studentsWithAcademicRecords:
      await prisma.studentProfile.count({
        where: {
          academicRecords: {
            some: {},
          },
        },
      }),
    totalAcademicRecords: academicRecordCount,
    totalPreferenceRecords: preferenceCount,
    totalFinalAllocationRecords: allocationCount,
    studentsWithVerifiedDisability:
      disabilityVerifiedStudents.length,
  };
}

// --------------------------------------------------
// 2. Student Academic Report
// --------------------------------------------------

export async function getStudentAcademicReport(
  academicYearId = null,
) {
  const where = {};

  if (academicYearId) {
    where.academicYearId = academicYearId;
  }

  const records = await prisma.studentAcademicRecord.findMany({
    where,
    select: {
      studentId: true,
      academicYearId: true,
      semester: true,
      semesterGPA: true,
    },
  });

  const totalRecords = records.length;

  const studentsWithRecords = new Set(
    records.map((record) => record.studentId),
  ).size;

  const gpaRanges = [
    {
      label: "Below 2.00",
      min: 0,
      max: 2,
      count: 0,
    },
    {
      label: "2.00 - 2.49",
      min: 2,
      max: 2.5,
      count: 0,
    },
    {
      label: "2.50 - 2.99",
      min: 2.5,
      max: 3,
      count: 0,
    },
    {
      label: "3.00 - 3.49",
      min: 3,
      max: 3.5,
      count: 0,
    },
    {
      label: "3.50 - 4.00",
      min: 3.5,
      max: 4.01,
      count: 0,
    },
  ];

  let totalGpa = 0;

  for (const record of records) {
    const gpa = Number(record.semesterGPA);

    totalGpa += gpa;

    const range = gpaRanges.find(
      (item) => gpa >= item.min && gpa < item.max,
    );

    if (range) {
      range.count++;
    }
  }

  return {
    academicYearId,
    totalAcademicRecords: totalRecords,
    studentsWithRecords,
    averageSemesterGpa:
      totalRecords > 0
        ? Number((totalGpa / totalRecords).toFixed(2))
        : null,
    gpaDistribution: gpaRanges,
  };
}

// --------------------------------------------------
// 3. Student Allocation Report
// --------------------------------------------------

export async function getStudentAllocationReport(
  selectionPeriodId,
) {
  const {
    selectionPeriod,
    publishedVersion,
    allocations,
  } = await getPublishedAllocations(selectionPeriodId);

  if (!publishedVersion) {
    return getEmptyAllocationReport(selectionPeriod);
  }

  const counts = getAllocationCounts(allocations);

  const byStatus = {};

  for (const allocation of allocations) {
    byStatus[allocation.status] =
      (byStatus[allocation.status] || 0) + 1;
  }

  return {
    selectionPeriod,
    publishedVersion,
    report: {
      ...counts,
      byStatus,
    },
  };
}

// --------------------------------------------------
// 4. Student Preference Report
// --------------------------------------------------

export async function getStudentPreferenceReport(
  selectionPeriodId,
) {
  const selectionPeriod =
    await getSelectionPeriodOrThrow(selectionPeriodId);

  const preferences = await prisma.studentPreference.findMany({
    where: {
      selectionPeriodId,
    },
    select: {
      studentId: true,
    },
  });

  const studentsWithPreferences = new Set(
    preferences.map((preference) => preference.studentId),
  ).size;

  const totalStudents = await prisma.studentProfile.count();

  const studentsWithoutPreferences =
    totalStudents - studentsWithPreferences;

  return {
    selectionPeriod,
    report: {
      totalStudents,
      studentsWithPreferences,
      studentsWithoutPreferences,
      totalPreferenceRecords: preferences.length,
    },
  };
}

// --------------------------------------------------
// 5. Student Demographic Report
// --------------------------------------------------

export async function getStudentDemographicReport() {
  const students = await prisma.studentProfile.findMany({
    select: {
      gender: true,
      studentStatus: true,
      region: {
        select: {
          id: true,
          code: true,
          name: true,
          isDevelopingRegion: true,
        },
      },
    },
  });

  const totalStudents = students.length;

  const byGender = {};
  const byRegion = {};
  const byStudentStatus = {};
  let developingRegionStudents = 0;

  for (const student of students) {
    byGender[student.gender] =
      (byGender[student.gender] || 0) + 1;

    byStudentStatus[student.studentStatus] =
      (byStudentStatus[student.studentStatus] || 0) + 1;

    const regionKey = student.region.id;

    if (!byRegion[regionKey]) {
      byRegion[regionKey] = {
        regionId: student.region.id,
        code: student.region.code,
        name: student.region.name,
        totalStudents: 0,
      };
    }

    byRegion[regionKey].totalStudents++;

    if (student.region.isDevelopingRegion) {
      developingRegionStudents++;
    }
  }

  return {
    totalStudents,
    byGender,
    byRegion: Object.values(byRegion),
    byStudentStatus,
    developingRegionStudents,
  };
}

// --------------------------------------------------
// 6. Student Disability Report
// --------------------------------------------------

export async function getStudentDisabilityReport() {
  const [
    totalStudents,
    verifiedStudentIds,
  ] = await Promise.all([
    prisma.studentProfile.count(),

    prisma.studentDisabilityVerification.findMany({
      distinct: ["studentId"],
      select: {
        studentId: true,
      },
    }),
  ]);

  const studentsWithVerifiedDisability =
    verifiedStudentIds.length;

  return {
    totalStudents,
    studentsWithVerifiedDisability,
    studentsWithoutVerifiedDisability:
      totalStudents - studentsWithVerifiedDisability,
  };
}

// --------------------------------------------------
// 7. Individual Student Report
// --------------------------------------------------

export async function getStudentDetailReport(studentId) {
  const student = await prisma.studentProfile.findUnique({
    where: {
      id: studentId,
    },
    select: {
      id: true,
      universityStudentId: true,
      gender: true,
      enrollmentYear: true,
      studentStatus: true,
      emailType: true,
      createdAt: true,

      region: {
        select: {
          id: true,
          code: true,
          name: true,
          isDevelopingRegion: true,
        },
      },

      academicRecords: {
        orderBy: [
          {
            academicYearId: "desc",
          },
          {
            semester: "asc",
          },
        ],
        select: {
          id: true,
          academicYearId: true,
          semester: true,
          semesterGPA: true,
          recordedAt: true,
        },
      },

      preferences: {
        include: {
          selectionPeriod: {
            select: {
              id: true,
              name: true,
              type: true,
              status: true,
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
      },

      finalAllocations: {
        include: {
          allocationVersion: {
            select: {
              id: true,
              versionNumber: true,
              status: true,
              selectionPeriodId: true,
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
      },
    },
  });

  if (!student) {
    throw createError("Student not found.", 404);
  }

  return student;
}
