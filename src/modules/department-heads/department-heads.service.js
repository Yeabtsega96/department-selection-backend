import prisma from "../../config/prisma.js";
import { createAuditLog } from "../../services/audit-log.service.js";

export async function createDepartmentHeadAssignment({
  data,
  assignedBy,
  ipAddress = null,
}) {
  const { departmentId, userId, assignmentType, startDate } = data;

  return prisma.$transaction(async (tx) => {
    // 1. Check whether the department exists
    const department = await tx.department.findUnique({
      where: { id: departmentId },
      select: {
        id: true,
        isActive: true,
      },
    });

    if (!department) {
      const error = new Error("Department not found.");
      error.statusCode = 404;
      throw error;
    }

    if (!department.isActive) {
      const error = new Error(
        "Cannot assign a Department Head to an inactive department.",
      );
      error.statusCode = 400;
      throw error;
    }

    // 2. Check whether the user exists
    const departmentHead = await tx.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        role: true,
        isActive: true,
      },
    });

    if (!departmentHead) {
      const error = new Error("User not found.");
      error.statusCode = 404;
      throw error;
    }

    if (departmentHead.role !== "DEPARTMENT_HEAD") {
      const error = new Error("The selected user is not a Department Head.");
      error.statusCode = 400;
      throw error;
    }

    if (!departmentHead.isActive) {
      const error = new Error("This user's account is inactive.");
      error.statusCode = 400;
      throw error;
    }

    // 3. Check for an existing active PRIMARY assignment
    if (assignmentType === "PRIMARY") {
      const existingPrimary = await tx.departmentHeadAssignment.findFirst({
        where: {
          departmentId,
          assignmentType: "PRIMARY",
          status: "ACTIVE",
        },
        select: { id: true },
      });

      if (existingPrimary) {
        const error = new Error(
          "This department already has an active PRIMARY Department Head.",
        );
        error.statusCode = 409;
        throw error;
      }
    }

    // 4. Create the assignment
    // 4. Create the assignment
    const assignment = await tx.departmentHeadAssignment.create({
      data: {
        departmentId,
        userId,
        assignedBy,
        assignmentType,
        startDate,
      },
    });

    // 5. Create audit log
    await createAuditLog(
      {
        actorId: assignedBy,
        action: "DEPARTMENT_HEAD_ASSIGNED",
        entityType: "DepartmentHeadAssignment",
        entityId: assignment.id,
        newData: {
          departmentId: assignment.departmentId,
          userId: assignment.userId,
          assignedBy: assignment.assignedBy,
          assignmentType: assignment.assignmentType,
          status: assignment.status,
          startDate: assignment.startDate.toISOString(),
        },
        reason: `${assignment.assignmentType} Department Head assignment created.`,
        ipAddress,
      },
      tx,
    );

    return assignment;
  });
}

export async function getDepartmentHeads({
  page = 1,
  limit = 10,
  isActive,
} = {}) {
  // 1. Normalize pagination
  const pageNumber = Math.max(1, parseInt(page, 10) || 1);
  const pageSize = Math.min(100, Math.max(1, parseInt(limit, 10) || 10));
  const skip = (pageNumber - 1) * pageSize;

  // 2. Build filters
  const where = {
    role: "DEPARTMENT_HEAD",
  };

  if (isActive !== undefined && isActive !== "") {
    if (isActive === true || String(isActive).toLowerCase() === "true") {
      where.isActive = true;
    } else if (
      isActive === false ||
      String(isActive).toLowerCase() === "false"
    ) {
      where.isActive = false;
    }
  }

  // 3. Fetch Department Heads and total count
  const [departmentHeads, total] = await prisma.$transaction([
    prisma.user.findMany({
      where,
      skip,
      take: pageSize,
      orderBy: {
        createdAt: "desc",
      },
      select: {
        id: true,
        name: true,
        email: true,
        username: true,
        isActive: true,
        createdAt: true,

        employeeProfile: {
          select: {
            id: true,
            employeeId: true,
          },
        },

        departmentHeadAssignments: {
          where: {
            status: "ACTIVE",
          },
          select: {
            id: true,
            assignmentType: true,
            status: true,
            startDate: true,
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
    }),

    prisma.user.count({ where }),
  ]);

  return {
    data: departmentHeads,
    pagination: {
      total,
      currentPage: pageNumber,
      totalPage: Math.ceil(total / pageSize),
      pageSize,
    },
  };
}

export async function getDepartmentHeadById(id) {
  const departmentHead = await prisma.user.findFirst({
    where: {
      id,
      role: "DEPARTMENT_HEAD",
    },
    select: {
      id: true,
      name: true,
      email: true,
      username: true,
      isActive: true,
      createdAt: true,

      employeeProfile: {
        select: {
          id: true,
          employeeId: true,
        },
      },

      departmentHeadAssignments: {
        where: {
          status: "ACTIVE",
        },
        select: {
          id: true,
          assignmentType: true,
          status: true,
          startDate: true,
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

  if (!departmentHead) {
    const error = new Error("Department Head not found.");
    error.statusCode = 404;
    throw error;
  }

  return departmentHead;
}
