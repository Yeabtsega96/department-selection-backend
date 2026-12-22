import prisma from "../../config/prisma.js";
import { createAuditLog } from "../../services/audit-log.service.js";

import { createStudent, updateStudent } from "../students/students.service.js";

import {
  createStudentAcademicRecord,
  updateStudentAcademicRecord,
} from "../student-academic-records/student-academic-records.service.js";

import { validateImportRow } from "./imports.validation.js";

/**
 * Create an application error.
 */
function createError(message, statusCode = 400) {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
}

async function resolveStudentRegion({ regionCode, regionName }) {
  const normalizedCode = regionCode?.trim().toUpperCase();
  const normalizedName = regionName?.trim().toLowerCase();

  let region;

  // Region code takes priority.
  if (normalizedCode) {
    region = await prisma.region.findUnique({
      where: { code: normalizedCode },
    });

    if (!region) {
      throw new Error(`Region code "${normalizedCode}" was not found.`);
    }

    if (!region.isActive) {
      throw new Error(`Region "${region.name}" is inactive.`);
    }

    // If both fields are provided, verify that they match.
    if (normalizedName && region.name.trim().toLowerCase() !== normalizedName) {
      throw new Error(
        `Region name "${regionName}" does not match region code "${normalizedCode}".`,
      );
    }

    return region.id;
  }

  // If only region name is provided, resolve it.
  if (normalizedName) {
    const regions = await prisma.region.findMany({
      where: { isActive: true },
      select: {
        id: true,
        name: true,
      },
    });

    const matches = regions.filter(
      (item) => item.name.trim().toLowerCase() === normalizedName,
    );

    if (matches.length === 0) {
      throw new Error(`Region "${regionName}" was not found or is inactive.`);
    }

    if (matches.length > 1) {
      throw new Error(
        `Region name "${regionName}" is ambiguous. Please provide regionCode.`,
      );
    }

    return matches[0].id;
  }

  throw new Error("Either regionCode or regionName is required.");
}

/**
 * Process one student import row.
 */
async function processStudentRow({ row }) {
  const validation = validateImportRow({
    importType: "STUDENT",
    rowData: row.rowData,
  });

  if (!validation.isValid) {
    throw createError(validation.errors.join(", "));
  }
  const regionId = await resolveStudentRegion({
    regionCode: validation.data.regionCode,
    regionName: validation.data.regionName,
  });

  const data = {
    ...validation.data,
    regionId,
  };

  // Existing student: UPDATE decision is required.
  if (row.requiresDecision) {
    if (!row.existingData) {
      throw createError("Existing student information is missing.");
    }

    if (row.decision !== "UPDATE") {
      throw createError("An UPDATE decision is required for this student.");
    }

    return updateStudent(data.universityStudentId, data);
  }

  // New student: no decision should be supplied.
  if (row.existingData || row.decision) {
    throw createError("Unexpected existing student information or decision.");
  }

  return createStudent({ data });
}

/**
 * Process one semester GPA import row.
 */
async function processGpaRow({ row, batch, processedBy }) {
  const validation = validateImportRow({
    importType: "SEMESTER_GPA",
    rowData: row.rowData,
  });

  if (!validation.isValid) {
    throw createError(validation.errors.join("; "));
  }

  const data = {
    ...validation.data,
    academicYearId: batch.academicYearId,
    semester: batch.semester,
  };

  // Existing GPA record: UPDATE decision is required.
  if (row.requiresDecision) {
    if (!row.existingData?.id) {
      throw createError("Existing GPA record information is missing.");
    }

    if (row.decision !== "UPDATE") {
      throw createError("An UPDATE decision is required for this GPA record.");
    }

    return updateStudentAcademicRecord(
      row.existingData.id,
      {
        semesterGPA: data.semesterGPA,
        reason:
          `Bulk GPA import correction. ` +
          `Batch: ${batch.id}, row: ${row.rowNumber}.`,
      },
      processedBy,
    );
  }

  // New GPA record: no decision should be supplied.
  if (row.existingData || row.decision) {
    throw createError("Unexpected existing GPA information or decision.");
  }

  return createStudentAcademicRecord(data, processedBy);
}

/**
 * Mark one row as skipped.
 */
async function skipImportRow({ row, processedBy }) {
  if (!row.requiresDecision || !row.existingData) {
    throw createError("Only rows requiring a decision can be skipped.");
  }

  if (row.decision !== "SKIP") {
    throw createError("A SKIP decision is required.");
  }

  await prisma.importRow.update({
    where: {
      id: row.id,
    },
    data: {
      status: "SKIPPED",
      processedBy,
      processedAt: new Date(),
      errorMessage: null,
    },
  });

  return "SKIPPED";
}

/**
 * Process one import row.
 *
 * Each row is processed independently.
 * One failed row does not stop the remaining rows.
 */
async function processImportRow({ row, batch, processedBy }) {
  try {
    // 1. Ensure required decisions have been made.
    if (row.requiresDecision && !row.decision) {
      throw createError("This row requires an UPDATE or SKIP decision.");
    }

    // 2. Process SKIP decision.
    if (row.decision === "SKIP") {
      return await skipImportRow({
        row,
        processedBy,
      });
    }

    // 3. Validate decision consistency.
    if (!row.requiresDecision && row.decision) {
      throw createError("A decision cannot be applied to a new record.");
    }

    if (row.requiresDecision && row.decision !== "UPDATE") {
      throw createError("An UPDATE decision is required.");
    }

    // 4. Process according to import type.
    if (batch.importType === "STUDENT") {
      await processStudentRow({
        row,
      });
    } else if (batch.importType === "SEMESTER_GPA") {
      await processGpaRow({
        row,
        batch,
        processedBy,
      });
    } else {
      throw createError("Unsupported import type.");
    }

    // 5. Mark successful row.
    const status = row.requiresDecision ? "UPDATED" : "IMPORTED";

    await prisma.importRow.update({
      where: {
        id: row.id,
      },
      data: {
        status,
        processedBy,
        processedAt: new Date(),
        errorMessage: null,
      },
    });

    return status;
  } catch (error) {
    // Record the row-level failure.
    await prisma.importRow.update({
      where: {
        id: row.id,
      },
      data: {
        status: "FAILED",
        processedBy,
        processedAt: new Date(),
        errorMessage: error.message || "Import processing failed.",
      },
    });

    return "FAILED";
  }
}

/**
 * Calculate final import statistics.
 *
 * successfulRows = IMPORTED + UPDATED
 * failedRows = INVALID + FAILED
 * skippedRows = SKIPPED
 */
async function finalizeImportBatch(batchId) {
  const rows = await prisma.importRow.findMany({
    where: {
      importBatchId: batchId,
    },
    select: {
      status: true,
    },
  });

  const statistics = {
    successfulRows: 0,
    failedRows: 0,
    skippedRows: 0,
  };

  for (const row of rows) {
    switch (row.status) {
      case "IMPORTED":
      case "UPDATED":
        statistics.successfulRows++;
        break;

      case "SKIPPED":
        statistics.skippedRows++;
        break;

      case "INVALID":
      case "FAILED":
        statistics.failedRows++;
        break;

      case "PENDING":
        throw createError("Some import rows have not been processed.", 409);

      default:
        throw createError(`Unexpected import row status: ${row.status}.`);
    }
  }

  const batchStatus =
    statistics.failedRows > 0 ? "COMPLETED_WITH_ERRORS" : "COMPLETED";

  return prisma.importBatch.update({
    where: {
      id: batchId,
    },
    data: {
      successfulRows: statistics.successfulRows,
      failedRows: statistics.failedRows,
      skippedRows: statistics.skippedRows,
      status: batchStatus,
      completedAt: new Date(),
    },
  });
}

/**
 * Process an entire import batch.
 */
export async function processImportBatch({
  batchId,
  processedBy,
  ipAddress = null,
}) {
  if (!batchId || !processedBy) {
    throw createError("Import batch ID and processor ID are required.");
  }

  // 1. Find batch.
  const batch = await prisma.importBatch.findUnique({
    where: {
      id: batchId,
    },
  });

  if (!batch) {
    throw createError("Import batch not found.", 404);
  }

  // 2. Only READY batches can be processed.
  if (batch.status !== "READY") {
    throw createError(
      `This batch cannot be processed. Current status: ${batch.status}.`,
      409,
    );
  }

  // 3. Ensure all required decisions have been made.
  const pendingDecisions = await prisma.importRow.count({
    where: {
      importBatchId: batchId,
      status: "PENDING",
      requiresDecision: true,
      decision: null,
    },
  });

  if (pendingDecisions > 0) {
    throw createError(
      `${pendingDecisions} rows still require an UPDATE or SKIP decision.`,
      409,
    );
  }

  // 4. Atomically claim the batch.
  const claimedBatch = await prisma.importBatch.updateMany({
    where: {
      id: batchId,
      status: "READY",
    },
    data: {
      status: "PROCESSING",
    },
  });

  if (claimedBatch.count === 0) {
    throw createError(
      "This batch is already being processed or its status has changed.",
      409,
    );
  }

  await prisma.$transaction(async (tx) => {
    await createAuditLog(
      {
        actorId: processedBy,
        action: "IMPORT_BATCH_PROCESSING_STARTED",
        entityType: "ImportBatch",
        entityId: batchId,
        oldData: {
          status: "READY",
        },
        newData: {
          status: "PROCESSING",
        },
        ipAddress,
      },
      tx,
    );
  });

  try {
    // 5. Retrieve rows eligible for processing.
    const rows = await prisma.importRow.findMany({
      where: {
        importBatchId: batchId,
        status: "PENDING",
      },
      orderBy: {
        rowNumber: "asc",
      },
    });

    // 6. Process rows independently.
    for (const row of rows) {
      await processImportRow({
        row,
        batch,
        processedBy,
      });
    }

    // 7. Calculate statistics and finalize batch.
    const completedBatch = await finalizeImportBatch(batchId);

    await prisma.$transaction(async (tx) => {
      await createAuditLog(
        {
          actorId: processedBy,
          action: "IMPORT_BATCH_PROCESSED",
          entityType: "ImportBatch",
          entityId: batchId,
          oldData: {
            status: "PROCESSING",
          },
          newData: {
            status: completedBatch.status,
            totalRows: completedBatch.totalRows,
            successfulRows: completedBatch.successfulRows,
            failedRows: completedBatch.failedRows,
            skippedRows: completedBatch.skippedRows,
          },
          ipAddress,
        },
        tx,
      );
    });

    return {
      batch: completedBatch,
      statistics: {
        totalRows: completedBatch.totalRows,
        successfulRows: completedBatch.successfulRows,
        failedRows: completedBatch.failedRows,
        skippedRows: completedBatch.skippedRows,
      },
    };
  } catch (error) {
    // Record batch-level failure without hiding the original error.
    try {
      await prisma.$transaction(async (tx) => {
        const failedBatch = await tx.importBatch.updateMany({
          where: {
            id: batchId,
            status: "PROCESSING",
          },
          data: {
            status: "FAILED",
            completedAt: new Date(),
          },
        });

        if (failedBatch.count === 1) {
          await createAuditLog(
            {
              actorId: processedBy,
              action: "IMPORT_BATCH_FAILED",
              entityType: "ImportBatch",
              entityId: batchId,
              oldData: {
                status: "PROCESSING",
              },
              newData: {
                status: "FAILED",
              },
              reason: error.message,
              ipAddress,
            },
            tx,
          );
        }
      });
    } catch (auditError) {
      console.error(
        "Failed to update import batch failure status or audit log:",
        auditError,
      );
    }

    throw error;
  }
}
