import prisma from "../../config/prisma.js";
import { createAuditLog } from "../../services/audit-log.service.js";
import {
  createNotificationsForUsers,
} from "../notifications/notifications.service.js";

export async function createFinalAllocationVersion(
  submissionId,
  approvedBy,
  ipAddress = null,
) {
  return prisma.$transaction(
    async (tx) => {
      const submission = await tx.allocationSubmission.findUnique({
        where: {
          id: submissionId,
        },
        include: {
          allocationRun: {
            select: {
              id: true,
              selectionPeriodId: true,
              status: true,
            },
          },
        },
      });

      if (!submission) {
        throw createError("Allocation submission not found.", 404);
      }

      if (submission.status !== "APPROVED") {
        throw createError(
          "Only approved allocation submissions can create a final allocation version.",
          409,
        );
      }

      if (submission.allocationRun.status !== "COMPLETED") {
        throw createError(
          "The allocation run must be completed before creating a final version.",
          409,
        );
      }

      // Prevent creating multiple final versions from the same submission.
      const existingVersion = await tx.finalAllocationVersion.findUnique({
        where: {
          submissionId,
        },
      });

      if (existingVersion) {
        throw createError(
          "A final allocation version already exists for this submission.",
          409,
        );
      }
      const results = submission.submittedResultsSnapshot;
      if (!Array.isArray(results) || results.length === 0) {
        throw createError(
          "The submitted allocation snapshot is empty or invalid.",
          409,
        );
      }

      // Determine the next version number for this selection period.
      const latestVersion = await tx.finalAllocationVersion.findFirst({
        where: {
          selectionPeriodId: submission.allocationRun.selectionPeriodId,
        },
        orderBy: {
          versionNumber: "desc",
        },
        select: {
          versionNumber: true,
        },
      });

      const versionNumber = (latestVersion?.versionNumber ?? 0) + 1;

      // Create the final allocation version.
      const finalVersion = await tx.finalAllocationVersion.create({
        data: {
          selectionPeriodId: submission.allocationRun.selectionPeriodId,
          submissionId,
          versionNumber,
          status: "APPROVED",
          approvedBy,
        },
      });

      // Copy the approved snapshot into final allocation records.
      const finalAllocations = results.map((result) => ({
        allocationVersionId: finalVersion.id,
        studentId: result.studentId,
        departmentId: result.departmentId,
        preferenceRank: result.preferenceRank,
        totalScore: result.totalScore,
        status: result.status,
        allocationMethod: result.allocationMethod,
        reason: result.reason,
      }));

      await tx.finalAllocation.createMany({
        data: finalAllocations,
      });

      await createAuditLog(
        {
          actorId: approvedBy,
          action: "FINAL_ALLOCATION_VERSION_CREATED",
          entityType: "FinalAllocationVersion",
          entityId: finalVersion.id,
          newData: {
            selectionPeriodId: finalVersion.selectionPeriodId,
            submissionId: finalVersion.submissionId,
            versionNumber: finalVersion.versionNumber,
            status: finalVersion.status,
            approvedBy: finalVersion.approvedBy,
            allocationCount: finalAllocations.length,
            allocatedCount: results.filter(
              (result) => result.status === "ALLOCATED",
            ).length,
            unallocatedCount: results.filter(
              (result) => result.status === "UNALLOCATED",
            ).length,
          },
          reason: "Final allocation version created from approved submission.",
          ipAddress,
        },
        tx,
      );

      return tx.finalAllocationVersion.findUnique({
        where: {
          id: finalVersion.id,
        },
        include: {
          submission: true,
          allocations: {
            include: {
              student: {
                select: {
                  id: true,
                  universityStudentId: true,
                  gender: true,
                },
              },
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
    },
    {
      maxWait: 10000,
      timeout: 30000,
    },
  );
}

export async function getFinalAllocationVersion(versionId) {
  const finalVersion = await prisma.finalAllocationVersion.findUnique({
    where: {
      id: versionId,
    },
    include: {
      selectionPeriod: {
        select: {
          id: true,
          academicYearId: true,
          type: true,
          status: true,
        },
      },
      submission: {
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
      },
      approver: true,
      allocations: {
        include: {
          student: {
            select: {
              id: true,
              universityStudentId: true,
              gender: true,
            },
          },
          department: {
            select: {
              id: true,
              code: true,
              name: true,
            },
          },
        },
        orderBy: [
          {
            status: "asc",
          },
          {
            preferenceRank: "asc",
          },
          {
            totalScore: "desc",
          },
        ],
      },
      publicationEvents: {
        orderBy: {
          performedAt: "desc",
        },
      },
    },
  });

  if (!finalVersion) {
    throw createError("Final allocation version not found.", 404);
  }

  return {
    finalVersion,
    summary: {
      totalStudents: finalVersion.allocations.length,
      allocatedStudents: finalVersion.allocations.filter(
        (allocation) => allocation.status === "ALLOCATED",
      ).length,
      unallocatedStudents: finalVersion.allocations.filter(
        (allocation) => allocation.status === "UNALLOCATED",
      ).length,
    },
  };
}

export async function getFinalAllocationsBySelectionPeriod(
  selectionPeriodId,
  status = null,
) {
  const selectionPeriod = await prisma.selectionPeriod.findUnique({
    where: {
      id: selectionPeriodId,
    },
    select: {
      id: true,
      academicYearId: true,
      type: true,
      status: true,
    },
  });

  if (!selectionPeriod) {
    throw createError("Selection period not found.", 404);
  }

  const versions = await prisma.finalAllocationVersion.findMany({
    where: {
      selectionPeriodId,
      ...(status && { status }),
    },

    include: {
      submission: {
        select: {
          id: true,
          submissionNumber: true,
          status: true,
          submittedAt: true,
          submittedBy: true,
          comment: true,
        },
      },
      approver: true,
      allocations: {
        select: {
          id: true,
          studentId: true,
          departmentId: true,
          preferenceRank: true,
          totalScore: true,
          status: true,
          allocationMethod: true,
          reason: true,
        },
      },
      publicationEvents: {
        orderBy: {
          performedAt: "desc",
        },
      },
      _count: {
        select: {
          allocations: true,
        },
      },
    },
    orderBy: {
      versionNumber: "desc",
    },
  });

  return {
    selectionPeriod,
    totalVersions: versions.length,
    versions: versions.map((version) => ({
      ...version,
      summary: {
        totalStudents: version._count.allocations,
        allocatedStudents: version.allocations.filter(
          (allocation) => allocation.status === "ALLOCATED",
        ).length,
        unallocatedStudents: version.allocations.filter(
          (allocation) => allocation.status === "UNALLOCATED",
        ).length,
      },
    })),
  };
}

export async function getFinalAllocationSummary(selectionPeriodId) {
  const selectionPeriod = await prisma.selectionPeriod.findUnique({
    where: {
      id: selectionPeriodId,
    },
    select: {
      id: true,
      academicYearId: true,
      type: true,
      status: true,
    },
  });

  if (!selectionPeriod) {
    throw createError("Selection period not found.", 404);
  }

  const versions = await prisma.finalAllocationVersion.findMany({
    where: {
      selectionPeriodId,
    },
    include: {
      allocations: {
        select: {
          studentId: true,
          departmentId: true,
          status: true,
          preferenceRank: true,
        },
      },
    },
    orderBy: {
      versionNumber: "desc",
    },
  });

  const publishedVersion = versions.find(
    (version) => version.status === "PUBLISHED",
  );

  // Prefer the published version; otherwise summarize the latest version.
  const currentVersion = publishedVersion ?? versions[0] ?? null;

  const allocations = currentVersion?.allocations ?? [];

  const allocatedStudents = allocations.filter(
    (allocation) => allocation.status === "ALLOCATED",
  );

  const unallocatedStudents = allocations.filter(
    (allocation) => allocation.status === "UNALLOCATED",
  );

  const departmentSummary = {};

  for (const allocation of allocatedStudents) {
    if (!allocation.departmentId) continue;

    departmentSummary[allocation.departmentId] =
      (departmentSummary[allocation.departmentId] ?? 0) + 1;
  }

  return {
    selectionPeriod,
    versionSummary: {
      totalVersions: versions.length,
      approvedVersions: versions.filter(
        (version) => version.status === "APPROVED",
      ).length,
      publishedVersions: versions.filter(
        (version) => version.status === "PUBLISHED",
      ).length,
      withdrawnVersions: versions.filter(
        (version) => version.status === "WITHDRAWN",
      ).length,
      supersededVersions: versions.filter(
        (version) => version.status === "SUPERSEDED",
      ).length,
    },
    currentVersion: currentVersion
      ? {
          id: currentVersion.id,
          versionNumber: currentVersion.versionNumber,
          status: currentVersion.status,
          approvedAt: currentVersion.approvedAt,
        }
      : null,
    allocationSummary: {
      totalStudents: allocations.length,
      allocatedStudents: allocatedStudents.length,
      unallocatedStudents: unallocatedStudents.length,
      departmentCounts: departmentSummary,
    },
  };
}

export async function publishFinalAllocation(
  versionId,
  performedBy,
  ipAddress = null,
) {
  return prisma.$transaction(async (tx) => {
    const finalVersion = await tx.finalAllocationVersion.findUnique({
      where: {
        id: versionId,
      },
      select: {
        id: true,
        selectionPeriodId: true,
        versionNumber: true,
        status: true,
      },
    });

    if (!finalVersion) {
      throw createError("Final allocation version not found.", 404);
    }

    if (!["APPROVED", "WITHDRAWN"].includes(finalVersion.status)) {
      throw createError(
        `Only APPROVED or WITHDRAWN final allocation versions can be published. Current status: ${finalVersion.status}.`,
        409,
      );
    }

    const allocations = await tx.finalAllocation.findMany({
      where: {
        allocationVersionId: versionId,
      },
      select: {
        studentId: true,
      },
    });

    const allocationsCount = allocations.length;

    if (allocationsCount === 0) {
      throw createError(
        "Cannot publish a final allocation version with no allocation records.",
        409,
      );
    }

    // Prevent multiple published versions for the same selection period.
    const existingPublishedVersion = await tx.finalAllocationVersion.findFirst({
      where: {
        selectionPeriodId: finalVersion.selectionPeriodId,
        status: "PUBLISHED",
      },
      select: {
        id: true,
        versionNumber: true,
      },
    });

    if (existingPublishedVersion) {
      throw createError(
        `Version ${existingPublishedVersion.versionNumber} is already published for this selection period. Withdraw it before publishing another version.`,
        409,
      );
    }

    const updatedVersion = await tx.finalAllocationVersion.update({
      where: {
        id: versionId,
      },
      data: {
        status: "PUBLISHED",
      },
    });

    const publicationEvent = await tx.allocationPublicationEvent.create({
      data: {
        allocationVersionId: versionId,
        performedBy,
        eventType: "PUBLISHED",
      },
    });

    await createAuditLog(
      {
        actorId: performedBy,
        action: "FINAL_ALLOCATION_PUBLISHED",
        entityType: "FinalAllocationVersion",
        entityId: versionId,
        oldData: {
          selectionPeriodId: finalVersion.selectionPeriodId,
          versionNumber: finalVersion.versionNumber,
          status: finalVersion.status,
        },
        newData: {
          selectionPeriodId: updatedVersion.selectionPeriodId,
          versionNumber: updatedVersion.versionNumber,
          status: updatedVersion.status,
          publishedBy: performedBy,
          allocationCount: allocationsCount,
          publicationEventId: publicationEvent.id,
        },
        reason: "Final allocation version published.",
        ipAddress,
      },
      tx,
    );

    // Notify students that their allocation results are published.
    const studentIds = [
      ...new Set(allocations.map((allocation) => allocation.studentId)),
    ];

    await createNotificationsForUsers(tx, {
      userIds: await tx.student
        .findMany({
          where: {
            id: {
              in: studentIds,
            },
          },
          select: {
            userId: true,
          },
        })
        .then((students) => students.map((student) => student.userId)),

      title: "Department allocation results published",

      message:
        `Department allocation results for selection period ` +
        `${finalVersion.selectionPeriodId} are now available. ` +
        "Log in to view your allocation result.",

      type: "SUCCESS",

      relatedEntity: "FinalAllocationVersion",

      relatedEntityId: versionId,

      actionUrl: "/student/allocation-results",
    });

    return {
      message: "Final allocation published successfully.",
      finalVersion: updatedVersion,
      publicationEvent,
    };
  });
}

/**
 * Withdraw a published final allocation version.
 */
export async function withdrawFinalAllocation(
  versionId,
  performedBy,
  reason,
  ipAddress = null,
) {
  return prisma.$transaction(
    async (tx) => {
      const finalVersion = await tx.finalAllocationVersion.findUnique({
        where: {
          id: versionId,
        },
        select: {
          id: true,
          selectionPeriodId: true,
          versionNumber: true,
          status: true,
        },
      });

      if (!finalVersion) {
        throw createError("Final allocation version not found.", 404);
      }

      if (finalVersion.status !== "PUBLISHED") {
        throw createError(
          `Only PUBLISHED final allocation versions can be withdrawn. Current status: ${finalVersion.status}.`,
          409,
        );
      }

      const updatedVersion = await tx.finalAllocationVersion.update({
        where: {
          id: versionId,
        },
        data: {
          status: "WITHDRAWN",
        },
      });

      const publicationEvent = await tx.allocationPublicationEvent.create({
        data: {
          allocationVersionId: versionId,
          performedBy,
          eventType: "WITHDRAWN",
          reason,
        },
      });

      await createAuditLog(
        {
          actorId: performedBy,
          action: "FINAL_ALLOCATION_WITHDRAWN",
          entityType: "FinalAllocationVersion",
          entityId: versionId,
          oldData: {
            selectionPeriodId: finalVersion.selectionPeriodId,
            versionNumber: finalVersion.versionNumber,
            status: finalVersion.status,
          },
          newData: {
            selectionPeriodId: updatedVersion.selectionPeriodId,
            versionNumber: updatedVersion.versionNumber,
            status: updatedVersion.status,
            withdrawnBy: performedBy,
            publicationEventId: publicationEvent.id,
          },
          reason,
          ipAddress,
        },
        tx,
      );

      const allocations = await tx.finalAllocation.findMany({
        where: {
          allocationVersionId: versionId,
        },
        select: {
          studentId: true,
        },
      });

      const studentIds = [
        ...new Set(allocations.map((allocation) => allocation.studentId)),
      ];

      const students = await tx.student.findMany({
        where: {
          id: {
            in: studentIds,
          },
        },
        select: {
          userId: true,
        },
      });

      await createNotificationsForUsers(tx, {
        userIds: students.map((student) => student.userId),

        title: "Allocation results withdrawn",

        message:
          `Published allocation results for selection period ` +
          `${finalVersion.selectionPeriodId} have been withdrawn. ` +
          "Please wait for further information from the university.",

        type: "WARNING",

        relatedEntity: "FinalAllocationVersion",

        relatedEntityId: versionId,

        actionUrl: "/student/allocation-results",
      });

      return {
        message: "Final allocation withdrawn successfully.",
        finalVersion: updatedVersion,
        publicationEvent,
      };
    },
    {
      maxWait: 10000,
      timeout: 30000,
    },
  );
}
