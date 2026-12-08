import { Router } from "express";
import { requireAuth } from "../../middleware/auth.middleware.js";
import { requireRole } from "../../middleware/role.middleware.js";
import {
  createSchoolDeanAssignmentController,
  getSchoolDeansController,
  getSchoolDeanByIdController,
} from "./school-deans.controller.js";

const router = Router();

router.use(requireAuth);

/**
 * @swagger
 * tags:
 *   name: School Deans
 *   description: School dean management and assignments
 */

/**
 * @swagger
 * /api/school-deans:
 *   get:
 *     summary: Get all school deans
 *     description: Retrieve users with the DEAN role and their active school dean assignments with pagination and optional active-status filtering.
 *     tags: [School Deans]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           minimum: 1
 *           default: 1
 *         description: Page number (defaults to 1).
 *         example: 1
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 100
 *           default: 10
 *         description: Number of records per page (maximum 100).
 *         example: 10
 *       - in: query
 *         name: isActive
 *         schema:
 *           type: string
 *           enum: ["true", "false"]
 *         description: Filter dean accounts by active status.
 *         example: "true"
 *     responses:
 *       200:
 *         description: School deans retrieved successfully
 *         content:
 *           application/json:
 *             example:
 *               success: true
 *               count: 1
 *               data:
 *                 - id: "user_dean_1"
 *                   name: "Dr. Tadesse Bekele"
 *                   email: "tadesse.dean@example.com"
 *                   username: "tadessebekele"
 *                   isActive: true
 *                   createdAt: "2026-11-20T10:00:00.000Z"
 *                   employeeProfile:
 *                     id: "emp_1"
 *                     employeeId: "EMP-101"
 *                     phone: "0911223344"
 *                     jobTitle: "School Dean"
 *                     office: "Computing Building 204"
 *                   schoolDeanAssignments:
 *                     - id: "assign_1"
 *                       assignmentType: "PRIMARY"
 *                       status: "ACTIVE"
 *                       startDate: "2026-12-01T00:00:00.000Z"
 *                       endDate: null
 *                       school:
 *                         id: "school_1"
 *                         code: "SoC"
 *                         name: "School of Computing"
 *               pagination:
 *                 total: 1
 *                 currentPage: 1
 *                 totalPages: 1
 *                 pageSize: 10
 *       400:
 *         description: Validation failed
 *         content:
 *           application/json:
 *             example:
 *               success: false
 *               message: Validation failed.
 *               errors:
 *                 - Limit must be an integer between 1 and 100.
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Insufficient permissions
 *       500:
 *         description: Internal server error
 */
router.get(
  "/",
  requireRole("ADMIN", "SCIENTIFIC_DIRECTOR"),
  getSchoolDeansController
);

/**
 * @swagger
 * /api/school-deans/{id}:
 *   get:
 *     summary: Get school dean by ID
 *     description: Retrieve a single user with the DEAN role by user ID, including employee profile and active school dean assignments.
 *     tags: [School Deans]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Unique dean user ID.
 *         example: "user_dean_1"
 *     responses:
 *       200:
 *         description: School dean retrieved successfully
 *         content:
 *           application/json:
 *             example:
 *               success: true
 *               data:
 *                 id: "user_dean_1"
 *                 name: "Dr. Tadesse Bekele"
 *                 email: "tadesse.dean@example.com"
 *                 username: "tadessebekele"
 *                 isActive: true
 *                 createdAt: "2026-11-20T10:00:00.000Z"
 *                 employeeProfile:
 *                   id: "emp_1"
 *                   employeeId: "EMP-101"
 *                   phone: "0911223344"
 *                   jobTitle: "School Dean"
 *                   office: "Computing Building 204"
 *                 schoolDeanAssignments:
 *                   - id: "assign_1"
 *                     assignmentType: "PRIMARY"
 *                     status: "ACTIVE"
 *                     startDate: "2026-12-01T00:00:00.000Z"
 *                     endDate: null
 *                     school:
 *                       id: "school_1"
 *                       code: "SoC"
 *                       name: "School of Computing"
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Insufficient permissions
 *       404:
 *         description: School Dean not found
 *       500:
 *         description: Internal server error
 */
router.get(
  "/:id",
  requireRole("ADMIN", "SCIENTIFIC_DIRECTOR", "DEAN"),
  getSchoolDeanByIdController
);

/**
 * @swagger
 * /api/school-deans/assignments:
 *   post:
 *     summary: Assign a school dean
 *     description: Create an active school dean assignment for a user with the DEAN role on an active school. Prevents multiple active deans per school or multiple active assignments per user.
 *     tags: [School Deans]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - schoolId
 *               - userId
 *               - assignmentType
 *               - startDate
 *             properties:
 *               schoolId:
 *                 type: string
 *                 example: "school_1"
 *               userId:
 *                 type: string
 *                 example: "user_dean_1"
 *               assignmentType:
 *                 type: string
 *                 enum: [PRIMARY, ACTING]
 *                 example: "PRIMARY"
 *               startDate:
 *                 type: string
 *                 format: date-time
 *                 example: "2026-12-01T00:00:00.000Z"
 *               endDate:
 *                 type: string
 *                 format: date-time
 *                 nullable: true
 *                 example: "2027-12-01T00:00:00.000Z"
 *           example:
 *             schoolId: "school_1"
 *             userId: "user_dean_1"
 *             assignmentType: "PRIMARY"
 *             startDate: "2026-12-01T00:00:00.000Z"
 *     responses:
 *       201:
 *         description: School Dean assigned successfully
 *         content:
 *           application/json:
 *             example:
 *               success: true
 *               message: School Dean assigned successfully.
 *               data:
 *                 id: "assign_1"
 *                 schoolId: "school_1"
 *                 userId: "user_dean_1"
 *                 assignedBy: "user_admin_1"
 *                 assignmentType: "PRIMARY"
 *                 status: "ACTIVE"
 *                 startDate: "2026-12-01T00:00:00.000Z"
 *                 endDate: null
 *                 school:
 *                   id: "school_1"
 *                   code: "SoC"
 *                   name: "School of Computing"
 *                 user:
 *                   id: "user_dean_1"
 *                   name: "Dr. Tadesse Bekele"
 *                   email: "tadesse.dean@example.com"
 *                   role: "DEAN"
 *                 assigner:
 *                   id: "user_admin_1"
 *                   name: "System Admin"
 *                   email: "admin@example.com"
 *       400:
 *         description: Validation failed or invalid school/user status
 *         content:
 *           application/json:
 *             example:
 *               success: false
 *               message: Validation failed.
 *               errors:
 *                 - Start date is required.
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Insufficient permissions
 *       404:
 *         description: School or user not found
 *       409:
 *         description: Active assignment conflict
 *         content:
 *           application/json:
 *             example:
 *               success: false
 *               message: This school already has an active School Dean.
 *       500:
 *         description: Internal server error
 */
router.post(
  "/assignments",
  requireRole("ADMIN"),
  createSchoolDeanAssignmentController
);

export default router;