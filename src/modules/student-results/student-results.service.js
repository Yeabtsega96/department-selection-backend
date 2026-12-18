
import prisma from "../../config/prisma.js";

// Get the authenticated student's StudentProfile
async function getStudentProfileOrThrow(studentUserId) {
  const student = await prisma.studentProfile.findUnique({
    where: {
      userId: studentUserId,
    },
    select: {
      id: true,
      userId: true,
      universityStudentId: true,
      gender: true,
      enrollmentYear: true,
      studyProgram: true,
      studentStatus: true,
    },
  });

  if (!student) {
    const error = new Error("Student profile not found.");
    error.statusCode = 404;
    throw error;
  }

  return student;
}

// Get the student's published allocation records
async function getStudentPublishedAllocations(studentId) {
  return prisma.finalAllocation.findMany({
    where: {
      studentId,
      allocationVersion: {
        status: "PUBLISHED",
      },
    },
    include: {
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
          campus: {
            select: {
              id: true,
              code: true,
              name: true,
            },
          },
        },
      },
      allocationVersion: {
        include: {
          selectionPeriod: true,
        },
      },
    },
    orderBy: {
      allocationVersion: {
        approvedAt: "desc",
      },
    },
  });
}

// Get the student's latest published allocation
export async function getMyPublishedAllocation(studentUserId) {
  const student = await getStudentProfileOrThrow(studentUserId);

  const allocation = await prisma.finalAllocation.findFirst({
    where: {
      studentId: student.id,
      allocationVersion: {
        status: "PUBLISHED",
      },
    },
    include: {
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
          campus: {
            select: {
              id: true,
              code: true,
              name: true,
            },
          },
        },
      },
      allocationVersion: {
        include: {
          selectionPeriod: true,
        },
      },
    },
    orderBy: {
      allocationVersion: {
        approvedAt: "desc",
      },
    },
  });

  return {
    student,
    allocation,
  };
}

// Get detailed published allocation results for the student
export async function getMyAllocationResultDetails(studentUserId) {
  const student = await getStudentProfileOrThrow(studentUserId);

  const allocations = await getStudentPublishedAllocations(student.id);

  return {
    student,
    totalPublishedResults: allocations.length,
    allocations,
  };
}

// Get the student's published allocation history
export async function getMyAllocationHistory(studentUserId) {
  const student = await getStudentProfileOrThrow(studentUserId);

  const allocations = await getStudentPublishedAllocations(student.id);

  return {
    student,
    history: allocations.map((allocation) => ({
      allocationId: allocation.id,
      selectionPeriod: allocation.allocationVersion.selectionPeriod,
      versionNumber: allocation.allocationVersion.versionNumber,
      publishedVersionStatus: allocation.allocationVersion.status,
      department: allocation.department,
      preferenceRank: allocation.preferenceRank,
      totalScore: allocation.totalScore,
      allocationStatus: allocation.status,
      allocationMethod: allocation.allocationMethod,
      reason: allocation.reason,
      approvedAt: allocation.allocationVersion.approvedAt,
    })),
  };
}
