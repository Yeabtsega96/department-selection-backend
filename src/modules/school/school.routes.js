
import { Router } from "express";
import { requireAuth } from "../../middleware/auth.middleware.js";
import { requireRole } from "../../middleware/role.middleware.js";

import {
  createSchoolController,
  getSchoolsController,
  getSchoolByIdController,
  updateSchoolController,
  updateSchoolStatusController,
  deleteSchoolController,
} from "./school.controller.js";

/**
 * @swagger
 * tags:
 *   name: Schools
 *   description: School management and administration
 *
 * components:
 *   schemas:
 *     School:
 *       type: object
 *       properties:
 *         id:
 *           type: string
 *           example: "cm123school456"
 *         code:
 *           type: string
 *           example: "SCS"
 *         name:
 *           type: string
 *           example: "School of Computing and Software"
 *         description:
 *           type: string
 *           nullable: true
 *           example: "Provides computer science and software education."
 *         vision:
 *           type: string
 *           nullable: true
 *           example: "To become a center of excellence in computing."
 *         mission:
 *           type: string
 *           nullable: true
 *           example: "Deliver quality computing education."
 *         objectives:
 *           type: string
 *           nullable: true
 *           example: "Promote teaching, research and innovation."
 *         isActive:
 *           type: boolean
 *           example: true
 *         createdAt:
 *           type: string
 *           format: date-time
 *         updatedAt:
 *           type: string
 *           format: date-time
 *         _count:
 *           type: object
 *           properties:
 *             departments:
 *               type: integer
 *               example: 5
 *
 *     SchoolDepartment:
 *       type: object
 *       properties:
 *         id:
 *           type: string
 *           example: "cm123department456"
 *         name:
 *           type: string
 *           example: "Computer Science"
 *
 *     CreateSchoolInput:
 *       type: object
 *       required:
 *         - code
 *         - name
 *       properties:
 *         code:
 *           type: string
 *           minLength: 2
 *           example: "SCS"
 *         name:
 *           type: string
 *           minLength: 2
 *           example: "School of Computing and Software"
 *         description:
 *           type: string
 *           nullable: true
 *           example: "Provides computing and software education."
 *         vision:
 *           type: string
 *           nullable: true
 *           example: "To become a leading computing school."
 *         mission:
 *           type: string
 *           nullable: true
 *           example: "Provide quality education and research."
 *         objectives:
 *           type: string
 *           nullable: true
 *           example: "Develop skilled computing professionals."
 *         isActive:
 *           type: boolean
 *           default: true
 *           example: true
 *
 *     UpdateSchoolInput:
 *       type: object
 *       minProperties: 1
 *       properties:
 *         code:
 *           type: string
 *           minLength: 2
 *           example: "SCS"
 *         name:
 *           type: string
 *           minLength: 2
 *           example: "School of Computing"
 *         description:
 *           type: string
 *           nullable: true
 *           example: "Updated school description."
 *         vision:
 *           type: string
 *           nullable: true
 *           example: "Updated school vision."
 *         mission:
 *           type: string
 *           nullable: true
 *           example: "Updated school mission."
 *         objectives:
 *           type: string
 *           nullable: true
 *           example: "Updated school objectives."
 *
 *     UpdateSchoolStatusInput:
 *       type: object
 *       required:
 *         - isActive
 *       properties:
 *         isActive:
 *           type: boolean
 *           example: false
 *
 *     SchoolSuccessResponse:
 *       type: object
 *       properties:
 *         success:
 *           type: boolean
 *           example: true
 *         message:
 *           type: string
 *           example: "School retrieved successfully."
 *         data:
 *           $ref: "#/components/schemas/School"
 *
 *     ValidationError:
 *       type: object
 *       properties:
 *         success:
 *           type: boolean
 *           example: false
 *         message:
 *           type: string
 *           example: "Validation failed."
 *         errors:
 *           type: array
 *           items:
 *             type: string
 *           example:
 *             - "School code must be at least 2 characters long."
 *
 *     ErrorResponse:
 *       type: object
 *       properties:
 *         success:
 *           type: boolean
 *           example: false
 *         message:
 *           type: string
 *           example: "School not found."
 *
 *   securitySchemes:
 *     bearerAuth:
 *       type: http
 *       scheme: bearer
 *       bearerFormat: JWT
 */

/**
 * @swagger
 * /api/schools:
 *   post:
 *     summary: Create a new school
 *     description: Creates a school. Only ADMIN users are authorized.
 *     tags: [Schools]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: "#/components/schemas/CreateSchoolInput"
 *           example:
 *             code: "SCS"
 *             name: "School of Computing and Software"
 *             description: "Provides computing and software education."
 *             vision: "To become a leading computing school."
 *             mission: "Provide quality education and research."
 *             objectives: "Develop skilled computing professionals."
 *             isActive: true
 *     responses:
 *       201:
 *         description: School created successfully.
 *         content:
 *           application/json:
 *             example:
 *               success: true
 *               message: "School created successfully."
 *               data:
 *                 id: "cm123school456"
 *                 code: "SCS"
 *                 name: "School of Computing and Software"
 *                 description: "Provides computing and software education."
 *                 vision: "To become a leading computing school."
 *                 mission: "Provide quality education and research."
 *                 objectives: "Develop skilled computing professionals."
 *                 isActive: true
 *                 _count:
 *                   departments: 0
 *       400:
 *         description: Validation failed.
 *         content:
 *           application/json:
 *             example:
 *               success: false
 *               message: "Validation failed."
 *               errors:
 *                 - "School code must be at least 2 characters long."
 *       401:
 *         description: Authentication required.
 *       403:
 *         description: Only ADMIN users can create schools.
 *       409:
 *         description: A school with this code already exists.
 *         content:
 *           application/json:
 *             example:
 *               success: false
 *               message: "A school with this code already exists."
 */

/**
 * @swagger
 * /api/schools:
 *   get:
 *     summary: Get all schools
 *     description: Retrieves schools with pagination, search and active-status filtering.
 *     tags: [Schools]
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
 *         example: 1
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 100
 *           default: 10
 *         description: Number of schools per page.
 *         example: 10
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *         description: Search by school code, name or description.
 *         example: "Computing"
 *       - in: query
 *         name: isActive
 *         schema:
 *           type: boolean
 *         description: Filter schools by active status.
 *         example: true
 *     responses:
 *       200:
 *         description: Schools retrieved successfully.
 *         content:
 *           application/json:
 *             example:
 *               success: true
 *               message: "Schools retrieved successfully."
 *               data:
 *                 - id: "cm123school456"
 *                   code: "SCS"
 *                   name: "School of Computing and Software"
 *                   isActive: true
 *                   _count:
 *                     departments: 5
 *               pagination:
 *                 page: 1
 *                 limit: 10
 *                 total: 25
 *                 totalPages: 3
 *       400:
 *         description: Invalid query parameters.
 *         content:
 *           application/json:
 *             example:
 *               success: false
 *               message: "Invalid query parameters."
 *               errors:
 *                 - "limit must be an integer between 1 and 100."
 *       401:
 *         description: Authentication required.
 */

/**
 * @swagger
 * /api/schools/{id}:
 *   get:
 *     summary: Get a school by ID
 *     description: Retrieves school details, its departments and department count.
 *     tags: [Schools]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: School ID.
 *         example: "cm123school456"
 *     responses:
 *       200:
 *         description: School retrieved successfully.
 *         content:
 *           application/json:
 *             example:
 *               success: true
 *               message: "School retrieved successfully."
 *               data:
 *                 id: "cm123school456"
 *                 code: "SCS"
 *                 name: "School of Computing and Software"
 *                 description: "Provides computing education."
 *                 isActive: true
 *                 departments:
 *                   - id: "cm123department456"
 *                     name: "Computer Science"
 *                   - id: "cm123department789"
 *                     name: "Information Technology"
 *                 _count:
 *                   departments: 2
 *       401:
 *         description: Authentication required.
 *       404:
 *         description: School not found.
 *         content:
 *           application/json:
 *             example:
 *               success: false
 *               message: "School not found."
 */

/**
 * @swagger
 * /api/schools/{id}:
 *   patch:
 *     summary: Update school information
 *     description: Updates school details. Only ADMIN users are authorized.
 *     tags: [Schools]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: School ID.
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: "#/components/schemas/UpdateSchoolInput"
 *           example:
 *             name: "School of Computing and Informatics"
 *             description: "Updated school description."
 *             vision: "Updated school vision."
 *     responses:
 *       200:
 *         description: School updated successfully.
 *         content:
 *           application/json:
 *             example:
 *               success: true
 *               message: "School updated successfully."
 *               data:
 *                 id: "cm123school456"
 *                 code: "SCS"
 *                 name: "School of Computing and Informatics"
 *                 isActive: true
 *                 _count:
 *                   departments: 5
 *       400:
 *         description: Validation failed or no update fields provided.
 *       401:
 *         description: Authentication required.
 *       403:
 *         description: Only ADMIN users can update schools.
 *       404:
 *         description: School not found.
 *       409:
 *         description: School code already exists.
 */

/**
 * @swagger
 * /api/schools/{id}/status:
 *   patch:
 *     summary: Activate or deactivate a school
 *     description: Updates the active status of a school. Only ADMIN users are authorized.
 *     tags: [Schools]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: School ID.
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: "#/components/schemas/UpdateSchoolStatusInput"
 *           example:
 *             isActive: false
 *     responses:
 *       200:
 *         description: School status updated successfully.
 *         content:
 *           application/json:
 *             examples:
 *               activated:
 *                 summary: School activated
 *                 value:
 *                   success: true
 *                   message: "School activated successfully."
 *                   data:
 *                     id: "cm123school456"
 *                     code: "SCS"
 *                     name: "School of Computing and Software"
 *                     isActive: true
 *                     _count:
 *                       departments: 5
 *               deactivated:
 *                 summary: School deactivated
 *                 value:
 *                   success: true
 *                   message: "School deactivated successfully."
 *                   data:
 *                     id: "cm123school456"
 *                     code: "SCS"
 *                     name: "School of Computing and Software"
 *                     isActive: false
 *                     _count:
 *                       departments: 5
 *       400:
 *         description: Invalid status value.
 *       401:
 *         description: Authentication required.
 *       403:
 *         description: Only ADMIN users can update school status.
 *       404:
 *         description: School not found.
 */

/**
 * @swagger
 * /api/schools/{id}:
 *   delete:
 *     summary: Delete a school
 *     description: Deletes a school only if it has no assigned departments. Only ADMIN users are authorized.
 *     tags: [Schools]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: School ID.
 *     responses:
 *       200:
 *         description: School deleted successfully.
 *         content:
 *           application/json:
 *             example:
 *               success: true
 *               message: "School deleted successfully."
 *               data:
 *                 id: "cm123school456"
 *       401:
 *         description: Authentication required.
 *       403:
 *         description: Only ADMIN users can delete schools.
 *       404:
 *         description: School not found.
 *       409:
 *         description: Cannot delete a school with assigned departments.
 *         content:
 *           application/json:
 *             example:
 *               success: false
 *               message: "Cannot delete school because it has assigned departments."
 */

const router = Router();

router.use(requireAuth);

router.post("/", requireRole("ADMIN"), createSchoolController);
router.get("/", getSchoolsController);
router.get("/:id", getSchoolByIdController);
router.patch("/:id", requireRole("ADMIN"), updateSchoolController);
router.patch("/:id/status", requireRole("ADMIN"), updateSchoolStatusController);
router.delete("/:id", requireRole("ADMIN"), deleteSchoolController);

export default router;
