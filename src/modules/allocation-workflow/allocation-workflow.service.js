import prisma from "../../config/prisma.js";

function createError(message, statusCode = 400) {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
}

// Get university-wide allocation workflow overview
export async function getAllocationWorkflowOverview() {
  const [
    totalStudents,
    activeStudents,
    totalDepartments,
    activeDepartments,
    selectionPeriods,
  ] = await Promise.all([
    prisma.studentProfile.count(),

    prisma.studentProfile.count({
      where: {
        studentStatus: "ACTIVE",
      },
    }),

    prisma.department.count(),

    prisma.department.count({
      where: {
        isActive: true,
      },
    }),

    prisma.selectionPeriod.findMany({
      orderBy: {
        createdAt: "desc",
      },

      include: {
        academicYear: {
          select: {
            id: true,
            name: true,
            status: true,
          },
        },

        departmentConfigs: {
          select: {
            id: true,
            status: true,
            proposedCapacity: true,
            approvedCapacity: true,
          },
        },

        allocationRuns: {
          orderBy: {
            runNumber: "desc",
          },

          take: 1,

          include: {
            _count: {
              select: {
                results: true,
                submissions: true,
              },
            },

            submissions: {
              orderBy: {
                submissionNumber: "desc",
              },

              take: 1,

              select: {
                id: true,
                submissionNumber: true,
                status: true,
                submittedAt: true,
              },
            },
          },
        },

        finalAllocationVersions: {
          orderBy: {
            versionNumber: "desc",
          },

          take: 1,

          select: {
            id: true,
            versionNumber: true,
            status: true,
            approvedAt: true,
          },
        },
      },
    }),
  ]);

  // Summarize department configuration for each period
  const periods = selectionPeriods.map((period) => {
    const configs = period.departmentConfigs;

    const configSummary = {
      total: configs.length,

      approved: configs.filter((config) => config.status === "APPROVED").length,

      pendingApproval: configs.filter(
        (config) => config.status === "PENDING_APPROVAL",
      ).length,

      rejected: configs.filter((config) => config.status === "REJECTED").length,

      draft: configs.filter((config) => config.status === "DRAFT").length,

      totalProposedCapacity: configs.reduce(
        (sum, config) => sum + config.proposedCapacity,
        0,
      ),

      totalApprovedCapacity: configs.reduce(
        (sum, config) => sum + (config.approvedCapacity ?? 0),
        0,
      ),
    };

    const latestRun = period.allocationRuns[0] ?? null;

    const latestSubmission = latestRun?.submissions[0] ?? null;

    const latestFinalVersion = period.finalAllocationVersions[0] ?? null;

    return {
      id: period.id,
      name: period.name,
      type: period.type,
      status: period.status,

      academicYear: period.academicYear,

      configSummary,

      latestRun: latestRun
        ? {
            id: latestRun.id,
            runNumber: latestRun.runNumber,
            status: latestRun.status,
            algorithmVersion: latestRun.algorithmVersion,
            startedAt: latestRun.startedAt,
            completedAt: latestRun.completedAt,
            failureReason: latestRun.failureReason,

            totalResults: latestRun._count.results,
            totalSubmissions: latestRun._count.submissions,

            latestSubmission,
          }
        : null,

      latestFinalVersion,
    };
  });

  // Overall workflow summary
  const workflowSummary = {
    totalSelectionPeriods: periods.length,

    openSelectionPeriods: periods.filter((period) => period.status === "OPEN")
      .length,

    closedSelectionPeriods: periods.filter(
      (period) => period.status === "CLOSED",
    ).length,

    completedSelectionPeriods: periods.filter(
      (period) => period.status === "COMPLETED",
    ).length,

    periodsWithAllocationRuns: periods.filter(
      (period) => period.latestRun !== null,
    ).length,

    runningAllocationRuns: periods.filter(
      (period) => period.latestRun?.status === "RUNNING",
    ).length,

    failedAllocationRuns: periods.filter(
      (period) => period.latestRun?.status === "FAILED",
    ).length,

    pendingSubmissionReviews: periods.filter(
      (period) =>
        period.latestRun?.latestSubmission?.status === "SUBMITTED" ||
        period.latestRun?.latestSubmission?.status === "UNDER_REVIEW",
    ).length,

    approvedFinalVersions: periods.filter(
      (period) => period.latestFinalVersion?.status === "APPROVED",
    ).length,

    publishedFinalVersions: periods.filter(
      (period) => period.latestFinalVersion?.status === "PUBLISHED",
    ).length,
  };

  return {
    summary: {
      totalStudents,
      activeStudents,
      totalDepartments,
      activeDepartments,
      workflowSummary,
    },

    periods,
  };
}

export async function getAllocationWorkflowByPeriod(selectionPeriodId) {
  const selectionPeriod = await prisma.selectionPeriod.findUnique({
    where: { id: selectionPeriodId },
    include: {
      academicYear: {
        select: {
          id: true,
          name: true,
          status: true,
          startDate: true,
          endDate: true,
        },
      },

      departmentConfigs: {
        include: {
          department: {
            select: {
              id: true,
              code: true,
              name: true,
              isActive: true,
              school: {
                select: {
                  id: true,
                  code: true,
                  name: true,
                },
              },
            },
          },
        },
      },

      allocationScoringConfig: true,

      allocationRuns: {
        orderBy: {
          runNumber: "desc",
        },

        include: {
          _count: {
            select: {
              studentSnapshots: true,
              departmentSnapshots: true,
              candidateEvaluations: true,
              results: true,
              adjustments: true,
              submissions: true,
            },
          },

          submissions: {
            orderBy: {
              submissionNumber: "desc",
            },

            include: {
              reviews: {
                orderBy: {
                  reviewedAt: "desc",
                },
              },

              finalAllocationVersion: true,
            },
          },
        },
      },

      finalAllocationVersions: {
        orderBy: {
          versionNumber: "desc",
        },

        include: {
          _count: {
            select: {
              allocations: true,
              publicationEvents: true,
            },
          },

          publicationEvents: {
            orderBy: {
              performedAt: "desc",
            },
          },
        },
      },
    },
  });

  if (!selectionPeriod) {
    throw createError("Selection period not found.", 404);
  }

  const configs = selectionPeriod.departmentConfigs;

  const latestRun = selectionPeriod.allocationRuns[0] ?? null;

  const latestSubmission = latestRun?.submissions[0] ?? null;

  const latestFinalVersion = selectionPeriod.finalAllocationVersions[0] ?? null;

  return {
    selectionPeriod: {
      id: selectionPeriod.id,
      name: selectionPeriod.name,
      type: selectionPeriod.type,
      status: selectionPeriod.status,
      description: selectionPeriod.description,
      maxPreferences: selectionPeriod.maxPreferences,
      maxPreferenceUpdates: selectionPeriod.maxPreferenceUpdates,
      requiredGpaStage: selectionPeriod.requiredGpaStage,
      academicYear: selectionPeriod.academicYear,
    },

    departmentConfiguration: {
      total: configs.length,

      approved: configs.filter((config) => config.status === "APPROVED").length,

      pendingApproval: configs.filter(
        (config) => config.status === "PENDING_APPROVAL",
      ).length,

      rejected: configs.filter((config) => config.status === "REJECTED").length,

      draft: configs.filter((config) => config.status === "DRAFT").length,

      totalProposedCapacity: configs.reduce(
        (sum, config) => sum + config.proposedCapacity,
        0,
      ),

      totalApprovedCapacity: configs.reduce(
        (sum, config) => sum + (config.approvedCapacity ?? 0),
        0,
      ),

      departments: configs,
    },

    scoringConfiguration: selectionPeriod.allocationScoringConfig,

    allocationRuns: selectionPeriod.allocationRuns,

    latestRun,

    latestSubmission,

    latestFinalVersion,

    finalAllocationVersions: selectionPeriod.finalAllocationVersions,
  };
}


export async function getAllocationWorkflowPendingActions() {
  const [
    pendingConfigs,
    openPeriods,
    runningRuns,
    failedRuns,
    pendingSubmissions,
    returnedSubmissions,
    approvedVersions,
    pendingReconsiderations,
    pendingRevisions,
  ] = await Promise.all([
    // Department configurations awaiting approval
    prisma.departmentSelectionConfig.findMany({
      where: {
        status: "PENDING_APPROVAL",
      },

      include: {
        selectionPeriod: {
          select: {
            id: true,
            name: true,
            status: true,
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
    }),

    // Open selection periods
    prisma.selectionPeriod.findMany({
      where: {
        status: "OPEN",
      },

      select: {
        id: true,
        name: true,
        type: true,
      },
    }),

    // Running allocation runs
    prisma.allocationRun.findMany({
      where: {
        status: "RUNNING",
      },

      include: {
        selectionPeriod: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    }),

    // Failed allocation runs
    prisma.allocationRun.findMany({
      where: {
        status: "FAILED",
      },

      include: {
        selectionPeriod: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    }),

    // Pending submissions
    prisma.allocationSubmission.findMany({
      where: {
        status: {
          in: ["SUBMITTED", "UNDER_REVIEW"],
        },
      },

      include: {
        allocationRun: {
          select: {
            id: true,
            runNumber: true,

            selectionPeriod: {
              select: {
                id: true,
                name: true,
              },
            },
          },
        },
      },
    }),

    // Returned submissions awaiting resubmission
    prisma.allocationSubmission.findMany({
      where: {
        status: "RETURNED",
      },

      include: {
        allocationRun: {
          select: {
            id: true,
            runNumber: true,

            selectionPeriod: {
              select: {
                id: true,
                name: true,
              },
            },
          },
        },
      },
    }),

    // Approved versions awaiting publication
    prisma.finalAllocationVersion.findMany({
      where: {
        status: "APPROVED",
      },

      include: {
        selectionPeriod: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    }),

    // Pending reconsideration requests
    prisma.reconsiderationRequest.findMany({
      where: {
        status: {
          in: ["SUBMITTED", "UNDER_REVIEW"],
        },
      },
    }),

    // Reconsideration revisions awaiting review
    prisma.reconsiderationRevision.findMany({
      where: {
        status: "SUBMITTED",
      },
    }),
  ]);

  return {
    summary: {
      pendingDepartmentConfigurations: pendingConfigs.length,
      openSelectionPeriods: openPeriods.length,
      runningAllocationRuns: runningRuns.length,
      failedAllocationRuns: failedRuns.length,
      pendingSubmissionReviews: pendingSubmissions.length,
      returnedSubmissions: returnedSubmissions.length,
      approvedVersionsAwaitingPublication:
        approvedVersions.length,
      pendingReconsiderationRequests:
        pendingReconsiderations.length,
      pendingReconsiderationRevisions:
        pendingRevisions.length,
    },

    actions: {
      pendingConfigs,
      openPeriods,
      runningRuns,
      failedRuns,
      pendingSubmissions,
      returnedSubmissions,
      approvedVersions,
      pendingReconsiderations,
      pendingRevisions,
    },
  };
}


export async function getAllocationWorkflowStatistics(
  selectionPeriodId,
) {
  const selectionPeriod =
    await prisma.selectionPeriod.findUnique({
      where: {
        id: selectionPeriodId,
      },

      select: {
        id: true,
        name: true,

        finalAllocationVersions: {
          where: {
            status: "PUBLISHED",
          },

          orderBy: {
            versionNumber: "desc",
          },

          take: 1,

          include: {
            allocations: {
              include: {
                student: {
                  select: {
                    gender: true,
                    region: {
                      select: {
                        id: true,
                        code: true,
                        name: true,
                        isDevelopingRegion: true,
                      },
                    },

                    disabilityVerifications: {
                      select: {
                        id: true,
                      },
                    },
                  },
                },

                department: {
                  select: {
                    id: true,
                    code: true,
                    name: true,

                    school: {
                      select: {
                        id: true,
                        code: true,
                        name: true,
                      },
                    },
                  },
                },
              },
            },
          },
        },
      },
    });

  if (!selectionPeriod) {
    throw createError("Selection period not found.", 404);
  }

  const publishedVersion =
    selectionPeriod.finalAllocationVersions[0] ?? null;

  if (!publishedVersion) {
    return {
      selectionPeriod: {
        id: selectionPeriod.id,
        name: selectionPeriod.name,
      },

      publishedVersion: null,

      message: "No published allocation is available.",

      statistics: null,
    };
  }

  const allocations = publishedVersion.allocations;

  const allocated = allocations.filter(
    (allocation) => allocation.status === "ALLOCATED",
  );

  const unallocated = allocations.filter(
    (allocation) => allocation.status === "UNALLOCATED",
  );

  const groupBy = (items, keyGetter) => {
    const groups = new Map();

    for (const item of items) {
      const key = keyGetter(item);

      if (!key) continue;

      groups.set(key, (groups.get(key) ?? 0) + 1);
    }

    return Object.fromEntries(groups);
  };

  const byDepartment = {};

  for (const allocation of allocated) {
    const department = allocation.department;

    if (!department) continue;

    if (!byDepartment[department.id]) {
      byDepartment[department.id] = {
        id: department.id,
        code: department.code,
        name: department.name,
        school: department.school,
        allocated: 0,
      };
    }

    byDepartment[department.id].allocated++;
  }

  return {
    selectionPeriod: {
      id: selectionPeriod.id,
      name: selectionPeriod.name,
    },

    publishedVersion: {
      id: publishedVersion.id,
      versionNumber: publishedVersion.versionNumber,
      approvedAt: publishedVersion.approvedAt,
    },

    statistics: {
      totalStudents: allocations.length,

      allocatedStudents: allocated.length,

      unallocatedStudents: unallocated.length,

      allocationRate:
        allocations.length > 0
          ? Number(
              (
                (allocated.length / allocations.length) *
                100
              ).toFixed(2),
            )
          : 0,

      byGender: {
        allocated: groupBy(
          allocated,
          (item) => item.student.gender,
        ),

        unallocated: groupBy(
          unallocated,
          (item) => item.student.gender,
        ),
      },

      byRegion: {
        allocated: groupBy(
          allocated,
          (item) => item.student.region.name,
        ),

        unallocated: groupBy(
          unallocated,
          (item) => item.student.region.name,
        ),
      },

      developingRegionStudents: allocations.filter(
        (item) =>
          item.student.region.isDevelopingRegion,
      ).length,

      studentsWithVerifiedDisability: allocations.filter(
        (item) =>
          item.student.disabilityVerifications.length > 0,
      ).length,

      byDepartment: Object.values(byDepartment),
    },
  };
}