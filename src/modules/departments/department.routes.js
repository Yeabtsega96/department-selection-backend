
import { Router } from "express";

import { requireAuth } from "../../middleware/auth.middleware.js";
import { requireRole } from "../../middleware/role.middleware.js";

import {
    createDepartmentController,
    getDepartmentByIdController,
    getDepartmentsController,
    updateDepartmentController,
    updateDepartmentByHeadController,
    getMyDepartmentController,
    deactivateDepartmentController,
    deleteDepartmentController,
    getAllDepartmentsController,
    activateDepartmentController
} from "./department.controller.js";

const router = Router();




router.get("/", getDepartmentsController);

router.get(
  "/admin/all",
  requireAuth,
  requireRole("ADMIN"),
  getAllDepartmentsController,
);


router.post(
    "/",
    requireAuth,
    requireRole("ADMIN"),
    createDepartmentController
);



router.get(
    "/my",
    requireAuth,
    requireRole("DEPARTMENT_HEAD"),
    getMyDepartmentController
);



router.patch(
    "/my",
    requireAuth,
    requireRole("DEPARTMENT_HEAD"),
    updateDepartmentByHeadController
);


router.get("/:id", getDepartmentByIdController);


router.patch(
    "/:id",
    requireAuth,
    requireRole("ADMIN"),
    updateDepartmentController
);

router.patch(
  "/:id/deactivate",
  requireAuth,
  requireRole("ADMIN"),
  deactivateDepartmentController
);

router.patch(
  "/:id/activate",
  requireAuth,
  requireRole("ADMIN"),
  activateDepartmentController,
);


router.delete(
  "/:id",
  requireAuth,
  requireRole("ADMIN"),
  deleteDepartmentController
);
/**
 * @swagger
 * tags:
 *   name: Departments
 *   description: Public department information and department management
 */

/**
 * @swagger
 * /api/departments:
 *   get:
 *     summary: Get all active departments
 *     description: |
 *       Public endpoint. Retrieves all active departments, including
 *       their campus, school, and active department-head assignments.
 *     tags: [Departments]
 *     responses:
 *       200:
 *         description: Departments retrieved successfully.
 *         content:
 *           application/json:
 *             example:
 *               success: true
 *               count: 1
 *               data:
 *                 - id: "dept_123"
 *                   name: "Computer Science"
 *                   code: "CS"
 *                   campusId: "campus_123"
 *                   schoolId: "school_123"
 *                   isActive: true
 *                   campus:
 *                     id: "campus_123"
 *                     code: "MAIN"
 *                     name: "Main Campus"
 *                   school:
 *                     id: "school_123"
 *                     code: "SCE"
 *                     name: "School of Computing and Engineering"
 *                   headAssignments:
 *                     - id: "assignment_123"
 *                       assignmentType: "PRIMARY"
 *                       startDate: "2026-01-01T00:00:00.000Z"
 *                       user:
 *                         id: "user_123"
 *                         name: "Example Department Head"
 */

/**
 * @swagger
 * /api/departments/{id}:
 *   get:
 *     summary: Get an active department by ID
 *     description: |
 *       Public endpoint. Retrieves one active department by its ID,
 *       including its campus, school, and active department-head assignments.
 *     tags: [Departments]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Department ID.
 *     responses:
 *       200:
 *         description: Department retrieved successfully.
 *         content:
 *           application/json:
 *             example:
 *               success: true
 *               data:
 *                 id: "dept_123"
 *                 name: "Computer Science"
 *                 code: "CS"
 *                 campusId: "campus_123"
 *                 schoolId: "school_123"
 *                 isActive: true
 *                 campus:
 *                   id: "campus_123"
 *                   code: "MAIN"
 *                   name: "Main Campus"
 *                 school:
 *                   id: "school_123"
 *                   code: "SCE"
 *                   name: "School of Computing and Engineering"
 *                 headAssignments:
 *                   - id: "assignment_123"
 *                     assignmentType: "PRIMARY"
 *                     startDate: "2026-01-01T00:00:00.000Z"
 *                     user:
 *                       id: "user_123"
 *                       name: "Example Department Head"
 *       404:
 *         description: Department not found or inactive.
 */

/**
 * @swagger
 * /api/departments/admin:
 *   get:
 *     summary: Get all departments for admin
 *     description: |
 *       Retrieves all departments, including active and inactive departments.
 *       Accessible only by ADMIN.
 *     tags: [Departments]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Departments retrieved successfully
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
 *                   example: Departments retrieved successfully.
 *                 data:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       id:
 *                         type: string
 *                         example: cmxdepartment123
 *                       code:
 *                         type: string
 *                         example: CS
 *                       name:
 *                         type: string
 *                         example: Computer Science
 *                       isActive:
 *                         type: boolean
 *                         example: false
 *                       campus:
 *                         type: object
 *                         properties:
 *                           id:
 *                             type: string
 *                           code:
 *                             type: string
 *                           name:
 *                             type: string
 *                       school:
 *                         type: object
 *                         properties:
 *                           id:
 *                             type: string
 *                           code:
 *                             type: string
 *                           name:
 *                             type: string
 *                       headAssignments:
 *                         type: array
 *                         items:
 *                           type: object
 *                           properties:
 *                             id:
 *                               type: string
 *                             assignmentType:
 *                               type: string
 *                               example: PRIMARY
 *                             startDate:
 *                               type: string
 *                               format: date-time
 *                             user:
 *                               type: object
 *                               properties:
 *                                 id:
 *                                   type: string
 *                                 name:
 *                                   type: string
 *       401:
 *         description: Authentication required
 *       403:
 *         description: ADMIN role required
 */

/**
 * @swagger
 * /api/departments/{id}/activate:
 *   patch:
 *     summary: Activate a department
 *     description: Reactivates an inactive department. Accessible only by ADMIN.
 *     tags: [Departments]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Department ID
 *     responses:
 *       200:
 *         description: Department activated successfully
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
 *                   example: Department activated successfully.
 *                 data:
 *                   type: object
 *                   properties:
 *                     id:
 *                       type: string
 *                       example: cmxdepartment123
 *                     name:
 *                       type: string
 *                       example: Computer Science
 *                     isActive:
 *                       type: boolean
 *                       example: true
 *       400:
 *         description: Invalid department ID
 *       401:
 *         description: Authentication required
 *       403:
 *         description: ADMIN role required
 *       404:
 *         description: Department not found
 *       409:
 *         description: Department is already active
 */

/**
 * @swagger
 * /api/departments:
 *   post:
 *     summary: Create a department
 *     description: Allows an authenticated ADMIN to create a department.
 *     tags: [Departments]
 *     security:
 *       - cookieAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *               - code
 *               - campusId
 *               - schoolId
 *             properties:
 *               name:
 *                 type: string
 *                 example: Computer Science
 *               code:
 *                 type: string
 *                 example: CS
 *               campusId:
 *                 type: string
 *                 example: campus_123
 *               schoolId:
 *                 type: string
 *                 example: school_123
 *           example:
 *             name: Computer Science
 *             code: CS
 *             campusId: campus_123
 *             schoolId: school_123
 *     responses:
 *       201:
 *         description: Department created successfully.
 *         content:
 *           application/json:
 *             example:
 *               success: true
 *               message: Department created successfully.
 *               data:
 *                 id: "dept_123"
 *                 name: Computer Science
 *                 code: CS
 *                 campusId: campus_123
 *                 schoolId: school_123
 *                 isActive: true
 *       400:
 *         description: Validation failed.
 *       401:
 *         description: Authentication required.
 *       403:
 *         description: ADMIN role required.
 *       404:
 *         description: Campus or school not found.
 *       409:
 *         description: Department code already exists.
 */

/**
 * @swagger
 * /api/departments/my:
 *   get:
 *     summary: Get my assigned department
 *     description: |
 *       Retrieves the active department assigned to the authenticated
 *       Department Head. The response includes campus information and
 *       active department-head assignments.
 *     tags: [Departments]
 *     security:
 *       - cookieAuth: []
 *     responses:
 *       200:
 *         description: Assigned department retrieved successfully.
 *         content:
 *           application/json:
 *             example:
 *               success: true
 *               data:
 *                 id: "dept_123"
 *                 name: Computer Science
 *                 code: CS
 *                 campus:
 *                   id: "campus_123"
 *                   code: MAIN
 *                   name: Main Campus
 *                 headAssignments:
 *                   - id: "assignment_123"
 *                     assignmentType: PRIMARY
 *                     user:
 *                       id: "user_123"
 *                       name: Example Department Head
 *                       username: example.head
 *       401:
 *         description: Authentication required.
 *       403:
 *         description: DEPARTMENT_HEAD role required.
 *       404:
 *         description: No active department assignment found.
 */

/**
 * @swagger
 * /api/departments/my:
 *   patch:
 *     summary: Update my assigned department
 *     description: |
 *       Allows an authenticated Department Head to update information
 *       for their active assigned department.
 *     tags: [Departments]
 *     security:
 *       - cookieAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             description: Fields accepted by the Department Head update validator.
 *           example:
 *             name: Computer Science
 *     responses:
 *       200:
 *         description: Department information updated successfully.
 *         content:
 *           application/json:
 *             example:
 *               success: true
 *               message: Department information updated successfully.
 *               data:
 *                 id: "dept_123"
 *                 name: Computer Science
 *                 code: CS
 *                 campusId: campus_123
 *                 schoolId: school_123
 *       400:
 *         description: Validation failed.
 *       401:
 *         description: Authentication required.
 *       403:
 *         description: DEPARTMENT_HEAD role required or no active assignment.
 */

/**
 * @swagger
 * /api/departments/{id}:
 *   patch:
 *     summary: Update a department
 *     description: Allows an authenticated ADMIN to update a department by ID.
 *     tags: [Departments]
 *     security:
 *       - cookieAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Department ID.
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             description: Fields accepted by the department update validator.
 *             properties:
 *               name:
 *                 type: string
 *                 example: Software Engineering
 *               code:
 *                 type: string
 *                 example: SE
 *               campusId:
 *                 type: string
 *                 example: campus_123
 *               schoolId:
 *                 type: string
 *                 example: school_123
 *               isActive:
 *                 type: boolean
 *                 example: true
 *           example:
 *             name: Software Engineering
 *             code: SE
 *             campusId: campus_123
 *             schoolId: school_123
 *             isActive: true
 *     responses:
 *       200:
 *         description: Department updated successfully.
 *         content:
 *           application/json:
 *             example:
 *               success: true
 *               message: Department updated successfully.
 *               data:
 *                 id: "dept_123"
 *                 name: Software Engineering
 *                 code: SE
 *                 campusId: campus_123
 *                 schoolId: school_123
 *                 isActive: true
 *       400:
 *         description: Validation failed.
 *       401:
 *         description: Authentication required.
 *       403:
 *         description: ADMIN role required.
 *       404:
 *         description: Department, campus, or school not found.
 *       409:
 *         description: Department code already exists.
 */

/**
 * @swagger
 * /api/departments/{id}/deactivate:
 *   patch:
 *     summary: Deactivate a department
 *     tags: [Departments]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Department ID
 *     responses:
 *       200:
 *         description: Department deactivated successfully
 *       404:
 *         description: Department not found
 *       409:
 *         description: Department is already inactive
 *       401:
 *         description: Authentication required
 *       403:
 *         description: Forbidden
 */


/**
 * @swagger
 * /api/departments/{id}:
 *   delete:
 *     summary: Permanently delete a department
 *     tags: [Departments]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Department ID
 *     responses:
 *       200:
 *         description: Department permanently deleted
 *       404:
 *         description: Department not found
 *       409:
 *         description: Department has related records and cannot be deleted
 *       401:
 *         description: Authentication required
 *       403:
 *         description: Forbidden
 */

export default router;