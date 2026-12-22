import prisma from "../../config/prisma.js";
import { createAuditLog } from "../../services/audit-log.service.js";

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

  // Only active departments participate in allocation
  const activeDepartmentConfigs = departmentConfigs.filter(
    (config) => config.department.isActive,
  );

  if (!activeDepartmentConfigs.length) {
    throw createError(
      "No active department configurations exist for this selection period.",
      409,
    );
  }

  const invalidConfigs = activeDepartmentConfigs.filter(
    (config) =>
      config.status !== "APPROVED" || config.approvedCapacity === null,
  );

  if (invalidConfigs.length > 0) {
    const departmentNames = invalidConfigs.map(
      (config) => config.department.name,
    );

    throw createError(
      `All active department configurations must be approved and have an approved capacity. Check: ${departmentNames.join(", ")}.`,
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

export async function createAllocationRun(
  { selectionPeriodId, algorithmVersion = "1.0.0" },
  createdBy,
  ipAddress = null,
) {
  if (!selectionPeriodId || !createdBy) {
    throw createError("Selection period ID and creator ID are required.");
  }

  if (typeof algorithmVersion !== "string" || !algorithmVersion.trim()) {
    throw createError("Algorithm version is required.");
  }

  try {
    return prisma.$transaction(async (tx) => {
      await validateAllocationReadiness(selectionPeriodId, tx);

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

      await createAuditLog(
        {
          actorId: createdBy,
          action: "ALLOCATION_RUN_CREATED",
          entityType: "AllocationRun",
          entityId: allocationRun.id,
          newData: {
            selectionPeriodId: allocationRun.selectionPeriodId,
            runNumber: allocationRun.runNumber,
            algorithmVersion: allocationRun.algorithmVersion,
            status: allocationRun.status,
          },
          reason: "Allocation run created.",
          ipAddress,
        },
        tx,
      );

      return allocationRun;
    });
  } catch (error) {
    if (error.code === "P2002") {
      throw createError(
        "An allocation run was created concurrently. Please retry.",
        409,
      );
    }

    throw error;
  }
}

export async function getAllAllocationRuns() {
  return prisma.allocationRun.findMany({
    orderBy: {
      createdAt: "desc",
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
      _count: {
        select: {
          studentSnapshots: true,
          departmentSnapshots: true,
          candidateEvaluations: true,
          results: true,
        },
      },
    },
  });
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

  // Scoring config is nested inside selectionPeriod
  const scoringConfig = selectionPeriod.allocationScoringConfig;

  if (!scoringConfig) {
    throw createError("Allocation scoring configuration not found.", 404);
  }

  // Ignore inactive department configs
  const departmentConfigs = selectionPeriod.departmentConfigs.filter(
    (config) => config.department.isActive,
  );

  if (!departmentConfigs.length) {
    throw createError(
      "No active department configurations found for this selection period.",
      409,
    );
  }

  const invalidConfigs = departmentConfigs.filter(
    (config) =>
      config.status !== "APPROVED" || config.approvedCapacity === null,
  );

  if (invalidConfigs.length) {
    throw createError(
      `Invalid active department configurations: ${invalidConfigs
        .map((config) => config.department.name)
        .join(", ")}.`,
      409,
    );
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
    ...new Set(preferences.map((preference) => preference.studentId)),
  ];

  const departmentIds = new Set(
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

  const academicRecords = await db.studentAcademicRecord.findMany({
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

  const disabilityVerifications =
    await db.studentDisabilityVerification.findMany({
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
      preferenceMap.set(preference.studentId, []);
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

export function buildAllocationCandidates(inputData, scoringResult) {
  if (!inputData || !scoringResult) {
    throw createError(
      "Allocation input data and scoring results are required.",
    );
  }

  const { scoringConfig } = inputData;
  const { studentScores } = scoringResult;

  const preferenceWeightCents = toCents(scoringConfig.preferenceWeight);

  // Create a lookup for preference scores by rank.
  const preferenceScoreMap = new Map(
    scoringConfig.preferenceScores.map((rule) => [
      rule.preferenceRank,
      toCents(rule.points),
    ]),
  );

  const candidates = [];
  const missingPreferenceRules = [];

  for (const student of studentScores) {
    for (const preference of student.preferences) {
      const preferencePointsCents = preferenceScoreMap.get(
        preference.preferenceRank,
      );

      // Every preference rank must have a configured scoring rule.
      if (preferencePointsCents === undefined) {
        missingPreferenceRules.push({
          universityStudentId: student.universityStudentId,
          preferenceRank: preference.preferenceRank,
          departmentId: preference.departmentId,
        });

        continue;
      }

      // Preference contribution = preference points × preference weight.
      const weightedPreferencePointsCents = Math.round(
        (preferencePointsCents * preferenceWeightCents) / 10000,
      );

      const gpaScoreCents = toCents(student.gpaScore);
      const additionalPointsCents = toCents(student.additionalPoints);

      const totalScoreCents =
        gpaScoreCents + additionalPointsCents + weightedPreferencePointsCents;

      candidates.push({
        allocationRunId: inputData.allocationRun.id,
        studentId: student.studentId,
        departmentId: preference.departmentId,

        preferenceRank: preference.preferenceRank,

        gpaScore: formatCents(gpaScoreCents),
        additionalPoints: formatCents(additionalPointsCents),
        totalScore: formatCents(totalScoreCents),

        rankingPosition: null,

        // Initial evaluation; actual allocation rounds are assigned later.
        allocationRound: 0,

        evaluationStatus: "PENDING",
      });
    }
  }

  if (missingPreferenceRules.length > 0) {
    throw createError(
      `Missing preference scoring rules for ${missingPreferenceRules.length} student preference(s). Configure all preference ranks before continuing.`,
      409,
    );
  }

  return {
    candidates,
    summary: {
      totalStudentsScored: studentScores.length,
      totalCandidates: candidates.length,
      preferenceRanksUsed: [
        ...new Set(candidates.map((candidate) => candidate.preferenceRank)),
      ].sort((a, b) => a - b),
    },
  };
}

function compareCandidates(a, b) {
  // 1. Higher total score first.
  const scoreDifference = toCents(b.totalScore) - toCents(a.totalScore);

  if (scoreDifference !== 0) return scoreDifference;

  // 2. Higher GPA score first.
  const gpaDifference = toCents(b.gpaScore) - toCents(a.gpaScore);

  if (gpaDifference !== 0) return gpaDifference;

  // 3. Higher additional points first.
  const additionalDifference =
    toCents(b.additionalPoints) - toCents(a.additionalPoints);

  if (additionalDifference !== 0) return additionalDifference;

  // 4. Better preference rank first.
  const preferenceDifference = a.preferenceRank - b.preferenceRank;

  if (preferenceDifference !== 0) return preferenceDifference;

  // 5. Stable tie-breaker.
  return a.studentId.localeCompare(b.studentId);
}

function selectDepartmentCandidates(
  candidates,
  capacity,
  reservedFemaleSeats,
  genderByStudentId,
) {
  if (capacity <= 0) return [];

  const sorted = [...candidates].sort(compareCandidates);

  // First fill reserved seats with the highest-ranked female candidates.
  const femaleCandidates = sorted.filter(
    (candidate) => genderByStudentId.get(candidate.studentId) === "FEMALE",
  );

  const reservedFemale = femaleCandidates.slice(0, reservedFemaleSeats);

  const reservedStudentIds = new Set(
    reservedFemale.map((candidate) => candidate.studentId),
  );

  // Release unused reserved seats to general competition.
  const remainingSeats = capacity - reservedFemale.length;

  const remainingCandidates = sorted.filter(
    (candidate) => !reservedStudentIds.has(candidate.studentId),
  );

  const generalCandidates = remainingCandidates.slice(0, remainingSeats);

  return [...reservedFemale, ...generalCandidates];
}

export function runAllocationAlgorithm({
  allocationRunId,
  candidates,
  departmentSnapshots,
  studentScores,
}) {
  if (!allocationRunId) {
    throw createError("Allocation run ID is required.");
  }

  if (
    !Array.isArray(candidates) ||
    !Array.isArray(departmentSnapshots) ||
    !Array.isArray(studentScores)
  ) {
    throw createError("Invalid allocation algorithm input.");
  }

  // A stable key for a student-department candidate.
  const getCandidateKey = (candidate) =>
    `${candidate.studentId}::${candidate.departmentId}`;

  // 1. Validate and prepare departments.
  const departmentMap = new Map();

  for (const department of departmentSnapshots) {
    const capacity = Number(department.approvedCapacity);
    const quota = Number(department.femaleQuotaPercentage);

    if (!Number.isInteger(capacity) || capacity < 0) {
      throw createError(
        `Invalid approved capacity for department ${department.departmentId}.`,
      );
    }

    if (!Number.isFinite(quota) || quota < 0 || quota > 100) {
      throw createError(
        `Invalid female quota percentage for department ${department.departmentId}.`,
      );
    }

    if (departmentMap.has(department.departmentId)) {
      throw createError(
        `Duplicate department configuration: ${department.departmentId}.`,
      );
    }

    departmentMap.set(department.departmentId, {
      ...department,
      approvedCapacity: capacity,
      reservedFemaleSeats: Math.floor((capacity * quota) / 100),
    });
  }

  // 2. Build gender lookup.
  const genderByStudentId = new Map();

  for (const student of studentScores) {
    if (genderByStudentId.has(student.studentId)) {
      throw createError(
        `Duplicate student score record: ${student.studentId}.`,
      );
    }

    genderByStudentId.set(student.studentId, student.gender);
  }

  // 3. Group preferences by student.
  const preferencesByStudent = new Map();
  const candidateKeys = new Set();

  for (const candidate of candidates) {
    if (!departmentMap.has(candidate.departmentId)) {
      throw createError(
        `Department ${candidate.departmentId} is not part of this allocation run.`,
      );
    }

    if (!genderByStudentId.has(candidate.studentId)) {
      throw createError(
        `Student ${candidate.studentId} is missing from student scores.`,
      );
    }

    if (
      !Number.isInteger(candidate.preferenceRank) ||
      candidate.preferenceRank < 1
    ) {
      throw createError(
        `Invalid preference rank for student ${candidate.studentId}.`,
      );
    }

    const key = getCandidateKey(candidate);

    if (candidateKeys.has(key)) {
      throw createError(
        `Duplicate department preference for student ${candidate.studentId}.`,
      );
    }

    candidateKeys.add(key);

    if (!preferencesByStudent.has(candidate.studentId)) {
      preferencesByStudent.set(candidate.studentId, []);
    }

    preferencesByStudent.get(candidate.studentId).push(candidate);
  }

  // Sort each student's preferences.
  for (const preferences of preferencesByStudent.values()) {
    preferences.sort((a, b) => a.preferenceRank - b.preferenceRank);

    const ranks = preferences.map((item) => item.preferenceRank);

    if (new Set(ranks).size !== ranks.length) {
      throw createError("A student has duplicate preference ranks.");
    }
  }

  // Ensure every student with preferences has a score record.
  for (const studentId of preferencesByStudent.keys()) {
    if (!genderByStudentId.has(studentId)) {
      throw createError(`Student ${studentId} is missing from student scores.`);
    }
  }

  // 4. Calculate ranking position within each department.
  // This ranking includes everyone who selected the department,
  // even if they never reach it during preference processing.
  const departmentCandidates = new Map(
    [...departmentMap.keys()].map((id) => [id, []]),
  );

  for (const candidate of candidates) {
    departmentCandidates.get(candidate.departmentId).push(candidate);
  }

  const rankingPositions = new Map();

  for (const [departmentId, departmentList] of departmentCandidates) {
    departmentList.sort(compareCandidates);

    departmentList.forEach((candidate, index) => {
      rankingPositions.set(getCandidateKey(candidate), index + 1);
    });
  }

  // 5. Initialize deferred acceptance.
  const heldByDepartment = new Map(
    [...departmentMap.keys()].map((id) => [id, []]),
  );

  // Student -> currently accepted candidate.
  const heldByStudent = new Map();

  // Student -> index of their next preference.
  const nextPreferenceIndex = new Map(
    [...preferencesByStudent.keys()].map((id) => [id, 0]),
  );

  // Track candidates who actually proposed.
  const proposedCandidateKeys = new Set();

  // Each student initially enters the queue once.
  const queue = [...preferencesByStudent.keys()].sort();

  let queueIndex = 0;

  while (queueIndex < queue.length) {
    const studentId = queue[queueIndex++];

    const preferences = preferencesByStudent.get(studentId);
    const preferenceIndex = nextPreferenceIndex.get(studentId);

    // No more preferences available.
    if (preferenceIndex >= preferences.length) {
      continue;
    }

    // 6. Student proposes to their next preferred department.
    const candidate = preferences[preferenceIndex];

    nextPreferenceIndex.set(studentId, preferenceIndex + 1);

    const candidateKey = getCandidateKey(candidate);

    proposedCandidateKeys.add(candidateKey);

    const department = departmentMap.get(candidate.departmentId);

    const currentHolders = heldByDepartment.get(candidate.departmentId);

    // Current holders compete with the new candidate.
    const pool = [...currentHolders, candidate];

    const selected = selectDepartmentCandidates(
      pool,
      department.approvedCapacity,
      department.reservedFemaleSeats,
      genderByStudentId,
    );

    const selectedStudentIds = new Set(selected.map((item) => item.studentId));

    // Update department's held candidates.
    heldByDepartment.set(candidate.departmentId, selected);

    // Update student assignments and requeue rejected candidates.
    for (const item of pool) {
      if (selectedStudentIds.has(item.studentId)) {
        heldByStudent.set(item.studentId, item);
      } else {
        const currentAssignment = heldByStudent.get(item.studentId);

        if (currentAssignment?.departmentId === item.departmentId) {
          heldByStudent.delete(item.studentId);
        }

        // This student has already used this preference.
        // They can now try their next preference.
        queue.push(item.studentId);
      }
    }
  }

  // 7. Classify candidate evaluations.
  const candidateEvaluations = candidates.map((candidate) => {
    const department = departmentMap.get(candidate.departmentId);

    const candidateKey = getCandidateKey(candidate);

    const selectedCandidate = heldByStudent.get(candidate.studentId);

    const isSelected =
      selectedCandidate?.departmentId === candidate.departmentId;

    let evaluationStatus = "NOT_SELECTED";

    if (isSelected) {
      evaluationStatus = "SELECTED";
    } else if (proposedCandidateKeys.has(candidateKey)) {
      const applicants = departmentCandidates
        .get(candidate.departmentId)
        .filter((item) => proposedCandidateKeys.has(getCandidateKey(item)));

      const quotaSelected = selectDepartmentCandidates(
        applicants,
        department.approvedCapacity,
        department.reservedFemaleSeats,
        genderByStudentId,
      );

      // Hypothetical selection without female reserved seats.
      const generalSelected = selectDepartmentCandidates(
        applicants,
        department.approvedCapacity,
        0,
        genderByStudentId,
      );

      const quotaSelectedIds = new Set(
        quotaSelected.map((item) => item.studentId),
      );

      const generalSelectedIds = new Set(
        generalSelected.map((item) => item.studentId),
      );

      const wasExcludedByQuota =
        generalSelectedIds.has(candidate.studentId) &&
        !quotaSelectedIds.has(candidate.studentId);

      if (wasExcludedByQuota) {
        evaluationStatus = "QUOTA_RESTRICTED";
      } else if (
        heldByDepartment.get(candidate.departmentId).length >=
        department.approvedCapacity
      ) {
        evaluationStatus = "CAPACITY_FULL";
      }
    }

    return {
      ...candidate,

      rankingPosition: rankingPositions.get(candidateKey) ?? null,

      // allocationRound represents the preference rank reached.
      // 0 means this candidate was never proposed to.
      allocationRound: proposedCandidateKeys.has(candidateKey)
        ? candidate.preferenceRank
        : 0,

      evaluationStatus,
    };
  });

  // 8. Create exactly one result for every scored student.
  const allocationResults = studentScores.map((student) => {
    const selectedCandidate = heldByStudent.get(student.studentId);

    if (selectedCandidate) {
      return {
        allocationRunId,
        studentId: student.studentId,
        departmentId: selectedCandidate.departmentId,
        preferenceRank: selectedCandidate.preferenceRank,
        totalScore: selectedCandidate.totalScore,
        status: "ALLOCATED",
        allocationMethod: "PREFERENCE",
        reason: `Allocated to preference rank ${selectedCandidate.preferenceRank}.`,
      };
    }

    return {
      allocationRunId,
      studentId: student.studentId,
      departmentId: null,
      preferenceRank: null,
      totalScore: formatCents(toCents(student.totalScore)),
      status: "UNALLOCATED",
      allocationMethod: "PREFERENCE",
      reason: "No preferred department could accommodate this student.",
    };
  });

  // 9. Final integrity checks.
  const allocatedStudentIds = allocationResults
    .filter((item) => item.status === "ALLOCATED")
    .map((item) => item.studentId);

  if (new Set(allocatedStudentIds).size !== allocatedStudentIds.length) {
    throw createError(
      "A student was assigned to more than one department.",
      500,
    );
  }

  for (const [departmentId, selected] of heldByDepartment) {
    const department = departmentMap.get(departmentId);

    if (selected.length > department.approvedCapacity) {
      throw createError(
        `Department ${departmentId} exceeded its approved capacity.`,
        500,
      );
    }
  }

  const allocatedStudents = allocationResults.filter(
    (item) => item.status === "ALLOCATED",
  ).length;

  return {
    candidateEvaluations,
    allocationResults,

    summary: {
      totalStudents: studentScores.length,
      totalCandidates: candidates.length,
      allocatedStudents,
      unallocatedStudents: studentScores.length - allocatedStudents,
      totalDepartments: departmentMap.size,
      totalCapacity: [...departmentMap.values()].reduce(
        (sum, department) => sum + department.approvedCapacity,
        0,
      ),
    },
  };
}

export async function executeAllocationRun(
  allocationRunId,
  executedBy,
  ipAddress = null,
) {
  if (!allocationRunId || !executedBy) {
    throw createError("Allocation run ID and executor ID are required.");
  }

  // Only mark the run FAILED if this request claimed it.
  let executionClaimed = false;

  try {
    return await prisma.$transaction(
      async (tx) => {
        // 1. Claim the allocation run.
        const claimedRun = await tx.allocationRun.updateMany({
          where: {
            id: allocationRunId,
            status: "PENDING",
          },
          data: {
            status: "RUNNING",
            startedAt: new Date(),
            failureReason: null,
          },
        });

        if (claimedRun.count !== 1) {
          throw createError(
            "Allocation run not found, already started, or no longer available.",
            409,
          );
        }

        executionClaimed = true;

        // 2. Load all required input data.
        const inputData = await loadAllocationInputData(allocationRunId, tx);

        // 3. Calculate student scores.
        const scoringResult = await calculateStudentScores(inputData);

        // 4. Build student-department candidates.
        const candidateResult = buildAllocationCandidates(
          inputData,
          scoringResult,
        );

        // 5. Prepare department snapshots.
        const departmentSnapshots = inputData.departmentConfigs.map(
          (config) => ({
            allocationRunId,
            departmentId: config.departmentId,
            proposedCapacity: config.proposedCapacity,
            approvedCapacity: config.approvedCapacity,
            femaleQuotaPercentage: String(config.femaleQuotaPercentage),
            eligibilitySnapshot: {
              evaluationStatus: "NOT_IMPLEMENTED",
              requirements: config.eligibilityRequirements ?? null,
            },
          }),
        );

        // 6. Prepare scoring rules snapshot.
        const rulesSnapshot = {
          algorithmVersion: inputData.allocationRun.algorithmVersion,

          selectionPeriod: {
            id: inputData.selectionPeriod.id,
            name: inputData.selectionPeriod.name,
            academicYearId: inputData.selectionPeriod.academicYearId,
            maxPreferences: inputData.selectionPeriod.maxPreferences,
          },

          scoringConfiguration: {
            gpaWeight: String(inputData.scoringConfig.gpaWeight),
            preferenceWeight: String(inputData.scoringConfig.preferenceWeight),
            maxGpaValue: String(inputData.scoringConfig.maxGpaValue),

            preferenceScores: inputData.scoringConfig.preferenceScores.map(
              (rule) => ({
                preferenceRank: rule.preferenceRank,
                points: String(rule.points),
              }),
            ),

            additionalRules: inputData.scoringConfig.additionalRules.map(
              (rule) => ({
                category: rule.category,
                points: String(rule.points),
                isEnabled: rule.isEnabled,
                description: rule.description,
              }),
            ),
          },

          gpaCalculation: {
            method: "AVERAGE_OF_FIRST_AND_SECOND_SEMESTER",
            formula: "(firstSemesterGPA + secondSemesterGPA) / 2",
          },

          femaleQuota: {
            roundingMethod: "FLOOR",
            policy:
              "RESERVED_SEATS_WITH_UNUSED_SEATS_RELEASED_TO_GENERAL_COMPETITION",
          },

          capturedAt: new Date().toISOString(),
        };

        // 7. Prepare JSON-safe student snapshots.
        const toJsonSafe = (value) => JSON.parse(JSON.stringify(value));

        const studentSnapshots = scoringResult.studentSnapshots.map(
          (snapshot) => ({
            ...snapshot,

            preferencesSnapshot: toJsonSafe(snapshot.preferencesSnapshot),

            qualificationsSnapshot: toJsonSafe(snapshot.qualificationsSnapshot),

            considerationsSnapshot: toJsonSafe(snapshot.considerationsSnapshot),
          }),
        );

        // 8. Execute the allocation algorithm.
        const allocationResult = runAllocationAlgorithm({
          allocationRunId,
          candidates: candidateResult.candidates,
          departmentSnapshots,
          studentScores: scoringResult.studentScores,
        });

        // 9. Persist candidate evaluations.
        // Keep only fields defined in AllocationCandidateEvaluation.
        const candidateEvaluations = allocationResult.candidateEvaluations.map(
          (candidate) => ({
            allocationRunId,
            studentId: candidate.studentId,
            departmentId: candidate.departmentId,
            preferenceRank: candidate.preferenceRank,
            gpaScore: candidate.gpaScore,
            additionalPoints: candidate.additionalPoints,
            totalScore: candidate.totalScore,
            rankingPosition: candidate.rankingPosition,
            allocationRound: candidate.allocationRound,
            evaluationStatus: candidate.evaluationStatus,
          }),
        );

        // 10. Persist allocation results.
        const allocationResults = allocationResult.allocationResults.map(
          (result) => ({
            ...result,
            allocationRunId,
          }),
        );

        // 11. Save student snapshots.
        if (studentSnapshots.length > 0) {
          await tx.allocationRunStudentSnapshot.createMany({
            data: studentSnapshots,
          });
        }

        // 12. Save department snapshots.
        if (departmentSnapshots.length > 0) {
          await tx.allocationRunDepartmentSnapshot.createMany({
            data: departmentSnapshots,
          });
        }

        // 13. Save candidate evaluations.
        if (candidateEvaluations.length > 0) {
          await tx.allocationCandidateEvaluation.createMany({
            data: candidateEvaluations,
          });
        }

        // 14. Save allocation results.
        if (allocationResults.length > 0) {
          await tx.allocationResult.createMany({
            data: allocationResults,
          });
        }

        // 15. Complete the allocation run.
        const completedRun = await tx.allocationRun.update({
          where: {
            id: allocationRunId,
          },

          data: {
            status: "COMPLETED",
            completedAt: new Date(),
            failureReason: null,
            rulesSnapshot: toJsonSafe(rulesSnapshot),
          },
        });

        await createAuditLog(
          {
            actorId: executedBy,
            action: "ALLOCATION_RUN_COMPLETED",
            entityType: "AllocationRun",
            entityId: allocationRunId,
            oldData: {
              status: "RUNNING",
            },
            newData: {
              status: "COMPLETED",
              completedAt: completedRun.completedAt,
              summary: {
                totalStudents: inputData.students.length,
                allocatedStudents: allocationResult.summary.allocatedStudents,
                unallocatedStudents:
                  allocationResult.summary.unallocatedStudents,
                totalDepartments: allocationResult.summary.totalDepartments,
              },
            },
            reason: "Allocation run executed successfully.",
            ipAddress,
          },
          tx,
        );

        return {
          allocationRun: completedRun,

          summary: {
            totalStudentsLoaded: inputData.students.length,

            studentsScored: scoringResult.studentScores.length,

            missingGpaStudents: scoringResult.missingGpaStudents.length,

            inactiveStudents: scoringResult.inactiveStudents.length,

            totalCandidates: candidateResult.candidates.length,

            candidateEvaluationsCreated: candidateEvaluations.length,

            studentSnapshotsCreated: studentSnapshots.length,

            departmentSnapshotsCreated: departmentSnapshots.length,

            allocatedStudents: allocationResult.summary.allocatedStudents,

            unallocatedStudents: allocationResult.summary.unallocatedStudents,

            totalDepartments: allocationResult.summary.totalDepartments,

            totalCapacity: allocationResult.summary.totalCapacity,
          },

          missingGpaStudents: scoringResult.missingGpaStudents,

          inactiveStudents: scoringResult.inactiveStudents,
        };
      },
      {
        maxWait: 10000,
        timeout: 30000,
      },
    );
  } catch (error) {
    if (executionClaimed) {
      try {
        await prisma.$transaction(async (tx) => {
          const failedRun = await tx.allocationRun.updateMany({
            where: {
              id: allocationRunId,
              status: "PENDING",
            },

            data: {
              status: "FAILED",
              completedAt: new Date(),
              failureReason: error.message || "Allocation execution failed.",
            },
          });

          // Only audit if this request successfully marked the run FAILED.
          if (failedRun.count === 1) {
            await createAuditLog(
              {
                actorId: executedBy,
                action: "ALLOCATION_RUN_FAILED",
                entityType: "AllocationRun",
                entityId: allocationRunId,
                oldData: {
                  status: "PENDING",
                },
                newData: {
                  status: "FAILED",
                },
                reason: "Allocation run execution failed.",
                ipAddress,
              },
              tx,
            );
          }
        });
      } catch (auditError) {
        // Do not hide the original allocation execution error.
        console.error(
          "Failed to record allocation execution failure:",
          auditError,
        );
      }
    }

    throw error;
  }
}
