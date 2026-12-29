import { Router } from "express";

import { requireAuth } from "../../middleware/auth.middleware.js";
import { requireRole } from "../../middleware/role.middleware.js";

import {
  submitPreferencesController,
  updatePreferencesController,
  getMyPreferencesController,
  getMyPreferenceHistoryController,
  createLatePreferenceRequestController,
  reviewLatePreferenceRequestController,
  getLatePreferenceRequestsController,
  getAvailableDepartmentsController,
  getAllStudentPreferencesController,
  getStudentPreferencesDetailController,
} from "./student-preferences.controller.js";

const router = Router();

router.use(requireAuth);

router.get(
  "/all",
  requireRole("COORDINATOR", "ADMIN", "SCIENTIFIC_DIRECTOR"),
  getAllStudentPreferencesController,
);

router.get(
  "/student/:studentId/period/:selectionPeriodId",
  requireRole("COORDINATOR", "ADMIN", "SCIENTIFIC_DIRECTOR"),
  getStudentPreferencesDetailController,
);
           
router.get(                                          
  "/selection-periods/:selectionPeriodId/departments",
  requireRole("STUDENT"),
  getAvailableDepartmentsController,
);

router.post("/", requireRole("STUDENT"), submitPreferencesController);

router.patch("/", requireRole("STUDENT"), updatePreferencesController);

router.get("/my", requireRole("STUDENT"), getMyPreferencesController);

// Get the authenticated student's preference history.
router.get(
  "/my/history",
  requireRole("STUDENT"),
  getMyPreferenceHistoryController,
);

// Request permission to submit preferences late.
router.post(
  "/late-requests",
  requireRole("STUDENT"),
  createLatePreferenceRequestController,
);

// Get late preference requests.
router.get(
  "/late-requests",
  requireRole("ADMIN", "COORDINATOR", "DEAN"),
  getLatePreferenceRequestsController,
);

// Approve or reject a late preference request.
router.patch(
  "/late-requests/:requestId/review",
  requireRole("ADMIN", "COORDINATOR", "DEAN"),
  reviewLatePreferenceRequestController,
);

export default router;



/**
 * @swagger
 * tags:
 *   name: Student Preferences
 *   description: Student department preference submission, updating, history, and late preference management.
 */

/**
 * @swagger
 * components:
 *   schemas:
 *
 *     StudentPreferenceInput:
 *       type: object
 *       required:
 *         - departmentId
 *       properties:
 *         departmentId:
 *           type: string
 *           example: "cmdepartment123"
 *
 *     SubmitStudentPreferences:
 *       type: object
 *       required:
 *         - selectionPeriodId
 *         - preferences
 *       properties:
 *         selectionPeriodId:
 *           type: string
 *           example: "cmselectionperiod123"
 *         preferences:
 *           type: array
 *           minItems: 1
 *           description: Ordered preferences. The maximum is determined by SelectionPeriod.maxPreferences.
 *           items:
 *             $ref: '#/components/schemas/StudentPreferenceInput'
 *           example:
 *             - departmentId: "cmdepartment001"
 *             - departmentId: "cmdepartment002"
 *             - departmentId: "cmdepartment003"
 *         lateRequestId:
 *           type: string
 *           nullable: true
 *           description: Required when submitting through an approved late preference request.
 *           example: null
 *
 *     UpdateStudentPreferences:
 *       type: object
 *       required:
 *         - selectionPeriodId
 *         - preferences
 *       properties:
 *         selectionPeriodId:
 *           type: string
 *           example: "cmselectionperiod123"
 *         preferences:
 *           type: array
 *           minItems: 1
 *           description: New ordered list of department preferences.
 *           items:
 *             $ref: '#/components/schemas/StudentPreferenceInput'
 *         reason:
 *           type: string
 *           nullable: true
 *           example: "I want to change my department choices."
 *         lateRequestId:
 *           type: string
 *           nullable: true
 *           description: Approved late request ID when applicable.
 *
 *     CreateLatePreferenceRequest:
 *       type: object
 *       required:
 *         - selectionPeriodId
 *         - reason
 *       properties:
 *         selectionPeriodId:
 *           type: string
 *           example: "cmselectionperiod123"
 *         reason:
 *           type: string
 *           minLength: 10
 *           maxLength: 1000
 *           example: "I was unable to submit my department preferences before the deadline due to an unexpected issue."
 *
 *     ReviewLatePreferenceRequest:
 *       type: object
 *       required:
 *         - status
 *       properties:
 *         status:
 *           type: string
 *           enum: [APPROVED, REJECTED]
 *           example: APPROVED
 *         reviewComment:
 *           type: string
 *           maxLength: 1000
 *           description: Required when rejecting a request.
 *           example: "Your reason has been reviewed and approved."
 *
 *     StudentPreference:
 *       type: object
 *       properties:
 *         id:
 *           type: string
 *           example: "cmpreference123"
 *         studentId:
 *           type: string
 *           example: "cmstudent123"
 *         selectionPeriodId:
 *           type: string
 *           example: "cmselectionperiod123"
 *         departmentId:
 *           type: string
 *           example: "cmdepartment001"
 *         preferenceRank:
 *           type: integer
 *           example: 1
 *         submittedBy:
 *           type: string
 *           example: "cmuser123"
 *         submittedAt:
 *           type: string
 *           format: date-time
 *         lateRequestId:
 *           type: string
 *           nullable: true
 *
 *     LatePreferenceRequest:
 *       type: object
 *       properties:
 *         id:
 *           type: string
 *           example: "cmlaterequest123"
 *         studentId:
 *           type: string
 *           example: "cmstudent123"
 *         selectionPeriodId:
 *           type: string
 *           example: "cmselectionperiod123"
 *         reason:
 *           type: string
 *         status:
 *           type: string
 *           enum: [PENDING, APPROVED, REJECTED]
 *         recordedBy:
 *           type: string
 *         recordedAt:
 *           type: string
 *           format: date-time
 *         reviewedBy:
 *           type: string
 *           nullable: true
 *         reviewedAt:
 *           type: string
 *           format: date-time
 *           nullable: true
 *         reviewComment:
 *           type: string
 *           nullable: true
 *
 *     ApiSuccess:
 *       type: object
 *       properties:
 *         success:
 *           type: boolean
 *           example: true
 *         message:
 *           type: string
 *           example: "Operation completed successfully."
 *         data:
 *           type: object
 *           nullable: true
 *
 *     ApiError:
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
 *
 *   securitySchemes:
 *     cookieAuth:
 *       type: apiKey
 *       in: cookie
 *       name: better-auth.session_token
 */

/**
 * @swagger
 * /api/student-preferences:
 *   post:
 *     summary: Submit department preferences
 *     description: Allows an authenticated student to submit an ordered list of department preferences for an open selection period.
 *     tags: [Student Preferences]
 *     security:
 *       - cookieAuth: []
 *     x-required-roles: [STUDENT]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/SubmitStudentPreferences'
 *     responses:
 *       201:
 *         description: Preferences submitted successfully.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ApiSuccess'
 *             example:
 *               success: true
 *               message: Department preferences submitted successfully.
 *               data:
 *                 - id: "cmpreference001"
 *                   studentId: "cmstudent123"
 *                   selectionPeriodId: "cmselectionperiod123"
 *                   departmentId: "cmdepartment001"
 *                   preferenceRank: 1
 *       400:
 *         description: Invalid input, closed submission window, or invalid departments.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ApiError'
 *       401:
 *         description: Authentication required.
 *       403:
 *         description: Student role required.
 *       404:
 *         description: Student profile or selection period not found.
 *       409:
 *         description: Preferences already submitted or conflicting operation.
 *
 *   patch:
 *     summary: Update department preferences
 *     description: Replaces the student's previously submitted preferences and records the previous version in preference history.
 *     tags: [Student Preferences]
 *     security:
 *       - cookieAuth: []
 *     x-required-roles: [STUDENT]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/UpdateStudentPreferences'
 *     responses:
 *       200:
 *         description: Preferences updated successfully.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ApiSuccess'
 *       400:
 *         description: Invalid input, closed update window, or update limit exceeded.
 *       401:
 *         description: Authentication required.
 *       403:
 *         description: Student role required.
 *       404:
 *         description: Student or selection period not found.
 *       409:
 *         description: Conflicting update operation.
 */

/**
 * @swagger
 * /api/student-preferences/all:
 *   get:
 *     summary: Get all student preferences
 *     description: >
 *       Allows a Coordinator to retrieve submitted student department
 *       preferences with pagination and optional filtering by selection
 *       period, student, or department.
 *     tags:
 *       - Student Preferences
 *     security:
 *       - cookieAuth: []
 *     parameters:
 *       - in: query
 *         name: selectionPeriodId
 *         required: false
 *         schema:
 *           type: string
 *         description: Filter preferences by selection period ID.
 *       - in: query
 *         name: studentId
 *         required: false
 *         schema:
 *           type: string
 *         description: Filter preferences by student profile ID.
 *       - in: query
 *         name: departmentId
 *         required: false
 *         schema:
 *           type: string
 *         description: Filter preferences by selected department ID.
 *       - in: query
 *         name: page
 *         required: false
 *         schema:
 *           type: integer
 *           minimum: 1
 *           default: 1
 *         description: Page number.
 *       - in: query
 *         name: limit
 *         required: false
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 100
 *           default: 10
 *         description: Number of records per page.
 *     responses:
 *       200:
 *         description: Student preferences retrieved successfully.
 *       400:
 *         description: Invalid query parameters.
 *       401:
 *         description: Authentication required.
 *       403:
 *         description: Coordinator role required.
 *       404:
 *         description: Selection period or student not found.
 */


/**
 * @swagger
 * /api/student-preferences/student/{studentId}/period/{selectionPeriodId}:
 *   get:
 *     summary: Get all preferences for a specific student in a selection period
 *     description: |
 *       Retrieves a student's complete department preference list
 *       for a specified selection period, ordered by preference rank.
 *     tags:
 *       - Student Preferences
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: studentId
 *         required: true
 *         schema:
 *           type: string
 *         description: Student profile ID
 *       - in: path
 *         name: selectionPeriodId
 *         required: true
 *         schema:
 *           type: string
 *         description: Selection period ID
 *     responses:
 *       200:
 *         description: Student preferences detail retrieved successfully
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
 *                   example: Student preferences detail retrieved successfully.
 *                 data:
 *                   type: object
 *                   properties:
 *                     student:
 *                       type: object
 *                       properties:
 *                         id:
 *                           type: string
 *                           example: clxyz123
 *                         universityStudentId:
 *                           type: string
 *                           example: WU001
 *                         name:
 *                           type: string
 *                           example: Student Name
 *                         email:
 *                           type: string
 *                           example: student@example.com
 *                     selectionPeriod:
 *                       type: object
 *                       properties:
 *                         id:
 *                           type: string
 *                         name:
 *                           type: string
 *                         type:
 *                           type: string
 *                           enum: [REGULAR, SPECIAL]
 *                         status:
 *                           type: string
 *                     totalPreferences:
 *                       type: integer
 *                       example: 3
 *                     preferences:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           id:
 *                             type: string
 *                           preferenceRank:
 *                             type: integer
 *                             example: 1
 *                           department:
 *                             type: object
 *                             properties:
 *                               id:
 *                                 type: string
 *                               code:
 *                                 type: string
 *                               name:
 *                                 type: string
 *                               campus:
 *                                 type: object
 *                                 nullable: true
 *                                 properties:
 *                                   id:
 *                                     type: string
 *                                   code:
 *                                     type: string
 *                                   name:
 *                                     type: string
 *                               school:
 *                                 type: object
 *                                 nullable: true
 *                                 properties:
 *                                   id:
 *                                     type: string
 *                                   code:
 *                                     type: string
 *                                   name:
 *                                     type: string
 *                           submitter:
 *                             type: object
 *                             nullable: true
 *                             properties:
 *                               id:
 *                                 type: string
 *                               name:
 *                                 type: string
 *                           lateRequest:
 *                             type: object
 *                             nullable: true
 *                             properties:
 *                               id:
 *                                 type: string
 *                               status:
 *                                 type: string
 *       400:
 *         description: Invalid request parameters
 *       401:
 *         description: Authentication required
 *       403:
 *         description: Insufficient permissions
 *       404:
 *         description: Student or selection period not found
 *       500:
 *         description: Internal server error
 */


/**
 * @swagger
 * /api/student-preferences/my:
 *   get:
 *     summary: Get my department preferences
 *     description: Returns preferences belonging only to the authenticated student.
 *     tags: [Student Preferences]
 *     security:
 *       - cookieAuth: []
 *     x-required-roles: [STUDENT]
 *     parameters:
 *       - in: query
 *         name: selectionPeriodId
 *         schema:
 *           type: string
 *         required: false
 *         description: Filter preferences by selection period.
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           minimum: 1
 *           default: 1
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 100
 *           default: 10
 *     responses:
 *       200:
 *         description: Student preferences retrieved successfully.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ApiSuccess'
 *       400:
 *         description: Invalid query parameters.
 *       401:
 *         description: Authentication required.
 *       403:
 *         description: Student role required.
 *
 * /api/student-preferences/my/history:
 *   get:
 *     summary: Get my preference history
 *     description: Returns previous versions of the authenticated student's department preferences.
 *     tags: [Student Preferences]
 *     security:
 *       - cookieAuth: []
 *     x-required-roles: [STUDENT]
 *     parameters:
 *       - in: query
 *         name: selectionPeriodId
 *         schema:
 *           type: string
 *         required: false
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           minimum: 1
 *           default: 1
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 100
 *           default: 10
 *     responses:
 *       200:
 *         description: Preference history retrieved successfully.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ApiSuccess'
 *       400:
 *         description: Invalid query parameters.
 *       401:
 *         description: Authentication required.
 *       403:
 *         description: Student role required.
 */

/**
 * @swagger
 * /api/student-preferences/selection-periods/{selectionPeriodId}/departments:
 *   get:
 *     summary: Get departments available for a selection period
 *     description: >
 *       Returns active departments with approved department selection
 *       configurations for the specified selection period.
 *       Includes department details, approved capacity, female quota
 *       percentage, eligibility requirements, and configuration status.
 *     tags: [Student Preferences]
 *     security:
 *       - cookieAuth: []
 *     x-required-roles: [STUDENT]
 *     parameters:
 *       - in: path
 *         name: selectionPeriodId
 *         required: true
 *         description: ID of the selection period.
 *         schema:
 *           type: string
 *         example: "cmxkpzqdo0000y0uf3y7ok8kk"
 *     responses:
 *       200:
 *         description: Departments and approved selection configurations retrieved successfully.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ApiSuccess'
 *             example:
 *               success: true
 *               message: Available departments retrieved successfully.
 *               data:
 *                 - id: "cmdepartment001"
 *                   code: "CS"
 *                   name: "Computer Science"
 *                   description: "Computer Science Department"
 *                   selectionConfigs:
 *                     - id: "cmconfig001"
 *                       proposedCapacity: 120
 *                       approvedCapacity: 100
 *                       femaleQuotaPercentage: "30.00"
 *                       eligibilityRequirements:
 *                         minimumGPA: 2.00
 *                         requiredQualifications: []
 *                       status: APPROVED
 *       400:
 *         description: Invalid selection period ID.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ApiError'
 *       401:
 *         description: Authentication required.
 *       403:
 *         description: Student role required.
 *       404:
 *         description: Selection period not found.
 */

/**
 * @swagger
 * /api/student-preferences/late-requests:
 *   post:
 *     summary: Create a late preference request
 *     description: Allows a student to request permission to submit department preferences after the normal submission period.
 *     tags: [Student Preferences]
 *     security:
 *       - cookieAuth: []
 *     x-required-roles: [STUDENT]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CreateLatePreferenceRequest'
 *     responses:
 *       201:
 *         description: Late preference request created successfully.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ApiSuccess'
 *             example:
 *               success: true
 *               message: Late preference request submitted successfully.
 *               data:
 *                 id: "cmlaterequest123"
 *                 status: PENDING
 *       400:
 *         description: Invalid request or late request window closed.
 *       401:
 *         description: Authentication required.
 *       403:
 *         description: Student role required.
 *       404:
 *         description: Student or selection period not found.
 *       409:
 *         description: A pending or approved request already exists.
 *
 *   get:
 *     summary: Get late preference requests
 *     description: Allows authorized staff to retrieve late preference requests.
 *     tags: [Student Preferences]
 *     security:
 *       - cookieAuth: []
 *     x-required-roles: [ADMIN, COORDINATOR, DEAN]
 *     parameters:
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [PENDING, APPROVED, REJECTED]
 *         required: false
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           minimum: 1
 *           default: 1
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 100
 *           default: 10
 *     responses:
 *       200:
 *         description: Late preference requests retrieved successfully.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ApiSuccess'
 *       400:
 *         description: Invalid query parameters.
 *       401:
 *         description: Authentication required.
 *       403:
 *         description: Staff role required.
 */

/**
 * @swagger
 * /api/student-preferences/late-requests/{requestId}/review:
 *   patch:
 *     summary: Review a late preference request
 *     description: Allows authorized staff to approve or reject a pending late preference request.
 *     tags: [Student Preferences]
 *     security:
 *       - cookieAuth: []
 *     x-required-roles: [ADMIN, COORDINATOR, DEAN]
 *     parameters:
 *       - in: path
 *         name: requestId
 *         required: true
 *         schema:
 *           type: string
 *         example: "cmlaterequest123"
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/ReviewLatePreferenceRequest'
 *           examples:
 *             approve:
 *               summary: Approve request
 *               value:
 *                 status: APPROVED
 *                 reviewComment: "Your request has been approved."
 *             reject:
 *               summary: Reject request
 *               value:
 *                 status: REJECTED
 *                 reviewComment: "The reason provided does not meet the requirements."
 *     responses:
 *       200:
 *         description: Late preference request reviewed successfully.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ApiSuccess'
 *       400:
 *         description: Invalid review status or missing rejection comment.
 *       401:
 *         description: Authentication required.
 *       403:
 *         description: Staff role required.
 *       404:
 *         description: Late preference request not found.
 *       409:
 *         description: Request has already been reviewed.
 */
