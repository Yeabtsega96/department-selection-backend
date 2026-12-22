import prisma from "../../config/prisma.js";
import { createAuditLog } from "../../services/audit-log.service.js";

const DEFAULT_PAGE = 1;
const DEFAULT_LIMIT = 10;
const MAX_LIMIT = 100;

const ALLOWED_IMPORT_TYPES = ["STUDENT", "SEMESTER_GPA"];

const ALLOWED_FILE_FORMATS = ["CSV", "XLSX"];

const ALLOWED_SEMESTERS = ["FIRST_SEMESTER", "SECOND_SEMESTER"];

/**
 * Create a standard application error.
 */
function createError(message, statusCode = 400) {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
}

/**
 * Normalize pagination values.
 */
function normalizePagination({
  page = DEFAULT_PAGE,
  limit = DEFAULT_LIMIT,
} = {}) {
  const currentPage = Math.max(1, parseInt(page, 10) || DEFAULT_PAGE);

  const pageSize = Math.min(
    MAX_LIMIT,
    Math.max(1, parseInt(limit, 10) || DEFAULT_LIMIT),
  );

  return {
    currentPage,
    pageSize,
    skip: (currentPage - 1) * pageSize,
  };
}

/**
 * Find student IDs that appear more than once in an import file.
 *
 * Every occurrence of a duplicated ID will be marked INVALID.
 */
function findDuplicateStudentIds(rows) {
  const counts = new Map();

  for (const row of rows) {
    if (row.status !== "VALID") continue;

    const studentId = row.normalizedData?.universityStudentId;

    if (!studentId) continue;

    counts.set(studentId, (counts.get(studentId) || 0) + 1);
  }

  return new Set(
    [...counts.entries()]
      .filter(([, count]) => count > 1)
      .map(([studentId]) => studentId),
  );
}

/**
 * Convert prepared row status to Prisma ImportRowStatus.
 *
 * VALID and PENDING both become PENDING.
 */
function getDatabaseRowStatus(status) {
  const statusMap = {
    VALID: "PENDING",
    PENDING: "PENDING",
    INVALID: "INVALID",
  };

  const databaseStatus = statusMap[status];

  if (!databaseStatus) {
    throw createError(`Unsupported import row status: ${status}.`);
  }

  return databaseStatus;
}

/**
 * Verify that a user can access an import batch.
 *
 * ADMIN can access every batch.
 * Other authorized users can access only their own batches.
 */
async function assertBatchAccess(
  batchId,
  { requestedBy, isAdmin = false } = {},
  db = prisma,
) {
  if (!isAdmin && !requestedBy) {
    throw createError("Authentication is required.", 401);
  }

  const batch = await db.importBatch.findUnique({
    where: {
      id: batchId,
    },
    select: {
      id: true,
      uploadedBy: true,
    },
  });

  if (!batch) {
    throw createError("Import batch not found.", 404);
  }

  if (!isAdmin && batch.uploadedBy !== requestedBy) {
    throw createError("You are not allowed to access this import batch.", 403);
  }

  return batch;
}

/**
 * Check whether the GPA import configuration is valid.
 */
async function validateGpaConfiguration({ academicYearId, semester }) {
  if (!academicYearId) {
    throw createError("Academic year is required for GPA imports.");
  }

  if (!ALLOWED_SEMESTERS.includes(semester)) {
    throw createError("Invalid semester.");
  }

  const academicYear = await prisma.academicYear.findUnique({
    where: {
      id: academicYearId,
    },
    select: {
      id: true,
    },
  });

  if (!academicYear) {
    throw createError("Academic year not found.", 404);
  }
}

/**
 * Prepare database information for student imports.
 *
 * Region resolution:
 * - regionCode only: resolve using unique code.
 * - regionName only: resolve using name.
 * - Both: resolve by code and verify the name.
 * - Missing, ambiguous, or inactive regions make the row INVALID.
 *
 * Existing students require UPDATE or SKIP.
 * Duplicate student IDs make every occurrence INVALID.
 */
async function prepareStudentRows(rows) {
  const duplicateIds = findDuplicateStudentIds(rows);

  const validRows = rows.filter(
    (row) =>
      row.status === "VALID" &&
      !duplicateIds.has(row.normalizedData?.universityStudentId),
  );

  const studentIds = [
    ...new Set(
      validRows
        .map((row) => row.normalizedData?.universityStudentId)
        .filter(Boolean),
    ),
  ];

  // Collect region codes and names from valid rows.
  const regionCodes = [
    ...new Set(
      validRows
        .map((row) => row.normalizedData?.regionCode)
        .filter(Boolean)
        .map((code) => code.trim().toUpperCase()),
    ),
  ];

  const regionNames = [
    ...new Set(
      validRows
        .map((row) => row.normalizedData?.regionName)
        .filter(Boolean)
        .map((name) => name.trim()),
    ),
  ];

  const [existingStudents, regions] = await Promise.all([
    studentIds.length
      ? prisma.studentProfile.findMany({
          where: {
            universityStudentId: {
              in: studentIds,
            },
          },
          select: {
            id: true,
            universityStudentId: true,
            gender: true,
            regionId: true,
            enrollmentYear: true,
            studentStatus: true,
            user: {
              select: {
                name: true,
                email: true,
                isActive: true,
              },
            },
          },
        })
      : [],

    regionCodes.length || regionNames.length
      ? prisma.region.findMany({
          where: {
            OR: [
              ...(regionCodes.length
                ? [
                    {
                      code: {
                        in: regionCodes,
                      },
                    },
                  ]
                : []),

              ...(regionNames.length
                ? [
                    {
                      name: {
                        in: regionNames,
                      },
                    },
                  ]
                : []),
            ],
          },
          select: {
            id: true,
            code: true,
            name: true,
            isActive: true,
          },
        })
      : [],
  ]);

  const studentsMap = new Map(
    existingStudents.map((student) => [student.universityStudentId, student]),
  );

  const regionsByCode = new Map(
    regions.map((region) => [region.code.trim().toUpperCase(), region]),
  );

  const regionsByName = new Map();

  for (const region of regions) {
    const normalizedName = region.name.trim().toLowerCase();

    if (!regionsByName.has(normalizedName)) {
      regionsByName.set(normalizedName, []);
    }

    regionsByName.get(normalizedName).push(region);
  }

  return rows.map((row) => {
    const studentId = row.normalizedData?.universityStudentId;

    // Preserve rows that failed initial validation.
    if (row.status === "INVALID") {
      return {
        ...row,
        status: "INVALID",
        requiresDecision: false,
        existingData: null,
      };
    }

    // Reject every occurrence of duplicated student IDs.
    if (duplicateIds.has(studentId)) {
      return {
        ...row,
        status: "INVALID",
        requiresDecision: false,
        existingData: null,
        errors: [
          ...(row.errors || []),
          "Duplicate university student ID found in the uploaded file.",
        ],
      };
    }

    const data = row.normalizedData;

    const code = data.regionCode?.trim().toUpperCase();
    const name = data.regionName?.trim().toLowerCase();

    let region = null;
    let regionError = null;

    // Case 1: Resolve using region code when supplied.
    if (code) {
      region = regionsByCode.get(code) || null;

      if (!region) {
        regionError = `Region code '${code}' was not found.`;
      } else if (name && region.name.trim().toLowerCase() !== name) {
        regionError = `Region name '${data.regionName}' does not match code '${code}'.`;
      }
    }

    // Case 2: Resolve using region name when code is absent.
    else if (name) {
      const matchingRegions = regionsByName.get(name) || [];

      if (matchingRegions.length === 0) {
        regionError = `Region '${data.regionName}' was not found.`;
      } else if (matchingRegions.length > 1) {
        regionError = `Region name '${data.regionName}' is ambiguous. Please provide its region code.`;
      } else {
        region = matchingRegions[0];
      }
    }

    if (!regionError && !region) {
      regionError = "A valid region code or name is required.";
    }

    if (!regionError && !region.isActive) {
      regionError = `Region '${region.name}' is inactive.`;
    }

    // Reject rows with invalid regions.
    if (regionError) {
      return {
        ...row,
        status: "INVALID",
        requiresDecision: false,
        existingData: null,
        errors: [...(row.errors || []), regionError],
      };
    }

    const existingStudent = studentsMap.get(data.universityStudentId);

    return {
      ...row,
      status: "PENDING",

      // Store the resolved database region ID.
      normalizedData: {
        ...data,
        regionId: region.id,
        regionCode: region.code,
        regionName: region.name,
      },

      // Existing students require an explicit decision.
      requiresDecision: Boolean(existingStudent),

      existingData: existingStudent
        ? {
            id: existingStudent.id,
            universityStudentId: existingStudent.universityStudentId,
            name: existingStudent.user.name,
            email: existingStudent.user.email,
            gender: existingStudent.gender,
            regionId: existingStudent.regionId,
            enrollmentYear: existingStudent.enrollmentYear,
            studentStatus: existingStudent.studentStatus,
            isActive: existingStudent.user.isActive,
          }
        : null,
    };
  });
}

/**
 * Prepare database information for GPA imports.
 *
 * - Missing students make rows invalid.
 * - Inactive students make rows invalid.
 * - Existing semester records require UPDATE or SKIP.
 * - Duplicate student IDs make every occurrence invalid.
 */
async function prepareGpaRows({ rows, academicYearId, semester }) {
  const duplicateIds = findDuplicateStudentIds(rows);

  const validRows = rows.filter(
    (row) =>
      row.status === "VALID" &&
      !duplicateIds.has(row.normalizedData?.universityStudentId),
  );

  const studentIds = [
    ...new Set(
      validRows
        .map((row) => row.normalizedData?.universityStudentId)
        .filter(Boolean),
    ),
  ];

  const students = studentIds.length
    ? await prisma.studentProfile.findMany({
        where: {
          universityStudentId: {
            in: studentIds,
          },
        },
        select: {
          id: true,
          universityStudentId: true,
          studentStatus: true,
          user: {
            select: {
              name: true,
              isActive: true,
            },
          },
        },
      })
    : [];

  const studentsMap = new Map(
    students.map((student) => [student.universityStudentId, student]),
  );

  const studentProfileIds = students.map((student) => student.id);

  const existingRecords = studentProfileIds.length
    ? await prisma.studentAcademicRecord.findMany({
        where: {
          studentId: {
            in: studentProfileIds,
          },
          academicYearId,
          semester,
        },
        select: {
          id: true,
          studentId: true,
          semesterGPA: true,
          academicYearId: true,
          semester: true,
          student: {
            select: {
              universityStudentId: true,
              user: {
                select: {
                  name: true,
                },
              },
            },
          },
        },
      })
    : [];

  const recordsMap = new Map(
    existingRecords.map((record) => [record.studentId, record]),
  );

  return rows.map((row) => {
    const studentId = row.normalizedData?.universityStudentId;

    // Preserve rows that failed initial validation.
    if (row.status === "INVALID") {
      return {
        ...row,
        status: "INVALID",
        requiresDecision: false,
        existingData: null,
      };
    }

    // Reject every occurrence of a duplicated student ID.
    if (duplicateIds.has(studentId)) {
      return {
        ...row,
        status: "INVALID",
        requiresDecision: false,
        existingData: null,
        errors: [
          ...(row.errors || []),
          "Duplicate university student ID found in the uploaded file.",
        ],
      };
    }

    const data = row.normalizedData;

    const student = studentsMap.get(data.universityStudentId);

    if (!student) {
      return {
        ...row,
        status: "INVALID",
        requiresDecision: false,
        existingData: null,
        errors: [...(row.errors || []), "Student does not exist."],
      };
    }

    if (student.studentStatus !== "ACTIVE") {
      return {
        ...row,
        status: "INVALID",
        requiresDecision: false,
        existingData: null,
        errors: [
          ...(row.errors || []),
          "GPA cannot be imported for an inactive student.",
        ],
      };
    }

    const existingRecord = recordsMap.get(student.id);

    return {
      ...row,
      status: "PENDING",

      // Existing GPA records require an explicit decision.
      requiresDecision: Boolean(existingRecord),

      existingData: existingRecord
        ? {
            id: existingRecord.id,
            universityStudentId: existingRecord.student.universityStudentId,
            studentName: existingRecord.student.user.name,
            academicYearId: existingRecord.academicYearId,
            semester: existingRecord.semester,
            semesterGPA: existingRecord.semesterGPA.toString(),
          }
        : null,
    };
  });
}

/**
 * Create an import batch and save its rows.
 *
 * The original uploaded file is not stored.
 * Parsed row data is persisted in the database.
 */
export async function createImportBatch({
  importType,
  fileName,
  fileFormat,
  fileSizeBytes,
  academicYearId,
  semester,
  uploadedBy,
  validationResult,
  ipAddress = null,
}) {
  console.log("fileFormat:", fileFormat);
  if (!validationResult?.rows?.length) {
    throw createError("There are no validated rows to import.");
  }

  if (!fileName || !uploadedBy) {
    throw createError("File name and uploader are required.");
  }

  if (!ALLOWED_IMPORT_TYPES.includes(importType)) {
    throw createError("Unsupported import type.");
  }

  if (!ALLOWED_FILE_FORMATS.includes(fileFormat)) {
    throw createError("Invalid file format.");
  }

  if (
    fileSizeBytes !== undefined &&
    fileSizeBytes !== null &&
    (!Number.isInteger(fileSizeBytes) || fileSizeBytes < 0)
  ) {
    throw createError("Invalid file size.");
  }

  if (importType === "SEMESTER_GPA") {
    await validateGpaConfiguration({
      academicYearId,
      semester,
    });
  }

  let preparedRows;

  if (importType === "STUDENT") {
    preparedRows = await prepareStudentRows(validationResult.rows);
  } else {
    preparedRows = await prepareGpaRows({
      rows: validationResult.rows,
      academicYearId,
      semester,
    });
  }

  return prisma.$transaction(async (tx) => {
    // 1. Create the batch.
    const batch = await tx.importBatch.create({
      data: {
        importType,
        fileName,

        fileFormat,
        fileSizeBytes: fileSizeBytes ?? null,

        academicYearId: academicYearId || null,
        semester: semester || null,

        uploadedBy,

        totalRows: preparedRows.length,
        successfulRows: 0,
        failedRows: 0,
        skippedRows: 0,

        status: "VALIDATING",
      },
    });

    // 2. Save parsed and prepared rows.
    await tx.importRow.createMany({
      data: preparedRows.map((row) => ({
        importBatchId: batch.id,

        rowNumber: row.rowNumber,

        universityStudentId: row.normalizedData?.universityStudentId || null,

        rowData: {
          ...(row.normalizedData ?? {}),
          regionId: row.normalizedData?.regionId ?? null,
        },

        existingData: row.existingData ?? undefined,

        requiresDecision: Boolean(row.requiresDecision),

        status: getDatabaseRowStatus(row.status),

        errorMessage: row.errors?.length > 0 ? row.errors.join("; ") : null,
      })),
    });

    // 3. Mark the preview as ready.
    const readyBatch = await tx.importBatch.update({
      where: {
        id: batch.id,
      },
      data: {
        status: "READY",
      },
    });

    await createAuditLog(
      {
        actorId: uploadedBy,
        action: "IMPORT_BATCH_CREATED",
        entityType: "ImportBatch",
        entityId: batch.id,
        newData: {
          importType,
          fileName,
          fileFormat,
          fileSizeBytes: fileSizeBytes ?? null,
          academicYearId: academicYearId || null,
          semester: semester || null,
          totalRows: preparedRows.length,
          status: "READY",
        },
        ipAddress,
      },
      tx,
    );

    return readyBatch;
  });
}

/**
 * Get import batches with pagination and filters.
 *
 * ADMIN can see all batches.
 * Other users should receive an uploadedBy filter from the controller.
 */
export async function getImportBatches({
  page,
  limit,
  importType,
  status,
  uploadedBy,
} = {}) {
  const { currentPage, pageSize, skip } = normalizePagination({
    page,
    limit,
  });

  const where = {
    ...(importType && { importType }),
    ...(status && { status }),
    ...(uploadedBy && { uploadedBy }),
  };

  const [total, batches] = await prisma.$transaction([
    prisma.importBatch.count({
      where,
    }),

    prisma.importBatch.findMany({
      where,
      skip,
      take: pageSize,
      orderBy: {
        uploadedAt: "desc",
      },
      include: {
        uploader: {
          select: {
            id: true,
            name: true,
          },
        },
        _count: {
          select: {
            rows: true,
          },
        },
      },
    }),
  ]);

  return {
    data: batches,
    pagination: {
      total,
      currentPage,
      pageSize,
      totalPages: Math.ceil(total / pageSize),
    },
  };
}

/**
 * Get one import batch.
 */
export async function getImportBatchById(
  id,
  { requestedBy, isAdmin = false } = {},
) {
  await assertBatchAccess(id, {
    requestedBy,
    isAdmin,
  });

  return prisma.importBatch.findUnique({
    where: {
      id,
    },
    include: {
      uploader: {
        select: {
          id: true,
          name: true,
        },
      },
      _count: {
        select: {
          rows: true,
        },
      },
    },
  });
}

/**
 * Get rows belonging to one batch.
 */
export async function getImportBatchRows({
  batchId,
  page,
  limit,
  status,
  requestedBy,
  isAdmin = false,
} = {}) {
  await assertBatchAccess(batchId, {
    requestedBy,
    isAdmin,
  });

  const { currentPage, pageSize, skip } = normalizePagination({
    page,
    limit,
  });

  const where = {
    importBatchId: batchId,
    ...(status && { status }),
  };

  const [total, rows] = await prisma.$transaction([
    prisma.importRow.count({
      where,
    }),

    prisma.importRow.findMany({
      where,
      skip,
      take: pageSize,
      orderBy: {
        rowNumber: "asc",
      },
    }),
  ]);

  return {
    data: rows,
    pagination: {
      total,
      currentPage,
      pageSize,
      totalPages: Math.ceil(total / pageSize),
    },
  };
}

/**
 * Set UPDATE or SKIP decision for an existing record.
 *
 * Only the uploader or ADMIN can make a decision.
 */
export async function setImportRowDecision({
  batchId,
  rowId,
  decision,
  decisionBy,
  requestedBy,
  isAdmin = false,
  ipAddress = null,
}) {
  if (!["UPDATE", "SKIP"].includes(decision)) {
    throw createError("Decision must be UPDATE or SKIP.");
  }

  if (!decisionBy) {
    throw createError("Decision maker is required.");
  }

  if (!requestedBy || decisionBy !== requestedBy) {
    throw createError("Invalid decision maker.", 403);
  }

  return prisma.$transaction(async (tx) => {
    // 1. Verify batch existence and ownership.
    const batch = await tx.importBatch.findUnique({
      where: {
        id: batchId,
      },
      select: {
        id: true,
        uploadedBy: true,
        status: true,
      },
    });

    if (!batch) {
      throw createError("Import batch not found.", 404);
    }

    if (!isAdmin && batch.uploadedBy !== requestedBy) {
      throw createError(
        "You are not allowed to access this import batch.",
        403,
      );
    }

    // 2. Decisions are allowed only before processing.
    if (batch.status !== "READY") {
      throw createError(
        "Decisions cannot be changed at this stage of the import.",
        409,
      );
    }

    // 3. Verify that the row belongs to this batch.
    const row = await tx.importRow.findFirst({
      where: {
        id: rowId,
        importBatchId: batchId,
      },
    });

    if (!row) {
      throw createError("Import row not found.", 404);
    }

    // 4. Only pending rows requiring a decision can be updated.
    if (
      row.status !== "PENDING" ||
      !row.requiresDecision ||
      !row.existingData
    ) {
      throw createError(
        "This row does not require an UPDATE or SKIP decision.",
        409,
      );
    }

    // 5. Save the decision and audit information.
    const updatedRow = await tx.importRow.update({
  where: {
    id: rowId,
  },
  data: {
    decision,
    decidedBy: decisionBy,
    decidedAt: new Date(),
  },
});

await createAuditLog(
  {
    actorId: decisionBy,
    action: "IMPORT_ROW_DECISION_SET",
    entityType: "ImportRow",
    entityId: rowId,
    oldData: {
      decision: row.decision,
      decidedBy: row.decidedBy,
      decidedAt: row.decidedAt,
    },
    newData: {
      decision,
      decidedBy: decisionBy,
      batchId,
      rowNumber: row.rowNumber,
      universityStudentId: row.universityStudentId,
    },
    ipAddress,
  },
  tx,
);

return updatedRow;
  });
}
