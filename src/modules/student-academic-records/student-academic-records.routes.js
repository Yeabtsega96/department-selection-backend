
import { Router } from "express";

import {requireAuth} from "../../middleware/auth.middleware.js";
import { requireRole } from "../../middleware/role.middleware.js";

import {
  createStudentAcademicRecordController,
  getStudentAcademicRecordsController,
  getStudentAcademicRecordByIdController,
  updateStudentAcademicRecordController,
  getStudentAcademicRecordCorrectionsController,
} from "./student-academic-records.controller.js";

const router = Router();

router.use(requireAuth);

/**
 * @swagger
 * /api/student-academic-records:
 *   post:
 *     summary: Create a student academic record
 *     description: Record a student's semester GPA for the active academic year. Only active students and the active academic year are accepted.
 *     tags: [Student Academic Records]
 *     security:
 *       - cookieAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - universityStudentId
 *               - academicYearId
 *               - semester
 *               - semesterGPA
 *             properties:
 *               universityStudentId:
 *                 type: string
 *                 example: "WU12345"
 *               academicYearId:
 *                 type: string
 *                 example: "academic-year-uuid"
 *               semester:
 *                 type: string
 *                 enum: [FIRST_SEMESTER, SECOND_SEMESTER]
 *                 example: FIRST_SEMESTER
 *               semesterGPA:
 *                 type: number
 *                 format: float
 *                 example: 3.75
 *     responses:
 *       201:
 *         description: Academic record created successfully.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: Academic record created successfully.
 *                 data:
 *                   $ref: '#/components/schemas/CreatedStudentAcademicRecord'
 *       400:
 *         description: Validation failed.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/AcademicRecordValidationError'
 *       401:
 *         description: Unauthorized.
 *       403:
 *         description: Forbidden. Only Admins can create academic records.
 *       404:
 *         description: Student or academic year not found.
 *       409:
 *         description: Student is inactive, academic year is not active, or a record already exists for this student, academic year, and semester.
 *       500:
 *         description: Internal server error.
 */
router.post("/", requireRole("COORDINATOR"), createStudentAcademicRecordController);

/**
 * @swagger
 * /api/student-academic-records:
 *   get:
 *     summary: Get student academic records
 *     description: Retrieve paginated student academic records with optional filters by student ID, academic year, semester, or student name/ID search.
 *     tags: [Student Academic Records]
 *     security:
 *       - cookieAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           minimum: 1
 *           default: 1
 *         description: Page number.
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 100
 *           default: 10
 *         description: Number of records per page.
 *       - in: query
 *         name: universityStudentId
 *         schema:
 *           type: string
 *         description: Filter records by an exact university student ID.
 *         example: "WU12345"
 *       - in: query
 *         name: academicYearId
 *         schema:
 *           type: string
 *         description: Filter records by academic year ID.
 *         example: "academic-year-uuid"
 *       - in: query
 *         name: semester
 *         schema:
 *           type: string
 *           enum: [FIRST_SEMESTER, SECOND_SEMESTER]
 *         description: Filter records by semester.
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *         description: Search by student name or university student ID.
 *         example: "Abebe"
 *     responses:
 *       200:
 *         description: Student academic records retrieved successfully.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: Student academic records retrieved successfully.
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/StudentAcademicRecordListItem'
 *                 pagination:
 *                   $ref: '#/components/schemas/StudentAcademicRecordPagination'
 *       401:
 *         description: Unauthorized.
 *       403:
 *         description: Forbidden. Only Admins can access academic records.
 *       500:
 *         description: Internal server error.
 */
router.get("/", requireRole("COORDINATOR", "ADMIN"), getStudentAcademicRecordsController);

/**
 * @swagger
 * /api/student-academic-records/{id}:
 *   get:
 *     summary: Get student academic record by ID
 *     description: Retrieve a specific academic record, including student details, academic year information, recorder information, and correction history.
 *     tags: [Student Academic Records]
 *     security:
 *       - cookieAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Student academic record ID.
 *         example: "record-uuid"
 *     responses:
 *       200:
 *         description: Student academic record retrieved successfully.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: Student academic record retrieved successfully.
 *                 data:
 *                   $ref: '#/components/schemas/StudentAcademicRecordDetail'
 *       401:
 *         description: Unauthorized.
 *       403:
 *         description: Forbidden. Only Admins can access academic records.
 *       404:
 *         description: Student academic record not found.
 *       500:
 *         description: Internal server error.
 */
router.get("/:id",requireRole("COORDINATOR", "ADMIN"), getStudentAcademicRecordByIdController);

/**
 * @swagger
 * /api/student-academic-records/{id}:
 *   put:
 *     summary: Update student academic record
 *     description: Correct the semester GPA of an existing academic record and save the correction history. The authenticated Admin is recorded as the corrector.
 *     tags: [Student Academic Records]
 *     security:
 *       - cookieAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Student academic record ID.
 *         example: "record-uuid"
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - semesterGPA
 *               - reason
 *             properties:
 *               semesterGPA:
 *                 type: number
 *                 format: float
 *                 example: 3.85
 *               reason:
 *                 type: string
 *                 example: "Correction after verification of the official grade report."
 *     responses:
 *       200:
 *         description: Student academic record updated successfully.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: Student academic record updated successfully.
 *                 data:
 *                   type: object
 *                   properties:
 *                     academicRecord:
 *                       $ref: '#/components/schemas/UpdatedStudentAcademicRecord'
 *                     correction:
 *                       $ref: '#/components/schemas/StudentAcademicRecordCorrection'
 *       400:
 *         description: Validation failed.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/AcademicRecordValidationError'
 *       401:
 *         description: Unauthorized.
 *       403:
 *         description: Forbidden. Only Admins can update academic records.
 *       404:
 *         description: Student academic record not found.
 *       409:
 *         description: The new GPA must be different from the existing GPA.
 *       500:
 *         description: Internal server error.
 */
router.put("/:id",requireRole("COORDINATOR", "ADMIN"), updateStudentAcademicRecordController);

/**
 * @swagger
 * /api/student-academic-records/{id}/corrections:
 *   get:
 *     summary: Get academic record correction history
 *     description: Retrieve all GPA corrections made to a specific student academic record, ordered from newest to oldest.
 *     tags: [Student Academic Records]
 *     security:
 *       - cookieAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Student academic record ID.
 *         example: "record-uuid"
 *     responses:
 *       200:
 *         description: Student academic record corrections retrieved successfully.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: Student academic record corrections retrieved successfully.
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/StudentAcademicRecordCorrection'
 *       401:
 *         description: Unauthorized.
 *       403:
 *         description: Forbidden. Only Admins can access correction history.
 *       404:
 *         description: Student academic record not found.
 *       500:
 *         description: Internal server error.
 */
router.get("/:id/corrections", requireRole("COORDINATOR"), getStudentAcademicRecordCorrectionsController);

export default router;
