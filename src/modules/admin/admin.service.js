import prisma from "../../config/prisma.js";
import { createAuditLog } from "../../services/audit-log.service.js";

import { randomBytes } from "node:crypto";
import { auth } from "../../config/auth.js";

// ============================================
// ADMIN DASHBOARD
// ============================================

export async function getDashboardStats() {
  const [
    totalUsers,
    totalAdmins,
    totalDirectors,
    totalDeans,
    totalCoordinators,
    totalDepartmentHeads,
    totalStudents,
    activeUsers,
    inactiveUsers,
    totalCampuses,
    totalDepartments,
  ] = await Promise.all([
    prisma.user.count(),
    prisma.user.count({ where: { role: "ADMIN" } }),
    prisma.user.count({ where: { role: "SCIENTIFIC_DIRECTOR" } }),
    prisma.user.count({ where: { role: "DEAN" } }),
    prisma.user.count({ where: { role: "COORDINATOR" } }),
    prisma.user.count({ where: { role: "DEPARTMENT_HEAD" } }),
    prisma.user.count({ where: { role: "STUDENT" } }),
    prisma.user.count({ where: { isActive: true } }),
    prisma.user.count({ where: { isActive: false } }),
    prisma.campus.count(),
    prisma.department.count(),
  ]);

  return {
    users: {
      total: totalUsers,
      admins: totalAdmins,
      scientificDirectors: totalDirectors,
      deans: totalDeans,
      coordinators: totalCoordinators,
      departmentHeads: totalDepartmentHeads,
      students: totalStudents,
      active: activeUsers,
      inactive: inactiveUsers,
    },
    university: {
      campuses: totalCampuses,
      departments: totalDepartments,
    },
  };
}

// ============================================
// CREATE UNIVERSITY USER
// ============================================

export async function createUniversityUser({
  data,
  headers,
  actorId,
  ipAddress = null,
}) {
  const { name, email, role, employeeId } = data;

  const usernameBase =
    name
      .normalize("NFKD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .replace(/[^a-z0-9]/g, "")
      .slice(0, 20) || "user";

  const username = `${usernameBase}${randomBytes(3).toString("hex")}`;

  const temporaryPassword = randomBytes(18).toString("base64url");

  const result = await auth.api.createUser({
    body: {
      name,
      email,
      password: temporaryPassword,
      role,
      data: {
        username,
        isActive: true,
        mustChangePassword: true,
      },
    },
    headers,
  });

  const createdUser = result.user ?? result;

  const user = await prisma.$transaction(async (tx) => {
    const updatedUser = await tx.user.update({
      where: { id: createdUser.id },
      data: { role },
    });

    await tx.employeeProfile.create({
      data: {
        userId: createdUser.id,
        employeeId,
      },
    });

    await createAuditLog(
      {
        actorId,
        action: "UNIVERSITY_USER_CREATED",
        entityType: "User",
        entityId: createdUser.id,
        newData: {
          name: updatedUser.name,
          email: updatedUser.email,
          role: updatedUser.role,
          username: updatedUser.username,
          isActive: updatedUser.isActive,
          employeeId,
        },
        reason: "University staff account created.",
        ipAddress,
      },
      tx,
    );

    return updatedUser;
  });

  return {
    user,
    temporaryPassword,
  };
}

// ============================================
// GET ALL USERS
// ============================================

export async function getAllUsers({
  page = 1,
  limit = 10,
  search,
  role,
  isActive,
  excludeRole,
}) {
  const pageNumber = Math.max(1, parseInt(page, 10) || 1);
  const pageSize = Math.min(100, Math.max(1, parseInt(limit, 10) || 10));

  const skip = (pageNumber - 1) * pageSize;

  const where = {};
  const roleFilters = [];

  if (role) {
    roleFilters.push({
      role: role.toUpperCase(),
    });
  }

  if (excludeRole) {
    roleFilters.push({
      role: {
        not: excludeRole.toUpperCase(),
      },
    });
  }

  if (roleFilters.length > 0) {
    where.AND = roleFilters;
  }

  if (typeof isActive === "boolean") {
    where.isActive = isActive;
  }

  const searchTerm = typeof search === "string" ? search.trim() : "";

  if (searchTerm) {
    where.OR = [
      { name: { contains: searchTerm } },
      { email: { contains: searchTerm } },
      { username: { contains: searchTerm } },
    ];
  }

  const [users, totalUsers] = await prisma.$transaction([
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
        role: true,
        isActive: true,
        mustChangePassword: true,
        createdAt: true,
        updatedAt: true,
      },
    }),

    prisma.user.count({ where }),
  ]);

  return {
    users,
    pagination: {
      totalUsers,
      currentPage: pageNumber,
      totalPage: Math.ceil(totalUsers / pageSize),
      pageSize,
    },
  };
}

// ============================================
// GET USER BY ID
// ============================================

export async function getUserById(id) {
  const user = await prisma.user.findUnique({
    where: { id },
    select: {
      id: true,
      name: true,
      username: true,
      email: true,
      role: true,
      isActive: true,
      mustChangePassword: true,
      emailVerified: true,
      createdAt: true,
      updatedAt: true,

      employeeProfile: {
        select: {
          employeeId: true,
          phone: true,
          jobTitle: true,
          office: true,
        },
      },
    },
  });

  if (!user) {
    const error = new Error("User not found.");
    error.statusCode = 404;
    throw error;
  }

  return user;
}

// ============================================
// UPDATE USER
// ============================================

export async function updateUser(id, data, actorId, ipAddress = null) {
  const existingUser = await prisma.user.findUnique({
    where: { id },
    include: {
      employeeProfile: true,
    },
  });

  if (!existingUser) {
    const error = new Error("User not found.");
    error.statusCode = 404;
    throw error;
  }

  const staffRoles = [
    "DEAN",
    "COORDINATOR",
    "DEPARTMENT_HEAD",
    "SCIENTIFIC_DIRECTOR",
  ];

  const isStaff = staffRoles.includes(existingUser.role);

  const { name, employeeId, phone, jobTitle, office } = data;

  const employeeFieldsProvided =
    employeeId !== undefined ||
    phone !== undefined ||
    jobTitle !== undefined ||
    office !== undefined;

  if (!isStaff && employeeFieldsProvided) {
    const error = new Error(
      "Employee profile fields can only be updated for staff accounts.",
    );
    error.statusCode = 400;
    throw error;
  }

  const userData = {};

  if (name !== undefined) {
    userData.name = name;
  }

  const employeeData = {};

  if (employeeId !== undefined) {
    employeeData.employeeId = employeeId;
  }

  if (phone !== undefined) {
    employeeData.phone = phone;
  }

  if (jobTitle !== undefined) {
    employeeData.jobTitle = jobTitle;
  }

  if (office !== undefined) {
    employeeData.office = office;
  }

  return prisma.$transaction(async (tx) => {
    if (Object.keys(userData).length > 0) {
      await tx.user.update({
        where: { id },
        data: userData,
      });
    }

    if (isStaff && employeeFieldsProvided) {
      if (existingUser.employeeProfile) {
        await tx.employeeProfile.update({
          where: { userId: id },
          data: employeeData,
        });
      } else {
        if (!employeeId) {
          const error = new Error(
            "Employee ID is required to create the employee profile.",
          );
          error.statusCode = 400;
          throw error;
        }

        await tx.employeeProfile.create({
          data: {
            userId: id,
            employeeId,
            phone: phone ?? null,
            jobTitle: jobTitle ?? null,
            office: office ?? null,
          },
        });
      }
    }

    const updatedUser = await tx.user.findUnique({
      where: { id },
      include: {
        employeeProfile: true,
      },
    });

    await createAuditLog(
      {
        actorId,
        action: "USER_UPDATED",
        entityType: "User",
        entityId: id,
        oldData: {
          name: existingUser.name,
          role: existingUser.role,
          employeeProfile: existingUser.employeeProfile
            ? {
                employeeId: existingUser.employeeProfile.employeeId,
                phone: existingUser.employeeProfile.phone,
                jobTitle: existingUser.employeeProfile.jobTitle,
                office: existingUser.employeeProfile.office,
              }
            : null,
        },
        newData: {
          name: updatedUser.name,
          role: updatedUser.role,
          employeeProfile: updatedUser.employeeProfile
            ? {
                employeeId: updatedUser.employeeProfile.employeeId,
                phone: updatedUser.employeeProfile.phone,
                jobTitle: updatedUser.employeeProfile.jobTitle,
                office: updatedUser.employeeProfile.office,
              }
            : null,
        },
        reason: "University user details updated.",
        ipAddress,
      },
      tx,
    );

    return tx.user.findUnique({
      where: { id },
      select: {
        id: true,
        name: true,
        email: true,
        username: true,
        role: true,
        isActive: true,
        mustChangePassword: true,
        employeeProfile: {
          select: {
            employeeId: true,
            phone: true,
            jobTitle: true,
            office: true,
          },
        },
        updatedAt: true,
      },
    });
  });
}

// ============================================
// DEACTIVATE USER
// ============================================

export async function deleteUser(id, currentAdminId, ipAddress = null) {
  const existingUser = await prisma.user.findUnique({
    where: { id },
    select: {
      id: true,
      name: true,
      role: true,
      isActive: true,
    },
  });

  if (!existingUser) {
    const error = new Error("User not found.");
    error.statusCode = 404;
    throw error;
  }

  if (id === currentAdminId) {
    const error = new Error("You cannot deactivate your own account.");
    error.statusCode = 400;
    throw error;
  }

  if (existingUser.role === "ADMIN") {
    const error = new Error(
      "ADMIN accounts cannot be deactivated through this endpoint.",
    );
    error.statusCode = 403;
    throw error;
  }

  if (!existingUser.isActive) {
    const error = new Error("This account is already inactive.");
    error.statusCode = 400;
    throw error;
  }

  return prisma.$transaction(async (tx) => {
    const user = await tx.user.update({
      where: { id },
      data: {
        isActive: false,
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        isActive: true,
      },
    });

    await tx.session.deleteMany({
      where: { userId: id },
    });

    await createAuditLog(
      {
        actorId: currentAdminId,
        action: "USER_DEACTIVATED",
        entityType: "User",
        entityId: id,
        oldData: {
          name: existingUser.name,
          role: existingUser.role,
          isActive: true,
        },
        newData: {
          name: user.name,
          role: user.role,
          isActive: false,
        },
        reason: "User account deactivated by administrator.",
        ipAddress,
      },
      tx,
    );

    return user;
  });
}

// ============================================
// ACTIVATE USER
// ============================================

export async function activateUser(id, actorId, ipAddress = null) {
  const existingUser = await prisma.user.findUnique({
    where: { id },
    select: {
      id: true,
      name: true,
      role: true,
      isActive: true,
    },
  });

  if (!existingUser) {
    const error = new Error("User not found.");
    error.statusCode = 404;
    throw error;
  }

  if (existingUser.isActive) {
    const error = new Error("This account is already active.");
    error.statusCode = 400;
    throw error;
  }

  return prisma.$transaction(async (tx) => {
    const user = await tx.user.update({
      where: { id },
      data: {
        isActive: true,
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        isActive: true,
      },
    });

    await createAuditLog(
      {
        actorId,
        action: "USER_ACTIVATED",
        entityType: "User",
        entityId: id,
        oldData: {
          name: existingUser.name,
          role: existingUser.role,
          isActive: false,
        },
        newData: {
          name: user.name,
          role: user.role,
          isActive: true,
        },
        reason: "User account activated by administrator.",
        ipAddress,
      },
      tx,
    );

    return user;
  });
}

// ============================================
// RESET USER PASSWORD
// ============================================

export async function resetUserPassword({
  id,
  currentAdminId,
  headers,
  ipAddress = null,
}) {
  const existingUser = await prisma.user.findUnique({
    where: { id },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
    },
  });

  if (!existingUser) {
    const error = new Error("User not found.");
    error.statusCode = 404;
    throw error;
  }

  if (id === currentAdminId) {
    const error = new Error(
      "Use the normal password-change process for your own account.",
    );
    error.statusCode = 400;
    throw error;
  }

  if (existingUser.role === "ADMIN") {
    const error = new Error(
      "ADMIN passwords cannot be reset through this endpoint.",
    );
    error.statusCode = 403;
    throw error;
  }

  const temporaryPassword = randomBytes(18).toString("base64url");

  await auth.api.setUserPassword({
    body: {
      userId: id,
      newPassword: temporaryPassword,
    },
    headers,
  });

  await prisma.$transaction(async (tx) => {
    await tx.user.update({
      where: { id },
      data: {
        mustChangePassword: true,
      },
    });

    await tx.session.deleteMany({
      where: { userId: id },
    });

    await createAuditLog(
      {
        actorId: currentAdminId,
        action: "USER_PASSWORD_RESET",
        entityType: "User",
        entityId: id,
        oldData: {
          mustChangePassword: false,
        },
        newData: {
          mustChangePassword: true,
        },
        reason: "Administrator reset the user's password.",
        ipAddress,
      },
      tx,
    );
  });

  return {
    user: existingUser,
    temporaryPassword,
  };
}
