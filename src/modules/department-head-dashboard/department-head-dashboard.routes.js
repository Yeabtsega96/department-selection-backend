
import { Router } from "express";

import {
  getDepartmentHeadDashboardController,
} from "./department-head-dashboard.controller.js";

import { requireAuth } from "../../middleware/auth.middleware.js";
import { requireRole } from "../../middleware/role.middleware.js";

const router = Router();

// All dashboard routes require authentication.
router.use(requireAuth);

// Department Head Dashboard
router.get(
  "/",
  requireRole("DEPARTMENT_HEAD"),
  getDepartmentHeadDashboardController
);

export default router;




/**
 * @swagger
 * tags:
 *   name: Department Head Dashboard
 *   description: Dashboard overview for department heads
 *
 * components:
 *   schemas:
 *     DepartmentHeadDashboardDepartment:
 *       type: object
 *       properties:
 *         id:
 *           type: string
 *           example: "cmdepartment123"
 *         code:
 *           type: string
 *           example: "CS"
 *         name:
 *           type: string
 *           example: "Computer Science"
 *         isActive:
 *           type: boolean
 *           example: true
 *         school:
 *           type: object
 *           nullable: true
 *           properties:
 *             id:
 *               type: string
 *               example: "cmschool123"
 *             name:
 *               type: string
 *               example: "School of Computing"
 *         campus:
 *           type: object
 *           properties:
 *             id:
 *               type: string
 *               example: "cmcampus123"
 *             name:
 *               type: string
 *               example: "Main Campus"
 *
 *     DepartmentHeadDashboardSelectionPeriod:
 *       type: object
 *       properties:
 *         id:
 *           type: string
 *           example: "cmperiod123"
 *         name:
 *           type: string
 *           example: "2026 Regular Selection"
 *         type:
 *           type: string
 *           enum: [REGULAR, ADDITIONAL, SPECIAL]
 *         status:
 *           type: string
 *           enum: [DRAFT, UPCOMING, OPEN, CLOSED, COMPLETED, CANCELLED]
 *         academicYear:
 *           type: object
 *           properties:
 *             id:
 *               type: string
 *             name:
 *               type: string
 *               example: "2026/2027"
 *
 *     DepartmentHeadDashboardPublishedVersion:
 *       type: object
 *       properties:
 *         id:
 *           type: string
 *           example: "cmversion123"
 *         versionNumber:
 *           type: integer
 *           example: 1
 *         status:
 *           type: string
 *           enum: [PUBLISHED]
 *         approvedAt:
 *           type: string
 *           format: date-time
 *         createdAt:
 *           type: string
 *           format: date-time
 *
 *     DepartmentHeadDashboardCapacity:
 *       type: object
 *       properties:
 *         proposedCapacity:
 *           type: integer
 *           nullable: true
 *           example: 100
 *         approvedCapacity:
 *           type: integer
 *           example: 100
 *         remainingCapacity:
 *           type: integer
 *           example: 15
 *         configurationStatus:
 *           type: string
 *           nullable: true
 *           enum: [DRAFT, PENDING_APPROVAL, APPROVED, REJECTED, null]
 *
 *     DepartmentHeadDashboardStatistics:
 *       type: object
 *       properties:
 *         totalAllocatedStudents:
 *           type: integer
 *           example: 85
 *         allocationsByStatus:
 *           type: array
 *           items:
 *             type: object
 *             properties:
 *               status:
 *                 type: string
 *                 example: ALLOCATED
 *               count:
 *                 type: integer
 *                 example: 85
 *         allocationsByPreference:
 *           type: array
 *           items:
 *             type: object
 *             properties:
 *               preferenceRank:
 *                 type: integer
 *                 nullable: true
 *                 example: 1
 *               count:
 *                 type: integer
 *                 example: 50
 *
 *     DepartmentHeadDashboardResponse:
 *       type: object
 *       properties:
 *         success:
 *           type: boolean
 *           example: true
 *         message:
 *           type: string
 *           example: Department head dashboard retrieved successfully.
 *         data:
 *           type: object
 *           properties:
 *             department:
 *               $ref: '#/components/schemas/DepartmentHeadDashboardDepartment'
 *             assignment:
 *               type: object
 *               properties:
 *                 type:
 *                   type: string
 *                   enum: [PRIMARY, ACTING]
 *                 startDate:
 *                   type: string
 *                   format: date-time
 *                 endDate:
 *                   type: string
 *                   format: date-time
 *                   nullable: true
 *             selectionPeriod:
 *               allOf:
 *                 - $ref: '#/components/schemas/DepartmentHeadDashboardSelectionPeriod'
 *               nullable: true
 *             publishedVersion:
 *               allOf:
 *                 - $ref: '#/components/schemas/DepartmentHeadDashboardPublishedVersion'
 *               nullable: true
 *             capacity:
 *               $ref: '#/components/schemas/DepartmentHeadDashboardCapacity'
 *             statistics:
 *               $ref: '#/components/schemas/DepartmentHeadDashboardStatistics'
 *             hasPublishedResults:
 *               type: boolean
 *               example: true
 *
 *     DepartmentHeadDashboardError:
 *       type: object
 *       properties:
 *         success:
 *           type: boolean
 *           example: false
 *         message:
 *           type: string
 *           example: You do not have an active department head assignment.
 *
 * /api/department-head-dashboard:
 *   get:
 *     summary: Get department head dashboard
 *     description: |
 *       Retrieves the dashboard overview for the authenticated department head.
 *
 *       The department is determined from the user's active department head
 *       assignment. The client cannot specify a department ID.
 *
 *       Only officially published final allocation versions are used for
 *       allocation statistics. If no published version exists, the endpoint
 *       returns an empty dashboard with hasPublishedResults set to false.
 *     tags:
 *       - Department Head Dashboard
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Department head dashboard retrieved successfully.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/DepartmentHeadDashboardResponse'
 *             examples:
 *               publishedResults:
 *                 summary: Dashboard with published results
 *                 value:
 *                   success: true
 *                   message: Department head dashboard retrieved successfully.
 *                   data:
 *                     department:
 *                       id: "cmdepartment123"
 *                       code: "CS"
 *                       name: "Computer Science"
 *                       isActive: true
 *                       school:
 *                         id: "cmschool123"
 *                         name: "School of Computing"
 *                       campus:
 *                         id: "cmcampus123"
 *                         name: "Main Campus"
 *                     assignment:
 *                       type: PRIMARY
 *                       startDate: "2026-01-01T00:00:00.000Z"
 *                       endDate: null
 *                     selectionPeriod:
 *                       id: "cmperiod123"
 *                       name: "2026 Regular Selection"
 *                       type: REGULAR
 *                       status: CLOSED
 *                       academicYear:
 *                         id: "cmyear123"
 *                         name: "2026/2027"
 *                     publishedVersion:
 *                       id: "cmversion123"
 *                       versionNumber: 1
 *                       status: PUBLISHED
 *                       approvedAt: "2026-12-20T10:00:00.000Z"
 *                       createdAt: "2026-12-19T10:00:00.000Z"
 *                     capacity:
 *                       proposedCapacity: 100
 *                       approvedCapacity: 100
 *                       remainingCapacity: 15
 *                       configurationStatus: APPROVED
 *                     statistics:
 *                       totalAllocatedStudents: 85
 *                       allocationsByStatus:
 *                         - status: ALLOCATED
 *                           count: 85
 *                       allocationsByPreference:
 *                         - preferenceRank: 1
 *                           count: 50
 *                         - preferenceRank: 2
 *                           count: 25
 *                         - preferenceRank: 3
 *                           count: 10
 *                     hasPublishedResults: true
 *               noPublishedResults:
 *                 summary: Dashboard without published results
 *                 value:
 *                   success: true
 *                   message: Department head dashboard retrieved successfully.
 *                   data:
 *                     department:
 *                       id: "cmdepartment123"
 *                       code: "CS"
 *                       name: "Computer Science"
 *                       isActive: true
 *                       school: null
 *                       campus:
 *                         id: "cmcampus123"
 *                         name: "Main Campus"
 *                     assignment:
 *                       type: PRIMARY
 *                       startDate: "2026-01-01T00:00:00.000Z"
 *                       endDate: null
 *                     selectionPeriod: null
 *                     publishedVersion: null
 *                     capacity:
 *                       approvedCapacity: 0
 *                       remainingCapacity: 0
 *                     statistics:
 *                       totalAllocatedStudents: 0
 *                       allocationsByStatus: []
 *                       allocationsByPreference: []
 *                     hasPublishedResults: false
 *       400:
 *         description: Invalid authenticated user information.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/DepartmentHeadDashboardError'
 *       401:
 *         description: Authentication required.
 *       403:
 *         description: User is not a department head, has no active assignment, or the assigned department is inactive.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/DepartmentHeadDashboardError'
 *       500:
 *         description: Internal server error.
 */
