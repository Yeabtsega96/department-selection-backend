import prisma from "../../config/prisma.js";
import { auth } from "../../config/auth.js";

function createError(message, statusCode) {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
}

export async function getMyProfile(userId) {
  const now = new Date();

const user = await prisma.user.findUnique({
  where: { id: userId },
  select: {
    id: true,
    name: true,
    email: true,
    emailVerified: true,
    image: true,
    username: true,
    role: true,
    isActive: true,
    mustChangePassword: true,
    createdAt: true,
    updatedAt: true,

    // Employee information
    employeeProfile: {
      select: {
        id: true,
        employeeId: true,
        phone: true,
        jobTitle: true,
        office: true,
      },
    },

    // Student information
    studentProfile: {
      select: {
        id: true,
        universityStudentId: true,
        gender: true,
        enrollmentYear: true,
        studentStatus: true,
        emailType: true,

        // Region information
        region: {
          select: {
            id: true,
            code: true,
            name: true,
            isDevelopingRegion: true,
          },
        },

        // Academic records
        academicRecords: {
          orderBy: {
            recordedAt: "desc",
          },
          select: {
            id: true,
            academicYearId: true,
            semester: true,
            semesterGPA: true,
            recordedAt: true,
          },
        },

        // Latest disability verification
        disabilityVerifications: {
          orderBy: {
            verifiedAt: "desc",
          },
          take: 1,
          select: {
            id: true,
            verifiedAt: true,
            remarks: true,
          },
        },
      },
    },

    // Active School Dean assignments
    schoolDeanAssignments: {
      where: {
        status: "ACTIVE",
        startDate: { lte: now },
        OR: [
          { endDate: null },
          { endDate: { gt: now } },
        ],
      },
      orderBy: {
        startDate: "desc",
      },
      select: {
        id: true,
        assignmentType: true,
        status: true,
        startDate: true,
        endDate: true,
        school: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    },

    // Active Department Head assignments
    departmentHeadAssignments: {
      where: {
        status: "ACTIVE",
        startDate: { lte: now },
        OR: [
          { endDate: null },
          { endDate: { gt: now } },
        ],
      },
      orderBy: {
        startDate: "desc",
      },
      select: {
        id: true,
        assignmentType: true,
        status: true,
        startDate: true,
        endDate: true,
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

if (!user) {
  throw createServiceError("User not found.", 404);
}

return user;
}


/**
 * Change the user's initial temporary password.
 *
 * This operation is allowed only while mustChangePassword is true.
 * Better Auth verifies the current password and updates the password.
 * Afterward, the user's mandatory password-change flag is cleared.
 */

export async function changeInitialPassword({
  userId,
  currentPassword,
  newPassword,
  headers,
}) {
    const user = await prisma.user.findUnique({
        where: { id: userId },
        select: {
            id: true,
            name: true,
            mustChangePassword: true,
            isActive: true,
        }
    });

    if(!user) {
        throw createError("User not found.", 404)
    }

    if (!user.isActive) {
    throw createError("Your account is inactive.", 403);
  }

  if (!user.mustChangePassword) {
    throw createError(
      "Your initial password has already been changed.",
      403
    );
  }

  // Better Auth verifies the current password and changes it.
  // Other sessions are revoked, but the current session is retained.
  await auth.api.changePassword({
    body: {
        currentPassword,
        newPassword,
        revokeOtherSessions: true,
    },
    headers,
  });

   // Mark the initial password change as completed.
   await prisma.user.updateMany({
    where: { 
        id: userId,
        mustChangePassword: true,
    },
    data: {
        mustChangePassword: false,
    }
   })

   return {
    message: "Initial password changed successfully.",
   }
}