import prisma from "../../config/prisma.js";
import { createAuditLog } from "../../services/audit-log.service.js";

export async function getAllocationAdjustmentCandidates(
  allocationRunId,
  departmentId = null,
  status = null,
  search = null,
) {
  const allocationRun = await prisma.allocationRun.findUnique({
    where: { id: allocationRunId },
    select: {
      id: true,
      status: true,
      selectionPeriod: true,
    },
  });

  if (!allocationRun) {
    const error = new Error("Allocation run not found.");
    error.statusCode = 404;
    throw error;
  }

  const results = await prisma.allocationResult.findMany({
    where: {
      allocationRunId,
      ...(departmentId && { departmentId }),
      ...(status && { status }),
    },
    include: {
      student: true,
      department: true,
    },
    orderBy: {
      createdAt: "desc",
    },
  });

  const filteredResults = search
    ? results.filter((result) => {
        const keyword = search.toLowerCase();

        return (
          result.student.universityStudentId?.toLowerCase().includes(keyword) ||
          result.student.id.toLowerCase().includes(keyword)
        );
      })
    : results;

  return {
    allocationRun,
    total: filteredResults.length,
    candidates: filteredResults,
  };
}

export async function getAllocationAdjustmentDetails(
  allocationRunId,
  studentId,
) {
  const allocationRun = await prisma.allocationRun.findUnique({
    where: { id: allocationRunId },
  });

  if (!allocationRun) {
    const error = new Error("Allocation run not found.");
    error.statusCode = 404;
    throw error;
  }

  const allocationResult = await prisma.allocationResult.findUnique({
    where: {
      allocationRunId_studentId: {
        allocationRunId,
        studentId,
      },
    },
    include: {
      student: true,
      department: true,
      adjustments: {
        orderBy: {
          createdAt: "desc",
        },
        include: {
          adjuster: {
            select: {
              id: true,
              username: true,
            },
          },
          oldDepartment: true,
          newDepartment: true,
        },
      },
    },
  });

  if (!allocationResult) {
    const error = new Error(
      "Student allocation result not found in this allocation run.",
    );
    error.statusCode = 404;
    throw error;
  }

  const studentSnapshot = await prisma.allocationRunStudentSnapshot.findFirst({
    where: {
      allocationRunId,
      studentId,
    },
  });

  const candidateEvaluations =
    await prisma.allocationCandidateEvaluation.findMany({
      where: {
        allocationRunId,
        studentId,
      },
      orderBy: {
        createdAt: "asc",
      },
    });

  return {
    allocationRun,
    allocationResult,
    studentSnapshot,
    candidateEvaluations,
  };
}

export async function adjustStudentAllocation(
  { allocationRunId, studentId, newDepartmentId, reason },
  adjustedBy,
  ipAddress = null,
) {
  return prisma.$transaction(async (tx) => {
    const allocationRun = await tx.allocationRun.findUnique({
      where: { id: allocationRunId },
    });

    if (!allocationRun) {
      const error = new Error("Allocation run not found.");
      error.statusCode = 404;
      throw error;
    }

    if (allocationRun.status !== "COMPLETED") {
      const error = new Error(
        "Only completed allocation runs can be adjusted.",
      );
      error.statusCode = 409;
      throw error;
    }

    const allocationResult = await tx.allocationResult.findUnique({
      where: {
        allocationRunId_studentId: {
          allocationRunId,
          studentId,
        },
      },
    });

    if (!allocationResult) {
      const error = new Error("Student allocation result not found.");
      error.statusCode = 404;
      throw error;
    }

    if (allocationResult.status !== "ALLOCATED") {
      const error = new Error(
        "Only allocated students can have their department adjusted. Use reallocateStudent for unallocated students.",
      );
      error.statusCode = 409;
      throw error;
    }

    if (allocationResult.departmentId === newDepartmentId) {
      const error = new Error(
        "Student is already allocated to the requested department.",
      );
      error.statusCode = 400;
      throw error;
    }

    const department = await tx.department.findUnique({
      where: { id: newDepartmentId },
    });

    if (!department) {
      const error = new Error("Destination department not found.");
      error.statusCode = 404;
      throw error;
    }

    if (!department.isActive) {
      const error = new Error(
        "Cannot allocate a student to an inactive department.",
      );
      error.statusCode = 400;
      throw error;
    }

    const adjustment = await tx.allocationAdjustment.create({
      data: {
        allocationRunId,
        allocationResultId: allocationResult.id,
        studentId,
        oldDepartmentId: allocationResult.departmentId,
        newDepartmentId,
        reason,
        adjustedBy,
      },
    });

    const updatedResult = await tx.allocationResult.update({
      where: {
        id: allocationResult.id,
      },
      data: {
        departmentId: newDepartmentId,
        status: "ALLOCATED",
        reason,
      },
      include: {
        student: true,
        department: true,
      },
    });

    await createAuditLog(
      {
        actorId: adjustedBy,
        action: "STUDENT_ALLOCATION_ADJUSTED",
        entityType: "AllocationResult",
        entityId: allocationResult.id,

        oldData: {
          allocationRunId,
          studentId,
          departmentId: allocationResult.departmentId,
          status: allocationResult.status,
        },

        newData: {
          allocationRunId,
          studentId,
          departmentId: newDepartmentId,
          status: "ALLOCATED",
        },

        reason,
        ipAddress,
      },
      tx,
    );

    return {
      adjustment,
      allocationResult: updatedResult,
    };
  });
}

export async function reallocateStudent(
  { allocationRunId, studentId, departmentId, reason },
  adjustedBy,
  ipAddress = null,
) {
  return prisma.$transaction(async (tx) => {
    const allocationRun = await tx.allocationRun.findUnique({
      where: {
        id: allocationRunId,
      },
    });

    if (!allocationRun) {
      const error = new Error("Allocation run not found.");
      error.statusCode = 404;
      throw error;
    }

    if (allocationRun.status !== "COMPLETED") {
      const error = new Error(
        "Only completed allocation runs can be adjusted.",
      );
      error.statusCode = 409;
      throw error;
    }

    const allocationResult = await tx.allocationResult.findUnique({
      where: {
        allocationRunId_studentId: {
          allocationRunId,
          studentId,
        },
      },
    });

    if (!allocationResult) {
      const error = new Error("Student allocation result not found.");
      error.statusCode = 404;
      throw error;
    }

    if (allocationResult.status !== "UNALLOCATED") {
      const error = new Error(
        "Student is already allocated. Use adjustStudentAllocation instead.",
      );
      error.statusCode = 409;
      throw error;
    }

    const department = await tx.department.findUnique({
      where: { id: departmentId },
    });

    if (!department) {
      const error = new Error("Destination department not found.");
      error.statusCode = 404;
      throw error;
    }

    if (!department.isActive) {
      const error = new Error(
        "Cannot allocate a student to an inactive department.",
      );
      error.statusCode = 400;
      throw error;
    }

    const adjustment = await tx.allocationAdjustment.create({
      data: {
        allocationRunId,
        allocationResultId: allocationResult.id,
        studentId,
        oldDepartmentId: null,
        newDepartmentId: departmentId,
        reason,
        adjustedBy,
      },
    });

    const updatedResult = await tx.allocationResult.update({
      where: {
        id: allocationResult.id,
      },
      data: {
        departmentId,
        status: "ALLOCATED",
        reason,
      },
      include: {
        student: true,
        department: true,
      },
    });

    await createAuditLog(
      {
        actorId: adjustedBy,
        action: "STUDENT_REALLOCATED",
        entityType: "AllocationResult",
        entityId: allocationResult.id,

        oldData: {
          allocationRunId,
          studentId,
          departmentId: null,
          status: "UNALLOCATED",
        },

        newData: {
          allocationRunId,
          studentId,
          departmentId,
          status: "ALLOCATED",
        },

        reason,
        ipAddress,
      },
      tx,
    );

    return {
      adjustment,
      allocationResult: updatedResult,
    };
  });
}

export async function unallocateStudent({
  allocationRunId,
  studentId,
  reason,
  adjustedBy,
  ipAddress = null,
}) {
  return prisma.$transaction(async (tx) => {
    const allocationRun = await tx.allocationRun.findUnique({
      where: { id: allocationRunId },
    });

    if (!allocationRun) {
      const error = new Error("Allocation run not found.");
      error.statusCode = 404;
      throw error;
    }

    if (allocationRun.status !== "COMPLETED") {
      const error = new Error(
        "Only completed allocation runs can be adjusted.",
      );
      error.statusCode = 409;
      throw error;
    }

    const allocationResult = await tx.allocationResult.findUnique({
      where: {
        allocationRunId_studentId: {
          allocationRunId,
          studentId,
        },
      },
    });

    if (!allocationResult) {
      const error = new Error("Student allocation result not found.");
      error.statusCode = 404;
      throw error;
    }

    if (allocationResult.status !== "ALLOCATED") {
      const error = new Error("Student is already unallocated.");
      error.statusCode = 409;
      throw error;
    }

    const adjustment = await tx.allocationAdjustment.create({
      data: {
        allocationRunId,
        allocationResultId: allocationResult.id,
        studentId,
        oldDepartmentId: allocationResult.departmentId,
        newDepartmentId: null,
        reason,
        adjustedBy,
      },
    });

    const updatedResult = await tx.allocationResult.update({
      where: {
        id: allocationResult.id,
      },
      data: {
        departmentId: null,
        status: "UNALLOCATED",
        reason,
      },
      include: {
        student: true,
        department: true,
      },
    });

    await createAuditLog(
      {
        actorId: adjustedBy,
        action: "STUDENT_UNALLOCATED",
        entityType: "AllocationResult",
        entityId: allocationResult.id,

        oldData: {
          allocationRunId,
          studentId,
          departmentId: allocationResult.departmentId,
          status: "ALLOCATED",
        },

        newData: {
          allocationRunId,
          studentId,
          departmentId: null,
          status: "UNALLOCATED",
        },

        reason,
        ipAddress,
      },
      tx,
    );

    return {
      adjustment,
      allocationResult: updatedResult,
    };
  });
}

export async function getAllocationAdjustmentHistory({
  allocationRunId = null,
  studentId = null,
  departmentId = null,
  adjustedBy = null,
}) {
  const where = {
    ...(allocationRunId && { allocationRunId }),
    ...(studentId && { studentId }),
    ...(adjustedBy && { adjustedBy }),
    ...(departmentId && {
      OR: [
        { oldDepartmentId: departmentId },
        { newDepartmentId: departmentId },
      ],
    }),
  };

  const adjustments = await prisma.allocationAdjustment.findMany({
    where,
    include: {
      student: true,
      allocationRun: true,
      allocationResult: true,
      oldDepartment: true,
      newDepartment: true,
      adjuster: {
        select: {
          id: true,
          username: true,
        },
      },
    },
    orderBy: {
      createdAt: "desc",
    },
  });

  return {
    total: adjustments.length,
    adjustments,
  };
}

export async function getStudentAllocationAdjustmentHistory({
  allocationRunId = null,
  studentId,
}) {
  const adjustments = await prisma.allocationAdjustment.findMany({
    where: {
      studentId,
      ...(allocationRunId && { allocationRunId }),
    },

    include: {
      allocationRun: true,
      allocationResult: true,
      oldDepartment: true,
      newDepartment: true,
      adjuster: {
        select: {
          id: true,
          username: true,
        },
      },
      student: true,
    },

    orderBy: {
      createdAt: "desc",
    },
  });

  return {
    studentId,
    total: adjustments.length,
    adjustments,
  };
}

export async function getAllocationAdjustmentById(adjustmentId) {
  const adjustment = await prisma.allocationAdjustment.findUnique({
    where: { id: adjustmentId },
    include: {
      allocationRun: true,
      allocationResult: true,
      student: true,
      oldDepartment: true,
      newDepartment: true,
      adjuster: {
        select: {
          id: true,
          username: true,
        },
      },
    },
  });

  if (!adjustment) {
    const error = new Error("Allocation adjustment record not found.");
    error.statusCode = 404;
    throw error;
  }

  return adjustment;
}
