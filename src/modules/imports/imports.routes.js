
import { Router } from "express";

import {
  uploadStudentImportController,
  uploadSemesterGpaImportController,
  getImportBatchesController,
  getImportBatchByIdController,
  getImportBatchRowsController,
  setImportRowDecisionController,
  processImportBatchController,
} from "./imports.controller.js";

import { requireAuth } from "../../middleware/auth.middleware.js";
import { requireRole } from "../../middleware/role.middleware.js";

import { uploadImportFile } from "../../middleware/file-upload.middleware.js";

const router = Router();

// Authentication and authorization.
router.use(requireAuth);
router.use(requireRole("ADMIN", "COORDINATOR"));

// Upload student registration file.
router.post(
  "/students",
  uploadImportFile,
  uploadStudentImportController,
);

// Upload semester GPA file.
router.post(
  "/semester-gpa",
  uploadImportFile,
  uploadSemesterGpaImportController,
);

// Get all import batches.
router.get("/", getImportBatchesController);

// Get a specific import batch.
router.get("/:id", getImportBatchByIdController);

// Get rows belonging to an import batch.
router.get("/:id/rows", getImportBatchRowsController);

// Set UPDATE or SKIP decision for a row.
router.patch(
  "/:batchId/rows/:rowId/decision",
  setImportRowDecisionController,
);

// Process an import batch.
// All required decisions must be completed first.
router.post(
  "/:batchId/process",
  processImportBatchController,
);

export default router;

/**
 * @swagger
 * tags:
 *   name: Imports
 *   description: Bulk student registration and semester GPA imports
 */

/**
 * @swagger
 * components:
 *   securitySchemes:
 *     cookieAuth:
 *       type: apiKey
 *       in: cookie
 *       name: better-auth.session_token
 *
 *   schemas:
 *     ImportType:
 *       type: string
 *       enum:
 *         - STUDENT
 *         - SEMESTER_GPA
 *
 *     ImportFileFormat:
 *       type: string
 *       enum:
 *         - CSV
 *         - XLSX
 *
 *     ImportBatchStatus:
 *       type: string
 *       enum:
 *         - VALIDATING
 *         - READY
 *         - PROCESSING
 *         - COMPLETED
 *         - COMPLETED_WITH_ERRORS
 *         - FAILED
 *
 *     ImportRowStatus:
 *       type: string
 *       enum:
 *         - PENDING
 *         - IMPORTED
 *         - UPDATED
 *         - SKIPPED
 *         - INVALID
 *         - FAILED
 *
 *     ImportRowDecision:
 *       type: string
 *       enum:
 *         - UPDATE
 *         - SKIP
 *
 *     ImportBatch:
 *       type: object
 *       properties:
 *         id:
 *           type: string
 *           example: clx123456789
 *         importType:
 *           $ref: '#/components/schemas/ImportType'
 *         fileName:
 *           type: string
 *           example: students.xlsx
 *         fileReference:
 *           type: string
 *           nullable: true
 *           example: null
 *         fileFormat:
 *           $ref: '#/components/schemas/ImportFileFormat'
 *         fileSizeBytes:
 *           type: integer
 *           example: 24576
 *         academicYearId:
 *           type: string
 *           nullable: true
 *           example: null
 *         semester:
 *           type: string
 *           nullable: true
 *           enum:
 *             - FIRST_SEMESTER
 *             - SECOND_SEMESTER
 *         totalRows:
 *           type: integer
 *           example: 100
 *         successfulRows:
 *           type: integer
 *           example: 0
 *         failedRows:
 *           type: integer
 *           example: 5
 *         skippedRows:
 *           type: integer
 *           example: 0
 *         status:
 *           $ref: '#/components/schemas/ImportBatchStatus'
 *         uploadedBy:
 *           type: string
 *           example: user123
 *         uploadedAt:
 *           type: string
 *           format: date-time
 *         completedAt:
 *           type: string
 *           format: date-time
 *           nullable: true
 *
 *     ImportRow:
 *       type: object
 *       properties:
 *         id:
 *           type: string
 *           example: row123
 *         importBatchId:
 *           type: string
 *           example: batch123
 *         rowNumber:
 *           type: integer
 *           example: 2
 *         universityStudentId:
 *           type: string
 *           nullable: true
 *           example: WU12345
 *         rowData:
 *           type: object
 *           additionalProperties: true
 *           example:
 *             name: Abebe Kebede
 *             universityStudentId: WU12345
 *             gender: MALE
 *             regionId: region123
 *             enrollmentYear: 2024
 *         existingData:
 *           type: object
 *           nullable: true
 *           additionalProperties: true
 *           description: Existing student or GPA data used for comparison.
 *         requiresDecision:
 *           type: boolean
 *           example: false
 *         status:
 *           $ref: '#/components/schemas/ImportRowStatus'
 *         decision:
 *           allOf:
 *             - $ref: '#/components/schemas/ImportRowDecision'
 *           nullable: true
 *         errorMessage:
 *           type: string
 *           nullable: true
 *           example: Student region does not exist or is inactive.
 *         processedBy:
 *           type: string
 *           nullable: true
 *         processedAt:
 *           type: string
 *           format: date-time
 *           nullable: true
 *
 *     ImportSuccessResponse:
 *       type: object
 *       properties:
 *         success:
 *           type: boolean
 *           example: true
 *         message:
 *           type: string
 *           example: Operation completed successfully.
 *         data:
 *           type: object
 *           additionalProperties: true
 *
 *     ImportErrorResponse:
 *       type: object
 *       properties:
 *         success:
 *           type: boolean
 *           example: false
 *         message:
 *           type: string
 *           example: Validation failed.
 *
 *     ImportDecisionRequest:
 *       type: object
 *       required:
 *         - decision
 *       properties:
 *         decision:
 *           $ref: '#/components/schemas/ImportRowDecision'
 *
 *     ImportBatchStatistics:
 *       type: object
 *       properties:
 *         totalRows:
 *           type: integer
 *           example: 100
 *         successfulRows:
 *           type: integer
 *           example: 90
 *         failedRows:
 *           type: integer
 *           example: 5
 *         skippedRows:
 *           type: integer
 *           example: 5
 *
 *   responses:
 *     Unauthorized:
 *       description: Authentication is required.
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/ImportErrorResponse'
 *           example:
 *             success: false
 *             message: Unauthorized.
 *
 *     Forbidden:
 *       description: User does not have permission to perform this operation.
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/ImportErrorResponse'
 *           example:
 *             success: false
 *             message: You do not have permission to perform this operation.
 *
 *     NotFound:
 *       description: Requested import batch or row was not found.
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/ImportErrorResponse'
 *           example:
 *             success: false
 *             message: Import batch not found.
 *
 *     ValidationError:
 *       description: Request validation failed.
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/ImportErrorResponse'
 *           example:
 *             success: false
 *             message: Invalid import data.
 */

/**
 * @swagger
 * /api/imports/students:
 *   post:
 *     summary: Upload a bulk student registration file
 *     description: >
 *       Uploads a CSV or XLSX file containing student registration data.
 *       The server parses and validates the file, checks existing students,
 *       and creates an import batch with preview rows. Existing students
 *       require an UPDATE or SKIP decision before processing.
 *       The original uploaded file is not permanently stored.
 *     tags: [Imports]
 *     security:
 *       - cookieAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required:
 *               - file
 *             properties:
 *               file:
 *                 type: string
 *                 format: binary
 *                 description: CSV or XLSX file, maximum 10 MB.
 *     responses:
 *       201:
 *         description: Student import batch created successfully.
 *         content:
 *           application/json:
 *             example:
 *               success: true
 *               message: Student import file uploaded and validated successfully.
 *               data:
 *                 id: batch123
 *                 importType: STUDENT
 *                 fileName: students.xlsx
 *                 fileReference: null
 *                 fileFormat: XLSX
 *                 fileSizeBytes: 24576
 *                 totalRows: 100
 *                 successfulRows: 0
 *                 failedRows: 5
 *                 skippedRows: 0
 *                 status: READY
 *       400:
 *         $ref: '#/components/responses/ValidationError'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       403:
 *         $ref: '#/components/responses/Forbidden'
 *       413:
 *         description: Uploaded file exceeds the 10 MB limit.
 *       500:
 *         description: Internal server error.
 */

/**
 * @swagger
 * /api/imports/semester-gpa:
 *   post:
 *     summary: Upload a bulk semester GPA file
 *     description: >
 *       Uploads semester GPA records in CSV or XLSX format.
 *       The academic year and semester are supplied as multipart form fields.
 *       Existing GPA records require an UPDATE or SKIP decision.
 *     tags: [Imports]
 *     security:
 *       - cookieAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required:
 *               - file
 *               - academicYearId
 *               - semester
 *             properties:
 *               file:
 *                 type: string
 *                 format: binary
 *                 description: CSV or XLSX file, maximum 10 MB.
 *               academicYearId:
 *                 type: string
 *                 example: academicYear123
 *               semester:
 *                 type: string
 *                 enum:
 *                   - FIRST_SEMESTER
 *                   - SECOND_SEMESTER
 *                 example: FIRST_SEMESTER
 *     responses:
 *       201:
 *         description: GPA import batch created successfully.
 *         content:
 *           application/json:
 *             example:
 *               success: true
 *               message: Semester GPA file uploaded and validated successfully.
 *               data:
 *                 id: batch456
 *                 importType: SEMESTER_GPA
 *                 fileName: first-semester-gpa.csv
 *                 fileFormat: CSV
 *                 academicYearId: academicYear123
 *                 semester: FIRST_SEMESTER
 *                 totalRows: 80
 *                 successfulRows: 0
 *                 failedRows: 3
 *                 skippedRows: 0
 *                 status: READY
 *       400:
 *         $ref: '#/components/responses/ValidationError'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       403:
 *         $ref: '#/components/responses/Forbidden'
 *       413:
 *         description: Uploaded file exceeds the 10 MB limit.
 *       500:
 *         description: Internal server error.
 */

/**
 * @swagger
 * /api/imports:
 *   get:
 *     summary: Get import batches
 *     description: >
 *       Returns import batches. ADMIN can view all batches.
 *       COORDINATOR can view only batches uploaded by their account.
 *     tags: [Imports]
 *     security:
 *       - cookieAuth: []
 *     responses:
 *       200:
 *         description: Import batches retrieved successfully.
 *         content:
 *           application/json:
 *             example:
 *               success: true
 *               message: Import batches retrieved successfully.
 *               data:
 *                 - id: batch123
 *                   importType: STUDENT
 *                   fileName: students.xlsx
 *                   fileFormat: XLSX
 *                   totalRows: 100
 *                   successfulRows: 0
 *                   failedRows: 5
 *                   skippedRows: 0
 *                   status: READY
 *                   uploadedBy: coordinator123
 *                   uploadedAt: "2026-12-04T08:00:00.000Z"
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       403:
 *         $ref: '#/components/responses/Forbidden'
 *       500:
 *         description: Internal server error.
 */

/**
 * @swagger
 * /api/imports/{id}:
 *   get:
 *     summary: Get an import batch by ID
 *     description: >
 *       Returns the details and processing statistics of a specific batch.
 *       A coordinator can access only their own batches. ADMIN can access all.
 *     tags: [Imports]
 *     security:
 *       - cookieAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Import batch ID.
 *         example: batch123
 *     responses:
 *       200:
 *         description: Import batch retrieved successfully.
 *         content:
 *           application/json:
 *             example:
 *               success: true
 *               message: Import batch retrieved successfully.
 *               data:
 *                 id: batch123
 *                 importType: STUDENT
 *                 fileName: students.xlsx
 *                 fileFormat: XLSX
 *                 totalRows: 100
 *                 successfulRows: 90
 *                 failedRows: 5
 *                 skippedRows: 5
 *                 status: COMPLETED_WITH_ERRORS
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       403:
 *         $ref: '#/components/responses/Forbidden'
 *       404:
 *         $ref: '#/components/responses/NotFound'
 *       500:
 *         description: Internal server error.
 */

/**
 * @swagger
 * /api/imports/{id}/rows:
 *   get:
 *     summary: Get rows belonging to an import batch
 *     description: >
 *       Returns parsed import rows, including row data, validation status,
 *       existing data snapshots, decisions, and error messages.
 *     tags: [Imports]
 *     security:
 *       - cookieAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Import batch ID.
 *         example: batch123
 *     responses:
 *       200:
 *         description: Import rows retrieved successfully.
 *         content:
 *           application/json:
 *             example:
 *               success: true
 *               message: Import batch rows retrieved successfully.
 *               data:
 *                 - id: row123
 *                   importBatchId: batch123
 *                   rowNumber: 2
 *                   universityStudentId: WU12345
 *                   rowData:
 *                     name: Abebe Kebede
 *                     universityStudentId: WU12345
 *                     gender: MALE
 *                     regionId: region123
 *                     enrollmentYear: 2024
 *                   existingData: null
 *                   requiresDecision: false
 *                   status: PENDING
 *                   decision: null
 *                   errorMessage: null
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       403:
 *         $ref: '#/components/responses/Forbidden'
 *       404:
 *         $ref: '#/components/responses/NotFound'
 *       500:
 *         description: Internal server error.
 */

/**
 * @swagger
 * /api/imports/{batchId}/rows/{rowId}/decision:
 *   patch:
 *     summary: Set a decision for an existing student or GPA record
 *     description: >
 *       Sets UPDATE or SKIP for a row that matches an existing student
 *       or semester GPA record. UPDATE allows the import processor to
 *       replace the existing data. SKIP excludes that row from processing.
 *       A decision is required only when requiresDecision is true.
 *     tags: [Imports]
 *     security:
 *       - cookieAuth: []
 *     parameters:
 *       - in: path
 *         name: batchId
 *         required: true
 *         schema:
 *           type: string
 *         example: batch123
 *       - in: path
 *         name: rowId
 *         required: true
 *         schema:
 *           type: string
 *         example: row123
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/ImportDecisionRequest'
 *           examples:
 *             update:
 *               summary: Update existing record
 *               value:
 *                 decision: UPDATE
 *             skip:
 *               summary: Skip existing record
 *               value:
 *                 decision: SKIP
 *     responses:
 *       200:
 *         description: Row decision saved successfully.
 *         content:
 *           application/json:
 *             example:
 *               success: true
 *               message: Import row decision saved successfully.
 *               data:
 *                 id: row123
 *                 importBatchId: batch123
 *                 rowNumber: 2
 *                 requiresDecision: true
 *                 status: PENDING
 *                 decision: UPDATE
 *       400:
 *         $ref: '#/components/responses/ValidationError'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       403:
 *         $ref: '#/components/responses/Forbidden'
 *       404:
 *         $ref: '#/components/responses/NotFound'
 *       500:
 *         description: Internal server error.
 */

/**
 * @swagger
 * /api/imports/{batchId}/process:
 *   post:
 *     summary: Process an import batch
 *     description: >
 *       Processes all valid pending rows in a READY batch.
 *       Every row requiring a decision must first have UPDATE or SKIP.
 *       New records are created, existing records are updated when UPDATE
 *       is selected, and rows marked SKIP are excluded.
 *       The batch is processed sequentially and its final statistics are
 *       calculated after processing.
 *     tags: [Imports]
 *     security:
 *       - cookieAuth: []
 *     parameters:
 *       - in: path
 *         name: batchId
 *         required: true
 *         schema:
 *           type: string
 *         description: Import batch ID.
 *         example: batch123
 *     responses:
 *       200:
 *         description: Import batch processing completed.
 *         content:
 *           application/json:
 *             example:
 *               success: true
 *               message: Import batch processed successfully.
 *               data:
 *                 batch:
 *                   id: batch123
 *                   importType: STUDENT
 *                   totalRows: 100
 *                   successfulRows: 90
 *                   failedRows: 5
 *                   skippedRows: 5
 *                   status: COMPLETED_WITH_ERRORS
 *                 statistics:
 *                   totalRows: 100
 *                   successfulRows: 90
 *                   failedRows: 5
 *                   skippedRows: 5
 *       400:
 *         description: Batch is not ready or required decisions are missing.
 *         content:
 *           application/json:
 *             example:
 *               success: false
 *               message: Please make decisions for all existing records before processing.
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       403:
 *         $ref: '#/components/responses/Forbidden'
 *       404:
 *         $ref: '#/components/responses/NotFound'
 *       500:
 *         description: Internal server error.
 */
