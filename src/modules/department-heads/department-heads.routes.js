
import { Router } from "express";

import { requireAuth } from "../../middleware/auth.middleware.js";
import { requireRole } from "../../middleware/role.middleware.js";

import {
  createDepartmentHeadAssignmentController,
  getDepartmentHeadsController,
  getDepartmentHeadByIdController,
} from "./department-heads.controller.js";

const router = Router();

// All routes require authentication
router.use(requireAuth);

/**
 * @swagger
 * /api/department-heads:
 *   get:
 *     summary: Get all Department Heads
 *     description: Retrieve a paginated list of Department Heads, including employee profiles and active department assignments.
 *     tags: [Department Heads]
 *     security:
 *       - bearerAuth: []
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
 *         name: isActive
 *         schema:
 *           type: boolean
 *         description: Filter Department Heads by account status.
 *     responses:
 *       200:
 *         description: Department Heads retrieved successfully.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 count:
 *                   type: integer
 *                   example: 10
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/DepartmentHead'
 *                 pagination:
 *                   $ref: '#/components/schemas/DepartmentHeadPagination'
 *             example:
 *               success: true
 *               count: 1
 *               data:
 *                 - id: "user-uuid"
 *                   name: "Abebe Kebede"
 *                   email: "abebe@university.edu"
 *                   username: "abebe123"
 *                   isActive: true
 *                   createdAt: "2026-12-01T10:00:00.000Z"
 *                   employeeProfile:
 *                     id: "profile-uuid"
 *                     employeeId: "EMP-001"
 *                   departmentHeadAssignments:
 *                     - id: "assignment-uuid"
 *                       assignmentType: "PRIMARY"
 *                       status: "ACTIVE"
 *                       startDate: "2026-12-01T00:00:00.000Z"
 *                       department:
 *                         id: "department-uuid"
 *                         code: "CS"
 *                         name: "Computer Science"
 *               pagination:
 *                 total: 1
 *                 currentPage: 1
 *                 totalPage: 1
 *                 pageSize: 10
 *       400:
 *         description: Validation failed.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ValidationError'
 *       401:
 *         description: Unauthorized. Authentication is required.
 *       403:
 *         description: Forbidden. Insufficient permissions.
 *       500:
 *         description: Internal server error.
 */
router.get(
  "/",
  requireRole("ADMIN", "SCIENTIFIC_DIRECTOR", "SCHOOL_DEAN"),
  getDepartmentHeadsController,
);

/**
 * @swagger
 * /api/department-heads/{id}:
 *   get:
 *     summary: Get Department Head by ID
 *     description: Retrieve a Department Head by their user ID, including employee profile information and active department assignments.
 *     tags: [Department Heads]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Department Head user ID.
 *         example: "user-uuid"
 *     responses:
 *       200:
 *         description: Department Head retrieved successfully.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   $ref: '#/components/schemas/DepartmentHead'
 *       401:
 *         description: Unauthorized. Authentication is required.
 *       403:
 *         description: Forbidden. Insufficient permissions.
 *       404:
 *         description: Department Head not found.
 *       500:
 *         description: Internal server error.
 */
router.get(
  "/:id",
  requireRole("ADMIN", "SCIENTIFIC_DIRECTOR", "SCHOOL_DEAN"),
  getDepartmentHeadByIdController,
);

/**
 * @swagger
 * /api/department-heads/assignments:
 *   post:
 *     summary: Create Department Head Assignment
 *     description: Assign an active Department Head to an active department. Only Admins can perform this operation. A department can have only one active PRIMARY assignment.
 *     tags: [Department Heads]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - departmentId
 *               - userId
 *               - assignmentType
 *               - startDate
 *             properties:
 *               departmentId:
 *                 type: string
 *                 example: "department-uuid"
 *               userId:
 *                 type: string
 *                 description: ID of an existing active user with the DEPARTMENT_HEAD role.
 *                 example: "user-uuid"
 *               assignmentType:
 *                 type: string
 *                 enum: [PRIMARY, ACTING]
 *                 example: PRIMARY
 *               startDate:
 *                 type: string
 *                 format: date-time
 *                 example: "2026-12-01T00:00:00.000Z"
 *     responses:
 *       201:
 *         description: Department Head assigned successfully.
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
 *                   example: Department Head assigned successfully.
 *                 data:
 *                   $ref: '#/components/schemas/DepartmentHeadAssignment'
 *       400:
 *         description: Validation failed, inactive department, inactive user, or selected user is not a Department Head.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ValidationError'
 *       401:
 *         description: Unauthorized. Authentication is required.
 *       403:
 *         description: Forbidden. Only Admins can create assignments.
 *       404:
 *         description: Department or user not found.
 *       409:
 *         description: The department already has an active PRIMARY Department Head.
 *       500:
 *         description: Internal server error.
 */
router.post(
  "/assignments",
  requireRole("ADMIN"),
  createDepartmentHeadAssignmentController,
);

export default router;
