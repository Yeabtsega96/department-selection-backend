import prisma from "../../config/prisma.js";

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
        }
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

export async function createDepartment(data) {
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

  // create department
  return await prisma.department.create({
    data,
  });
}

export async function updateDepartment(id, data) {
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

  return prisma.department.update({
    where: { id },
    data,
  });
}

export async function updateDepartmentByHead(userId, data) {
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
    const error = new Error(
      "You do not have an active PRIMARY department assignment.",
    );
    error.statusCode = 403;
    throw error;
  }

  return prisma.department.update({
    where: { id: assignment.departmentId },
    data,
  });
}

// Deactivate department (ADMIN)
export async function deactivateDepartment(id) {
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

  return prisma.department.update({
    where: { id },
    data: {
      isActive: false,
    },
  });
}

// Permanently delete department (ADMIN)
export async function deleteDepartment(id) {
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
    return await prisma.department.delete({
      where: { id },
    });
  } catch (error) {
    // Department may have other dependent records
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