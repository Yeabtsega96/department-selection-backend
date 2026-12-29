import prisma from "../../config/prisma.js";
import { createAuditLog } from "../../services/audit-log.service.js";
import {
  createNotification,
  notifyUsersByRole,
} from "../notifications/notifications.service.js";

const DEFAULT_PAGE = 1;
const DEFAULT_LIMIT = 10;
const MAX_LIMIT = 100;

function createError(message, statusCode = 400) {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
}

function getPagination(page = DEFAULT_PAGE, limit = DEFAULT_LIMIT) {
  const parsedPage = Number(page);
  const parsedLimit = Number(limit);

  const safePage =
    Number.isInteger(parsedPage) && parsedPage > 0 ? parsedPage : DEFAULT_PAGE;

  const safeLimit =
    Number.isInteger(parsedLimit) && parsedLimit > 0 && parsedLimit <= MAX_LIMIT
      ? parsedLimit
      : DEFAULT_LIMIT;

  return {
    page: safePage,
    limit: safeLimit,
    skip: (safePage - 1) * safeLimit,
  };
}

function isWithinDateRange(startDate, endDate, now = new Date()) {
  if (!startDate || !endDate) return false;

  return now >= new Date(startDate) && now <= new Date(endDate);
}

function ensurePreferencePeriodOpen(selectionPeriod) {
  if (!selectionPeriod) {
    throw createError("Selection period not found.", 404);
  }

  // This service assumes the active status value is OPEN.
  // Adjust this comparison if your SelectionPeriodStatus enum
  // uses a different value.
  if (selectionPeriod.status !== "OPEN") {
    throw createError("This selection period is not open.", 400);
  }
}

async function getStudentOrThrow(studentId, db = prisma) {
  const student = await db.studentProfile.findUnique({
    where: { id: studentId },
  });

  if (!student) {
    throw createError("Student not found.", 404);
  }

  if (student.studentStatus !== "ACTIVE") {
    throw createError("This student account is not active.", 403);
  }

  return student;
}

async function getSelectionPeriodOrThrow(selectionPeriodId, db = prisma) {
  const selectionPeriod = await db.selectionPeriod.findUnique({
    where: { id: selectionPeriodId },
  });

  if (!selectionPeriod) {
    throw createError("Selection period not found.", 404);
  }

  return selectionPeriod;
}

async function validateDepartments(
  departmentIds,
  selectionPeriod,
  db = prisma,
) {
  const departments = await db.department.findMany({
    where: {
      id: { in: departmentIds },
      isActive: true,
    },
    select: {
      id: true,
      code: true,
      name: true,
      isActive: true,
    },
  });

  if (departments.length !== departmentIds.length) {
    throw createError(
      "One or more selected departments do not exist or are inactive.",
      400,
    );
  }

  return departments;
}

function buildPreferenceResponse(preferences) {
  return preferences.map((preference) => ({
    id: preference.id,
    departmentId: preference.departmentId,
    department: preference.department,
    preferenceRank: preference.preferenceRank,
    submittedAt: preference.submittedAt,
    lateRequestId: preference.lateRequestId,
  }));
}

/**
 * Get active departments available for preference selection.
 *
 * Note:
 * Department-specific eligibility and approved capacity
 * checks should be added using your selection configuration
 * and eligibility models.
 */
export async function getAvailableDepartments() {
  return prisma.department.findMany({
    where: {
      isActive: true,
    },
    select: {
      id: true,
      code: true,
      name: true,
      description: true,
    },
    orderBy: {
      name: "asc",
    },
  });
}

/**
 * Get available departments and their selection configurations
 * for a particular selection period.
 */
export async function getDepartmentsForSelectionPeriod(selectionPeriodId) {
  const selectionPeriod = await getSelectionPeriodOrThrow(selectionPeriodId);

  ensurePreferencePeriodOpen(selectionPeriod);

  const now = new Date();

  if (
    !isWithinDateRange(
      selectionPeriod.preferenceStartDate,
      selectionPeriod.preferenceEndDate,
      now,
    )
  ) {
    throw createError(
      "The normal preference submission period is not currently open.",
      400,
    );
  }

  return prisma.department.findMany({
    where: {
      isActive: true,
      selectionConfigs: {
        some: {
          selectionPeriodId,
          status: "APPROVED",
        },
      },
    },
    select: {
      id: true,
      code: true,
      name: true,
      description: true,

      selectionConfigs: {
        where: {
          selectionPeriodId,
          status: "APPROVED",
        },
        select: {
          id: true,
          approvedCapacity: true,
          femaleQuotaPercentage: true,
          eligibilityRequirements: true,
          status: true,
        },
      },
    },
    orderBy: {
      name: "asc",
    },
  });
}

/**
 * Submit student preferences for the first time.
 *
 * All preferences are submitted together.
 */
export async function submitPreferences({
  studentId,
  selectionPeriodId,
  preferences,
  submittedBy,
  ipAddress = null,
}) {
  return prisma.$transaction(
    async (tx) => {
      const student = await getStudentOrThrow(studentId, tx);

      const selectionPeriod = await getSelectionPeriodOrThrow(
        selectionPeriodId,
        tx,
      );

      ensurePreferencePeriodOpen(selectionPeriod);

      const now = new Date();

      if (
        !isWithinDateRange(
          selectionPeriod.preferenceStartDate,
          selectionPeriod.preferenceEndDate,
          now,
        )
      ) {
        throw createError("The preference submission period is not open.", 400);
      }

      if (preferences.length > selectionPeriod.maxPreferences) {
        throw createError(
          `You can select a maximum of ${selectionPeriod.maxPreferences} departments.`,
          400,
        );
      }

      const existingPreferences = await tx.studentPreference.count({
        where: {
          studentId,
          selectionPeriodId,
        },
      });

      if (existingPreferences > 0) {
        throw createError(
          "Preferences have already been submitted. Use the update operation instead.",
          409,
        );
      }

      await validateDepartments(preferences, selectionPeriod, tx);

      const createdPreferences = await Promise.all(
        preferences.map((departmentId, index) =>
          tx.studentPreference.create({
            data: {
              studentId,
              selectionPeriodId,
              departmentId,
              preferenceRank: index + 1,
              submittedBy,
            },
            include: {
              department: {
                select: {
                  id: true,
                  code: true,
                  name: true,
                },
              },
            },
          }),
        ),
      );

      await createAuditLog(
        {
          actorId: submittedBy,
          action: "STUDENT_PREFERENCES_SUBMITTED",
          entityType: "StudentPreference",
          entityId: createdPreferences[0].id,
          newData: {
            studentId,
            selectionPeriodId,
            preferences: createdPreferences.map((item) => ({
              departmentId: item.departmentId,
              departmentCode: item.department.code,
              departmentName: item.department.name,
              preferenceRank: item.preferenceRank,
            })),
            preferenceCount: createdPreferences.length,
          },
          reason: "Student preferences submitted.",
          ipAddress,
        },
        tx,
      );

      await createNotification(tx, {
        userId: student.userId,
        title: "Preferences submitted successfully",
        message: `Your department preferences for ${selectionPeriod.name} have been submitted successfully.`,
        type: "SUCCESS",
        relatedEntity: "StudentPreference",
        relatedEntityId: createdPreferences[0].id,
        actionUrl: "/student/preferences",
      });

      return {
        student,
        selectionPeriod,
        preferences: buildPreferenceResponse(createdPreferences),
      };
    },
    {
      maxWait: 10000,
      timeout: 15000,
    },
  );
}

/**
 * Update an existing student's complete preference list.
 *
 * Before replacing preferences, the previous list is saved
 * in PreferenceHistory.
 */
export async function updatePreferences({
  studentId,
  selectionPeriodId,
  preferences,
  changedBy,
  reason,
  ipAddress = null,
}) {
  return prisma.$transaction(async (tx) => {
    const student = await getStudentOrThrow(studentId, tx);

    const selectionPeriod = await getSelectionPeriodOrThrow(
      selectionPeriodId,
      tx,
    );

    ensurePreferencePeriodOpen(selectionPeriod);

    const now = new Date();

    if (
      !isWithinDateRange(
        selectionPeriod.preferenceStartDate,
        selectionPeriod.preferenceEndDate,
        now,
      )
    ) {
      throw createError("The preference update period is not open.", 400);
    }

    if (preferences.length > selectionPeriod.maxPreferences) {
      throw createError(
        `You can select a maximum of ${selectionPeriod.maxPreferences} departments.`,
        400,
      );
    }

    const existingPreferences = await tx.studentPreference.findMany({
      where: {
        studentId,
        selectionPeriodId,
      },
      include: {
        department: {
          select: {
            id: true,
            code: true,
            name: true,
          },
        },
      },
      orderBy: {
        preferenceRank: "asc",
      },
    });

    if (existingPreferences.length === 0) {
      throw createError(
        "No existing preferences found. Submit preferences first.",
        404,
      );
    }

    const updateCount = await tx.preferenceHistory.count({
      where: {
        studentId,
        selectionPeriodId,
      },
    });

    if (updateCount >= selectionPeriod.maxPreferenceUpdates) {
      throw createError(
        `You have reached the maximum of ${selectionPeriod.maxPreferenceUpdates} preference updates.`,
        400,
      );
    }

    await validateDepartments(preferences, selectionPeriod, tx);

    // Save the old preference list before replacing it.
    await tx.preferenceHistory.create({
      data: {
        studentId,
        selectionPeriodId,
        version: updateCount + 1,
        preferences: existingPreferences.map((item) => ({
          departmentId: item.departmentId,
          departmentCode: item.department.code,
          departmentName: item.department.name,
          preferenceRank: item.preferenceRank,
        })),
        changedBy,
        reason: reason ?? null,
      },
    });

    // Remove the previous list.
    await tx.studentPreference.deleteMany({
      where: {
        studentId,
        selectionPeriodId,
      },
    });

    // Save the new complete list.
    const updatedPreferences = await Promise.all(
      preferences.map((departmentId, index) =>
        tx.studentPreference.create({
          data: {
            studentId,
            selectionPeriodId,
            departmentId,
            preferenceRank: index + 1,
            submittedBy: changedBy,
          },
          include: {
            department: {
              select: {
                id: true,
                code: true,
                name: true,
              },
            },
          },
        }),
      ),
    );

    await createAuditLog(
      {
        actorId: changedBy,
        action: "STUDENT_PREFERENCES_UPDATED",
        entityType: "StudentPreference",
        entityId: existingPreferences[0].id,
        oldData: {
          studentId,
          selectionPeriodId,
          preferences: existingPreferences.map((item) => ({
            departmentId: item.departmentId,
            departmentCode: item.department.code,
            departmentName: item.department.name,
            preferenceRank: item.preferenceRank,
          })),
        },
        newData: {
          studentId,
          selectionPeriodId,
          preferences: updatedPreferences.map((item) => ({
            departmentId: item.departmentId,
            departmentCode: item.department.code,
            departmentName: item.department.name,
            preferenceRank: item.preferenceRank,
          })),
          updateNumber: updateCount + 1,
        },
        reason: reason ?? "Student preferences updated.",
        ipAddress,
      },
      tx,
    );

    await createNotification(tx, {
      userId: student.userId,
      title: "Preferences updated successfully",
      message: `Your department preferences for ${selectionPeriod.name} have been updated successfully.`,
      type: "INFO",
      relatedEntity: "StudentPreference",
      relatedEntityId: updatedPreferences[0].id,
      actionUrl: "/student/preferences",
    });

    return {
      message: "Preferences updated successfully.",
      updateNumber: updateCount + 1,
      preferences: buildPreferenceResponse(updatedPreferences),
    };
  });
}

/**
 * Get a student's preferences for one selection period.
 */
export async function getStudentPreferences({ studentId, selectionPeriodId }) {
  await getStudentOrThrow(studentId);

  const where = {};
  if (studentId) {
    where.studentId = studentId;
  }

  if (selectionPeriodId && selectionPeriodId !== undefined) {
    await getSelectionPeriodOrThrow(selectionPeriodId);
    where.selectionPeriodId = selectionPeriodId;
  }

  const preferences = await prisma.studentPreference.findMany({
    where,
    include: {
      department: {
        select: {
          id: true,
          code: true,
          name: true,
        },
      },
      submitter: {
        select: {
          id: true,
          name: true,
        },
      },
      lateRequest: {
        select: {
          id: true,
          status: true,
        },
      },
    },
    orderBy: {
      preferenceRank: "asc",
    },
  });

  return buildPreferenceResponse(preferences);
}

export async function getAllStudentPreferences({
  selectionPeriodId,
  studentUniversityId,
  departmentId,
  page = 1,
  limit = 10,
}) {
  const where = {};

  if (selectionPeriodId) {
    await getSelectionPeriodOrThrow(selectionPeriodId);
    where.selectionPeriodId = selectionPeriodId;
  }

  if (studentUniversityId) {
    where.student = {
      is: {
        universityStudentId: studentUniversityId,
      },
    };
  }

  if (departmentId) {
    where.departmentId = departmentId;
  }

  const skip = (page - 1) * limit;

  const [preferences, total] = await prisma.$transaction([
    prisma.studentPreference.findMany({
      where,
      include: {
        student: {
          select: {
            id: true,
            universityStudentId: true,
            user: {
              select: {
                name: true,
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
        selectionPeriod: {
          select: {
            id: true,
            name: true,
            type: true,
            status: true,
          },
        },
        submitter: {
          select: {
            id: true,
            name: true,
          },
        },
        lateRequest: {
          select: {
            id: true,
            status: true,
          },
        },
      },
      orderBy: [
        {
          student: {
            universityStudentId: "asc",
          },
        },
        {
          preferenceRank: "asc",
        },
      ],
      skip,
      take: limit,
    }),

    prisma.studentPreference.count({ where }),
  ]);

  return {
    data: preferences,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
      hasNextPage: page * limit < total,
      hasPreviousPage: page > 1,
    },
  };
}

export async function getStudentPreferencesDetail({
  studentId,
  selectionPeriodId,
}) {
  // Validate selection period
  await getSelectionPeriodOrThrow(selectionPeriodId);

  // Find student and their preferences
  const student = await prisma.studentProfile.findUnique({
    where: {
      id: studentId,
    },

    select: {
      id: true,
      universityStudentId: true,

      user: {
        select: {
          name: true,
          email: true,
        },
      },

      preferences: {
        where: {
          selectionPeriodId,
        },

        include: {
          department: {
            select: {
              id: true,
              code: true,
              name: true,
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
          },

          selectionPeriod: {
            select: {
              id: true,
              name: true,
              type: true,
              status: true,
            },
          },

          submitter: {
            select: {
              id: true,
              name: true,
            },
          },

          lateRequest: {
            select: {
              id: true,
              status: true,
            },
          },
        },

        orderBy: {
          preferenceRank: "asc",
        },
      },
    },
  });

  if (!student) {
    throw createError("Student not found.", 404);
  }

  const preferences = student.preferences;

  return {
    student: {
      id: student.id,
      universityStudentId: student.universityStudentId,
      name: student.user.name,
      email: student.user.email,
    },

    selectionPeriod: preferences[0]?.selectionPeriod ?? {
      id: selectionPeriodId,
    },

    totalPreferences: preferences.length,

    preferences: preferences.map((preference) => ({
      id: preference.id,
      preferenceRank: preference.preferenceRank,
      department: preference.department,
      submittedAt: preference.submittedAt,
      submitter: preference.submitter,
      lateRequest: preference.lateRequest,
    })),
  };
}

/**
 * Get a student's preference history.
 */
export async function getPreferenceHistory({
  studentId,
  selectionPeriodId,
  page = DEFAULT_PAGE,
  limit = DEFAULT_LIMIT,
}) {
  await getStudentOrThrow(studentId);

  await getSelectionPeriodOrThrow(selectionPeriodId);

  const pagination = getPagination(page, limit);

  const where = {
    studentId,
    selectionPeriodId,
  };

  const [history, total] = await Promise.all([
    prisma.preferenceHistory.findMany({
      where,
      include: {
        actor: {
          select: {
            id: true,
            name: true,
          },
        },
      },
      orderBy: {
        version: "desc",
      },
      skip: pagination.skip,
      take: pagination.limit,
    }),

    prisma.preferenceHistory.count({ where }),
  ]);

  return {
    history,
    pagination: {
      page: pagination.page,
      limit: pagination.limit,
      total,
      totalPages: Math.ceil(total / pagination.limit),
    },
  };
}

/**
 * Create a late preference request.
 */
export async function createLatePreferenceRequest({
  studentId,
  selectionPeriodId,
  reason,
  recordedBy,
  ipAddress = null,
}) {
  return prisma.$transaction(async (tx) => {
    // 1. Retrieve student inside the transaction.
    const student = await getStudentOrThrow(studentId, tx);

    // 2. Retrieve and validate selection period.
    const selectionPeriod = await getSelectionPeriodOrThrow(
      selectionPeriodId,
      tx,
    );

    ensurePreferencePeriodOpen(selectionPeriod);

    const now = new Date();

    if (
      isWithinDateRange(
        selectionPeriod.preferenceStartDate,
        selectionPeriod.preferenceEndDate,
        now,
      )
    ) {
      throw createError(
        "The normal preference submission period is still open. Submit your preferences normally.",
        400,
      );
    }

    if (
      !isWithinDateRange(
        selectionPeriod.latePreferenceStartDate,
        selectionPeriod.latePreferenceEndDate,
        now,
      )
    ) {
      throw createError(
        "Late preference requests are not currently accepted.",
        400,
      );
    }

    // 3. Check for an existing pending request.
    const existingRequest = await tx.latePreferenceRequest.findFirst({
      where: {
        studentId,
        selectionPeriodId,
        status: "PENDING",
      },
    });

    if (existingRequest) {
      throw createError(
        "You already have a pending late preference request.",
        409,
      );
    }

    // 4. Create the request.
    const request = await tx.latePreferenceRequest.create({
      data: {
        studentId,
        selectionPeriodId,
        reason,
        recordedBy,
      },
    });

    // 5. Record audit log.
    await createAuditLog(
      {
        actorId: recordedBy,
        action: "LATE_PREFERENCE_REQUEST_CREATED",
        entityType: "LatePreferenceRequest",
        entityId: request.id,
        newData: {
          studentId,
          selectionPeriodId,
          status: request.status,
          reason,
          recordedBy,
        },
        reason: "Late preference request submitted.",
        ipAddress,
      },
      tx,
    );

    // 6. Notify the student.
    await createNotification(tx, {
      userId: student.userId,
      title: "Late preference request submitted",
      message: `Your late preference request for ${selectionPeriod.name} has been submitted and is awaiting review.`,
      type: "SUCCESS",
      relatedEntity: "LatePreferenceRequest",
      relatedEntityId: request.id,
      actionUrl: "/student/late-preference-requests",
    });

    // 7. Notify coordinators.
    await notifyUsersByRole(tx, {
      roles: ["COORDINATOR"],
      title: "New late preference request",
      message: `A student has submitted a late preference request for ${selectionPeriod.name}.`,
      type: "ACTION_REQUIRED",
      relatedEntity: "LatePreferenceRequest",
      relatedEntityId: request.id,
      actionUrl: "/coordinator/late-preference-requests",
    });

    return request;
  });
}

/**
 * Review a late preference request.
 */
export async function reviewLatePreferenceRequest({
  requestId,
  status,
  reviewComment,
  reviewedBy,
  ipAddress = null,
}) {
  return prisma.$transaction(async (tx) => {
    const request = await tx.latePreferenceRequest.findUnique({
      where: {
        id: requestId,
      },
      include: {
        student: {
          select: {
            userId: true,
          },
        },
        selectionPeriod: {
          select: {
            name: true,
          },
        },
      },
    });

    if (!request) {
      throw createError("Late preference request not found.", 404);
    }

    
    if (request.status !== "PENDING") {
      throw createError(
        "This late preference request has already been reviewed.",
        409,
      );
    }
    
    if (!["APPROVED", "REJECTED"].includes(status)) {
      throw createError("Invalid late preference review status.", 400);
    }
    
    const updatedRequest = await tx.latePreferenceRequest.update({
      where: {
        id: requestId,
      },
      data: {
        status,
        reviewedBy,
        reviewedAt: new Date(),
        reviewComment: reviewComment ?? null,
      },
    });

    await createAuditLog(
      {
        actorId: reviewedBy,
        action: "LATE_PREFERENCE_REQUEST_REVIEWED",
        entityType: "LatePreferenceRequest",
        entityId: requestId,
        oldData: {
          status: request.status,
        },
        newData: {
          status: updatedRequest.status,
          reviewedBy,
          reviewComment: updatedRequest.reviewComment,
        },
        reason: "Late preference request reviewed.",
        ipAddress,
      },
      tx,
    );

    const notificationDetails = {
      APPROVED: {
        title: "Late preference request approved",
        message: `Your late preference request for ${request.selectionPeriod.name} has been approved.`,
        type: "SUCCESS",
      },

      REJECTED: {
        title: "Late preference request rejected",
        message: `Your late preference request for ${request.selectionPeriod.name} has been rejected.`,
        type: "WARNING",
      },
    };

    const notification = notificationDetails[status];

    if (notification) {
      await createNotification(tx, {
        userId: request.student.userId,
        ...notification,
        relatedEntity: "LatePreferenceRequest",
        relatedEntityId: requestId,
        actionUrl: "/student/late-preference-requests",
      });
    }

    return updatedRequest;
  });
}

/**
 * Get late preference requests.
 *
 * Optional filters:
 * - status
 */
export async function getLatePreferenceRequests({
  status,
  page = DEFAULT_PAGE,
  limit = DEFAULT_LIMIT,
}) {
  const pagination = getPagination(page, limit);

  const where = status ? { status } : {};

  const [requests, total] = await Promise.all([
    prisma.latePreferenceRequest.findMany({
      where,
      include: {
        student: {
          select: {
            id: true,
            universityStudentId: true,
          },
        },
        selectionPeriod: {
          select: {
            id: true,
            name: true,
            status: true,
          },
        },
        recorder: {
          select: {
            id: true,
            name: true,
          },
        },
        reviewer: {
          select: {
            id: true,
            name: true,
          },
        },
      },
      orderBy: {
        recordedAt: "desc",
      },
      skip: pagination.skip,
      take: pagination.limit,
    }),

    prisma.latePreferenceRequest.count({ where }),
  ]);

  return {
    requests,
    pagination: {
      page: pagination.page,
      limit: pagination.limit,
      total,
      totalPages: Math.ceil(total / pagination.limit),
    },
  };
}
