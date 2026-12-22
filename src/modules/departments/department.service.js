import prisma from "../../config/prisma.js";
import { createAuditLog } from "../../services/audit-log.service.js";

// Get all active departments (public)
export async function getDepartments() {
  return prisma.department.findMany({
    where: {
      isActive: true,
    },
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

      headAssignments: {
        where: {
          status: "ACTIVE",
        },

        select: {
          id: true,
          assignmentType: true,
          startDate: true,
          user: {
            select: { id: true, name: true },
          },
        },
      },
    },
    orderBy: {
      name: "asc",
    },
  });
}

// Get all departments, active and inactive (ADMIN)
export async function getAllDepartments() {
  return prisma.department.findMany({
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
      headAssignments: {
        where: {
          status: "ACTIVE",
        },
        select: {
          id: true,
          assignmentType: true,
          startDate: true,
          user: {
            select: {
              id: true,
              name: true,
            },
          },
        },
      },
    },
    orderBy: {
      name: "asc",
    },
  });
}

// Get one active department by ID (public)
export async function getDepartmentById(id) {
  const department = await prisma.department.findFirst({
    where: {
      id,
      isActive: true,
    },
    include: {
      campus: true,
      school: true,
      headAssignments: {
        where: {
          status: "ACTIVE",
        },
        include: {
          user: {
            select: {
              id: true,
              name: true,
            },
          },
        },
      },
    },
  });

  if (!department) {
    const error = new Error("Department not found.");
    error.statusCode = 404;
    throw error;
  }

  return department;
}

export async function getMyDepartment(userId) {
  // Find the Department Head's active assignment
  const assignment = await prisma.departmentHeadAssignment.findFirst({
    where: {
      userId,
      status: "ACTIVE",
      department: {
        isActive: true,
      },
    },
    include: {
      department: {
        include: {
          school: true,
          campus: true,
          headAssignments: {
            where: {
              status: "ACTIVE",
            },
            include: {
              user: {
                select: {
                  id: true,
                  name: true,
                  username: true,
                },
              },
            },
          },
        },
      },
    },
  });

  if (!assignment) {
    const error = new Error("You don't have an active department assignment.");
    error.statusCode = 404;
    throw error;
  }

  return assignment.department;
}

export async function createDepartment(data, actorId, ipAddress) {
  const { code, campusId, schoolId } = data;

  // Check whether the campus exists
  const campus = await prisma.campus.findUnique({
    where: { id: campusId },
    select: { id: true },
  });

  if (!campus) {
    const error = new Error("Campus not found.");
    error.statusCode = 404;
    throw error;
  }

  // Check whether the school exists
  const school = await prisma.school.findUnique({
    where: { id: schoolId },
    select: { id: true },
  });

  if (!school) {
    const error = new Error("School not found.");
    error.statusCode = 404;
    throw error;
  }

  // Check whether the department code already exists
  const existingDepartment = await prisma.department.findUnique({
    where: { code },
    select: { id: true },
  });

  if (existingDepartment) {
    const error = new Error("A department with this code already exists.");
    error.statusCode = 409;
    throw error;
  }

  return prisma.$transaction(async (tx) => {
    const department = await tx.department.create({
      data,
    });

    await createAuditLog(
      {
        actorId,
        action: "DEPARTMENT_CREATED",
        entityType: "Department",
        entityId: department.id,
        newData: {
          code: department.code,
          name: department.name,
          campusId: department.campusId,
          schoolId: department.schoolId,
          isActive: department.isActive,
        },
        ipAddress,
      },
      tx,
    );

    return department;
  });
}

export async function updateDepartment(id, data, actorId, ipAddress = null) {
  const department = await prisma.department.findUnique({
    where: { id },
    select: {
      id: true,
      code: true,
    },
  });

  if (!department) {
    const error = new Error("Department not found.");
    error.statusCode = 404;
    throw error;
  }

  // Check campus if being updated
  if (data.campusId) {
    const campus = await prisma.campus.findUnique({
      where: { id: data.campusId },
      select: { id: true },
    });

    if (!campus) {
      const error = new Error("Campus not found.");
      error.statusCode = 404;
      throw error;
    }
  }

  // Check school if being updated
  if (data.schoolId) {
    const school = await prisma.school.findUnique({
      where: { id: data.schoolId },
      select: { id: true },
    });

    if (!school) {
      const error = new Error("School not found.");
      error.statusCode = 404;
      throw error;
    }
  }

  // Check duplicate department code
  if (data.code && data.code !== department.code) {
    const existingCode = await prisma.department.findUnique({
      where: { code: data.code },
      select: { id: true },
    });

    if (existingCode) {
      const error = new Error("A department with this code already exists.");
      error.statusCode = 409;
      throw error;
    }
  }

  return prisma.$transaction(async (tx) => {
    const oldDepartment = await tx.department.findUnique({
      where: { id },
    });

    const updatedDepartment = await tx.department.update({
      where: { id },
      data,
    });

    await createAuditLog(
      {
        actorId,
        action: "DEPARTMENT_UPDATED",
        entityType: "Department",
        entityId: id,
        oldData: {
          code: oldDepartment.code,
          name: oldDepartment.name,
          campusId: oldDepartment.campusId,
          schoolId: oldDepartment.schoolId,
          isActive: oldDepartment.isActive,
        },
        newData: {
          code: updatedDepartment.code,
          name: updatedDepartment.name,
          campusId: updatedDepartment.campusId,
          schoolId: updatedDepartment.schoolId,
          isActive: updatedDepartment.isActive,
        },
        reason: data.reason ?? "Department information updated.",
        ipAddress,
      },
      tx,
    );

    return updatedDepartment;
  });
}

export async function updateDepartmentByHead(userId, data, ipAddress = null) {
  const assignment = await prisma.departmentHeadAssignment.findFirst({
    where: {
      userId,
      status: "ACTIVE",
      department: {
        isActive: true,
      },
    },
    select: {
      departmentId: true,
    },
  });

  if (!assignment) {
    const error = new Error("You do not have an active department assignment.");
    error.statusCode = 403;
    throw error;
  }

  return prisma.$transaction(async (tx) => {
    const oldDepartment = await tx.department.findUnique({
      where: { id: assignment.departmentId },
    });

    const updatedDepartment = await tx.department.update({
      where: { id: assignment.departmentId },
      data,
    });

    await createAuditLog(
      {
        actorId: userId,
        action: "DEPARTMENT_UPDATED_BY_HEAD",
        entityType: "Department",
        entityId: updatedDepartment.id,
        oldData: {
          code: oldDepartment.code,
          name: oldDepartment.name,
          campusId: oldDepartment.campusId,
          schoolId: oldDepartment.schoolId,
        },
        newData: {
          code: updatedDepartment.code,
          name: updatedDepartment.name,
          campusId: updatedDepartment.campusId,
          schoolId: updatedDepartment.schoolId,
        },
        reason: "Department updated by its assigned department head.",
        ipAddress,
      },
      tx,
    );

    return updatedDepartment;
  });
}

// Deactivate department (ADMIN)
export async function deactivateDepartment(id, actorId, ipAddress = null) {
  const department = await prisma.department.findUnique({
    where: { id },
    select: {
      id: true,
      name: true,
      isActive: true,
    },
  });

  if (!department) {
    const error = new Error("Department not found.");
    error.statusCode = 404;
    throw error;
  }

  if (!department.isActive) {
    const error = new Error("Department is already inactive.");
    error.statusCode = 409;
    throw error;
  }

  return prisma.$transaction(async (tx) => {
    const updatedDepartment = await tx.department.update({
      where: { id },
      data: {
        isActive: false,
      },
    });

    await createAuditLog(
      {
        actorId,
        action: "DEPARTMENT_DEACTIVATED",
        entityType: "Department",
        entityId: id,
        oldData: {
          name: department.name,
          isActive: department.isActive,
        },
        newData: {
          name: updatedDepartment.name,
          isActive: updatedDepartment.isActive,
        },
        reason: "Department deactivated.",
        ipAddress,
      },
      tx,
    );

    return updatedDepartment;
  });
}

// Activate department (ADMIN)
export async function activateDepartment(id, actorId, ipAddress = null) {
  const department = await prisma.department.findUnique({
    where: { id },
    select: {
      id: true,
      code: true,
      name: true,
      isActive: true,
    },
  });

  if (!department) {
    const error = new Error("Department not found.");
    error.statusCode = 404;
    throw error;
  }

  if (department.isActive) {
    const error = new Error("Department is already active.");
    error.statusCode = 409;
    throw error;
  }

  return prisma.$transaction(async (tx) => {
    const updatedDepartment = await tx.department.update({
      where: { id },
      data: {
        isActive: true,
      },
    });

    await createAuditLog(
      {
        actorId,
        action: "DEPARTMENT_ACTIVATED",
        entityType: "Department",
        entityId: id,
        oldData: {
          code: department.code,
          name: department.name,
          isActive: department.isActive,
        },
        newData: {
          code: updatedDepartment.code,
          name: updatedDepartment.name,
          isActive: updatedDepartment.isActive,
        },
        reason: "Department reactivated.",
        ipAddress,
      },
      tx,
    );

    return updatedDepartment;
  });
}

// Permanently delete department (ADMIN)
export async function deleteDepartment(id, actorId, ipAddress = null) {
  const department = await prisma.department.findUnique({
    where: { id },
    select: {
      id: true,
      name: true,
    },
  });

  if (!department) {
    const error = new Error("Department not found.");
    error.statusCode = 404;
    throw error;
  }

  // Prevent deleting a department with head assignment history
  const headAssignments = await prisma.departmentHeadAssignment.findFirst({
    where: {
      departmentId: id,
    },
    select: {
      id: true,
    },
  });

  if (headAssignments) {
    const error = new Error(
      "Cannot delete this department because it has department head assignment history. Deactivate it instead.",
    );
    error.statusCode = 409;
    throw error;
  }

  try {
    return await prisma.$transaction(async (tx) => {
      const deletedDepartment = await tx.department.delete({
        where: { id },
      });

      await createAuditLog(
        {
          actorId,
          action: "DEPARTMENT_DELETED",
          entityType: "Department",
          entityId: id,
          oldData: {
            id: deletedDepartment.id,
            code: deletedDepartment.code,
            name: deletedDepartment.name,
            campusId: deletedDepartment.campusId,
            schoolId: deletedDepartment.schoolId,
            isActive: deletedDepartment.isActive,
          },
          reason: "Department permanently deleted.",
          ipAddress,
        },
        tx,
      );

      return deletedDepartment;
    });
  } catch (error) {
    if (error.code === "P2003" || error.code === "P2014") {
      const deleteError = new Error(
        "Cannot delete this department because it has related records. Deactivate it instead.",
      );

      deleteError.statusCode = 409;
      throw deleteError;
    }

    throw error;
  }
}
