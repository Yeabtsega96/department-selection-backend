import prisma from "../../config/prisma.js";
import { createAuditLog } from "../../services/audit-log.service.js";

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

export async function getAllocationSubmissions(allocationRunId) {
  if (!allocationRunId || typeof allocationRunId !== "string") {
    throw createError("A valid allocation run ID is required.", 400);
  }

  const allocationRun = await prisma.allocationRun.findUnique({
    where: { id: allocationRunId },
    select: {
      id: true,
      selectionPeriodId: true,
      runNumber: true,
      status: true,
      algorithmVersion: true,
      createdAt: true,
      completedAt: true,
    },
  });

  if (!allocationRun) {
    throw createError("Allocation run not found.", 404);
  }

  const submissions = await prisma.allocationSubmission.findMany({
    where: { allocationRunId },
    include: {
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
    orderBy: {
      submissionNumber: "desc",
    },
  });

  return {
    allocationRun,
    totalSubmissions: submissions.length,
    submissions,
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
      submitter: true,
      reviews: {
        include: {
          reviewer: true,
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
