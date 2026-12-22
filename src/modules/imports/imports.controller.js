
import { parseImportFile } from "./imports.parser.js";

import {
  validateImportHeaders,
  validateImportRows,
} from "./imports.validation.js";

import {
  createImportBatch,
  getImportBatches,
  getImportBatchById,
  getImportBatchRows,
  setImportRowDecision,
} from "./imports.service.js";
import { processImportBatch } from "./imports.processor.js";

const ALLOWED_SEMESTERS = [
  "FIRST_SEMESTER",
  "SECOND_SEMESTER",
];

const ALLOWED_DECISIONS = ["UPDATE", "SKIP"];

/**
 * Create an application error.
 */
function createError(message, statusCode = 400) {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
}

/**
 * Get access information for the current user.
 */
function getUserAccess(req) {
  if (!req.user?.id || !req.user?.role) {
    throw createError("Authentication is required.", 401);
  }

  return {
    requestedBy: req.user.id,
    isAdmin: req.user.role === "ADMIN",
  };
}

/**
 * Handle student and GPA file uploads.
 */

async function uploadImportFile({
  req,
  importType,
  academicYearId,
  semester,
}) {
  if (!req.file) {
    throw createError("Please upload a CSV or XLSX file.");
  }

  if (!req.user?.id) {
    throw createError("Authentication is required.", 401);
  }

  // 1. Parse the uploaded file.
  const parsedFile = parseImportFile(req.file);

  // 2. Validate required headers.
  validateImportHeaders({
    importType,
    headers: parsedFile.headers,
  });

  // 3. Validate individual rows.
  const validationResult = validateImportRows({
    importType,
    rows: parsedFile.rows,
  });

  // 4. Create the batch and save preview rows in TiDB.
  const batch = await createImportBatch({
    importType,
    fileName: parsedFile.fileName,

    // Convert "csv" to "CSV" and "xlsx" to "XLSX".
    fileFormat: parsedFile.fileType.toUpperCase(),

    fileSizeBytes: req.file.size,

    academicYearId,
    semester,
    uploadedBy: req.user.id,
    validationResult,
    ipAddress: req.ip,
  });

  return {
    batch,
    validation: {
      totalRows: validationResult.totalRows,
      validRows: validationResult.validRows,
      invalidRows: validationResult.invalidRows,
    },
  };
}


/**
 * Upload student registration file.
 */
export async function uploadStudentImportController(req, res, next) {
  try {
    const result = await uploadImportFile({
      req,
      importType: "STUDENT",
    });

    return res.status(201).json({
      success: true,
      message: "Student import file processed successfully.",
      data: result,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Upload semester GPA file.
 */
export async function uploadSemesterGpaImportController(
  req,
  res,
  next,
) {
  try {
    const { academicYearId, semester } = req.body;


    console.log("GPA IMPORT REQUEST:", {
  body: req.body,
  fileReceived: Boolean(req.file),
});

    if (!academicYearId || typeof academicYearId !== "string") {
      throw createError("Academic year is required.");
    }

    if (!semester || typeof semester !== "string") {
      throw createError("Semester is required.");
    }

    const normalizedAcademicYearId = academicYearId.trim();
    const normalizedSemester = semester.trim().toUpperCase();

    if (!normalizedAcademicYearId) {
      throw createError("Academic year is required.");
    }

    if (!ALLOWED_SEMESTERS.includes(normalizedSemester)) {
      throw createError(
        "Invalid semester. Use FIRST_SEMESTER or SECOND_SEMESTER.",
      );
    }

    const result = await uploadImportFile({
      req,
      importType: "SEMESTER_GPA",
      academicYearId: normalizedAcademicYearId,
      semester: normalizedSemester,
    });

    return res.status(201).json({
      success: true,
      message: "Semester GPA import file processed successfully.",
      data: result,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Get import batches.
 *
 * ADMIN: Can see all import batches.
 * Other authorized users: Can see only their own batches.
 */
export async function getImportBatchesController(req, res, next) {
  try {
    const {
      page,
      limit,
      importType,
      status,
    } = req.query;

    const { requestedBy, isAdmin } = getUserAccess(req);

    const result = await getImportBatches({
      page,
      limit,
      importType,
      status,
      uploadedBy: isAdmin ? undefined : requestedBy,
    });

    return res.status(200).json({
      success: true,
      message: "Import batches retrieved successfully.",
      data: result.data,
      pagination: result.pagination,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Get one import batch.
 *
 * The service must verify batch ownership.
 */
export async function getImportBatchByIdController(req, res, next) {
  try {
    const { id } = req.params;
    const { requestedBy, isAdmin } = getUserAccess(req);

    if (!id) {
      throw createError("Import batch ID is required.");
    }

    const batch = await getImportBatchById(id, {
      requestedBy,
      isAdmin,
    });

    return res.status(200).json({
      success: true,
      message: "Import batch retrieved successfully.",
      data: batch,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Get rows belonging to an import batch.
 *
 * The service must verify batch ownership.
 */
export async function getImportBatchRowsController(req, res, next) {
  try {
    const { id: batchId } = req.params;

    const {
      page,
      limit,
      status,
    } = req.query;

    const { requestedBy, isAdmin } = getUserAccess(req);

    if (!batchId) {
      throw createError("Import batch ID is required.");
    }

    const result = await getImportBatchRows({
      batchId,
      page,
      limit,
      status,
      requestedBy,
      isAdmin,
    });

    return res.status(200).json({
      success: true,
      message: "Import rows retrieved successfully.",
      data: result.data,
      pagination: result.pagination,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Set UPDATE or SKIP decision for an import row.
 *
 * The service must verify batch ownership and row membership.
 */
export async function setImportRowDecisionController(req, res, next) {
  try {
    const { batchId, rowId } = req.params;
    const { decision } = req.body;

    const { requestedBy, isAdmin } = getUserAccess(req);

    if (!batchId || !rowId) {
      throw createError("Import batch ID and row ID are required.");
    }

    if (!decision || typeof decision !== "string") {
      throw createError("Decision is required.");
    }

    const normalizedDecision = decision.trim().toUpperCase();

    if (!ALLOWED_DECISIONS.includes(normalizedDecision)) {
      throw createError("Invalid decision. Use UPDATE or SKIP.");
    }

    const row = await setImportRowDecision({
      batchId,
      rowId,
      decision: normalizedDecision,
      decisionBy: requestedBy,
      requestedBy,
      isAdmin,
      ipAddress: req.ip,
    });

    return res.status(200).json({
      success: true,
      message: "Import row decision saved successfully.",
      data: row,
    });
  } catch (error) {
    next(error);
  }
}



/**
 * Process an import batch.
 */
export async function processImportBatchController(
  req,
  res,
  next,
) {
  try {
    const { batchId } = req.params;

    if (!batchId) {
      throw createError("Import batch ID is required.");
    }

    const result = await processImportBatch({
      batchId,
      processedBy: req.user.id,
      ipAddress: req.ip,
    });

    return res.status(200).json({
      success: true,
      message: "Import batch processed successfully.",
      data: result,
    });
  } catch (error) {
    next(error);
  }
}
