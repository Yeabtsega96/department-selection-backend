import prisma from "../../config/prisma.js";

function createError(message, statusCode = 400) {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
}

async function validateAllocationReadiness(selectionPeriodId, db = prisma) {
  const selectionPeriod = await db.selectionPeriod.findUnique({
    where: { id: selectionPeriodId },
    include: {
      allocationScoringConfig: {
        include: {
          preferenceScores: true,
          additionalRules: true,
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
            },
          },
        },
      },
    },
  });

  if (!selectionPeriod) {
    throw createError("Selection period not found.", 404);
  }

  if (selectionPeriod.status !== "CLOSED") {
    throw createError(
      "The selection period must be CLOSED before allocation can begin.",
      409,
    );
  }
  // Scoring configuration
  const scoringConfig = selectionPeriod.allocationScoringConfig;
  if (!scoringConfig) {
    throw createError(
      "Allocation scoring configuration has not been created.",
      409,
    );
  }

  if (!scoringConfig.preferenceScores.length) {
    throw createError(
      "Preference scoring rules have not been configured.",
      409,
    );
  }

  if (Number(scoringConfig.maxGpaValue) <= 0) {
    throw createError("Maximum GPA value must be greater than zero.", 409);
  }

  const departmentConfigs = selectionPeriod.departmentConfigs;

  if (!departmentConfigs.length) {
    throw createError(
      "No department configurations have been created for this selection period.",
      409,
    );
  }

  const invalidConfigs = departmentConfigs.filter(
    (config) =>
      config.status !== "APPROVED" ||
      config.approvedCapacity === null ||
      !config.department.isActive,
  );

  if (invalidConfigs.length > 0) {
    const departmentNames = invalidConfigs.map(
      (config) => config.department.name,
    );
    throw createError(
      `All department configurations must be approved, have an approved capacity, and belong to active departments. Check: ${departmentNames.join(", ")}.`,
      409,
    );
  }

  return selectionPeriod;
}

/**
 * Create a new allocation run.
 *
 * The run is created with PENDING status.
 * Actual allocation execution happens separately.
 */

export async function createAllocationRun({
  selectionPeriodId,
  algorithmVersion = "1.0.0",
  createdBy,
}) {
  if (!selectionPeriodId || !createdBy) {
    throw createError("Selection period ID and creator ID are required.");
  }

  if (typeof algorithmVersion !== "string" || !algorithmVersion.trim()) {
    throw createError("Algorithm version is required.");
  }

  try {
    return prisma.$transaction(async (tx) => {
      const selectionPeriod = validateAllocationReadiness(
        selectionPeriodId,
        tx,
      );

      //  Generate the next run number.
      const latestRun = await tx.allocationRun.findFirst({
        where: { selectionPeriodId },
        orderBy: {
          runNumber: "desc",
        },
        select: {
          runNumber: true,
        },
      });

      const nextRun = (latestRun?.runNumber || 0) + 1;

      // 3. Create the allocation run.
      const allocationRun = await tx.allocationRun.create({
        data: {
          selectionPeriodId,
          runNumber: nextRun,
          algorithmVersion: algorithmVersion.trim(),
          status: "PENDING",
          createdBy,
        },

        include: {
          selectionPeriod: {
            select: {
              id: true,
              name: true,
              academicYearId: true,
              status: true,
            },
          },
          creator: {
            select: {
              id: true,
              name: true,
            },
          },
        },
      });

      return allocationRun;
    });
  } catch (error) {
    // The unique constraint protects run numbers from duplicates.
    if (error.code === "P2002") {
      throw createError(
        "An allocation run was created concurrently. Please retry.",
        409,
      );
    }
  }
}

// Get an allocation run by ID.
export async function getAllocationRunById(runId) {
  const allocationRun = await prisma.allocationRun.findUnique({
    where: { id: runId },
    include: {
      selectionPeriod: {
        select: {
          id: true,
          name: true,
          academicYearId: true,
          status: true,
        },
      },
      creator: {
        select: {
          id: true,
          name: true,
        },
      },
      _count: {
        select: {
          studentSnapshots: true,
          departmentSnapshots: true,
          candidateEvaluations: true,
          results: true,
          submissions: true,
        },
      },
    },
  });

  if (!allocationRun) {
    throw createError("Allocation run not found.", 404);
  }

  return allocationRun;
}

//Get all allocation runs belonging to a selection period.
export async function getAllocationRunsBySelectionPeriod(selectionPeriodId) {
  const selectionPeriod = await prisma.selectionPeriod.findUnique({
    where: {
      id: selectionPeriodId,
    },
    select: {
      id: true,
    },
  });

  if (!selectionPeriod) {
    throw createError("Selection period not found.", 404);
  }

  return prisma.allocationRun.findMany({
    where: { selectionPeriodId },
    orderBy: {
      runNumber: "desc",
    },
    include: {
      creator: {
        select: {
          id: true,
          name: true,
        },
      },
      _count: {
        select: {
          studentSnapshots: true,
          departmentSnapshots: true,
          candidateEvaluations: true,
          results: true,
          submissions: true,
        },
      },
    },
  });
}

/**
 * Convert a Prisma Decimal or number into hundredths.
 * Example: 3.45 becomes 345.
 */
function toHundredths(value) {
  return Math.round(Number(value) * 100);
}

/**
 * Convert hundredths into a database decimal number.
 */
function fromHundredths(value) {
  return Number((value / 100).toFixed(2));
}



/**
 * Get enabled additional scoring rules.
 */
function getEnabledRules(additionalRules) {
  return additionalRules.filter((rule) => rule.isEnabled);
}

/**
 * Find the scoring rule for a category.
 */
function getRulePoints(rules, category) {
  const rule = rules.find(
    (item) => item.category === category && item.isEnabled,
  );

  return rule ? Number(rule.points) : 0;
}

export async function loadAllocationInputData(allocationRunId, db = prisma) {
  if (!allocationRunId) {
    throw createError("Allocation run ID is required.");
  }

  const allocationRun = await db.allocationRun.findUnique({
    where: {
      id: allocationRunId,
    },
    include: {
      selectionPeriod: {
        include: {
          allocationScoringConfig: {
            include: {
              preferenceScores: true,
              additionalRules: true,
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
                },
              },
            },
          },
        },
      },
    },
  });

  if (!allocationRun) {
    throw createError("Allocation run not found.", 404);
  }

  if (!["PENDING", "RUNNING"].includes(allocationRun.status)) {
    throw createError(
      "Only pending or running allocation runs can load input data.",
      409,
    );
  }

  const selectionPeriod = allocationRun.selectionPeriod;
  if (selectionPeriod.status !== "CLOSED") {
    throw createError(
      "The selection period must be CLOSED before allocation.",
      409,
    );
  }

  const scoringConfig = allocationRun.allocationScoringConfig;
  if (!scoringConfig) {
    throw createError("Allocation scoring configuration not found.", 404);
  }

  const departmentConfigs = allocationRun.departmentConfigs;

  if (!departmentConfigs.length) {
    throw createError("No department configurations found.", 404);
  }

  const invalidConfigs = departmentConfigs.filter(
    (config) =>
      config.status !== "APPROVED" ||
      config.approvedCapacity === null ||
      !config.department.isActive,
  );

  if (invalidConfigs.length) {
    throw createError(`
      Invalid department configurations: ${invalidConfigs
        .map((config) => config.department.name)
        .join(", ")}.`);
  }

  const preferences = await db.studentPreference.findMany({
    where: {
      selectionPeriodId: selectionPeriod.id,
    },
    orderBy: [{ studentId: "asc" }, { preferenceRank: "asc" }],
    include: {
      department: {
        select: {
          id: true,
          code: true,
          name: true,
          isActive: true,
        },
      },
    },
  });

  if (!preferences.length) {
    throw createError(
      "No student preferences have been submitted for this selection period.",
      409,
    );
  }

  const studentIds = [
    ...new set(preferences.map((preference) => preference.studentId)),
  ];

  const departmentIds = new set(
    departmentConfigs.map((config) => config.departmentId),
  );

  const invalidPreferences = preferences.filter(
    (preference) =>
      !departmentIds.has(preference.departmentId) ||
      !preference.department.isActive,
  );

  if (invalidPreferences.length) {
    throw createError(
      "Some student preferences refer to inactive departments or departments not configured for this selection period.",
      409,
    );
  }

  const students = await db.studentProfile.findMany({
    where: {
      id: { in: studentIds },
    },
    include: {
      region: {
        select: {
          id: true,
          code: true,
          name: true,
          isDevelopingRegion: true,
        },
      },
    },
  });

  const academicRecords = await db.academicRecords.findMany({
    where: {
      studentId: { in: studentIds },
      academicYearId: selectionPeriod.academicYearId,
      semester: {
        in: ["FIRST_SEMESTER", "SECOND_SEMESTER"],
      },
    },
    orderBy: {
      semester: "asc",
    },
  });

  const qualifications = await db.studentQualification.findMany({
    where: {
      studentId: { in: studentIds },
    },
    orderBy: {
      createdAt: "asc",
    },
  });

  const disabilityVerifications = await db.disabilityVerifications.findMany({
    where: {
      studentId: { in: studentIds },
    },
    orderBy: {
      verifiedAt: "asc",
    },
  });

  return {
    allocationRun,
    selectionPeriod,
    scoringConfig,
    departmentConfigs,
    students,
    academicRecords,
    preferences,
    qualifications,
    disabilityVerifications,
  };
}

function toCents(value) {
  return Math.round(Number(value) * 100);
}

function fromCents(value) {
  return Number((value / 100).toFixed(2));
}

function formatCents(value) {
  return (value / 100).toFixed(2);
}

function getEnabledRulePoints(rules, category) {
  const rule = rules.find(
    (item) => item.category === category && item.isEnabled,
  );

  return rule ? toCents(rule.points) : 0;
}

function calculateAverageGPA(firstGPA, secondGPA) {
  const first = toCents(firstGPA);
  const second = toCents(secondGPA);

  return Math.round((first + second) / 2);
}

function calculateGpaScore(averageGpaCents, maxGpaValue, gpaWeight) {
  const maxGpaCents = toCents(maxGpaValue);
  const gpaWeightCents = toCents(gpaWeight);

  if (maxGpaCents <= 0) {
    throw createError("Maximum GPA must be greater than zero.");
  }

  return Math.round((averageGpaCents * gpaWeightCents) / maxGpaCents);
}

export async function calculateStudentScores(inputData) {
  const {
    allocationRun,
    scoringConfig,
    students,
    academicRecords,
    preferences,
    qualifications,
    disabilityVerifications,
  } = inputData;

  const rules = scoringConfig.additionalRules.filter((rule) => rule.isEnabled);

  const maxGpaValue = scoringConfig.maxGpaValue;
  const gpaWeight = scoringConfig.gpaWeight;

  // Group GPA records by student and semester.
  const gpaMap = new Map();
  for (const record of academicRecords) {
    if (!gpaMap.has(record.studentId)) {
      gpaMap.set(record.studentId, {});
    }
    gpaMap.get(record.studentId)[record.semester] = record.semesterGPA;
  }

  // Group preferences by student
  const preferenceMap = new Map();
  for (const preference of preferences) {
    if (!preferenceMap.has(preference.studentId)) {
      preferenceMap.set(preference.studentId, {});
    }
    preferenceMap.get(preference.studentId).push({
      departmentId: preference.departmentId,
      departmentCode: preference.department.code,
      departmentName: preference.department.name,
      preferenceRank: preference.preferenceRank,
      submittedAt: preference.submittedAt,
      lateRequestId: preference.lateRequestId,
    });
  }

  // Group qualifications by student.
  const qualificationMap = new Map();
  for (const qualification of qualifications) {
    if (!qualificationMap.has(qualification.studentId)) {
      qualificationMap.set(qualification.studentId, []);
    }

    qualificationMap.get(qualification.studentId).push(qualification);
  }

  // Group disability verifications by student.
  const disabilityMap = new Map();
  for (const verification of disabilityVerifications) {
    if (!disabilityMap.has(verification.studentId)) {
      disabilityMap.set(verification.studentId, []);
    }

    disabilityMap.get(verification.studentId).push(verification);
  }

  const studentScores = [];
  const studentSnapshots = [];
  const missingGpaStudents = [];
  const inactiveStudents = [];

  for (const student of students) {
    if (student.studentStatus !== "ACTIVE") {
      inactiveStudents.push({
        studentId: student.id,
        universityStudentId: student.universityStudentId,
        status: student.studentStatus,
        reason: "STUDENT_NOT_ACTIVE",
      });

      continue;
    }

    const gpaRecords = gpaMap.get(student.id) || {};

    const firstGPA = gpaRecords.FIRST_SEMESTER;
    const secondGPA = gpaRecords.SECOND_SEMESTER;

    // Both semester GPAs are required.
    if (firstGPA === undefined || secondGPA === undefined) {
      const missingSemesters = [];

      if (firstGPA === undefined) {
        missingSemesters.push("FIRST_SEMESTER");
      }

      if (secondGPA === undefined) {
        missingSemesters.push("SECOND_SEMESTER");
      }
      missingGpaStudents.push({
        studentId: student.id,
        universityStudentId: student.universityStudentId,
        missingSemesters,
        reason: "INCOMPLETE_GPA_RECORDS",
      });

      continue;
    }

    const averageGpaCents = calculateAverageGPA(firstGPA, secondGPA);

    const gpaScoreCents = calculateGpaScore(
      averageGpaCents,
      maxGpaValue,
      gpaWeight,
    );
    const studentQualifications = qualificationMap.get(student.id) || [];

    const verifiedQualifications = studentQualifications.filter(
      (qualification) => qualification.verificationStatus === "VERIFIED",
    );

    const studentDisabilityVerifications = disabilityMap.get(student.id) || [];

    const hasVerifiedDisability = studentDisabilityVerifications.length > 0;

    const isFemale = student.gender === "FEMALE";

    const isFromDevelopingRegion = student.region.isDevelopingRegion;

    // Apply each configured category at most once per student.
    const femalePointsCents = isFemale
      ? getEnabledRulePoints(rules, "FEMALE_AFFIRMATIVE_ACTION")
      : 0;

    const regionPointsCents = isFromDevelopingRegion
      ? getEnabledRulePoints(rules, "DEVELOPING_REGION")
      : 0;

    const disabilityPointsCents = hasVerifiedDisability
      ? getEnabledRulePoints(rules, "DISABILITY")
      : 0;

    const qualificationPointsCents =
      verifiedQualifications.length > 0
        ? getEnabledRulePoints(rules, "ADDITIONAL_QUALIFICATION")
        : 0;

    // OTHER is intentionally not applied because no qualifying
    // condition has been defined for that category.
    const additionalPointsCents =
      femalePointsCents +
      regionPointsCents +
      disabilityPointsCents +
      qualificationPointsCents;

    // Preference points are department-specific and are not
    // included in this student-level score.
    const totalScoreCents = gpaScoreCents + additionalPointsCents;

    const studentPreferences = preferenceMap.get(student.id) || [];

    const studentScore = {
      studentId: student.id,
      universityStudentId: student.universityStudentId,

      gender: student.gender,
      regionId: student.regionId,
      region: student.region,

      firstSemesterGPA: Number(firstGPA),
      secondSemesterGPA: Number(secondGPA),
      semesterGPA: fromCents(averageGpaCents),

      gpaScore: fromCents(gpaScoreCents),

      femalePoints: fromCents(femalePointsCents),
      regionPoints: fromCents(regionPointsCents),
      disabilityPoints: fromCents(disabilityPointsCents),
      qualificationPoints: fromCents(qualificationPointsCents),

      additionalPoints: fromCents(additionalPointsCents),
      totalScore: fromCents(totalScoreCents),

      preferences: studentPreferences,
      verifiedQualifications,
      disabilityVerifications: studentDisabilityVerifications,
    };

    studentScores.push(studentScore);

    studentSnapshots.push({
      allocationRunId: allocationRun.id,
      studentId: student.id,

      semesterGPA: formatCents(averageGpaCents),
      gpaScore: formatCents(gpaScoreCents),

      regionPoints: formatCents(regionPointsCents),
      femalePoints: formatCents(femalePointsCents),
      disabilityPoints: formatCents(disabilityPointsCents),

      totalScore: formatCents(totalScoreCents),

      gender: student.gender,
      regionId: student.regionId,

      preferencesSnapshot: studentPreferences.map((preference) => ({
        ...preference,
      })),

      qualificationsSnapshot: studentQualificationsSnapshot(
        studentQualifications,
      ),

      considerationsSnapshot: {
        femaleAffirmativeAction: {
          applicable: isFemale,
          pointsAwarded: formatCents(femalePointsCents),
        },

        developingRegion: {
          applicable: isFromDevelopingRegion,
          regionCode: student.region.code,
          pointsAwarded: formatCents(regionPointsCents),
        },

        disability: {
          verified: hasVerifiedDisability,
          verificationCount: studentDisabilityVerifications.length,
          pointsAwarded: formatCents(disabilityPointsCents),
        },

        additionalQualification: {
          hasVerifiedQualification: verifiedQualifications.length > 0,
          verifiedCount: verifiedQualifications.length,
          pointsAwarded: formatCents(qualificationPointsCents),
        },

        other: {
          applied: false,
          pointsAwarded: "0.00",
          reason: "NO_QUALIFYING_CONDITION_DEFINED",
        },
      },
    });
  }

  return {
    studentScores,
    studentSnapshots,
    missingGpaStudents,
    inactiveStudents,

    summary: {
      totalApplicants: students.length,
      scoredStudents: studentScores.length,
      missingGpaCount: missingGpaStudents.length,
      inactiveStudentCount: inactiveStudents.length,
    },
  };
}

function studentQualificationsSnapshot(qualifications) {
  return qualifications.map((qualification) => ({
    id: qualification.id,
    qualificationType: qualification.qualificationType,
    title: qualification.title,
    fieldOfStudy: qualification.fieldOfStudy,
    institution: qualification.institution,
    completionYear: qualification.completionYear,
    verificationStatus: qualification.verificationStatus,
    verifiedBy: qualification.verifiedBy,
    verifiedAt: qualification.verifiedAt?.toISOString() ?? null,
  }));
}