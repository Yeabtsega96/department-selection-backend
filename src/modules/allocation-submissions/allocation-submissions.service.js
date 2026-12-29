import prisma from "../../config/prisma.js";
import { createAuditLog } from "../../services/audit-log.service.js";
import { notifyUsersByRole, createNotification } from "../notifications/notifications.service.js";

function createError(message, statusCode = 400) {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
}

export async function submitAllocationRun(
  allocationRunId,
  submittedBy,
  comment = null,
  ipAddress = null,
) {
  return prisma.$transaction(
    async (tx) => {
      // 1. Find allocation run
      const allocationRun = await tx.allocationRun.findUnique({
        where: {
          id: allocationRunId,
        },
        select: {
          id: true,
          selectionPeriodId: true,
          runNumber: true,
          status: true,
        },
      });

      if (!allocationRun) {
        throw createError("Allocation run not found.", 404);
      }

      // 2. Ensure allocation run is completed
      if (allocationRun.status !== "COMPLETED") {
        throw createError(
          "Only completed allocation runs can be submitted for review.",
          400,
        );
      }

      // 3. Load allocation results
      const results = await tx.allocationResult.findMany({
        where: {
          allocationRunId,
        },
        include: {
          student: {
            select: {
              universityStudentId: true,
            },
          },
          department: {
            select: {
              code: true,
              name: true,
            },
          },
        },
        orderBy: {
          studentId: "asc",
        },
      });

      if (results.length === 0) {
        throw createError(
          "Cannot submit an allocation run with no allocation results.",
          400,
        );
      }

      // 4. Get the next submission number
      const latestSubmission = await tx.allocationSubmission.findFirst({
        where: {
          allocationRunId,
        },
        orderBy: {
          submissionNumber: "desc",
        },
        select: {
          submissionNumber: true,
        },
      });

      const submissionNumber = (latestSubmission?.submissionNumber ?? 0) + 1;

      // 5. Create results snapshot
      const submittedResultsSnapshot = results.map((result) => ({
        studentId: result.studentId,
        universityStudentId: result.student.universityStudentId,
        departmentId: result.departmentId,
        departmentCode: result.department?.code ?? null,
        departmentName: result.department?.name ?? null,
        preferenceRank: result.preferenceRank,
        totalScore: result.totalScore.toString(),
        status: result.status,
        allocationMethod: result.allocationMethod,
        reason: result.reason,
      }));

      // 6. Create submission
      const submission = await tx.allocationSubmission.create({
        data: {
          allocationRunId,
          submissionNumber,
          submittedBy,
          status: "SUBMITTED",
          submittedResultsSnapshot,
          comment,
        },
      });

      await createAuditLog(
        {
          actorId: submittedBy,
          action: "ALLOCATION_SUBMITTED_FOR_REVIEW",
          entityType: "AllocationSubmission",
          entityId: submission.id,
          newData: {
            allocationRunId,
            submissionNumber,
            status: submission.status,
            totalResults: results.length,
            allocatedStudents: results.filter(
              (result) => result.status === "ALLOCATED",
            ).length,
            unallocatedStudents: results.filter(
              (result) => result.status === "UNALLOCATED",
            ).length,
          },
          reason: comment || "Allocation run submitted for review.",
          ipAddress,
        },
        tx,
      );

      await notifyUsersByRole(tx, {
        roles: ["SCIENTIFIC_DIRECTOR"],

        title: "New allocation submission",

        message:
          `Allocation run ${allocationRun.runNumber} ` +
          `has been submitted for your review.`,

        type: "ACTION_REQUIRED",
        relatedEntity: "AllocationSubmission",

        relatedEntityId: submission.id,

        actionUrl: "/scientific-director/allocation-submissions",
      });

      // 7. Return submission
      return {
        allocationRun,
        submission,
        summary: {
          totalResults: results.length,
          allocatedStudents: results.filter(
            (result) => result.status === "ALLOCATED",
          ).length,
          unallocatedStudents: results.filter(
            (result) => result.status === "UNALLOCATED",
          ).length,
        },
      };
    },
    {
      maxWait: 10000,
      timeout: 30000,
    },
  );
}

export async function getAllocationSubmissions({
  allocationRunId,
  selectionPeriodId,
  status,
  departmentId,
  submittedBy,
  studentUniversityId,
  submissionNumber,
  search,
  page = 1,
  limit = 10,
  sortBy = "submittedAt",
  sortOrder = "desc",
}) {
  // 1. Validate pagination
  if (
    !Number.isInteger(page) ||
    page < 1 ||
    !Number.isInteger(limit) ||
    limit < 1 ||
    limit > 100
  ) {
    throw createError(
      "Page must be a positive integer and limit must be between 1 and 100.",
    );
  }

  // 2. Validate sorting
  const allowedSortFields = [
    "submittedAt",
    "submissionNumber",
    "createdAt",
    "updatedAt",
  ];

  if (!allowedSortFields.includes(sortBy)) {
    throw createError("Invalid sort field.");
  }

  if (!["asc", "desc"].includes(sortOrder)) {
    throw createError("Invalid sort order.");
  }

  // 3. Validate submission number
  if (
    submissionNumber !== undefined &&
    (!Number.isInteger(submissionNumber) || submissionNumber < 1)
  ) {
    throw createError("Submission number must be a positive integer.");
  }

  // 4. Build filters
  const where = {};

  if (allocationRunId) {
    where.allocationRunId = allocationRunId;
  }

  if (status) {
    where.status = status;
  }

  if (submittedBy) {
    where.submittedBy = submittedBy;
  }

  if (submissionNumber !== undefined) {
    where.submissionNumber = submissionNumber;
  }

  // 5. Allocation run filters
  const allocationRunFilter = {};

  if (selectionPeriodId) {
    allocationRunFilter.selectionPeriodId = selectionPeriodId;
  }

  // 6. Department and student filters
  const resultFilter = {};

  if (departmentId) {
    resultFilter.departmentId = departmentId;
  }

  if (studentUniversityId) {
    resultFilter.student = {
      is: {
        universityStudentId: {
          contains: studentUniversityId,
        },
      },
    };
  }

  if (Object.keys(resultFilter).length > 0) {
    allocationRunFilter.results = {
      some: resultFilter,
    };
  }

  if (Object.keys(allocationRunFilter).length > 0) {
    where.allocationRun = {
      is: allocationRunFilter,
    };
  }

  // 7. General search
  if (search) {
    where.OR = [
      {
        comment: {
          contains: search,
        },
      },
      {
        allocationRun: {
          is: {
            results: {
              some: {
                student: {
                  is: {
                    universityStudentId: {
                      contains: search,
                    },
                  },
                },
              },
            },
          },
        },
      },
    ];
  }

  // 8. Pagination
  const skip = (page - 1) * limit;

  // 9. Retrieve count and submissions
  const [total, submissions] = await prisma.$transaction([
    prisma.allocationSubmission.count({
      where,
    }),

    prisma.allocationSubmission.findMany({
      where,
      skip,
      take: limit,
      orderBy: [
        {
          [sortBy]: sortOrder,
        },
        {
          id: "desc",
        },
      ],
      include: {
        allocationRun: {
          select: {
            id: true,
            selectionPeriodId: true,
            runNumber: true,
            status: true,
            algorithmVersion: true,
            createdAt: true,
            completedAt: true,
          },
        },
        submitter: {
          select: {
            id: true,
            name: true,
            username: true,
          },
        },
        reviews: {
          include: {
            reviewer: {
              select: {
                id: true,
                name: true,
                username: true,
              },
            },
          },
          orderBy: {
            reviewedAt: "desc",
          },
        },
        finalAllocationVersion: true,
      },
    }),
  ]);

  // 10. Return paginated result
  return {
    totalSubmissions: total,
    submissions,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
      hasNextPage: page < Math.ceil(total / limit),
      hasPreviousPage: page > 1,
    },
  };
}

export async function getAllocationSubmissionById(submissionId) {
  if (!submissionId || typeof submissionId !== "string") {
    throw createError("A valid submission ID is required.", 400);
  }

  const submission = await prisma.allocationSubmission.findUnique({
    where: {
      id: submissionId,
    },
    include: {
      allocationRun: {
        select: {
          id: true,
          selectionPeriodId: true,
          runNumber: true,
          status: true,
          algorithmVersion: true,
          createdAt: true,
          completedAt: true,
        },
      },
      submitter: {
        select: {
          id: true,
          name: true,
          username: true,
        },
      },
      reviews: {
        include: {
          reviewer: {
            select: {
              id: true,
              name: true,
              username: true,
            },
          },
        },
        orderBy: {
          reviewedAt: "desc",
        },
      },
      finalAllocationVersion: true,
    },
  });

  if (!submission) {
    throw createError("Allocation submission not found.", 404);
  }

  return submission;
}

export async function reviewAllocationSubmission(
  submissionId,
  reviewerId,
  decision,
  comments = null,
  ipAddress = null,
) {
  return prisma.$transaction(
    async (tx) => {
      const submission = await tx.allocationSubmission.findUnique({
        where: {
          id: submissionId,
        },
        select: {
          id: true,
          allocationRunId: true,
          submissionNumber: true,
          status: true,
          submittedBy: true,
        },
      });
      if (!submission) {
        throw createError("Allocation submission not found.", 404);
      }

      const reviewableStatuses = ["SUBMITTED", "UNDER_REVIEW"];

      if (!reviewableStatuses.includes(submission.status)) {
        throw createError(
          `This submission cannot be reviewed because its current status is ${submission.status}.`,
          400,
        );
      }

      const review = await tx.allocationReview.create({
        data: {
          submissionId,
          reviewerId,
          decision,
          comments,
        },
      });
      const updatedSubmission = await tx.allocationSubmission.update({
        where: {
          id: submissionId,
        },
        data: {
          status: decision,
        },
        include: {
          allocationRun: {
            select: {
              id: true,
              selectionPeriodId: true,
              runNumber: true,
              status: true,
            },
          },
          submitter: true,
          reviews: {
            include: {
              reviewer: true,
            },
            orderBy: {
              reviewedAt: "desc",
            },
          },
        },
      });

      await createAuditLog(
        {
          actorId: reviewerId,
          action: `ALLOCATION_SUBMISSION_${decision}`,
          entityType: "AllocationSubmission",
          entityId: submissionId,
          oldData: {
            status: submission.status,
          },
          newData: {
            status: updatedSubmission.status,
            allocationRunId: submission.allocationRunId,
            submissionNumber: submission.submissionNumber,
            decision,
            comments,
          },
          reason:
            comments || `Allocation submission ${decision.toLowerCase()}.`,
          ipAddress,
        },
        tx,
      );

      const notificationDetails = {
        APPROVED: {
          title: "Allocation submission approved",
          message:
            `Your allocation submission #${submission.submissionNumber} ` +
            "has been approved by the Scientific Director.",
          type: "SUCCESS",
        },

        RETURNED: {
          title: "Allocation submission returned",
          message:
            `Your allocation submission #${submission.submissionNumber} ` +
            "has been returned for revision.",
          type: "WARNING",
        },

        REJECTED: {
          title: "Allocation submission rejected",
          message:
            `Your allocation submission #${submission.submissionNumber} ` +
            "has been rejected by the Scientific Director.",
          type: "WARNING",
        },
      };

      const notification = notificationDetails[decision];

      if (notification) {
        await createNotification(tx, {
          userId: submission.submittedBy,
          ...notification,

          relatedEntity: "AllocationSubmission",
          relatedEntityId: submissionId,

          actionUrl: "/coordinator/allocation-submissions",
        });
      }

      return {
        message: `Allocation submission ${decision.toLowerCase()} successfully.`,
        review,
        submission: updatedSubmission,
      };
    },
    {
      maxWait: 10000,
      timeout: 30000,
    },
  );
}
